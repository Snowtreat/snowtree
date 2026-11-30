/* Снежная ёлка — вся логика игры. Тексты переводятся через tl() из lang.js, стили — в style.css */
/* ===== Telegram Mini App =====
   Если игра открыта внутри Telegram — разворачиваем на весь экран,
   запрещаем закрытие свайпом вниз (мешает рогатке и перетаскиванию игрушек)
   и красим шапку Telegram в цвет ночного неба. В обычном браузере ничего не делает. */
const TG=(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initData)?Telegram.WebApp:null;
const TG_USER=TG&&TG.initDataUnsafe&&TG.initDataUnsafe.user||null;
if(TG){
  try{TG.ready();TG.expand();}catch(e){}
  try{TG.disableVerticalSwipes&&TG.disableVerticalSwipes();}catch(e){}
  try{TG.setHeaderColor('#15114a');TG.setBackgroundColor('#15114a');}catch(e){}
}
/* ТЕСТ-РЕЖИМ: открой игру с ?debug в адресе (запоминается; ?nodebug — выключить).
   Только в нём видны тестовые кнопки и команды window.dbg*. Обычные игроки их не видят. */
const DEBUG=(()=>{try{const q=location.search;if(/[?&]nodebug/.test(q))localStorage.removeItem('snowglobe-debug');else if(/[?&]debug/.test(q))localStorage.setItem('snowglobe-debug','1');return localStorage.getItem('snowglobe-debug')==='1'}catch(e){return false}})();
/* ===== Облачное сохранение Telegram =====
   localStorage живёт только на одном устройстве. Внутри Telegram прогресс ещё и кладём
   в CloudStorage (хранилище Telegram у каждого игрока, бесплатно, без своего сервера) —
   так игра одинаковая на телефоне и компьютере. Одно значение ≤4096 символов, поэтому режем
   на куски: sg_n — сколько кусков, sg_0, sg_1… — сами куски. Запись — не чаще раза в 1,5 с. */
const CLOUD=(()=>{
 let cs=null;try{if(TG&&TG.CloudStorage&&TG.isVersionAtLeast('6.9'))cs=TG.CloudStorage}catch(e){}
 const PART=4000;let timer=null,pending=null,lastSent='';
 const send=()=>{timer=null;if(!pending||pending===lastSent)return;const j=pending;
  const parts=[];for(let i=0;i<j.length;i+=PART)parts.push(j.slice(i,i+PART));
  let left=parts.length;
  try{parts.forEach((p,i)=>cs.setItem('sg_'+i,p,err=>{if(!err&&--left===0)cs.setItem('sg_n',String(parts.length),e=>{if(!e)lastSent=j})}))}catch(e){}};
 return{on:!!cs,
  push(j){if(!cs)return;pending=j;if(!timer)timer=setTimeout(send,1500)},
  flush(){if(cs&&timer){clearTimeout(timer);send()}},
  load(cb){ // cb(строка сохранения из облака или null)
   if(!cs)return cb(null);let done=false;const fin=v=>{if(!done){done=true;cb(v)}};setTimeout(()=>fin(null),5000);
   try{cs.getItem('sg_n',(e,n)=>{n=+n;if(e||!n)return fin(null);const keys=[...Array(n)].map((_,i)=>'sg_'+i);
    cs.getItems(keys,(e2,vals)=>{if(e2||!vals)return fin(null);const j=keys.map(k=>vals[k]||'').join('');try{JSON.parse(j);fin(j)}catch(_){fin(null)}})})}catch(e){fin(null)}}}})();
/* ===== Сервер (папка server/, Cloudflare Worker) =====
   Через него засчитываются приглашённые друзья. Пустой API — сервер не подключён, игра работает как раньше.
   Сервер сам проверяет подпись Telegram (initData), поэтому подделать чужой id нельзя. */
const API=window.SNOW_API||'https://snowglobe.khaymykv.workers.dev'; // SNOW_API — только для проверки на компьютере
function api(path,data){if(!API||!TG||!TG.initData)return Promise.resolve(null);
 return fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({},data,{initData:TG.initData}))}).then(r=>r.ok?r.json():null).catch(()=>null)}
/* переводим готовую разметку страницы на выбранный язык (lang.js) */
trDom(document.body);document.title=tl('Снежная ёлка');document.getElementById('langCode').textContent=LANG.toUpperCase();
function bootGame(saved){ // saved — строка сохранения, выбранная при запуске (см. конец файла)
const STAGES=[{n:tl('Росток'),s:3,u:tl('3 места для игрушек')},{n:tl('Маленькая ёлочка'),s:6,u:tl('+3 места и новый снежок для дуэлей')},{n:tl('Пушистая'),s:9,u:tl('гирлянды в магазине и сундук получше')},{n:tl('Большая'),s:13,u:tl('звезда-верхушка и новая арена')},{n:tl('Сказочная'),s:18,u:tl('свечение и золотая рамка')}];
/* пороги Сияния для этапов ёлки. Обычный игрок получает ~250 Сияния в день, активный ~450
   (первые дни больше всего дают новые виды игрушек). Итог: полная ёлка за 3–4 дня, при активной игре — за 2 дня */
const TH=[0,120,320,600,950],SC=[.62,.74,.86,.94,1];
const TI={"3": [[52.6, 52.1], [73.2, 51.2], [62.8, 38.8], [58.5, 29.3], [65.6, 42.7], [50.4, 57.9], [77.3, 56.9], [58.0, 45.4], [65.5, 30.2], [52.5, 38.8], [72.7, 36.0], [62.7, 23.1], [62.8, 54.6], [68.9, 59.3], [51.2, 47.4], [74.4, 47.4], [59.8, 35.0], [66.1, 49.3]], "4": [[35.2, 61.8], [64.1, 60.9], [50.5, 48.6], [45.6, 39.1], [55.7, 52.3], [32.3, 67.4], [67.1, 66.6], [44.1, 55.2], [53.0, 40.1], [39.6, 48.6], [63.0, 45.8], [49.7, 33.0], [50.1, 64.2], [59.0, 68.9], [33.3, 57.1], [66.8, 57.1], [46.0, 44.8], [55.0, 59.0]], "2": [[35.2, 58.3], [60.9, 57.4], [50.0, 45.6], [45.2, 36.3], [59.8, 49.1], [27.2, 63.8], [72.5, 62.9], [43.6, 51.9], [55.2, 37.3], [35.8, 45.6], [64.5, 42.8], [49.8, 30.4], [50.2, 60.6], [59.4, 65.1], [36.3, 53.8], [64.2, 53.8], [46.0, 41.9], [51.4, 55.6]], "5": [[39.3, 57.3], [61.5, 56.3], [51.2, 44.2], [43.3, 34.9], [57.5, 48.0], [26.4, 62.9], [72.5, 62.0], [45.8, 50.8], [46.4, 35.8], [38.5, 44.2], [60.9, 41.4], [49.7, 28.8], [49.6, 59.7], [57.4, 64.3], [34.6, 52.7], [66.1, 52.7], [48.7, 40.4], [59.8, 54.4]], "1": [[40.9, 41.9], [58.6, 40.9], [49.9, 28.2], [47.4, 18.4], [57.0, 32.1], [32.9, 47.8], [66.4, 46.8], [43.6, 35.1], [51.8, 19.4], [40.9, 28.2], [57.8, 25.3], [49.8, 12.1], [50.0, 44.3], [57.3, 49.2], [34.5, 37.0], [65.8, 37.0], [47.7, 24.3], [53.8, 39.0]]},TH_CQW=[27,36,45,52,58],TOPP={"1": 12.8, "2": 13.5, "3": 13.3, "4": 13.2, "5": 13.3},OSZ={cry2:1.1,mag2:.9,fig5:1.1};
const GARP={"1": {"w": 453, "h": 594, "p": [[[102, 183], [159, 202], [226, 217], [285, 250], [336, 233], [387, 227]], [[49, 346], [94, 347], [132, 348], [229, 332], [263, 318], [306, 303]]]}, "2": {"w": 647, "h": 900, "p": [[[163, 276], [202, 300], [240, 325], [314, 353], [389, 353]], [[232, 495], [312, 497], [393, 481], [477, 436]], [[55, 559], [103, 580], [151, 602], [200, 616], [247, 628], [302, 642], [400, 627]]]}};
const GAR={"1": {"w": 453, "h": 594, "s": [[136, 171, 246, 202, 26], [68, 337, 339, 307, 34]]}, "2": {"w": 647, "h": 900, "s": [[325, 252, 425, 306, 44], [196, 467, 504, 413, 54], [117, 573, 458, 628, 63]]}, "3": {"w": 657, "h": 900, "s": [[222, 235, 457, 291, 44], [207, 417, 467, 360, 52], [111, 485, 478, 542, 60], [140, 667, 580, 610, 67]]}, "4": {"w": 630, "h": 900, "s": [[210, 233, 445, 290, 44], [156, 415, 431, 359, 52], [161, 484, 494, 540, 59], [122, 665, 556, 609, 67]]}, "5": {"w": 628, "h": 900, "s": [[246, 223, 412, 280, 44], [210, 381, 454, 324, 50], [138, 425, 446, 482, 56], [164, 583, 504, 526, 62], [73, 627, 503, 684, 68]]}};
const TOPS=[{id:'t1',n:tl('Золотая звезда'),cur:'c',p:80},{id:'t2',n:tl('Серебряная снежинка'),cur:'c',p:150},{id:'t3',n:tl('Хрустальная звезда'),cur:'d',p:12},{id:'t4',n:tl('Золотой ангел'),cur:'d',p:20},{id:'t5',n:tl('Волшебный шпиль'),cur:'d',p:35}];
const TIP={1:[51.2,2],2:[50.2,1.2],3:[50.2,.8],4:[49.8,.6],5:[50.2,.4]},TOPH=[24,20,17,16,16];
const MODES={steady:tl('Ровный'),twinkle:tl('Мерцание'),chase:tl('Бегущие огни'),wave:tl('Волна'),rainbow:tl('Радуга'),stars:tl('Звездопад')};
const GT_G=[{id:'warm',n:tl('Тёплая золотая'),cols:['#fff1c2','#ffe9b0','#ffe08a','#ffd36b','#ffb84d'],cur:'c',p:120,modes:['steady'],up:[]},
 {id:'multi',n:tl('Разноцветная'),cols:['#ff4a4a','#ffd84a','#4a8cff','#4adf6a','#ff9a3a'],cur:'c',p:160,modes:['steady','twinkle'],up:[150]},
 {id:'ice',n:tl('Ледяная'),cols:['#bfefff','#9fe8ff','#d8f6ff','#cfeeff','#9fe8ff'],cur:'d',p:8,modes:['steady','twinkle','chase'],up:[6,10]},
 {id:'candy',n:tl('Конфетная'),cols:['#ff6f8f','#ff8fb8','#ff5a6e','#ffe6f0','#ffb0d0'],cur:'d',p:12,modes:['steady','twinkle','chase','wave'],up:[8,12,16]},
 {id:'rainbow',n:tl('Волшебная'),img:'magic',cols:['#ffd36b','#fff1c2','#c9a4ff','#ffb84d','#5ee8d8'],cur:'d',p:25,modes:['steady','twinkle','chase','wave','rainbow','stars'],up:[10,15,20,30,40]},
 /* премиум: покупается один раз во вкладке «Премиум», вешается на любой этап, все режимы открыты сразу */
 {id:'royal',n:tl('Королевские самоцветы'),premium:true,cols:['#ff3b5c','#3b6bff','#2fdc6a','#eaf6ff','#ffb020'],cur:'d',p:500,modes:['steady','twinkle','chase','wave','rainbow','stars'],up:[]}];
/* ===== ПРЕМИУМ (только за кристаллы) ===== */
const LEG_P=150,SKIN_P=1000; // легендарная игрушка, скин ёлки; цена гирлянды — в GT_G (royal)
/* Скин «Ледяная хрустальная ёлка»: одна картинка на все этапы (с ростом просто больше).
   tip — кончик (для верхушки, в % картинки), topp — выше этой линии игрушки не вешаются, gar — линии гирлянды в пикселях картинки */
const SKIN={img:'img/tree-ice.webp',tip:[50,.8],topp:13,gar:{w:636,h:859,s:[[240,215,400,262,40],[200,370,445,318,48],[150,420,460,472,55],[140,590,505,540,60],[85,640,540,690,66]]}};
const skinOn=()=>S.skin==='ice'&&S.prem&&S.prem.skin;
const treeSrc=st=>skinOn()?SKIN.img:`img/tree-${st+1}-top.webp`;
const gLvl=id=>{const g=GT_G.find(x=>x.id===id);return g&&g.premium?g.modes.length:(S.gup&&S.gup[id])||1},gMode=id=>{const g=GT_G.find(x=>x.id===id),m=(S.gmode||{})[id];return g.modes.slice(0,gLvl(id)).includes(m)?m:g.modes[gLvl(id)-1]};
const GAR_FROM=2,gPrice=(g,st)=>Math.round(g.p*(1+Math.max(0,st-GAR_FROM)*.5));
function garSVG(st,id){const g=GT_G.find(x=>x.id===id);if(!g)return'';const sk=skinOn(),G=sk?SKIN.gar:GAR[st+1],P=sk?null:GARP[st+1],R=Math.round(1.05*G.h/TH_CQW[st]),md=gMode(id);let h='',k=0;
 if(P){const R2=Math.round(1.05*P.h/TH_CQW[st]);for(const L of P.p){if(L.length<2)continue;let d=`M${L[0][0]} ${L[0][1]}`;for(let i=1;i<L.length;i++){const [x0,y0]=L[i-1],[x1,y1]=L[i];d+=`Q${((x0+x1)/2).toFixed(0)} ${(Math.max(y0,y1)+R2*.6).toFixed(0)} ${x1} ${y1}`}
  h+=`<path d="${d}" fill="none" stroke="#2a1a12" stroke-width="${(R2*.28).toFixed(1)}" opacity=".75"/>`;
  for(const [x,y] of L){const c=g.cols[k%g.cols.length],dl=md==='chase'?(k*.11)%1.1:md==='wave'?(x/P.w)*2:md==='stars'?(k*1.37)%2.6:(k*.37)%1.4;k++;const bi=(k-1)%5+1,bw=R2*1.7,bh=R2*2.6;
   h+=`<g class="bl" style="animation-delay:-${dl.toFixed(2)}s"><circle cx="${x}" cy="${(y+bh*.25).toFixed(0)}" r="${(R2*1.7).toFixed(0)}" fill="${c}" opacity=".5" filter="url(#lgb)"/><image href="img/bulb-${g.img||g.id}${bi}.webp" x="${(x-bw/2).toFixed(0)}" y="${(y-bh*.2).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" preserveAspectRatio="xMidYMin meet"/></g>`}}
  return `<svg viewBox="0 0 ${P.w} ${P.h}"><g class="m-${md}">${h}</g></svg>`}
 for(const [xl,yl,xr,yr,sag] of G.s){const cx=(xl+xr)/2,cy=(yl+yr)/2+sag*2;h+=`<path d="M${xl} ${yl}Q${cx} ${cy} ${xr} ${yr}" fill="none" stroke="#2a1a12" stroke-width="${(R*.3).toFixed(1)}" opacity=".8"/>`;
  const len=Math.hypot(xr-xl,yr-yl),n=Math.max(3,Math.round(len/(R*4.4)));
  for(let i=0;i<=n;i++){const t=i/n,x=(1-t)**2*xl+2*(1-t)*t*cx+t*t*xr,y=(1-t)**2*yl+2*(1-t)*t*cy+t*t*yr+R*.8,c=g.cols[k%g.cols.length],dl=md==='chase'?(k*.11)%1.1:md==='wave'?(x/G.w)*2:md==='stars'?(k*1.37)%2.6:(k*.37)%1.4;k++;
   const bi=(k-1)%5+1,bw=R*1.7,bh=R*2.6;h+=`<g class="bl" style="animation-delay:-${dl.toFixed(2)}s"><circle cx="${x.toFixed(0)}" cy="${(y+bh*.25).toFixed(0)}" r="${(R*1.7).toFixed(0)}" fill="${c}" opacity=".5" filter="url(#lgb)"/><image href="img/bulb-${g.img||g.id}${bi}.webp" x="${(x-bw/2).toFixed(0)}" y="${(y-bh*.55).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" preserveAspectRatio="xMidYMin meet"/></g>`}}
 return `<svg viewBox="0 0 ${G.w} ${G.h}"><g class="m-${md}">${h}</g></svg>`}
const RAR=[tl('обычная'),tl('редкая'),tl('волшебная'),tl('легендарная')],RG=[15,40,80,150]; // Сияние за первый раз, когда вешаешь игрушку нового вида
/* 8 коллекций по 5 игрушек: 3 обычные, 3 редкие, 1 волшебная, 1 легендарная (r:3 — только за кристаллы во вкладке «Премиум»,
   никогда не выпадает: roll/rollSmart берут только редкость 0–2). Картинки — img/orn-<id><1..5>.webp */
const COLS=[{id:'bas',n:tl('Простые'),r:0},{id:'flk',n:tl('Снежинки'),r:0},{id:'swt',n:tl('Сладости'),r:0},{id:'cry',n:tl('Хрустальные'),r:1},{id:'fig',n:tl('Фигурки Рождества'),r:1},{id:'ani',n:tl('Лесные зверята'),r:1},{id:'mag',n:tl('Волшебная ночь'),r:2},{id:'leg',n:tl('Королевская сокровищница'),r:3}];
const ON={bas:['Красный шар','Золотой шар','Зелёный шар','Синий шар','Серебряный шар'],flk:['Белая снежинка','Голубая снежинка','Мятная снежинка','Золотая снежинка','Сапфировая снежинка'],
 swt:[['Карамельная трость','Трость'],'Леденец','Капкейк','Макарон',['Мятная конфета','Конфета']],
 cry:['Хрустальный шар','Хрустальная сосулька','Хрустальная звезда','Хрустальная снежинка','Хрустальный колокольчик'],fig:['Снеговик','Пряничный человечек','Оленёнок','Ангелочек','Щелкунчик'],
 ani:['Лисичка','Совушка','Зайчик','Пингвин','Медвежонок'],
 mag:['Сонный месяц','Падающая звезда','Фонарик','Золотая шишка','Звёздный шар'],
 leg:[['Королевская корона','Корона'],['Рубиновое сердце','Сердце'],['Бриллиантовая звезда','Звезда'],['Золотая карета','Карета'],'Жар-птица']};
/* n — полное название, s — короткая подпись под картинкой. Можно задать парой ['полное','короткое'],
   иначе: у хрустальных — последнее слово, у остальных — первое */
const CAT=COLS.flatMap(c=>ON[c.id].map((x,i)=>{const [n,sh]=Array.isArray(x)?x:[x,c.id==='cry'?x.split(' ').slice(-1)[0]:x.split(' ')[0]];return {id:c.id+(i+1),n:tl(n),s:tl(sh),r:c.r,col:c.id}}));
const OLD={f1:'flk1',f2:'cry1',f3:'cry2',f4:'mag1',s1:'bas1',s2:'fig1',s3:'bas2',s4:'cry3',z1:'bas5',z2:'cry5',z3:'bas2',z4:'mag2'};
const byId=Object.fromEntries(CAT.map(o=>[o.id,o]));
/* ===== ЭКОНОМИКА: все главные цифры здесь =====
   Курс для расчётов: 1 кристалл ≈ 10 монет. Обычная игрушка 40 монет, редкая 120, волшебная 15 кристаллов. */
const HOUR=3600000;
const CHEST_MS=2*HOUR;        // бесплатный сундук на площади — раз в 2 часа
const GIFT_MS=2*HOUR;         // новый подарок под ёлкой — раз в 2 часа (максимум 3 штуки)
const GIFT_ODDS=[.7,.25,.05]; // красный / фиолетовый / золотой алмазный
const speedPrice=()=>Math.min(4,Math.max(1,Math.ceil((S.chestAt-Date.now())/(HOUR/2)))); // ускорить: 1 кристалл за каждые 30 минут ожидания (максимум 4)
/* Сундуки из магазина. orn — какие игрушки внутри (0 обычная, 1 редкая, 2 волшебная, [a,b] — случайно a или b),
   pNew — шанс, что игрушка будет такой, какой у игрока ещё нет (помогает собирать коллекции),
   top — шанс верхушки, которой ещё нет; если все верхушки уже есть — вместо неё topCr кристаллов */
const CHESTS=[
 {id:'silver',n:'Серебряный сундук',p:10, coins:[60,100],  glow:10, orn:[[0,0,0,0,1]], pNew:0,  top:0,   topCr:0,  jack:[[.08,3],[.02,12]]},
 {id:'gold',  n:'Золотой сундук',   p:30, coins:[150,250], glow:30, orn:[1,[0,0,1]],   pNew:.5, top:0,   topCr:0,  jack:[[.10,6],[.03,35]]},
 {id:'magic', n:'Волшебный сундук', p:60, coins:[300,450], glow:60, orn:[2,1,1],       pNew:.7, top:.15, topCr:10, jack:[[.10,12],[.025,70]]},
 {id:'ice',   n:'Ледяной сундук',   p:120,coins:[700,1000],glow:120,orn:[2,2,1,1],     pNew:1,  top:1,   topCr:40, jack:[[.10,25],[.02,150]]}];
/* jack — кристаллы из платного сундука: [шанс, сколько]. Второй вариант — ДЖЕКПОТ: больше цены сундука (окупает его).
   В среднем возвращается ~5% цены, окупиться можно в 2–3% случаев. */
const DUEL_FULL=10; // столько боёв в день дают полную награду, дальше — в 4 раза меньше
/* Магазин игрушек (за монеты): случайная игрушка из выбранной коллекции, с шансом 50% — из тех, которых ещё нет.
   Редкие коллекции (Хрустальные, Фигурки Рождества, Лесные зверята) — только из сундуков и подарков, легендарные — во вкладке «Премиум» */
const SHOP_ORN=[['bas',40],['flk',40],['swt',40],['mag',350]];
const CHEST_TXT={silver:'{0}–{1} монет · игрушка · +{2} Сияния',gold:'{0}–{1} монет · 2 игрушки, одна редкая · +{2} Сияния',
 magic:'{0}–{1} монет · 3 игрушки, одна волшебная · +{2} Сияния · шанс верхушки',ice:'{0}–{1} монет · 4 игрушки, две волшебные · +{2} Сияния · верхушка'};
/* Награды за приглашённых друзей: n — сколько друзей нужно, cr — кристаллы, box — подарок из адвента, chest — сундук из магазина.
   Приглашения приводят новых игроков, поэтому награды щедрые: всего 225 кристаллов и сундуков ещё примерно на 330. */
/* ===== Приглашение друзей по ссылке =====
   Ссылка вида t.me/<бот>?startapp=r<id игрока> сразу открывает игру у друга.
   Кто пригласил, игра у друга запоминает в S.ref (из start_param). Засчитать друга пригласившему
   (S.invites) сможет только сервер — без него устройства друг друга не видят. */
const BOT='snowtree_game_bot';
/* виды ссылок: r — приглашение в игру, d — вызов на дуэль (после буквы — id игрока в Telegram) */
const LINK_TXT={r:'Наряжай со мной новогоднюю ёлку в «Снежной ёлке»! 🎄',d:'Вызываю тебя на снежную дуэль в «Снежной ёлке»! ❄️ Сможешь сбить мои игрушки?'};
const gameLink=k=>`https://t.me/${BOT}?startapp=${k}${TG_USER&&TG_USER.id||0}`;
/* «Отправить другу»: в Telegram открывает выбор контактов/чатов; в браузере просто копирует ссылку */
/* k: r — в игру, d — на дуэль (с сервером — настоящий бой вживую, см. challenge), w — ещё раз ту же ссылку из окна ожидания */
function shareLink(k){if(k==='w'&&WAIT)return shareURL(WAIT.link,tl(LINK_TXT.d));if(k==='d'&&liveOK())return challenge('share');shareURL(gameLink(k),tl(LINK_TXT[k]))}
function copyLink(k){if(k==='w'&&WAIT)return copyURL(WAIT.link);if(k==='d'&&liveOK())return challenge('copy');copyURL(gameLink(k))}
function shareURL(link,text){
 if(TG&&TG.openTelegramLink){try{TG.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent(text));return}catch(e){}}
 copyURL(link)}
