"""Генерация тематического аватара: ИИ описывает внешность по фото и рисует новый портрет в выбранном стиле."""
import base64
import io
import logging
import os
import re
import warnings

from fastapi import File, Form, HTTPException, Request, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError

THEMES = {
    'anime': 'стиль аниме, большие выразительные глаза, чёткий контур, яркие цвета',
    'pixar': 'стиль 3D-мультфильма, мягкий свет, дружелюбное лицо, детализированные волосы',
    'cyberpunk': 'киберпанк, неоновые розовые и бирюзовые огни, ночной город, футуристичная одежда',
    'hero': 'комикс-супергерой, плащ, динамичная поза, яркие контрастные цвета',
    'fantasy': 'фэнтези-воин, доспехи, магический свет, эпичный фон',
    'space': 'космонавт в скафандре, звёзды и планета на фоне',
    'watercolor': 'акварельная живопись, мягкие размытые переходы, бумага с текстурой',
    'pixel': 'пиксель-арт, ретро-игра, ограниченная палитра',
    'synthwave': 'ретро 80-х, синтвейв, закат с сеткой, неоновые линии',
    'sport': 'спортивный постер, энергичный атлет, неоновая подсветка, динамика',
}


def install_avatar_routes(app):
    from main import client, check_quota, safe_error, slots

    @app.post('/api/avatar/generate')
    def generate(request: Request, photo: UploadFile = File(...), theme: str = Form(...)):
        if theme not in THEMES:
            raise HTTPException(422, 'Неизвестная тема')
        if not os.getenv('GIGACHAT_CREDENTIALS'):
            raise HTTPException(503, 'Ключ GigaChat не настроен')
        if not slots.acquire(blocking=False):
            raise HTTPException(429, 'Сервер занят, попробуйте через минуту', headers={'Retry-After': '10'})
        stage = 'avatar_validate'
        try:
            check_quota(request)
            raw = photo.file.read(8000001)
            if len(raw) > 8000000:
                raise HTTPException(413, 'Фото слишком большое')
            try:
                with warnings.catch_warnings():
                    warnings.simplefilter('error', Image.DecompressionBombWarning)
                    with Image.open(io.BytesIO(raw)) as im:
                        if im.format not in ('JPEG', 'PNG', 'WEBP'):
                            raise ValueError('format')
                        clean = ImageOps.exif_transpose(im).convert('RGB')
                        clean.thumbnail((768, 768))
                        buf = io.BytesIO()
                        clean.save(buf, format='JPEG', quality=85)
                        buf.seek(0)
            except (ValueError, OSError, UnidentifiedImageError, Image.DecompressionBombError, Image.DecompressionBombWarning):
                raise HTTPException(415, 'Нужна фотография JPEG, PNG или WebP') from None
            with client() as giga:
                file_id = None
                try:
                    stage = 'avatar_describe'
                    up = giga.upload_file(('me.jpg', buf, 'image/jpeg'), purpose='general')
                    file_id = getattr(up, 'id_', None) or getattr(up, 'id', None)
                    model = os.getenv('GIGACHAT_IMAGE_MODEL', os.getenv('GIGACHAT_VISION_MODEL', os.getenv('GIGACHAT_MODEL', 'GigaChat-3-Ultra')))
                    d = giga.chat({'model': model, 'messages': [{'role': 'user', 'content': 'Опиши внешность человека на фото для художника одним-двумя короткими предложениями: пол, примерный возраст, причёска и цвет волос, борода или усы, очки, цвет кожи и глаз, выражение лица. Только описание, без вступлений.', 'attachments': [file_id]}], 'temperature': 0.2, 'max_tokens': 200})
                    desc = (d.choices[0].message.content or '').strip()[:400]
                    stage = 'avatar_draw'
                    prompt = f'Нарисуй квадратный портрет-аватар крупным планом: {desc} Стиль: {THEMES[theme]}. Лицо по центру, без текста и надписей.'
                    r = giga.chat({'model': model, 'messages': [{'role': 'system', 'content': 'Ты — Василий Кандинский'}, {'role': 'user', 'content': prompt}], 'function_call': 'auto', 'temperature': 0.7})
                    content = r.choices[0].message.content or ''
                    m = re.search(r'src="([^"]+)"', content)
                    if not m:
                        raise HTTPException(422, 'ИИ не смог нарисовать аватар по этому фото. Попробуйте другое фото или тему.')
                    stage = 'avatar_download'
                    img = giga.get_image(m.group(1))
                    out = Image.open(io.BytesIO(base64.b64decode(img.content))).convert('RGB')
                    out = ImageOps.fit(out, (384, 384))
                    ob = io.BytesIO()
                    out.save(ob, format='JPEG', quality=86)
                    return {'image': 'data:image/jpeg;base64,' + base64.b64encode(ob.getvalue()).decode()}
                finally:
                    if file_id:
                        try:
                            giga.delete_file(file_id)
                        except Exception:
                            logging.getLogger('uvicorn.error').warning('avatar_cleanup_failed')
        except HTTPException:
            raise
        except Exception as exc:
            raise safe_error(exc, stage) from None
        finally:
            photo.file.close()
            slots.release()
