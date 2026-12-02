(() => {
'use strict';
const DICT = {
  "en": {
    "Ваш спорт · ваша энергия": "Your sport · your energy",
    "Сила в движении. Тонус в теле.": "Strength in motion. Tone in the body.",
    "Цели и настройки": "Goals and settings",
    "Открыть мою анкету": "Open my questionnaire",
    "Программа тренировок": "Workout program",
    "Мои данные": "My data",
    "Город": "City",
    "Язык приложения": "App language",
    "Друзья": "Friends",
    "Админ-панель": "Admin panel"
  },
  "es": {
    "Ваш спорт · ваша энергия": "Tu deporte · tu energía",
    "Сила в движении. Тонус в теле.": "Fuerza en movimiento. Tono en el cuerpo.",
    "Цели и настройки": "Objetivos y ajustes",
    "Открыть мою анкету": "Abrir mi cuestionario",
    "Программа тренировок": "Programa de entrenamiento",
    "Мои данные": "Mis datos",
    "Город": "Ciudad",
    "Язык приложения": "Idioma de la aplicación",
    "Друзья": "Amigos",
    "Админ-панель": "Panel de administración"
  },
  "zh": {
    "Ваш спорт · ваша энергия": "你的运动 · 你的能量",
    "Сила в движении. Тонус в теле.": "动中有力，身体有活力。",
    "Цели и настройки": "目标与设置",
    "Открыть мою анкету": "打开我的问卷",
    "Программа тренировок": "训练计划",
    "Мои данные": "我的资料",
    "Город": "城市",
    "Язык приложения": "应用语言",
    "Друзья": "好友",
    "Админ-панель": "管理面板"
  },
  "hi": {
    "Ваш спорт · ваша энергия": "आपका खेल · आपकी ऊर्जा",
    "Сила в движении. Тонус в теле.": "गति में शक्ति। शरीर में स्फूर्ति।",
    "Цели и настройки": "लक्ष्य और सेटिंग्स",
    "Открыть мою анкету": "मेरी प्रश्नावली खोलें",
    "Программа тренировок": "वर्कआउट प्रोग्राम",
    "Мои данные": "मेरा डेटा",
    "Город": "शहर",
    "Язык приложения": "ऐप की भाषा",
    "Друзья": "दोस्त",
    "Админ-панель": "एडमिन पैनल"
  },
  "ar": {
    "Ваш спорт · ваша энергия": "رياضتك · طاقتك",
    "Сила в движении. Тонус в теле.": "القوة في الحركة. النشاط في الجسم.",
    "Цели и настройки": "الأهداف والإعدادات",
    "Открыть мою анкету": "افتح استبياني",
    "Программа тренировок": "برنامج التمارين",
    "Мои данные": "بياناتي",
    "Город": "المدينة",
    "Язык приложения": "لغة التطبيق",
    "Друзья": "الأصدقاء",
    "Админ-панель": "لوحة الإدارة"
  },
  "pt": {
    "Ваш спорт · ваша энергия": "Seu esporte · sua energia",
    "Сила в движении. Тонус в теле.": "Força em movimento. Tônus no corpo.",
    "Цели и настройки": "Metas e configurações",
    "Открыть мою анкету": "Abrir meu questionário",
    "Программа тренировок": "Programa de treinos",
    "Мои данные": "Meus dados",
    "Город": "Cidade",
    "Язык приложения": "Idioma do aplicativo",
    "Друзья": "Amigos",
    "Админ-панель": "Painel de administração"
  },
  "fr": {
    "Ваш спорт · ваша энергия": "Votre sport · votre énergie",
    "Сила в движении. Тонус в теле.": "La force en mouvement. Le tonus dans le corps.",
    "Цели и настройки": "Objectifs et paramètres",
    "Открыть мою анкету": "Ouvrir mon questionnaire",
    "Программа тренировок": "Programme d'entraînement",
    "Мои данные": "Mes données",
    "Город": "Ville",
    "Язык приложения": "Langue de l'application",
    "Друзья": "Amis",
    "Админ-панель": "Panneau d'administration"
  },
  "de": {
    "Ваш спорт · ваша энергия": "Dein Sport · deine Energie",
    "Сила в движении. Тонус в теле.": "Kraft in Bewegung. Tonus im Körper.",
    "Цели и настройки": "Ziele und Einstellungen",
    "Открыть мою анкету": "Meinen Fragebogen öffnen",
    "Программа тренировок": "Trainingsprogramm",
    "Мои данные": "Meine Daten",
    "Город": "Stadt",
    "Язык приложения": "App-Sprache",
    "Друзья": "Freunde",
    "Админ-панель": "Admin-Bereich"
  },
  "ja": {
    "Ваш спорт · ваша энергия": "あなたのスポーツ · あなたのエネルギー",
    "Сила в движении. Тонус в теле.": "動きに力を。体にハリを。",
    "Цели и настройки": "目標と設定",
    "Открыть мою анкету": "自分のアンケートを開く",
    "Программа тренировок": "トレーニングプログラム",
    "Мои данные": "マイデータ",
    "Город": "市区町村",
    "Язык приложения": "アプリの言語",
    "Друзья": "友達",
    "Админ-панель": "管理パネル"
  }
};
const orig = new WeakMap();
const lang = () => { try { return localStorage.getItem('setup_lang') || 'ru'; } catch (e) { return 'ru'; } };
function apply() {
  const l = lang(), d = DICT[l];
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const p = n.parentElement;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
    if (!orig.has(n)) orig.set(n, n.nodeValue);
    const src = orig.get(n), key = src.trim();
    if (!key) continue;
    const out = d && d[key];
    const next = out ? src.replace(key, out) : src;
    if (n.nodeValue !== next) n.nodeValue = next;
  }
  document.querySelectorAll('[placeholder]').forEach(e => {
    if (!e.dataset.ph) e.dataset.ph = e.placeholder;
    const out = (d && d[e.dataset.ph]) || e.dataset.ph;
    if (e.placeholder !== out) e.placeholder = out;
  });
}
let t;
new MutationObserver(() => { clearTimeout(t); t = setTimeout(apply, 100); })
  .observe(document.body, { childList: true, subtree: true, characterData: true });
window.addEventListener('setup-lang', apply);
apply();
})();