/* «Скопировать ссылку»: новый способ (clipboard), а если телефон его не даёт — старый через скрытое поле */
function copyURL(link){const ok=()=>toast(tl('Ссылка скопирована — отправь её другу'));
 const old=()=>{try{const t=document.createElement('textarea');t.value=link;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(t);t.select();t.setSelectionRange(0,link.length);const r=document.execCommand('copy');t.remove();r?ok():toast(link)}catch(e){toast(link)}};
 try{navigator.clipboard.writeText(link).then(ok,old)}catch(e){old()}}

/* ===== Дуэль с другом вживую (сервер, запросы /live/…) =====
   Я жму «Отправить другу» в Дуэли → создаётся вызов с кодом, ссылка t.me/<бот>?startapp=c<код>-<мой id>,
   я жду в окне «Ждём друга…». Друг открывает ссылку → бой. Броски по очереди: первым бросает пригласивший.
   Каждый сам решает, попал ли его снежок, и отправляет итог (номер сбитой игрушки / -1 промах / -2 не успел);
   игра соперника повторяет этот бросок с тем же итогом. Ветер и сугроб одинаковые — из общего seed. */
const liveOK=()=>!!(API&&TG&&TG.initData);
const myIds=()=>{const a=S.tree.filter(Boolean).slice(0,5).map(o=>o.id);while(a.length<5)a.push('bas'+(a.length+1));return a};
const myInfo=()=>({ids:myIds(),st:Math.max(2,S.stage),hero:S.hero||'m',skin:skinOn()?'ice':''});
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; // одинаковые «случайные» числа у обоих
let WAIT=null; // ждём друга: {code,link,ok,timer}
function challenge(how){stopWait(true);
 const code=(Math.random().toString(36).slice(2)+'00000000').slice(0,8),link=`https://t.me/${BOT}?startapp=c${code}-${TG_USER&&TG_USER.id||0}`;
 WAIT={code,link,ok:null};
 api('/live/new',{code,info:myInfo()}).then(r=>{if(!WAIT||WAIT.code!==code)return;WAIT.ok=!!(r&&r.ok);if(!WAIT.ok){toast(tl('Сервер не отвечает, попробуй позже'));stopWait(false);close()}});
 how==='copy'?copyURL(link):shareURL(link,tl(LINK_TXT.d));
 openSheet('wait');WAIT.timer=setInterval(waitPoll,1500)}
function waitPoll(){const w=WAIT;if(!w)return;if(cur!=='wait'||!sheet.classList.contains('on'))return stopWait(true);if(w.busy||!w.ok)return;w.busy=true;
 api('/live/poll',{code:w.code}).then(r=>{w.busy=false;if(WAIT!==w)return;if(r&&r.ok&&r.state==='play'&&r.opp){clearInterval(w.timer);WAIT=null;sfx('bell');startFight(r,w.code)}})}
function stopWait(cancel){const w=WAIT;if(!w)return;clearInterval(w.timer);WAIT=null;if(cancel&&w.ok!==false)api('/live/end',{code:w.code,res:'cancel'})}
/* друг открыл мою ссылку-вызов */
function joinLive(code){api('/live/join',{code,info:myInfo()}).then(r=>{
 if(r&&r.ok&&r.state==='play'&&r.me==='b'&&r.opp)return startFight(r,code);
 toast(r&&r.ok&&r.me==='a'?tl('Это твой вызов — отправь ссылку другу'):tl('Этот вызов уже закончился. Позови друга сам в окне «Дуэль»'))})}
const shareBtns=k=>`<div class="shr"><button class="btn gold" data-share="${k}">📨 ${tl('Отправить другу')}</button><button class="btn ghost" data-copy="${k}">🔗 ${tl('Скопировать ссылку')}</button></div>`;
/* ответ сервера: сколько друзей засчитано и кто они. Число приглашённых только растёт */
let FRIENDS=null;
function fromServer(r){if(!r||!r.ok)return;if(r.stats)showOnline(r.stats);if(Array.isArray(r.gifts)&&r.gifts.length)setTimeout(()=>receiveGifts(r.gifts),1200);if(!Array.isArray(r.friends))return;FRIENDS=r.friends;
 const n=r.invites|0;if(n>S.invites){const was=S.invites;S.invites=n;save();toast(tl(INV.some(x=>x.n>was&&x.n<=n)?'Друг приглашён! Забери награду':'Друг приглашён'))}
 dots();if(cur==='friends'&&sheet.classList.contains('on'))$('sBody').innerHTML=VIEWS.friends()}
const friendsHTML0=()=>FRIENDS&&FRIENDS.length?`<h3 class="gsec">${tl('Твои друзья в игре')}</h3><div class="list">${FRIENDS.map(f=>`<div class="item"><div><b>${esc(f.n)}</b><small>${STAGES[f.st|0].n}</small></div><small class="invp">${f.ok?'✓':tl('ждём первую дуэль')}</small></div>`).join('')}</div>`:'';
/* ёлки друзей: кнопка «В гости» у каждого; 🎁 — сегодня ещё можно подарить игрушку */
const friendsHTML=()=>{if(!liveOK())return '';if(!FRIENDS)return `<p class="note">${tl('Загружаем друзей…')}</p>`;
 if(!FRIENDS.length)return `<div class="fr-empty">🎄 ${tl('Позови друзей — сможете ходить друг к другу в гости и вешать игрушки на ёлки!')}</div>`;
 return `<div class="list">${FRIENDS.map(f=>`<div class="item fr"><div><b>${f.on?'<i class="fr-on"></i>':''}${esc(f.n)}</b><small>${STAGES[f.st|0].n}${f.ok===undefined?'':' · '+(f.ok?'✓ '+tl('засчитан'):tl('ждём первую дуэль'))}</small></div><button class="btn ${f.g?'ghost':'gold'}" data-visit="${+f.id||0}">${f.g?'':'🎁 '}${tl('В гости')}</button></div>`).join('')}</div>`};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ===== Ёлки друзей: в гости и подарки =====
   VISIT — к кому пришли: {id,n,tree:{st,tr,tp,gar,sk,hero},items,gifted}. Площадь показывает его ёлку, свои подарки/сундук/меню прячутся.
   Подарок: раз в день каждому другу одна игрушка из коробки; у друга она сама повиснет на ёлке (или ляжет в коробку, если мест нет). */
let VISIT=null,giftBusy=false;
function visitFriend(fid){if(!liveOK())return;api('/visit',{to:fid}).then(r=>{if(!r||!r.ok)return toast(tl('Не получилось открыть ёлку друга'));
 VISIT={id:fid,n:String(r.n||tl('Друг')).slice(0,40),tree:r.tree||{st:0,tr:[]},gifted:!!r.gifted};VISIT.items=(VISIT.tree.tr||[]).map(o=>({id:o[0],x:o[1],y:o[2]})).filter(o=>byId[o.id]);
 close();document.body.classList.add('visiting');$('visitName').textContent=tl('В гостях: {0}',VISIT.n);$('visitGift').disabled=false;$('visitGift').classList.toggle('done',VISIT.gifted);
 $('visitHero').src=`img/hero-${VISIT.tree.hero==='f'?'f':'m'}.webp`;sfx('sparkle');render()})}
function leaveVisit(){if(!VISIT)return;VISIT=null;document.body.classList.remove('visiting');close();render()}
function hangGift(u){if(!VISIT||giftBusy)return;const o=S.inv.find(x=>x.u===u);if(!o)return;
 let px=50,py=50;for(let k=0;k<400;k++){const x=15+Math.random()*70,y=12+Math.random()*70;if(onTree(x,y)&&VISIT.items.every(q=>Math.hypot(q.x-x,q.y-y)>9)){px=+x.toFixed(1);py=+y.toFixed(1);break}}
 giftBusy=true;api('/gift',{to:VISIT.id,orn:o.id,x:px,y:py}).then(r=>{giftBusy=false;if(!VISIT)return;
  if(r&&r.ok){const i=S.inv.indexOf(o);if(i>=0)S.inv.splice(i,1);save();VISIT.gifted=true;$('visitGift').classList.add('done');VISIT.items.push({id:o.id,x:px,y:py,fresh:true});close();render();sfx('sparkle');sfx('chime');
   toast(tl('«{0}» уже на ёлке: {1}! Друг получит сообщение 🎁',byId[o.id].n,VISIT.n));const f=(FRIENDS||[]).find(q=>q.id===VISIT.id);if(f)f.g=true}
  else if(r&&r.error==='daily'){VISIT.gifted=true;close();toast(tl('Сегодня ты уже дарил(а) игрушку этому другу. Завтра — снова!'))}
  else toast(tl('Не получилось подарить — проверь интернет'))})}
/* мне подарили: игрушка вешается на ёлку туда, куда её повесил друг (если есть место), иначе — в коробку */
function receiveGifts(list){if(VISIT)return setTimeout(()=>receiveGifts(list),3000);const loot=[],ids=[];
 for(const g of list){ids.push(g.i);if(!byId[g.o])continue;const isNew=!owned().has(g.o);give(g.o);const o=S.inv[S.inv.length-1];
  if(S.tree.length<STAGES[S.stage].s){S.inv.pop();o.x=+g.x||50;o.y=+g.y||50;o.g=1;S.tree.push(o);if(!S.hung.includes(o.id)){S.hung.push(o.id);addGlow(RG[byId[o.id].r])}}
  loot.push({k:'orn',id:g.o,isNew})}
 save();render();api('/gift/seen',{ids});if(!loot.length)return;
 const names=[...new Set(list.map(g=>g.n))].slice(0,3).join(', ');
 showLoot(list.length===1?tl('{0} повесил(а) тебе подарок!',list[0].n):tl('Подарки от друзей: {0}',names),'img/gift-magic.webp',null,loot)}

/* ===== Ник игрока ===== Копия server/nick.js (сервер проверяет ник ещё раз — менять оба файла вместе).
   Возвращает '' если ник подходит, иначе причину: 'len' | 'chars' | 'bad'.
   Мат и оскорбления ищем после «очистки»: латиница-двойники → кириллица, цифры → буквы,
   убираем пробелы/знаки и повторы букв (х у у й → хуй, xyй → хуй, 3л0й → злой). */
const NICK_BAD = ['хуй', 'хуе', 'хуи', 'хуя', 'хуля', 'хули', 'пизд', 'пезд', 'пизж', 'еба', 'ебл', 'ебу', 'ебн', 'ебт', 'ебик', 'заеб', 'уеб', 'выеб', 'бля', 'блят',
  'мудак', 'мудил', 'пидор', 'пидар', 'пидр', 'педик', 'педр', 'гандон', 'гондон', 'залуп', 'шлюх', 'дроч', 'манда', 'курва', 'сука', 'суки', 'сучк', 'мразь', 'мрази',
  'хохол', 'хохл', 'кацап', 'москал', 'жид', 'нигер', 'негр', 'чурк', 'хач', 'даун', 'дебил', 'чмо', 'уебан', 'долбоеб', 'дибил', 'гитлер', 'нацист', 'админ', 'модератор', 'поддержк', 'пидтримк',
  'fuck', 'fuk', 'fvck', 'phuck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'nigger', 'nigga', 'niga', 'fag', 'whore', 'slut', 'porn', 'sex', 'nazi', 'hitler', 'rape', 'admin', 'moderator', 'support', 'telegram'];
const N_VIS = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', u: 'и', '0': 'о', '3': 'з', '4': 'ч', '6': 'б', '1': 'и', '@': 'а' };
const N_PHO = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'й', z: 'з', '0': 'о', '3': 'з', '4': 'ч', '6': 'б', '1': 'и', '@': 'а' };
const N_LAT = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };
const N_UK = { 'ё': 'е', 'і': 'и', 'ї': 'и', 'є': 'е', 'ґ': 'г', 'ы': 'и', 'й': 'и' };
const n_squash = s => s.replace(/(.)\1+/g, '$1');
const n_clean = (s, map) => n_squash([...s].map(c => map[c] || N_UK[c] || c).join('').replace(/[^a-zа-я]/g, ''));
const N_BADN = NICK_BAD.map(w => n_clean(w, {}));

