/* Дневник питания: два блока.
   1) «Энергия дня» (#diary-daily-energy): диаграмма из 4 колец (К, Б, Ж, У), размер и положение как у фигуры в «Упражнениях» (150-170 px), справа кнопка «Добавить приём пищи».
   2) «Аналитика КБЖУ за сегодня» (#diary-kbju-analytics): съедено/осталось + разбор Б/Ж/У; стоит после сетки приёмов пищи.
   Совет «Что съесть?» и подбор блюд удалены из дневника: это делает помощник (up-assistant-eat.js). */
(() => {
'use strict';
const macros=[['p','Б','Белки','#56ccf2'],['f','Ж','Жиры','#f2c94c'],['c','У','Углеводы','#bb6bd9']];
const fmt=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:1}),num=n=>Math.max(0,Number(n)||0),valid=n=>Number.isFinite(Number(n))&&Number(n)>0,clamp=n=>Math.min(100,Math.max(0,n));
let mode='eaten',pace=true,queued=false,observer;
const pad=n=>String(n).padStart(2,'0');
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function nowMeal(){const h=new Date().getHours();return h<11?'Завтрак':h<16?'Обед':h<21?'Ужин':'Перекус'}
function find(root){return root.querySelector('#diary-daily-energy')||[...root.querySelectorAll('h2,h3')].find(h=>h.textContent.trim()==='Энергия дня')?.closest('.card')}
function goals(){const p=S.profile,b=p.bodyGoal||p.goal,t={...targets({...p,goal:({cut:'lose',recomp:'maintain',reverse:'maintain'})[b]||b})},f=p.nutritionGoalSettings?.proteinFactor;if(p.nutritionGoals?.includes('protein')&&Number.isFinite(f)&&f>=.5&&f<=3&&p.w>0)t.p=Math.round(p.w*f);return t}
const css=document.createElement('style');css.id='diary-energy-style';css.textContent=`
html:root:root:root body #app .ed-card{width:100%!important;max-width:100%!important;min-width:0!important;grid-column:1/-1!important;background:#0c1f1a!important;color:#f2f7f5!important;border:1px solid #a7f3d020!important;border-radius:24px!important;padding:24px!important;box-shadow:0 28px 64px -16px #0008!important;box-sizing:border-box}
html:root:root:root body #app #diary-kbju-analytics{margin-top:16px!important}
.ed-card *{box-sizing:border-box}.ed-card h2{margin:0;color:#f2f7f5;font-size:21px}.ed-card button{font:inherit;cursor:pointer;background:#112922;color:#f2f7f5;border:1px solid #a7f3d025;border-radius:12px;padding:8px 12px}.ed-card button:focus-visible{outline:2px solid #c8f560;outline-offset:3px}.ed-card .ed-head,.ed-card .ed-line{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.ed-card .ed-title{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ed-card .ed-badge{display:inline-block;font-size:12px;color:#9ebbb0;background:#112922;border:1px solid #a7f3d025;padding:4px 10px;border-radius:999px}.ed-card .ed-head .ed-badge{margin-left:auto;text-align:right;white-space:nowrap}.ed-card small{color:#8ca89e;font-size:12px}
.ed-card .ed-hero{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:20px 0 0}
.ed-card .ed-rings{position:relative;width:150px;height:150px;flex:none}.ed-card .ed-rings svg{display:block;width:100%;height:100%}.ed-card .ed-L{font:700 8.5px system-ui,-apple-system,sans-serif;fill:#fff;stroke:rgba(0,0,0,.62);stroke-width:2.2px;paint-order:stroke;letter-spacing:0}.ed-card .ed-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;line-height:1.1}.ed-card .ed-center b{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}.ed-card .ed-center small{font-size:9px;margin-top:1px}
.ed-card .add-meal-btn{margin-left:auto;display:flex;flex-direction:column;align-items:center;gap:0;background:none;border:0;padding:0;border-radius:20px;color:#dcff80;-webkit-tap-highlight-color:transparent;transition:transform .2s ease}.ed-card .add-meal-btn:hover{transform:translateY(-2px)}.ed-card .add-meal-btn:active{transform:scale(.96)}.ed-card .add-meal-icon{display:block;width:120px;height:120px;flex:none;overflow:visible;transition:filter .25s ease}.ed-card .add-meal-btn:hover .add-meal-icon,.ed-card .add-meal-btn:focus-visible .add-meal-icon{filter:drop-shadow(0 0 10px #c8f56088)}.ed-card .add-meal-label{margin-top:-12px;font-size:12px;font-weight:600;line-height:1.25;text-align:center;color:#dcff80}
.ed-card .ed-sum{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0}.ed-card .ed-tile{display:flex;flex-direction:column;gap:2px;padding:14px 16px;background:#112922;border:1px solid #a7f3d020;border-radius:18px}.ed-card .ed-tile b{font-size:26px;line-height:1.15;font-variant-numeric:tabular-nums}.ed-card .ed-tile.is-over b{color:#ff6b6b}
.ed-card .ed-modes{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;margin:0 0 16px}.ed-card .ed-modebtns{display:flex;gap:4px;margin-left:auto}.ed-card button[aria-pressed=true]{background:#1d4538;border-color:#c8f56070}
.ed-card .ed-macros{display:grid;gap:12px}.ed-card .ed-macro{padding:18px 20px;background:#112922;border:1px solid #a7f3d020;border-radius:18px}.ed-card .ed-macro[data-state=warn]{border-color:#f2c94c88;box-shadow:inset 0 0 24px #f2c94c12}.ed-card .ed-macro[data-state=over]{border-color:#ff6b6baa;box-shadow:inset 0 0 24px #ff6b6b16}.ed-card .ed-name{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.ed-card .ed-dot{width:10px;height:10px;border-radius:50%;background:var(--tone)}.ed-card .ed-status{font-size:11px;border:1px solid #a7f3d030;border-radius:999px;padding:2px 8px;color:#acc9bd}.ed-card .ed-scale{position:relative;margin:18px 0 12px}.ed-card .ed-track{height:8px;background:#ffffff14;border-radius:99px;overflow:hidden}.ed-card .ed-fill{height:100%;background:var(--tone);border-radius:99px;transition:width .6s}.ed-card .ed-marker{position:absolute;top:-6px;width:3px;height:20px;transform:translateX(-50%);border-radius:3px;background:white;box-shadow:0 0 8px #fff9}.ed-card .ed-controls{display:flex;align-items:center;gap:8px;font-size:12px;color:#8ca89e;margin:16px 0 0}.ed-card .ed-controls input{width:auto;margin:0}.ed-card .ed-details{margin-top:14px;font-size:13px;color:#acc9bd}.ed-card summary{cursor:pointer}.ed-card .ed-details p{margin-bottom:0}
@media(max-width:600px){html:root:root:root body #app .ed-card{padding:20px!important}.ed-card .ed-macro{padding:16px}.ed-card .add-meal-icon{width:92px;height:92px}.ed-card .add-meal-label{margin-top:-8px;font-size:11px}}
@media(max-width:480px){.ed-card .ed-rings{width:170px;height:170px}}
@media(prefers-reduced-motion:reduce){.ed-card .ed-fill,.ed-card .add-meal-btn,.ed-card .add-meal-icon{transition:none}}
`;document.head.append(css);
const addMealButton=`<button class="add-meal-btn" type="button" aria-label="Добавить прием пищи"><svg class="add-meal-icon" viewBox="0 0 140 140" width="120" height="120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="ed-am-ring" x1="70" y1="16" x2="70" y2="124" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#CBFA5E"/><stop offset="100%" stop-color="#84E05E"/></linearGradient><radialGradient id="ed-am-bg" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#172D22"/><stop offset="100%" stop-color="#0E1D16"/></radialGradient><linearGradient id="ed-am-utensil" x1="0" y1="42" x2="0" y2="96" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#98C456" stop-opacity="0.9"/><stop offset="100%" stop-color="#486446" stop-opacity="0.65"/></linearGradient><filter id="ed-am-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="ed-am-plus" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="70" cy="70" r="52" fill="url(#ed-am-bg)"/><path d="M 55 41 A 32 32 0 0 1 85 41" stroke="#5C7D53" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/><path d="M 85 99 A 32 32 0 0 1 55 99" stroke="#5C7D53" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/><g stroke="url(#ed-am-utensil)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M 38 44 L 38 56 C 38 61 41 63 41.5 66"/><path d="M 43 44 L 43 56"/><path d="M 48 44 L 48 56 C 48 61 45 63 44.5 66"/><path d="M 41.5 66 L 40.8 92 C 40.7 95 45.3 95 45.2 92 L 44.5 66"/></g><path d="M 97 43 C 102 43 104 48.5 103.5 55 C 103 60.5 100.5 63.5 98.5 65.5 L 99.2 92 C 99.3 95 94.7 95 94.8 92 L 95.5 65.5 C 93.5 63.5 91 60.5 90.5 55 C 90 48.5 92 43 97 43 Z" stroke="url(#ed-am-utensil)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g filter="url(#ed-am-plus)" stroke="#DCFF80" stroke-width="3.8" stroke-linecap="round"><line x1="70" y1="59" x2="70" y2="81"/><line x1="59" y1="70" x2="81" y2="70"/></g><circle class="ring-stroke" cx="70" cy="70" r="52" stroke="url(#ed-am-ring)" stroke-width="3" filter="url(#ed-am-glow)"/></svg><span class="add-meal-label">Добавить<br/>прием пищи</span></button>`;
function openMeal(meal){if(typeof window.foodOpenMealWindow==='function')window.foodOpenMealWindow(meal)}