function checkNick(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if ([...s].length < 3 || [...s].length > 16) return 'len';
  if (!/^[A-Za-zА-Яа-яЁёІіЇїЄєҐґ0-9 _.\-]+$/.test(s) || (s.match(/[A-Za-zА-Яа-яЁёІіЇїЄєҐґ]/g) || []).length < 2) return 'chars';
  const low = s.toLowerCase();
  const vars = [n_clean(low, N_VIS), n_clean(low, N_PHO), n_clean(low, N_LAT), n_clean(low, {})];
  if (vars.some(v => N_BADN.some(b => b && v.includes(b)))) return 'bad';
  return '';
}
const NICK_ERR={len:()=>tl('Ник — от 3 до 16 символов'),chars:()=>tl('Можно буквы, цифры, пробел и _ . -'),bad:()=>tl('Такой ник нельзя — придумай другой')};
/* окно «Придумай ник». then — что делать после (обучение, бой с другом…) */
function askNick(then){const box=$('nickBox'),inp=$('nickIn'),err=$('nickErr'),ok=$('nickOk');
 const fn=String(TG_USER&&TG_USER.first_name||'').replace(/\s+/g,' ').trim().slice(0,16);
 inp.value=S.nick||(fn&&!checkNick(fn)?fn:'');err.textContent='';ok.disabled=false;box.classList.add('on');setTimeout(()=>{try{inp.focus()}catch(e){}},350);
 const fin=nick=>{S.nick=nick;save();box.classList.remove('on');ok.disabled=false;try{inp.blur()}catch(e){}toast(tl('Приятно познакомиться, {0}!',nick));if(then)then()};
 const done=()=>{const v=inp.value.replace(/\s+/g,' ').trim(),why=checkNick(v);if(why){err.textContent=NICK_ERR[why]();return}
  if(!liveOK())return fin(v); // без сервера — только на этом устройстве
  ok.disabled=true;api('/nick',{nick:v}).then(r=>{if(r&&r.ok)return fin(r.nick);ok.disabled=false;if(r&&NICK_ERR[r.error])err.textContent=NICK_ERR[r.error]();else fin(v)})}; // сервер не ответил — ник уйдёт при следующем входе
 ok.onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done()};inp.oninput=()=>{err.textContent=''}}
/* счётчики на площади: сколько сейчас в игре и всего игроков (с сервера) */
function showOnline(s){const el=$('onl');if(!el||!s||!s.total)return;const f=n=>Number(n||0).toLocaleString(LANG==='en'?'en-US':'ru-RU');
 el.textContent='🟢 '+tl('Онлайн: {0}',f(s.online))+' · '+tl('Игроков: {0}',f(s.total));el.hidden=false}
const INV=[{n:1,cr:10,box:'ginger'},{n:2,cr:15,box:'candy'},{n:3,cr:20,chest:'gold'},{n:5,cr:30,chest:'magic'},{n:10,cr:50,chest:'ice'},{n:25,cr:100,chest:'ice'}];
const invReady=()=>INV.filter(r=>S.invites>=r.n&&!(S.invGot||[]).includes(r.n));
function invPrize(r){const C=r.box?ADV_BOX[r.box]:CHESTS.find(c=>c.id===r.chest);return {C,name:tl(C.n),img:r.box?`img/${C.img}.webp`:`img/chest-${C.id}.webp`,open:r.chest?`img/chest-${C.id}-open.webp`:null}}
function claimInv(n){const r=INV.find(x=>x.n===n);if(!r||S.invites<n)return;if(!S.invGot)S.invGot=[];if(S.invGot.includes(n))return;S.invGot.push(n);
 const P=invPrize(r);showLoot(tl('Друзей приглашено: {0}',n)+' · '+P.name,P.img,P.open,openBox(P.C,{cr:r.cr}))}
/* Награда за вход дни подряд (7-дневный круг). Пропустил день — начинаешь с 1-го. c — монеты, cr — кристаллы, box — подарок из адвента */
const LOGIN=[{c:50},{box:'round'},{c:100},{cr:1},{box:'ginger'},{c:200},{box:'candy',cr:3}];
function loginState(){const L=S.login||{},y=new Date(Date.now()-864e5).toDateString();
 if(L.last===today())return {ready:false,day:L.streak};return {ready:true,day:L.last===y?(L.streak%7)+1:1}}
function claimLogin(){const st=loginState();if(!st.ready)return;S.login={last:today(),streak:st.day};const R=LOGIN[st.day-1],title=tl('Награда за вход · день {0}',st.day);
 if(R.box){const B=ADV_BOX[R.box];return showLoot(title,`img/${B.img}.webp`,null,openBox(B,{cr:R.cr||0}))}
 const loot=[];if(R.c){S.coins+=R.c;loot.push({k:'co',v:R.c})}if(R.cr){S.crys+=R.cr;loot.push({k:'cr',v:R.cr})}save();showLoot(title,R.cr?'img/gift-magic.webp':'img/gift-small.webp',null,loot)}
function loginHTML(){const st=loginState(),done=st.ready?st.day-1:st.day;
 return `<div class="item login"><b>${tl('Награда за вход')}</b><small>${tl('Заходи каждый день подряд — награды растут. Пропустишь день — начнёшь сначала.')}</small>
 <div class="lrow">${LOGIN.map((R,i)=>{const d=i+1,cls=d<=done?' done':st.ready&&d===st.day?' now':'';
  const pic=R.box?`<img src="img/${ADV_BOX[R.box].img}.webp" alt="">`:R.cr?'<i class="cr"></i>':'<i class="co"></i>';
  return `<div class="lc${cls}"><span>${tl('День {0}',d)}</span>${pic}<span>${R.box?'':'+'+(R.c||R.cr)}</span></div>`}).join('')}</div>
 ${st.ready?`<button class="btn gold" style="width:100%" data-login>${tl('Забрать награду дня {0}',st.day)}</button>`:`<small>${tl('Получено! Завтра — день {0}',st.day%7+1)}</small>`}</div>`}
const KEY='snowglobe-proto-v1',today=()=>new Date().toDateString();
const GSLOT=[[39.5,59.6],[60.5,59.6],[50,59.8]];
const fresh=()=>({gifts:[{s:0,t:0},{s:1,t:1}],giftAt:Date.now()+GIFT_MS,coins:120,crys:15,glow:0,stage:0,inv:[{u:1,id:'bas1',g:0},{u:2,id:'flk2',g:0},{u:3,id:'bas2',g:0}],tree:[],uid:3,chestAt:Date.now()+15000,day:today(),wins:0,giftDay:'',invites:0,colDone:[]});
let S;try{S=JSON.parse(saved!=null?saved:localStorage.getItem(KEY))}catch(e){}if(!S||typeof S!=='object'||!Array.isArray(S.tree))S=fresh();
/* старые сохранения: дополняем недостающие поля значениями по умолчанию и чиним испорченные числа */
{const d=fresh();for(const k in d)if(S[k]===undefined||S[k]===null)S[k]=d[k];for(const k of ['coins','crys','glow','stage','uid','invites','wins'])if(!Number.isFinite(S[k]))S[k]=d[k];
 if(!Array.isArray(S.inv))S.inv=[];for(const o of [...S.inv,...S.tree])if(o&&OLD[o.id])o.id=OLD[o.id];S.tree=S.tree.filter(o=>o&&byId[o.id]);S.inv=S.inv.filter(o=>o&&byId[o.id]);S.stage=Math.max(0,Math.min(4,S.stage|0));
 while(S.stage<4&&S.glow>=TH[S.stage+1])S.stage++} // если пороги этапов поменялись — подтягиваем этапfor(const o of [...(S.inv||[]),...(S.tree||[])])if(OLD[o.id])o.id=OLD[o.id];if(!S.gifts){S.gifts=[];S.giftAt=Date.now()+GIFT_MS}S.gifts=S.gifts.filter(g=>g.s<3);
/* S.hung — виды игрушек, за которые уже дали Сияние (для старых сохранений собираем из уже повешенных) */
if(S.chestAt>Date.now()+CHEST_MS)S.chestAt=Date.now()+CHEST_MS; /* таймер из старой версии (4 часа) */
if(!S.hung)S.hung=[...new Set([...S.inv,...S.tree].filter(o=>o&&o.g).map(o=>o.id))];
/* пришёл по ссылке друга — запоминаем, кто пригласил (только новичку и не себя самого) */
const START=TG&&TG.initDataUnsafe&&TG.initDataUnsafe.start_param||''; // что пришло в ссылке ?startapp=
const LIVE_IN=/^c([a-z0-9]{6,12})(?:-(\d+))?$/.exec(START); // ссылка-вызов на дуэль вживую
{const m=/^[rd](\d+)$/.exec(START),rid=m?m[1]:LIVE_IN&&LIVE_IN[2];if(rid&&rid!=='0'&&!S.ref&&!S.hero&&!(TG_USER&&String(TG_USER.id)===rid))S.ref=rid}
const save=()=>{S.ts=Date.now();const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch(e){}CLOUD.push(j)};
const $=id=>document.getElementById(id);

const icon=o=>`<img src="img/orn-${o.id}.webp" alt="">`;
/* маленькая ёлка для экрана дуэли; me — ёлка игрока (со скином) */
const mini=(st,me)=>`<img src="${me?treeSrc(st):`img/tree-${st+1}-top.webp`}" alt="">`;

/* что рисуем: свою ёлку или ёлку друга, к которому пришли в гости (VISIT) */
function treeData(){if(VISIT){const V=VISIT.tree;return {st:V.st,tree:VISIT.items,topper:V.tp,gon:V.gar,sk:V.sk==='ice'}}return {st:S.stage,tree:S.tree,topper:S.topper,gon:((S.gar||{})[S.stage]||{}).on,sk:skinOn()}}
function renderTree(st){const D=treeData();st=D.st;const ti=$('treeImg'),sk=D.sk,src=sk?SKIN.img:`img/tree-${st+1}-top.webp`;if(!ti.src.endsWith(src))ti.src=src;
 $('globe').style.setProperty('--th',TH_CQW[st]+'cqw');$('globe').classList.toggle('s5',st===4);$('globe').classList.toggle('skin',sk);
 const tip=sk?SKIN.tip:TIP[st+1];
 const tp=D.topper?TOPS.findIndex(t=>t.id===D.topper)+1:0;$('topG').innerHTML=tp?`<img class="topper" src="img/top-${tp}.webp" alt="" style="left:${tip[0]}%;top:${tip[1]+TOPH[st]*.1}%;height:${TOPH[st]}%">`:'';
 $('garG').innerHTML=st>=GAR_FROM&&D.gon&&GT_G.some(g=>g.id===D.gon)?garSVG(st,D.gon):'';
 $('treeG').innerHTML=D.tree.filter(o=>byId[o.id]).map((o,i)=>`<img class="o${o.u===newU||o.fresh?' new':''}${byId[o.id].r===3?' leg':''}" data-i="${i}" draggable="false" src="img/orn-${o.id}.webp" alt="${byId[o.id].n}" style="left:${o.x}%;top:${o.y}%;--m:${(OSZ[o.id]||1)*[.62,.78,.9,1,1][st]}">`).join('');newU=null}
let newU=null;
/* маска ёлки: можно вешать только на ветки */
const mk=document.createElement('canvas'),mctx=mk.getContext('2d',{willReadFrequently:true});let maskOk=false;
$('treeImg').addEventListener('load',()=>{try{const im=$('treeImg');mk.width=im.naturalWidth;mk.height=im.naturalHeight;mctx.clearRect(0,0,mk.width,mk.height);mctx.drawImage(im,0,0);mctx.getImageData(0,0,1,1);maskOk=true}catch(e){maskOk=false}
 if(maskOk&&!VISIT){let ch=false;for(const o of S.tree){if(!onTree(o.x,o.y)){for(let k=0;k<300;k++){const x=15+Math.random()*70,y=12+Math.random()*70;if(onTree(x,y)){o.x=+x.toFixed(1);o.y=+y.toFixed(1);ch=true;break}}}}if(ch)setTimeout(render,0)}});
function onTree(px,py){if(maskOk){try{const d=mctx.getImageData(Math.round(px/100*mk.width),Math.round(py/100*mk.height),1,1).data;const D=treeData();return d[3]>200&&py<92&&py>(D.sk?SKIN.topp:TOPP[D.st+1])}catch(e){}}
 return py>6&&py<84&&Math.abs(px-50)<py*.55}
if($('treeImg').complete)$('treeImg').dispatchEvent(new Event('load'));
let placing=null,drag=null,noClick=false;
function treePct(e){const r=$('treeImg').getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]}
function startPlacing(u){if(S.tree.length>=STAGES[S.stage].s)return toast(tl('Места нет — вырасти ёлку, чтобы вешать больше'));
 let px=50,py=50;for(let k=0;k<300;k++){const x=15+Math.random()*70,y=12+Math.random()*70;if(onTree(x,y)&&S.tree.every(o=>Math.hypot(o.x-x,o.y-y)>9)){px=x;py=y;break}}
 const i=S.inv.findIndex(o=>o.u===u);const o=S.inv.splice(i,1)[0];o.x=+px.toFixed(1);o.y=+py.toFixed(1);S.tree.push(o);newU=o.u;close();
 o.g=1;if(!S.hung.includes(o.id)){S.hung.push(o.id);const n=RG[byId[o.id].r];addGlow(n);toast(tl('{0} на ёлке: +{1} Сияния. Перетащи её, куда нравится',byId[o.id].n,n))}else toast(tl('Перетащи игрушку, куда нравится'));
 render()}
function stopPlacing(){placing=null}
$('plCancel').onclick=stopPlacing;
$('treeG').addEventListener('pointerdown',e=>{const el=e.target.closest('.o');if(!el||VISIT)return;e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);
 const o=S.tree[+el.dataset.i];drag={el,o,sx:e.clientX,sy:e.clientY,moved:false,ox:o.x,oy:o.y};el.classList.add('drag')});
$('treeG').addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5)drag.moved=true;if(!drag.moved)return;
 const [px,py]=treePct(e);drag.el.style.left=px+'%';drag.el.style.top=py+'%';drag.el.classList.toggle('off',!onTree(px,py));drag.px=px;drag.py=py});
function endDrag(e){if(!drag)return;const d=drag;drag=null;d.el.classList.remove('drag','off');noClick=true;setTimeout(()=>noClick=false,80);
 if(!d.moved)return;const {px,py}=d;
 if(onTree(px,py)){sfx('pop');d.o.x=+px.toFixed(1);d.o.y=+py.toFixed(1)}
 else if(px<-8||px>108||py<-8||py>104){S.tree.splice(S.tree.indexOf(d.o),1);S.inv.push(d.o);toast(tl('Игрушка вернулась в коробку'))}
 else toast(tl('Повесь игрушку на ветки. Чтобы убрать — утащи её подальше от ёлки'));
 render()}
$('treeG').addEventListener('pointerup',endDrag);$('treeG').addEventListener('pointercancel',endDrag);
function render(){
 if(S.tree.some(o=>!o||o.x===undefined)){const sl=TI[S.stage+1];S.tree=S.tree.map((o,i)=>o&&o.x===undefined?{...o,x:sl[i%18][0],y:sl[i%18][1]}:o).filter(Boolean)}
 if(S.day!==today()){S.day=today();S.wins=0}
 $('coins').textContent=S.coins;$('crys').textContent=S.crys;
 const st=S.stage;renderTree(st);$('stLbl').textContent=tl('Этап {0}',st+1);
 $('stName').textContent=STAGES[st].n;$('stNum').textContent=tl('Этап {0} из 5',st+1);
 if(st<4){const a=TH[st],b=TH[st+1];$('barI').style.width=Math.min(100,(S.glow-a)/(b-a)*100)+'%';$('nextTxt').textContent=tl('ещё {0} до этапа {1}',b-S.glow,st+2)}
 else{$('barI').style.width='100%';$('nextTxt').textContent=tl('максимальный рост')}
 $('glowTxt').textContent=tl('Сияние {0}',S.glow);
 $('dailyTxt').style.display=S.wins<3?'':'none';
 chestTick();dots();save()}
let opening=false;
function chestTick(){const ms=S.chestAt-Date.now(),b=$('chestBtn');
 if(opening){b.className='chest opening';$('chestImg').src='img/chest-open.webp';return}
 $('chestImg').src='img/chest-closed.webp';
 if(ms<=0){$('chestTxt').textContent=tl('Открыть!');b.className='chest ready'}
 else{$('chestTxt').textContent=clock(ms);b.className='chest'}}
/* 3:59:12 или 05:30 */
function clock(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60,p=n=>String(n).padStart(2,'0');return h?`${h}:${p(m)}:${p(s%60)}`:`${p(m)}:${p(s%60)}`}
/* подарки у шара */
const GT=[{n:tl('Маленький подарок'),w:7,c:'#e8455f',r:'#ffd36b',h:28},{n:tl('Снежный подарок'),w:7.5,c:'#7a5cff',r:'#eef3ff',h:32},{n:tl('Алмазный подарок'),w:8.5,c:'#ffc94d',r:'#ff4f8b',h:36}];
function giftSVG(t){return `<img src="img/gift-${['small','snow','magic'][t]}.webp" alt="">`}
function renderGifts(fresh){$('gifts').innerHTML=S.gifts.map(g=>{const [x,y]=GSLOT[g.s];return `<button class="gift t${g.t}${fresh&&fresh.has(g.s)?' new':''}" data-gs="${g.s}" style="left:${x}%;top:${y}%;width:${GT[g.t].w}%" aria-label="${GT[g.t].n}">${giftSVG(g.t)}</button>`}).join('')}
function spawnGifts(){const nw=new Set();
 while(S.giftAt<=Date.now()&&S.gifts.length<GSLOT.length){const used=S.gifts.map(g=>g.s),free=GSLOT.map((_,i)=>i).filter(i=>!used.includes(i)),sl=free[Math.floor(Math.random()*free.length)],x=Math.random();
  S.gifts.push({s:sl,t:x<GIFT_ODDS[0]?0:x<GIFT_ODDS[0]+GIFT_ODDS[1]?1:2});nw.add(sl);S.giftAt+=GIFT_MS}
 if(S.gifts.length>=GSLOT.length&&S.giftAt<Date.now())S.giftAt=Date.now()+GIFT_MS;
 if(nw.size){renderGifts(nw);save()}}
function floatTxt(x,y,t){const f=document.createElement('div');f.className='float';f.style.left=x+'%';f.style.top=y+'%';f.textContent=t;$('stage').appendChild(f);setTimeout(()=>f.remove(),1400)}
$('gifts').addEventListener('click',e=>{const b=e.target.closest('.gift');if(!b||b.classList.contains('pop'))return;
 const sl=+b.dataset.gs,i=S.gifts.findIndex(g=>g.s===sl),t=S.gifts[i].t,[x,y]=GSLOT[sl];b.classList.add('pop');
 let msg,big;const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 /* красный: 10–20 монет, +2 Сияния · фиолетовый: 25–45 монет, +5 Сияния, 10% обычная игрушка · золотой: 1–3 кристалла, +15 Сияния, 30% редкая игрушка */
 if(t===0){const c=rnd(10,20);S.coins+=c;addGlow(2);big=tl('+{0} монет',c);msg=tl('{0}: +{1} монет, +{2} Сияния',GT[0].n,c,2)}
 else if(t===1){const c=rnd(25,45);S.coins+=c;addGlow(5);big=tl('+{0} монет',c);msg=tl('{0}: +{1} монет, +{2} Сияния',GT[1].n,c,5);if(Math.random()<.1)msg+=tl(', игрушка «{0}»',give(roll(0)).n)}
 else{const c=rnd(1,3);S.crys+=c;addGlow(15);big=tl('+{0} кристаллов',c);msg=tl('{0}: +{1} кристаллов, +{2} Сияния',GT[2].n,c,15);if(Math.random()<.3)msg+=tl(', игрушка «{0}»',give(roll(1)).n)}
 if(S.gifts.length>=GSLOT.length)S.giftAt=Date.now()+GIFT_MS;
 S.gifts.splice(i,1);floatTxt(x,y-6,big);toast(msg);sfx('sparkle');sfx('coin');
 setTimeout(()=>{renderGifts();render()},450)});
setInterval(()=>{chestTick();spawnGifts()},1000);
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
let sgT;function showGrow(ms=3500){const g=$('growSign');g.classList.add('show');clearTimeout(sgT);sgT=setTimeout(()=>g.classList.remove('show'),ms)}
function addGlow(n){S.glow+=n;setTimeout(()=>showGrow(),50);let up=false;while(S.stage<4&&S.glow>=TH[S.stage+1]){S.stage++;up=true}
 if(up){sfx('grow');const g=$('globe');g.classList.remove('grow');void g.offsetWidth;g.classList.add('grow');burst();setTimeout(()=>toast(tl('Ёлка выросла: {0}! Открыто: {1}',STAGES[S.stage].n,STAGES[S.stage].u)),400)}}
function owned(){return new Set([...S.inv,...S.tree.filter(Boolean)].map(o=>o.id))}
function give(id){S.inv.push({u:++S.uid,id,g:0});const have=owned();
 for(const c of COLS){if(S.colDone.includes(c.id))continue;if(CAT.filter(o=>o.col===c.id).every(o=>have.has(o.id))){S.colDone.push(c.id);S.crys+=20;addGlow(80);setTimeout(()=>toast(tl('Коллекция «{0}» собрана: +20 кристаллов, +80 Сияния',c.n)),2700)}}
 return byId[id]}
function roll(r){if(r===undefined){const x=Math.random();r=x<.7?0:x<.95?1:2}const p=CAT.filter(o=>o.r===r);return p[Math.floor(Math.random()*p.length)].id}
function openChest(){if(opening)return;opening=true;chestTick();setTimeout(()=>{opening=false;grantChest()},1100)}
/* бесплатный сундук на площади (раз в 2 часа): 25–45 монет, +6 Сияния, 10% +1 кристалл, 10% игрушка (обычная или редкая) */
function grantChest(){sfx('sparkle');sfx('coin');const c=25+Math.floor(Math.random()*21);S.coins+=c;let t=tl('Сундук: +{0} монет, +{1} Сияния',c,6);
 if(Math.random()<.1){S.crys+=1;t+=tl(', +1 кристалл')}if(Math.random()<.1)t+=tl(', игрушка «{0}»',give(roll(Math.random()<.75?0:1)).n);
 addGlow(6);S.chestAt=Date.now()+CHEST_MS;floatTxt(25.5,52,tl('+{0} монет',c));render();toast(t)}
$('chestBtn').addEventListener('click',()=>S.chestAt<=Date.now()?openChest():openSheet('daily'));

/* ===== сундуки из магазина (цифры — в блоке ЭКОНОМИКА) ===== */
/* случайная игрушка нужной редкости; с шансом pNew — из тех, которых у игрока ещё нет */
function rollSmart(r,pNew){const pool=CAT.filter(o=>o.r===r),have=owned(),miss=pool.filter(o=>!have.has(o.id)),src=miss.length&&Math.random()<pNew?miss:pool;return src[Math.floor(Math.random()*src.length)].id}
function giveTop(id){if(!S.tops)S.tops=[];const first=!S.tops.length;S.tops.push(id);if(!S.topper)S.topper=id;if(first)addGlow(25)}
/* открыть сундук или подарок C и выдать награду. Игрушки в C.orn: 0/1/2 — редкость, [a,b] — случайно одна из, {p,r} — с шансом p.
   extra.cr — точное число кристаллов, extra.top — точная верхушка (если уже есть — вместо неё 150 монет) */
function openBox(C,extra={}){const loot=[],coins=C.coins[0]+Math.floor(Math.random()*(C.coins[1]-C.coins[0]+1));S.coins+=coins;loot.push({k:'co',v:coins});
 for(const e of C.orn){let r=e;if(e&&typeof e==='object'&&!Array.isArray(e)){if(Math.random()>=e.p)continue;r=e.r}if(Array.isArray(r))r=r[Math.floor(Math.random()*r.length)];
  const oid=rollSmart(r,C.pNew),isNew=!owned().has(oid);give(oid);loot.push({k:'orn',id:oid,isNew})}
 if(C.jack){let x=Math.random();for(const [p,v] of C.jack){if(x<p){S.crys+=v;loot.push({k:'cr',v,jack:v>=C.p});break}x-=p}}
 if(extra.cr){S.crys+=extra.cr;loot.push({k:'cr',v:extra.cr})}
 if(extra.top){if(!(S.tops||[]).includes(extra.top)){giveTop(extra.top);loot.push({k:'top',id:extra.top})}else{S.coins+=150;loot.push({k:'co',v:150})}}
 if(C.top&&Math.random()<C.top){const miss=TOPS.filter(t=>!(S.tops||[]).includes(t.id));
  if(miss.length){const t=miss[Math.floor(Math.random()*miss.length)];giveTop(t.id);loot.push({k:'top',id:t.id})}
  else{S.crys+=C.topCr;loot.push({k:'cr',v:C.topCr})}}
 addGlow(C.glow);loot.push({k:'glow',v:C.glow});save();return loot}
function buyChest(id){const C=CHESTS.find(c=>c.id===id);if(S.crys<C.p)return toast(tl('Не хватает кристаллов'));S.crys-=C.p;
 showLoot(tl(C.n),`img/chest-${C.id}.webp`,`img/chest-${C.id}-open.webp`,openBox(C))}
/* окно с наградой: картинка трясётся, открывается (если есть открытая картинка), карточки вылетают по одной */
function showLoot(title,img,imgOpen,loot){const im=$('lootImg');$('lootT').textContent=title;im.src=img;im.className='shake';$('lootItems').innerHTML='';$('lootOk').style.visibility='hidden';$('loot').classList.add('on');sfx('rustle');
 setTimeout(()=>{if(imgOpen)im.src=imgOpen;im.className='opened';sfx('sparkle');sfx('coin');
  $('lootItems').innerHTML=loot.map((x,i)=>`<div class="li${x.k==='orn'?' r'+byId[x.id].r:x.k==='top'?' r2':''}" style="animation-delay:${(.15+i*.12).toFixed(2)}s">${lootHTML(x)}</div>`).join('');
  setTimeout(()=>{$('lootOk').style.visibility=''},300+loot.length*120)},900)}
function lootHTML(x){
 if(x.k==='co')return `<i class="co"></i><b>+${x.v}</b><small>${tl('Монеты')}</small>`;
 if(x.k==='cr')return `${x.jack?`<em class="jk">${tl('Джекпот!')}</em>`:''}<i class="cr"></i><b>+${x.v}</b><small>${tl('Кристаллы')}</small>`;
 if(x.k==='glow')return `<i class="gl">✦</i><b>+${x.v}</b><small>${tl('Сияние')}</small>`;
 if(x.k==='orn'){const o=byId[x.id];return `${x.isNew?`<em>${tl('Новая!')}</em>`:''}<img src="img/orn-${o.id}.webp" alt=""><b>${o.n}</b><small>${RAR[o.r]}</small>`}
 const i=TOPS.findIndex(t=>t.id===x.id);return `<em>${tl('Новая!')}</em><img src="img/top-${i+1}.webp" alt=""><b>${TOPS[i].n}</b><small>${tl('верхушка')}</small>`}
$('lootOk').onclick=()=>{$('loot').classList.remove('on');render();if(cur)openSheet(cur)};

/* снег в шаре и по всему экрану */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(){if(reduce)return;const box=$('sway');for(let i=0;i<18;i++){const d=document.createElement('i');d.className='puff';d.style.left=(18+Math.random()*64)+'%';d.style.top=(12+Math.random()*58)+'%';d.style.setProperty('--dx',((Math.random()-.5)*6).toFixed(1)+'cqw');d.style.animationDelay=(Math.random()*.25).toFixed(2)+'s';box.appendChild(d);setTimeout(()=>d.remove(),1500)}}
const cv=$('snowfall'),cx=cv.getContext('2d'),fl=[];
function fit(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}fit();addEventListener('resize',fit);
for(let i=0;i<90;i++)fl.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.2,s:.00022+Math.random()*.00045,w:Math.random()*6});
function step(){
 const W=cv.width,H=cv.height,dp=devicePixelRatio;cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.85)';
 for(const f of fl){f.y+=f.s;f.w+=.006;if(f.y>1.02){f.y=-.02;f.x=Math.random()}cx.beginPath();cx.arc((f.x+Math.sin(f.w)*.01)*W,f.y*H,f.r*dp,0,7);cx.fill()}
 if(!reduce)requestAnimationFrame(step)}
step();
let shakeAt=0;function shakeG(){const now=performance.now();if(now-shakeAt<200)return;shakeAt=now;sfx('rustle');showGrow();const g=$('globe');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');burst()}
$('globe').addEventListener('click',e=>{if(noClick||VISIT||e.target.closest('.o'))return;shakeG()});$('globe').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();shakeG()}});

/* окна разделов */
const sheet=$('sheet');let cur='';
const T={gift:tl('Подарок другу'),wait:tl('Дуэль с другом'),advent:tl('Адвент-календарь'),tree:tl('Мои игрушки'),shop:tl('Магазин'),duel:tl('Дуэль 1 на 1'),col:tl('Коллекции'),friends:tl('Друзья'),tour:tl('Турнир'),daily:tl('Награды'),lang:tl('Язык')};
function openSheet(k){cur=k;sheet.classList.add('on');sheet.querySelector('.panel').classList.toggle('half',k==='shop');$('sTitle').textContent=T[k];$('sBody').innerHTML=VIEWS[k]()}
function close(){sheet.classList.remove('on');cur=''}
$('sClose').onclick=close;sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(b.dataset.open));
let opp=null,last=null,resetArm=false,shopTab='chest';
const QUESTS=[{id:'play',n:tl('Сыграй 3 дуэли'),k:'played',t:3,rw:{coins:30},rn:tl('{0} монет',30)},{id:'win',n:tl('Победи 2 раза'),k:'wins',t:2,rw:{crys:3},rn:tl('{0} кристалла',3)},{id:'hit',n:tl('Сбей 10 игрушек соперника'),k:'hits',t:10,rw:{glow:25},rn:tl('{0} Сияния',25)}];
function qDay(){if(!S.q||S.q.day!==today())S.q={day:today(),played:0,wins:0,hits:0,cl:[]}}
/* ===== АДВЕНТ-КАЛЕНДАРЬ: 3 вида подарков (цифры — как в блоке ЭКОНОМИКА) =====
   Коробка — простой, Пряничный домик — средний, Конфета-хлопушка — лучший. Кристаллы только в дни 10, 20, 24 (всего 13) — это ценная валюта. */
const ADV_BOX={
 round: {n:'Подарочная коробка',img:'gift2-round', coins:[30,60],  glow:10,orn:[{p:.25,r:0}],   pNew:.3},
 ginger:{n:'Пряничный домик',   img:'gift2-ginger',coins:[80,140], glow:20,orn:[[0,0,0,1,1]],   pNew:.5},
 candy: {n:'Конфета-хлопушка',  img:'gift2-candy', coins:[150,250],glow:35,orn:[[1,1,1,1,2]],   pNew:.7}};
/* g — подарок, t — верхушка в этот день, d — кристаллы, chest — сундук из магазина (31-е — Ледяной) */
const ADV=[{g:'round'},{g:'round'},{g:'ginger'},{g:'round'},{g:'round'},{g:'ginger'},{g:'ginger',t:'t1'},{g:'round'},{g:'ginger'},{g:'candy',d:3},
 {g:'round'},{g:'ginger'},{g:'round'},{g:'ginger',t:'t2'},{g:'ginger'},{g:'round'},{g:'candy'},{g:'round'},{g:'ginger'},{g:'candy',d:5},
 {g:'candy',t:'t3'},{g:'ginger'},{g:'round'},{g:'candy',d:5},{g:'candy',t:'t4'},{g:'round'},{g:'ginger'},{g:'candy'},{g:'ginger'},{g:'candy'},
 {chest:'ice'}];
const advIsDec=()=>new Date().getMonth()===11;
/* «сегодняшнее» окошко: в декабре — число месяца; вне декабря 0 (всё закрыто), а в тест-режиме — S.advDay.
   Каждый новый декабрь открытые окошки сбрасываются. */
function advToday(){if(!S.adv)S.adv=[];
 if(advIsDec()){const y=new Date().getFullYear();if(S.advY!==y){S.advY=y;S.adv=[]}return new Date().getDate()}
 return DEBUG?(S.advDay||1):0}
function advImg(r){return r.chest?`img/chest-${r.chest}.webp`:`img/${ADV_BOX[r.g].img}.webp`}
function advOpen(d){const r=ADV[d-1];
 if(r.chest){const C=CHESTS.find(c=>c.id===r.chest);return showLoot(tl('Окошко {0}',d)+' · '+tl(C.n),`img/chest-${C.id}.webp`,`img/chest-${C.id}-open.webp`,openBox(C))}
 const B=ADV_BOX[r.g];showLoot(tl('Окошко {0}',d)+' · '+tl(B.n),`img/${B.img}.webp`,null,openBox(B,{cr:r.d||0,top:r.t}))}