function ringsSvg(v,t,k,g,has){
  const defs=[['К',67,'#c8f560',has?k/g*100:0,has&&k>g]];
  macros.forEach(([key,L,,color],i)=>{const goal=Number(t[key]),ok=valid(goal),raw=ok?num(v[key])/goal*100:0;defs.push([L,[55,43,31][i],color,raw,ok&&raw>100])});
  let s='<svg viewBox="0 0 150 150" aria-hidden="true">';
  defs.forEach(([L,r,color,pct,over])=>{
    const C=2*Math.PI*r;
    s+='<circle cx="75" cy="75" r="'+r+'" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="9"/>';
    if(pct>0)s+='<circle cx="75" cy="75" r="'+r+'" fill="none" stroke="'+(over?'#ff6b6b':color)+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+(C*(1-clamp(pct)/100)).toFixed(2)+'" transform="rotate(-90 75 75)"/>';
    s+='<text class="ed-L" x="72" y="'+(75-r+3.3).toFixed(1)+'" text-anchor="end">'+L+'</text>';
  });
  return s+'</svg>';
}

function analyticsHtml(v,t,k,g,has,pct,over){
  const isToday=day===todayKey();
  let title='Аналитика КБЖУ за сегодня';
  if(!isToday){try{title='Аналитика КБЖУ · '+new Date(day+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}catch(e){}}
  return '<header class="ed-head"><div class="ed-title"><h2>'+title+'</h2></div><span class="ed-badge">'+(has?fmt(Math.round(pct))+'% от ориентира':'Ориентир не задан')+'</span></header>'
   +'<div class="ed-sum"><div class="ed-tile"><small>Съедено</small><b>'+fmt(k)+'</b><small>ккал'+(has?' из '+fmt(g):'')+'</small></div><div class="ed-tile'+(over?' is-over':'')+'"><small>'+(has?(over?'Выше ориентира':'Осталось'):'Ориентир')+'</small><b>'+(has?(over?'+':'')+fmt(Math.abs(g-k)):'—')+'</b><small>ккал</small></div></div>'
   +'<div class="ed-modes"><div class="ed-modebtns"><button type="button" data-mode="eaten" aria-pressed="'+(mode==='eaten')+'">Съедено</button><button type="button" data-mode="remaining" aria-pressed="'+(mode==='remaining')+'">Осталось</button></div></div><div class="ed-macros"></div><label class="ed-controls"><input type="checkbox" '+(pace?'checked':'')+'>Показать маркеры темпа калорий</label>';
}

function apply(){
  queued=false;
  if(typeof tab==='undefined'||tab!=='diary'||!S.profile)return;
  const app=document.getElementById('app'),card=app&&find(app);
  if(!card)return;
  const t=goals(),v=tot(day),k=num(v.kcal??v.k),g=Number(t.kcal??t.k),has=valid(g),pct=has?k/g*100:0,over=has&&k>g,current=nowMeal();
  const sigE=JSON.stringify([day,v,t,current]),sigA=JSON.stringify([day,v,t,mode,pace,S.entries.filter(e=>e.date===day)]);
  const picker=app.querySelector('#meal-picker'),grid=picker&&picker.querySelector('.meal-picker-grid'),host=grid||picker||card;
  let an=app.querySelector('#diary-kbju-analytics');
  const needE=card.dataset.energySignature!==sigE,needA=!an||an.dataset.energySignature!==sigA,okPos=!!an&&host.nextElementSibling===an;
  if(!needE&&!needA&&okPos)return;
  observer?.disconnect();
  try{
    card.id='diary-daily-energy';card.classList.add('ed-card');
    if(needE){
      card.innerHTML='<header class="ed-head"><div class="ed-title"><h2>Энергия дня</h2></div><span class="ed-badge">'+(has?fmt(Math.round(pct))+'% от ориентира':'Ориентир не задан')+'</span></header><div class="ed-hero"><div class="ed-rings" role="img" aria-label="Калории, белки, жиры и углеводы за день">'+ringsSvg(v,t,k,g,has)+'<div class="ed-center"><b>'+fmt(Math.round(k))+'</b><small>ккал</small></div></div>'+addMealButton+'</div>';
      card.querySelector('.add-meal-btn').onclick=()=>openMeal(current);
      card.dataset.energySignature=sigE;
    }
    if(!an){an=document.createElement('section');an.id='diary-kbju-analytics';an.className='card ed-card';}
    if(host.nextElementSibling!==an)host.after(an);
    if(needA){
      an.innerHTML=analyticsHtml(v,t,k,g,has,pct,over);
      macros.forEach(([key,,name,color])=>{const cur=num(v[key]),goal=Number(t[key]),ok=valid(goal),raw=ok?cur/goal*100:0,delta=raw-pct,rem=goal-cur,state=ok?(raw>100?'over':raw>=80?'warn':'normal'):'normal',status=!ok?'Нет цели':raw>100?'Выше цели':raw>=80?'Почти лимит':!has?'':delta>=20?'Опережает темп':delta<=-15?'Отстаёт от темпа':'В темпе';const node=document.createElement('article');node.className='ed-macro';node.dataset.state=state;node.style.setProperty('--tone',state==='over'?'#ff6b6b':color);node.innerHTML='<div class="ed-line"><div class="ed-name"><span class="ed-dot"></span><strong>'+name+'</strong><span class="ed-status">'+status+'</span></div><div><strong>'+fmt(mode==='remaining'&&ok?Math.abs(rem):cur)+'</strong> <small>'+(mode==='remaining'&&ok?(rem<0?'г выше цели':'г осталось'):'/ '+(ok?fmt(goal):'—')+' г')+'</small></div></div><div class="ed-scale"><div class="ed-track" role="progressbar" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+clamp(raw)+'"><div class="ed-fill" style="width:'+clamp(raw)+'%"></div></div>'+(pace&&has&&ok?'<span class="ed-marker" style="left:'+clamp(pct)+'%" title="Темп калорий: '+fmt(Math.round(pct))+'%"></span>':'')+'</div><small>'+(ok?fmt(Math.round(raw))+'% от дневной цели'+(has?' · '+(delta>0?'+':'')+fmt(Math.round(delta))+' п. п. к темпу калорий':''):'Дневная цель не задана')+'</small><div><small>'+(ok?(rem<0?'Выше цели на ':'До цели ')+fmt(Math.abs(rem))+' г':'')+'</small></div><details class="ed-details"><summary>Подробности</summary><p></p></details>';const rows=(S.entries||[]).filter(e=>e.date===day&&num(e[key])>0);node.querySelector('.ed-details p').textContent=rows.length?rows.map(e=>(e.name||e.title||'Запись еды')+' — '+fmt(num(e[key]))+' г').join('; '):'За этот день записей нет.';an.querySelector('.ed-macros').append(node)});
      an.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;schedule()});
      an.querySelector('.ed-controls input').onchange=e=>{pace=e.target.checked;schedule()};
      an.dataset.energySignature=sigA;
    }
  }finally{observer?.observe(app,{childList:true,subtree:true,characterData:true})}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(apply)}}
const previousDiary=diaryView;diaryView=function(){const markup=previousDiary.apply(this,arguments);if(!S.profile)return markup;const template=document.createElement('template');template.innerHTML=markup;const card=find(template.content);if(card)card.id='diary-daily-energy';return template.innerHTML};
const previousRender=render;render=function(){const result=previousRender.apply(this,arguments);schedule();return result};
function start(){const app=document.getElementById('app');if(app){observer=new MutationObserver(schedule);observer.observe(app,{childList:true,subtree:true,characterData:true})}schedule()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();window.addEventListener('pageshow',schedule);render();
})();