const giveN=id=>{give(id);return CAT.find(o=>o.id===id).n};
function dots(){qDay();const qd=QUESTS.some(q=>S.q[q.k]>=q.t&&!S.q.cl.includes(q.id));$('questDot').classList.toggle('on',qd);const t=advToday();$('advDot').classList.toggle('on',(t>0&&!S.adv.includes(t))||loginState().ready);$('invDot').classList.toggle('on',invReady().length>0)}
const VIEWS={
 tree:()=>{const free=STAGES[S.stage].s-S.tree.length;
  return `<p class="note">${tl('Нажми на игрушку — она появится на ёлке. Потом перетаскивай её пальцем куда хочешь, а чтобы убрать — утащи подальше от ёлки. Можно повесить ещё: <b>{0}</b>. Каждый новый вид игрушки даёт Сияние, когда впервые вешаешь его на ёлку: обычная +15, редкая +40, волшебная +80.',free)}</p>`+
  (S.inv.length?`<div class="grid">${CAT.filter(c=>S.inv.some(o=>o.id===c.id)).sort((x,y)=>y.r-x.r).map(c=>{const mine=S.inv.filter(o=>o.id===c.id),pick=(mine.find(o=>!o.g)||mine[0]).u;
   return `<button class="orn r${c.r}" data-hang="${pick}">${mine.length>1?`<b class="cnt">${mine.length}</b>`:''}${icon(c)}<span>${c.s}</span></button>`}).join('')}</div>`
  :`<p class="note">${tl('Коробка пуста. Игрушки дают дуэли, сундук, магазин и друзья.')}</p>`)},
 shop:()=>{const T=[['chest',tl('Сундуки'),'img/chest-gold.webp'],['orn',tl('Игрушки'),'img/orn-bas1.webp'],['top',tl('Верхушки'),'img/top-1.webp'],['gar',tl('Гирлянды'),'img/bulb-multi2.webp'],['royal',tl('Премиум'),'img/orn-leg1.webp']];
  const cur=(c,p)=>`<span class="pc">${c==='d'?'<i class="cr"></i>':'<i class="co"></i>'}${p}</span>`;
  const tabs=`<div class="stabs five">${T.map(([k,n,im])=>{const lk=k==='gar'&&S.stage<GAR_FROM;return `<button class="stab${shopTab===k?' on':''}${lk?' lock':''}" data-stab="${k}">${lk?`<i class="lkb">${tl('этап 3')}</i>`:''}<img src="${im}" alt=""><span>${n}</span></button>`}).join('')}</div>`;
  let body='';
  if(shopTab==='chest'){
   body=`<p class="note">${tl('Сундук открывается сразу после покупки. Чем дороже сундук, тем чаще в нём игрушки, которых у тебя ещё нет.')}</p><div class="sgrid">${CHESTS.map((c,i)=>`<div class="scard r${i}"><div class="sart big"><img src="img/chest-${c.id}.webp" alt=""></div><b>${tl(c.n)}</b><small>${tl(CHEST_TXT[c.id],c.coins[0],c.coins[1],c.glow)}</small><small class="jk">${tl('Шанс джекпота: {0} кристаллов',c.jack[c.jack.length-1][1])}</small><button class="btn" data-chbuy="${c.id}">${cur('d',c.p)}</button></div>`).join('')}</div>`}
  if(shopTab==='orn'){
   body=`<p class="note">${tl('Случайная игрушка из выбранной коллекции. Хрустальные, Фигурки Рождества и Лесные зверята в магазине не продаются — их можно найти только в сундуках и подарках.')}</p><div class="sgrid">${SHOP_ORN.map(([id,p])=>{const c=COLS.find(x=>x.id===id);
    return `<div class="scard r${c.r}"><div class="sart">${[1,2,3].map(i=>`<img src="img/orn-${id}${i}.webp" alt="">`).join('')}</div><b>${c.n}</b><small>${RAR[c.r]} · ${tl('+{0} Сияния',RG[c.r])}</small><button class="btn gold" data-buycol="${id}">${cur('c',p)}</button></div>`}).join('')}</div>`}
  if(shopTab==='top'){
   body=`<p class="note">${tl('Ставится на макушку и остаётся, когда ёлка растёт. Первая верхушка даёт +25 Сияния.')}</p><div class="sgrid">${TOPS.map((t,i)=>{const own=(S.tops||[]).includes(t.id),on=S.topper===t.id;
    return `<div class="scard r${i<2?0:i<4?1:2}${on?' cur':''}"><div class="sart big"><img src="img/top-${i+1}.webp" alt=""></div><b>${t.n}</b><small>${tl(i<2?'простая':i<4?'редкая':'волшебная')}</small>${on?`<button class="btn ghost" data-toff>${tl('Снять')}</button>`:own?`<button class="btn gold" data-ton="${t.id}">${tl('Поставить')}</button>`:`<button class="btn ${t.cur==='d'?'':'gold'}" data-tbuy="${t.id}">${cur(t.cur,t.p)}</button>`}</div>`}).join('')}</div>`}
  if(shopTab==='gar'&&S.stage<GAR_FROM){
   body=`<div class="locked"><div class="lk-art">${['warm','multi','ice','candy','magic'].map(k=>`<img src="img/bulb-${k}2.webp" alt="">`).join('')}</div><b>${tl('Гирлянды откроются на этапе 3')}</b><p>${tl('Когда ёлка вырастет до «Пушистой», на неё можно будет вешать гирлянды. Сейчас ёлка ещё маленькая: ей нужно {0} Сияния.',TH[GAR_FROM]-S.glow)}</p><div class="bar"><i style="width:${Math.min(100,S.glow/TH[GAR_FROM]*100)}%"></i></div></div>`}
  else if(shopTab==='gar'){const st=S.stage,gs=(S.gar||{})[st]||{own:[],on:null};
   body=`<p class="note">${tl('Для ёлки «{0}». На каждый этап своя гирлянда, первая даёт +20 Сияния. Режимы подсветки открываются один раз и работают на всех ёлках.',STAGES[st].n)}</p><div class="list">${GT_G.filter(g=>!g.premium||(S.prem&&S.prem.gar)).map(g=>{const own=g.premium||gs.own.includes(g.id),on=gs.on===g.id,pr=gPrice(g,st);
    const lv=gLvl(g.id),md=gMode(g.id),nxt=g.modes[lv],upc=g.up[lv-1];
    const ctrl=own?`<div class="modes">${g.modes.map((m,j)=>j<lv?`<button class="mchip${m===md&&on?' sel':''}" data-gmode="${g.id}:${m}">${MODES[m]}</button>`:`<span class="mchip lock">${MODES[m]}</span>`).join('')}</div>${nxt?`<button class="btn ghost" style="margin-top:6px;width:100%" data-gup="${g.id}">${tl('Открыть «{0}» · {1}',MODES[nxt],cur(g.cur,upc))}</button>`:''}`:'';
    return `<div class="item gitem${on?' cur':''}"><span class="dots">${[1,2,3].map(i=>`<img src="img/bulb-${g.img||g.id}${i}.webp" alt="">`).join('')}</span><div><b>${g.n}</b><small>${g.modes.length>1?tl('режимов: {0}',g.modes.length):tl('без режимов')}</small></div>${on?`<button class="btn ghost" data-goff>${tl('Снять')}</button>`:own?`<button class="btn gold" data-gon="${g.id}">${tl('Надеть')}</button>`:`<button class="btn ${g.cur==='d'?'':'gold'}" data-gbuy="${g.id}">${cur(g.cur,pr)}</button>`}${ctrl?`<div class="gctrl">${ctrl}</div>`:''}</div>`}).join('')}</div>`}
  if(shopTab==='royal'){const P=S.prem||{},have=owned(),st=S.stage,rg=GT_G.find(g=>g.id==='royal'),gon=((S.gar||{})[st]||{}).on==='royal';
   body=`<p class="note">${tl('Особые товары только за кристаллы — их не найти в сундуках и подарках.')}</p>
   <h3 class="gsec">${tl('Легендарные игрушки')}</h3><div class="sgrid">${CAT.filter(o=>o.r===3).map(o=>`<div class="scard r4"><div class="sart big"><img src="img/orn-${o.id}.webp" alt=""></div><b>${o.n}</b><small>${tl('+{0} Сияния',RG[3])}</small>${have.has(o.id)?`<button class="btn ghost" disabled>${tl('Есть ✓')}</button>`:`<button class="btn" data-legbuy="${o.id}">${cur('d',LEG_P)}</button>`}</div>`).join('')}</div>
   <h3 class="gsec">${tl('Ёлка и гирлянда')}</h3><div class="sgrid">
   <div class="scard r4"><div class="sart big"><img src="${SKIN.img}" alt=""></div><b>${tl('Ледяная хрустальная ёлка')}</b><small>${tl('Скин для всех этапов роста')}</small>${P.skin?(skinOn()?`<button class="btn ghost" data-skinoff>${tl('Снять')}</button>`:`<button class="btn gold" data-skinon>${tl('Надеть')}</button>`):`<button class="btn" data-skinbuy>${cur('d',SKIN_P)}</button>`}</div>
   <div class="scard r4"><div class="sart">${[1,2,3].map(i=>`<img src="img/bulb-royal${i}.webp" alt="">`).join('')}</div><b>${rg.n}</b><small>${tl('Все 6 режимов сразу · на любой этап ёлки')}</small>${!P.gar?`<button class="btn" data-rgbuy>${cur('d',rg.p)}</button>`:st<GAR_FROM?`<small>${tl('Гирлянды — с этапа 3')}</small>`:gon?`<button class="btn ghost" data-goff>${tl('Снять')}</button>`:`<button class="btn gold" data-gon="royal">${tl('Надеть')}</button>`}</div></div>`}
  return tabs+body},
 duel:()=>{if(!opp)opp=newOpp();qDay();
  return `<div class="vs"><div>${mini(S.stage,1)}<b>${tl('Ты')}</b><small>${STAGES[S.stage].n}</small></div><em>VS</em><div>${mini(opp.st)}<b>${opp.n}</b><small>${STAGES[opp.st].n}</small></div></div>
  <button class="btn gold" style="width:100%;min-height:52px;font-size:19px" data-fight>${tl('В бой!')}</button>
  <h3 class="gsec">${tl('Позвать друга в бой')}</h3>${shareBtns('d')}
  <p class="note" style="margin-top:8px">${tl('Сбей снежками все игрушки с ёлки соперника. «В бой!» — против бота, а друга позови ниже: бой будет вживую, броски по очереди.')}</p>
  <p class="note">${tl('Боёв с полной наградой сегодня: {0} из {1}',Math.max(0,DUEL_FULL-S.q.played),DUEL_FULL)}</p>
  <h3 class="gsec">${tl('Задания дня')}</h3><div class="list">${QUESTS.map(q=>{const v=Math.min(S.q[q.k],q.t),done=v>=q.t,got=S.q.cl.includes(q.id);
   return `<div class="quest${done?' done':''}"><div><b>${q.n}</b><small>${tl('{0} из {1} · награда: {2}',v,q.t,q.rn)}</small><div class="qbar"><i style="width:${v/q.t*100}%"></i></div></div>${got?'<b style="color:#7dffb0">✓</b>':done?`<button class="btn gold" data-qclaim="${q.id}">${tl('Забрать')}</button>`:''}</div>`}).join('')}</div>`},
 tour:()=>`<p class="note">${tl('Турниры появятся позже: например, недельный рейтинг по победам с призами для лучших.')}</p><div class="item"><div><b>${tl('Скоро')}</b><small>${tl('Сначала доделаем дуэль 1 на 1.')}</small></div></div>`,
 lang:()=>`<div class="list">${LANGS.map(([c,n])=>`<button class="btn ${c===LANG?'gold':'ghost'}" style="width:100%" data-lang="${c}">${n}</button>`).join('')}</div>`,
 advent:()=>{const t=advToday();
  return `${advIsDec()?'':DEBUG?`<p class="note">${tl('Сейчас не декабрь, поэтому календарь в тест-режиме: «сегодня» — {0} декабря.',t)} <button class="btn ghost" style="min-height:34px;padding:2px 10px;font-size:13px;margin-top:4px" data-advnext>${tl('Тест: следующий день')}</button></p>`:`<p class="note">${tl('Календарь работает с 1 по 31 декабря. Возвращайся в декабре!')}</p>`}<div class="adv">${ADV.map((r,i)=>{const d=i+1,got=S.adv.includes(d),now=d===t,miss=d<t&&!got,lock=d>t;
   return `<button class="aw${got?' got':''}${now&&!got?' today':''}${miss?' miss':''}${lock?' lock':''}${d===31?' big':''}" data-adv="${d}" ${lock?'disabled':''} aria-label="${tl('Окошко {0}',d)}"><b class="dn">${d}</b><img src="${advImg(r)}" alt="">${r.t||r.d?'<i class="star">★</i>':''}${got?'<small>✓</small>':d===31?`<small>${tl('большой подарок')}</small>`:now?`<small>${tl('сегодня')}</small>`:miss?`<small>${tl('3 крист.')}</small>`:''}</button>`}).join('')}</div><p class="note" style="margin-top:10px">${tl('Каждый день открывается одно окошко: подарочная коробка, пряничный домик или конфета-хлопушка. ★ — особый день: верхушка или кристаллы. Пропущенное окошко можно открыть позже за 3 кристалла. 31-е — Ледяной сундук!')}</p>`},
 daily:()=>{const ready=S.chestAt<=Date.now(),left=Math.max(0,3-S.wins);
  return `<div class="list">${loginHTML()}<div class="item" style="border-color:var(--gold)"><img src="img/gift-magic.webp" alt="" style="height:46px;width:46px;object-fit:contain;flex:0 0 auto"><div><b>${tl('Адвент-календарь')}</b><small>${tl('31 окошко с подарками до Нового года')}${advToday()>0&&!S.adv.includes(advToday())?tl(' · сегодня есть подарок!'):''}</small></div><button class="btn gold" data-open-adv>${tl('Открыть')}</button></div><div class="item"><div><b>${tl('Сундук')}</b><small>${ready?tl('Готов, можно открыть'):tl('Бесплатный, раз в 2 часа · откроется через {0}',clock(S.chestAt-Date.now()))}</small></div>${ready?`<button class="btn gold" data-chest>${tl('Открыть')}</button>`:`<button class="btn ghost price" data-speed>${tl('Ускорить · {0} крист.',speedPrice())}</button>`}</div>
  <div class="item"><div><b>${tl('Подарки под ёлкой')}</b><small>${tl('Появляются сами раз в 2 часа, до 3 штук — заходи забирать. Красный и фиолетовый — монеты и Сияние, иногда игрушка. Золотой алмазный — редкий: кристаллы и шанс редкой игрушки.')}</small></div></div>
  <div class="item"><div><b>${tl('Утреннее сияние ×2')}</b><small>${left?tl('Ещё {0} из 3 побед сегодня дают двойное Сияние',left):tl('На сегодня бонус использован, завтра снова')}</small></div></div></div>`},
 col:()=>{const have=owned();return `<p class="note">${tl('Собери все 5 игрушек коллекции: +20 кристаллов и +80 Сияния.')}</p>`+COLS.map(c=>{const it=CAT.filter(o=>o.col===c.id),n=it.filter(o=>have.has(o.id)).length;
  return `<div class="col${c.r===3?' legcol':''}"><h3>${c.n}<span>${S.colDone.includes(c.id)?tl('собрана ✓'):tl('{0} из 5',n)}</span></h3>${c.r===3?`<p class="note">${tl('Легендарная коллекция — только в магазине, вкладка «Премиум».')}</p>`:''}<div class="grid">${it.map(o=>`<div class="orn r${o.r} ${have.has(o.id)?'':'off'}">${icon(o)}<span>${o.s}</span></div>`).join('')}</div></div>`}).join('')},
 gift:()=>{const g={};for(const o of S.inv){if(!byId[o.id])continue;(g[o.id]=g[o.id]||[]).push(o.u)}const ids=Object.keys(g);
  if(!ids.length)return `<p class="note">${tl('В коробке пусто — подарить нечего. Игрушки дают сундуки, подарки под ёлкой и магазин.')}</p>`;
  return `<p class="note">${tl('Выбери игрушку — она повиснет на ёлке друга ({0}).',esc(VISIT?VISIT.n:''))}</p><div class="gpick">${ids.map(id=>`<button class="gp r${byId[id].r}" data-giftu="${g[id][0]}"><img src="img/orn-${id}.webp" alt=""><b>${byId[id].n}</b>${g[id].length>1?`<i>×${g[id].length}</i>`:''}</button>`).join('')}</div>`},
 wait:()=>`<div class="waitbox"><div class="wspin">❄️</div><p><b>${tl('Ждём друга…')}</b></p><p class="note">${tl('Как только друг откроет ссылку, начнётся бой. Не закрывай это окно.')}</p>${shareBtns('w')}</div>`,
 friends:()=>{const gave=S.giftDay===today();
  /* подарки друзьям заработают вместе с сервером — пока только в тест-режиме */
  return `${liveOK()?`<div class="col"><h3>🎄 ${tl('Ёлки друзей')}</h3></div><p class="note">${tl('Заходи в гости и вешай другу игрушку — раз в день каждому.')}</p>${friendsHTML()}`:''}${DEBUG&&!liveOK()?`<div class="item"><div><b>${tl('Подарок другу')}</b><small>${tl('Раз в день можно повесить игрушку на ёлку друга.')}</small></div><button class="btn gold" data-gift ${gave?'disabled':''}>${tl(gave?'Завтра':'Подарить')}</button></div>
  <div class="item" style="margin-top:8px"><div><b>${tl('Тест: подарок от друга')}</b><small>${tl('Так выглядит, когда подарок получаешь ты.')}</small></div><button class="btn ghost" data-getgift>${tl('Получить')}</button></div>`:''}
  <div class="col"><h3>${tl('За приглашения')}<span>${tl('приглашено: {0}',S.invites)}</span></h3></div><p class="note">${tl('Позови друзей в игру — за них крутые награды: кристаллы, подарки и сундуки!')}</p>${shareBtns('r')}<div class="list">${INV.map(r=>{const P=invPrize(r),got=(S.invGot||[]).includes(r.n),ready=S.invites>=r.n&&!got;
   return `<div class="item inv${ready?' ready':''}${got?' got':''}"><img class="invimg" src="${P.img}" alt=""><div><b>${r.n} ${tl(r.n===1?'друг':r.n<5?'друга':'друзей')}</b><small>${tl('{0} кристаллов + {1}',r.cr,P.name)}</small></div>${got?'<b style="color:#7dffb0">✓</b>':ready?`<button class="btn gold" data-invclaim="${r.n}">${tl('Забрать')}</button>`:`<small class="invp">${Math.min(S.invites,r.n)}/${r.n}</small>`}</div>`}).join('')}</div>
  <p class="note">${tl('Друг засчитается только после своей первой дуэли.')}</p>${DEBUG?`<button class="btn ghost" style="width:100%" data-invite>${tl('Тест: +1 приглашённый друг')}</button>
  <button class="reset" data-reset>${tl(resetArm?'Точно? Нажми ещё раз':'Сбросить весь прогресс (тест)')}</button>`:''}`}
};
$('sBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lang){if(b.dataset.lang!==LANG)setLang(b.dataset.lang);return close()}
 if('openAdv' in b.dataset){return openSheet('advent')}
 if('advnext' in b.dataset){S.advDay=Math.min(31,(S.advDay||1)+1)}
 if(b.dataset.adv){const d=+b.dataset.adv,t=advToday();if(d<=t&&!S.adv.includes(d)){if(d<t){if(S.crys<3)return toast(tl('Нужно 3 кристалла'));S.crys-=3}S.adv.push(d);advOpen(d)}}
 if(b.dataset.stab){shopTab=b.dataset.stab;return openSheet('shop')}
 if(b.dataset.hang)return startPlacing(+b.dataset.hang);
 if(b.dataset.tbuy){const t=TOPS.find(x=>x.id===b.dataset.tbuy);if(t.cur==='d'){if(S.crys<t.p)return toast(tl('Не хватает кристаллов'));S.crys-=t.p}else{if(S.coins<t.p)return toast(tl('Не хватает монет'));S.coins-=t.p}if(!S.tops)S.tops=[];const first=!S.tops.length;S.tops.push(t.id);S.topper=t.id;if(first)addGlow(25);toast(tl('{0} на макушке!',t.n)+(first?tl(' +25 Сияния'):''))}
 if(b.dataset.ton){S.topper=b.dataset.ton;toast(tl('Верхушка поставлена'))}
 if('toff' in b.dataset){S.topper=null;toast(tl('Верхушка снята'))}
 if(b.dataset.gmode){const [id,m]=b.dataset.gmode.split(':');if(!S.gmode)S.gmode={};S.gmode[id]=m;const st=S.stage;if(!S.gar)S.gar={};const gs=S.gar[st];if(gs&&gs.own.includes(id))gs.on=id;toast(tl('Режим «{0}»',MODES[m]))}
 if(b.dataset.gup){const g=GT_G.find(x=>x.id===b.dataset.gup),lv=gLvl(g.id),c=g.up[lv-1];if(g.cur==='d'){if(S.crys<c)return toast(tl('Не хватает кристаллов'));S.crys-=c}else{if(S.coins<c)return toast(tl('Не хватает монет'));S.coins-=c}if(!S.gup)S.gup={};S.gup[g.id]=lv+1;if(!S.gmode)S.gmode={};S.gmode[g.id]=g.modes[lv];toast(tl('Открыт режим «{0}»!',MODES[g.modes[lv]]))}
 if(b.dataset.gbuy||b.dataset.gon||'goff' in b.dataset){if(!S.gar)S.gar={};const st=S.stage,gs=S.gar[st]||(S.gar[st]={own:[],on:null});
  if(b.dataset.gbuy){const g=GT_G.find(x=>x.id===b.dataset.gbuy),pr=gPrice(g,st);
   if(g.cur==='d'){if(S.crys<pr)return toast(tl('Не хватает кристаллов'));S.crys-=pr}else{if(S.coins<pr)return toast(tl('Не хватает монет — сыграй дуэль'));S.coins-=pr}
   const first=!gs.own.length;gs.own.push(g.id);gs.on=g.id;if(first)addGlow(20);toast(tl('Гирлянда «{0}» на ёлке!',g.n)+(first?tl(' +20 Сияния'):''))}
  if(b.dataset.gon){gs.on=b.dataset.gon;toast(tl('Гирлянда надета'))}
  if('goff' in b.dataset){gs.on=null;toast(tl('Гирлянда снята'))}}
 if(b.dataset.buycol){const it=SHOP_ORN.find(x=>x[0]===b.dataset.buycol);if(!it)return;const [id,p]=it;if(S.coins<p)return toast(tl('Не хватает монет — сыграй дуэль'));S.coins-=p;
  const pool=CAT.filter(o=>o.col===id),have=owned(),miss=pool.filter(o=>!have.has(o.id)),src=miss.length&&Math.random()<.5?miss:pool,o=src[Math.floor(Math.random()*src.length)],isNew=!have.has(o.id);
  give(o.id);save();showLoot(COLS.find(c=>c.id===id).n,`img/orn-${o.id}.webp`,null,[{k:'orn',id:o.id,isNew}])}
 if('fight' in b.dataset){return startFight()}
 if(b.dataset.qclaim){qDay();const q=QUESTS.find(x=>x.id===b.dataset.qclaim);if(!S.q.cl.includes(q.id)&&S.q[q.k]>=q.t){S.q.cl.push(q.id);if(q.rw.coins)S.coins+=q.rw.coins;if(q.rw.crys)S.crys+=q.rw.crys;if(q.rw.glow)addGlow(q.rw.glow);sfx('coin');toast(tl('Задание выполнено: {0}',q.rn))}}
 if('chest' in b.dataset)openChest();
 if(b.dataset.chbuy)buyChest(b.dataset.chbuy);
 if('speed' in b.dataset){const sp=speedPrice();if(S.crys<sp)return toast(tl('Нужно {0} кристаллов',sp));S.crys-=sp;S.chestAt=Date.now();toast(tl('Сундук готов — открывай!'))}
 if('gift' in b.dataset){S.giftDay=today();S.coins+=10;toast(tl('Игрушка улетела другу. +10 монет за доброту'))}
 if('getgift' in b.dataset)toast(tl('Друг повесил тебе «{0}» — она в коробке',give(roll(0)).n));
 if(b.dataset.visit){visitFriend(+b.dataset.visit);return}
 if(b.dataset.giftu){hangGift(+b.dataset.giftu);return}
 if(b.dataset.share){shareLink(b.dataset.share);return}
 if(b.dataset.copy){copyLink(b.dataset.copy);return}
 if('invite' in b.dataset){S.invites++;toast(tl(INV.some(r=>r.n===S.invites)?'Друг приглашён! Забери награду':'Друг приглашён'))}
 if(b.dataset.invclaim)claimInv(+b.dataset.invclaim);
 if('login' in b.dataset)claimLogin();
 /* премиум */
 if(b.dataset.legbuy){const o=byId[b.dataset.legbuy];if(!o||o.r!==3||owned().has(o.id))return;if(S.crys<LEG_P)return toast(tl('Не хватает кристаллов'));S.crys-=LEG_P;give(o.id);save();
  showLoot(o.n,`img/orn-${o.id}.webp`,null,[{k:'orn',id:o.id,isNew:true}])}
 if('skinbuy' in b.dataset){if(S.prem&&S.prem.skin)return;if(S.crys<SKIN_P)return toast(tl('Не хватает кристаллов'));S.crys-=SKIN_P;S.prem={...(S.prem||{}),skin:true};S.skin='ice';sfx('grow');toast(tl('Ледяная ёлка твоя! Снять или надеть — во вкладке «Премиум»'))}
 if('skinon' in b.dataset&&S.prem&&S.prem.skin){S.skin='ice';toast(tl('Скин надет'))}
 if('skinoff' in b.dataset){S.skin=null;toast(tl('Скин снят'))}
 if('rgbuy' in b.dataset){const g=GT_G.find(x=>x.id==='royal');if(S.prem&&S.prem.gar)return;if(S.crys<g.p)return toast(tl('Не хватает кристаллов'));S.crys-=g.p;S.prem={...(S.prem||{}),gar:true};
  if(S.stage>=GAR_FROM){if(!S.gar)S.gar={};const gs=S.gar[S.stage]||(S.gar[S.stage]={own:[],on:null});gs.on='royal'}sfx('sparkle');toast(tl('Гирлянда «{0}» твоя!',g.n))}
 if('reset' in b.dataset){if(!resetArm)resetArm=true;else{resetArm=false;S=fresh();last=null;renderGifts();toast(tl('Прогресс сброшен'))}}
 render();if(cur)openSheet(cur)});
function showAva(){const a=$('ava');a.className='ava'+(S.hero?' h-'+S.hero:'');const h=$('heroOnPlaza');if(S.hero){h.src=`img/hero-${S.hero}.webp`;h.parentElement.className='hero h-'+S.hero}else h.parentElement.className='hero off'}
/* ===== ДИАЛОГИ ГЕРОЯ: обучение для новичка и подсказки =====
   S.tut: 0 — обучение идёт (если закрыть игру — продолжится), 1 — пройдено/пропущено; у старых сохранений поля нет — обучение не показываем.
   el — что подсветить на этом шаге */
const TUT=[
 {t:'Привет! Я {0}. Добро пожаловать в нашу снежную деревню! Давай покажу, что здесь есть.'},
 {t:'Это наша ёлка. Чем больше на ней игрушек, тем больше Сияния — и тем выше она растёт. Всего 5 этапов роста!',el:'#globe'},
 {t:'Нажми «Ёлка» внизу и выбери игрушку — она сразу повиснет на ветках. Каждый новый вид игрушки даёт Сияние.',el:'.nav [data-open=tree]'},
 {t:'Монеты дают дуэли, бесплатный сундук у ёлки (раз в 2 часа) и подарки под ёлкой. Заглядывай почаще!',el:'#chestBtn'},
 {t:'В «Дуэли» сбивай снежками игрушки с ёлки соперника. За победы — монеты и Сияние, а задания дня дают ещё больше.',el:'.nav [data-open=duel]'},
 {t:'В магазине есть игрушки, верхушки, гирлянды и сундуки с сюрпризами.',el:'.nav [data-open=shop]'},
 {t:'Собери все 5 игрушек одной коллекции — получишь кристаллы и много Сияния.',el:'.nav [data-open=col]'},
 {t:'А в «Наградах» каждый день ждут подарок за вход и окошко адвент-календаря. Не пропускай!',el:'.house[data-open=daily]'},
 {t:'Вот и всё! Повесь первые игрушки на ёлку. Если что — нажми на меня, подскажу.'}];
const heroName=()=>tl(S.hero==='f'?'Снежная хозяюшка':'Добрый странник');
let tk=null;
function talk(list,onEnd){if(tk)tkEnd(true);tk={list,i:0,onEnd};$('tkAva').className='ava big h-'+(S.hero||'m');$('tkName').textContent=heroName();$('talk').classList.add('on');tkShow()}
function tkShow(){const s=tk.list[tk.i],p=$('tkText'),last=tk.i===tk.list.length-1;document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));if(s.el){const e=document.querySelector(s.el);if(e)e.classList.add('hl')}
 /* текст «печатается»; нажатие сразу допечатывает */
 clearInterval(tk.timer);p.textContent='';tk.typing=true;let n=0;tk.timer=setInterval(()=>{n+=2;p.textContent=s.text.slice(0,n);if(n>=s.text.length){clearInterval(tk.timer);tk.typing=false}},reduce?1:22);
 $('tkNext').textContent=tl(last?(tk.list.length>1?'Начать!':'Понятно'):'Далее');$('tkSkip').style.display=last?'none':''}
function tkNext(){if(!tk)return;if(tk.typing){clearInterval(tk.timer);tk.typing=false;$('tkText').textContent=tk.list[tk.i].text;return}if(tk.i<tk.list.length-1){tk.i++;tkShow()}else tkEnd()}
function tkEnd(silent){if(!tk)return;clearInterval(tk.timer);document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));$('talk').classList.remove('on');const f=tk.onEnd;tk=null;if(f&&!silent)f()}
$('tkNext').onclick=e=>{e.stopPropagation();tkNext()};$('tkSkip').onclick=e=>{e.stopPropagation();tkEnd()};document.querySelector('.tk-b').onclick=()=>tkNext();
function startTut(){S.tut=0;save();talk(TUT.map((s,i)=>({text:i?tl(s.t):tl(s.t,heroName()),el:s.el})),()=>{S.tut=1;save();if(loginState().ready)setTimeout(()=>openSheet('daily'),300)})}
document.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{const first=!S.hero;S.hero=b.dataset.hero;save();$('heroPick').classList.remove('on');showAva();
 /* первый раз: ник → обучение (или сразу бой, если пришёл по ссылке-вызову; обучение покажем при следующем входе) */
 if(first)askNick(()=>{if(LIVE_IN){S.tut=0;save();setTimeout(()=>joinLive(LIVE_IN[1]),300)}else setTimeout(startTut,400)});else toast(tl(S.hero==='m'?'Добро пожаловать, Добрый странник!':'Добро пожаловать, Снежная хозяюшка!'))});
$('ava').onclick=()=>{$('nickEdit').hidden=!S.hero;$('heroPick').classList.add('on')};
$('nickEdit').onclick=()=>{$('heroPick').classList.remove('on');askNick(null)};
$('visitHome').onclick=leaveVisit;
$('visitGift').onclick=()=>{if(!VISIT)return;if(VISIT.gifted)return toast(tl('Сегодня ты уже дарил(а) игрушку этому другу. Завтра — снова!'));openSheet('gift')};
/* «+» у монет и кристаллов: монеты — магазин; кристаллы пока не продаются (Telegram Stars — позже) — подсказка, где их взять */
document.querySelectorAll('.ui-top .pill').forEach((p,i)=>{if(!p.querySelector('.plus'))return;p.style.cursor='pointer';p.onclick=()=>{if(p.title===tl('Монеты')||i===0)openSheet('shop');else toast(tl('Кристаллы дают за задания дня, календарь, коллекции и друзей. Скоро — покупка за Telegram Stars ⭐'))}});
if(!S.hero)$('heroPick').classList.add('on');showAva();
function steam(){if(reduce||!S.hero||document.hidden)return;const m=$('mouth');for(let i=0;i<3;i++)setTimeout(()=>{const p=document.createElement('i');p.className='steam';p.style.setProperty('--sx',((Math.random()-.3)*3).toFixed(1)+'cqw');m.appendChild(p);setTimeout(()=>p.remove(),2500)},i*220)}
setInterval(steam,3200);
$('stLbl').onclick=()=>showGrow(4500);
$('heroBox').onclick=()=>{const h=$('heroBox');h.classList.remove('hop');void h.offsetWidth;h.classList.add('hop');steam();if(tk)return;
 /* нажатие на героя — случайная подсказка из обучения (шаги 2–8) */
 const s=TUT[1+Math.floor(Math.random()*(TUT.length-2))];talk([{text:tl(s.t),el:s.el}])};
function fitSigns(){const W=$('stage').clientWidth;document.querySelectorAll('.sign[data-w]').forEach(el=>{let fs=3.6;el.style.fontSize=fs+'cqw';const max=W*el.dataset.w/100;while(el.offsetWidth>max&&fs>2){fs-=.1;el.style.fontSize=fs.toFixed(1)+'cqw'}});
 /* подписи нижнего меню: длинные слова на других языках чуть уменьшаем, чтобы не вылезали */
 document.querySelectorAll('.nav button>span:last-child').forEach(s=>{s.style.fontSize='';let fs=12.5;const max=s.parentElement.clientWidth-2;while(s.offsetWidth>max&&fs>9){fs-=.5;s.style.fontSize=fs+'px'}})}
fitSigns();addEventListener('resize',fitSigns);if(document.fonts)document.fonts.ready.then(fitSigns);
/* ===== СНЕЖНАЯ ПЕРЕСТРЕЛКА ===== */
const DRIFTS={"1":{"a":1.89,"b":0.026,"p":[0,0.123,0.167,0.273,0.322,0.449,0.586,0.674,0.718,0.767,0.78,0.802,0.837,0.863,0.885,0.903,0.912,0.921,0.925,0.921,0.912,0.903,0.89,0.872,0.855,0.855,0.846,0.846,0.863,0.89,0.907,0.943,0.784,0.749,0.7,0.533,0.405,0.379,0.3,0.256,0]},"2":{"a":1.392,"b":0.032,"p":[0,0,0.233,0.265,0.28,0.392,0.476,0.519,0.54,0.571,0.64,0.688,0.714,0.746,0.767,0.788,0.804,0.82,0.825,0.836,0.868,0.873,0.894,0.899,0.926,0.926,0.825,0.757,0.735,0.709,0.72,0.72,0.55,0.497,0.476,0.429,0.349,0.328,0.302,0.243,0]},"4":{"a":1.406,"b":0.02,"p":[0,0.092,0.12,0.169,0.197,0.221,0.297,0.337,0.357,0.394,0.462,0.494,0.514,0.538,0.631,0.671,0.695,0.731,0.799,0.835,0.863,0.888,0.908,0.92,0.944,0.944,0.795,0.743,0.639,0.558,0.534,0.502,0.466,0.378,0.317,0.281,0.261,0.237,0.173,0.145,0]}};
const OPT=[[.5,.3],[.37,.52],[.63,.5],[.3,.74],[.7,.72]];
const IMG={};function img(src){if(!IMG[src]){const i=new Image();i.src=src;IMG[src]=i}return IMG[src]}
let F=null;['fight-sky','fight-ground','drift1','drift2','drift4','snowball','splash1','splash2','splash3','splash4'].forEach(n=>img(`img/${n}.webp`));if(DEBUG){window.dbgF=()=>F;window.dbgS=()=>S;window.dbgD=DRIFTS}
function newOpp(){const ns=tl('Маша|Дима|Аня|Костя|Лиза').split('|');return {n:ns[Math.floor(Math.random()*ns.length)],st:2+Math.floor(Math.random()*3)}}
/* L — данные боя с другом вживую от сервера (иначе бой с ботом), code — код вызова */
function startFight(L,code){close();musicScene('fight');qDay();
 if(L){const i=L.opp.info||{},ids=(Array.isArray(i.ids)?i.ids:[]).slice(0,5).map(x=>byId[x]?x:'bas1');while(ids.length<5)ids.push('bas1');
  opp={n:String(L.opp.n||tl('Друг')).slice(0,40),st:Math.max(0,Math.min(4,i.st|0)),ids,hero:i.hero==='f'?'f':'m',skin:i.skin==='ice'}}
 else if(!opp)opp=newOpp();
 const R=L?rng(L.seed):Math.random; // у обоих друзей одинаковые сугроб и ветер
 const a=$('arena');a.classList.add('on');$('aRes').classList.remove('on');
 const cv=$('ac'),W=400,cw=innerWidth,ch=innerHeight,sc=Math.min(cw/W,ch/560),H=ch/sc,ox=(cw-W*sc)/2,dpr=devicePixelRatio||1;cv.width=cw*dpr;cv.height=ch*dpr;
 const pst=Math.max(2,S.stage),bst=opp.st,G=H*.68,th=Math.min(175,H*.32);
 const pIds=myIds();
 const mk=(st,cx,ids,me,osk)=>{const sk=me?skinOn():osk,im=img(sk?SKIN.img:`img/tree-${st+1}-top.webp`),A=sk?SKIN.gar:GAR[st+1];const tw=th*(A.w/A.h);return {im,cx,tw,orn:OPT.map(([fx,fy],i)=>({id:ids[i],x:cx-tw/2+fx*tw,y:G-th+fy*th,r:12,fall:0,vy:0}))}};
 F={W,H,G,sc,ox,dpr,L:-ox/sc,R:W+ox/sc,th,g:430,wind:0,round:1,max:6,turn:'p',ball:null,parts:[],drag:null,timer:10,hitsP:0,hitsB:0,over:false,wait:false,
  P:mk(pst,62,pIds,1),B:mk(bst,338,L?opp.ids:OPT.map(()=>roll()),0,L&&opp.skin),wall:(()=>{const ks=Object.keys(DRIFTS),k=ks[Math.floor(R()*ks.length)],d=DRIFTS[k],dw=Math.min(165,118*d.a),dh=dw/d.a;return {k,x:200,dw,dh,d,hw:dw/2}})(),fx:[],
  winds:L?Array.from({length:6},()=>Math.round((R()*2-1)*70)):null,
  heroP:img(`img/hero-${S.hero||'m'}.webp`),heroB:img(`img/hero-${L?opp.hero:S.hero==='f'?'m':'f'}.webp`),lp:{x:108,y:G-56},lb:{x:292,y:G-56},
  stars:Array.from({length:40},()=>[-ox/sc+Math.random()*(W+2*ox/sc),Math.random()*G*.6,Math.random()*1.4+.3])};
 if(L){F.live={code,me:L.me,n:0,first:L.me==='a'?'p':'b',shots:[],busy:false};F.turn=F.live.first;F.live.timer=setInterval(livePoll,800)}
 newWind();hud();$('aHint').style.opacity=F.turn==='p'?1:0;F.last=performance.now();requestAnimationFrame(loop)}
function newWind(){F.wind=F.winds?F.winds[F.round-1]||0:Math.round((Math.random()*2-1)*70);const w=F.wind,n=Math.round(Math.abs(w)/23);$('aWind').textContent=(n?tl('Ветер {0} {1}',w<0?'←':'→',n):tl('Безветрие'))+tl(' · раунд {0}/{1}',Math.min(F.round,F.max),F.max)}
function hud(){const o=(T,lbl)=>`<span>${lbl}</span><span class="orbs">${T.orn.map(x=>`<img src="img/orn-${x.id}.webp" class="${x.fall?'lost':''}" alt="">`).join('')}</span>`;
 $('hudP').innerHTML=o(F.P,tl('Ты'));$('hudB').innerHTML=o(F.B,esc(opp.n));
 $('aTurn').textContent=F.over?tl('Бой окончен'):F.turn==='p'?tl('Твой ход · {0}',Math.ceil(F.timer)):tl('Ход соперника')}
function toW(e){const r=$('ac').getBoundingClientRect();return {x:(e.clientX-r.left-F.ox)/F.sc,y:(e.clientY-r.top)/F.sc}}
$('ac').addEventListener('pointerdown',e=>{if(!F||F.over||F.turn!=='p'||F.ball||F.wait)return;$('ac').setPointerCapture(e.pointerId);F.drag={s:toW(e),c:toW(e)};$('aHint').style.opacity=0});
$('ac').addEventListener('pointermove',e=>{if(F&&F.drag)F.drag.c=toW(e)});
$('ac').addEventListener('pointerup',e=>{if(!F||!F.drag)return;const d=F.drag;F.drag=null;const v=aimV(d);if(Math.hypot(v.x,v.y)<60)return;throwBall('p',v.x,v.y)});
$('ac').addEventListener('pointercancel',()=>{if(F)F.drag=null});
function aimV(d){let vx=(d.s.x-d.c.x)*3.4,vy=(d.s.y-d.c.y)*3.4;const m=Math.hypot(vx,vy),mx=560;if(m>mx){vx*=mx/m;vy*=mx/m}return {x:vx,y:vy}}
function throwBall(who,vx,vy){sfx('whoosh');const l=who==='p'?F.lp:F.lb;F.ball={x:l.x,y:l.y-10,vx,vy,who,tr:[]}}
/* скорость броска, чтобы снежок от соперника прилетел в точку (tx,ty) — с учётом ветра и в обход сугроба */
function aimAt(tx,ty){const x0=F.lb.x,y0=F.lb.y-10,sol=T=>[(tx-x0-.5*F.wind*T*T)/T,(ty-y0-.5*F.g*T*T)/T],clear=T=>{const [ux,uy]=sol(T);for(let q=0;q<T;q+=.01){const x=x0+ux*q+.5*F.wind*q*q,y=y0+uy*q+.5*F.g*q*q;if(y>wallTop(x))return false}return true};let T=1.1;const cand=[];for(let q=.9;q<=2.2;q+=.05)if(clear(q))cand.push(q);if(cand.length)T=cand[Math.floor(Math.random()*Math.min(4,cand.length))];return sol(T)}
function botTurn(){if(F.over)return;const live=F.P.orn.filter(o=>!o.fall);if(!live.length)return;const t=live[Math.floor(Math.random()*live.length)];
 const miss=Math.random()<.42,over=Math.random()<.5,tx=miss?(over?F.P.cx+(Math.random()*2-1)*20:F.P.cx+F.P.tw*.62+Math.random()*8):t.x,ty=miss?(over?F.G-F.th-12-Math.random()*25:F.G-2):t.y;let [vx,vy]=aimAt(tx,ty);const err=.06;vx*=1+(Math.random()*2-1)*err;vy*=1+(Math.random()*2-1)*err;
 const f=F;setTimeout(()=>{if(F===f&&!F.over)throwBall('b',vx,vy)},800)}
/* --- бой с другом: опрос сервера, повтор бросков друга, отправка своих --- */
function livePoll(){const f=F,L=f&&f.live;if(!L||f.over){if(L)clearInterval(L.timer);return}if(L.busy)return;L.busy=true;
 api('/live/poll',{code:L.code}).then(r=>{L.busy=false;if(F!==f||f.over||!r||!r.ok)return;L.shots=Array.isArray(r.shots)?r.shots:[];
  const other=L.me==='a'?'b':'a';if(r.gone||r.res===other+':left'){if(L.n>=L.shots.length)return oppLeft()}
  applyOpp()})}
function applyOpp(){const L=F&&F.live;if(!L||F.over||F.turn!=='b'||F.ball||F.wait)return;const n=L.n;if(n>=L.shots.length)return;
 L.n++;if((n%2===0)===(L.me==='a'))return applyOpp(); // это мой бросок — он уже учтён
 const o=L.shots[n]|0;F.wait=true;const f=F;setTimeout(()=>{if(F!==f||f.over)return;F.wait=false;oppShot(o)},500)}
function oppShot(o){if(o===-2){toast(tl('У соперника вышло время'));return endShot()}
 const t=o>=0?F.P.orn[o]:null;let tx,ty;if(t&&!t.fall){tx=t.x;ty=t.y}else{o=-1;const over=Math.random()<.5;tx=over?F.P.cx+(Math.random()*2-1)*20:F.P.cx+F.P.tw*.62+Math.random()*8;ty=over?F.G-F.th-12-Math.random()*25:F.G-2}
 const [vx,vy]=aimAt(tx,ty);throwBall('b',vx,vy);F.ball.force=o}
function sendShot(code,i,o,tries=0){api('/live/shot',{code,i,o}).then(r=>{if(!r&&tries<8)setTimeout(()=>sendShot(code,i,o,tries+1),700)})}
function oppLeft(){if(!F||F.over)return;toast(tl('Соперник вышел из боя'));finish(F.live.n>0||F.hitsP>0?'win':'none')}
function splat(x,y,col='#fff'){sfx('splat');F.fx.push({x,y,t:0});for(let i=0;i<6;i++)F.parts.push({x,y,vx:(Math.random()-.5)*160,vy:-Math.random()*160,l:.6+Math.random()*.4,c:col})}
/* бросок закончился. o — итог моего броска для друга: номер сбитой игрушки, -1 промах, -2 не успел.
   Раунд: сначала бросает first (с ботом и у пригласившего — я), потом второй; итог проверяем в конце раунда */
function endShot(o){const who=F.turn;F.ball=null;F.wait=true;hud();
 if(F.live&&who==='p')sendShot(F.live.code,F.live.n++,o===undefined?-1:o);
 const f=F;setTimeout(()=>{if(F!==f||F.over)return;F.wait=false;
 const pl=F.P.orn.filter(o=>!o.fall).length,bl=F.B.orn.filter(o=>!o.fall).length,first=F.live?F.live.first:'p';
 if(who===first){if(who==='p'&&!bl)toast(tl('Все игрушки сбиты! У соперника последний бросок…'));if(who==='b'&&!pl)toast(tl('Все твои игрушки сбиты! Последний бросок за тобой…'));
  F.turn=who==='p'?'b':'p';F.timer=10;hud();if(F.turn==='b'){if(F.live)applyOpp();else botTurn()}else sfx('bell');return}
 if(!bl&&!pl)return finish('draw');if(!bl)return finish('win');if(!pl)return finish('lose');F.round++;if(F.round>F.max)return finish(pl>bl?'win':pl<bl?'lose':'draw');
 F.turn=first;F.timer=10;newWind();hud();if(F.turn==='p')sfx('bell');else if(F.live)applyOpp();else botTurn()},650)}
function wallTop(x){const w=F.wall,u=(x-(w.x-w.dw/2))/w.dw;if(u<0||u>1)return 1e9;const i=u*40,i0=Math.floor(i),f=i-i0,p=w.d.p[i0]*(1-f)+(w.d.p[Math.min(40,i0+1)])*f;if(p<=0)return 1e9;return F.G+5-w.dh*(w.d.b+p)+3}
function loop(now){if(!F||!$('arena').classList.contains('on'))return;const dt=Math.min(.033,(now-F.last)/1000);F.last=now;
 if(!F.over&&F.turn==='p'&&!F.ball&&!F.wait&&!F.drag){F.timer-=dt;if(F.timer<=0){F.timer=10;toast(tl('Время вышло — ход переходит'));endShot(-2)}else if(Math.floor(F.timer*4)!==F._t){F._t=Math.floor(F.timer*4);hud();if(F.timer<3.2&&F._t%4===0)sfx('tick')}}
 const b=F.ball;if(b){for(let s=0;s<2;s++){const h=dt/2;b.vx+=F.wind*h;b.vy+=F.g*h;b.x+=b.vx*h;b.y+=b.vy*h}b.tr.push([b.x,b.y]);if(b.tr.length>14)b.tr.shift();
  const T=b.who==='p'?F.B:F.P;let done=false;
  /* снежок друга (force): летит с заранее известным итогом — сбивает только «свою» игрушку или ничего */
  const knock=(o,k)=>{o.fall=1;o.vy=-60;sfx('chime');if(b.who==='p')F.hitsP++;else F.hitsB++;splat(b.x,b.y,'#ffe08a');b.hit=k;done=true};
  for(let k=0;k<T.orn.length;k++){const o=T.orn[k];if(b.force!==undefined&&b.force!==k)continue;if(!o.fall&&Math.hypot(b.x-o.x,b.y-o.y)<o.r+8){knock(o,k);break}}
  if(!done&&b.y>wallTop(b.x)){splat(b.x,b.y);done=true}
  if(!done&&(b.y>F.G||b.x<F.L-40||b.x>F.R+40)){if(b.y>F.G)splat(b.x,F.G);done=true}
  if(done){if(b.force>=0&&b.hit===undefined&&!T.orn[b.force].fall)knock(T.orn[b.force],b.force);endShot(b.who==='p'?(b.hit===undefined?-1:b.hit):undefined)}}
 for(const T of [F.P,F.B])for(const o of T.orn)if(o.fall===1){o.vy+=600*dt;o.y+=o.vy*dt;if(o.y>F.G+6){o.y=F.G+6;o.fall=2;sfx('clink')}}
 F.fx=F.fx.filter(f=>(f.t+=dt)<.42);
 F.parts=F.parts.filter(p=>(p.l-=dt)>0);for(const p of F.parts){p.vy+=400*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 draw();requestAnimationFrame(loop)}
function draw(){const c=$('ac').getContext('2d'),k=F.sc*F.dpr;c.setTransform(k,0,0,k,F.ox*F.dpr,0);const {W,H,G,L,R}=F;
 c.fillStyle='#bfe3ff';c.fillRect(L,0,R-L,H);
 const sky=img('img/fight-sky.webp');if(sky.complete&&sky.naturalWidth){const iw=sky.naturalWidth,ih=sky.naturalHeight,z=Math.max((R-L)/iw,G/(ih*.8)),dw=iw*z;c.drawImage(sky,(L+R)/2-dw/2,G-ih*.8*z,dw,ih*z)}
 const gd=img('img/fight-ground.webp');if(gd.complete&&gd.naturalWidth){const gh=70,gw=gh*gd.naturalWidth/gd.naturalHeight;let g2=c.createLinearGradient(0,G+gh-12,0,H);g2.addColorStop(0,'#d3dff1');g2.addColorStop(.3,'#e2eaf7');g2.addColorStop(1,'#eef3fb');c.fillStyle=g2;c.fillRect(L,G+gh-12,R-L,H-G);for(let x=L-((L%gw)+gw)%gw-gw;x<R;x+=gw)c.drawImage(gd,x,G-4,gw+1,gh);let g3=c.createLinearGradient(0,G+gh-40,0,G+gh-4);g3.addColorStop(0,'rgba(214,226,243,0)');g3.addColorStop(1,'#d3dff1');c.fillStyle=g3;c.fillRect(L,G+gh-40,R-L,38)}else{c.fillStyle='#eef4ff';c.fillRect(L,G,R-L,H-G)}
 let gr=c.createLinearGradient(0,G-8,0,G+6);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.9)');c.fillStyle=gr;c.fillRect(L,G-8,R-L,14);
 for(const T of [F.P,F.B]){c.fillStyle='rgba(90,120,180,.25)';c.beginPath();c.ellipse(T.cx,G+2,T.tw*.38,5,0,0,7);c.fill();
  if(T.im.complete&&T.im.naturalWidth)c.drawImage(T.im,T.cx-T.tw/2,G-F.th,T.tw,F.th);
  for(const o of T.orn){const im=img(`img/orn-${o.id}.webp`);if(!im.complete||!im.naturalWidth)continue;const h=26,ww=h*im.width/im.height;c.globalAlpha=o.fall===2?.8:1;c.drawImage(im,o.x-ww/2,o.y-h*.42,ww,h);c.globalAlpha=1}}
 const w=F.wall,dr=img(`img/drift${w.k}.webp`);if(dr.complete&&dr.naturalWidth)c.drawImage(dr,w.x-w.dw/2,G+5-w.dh,w.dw,w.dh);
 const hh=74;for(const [im,l,flip] of [[F.heroP,F.lp,1],[F.heroB,F.lb,0]])/* картинки героев смотрят влево: своего отражаем, чтобы смотрел на соперника */{if(!im.complete||!im.naturalWidth)continue;const ww=hh*im.width/im.height;c.fillStyle='rgba(90,120,180,.3)';c.beginPath();c.ellipse(l.x,G+4,ww*.4,4,0,0,7);c.fill();c.save();c.translate(l.x,G+4);if(flip)c.scale(-1,1);c.drawImage(im,-ww/2,-hh,ww,hh);c.restore()}
 if(F.drag){const v=aimV(F.drag);let x=F.lp.x,y=F.lp.y-10,vx=v.x,vy=v.y;for(let i=0;i<9;i++){for(let s=0;s<4;s++){const h=.012;vy+=F.g*h;x+=vx*h;y+=vy*h}c.beginPath();c.arc(x,y,3.4-i*.25,0,7);c.fillStyle='rgba(255,255,255,.95)';c.fill();c.lineWidth=1;c.strokeStyle='rgba(40,70,140,.7)';c.stroke()}
  const pw=Math.hypot(v.x,v.y)/560;c.fillStyle='rgba(40,60,120,.35)';c.fillRect(F.lp.x-26,G+14,52,7);c.fillStyle=pw>.85?'#ff5d74':'#ffb020';c.fillRect(F.lp.x-26,G+14,52*pw,7)}
 const sb=img('img/snowball.webp'),b=F.ball;if(b){c.fillStyle='rgba(255,255,255,.55)';b.tr.forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,1.5+i*.3,0,7);c.fill()});
  if(sb.complete&&sb.naturalWidth){c.save();c.translate(b.x,b.y);c.rotate(b.x/9);c.drawImage(sb,-9,-9,18,18);c.restore()}else{c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,8,0,7);c.fill()}}
 for(const f of F.fx){const fr=Math.min(3,Math.floor(f.t/.105)),im=img(`img/splash${4-fr}.webp`);if(!im.complete||!im.naturalWidth)continue;const hh2=[30,30,32,26][fr],ww2=hh2*im.width/im.height;c.globalAlpha=fr===3?Math.max(0,1-(f.t-.315)/.105):1;c.drawImage(im,f.x-ww2/2,f.y-hh2/2,ww2,hh2);c.globalAlpha=1}
 for(const p of F.parts){c.globalAlpha=Math.max(0,p.l);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2.4,0,7);c.fill()}c.globalAlpha=1}
function finish(res){F.over=true;
 /* бой с другом: сообщаем серверу итог; «none» — друг ушёл до первого броска, боя не было, наград нет */
 if(F.live){clearInterval(F.live.timer);if(res!=='none')api('/live/end',{code:F.live.code,res})}
 if(res==='none'){hud();$('aRes').innerHTML=`<div class="box"><h3>${tl('Бой не состоялся')}</h3><p>${tl('Друг вышел до первого броска.')}</p><div class="two"><button class="btn ghost" id="aHome">${tl('На площадь')}</button></div></div>`;$('aRes').classList.add('on');$('aHome').onclick=quitFight;return}
 api('/duel').then(fromServer);setTimeout(()=>sfx(res),250);hud();qDay();S.q.played++;S.q.hits+=F.hitsP;if(res==='win')S.q.wins++;
 /* награда: победа 40 монет / 10 Сияния (первые 3 победы дня ×2 Сияния), ничья 25/6, поражение 15/4.
    Первые DUEL_FULL боёв дня — полная награда, дальше в 4 раза меньше (чтобы нельзя было бесконечно фармить) */
 const w=res==='win',tired=S.q.played>DUEL_FULL,x2=w&&S.wins<3&&!tired;let c=w?40:res==='draw'?25:15,g=w?10:res==='draw'?6:4;if(x2)g*=2;if(tired){c=Math.round(c/4);g=Math.max(1,Math.round(g/4))}if(w)S.wins++;S.coins+=c;
 let drop='';if(!tired&&Math.random()<(w?.15:.05))drop=`<p>${tl('Выпала игрушка: <b>{0}</b>!',giveN(roll()))}</p>`;addGlow(g);render();
 $('aRes').innerHTML=`<div class="box"><h3>${tl(w?'Победа!':res==='draw'?'Ничья':'Поражение')}</h3><p>${tl('Сбито игрушек: {0} из 5',F.hitsP)}</p><p>${tl('+{0} монет · +{1} Сияния',c,g)}${x2?' (×2)':''}</p>${drop}${tired?`<p class="note">${tl('Сегодня награды за бои уменьшены. Полные вернутся завтра!')}</p>`:''}<div class="two"><button class="btn gold" id="aAgain">${tl('Ещё бой')}</button><button class="btn ghost" id="aHome">${tl('На площадь')}</button></div></div>`;
 $('aRes').classList.add('on');$('aAgain').onclick=F.live?()=>{quitFight();openSheet('duel')}:()=>{opp=null;startFight()};$('aHome').onclick=quitFight}
function quitFight(){if(F&&F.live)clearInterval(F.live.timer);musicScene('main');$('arena').classList.remove('on');F=null;opp=null;render()}
$('aQuit').onclick=()=>{if(F&&!F.over){toast(tl('Бой прерван'));if(F.live)api('/live/end',{code:F.live.code,res:'left'})}quitFight()};
/* ===== ЗВУКИ (рисуются кодом, без файлов) ===== */
const SND={ctx:null,master:null,mus:null,noise:null,mode:0,timer:null};
try{SND.mode=+(localStorage.getItem('snowglobe-sound')||0)}catch(e){}
function sndInit(){if(SND.ctx){if(SND.ctx.state==='suspended')SND.ctx.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=new AC();SND.ctx=c;
 /* ограничитель громкости: много звуков сразу не «перегружают» динамик (не хрипит и не свистит) */
 const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.25;lim.connect(c.destination);
 SND.master=c.createGain();SND.master.gain.value=.8;SND.master.connect(lim);
 SND.mus=c.createGain();SND.mus.gain.value=0;SND.mus.connect(SND.master);
 const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND.noise=b;
 musicApply()}
const sfxOn=()=>SND.ctx&&SND.mode<2;
function tone(f,dur,{type='sine',vol=.2,at=.005,t0=0,slide=0,dest}={}){const c=SND.ctx,t=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(dest||SND.master);o.start(t);o.stop(t+dur+.05)}
function noise(dur,{f=1000,q=1,type='bandpass',vol=.3,t0=0,f2=0,at=.005}={}){const c=SND.ctx,t=c.currentTime+t0,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
 s.buffer=SND.noise;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(SND.master);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const SFX={
 click:()=>tone(620,.06,{type:'triangle',vol:.12}),
 whoosh:()=>noise(.32,{f:350,f2:1600,q:2,vol:.35,at:.06}),
 splat:()=>{noise(.22,{f:900,type:'lowpass',vol:.5});tone(140,.16,{vol:.25,slide:55})},
 chime:()=>{[2093,2637,3136].forEach((f,i)=>tone(f,.9,{vol:.11,t0:i*.03}));tone(4186,.35,{vol:.05,t0:.02})},
 clink:()=>{tone(2900,.08,{type:'triangle',vol:.08});tone(3500,.06,{type:'triangle',vol:.06,t0:.07})},
 tick:()=>tone(1150,.04,{type:'square',vol:.05}),
 bell:()=>{tone(880,.5,{vol:.1});tone(1320,.4,{vol:.06,t0:.01})},
 coin:()=>{tone(988,.09,{type:'square',vol:.06});tone(1319,.3,{type:'square',vol:.06,t0:.08})},
 sparkle:()=>{for(let i=0;i<6;i++)tone(NOTE(84+[0,4,7,12,16,19][i]),.35,{vol:.07,t0:i*.06})},
 pop:()=>tone(320,.12,{vol:.18,slide:760}),
 rustle:()=>{for(let i=0;i<3;i++)noise(.13,{f:4200,f2:2600,type:'bandpass',q:.7,vol:.07,t0:i*.06})},
 win:()=>{[72,76,79,84].forEach((n,i)=>tone(NOTE(n),i<3?.25:.8,{type:'triangle',vol:.16,t0:i*.13}));setTimeout(()=>sfxOn()&&SFX.sparkle(),520)},
 lose:()=>[67,63,60].forEach((n,i)=>tone(NOTE(n),i<2?.3:.7,{type:'triangle',vol:.14,t0:i*.22})),
 draw:()=>[72,72].forEach((n,i)=>tone(NOTE(n),.3,{type:'triangle',vol:.13,t0:i*.2})),
 grow:()=>{[60,64,67,72,76,79,84].forEach((n,i)=>tone(NOTE(n),.4,{type:'triangle',vol:.12,t0:i*.07}));setTimeout(()=>sfxOn()&&SFX.sparkle(),500)},
};
/* один и тот же звук не чаще, чем раз в SFX_GAP мс (при быстрых нажатиях звуки не копятся) */
const SFX_GAP={rustle:220,click:50,pop:60,coin:80,sparkle:150,chime:60,splat:60,tick:100},sfxLast={};
function sfx(k){try{if(!sfxOn()||!SFX[k])return;const now=performance.now(),g=SFX_GAP[k]||40;if(now-(sfxLast[k]||0)<g)return;sfxLast[k]=now;SFX[k]()}catch(e){}}
/* ===== ФОНОВАЯ МУЗЫКА: своя зимняя мелодия-вальс (без чужих авторских прав) ===== */
const CH={C:[48,[64,67,72]],Am:[45,[64,69,72]],F:[41,[65,69,72]],G:[43,[62,67,71]],G7:[43,[62,65,71]],D7:[38,[62,66,72]],Em:[40,[64,67,71]],Dm:[38,[62,65,69]],A:[45,[64,69,73]]};
/* Трек 1: «Jingle Bells» (Дж. Пирпонт, 1857 — общественное достояние), своя аранжировка */
const JB_V=[['C',[67,1,76,1,74,1,72,1]],['C',[67,3,67,.5,67,.5]],['C',[67,1,76,1,74,1,72,1]],['F',[69,4]],
 ['F',[69,1,77,1,76,1,74,1]],['G7',[71,4]],['G7',[79,1,79,1,77,1,74,1]],['C',[76,4]],
 ['C',[67,1,76,1,74,1,72,1]],['C',[67,4]],['C',[67,1,76,1,74,1,72,1]],['F',[69,3,69,1]],
 ['F',[69,1,77,1,76,1,74,1]],['G7',[79,1,79,1,79,1,79,1]],['G7',[81,1,79,1,77,1,74,1]],['C',[72,2,79,2]]];
const JB_C=[['C',[76,1,76,1,76,2]],['C',[76,1,76,1,76,2]],['C',[76,1,79,1,72,1.5,74,.5]],['C',[76,4]],
 ['F',[77,1,77,1,77,1.5,77,.5]],['C',[77,1,76,1,76,1,76,.5,76,.5]],['D7',[76,1,74,1,74,1,76,1]],['G7',[74,2,79,2]],
 ['C',[76,1,76,1,76,2]],['C',[76,1,76,1,76,2]],['C',[76,1,79,1,72,1.5,74,.5]],['C',[76,4]],
 ['F',[77,1,77,1,77,1.5,77,.5]],['C',[77,1,76,1,76,1,76,.5,76,.5]],['G7',[79,1,79,1,77,1,74,1]],['C',[72,4]]];
/* Трек 2: свой зимний вальс */
const WALTZ=[['C',[76,1,79,1,84,1]],['Am',[83,2,81,1]],['F',[81,1,79,1,77,1]],['G',[79,2,74,1]],
 ['C',[76,1,79,1,76,1]],['Em',[74,2,76,1]],['F',[77,1,81,1,84,1]],['G',[83,3]],
 ['Am',[84,1,83,1,81,1]],['F',[81,2,77,1]],['C',[79,1,76,1,72,1]],['G',[74,3]],
 ['F',[77,1,81,1,79,1]],['G',[77,1,74,1,71,1]],['C',[72,3]],['C',[0,3]],
 ['F',[81,1,84,1,89,1]],['G',[86,2,83,1]],['Em',[79,1,83,1,88,1]],['Am',[84,3]],
 ['Dm',[77,1,81,1,86,1]],['G',[84,1,83,1,81,1]],['C',[79,2,76,1]],['C',[79,3]],
 ['F',[81,1,79,1,77,1]],['G',[74,1,79,1,83,1]],['Em',[83,2,79,1]],['A',[85,1,81,1,76,1]],
 ['Dm',[77,2,81,1]],['G',[79,1,77,1,74,1]],['C',[76,2,74,1]],['C',[72,3]]];
/* Трек 3: своя лёгкая мелодия для боя (маримба, мягко) */
const FIGHT=[['C',[67,.5,72,.5,76,1,74,.5,72,.5,67,1]],['Am',[69,.5,72,.5,76,1,79,1,76,1]],['F',[77,.5,76,.5,74,1,72,.5,69,.5,72,1]],['G',[71,1,74,1,79,2]],
 ['C',[76,.5,79,.5,76,.5,72,.5,74,1,76,1]],['Am',[72,.5,76,.5,81,1,79,.5,76,.5,72,1]],['Dm',[74,.5,77,.5,81,1,77,.5,74,.5,69,1]],['G',[71,.5,74,.5,71,.5,67,.5,0,2]],
 ['F',[69,1,72,.5,77,.5,76,1,72,1]],['G',[71,1,74,.5,79,.5,77,1,74,1]],['Em',[76,.5,79,.5,83,1,79,.5,76,.5,71,1]],['Am',[72,.5,76,.5,81,2,0,1]],
 ['Dm',[77,.5,76,.5,74,.5,72,.5,74,1,77,1]],['G',[79,.5,77,.5,74,.5,71,.5,74,1,67,1]],['C',[72,1,76,1,79,.5,76,.5,72,1]],['C',[72,2,0,2]]];
const TRACKS=[{beat:.42,meter:4,bells:true,bars:[...JB_C,...JB_V,...JB_C,...JB_C.map(([c,m])=>[c,m.map((v,i)=>i%2?v:v&&v+12)])]},
              {beat:.5,meter:3,bells:false,bars:WALTZ},{beat:.38,meter:4,soft:true,bars:[...FIGHT,...FIGHT]}];
const LISTS={main:[0],fight:[2]};let PLAY=[];SND.scene='main';
function buildPlay(){PLAY=[];LISTS[SND.scene].forEach(ti=>TRACKS[ti].bars.forEach((_,bi)=>PLAY.push([ti,bi])))}buildPlay();
function musicScene(sc){if(SND.scene===sc)return;SND.scene=sc;buildPlay();if(SND.timer){clearInterval(SND.timer);SND.timer=null;const c=SND.ctx,g=SND.mus.gain;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(0,c.currentTime,.15);setTimeout(()=>{if(SND.mode===0&&!SND.timer){SND.restart=true;musicApply()}},1300)}}
function celesta(n,t,dur){const c=SND.ctx,f=NOTE(n);[[1,.07],[2,.022],[3.01,.008]].forEach(([m,v])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.9/m);o.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+dur+1)})}
function pluck(ns,t,v=.022){const c=SND.ctx,fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1700;fl.connect(SND.mus);
 ns.forEach(n=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=NOTE(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);g.connect(fl);o.start(t);o.stop(t+.5)})}
function bass(n,t,len){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=NOTE(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+len+.1)}
function marimba(n,t,dur){const c=SND.ctx,f=NOTE(n),fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=2200;fl.connect(SND.mus);const len=Math.min(.55,dur+.25);
 [[1,.085],[4,.012]].forEach(([m,v])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+(m>1?.08:len));o.connect(g);g.connect(fl);o.start(t);o.stop(t+len+.05)})}
function shaker(t,v){const c=SND.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;fl.type='bandpass';fl.frequency.value=2600;fl.Q.value=.8;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.07);s.connect(fl);fl.connect(g);g.connect(SND.mus);s.start(t,Math.random()*.5);s.stop(t+.1)}
function sleigh(t,v){const c=SND.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;fl.type='highpass';fl.frequency.value=7000;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.12);s.connect(fl);fl.connect(g);g.connect(SND.mus);s.start(t,Math.random()*.5);s.stop(t+.15)}
function schedBar(k,t){const [ti,bi]=PLAY[k%PLAY.length],tr=TRACKS[ti],B=tr.beat,[ch,mel]=tr.bars[bi],[root,tri]=CH[ch];
 if(tr.soft){bass(root,t,B*1.5);bass(root+7,t+2*B,B*1.5);pluck(tri,t+B,.012);pluck(tri,t+3*B,.012);for(let i=0;i<8;i++)shaker(t+i*B/2,i%2?.012:.02);
  let x=0;for(let i=0;i<mel.length;i+=2){const n=mel[i],d=mel[i+1];if(n)marimba(n,t+x*B,d*B);x+=d}return B*tr.meter}
 if(tr.meter===3){bass(root,t,B*2.6);pluck(tri,t+B);pluck(tri,t+2*B,.016)}
 else{bass(root,t,B*1.6);bass(root+7,t+2*B,B*1.6);pluck(tri,t+B,.018);pluck(tri,t+3*B,.018);for(let i=0;i<8;i++)sleigh(t+i*B/2,i%2?.025:.045)}
 let x=0;for(let i=0;i<mel.length;i+=2){const n=mel[i],d=mel[i+1];if(n){celesta(n,t+x*B,d*B);if(d>=2)celesta(n+12,t+x*B+.02,d*B*.5)}x+=d}
 if(bi===tr.bars.length-1)for(let i=0;i<5;i++)celesta([84,88,91,96,100][i],t+B*1.2+i*.09,.2);
 return B*tr.meter}
function musicApply(){if(!SND.ctx)return;const c=SND.ctx,on=SND.mode===0;
 if(!SND.rev){const len=c.sampleRate*2.6,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  SND.rev=c.createConvolver();SND.rev.buffer=ir;const wet=c.createGain();wet.gain.value=.45;SND.mus.disconnect();const dry=c.createGain();dry.gain.value=.8;
  SND.mus.connect(dry);dry.connect(SND.master);SND.mus.connect(SND.rev);SND.rev.connect(wet);wet.connect(SND.master)}
 SND.mus.gain.setTargetAtTime(on?(SND.scene==='fight'?.3:.55):0,c.currentTime,SND.restart?.05:.5);SND.restart=false;
 if(on&&!SND.timer){let bar=0,next=c.currentTime+.3;SND.timer=setInterval(()=>{while(next<c.currentTime+1.2){next+=schedBar(bar,next);bar++}},250)}
 if(!on&&SND.timer){clearInterval(SND.timer);SND.timer=null}}
function sndBtnPaint(){const b=$('sndBtn');if(!b)return;b.dataset.m=SND.mode;b.setAttribute('aria-label',tl(['Звук и музыка включены','Только звуки','Звук выключен'][SND.mode]))}
$('sndBtn').addEventListener('click',e=>{e.stopPropagation();sndInit();SND.mode=(SND.mode+1)%3;try{localStorage.setItem('snowglobe-sound',SND.mode)}catch(_){}
 sndBtnPaint();musicApply();toast(tl(['Звук и музыка включены','Музыка выключена, звуки остались','Звук выключен'][SND.mode]));sfx('click')});
document.addEventListener('pointerdown',sndInit,{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#sndBtn'))sfx('click')},true);
sndBtnPaint();if(DEBUG){window.dbgSND=SND;window.dbgPlay=()=>PLAY[0][0]+":"+PLAY.length}

render();renderGifts();spawnGifts();
const LINK_FROM=(/^[rd](\d+)$/.exec(START)||LIVE_IN||[])[LIVE_IN?2:1]||null; // чью ссылку открыли — становимся друзьями
let treeSent='';const treeSnap=()=>{const t={st:S.stage,tr:S.tree.map(o=>[o.id,o.x,o.y]),tp:S.topper||'',gar:((S.gar||{})[S.stage]||{}).on||'',sk:skinOn()?'ice':'',hero:S.hero||'m'},j=JSON.stringify(t);if(j===treeSent)return undefined;treeSent=j;return t};
api('/hello',{ref:S.ref||null,stage:S.stage,nick:S.nick||null,tree:treeSnap(),fr:LINK_FROM}).then(fromServer); // сервер: отметиться, ник, друзья, онлайн
/* онлайн: раз в минуту, пока игра на экране, отмечаемся на сервере и обновляем счётчики */
const ping=()=>{const t=treeSnap();api('/ping',t?{tree:t}:{}).then(r=>{if(!r&&t)treeSent='';fromServer(r)})};
setInterval(()=>{if(!document.hidden)ping()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping();else{const t=treeSnap();if(t)api('/ping',{tree:t})}});
function afterStart(d){
if(S.hero&&LIVE_IN)setTimeout(()=>joinLive(LIVE_IN[1]),d); // пришёл по ссылке-вызову — сразу в бой с другом
else if(S.hero&&S.tut===0)setTimeout(startTut,d); // обучение не досмотрели — продолжаем
/* ссылка «вызов на дуэль» без сервера — просто открываем окно Дуэли */
else if(S.hero&&/^d\d+$/.test(START))setTimeout(()=>{openSheet('duel');toast(tl('Друг вызывает тебя на снежную дуэль!'))},d);
/* первый вход за день — сразу показываем награду за вход */
else if(S.hero&&loginState().ready)setTimeout(()=>openSheet('daily'),d)}
/* у игрока ещё нет ника (старое сохранение) — сначала спрашиваем ник */
if(S.hero&&!S.nick)setTimeout(()=>askNick(()=>afterStart(300)),600);else afterStart(700);
}

/* ===== Запуск =====
   В Telegram сначала смотрим облако: там и в памяти устройства может лежать по сохранению.
   Берём более свежее (поле ts — время последнего сохранения; у старых его нет — тогда больше Сияния). */
(function(){
 const KEY='snowglobe-proto-v1';
 const mark=j=>{try{const o=JSON.parse(j);return o&&typeof o==='object'?[o.ts||0,o.glow||0]:null}catch(e){return null}};
 CLOUD.load(cj=>{
  let lj=null;try{lj=localStorage.getItem(KEY)}catch(e){}
  const c=cj&&mark(cj),l=lj&&mark(lj);let use=lj;
  if(c&&(!l||c[0]>l[0]||(c[0]===l[0]&&c[1]>l[1]))){use=cj;try{localStorage.setItem(KEY,cj)}catch(e){}}
  else if(l&&lj!==cj)CLOUD.push(lj); // в облаке старее (или пусто) — отправляем туда то, что на устройстве
  bootGame(use);
 });
 /* свернули/закрыли игру — сразу дописываем облако, не дожидаясь паузы */
 document.addEventListener('visibilitychange',()=>{if(document.hidden)CLOUD.flush()});
 window.addEventListener('pagehide',()=>CLOUD.flush());
})();
