(()=>{
'use strict';
if(!['www.instagram.com','instagram.com'].includes(location.hostname)||location.protocol!=='https:')return;
if(globalThis.SilansCheck)return;
function current(){
 const id=location.pathname.match(/^\/([a-z0-9._]{1,30})(?:\/(?:followers|following))?\/?$/i)?.[1]?.toLowerCase();
 if(!id||/^(explore|accounts|direct|stories|reels?|p|notifications|about|help|challenge)$/.test(id))return '';
 return id;
}
function mine(u){
 if(!u||current()!==u)return false;
 const header=[...document.querySelectorAll('header,main [role="banner"]')].find(h=>
   [...h.querySelectorAll('h1,h2,h3,[role="heading"]')].some(e=>e.textContent.trim().toLowerCase().replace(/^@/,'')===u)||
   [...h.querySelectorAll('a[href]')].some(a=>a.origin===location.origin&&a.pathname.toLowerCase().replace(/\/$/,'')==='/'+u+'/followers'));
 if(!header)return false;
 return [...header.querySelectorAll('a[href],button,[role="button"]')].some(e=>
  (e.origin===location.origin&&/^\/accounts\/edit\/?$/.test(e.pathname))||
  /^(edit profile|редактировать профиль)$/i.test(e.textContent.trim()));
}
let active;
globalThis.SilansCheck={open(lang){
 const owner=current();
 if(active&&active.owner===owner){active.show(lang);return true}
 if(active)active.close();
 if(!mine(owner))return false;
 launch(owner,lang);return true;
}};
function launch(owner,lang){
 const root='/'+owner;
 const host=document.createElement('div');
 host.style.cssText='all:initial;position:fixed;z-index:2147483647;top:12px;right:12px;width:min(330px,calc(100vw - 24px));color-scheme:dark';
 const view=host.attachShadow({mode:'closed'});
 view.innerHTML=`<style>*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{appearance:none;border:1px solid #ffffff1c;cursor:pointer;background:#ffffff08;border-radius:10px;padding:9px 12px;line-height:1.3;font-weight:600;font-size:13px;transition:background .16s,border-color .16s}button:hover{border-color:#87e7ff87;background:#b9e4ff12}button:focus-visible,input:focus-visible{outline:2px solid #51efc1;outline-offset:2px}button:disabled{opacity:.43;cursor:default}button.main{border:0;background:linear-gradient(108deg,#51efc1,#4bbdff);color:#061529;font-weight:720;padding:12px}button.main:hover{filter:brightness(1.09)}button.danger{background:#ffb670;color:#211009;border-color:#ffcf8b}button.stop{background:#571a31;color:#ffb9ce;border-color:#ff7f9f91}button.mini{background:transparent;border:0;padding:6px;color:#aab8d4;font-size:12px}button.mini:hover{color:#fff}button.icon{width:28px;height:28px;padding:0;font-size:17px;color:#c7cce8}
[hidden]{display:none!important}
.shell{isolation:isolate;position:relative;overflow:hidden;background:radial-gradient(105% 42% at 10% -6%,#0e434a,transparent),radial-gradient(75% 57% at 105% 5%,#272450aa,transparent),#090c15;border-radius:20px;color:#f3f5ff;font:14px/1.45 "Segoe UI",system-ui,sans-serif;letter-spacing:normal;text-align:left;color-scheme:dark;box-shadow:0 20px 75px #0205158c;border:1px solid #98c1eb38}
.shell:before{content:"";position:absolute;pointer-events:none;z-index:-1;inset:0;background:radial-gradient(1.2px 1.2px at 5% 13%,#cfffff,transparent),radial-gradient(1px 1px at 23% 76%,#fff9,transparent),radial-gradient(1.3px 1.3px at 80% 40%,#83eff9,transparent),radial-gradient(1px 1px at 56% 22%,#fff8,transparent);background-size:143px 135px,94px 153px,81px 222px,135px 164px;mask-image:linear-gradient(#000,transparent 65%)}
header,.bar,footer,.inline{display:flex;align-items:center;gap:7px}header{padding:14px 15px;gap:6px}header svg,header img{width:40px;height:40px;flex-shrink:0}header div{flex:1;min-width:0;padding-left:3px}header b{display:block;font-size:16px;font-weight:700;letter-spacing:-.4px;white-space:nowrap}header span,.over{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#90dbc9;font-weight:650}
section{padding:0 18px 17px;overflow:auto;max-height:calc(96vh - 80px);scrollbar-width:thin}footer{padding-top:12px;margin-top:12px;border-top:1px solid #ffffff17;justify-content:space-between}
.bar{justify-content:space-between;flex-wrap:wrap}p{margin:7px 0 12px}small,.muted{color:#a9b2cb;font-size:12px;line-height:1.5}small{display:block}strong{font-weight:630}#account{font-size:13px;overflow-wrap:anywhere;color:#79eddb}#summary{margin:13px 0;border:1px solid #ffffff14;background:#ffffff07;border-radius:13px;padding:12px}#total{font-size:23px;letter-spacing:-.65px;font-weight:650;line-height:1.2}progress{display:block;appearance:none;margin:11px 0 0;width:100%;height:5px;border:0;border-radius:20px;overflow:hidden}progress::-webkit-progress-bar{background:#282b40}progress::-webkit-progress-value{background:linear-gradient(90deg,#51efc1,#4bbdff,#9482ff)}
input:not([type=checkbox]){display:block;background:#080c19;border-radius:9px;padding:10px 11px;border:1px solid #ffffff27;width:100%;margin:5px 0}input[type=checkbox]{accent-color:#51efc1;width:16px;height:16px;margin:0 6px 0 0}#ask{margin-bottom:12px}#info{font-size:14px}#hint{margin-top:9px}#batch{margin-top:12px;border-top:1px solid #ffffff1c;padding-top:10px}#people{overflow:auto;max-height:190px;margin:6px 0 10px;scrollbar-width:thin}#people label{display:flex;align-items:center;min-height:34px;font-size:13px;overflow-wrap:anywhere;cursor:pointer}#people label:hover{color:#8ff9dc}#people label:has(input:disabled){opacity:.6}#people label:has(input:checked){color:#9cf6df}.full{display:block;width:100%}.inline>*{flex:auto}.inline{margin:8px 0}#result{border-radius:10px;margin-top:10px;padding:10px;background:#182032;overflow-wrap:anywhere;font-size:12px;color:#cddbf8}#plan{padding:12px 0;color:#ffcc95;font-weight:600;max-height:210px;overflow:auto;overflow-wrap:anywhere}#confirm{margin-top:12px}#legend{font-size:12px;color:#c2c9d9;margin:8px 0;display:grid;gap:4px}.key:before{content:"";display:inline-block;margin-right:7px;width:8px;height:8px;border-radius:4px;background:var(--key)}#stop{width:100%;margin-top:8px}.wrap{overflow-wrap:anywhere}</style>
 <article class="shell">
  <header><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
<defs><linearGradient id="g" x1="8" y1="10" x2="112" y2="120" gradientUnits="userSpaceOnUse"><stop stop-color="#65ffd0"/><stop offset=".52" stop-color="#42dbeb"/><stop offset="1" stop-color="#9986ff"/></linearGradient></defs>
<rect x="2" y="2" width="124" height="124" rx="32" fill="#0b1020"/>
<g stroke="url(#g)" stroke-width="5"><circle cx="64" cy="64" r="39" opacity=".65"/><path d="M22 67C4 93 24 104 64 86S132 28 86 37" stroke-linecap="round"/></g>
<path d="m45 62 13 13 27-30" stroke="#0b1020" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
<path d="m45 62 13 13 27-30" stroke="url(#g)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="94" cy="90" r="7" fill="#69ffdb"/><path d="m32 15 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#e5fff9"/></svg><div><span>Voice Next Door</span><b>Silans IG Check</b></div><button id="lang" class="mini"></button><button id="fold" class="icon">−</button><button id="exit" class="icon">×</button></header>
  <section id="body">
   <div class="bar"><strong id="account"></strong><span class="over">V 2.0</span></div>
   <div id="summary" hidden><div id="total"></div><small id="caption"></small><progress id="progress" max="1" value="0"></progress></div>
   <div id="normal">
    <p id="info" aria-live="polite"></p>
    <div id="ask"><label for="count" id="countTitle" class="muted"></label><input id="count" inputmode="numeric" maxlength="15"></div>
    <button id="start" class="main full"></button><button id="pause" class="full" hidden></button>
    <div id="legend" hidden><div class="key" style="--key:#27b696" id="mutual"></div><div class="key" id="missing"></div></div>
    <small id="hint"></small>
    <button id="next" class="full" style="margin-top:10px" hidden></button>
    <div id="batch" hidden>
     <div class="bar"><strong id="num"></strong><button id="select" class="mini"></button></div>
     <div id="people"></div>
     <button id="review" class="main full"></button>
    </div>
   </div>
   <div id="reviewBox" hidden><p id="question"></p><div id="plan"></div><small id="warning"></small>
    <div class="inline"><button id="back"></button><button id="confirm" class="danger" style="margin:0"></button></div></div>
   <div id="running" hidden><p id="status" role="status"></p><button id="stop" class="stop"></button></div>
   <div id="result" role="status" hidden></div>
   <footer><button id="reset" class="mini"></button><button id="swap" class="mini"></button></footer>
  </section>
 </article>`;
 document.body.append(host);
 const $=id=>view.getElementById(id);
 const t=(en,ru)=>lang==='ru'?ru:en;
 const set=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str};
 const selected=new Set(), completed=new Set();
 let review=null, job=null, cache='', closed=false;
 function show(language){
   lang=language;$('body').hidden=false;set('fold','−');localize();run();
 }
 function localize(){
   set('lang',t('RU','EN'));set('account','@'+owner);set('countTitle',t('Exact followers count','Точное число подписчиков'));
   $('count').placeholder=t('Optional for highlighting','Для подсветки можно пропустить');
   $('exit').title=t('Close panel','Закрыть панель');$('fold').title=t('Minimize','Свернуть');
   set('pause',t('Pause','Пауза'));set('reset',t('Reset','Сбросить'));set('swap',t('Switch side','Сменить сторону'));
   set('review',t('Review selection →','Проверить выбор →'));set('mutual',t('Mutual','Взаимная подписка'));
   set('question',t('Unfollow these accounts in sequence?','Отписаться от этих аккаунтов по очереди?'));
   set('warning',t('Check every handle. Private accounts may require approval to follow again. Stop prevents further clicks. Instagram may restrict actions.','Проверь каждый ник. Для повторной подписки на закрытый профиль потребуется одобрение. «Стоп» отменит следующие нажатия. Instagram может ограничить действия.'));
   set('back',t('Back','Назад'));set('stop',t('Stop queue','Стоп'));set('next',t('Next match ↓','К следующему ↓'));
 }
 const bell=msg=>{$('result').hidden=!msg;set('result',msg)};
const text=el=>(el.textContent||'').replace(/[\u200b-\u200f\ufeff]/g,'').trim().toLowerCase();
const visible=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
const buttons='button,[role="button"]';
const relation=/^(?:following|вы подписаны|подписки|подписан[аы]?|вы подписан[а]?|подписаны на этот аккаунт)\s*[⌄▾˅]?$/i;
const remove=/^(?:remove|удалить|удалить подписчика)(?:\s+@?[a-z0-9._]+)?$/i;
const names=new Set(), seen=new Set(), marks=new Map();
let scanning=false, started=false, atEnd=false, lastGrowth=0, lastMove=0, bottomSince=0;
let manual=false, observed=0, startedAt=0, choices=[], message='', timer;
function parseCount(raw){
 const value=raw.toLowerCase().replace(/followers|подписчик(?:а|ов|и)?/g,'').trim();
 if(!/^(?:[0-9]+|[0-9]{1,3}(?:[,\s\u00a0\u202f][0-9]{3})+)$/.test(value))return 0;
 const n=Number(value.replace(/\D/g,''));
 return Number.isSafeInteger(n)&&n>0?n:0;
}
function readCount(){
 const link=[...document.querySelectorAll('header a[href],main [role="banner"] a[href]')].find(a=>a.origin===location.origin&&a.pathname.toLowerCase().replace(/\/$/,'')===root+'/followers');
 if(!link)return 0;
 for(const s of [link.title,...Array.from(link.querySelectorAll('[title]'),e=>e.title),text(link)]){
   const n=parseCount(s);
   if(n)return n;
 }
 return 0;
}
function clearPaint(){
 for(const [el,prev] of marks){
   for(const [p,v,priority] of prev)if(v)el.style.setProperty(p,v,priority);else el.style.removeProperty(p);
 }
 marks.clear();
}
function paint(found,complete){
 const keep=new Set();
 for(const [row,{u,button}] of found){
   const mutual=names.has(u);
   const color=mutual?'#27b696':complete?'#ff9a1f':'#70b4ff';
   const bg=mutual?'rgba(39,182,150,.16)':complete?'rgba(255,154,31,.19)':'rgba(80,155,250,.13)';
   for(const el of [row,button]){
     keep.add(el);
     if(!marks.has(el))marks.set(el,['outline','outline-offset','background-color'].map(p=>[p,el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]));
     if(marks.get(el).color===color&&el.style.getPropertyPriority('outline')==='important')continue;
     marks.get(el).color=color;
     el.style.setProperty('outline','2px '+(mutual||complete?'solid ':'dashed ')+color,'important');
     el.style.setProperty('outline-offset','-2px','important');
     if(el===row)el.style.setProperty('background-color',bg,'important');
   }
 }
 for(const [el,prev] of marks)if(!keep.has(el)){
   for(const [p,v,priority] of prev)if(v)el.style.setProperty(p,v,priority);else el.style.removeProperty(p);
   marks.delete(el);
 }
}
function reset(msg=''){
 scanning=started=atEnd=manual=false;
 lastGrowth=lastMove=bottomSince=observed=startedAt=0;
 names.clear();seen.clear();choices=[];clearPaint();message=msg;
 $('count').value='';selected.clear();completed.clear();review=null;cache='';$('people').replaceChildren();$('plan').replaceChildren();bell('');
}
function user(a){
 if(a.origin!==location.origin)return '';
 const u=a.pathname.match(/^\/(?:_u\/)?([A-Za-z0-9_.]{1,30})\/?$/)?.[1]?.toLowerCase();
 if(!u||u===owner||/^(?:explore|direct|p|accounts|reels?|stories|about|help|notifications)$/.test(u))return '';
 // A verified badge or an avatar may be inside the link. The path contains the handle.
 return u;
}
function rows(box,followers){
 const found=new Map();
 for(const b of box.querySelectorAll(buttons)){
   const match=followers?remove:relation;
   if(!match.test(text(b))&&!match.test((b.getAttribute('aria-label')||'').trim()))continue;
   if(!visible(b))continue;
   for(let row=b.parentElement;row&&row!==box;row=row.parentElement){
     if(row.getBoundingClientRect().height>190)break;
     const links=[...row.querySelectorAll('a[href]')];
     if(!links.length)continue;
     const ids=new Set(links.map(user).filter(Boolean));
     if(ids.size!==1)break;
     if(!followers&&[...row.querySelectorAll(buttons)].some(x=>remove.test(text(x))))break;
     found.set(row,{u:[...ids][0],button:b});
     break;
   }
 }
 return found;
}
function viewport(box,el){
 for(let p=el?.parentElement;p&&box.contains(p);p=p.parentElement)
   if(p.scrollHeight>p.clientHeight+2&&/auto|scroll/.test(getComputedStyle(p).overflowY))return p;
 return null;
}
function context(path){
 const all=[...document.querySelectorAll('[role="dialog"],dialog[open],[aria-modal="true"]')].filter(visible);
 const dialogs=all.filter(d=>!all.some(other=>other!==d&&d.contains(other)));
 const box=dialogs.length===1?dialogs[0]:null;
 if(!box)return {};
 const search=[...box.querySelectorAll('input')].some(e=>e.value.trim());
 const heading=[...box.querySelectorAll('h1,h2,h3,[role="heading"],span,div')].slice(0,70)
   .find(e=>e.childElementCount<=1&&!e.closest(buttons+',a')&&/^(followers|подписчики|following|подписки)$/.test(text(e))&&visible(e));
 const title=heading?text(heading):'';
 const mode=title?(/^(followers|подписчики)$/.test(title)?'followers':'following'):path===root+'/followers'?'followers':path===root+'/following'?'following':'';
 return {box,mode,search};
}
function info(status,hint=''){
 if($('info').textContent!==status)$('info').textContent=status;
 if($('hint').textContent!==hint)$('hint').textContent=hint;
}
function gather(box){
 const now=Date.now(), found=rows(box,true);
 const before=names.size;
 for(const {u} of found.values())names.add(u);
 if(names.size!==before){lastGrowth=now;bottomSince=0}
 const scroll=viewport(box,found.keys().next().value);
 const bottom=!scroll||scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-3;
 const loading=[...box.querySelectorAll('[role="progressbar"],[aria-busy="true"],[aria-label="Loading..."]')].some(visible);
 if(!bottom||loading||!found.size)bottomSince=0;
 else if(!bottomSince)bottomSince=now;
 // A count is a cross-check, never a stop condition. Wait for late batches at the bottom.
 if(bottomSince&&now-bottomSince>=3200&&now-lastGrowth>=3200){
   atEnd=true;scanning=false;message=t('Scan complete.','Прокрутка завершена.');return;
 }
 if(now-Math.max(lastMove,lastGrowth)>16000){
   scanning=false;message=t('Paused. Scroll and resume.','Пауза. Прокрути список и продолжи.');
   return;
 }
 if(scroll&&!bottom){
   const old=scroll.scrollTop;
   scroll.scrollTop+=Math.max(1,Math.floor(scroll.clientHeight*.76));
   if(old!==scroll.scrollTop)lastMove=now;
 }
}
function validCount(){
 const n=readCount();
 if(n)observed=n;
 if(!manual&&observed&&$('count').value!==String(observed))$('count').value=String(observed);
 const goal=parseCount($('count').value);
 return atEnd&&names.size>0&&names.size===goal&&(!observed||goal===observed);
}
function getContext(){
 return context(location.pathname.toLowerCase().replace(/\/$/,''));
}
function loaded(){
 const {box,mode,search}=getContext();
 if(mode!=='following'||search||!box)return new Map();
 return rows(box,false);
}
function eligible(found){
 const items=new Map(),duplicates=new Set();
 for(const [row,{u,button}] of found){
   if(names.has(u)||completed.has(u))continue;
   if(items.has(u))duplicates.add(u);
   items.set(u,{row,button});
 }
 for(const u of duplicates)items.delete(u);
 return items;
}
function options(items){
 for(const u of selected)if(!items.has(u))selected.delete(u);
 const signature=Array.from(items.keys()).join('|');
 if(signature!==cache){
   const pos=$('people').scrollTop;
   const fragment=document.createDocumentFragment();
   for(const [u,{row}] of items){
     const label=document.createElement('label');
     const input=document.createElement('input');input.type='checkbox';input.value=u;
     input.onchange=()=>{
       if(input.checked&&selected.size<10)selected.add(u);else selected.delete(u);
       run();
     };
     label.append(input,document.createTextNode('@'+u));fragment.append(label);
   }
   $('people').replaceChildren(fragment);$('people').scrollTop=pos;cache=signature;
 }
 for(const input of $('people').querySelectorAll('input')){
   input.checked=selected.has(input.value);input.disabled=!input.checked&&selected.size>=10;
 }
 set('num',t('Selected','Выбрано')+' '+selected.size+' / 10');
 set('select',selected.size?t('Clear','Очистить'):t('First ','Первые ')+Math.min(items.size,10));
 $('review').disabled=!selected.size;
}
function drawStage(){
 $('normal').hidden=!!review||!!job;$('reviewBox').hidden=!review||!!job;
 $('running').hidden=!job;$('reset').disabled=!!job;$('fold').disabled=!!job;
 $('lang').disabled=!!job;
}
function tick(){
 if(closed||job)return;
 if(current()!==owner){close();return}
 if(started&&Date.now()-startedAt>=1800000)reset(t('Scan expired. Scan again.','Прошло 30 минут. Повтори сбор.'));
 const {box,mode,search}=getContext();
 const followers=mode==='followers'&&!search,following=mode==='following'&&!search;
 if(scanning){
   if(followers&&!document.hidden)gather(box);
   else{scanning=false;message=t('Paused. Handles saved.','Пауза. Ники сохранены.');bottomSince=0}
 }
 const complete=validCount(),goal=parseCount($('count').value);
 const canQueue=complete&&mine(owner)&&following;
 const total=names.size+(goal?' / '+goal:'');
 $('summary').hidden=!started;set('total',total);
 set('caption',complete?t('Followers matched ✓','Счётчик совпал ✓'):t('Followers collected','Собрано подписчиков'));
 $('progress').hidden=!goal;$('progress').value=goal?Math.min(names.size/goal,1):0;
 const found=following&&names.size?rows(box,false):new Map();
 const items=eligible(found);
 if(review&&(!canQueue||!review.every(u=>items.has(u)))){
   review=null;bell(t('List changed. Review again.','Список изменился. Проверь выбор заново.'));
 }
 if(!canQueue)selected.clear();
 drawStage();
 if(found.size)paint(found,complete);else clearPaint();
 $('ask').hidden=(complete&&!manual)||scanning;
 $('start').hidden=scanning||!followers;
 $('start').disabled=!followers;
 set('start',started?t('Resume scan','Продолжить сбор'):t('Scan Followers','Собрать подписчиков'));
 $('pause').hidden=!scanning;$('next').hidden=!found.size;$('legend').hidden=!found.size;
 $('batch').hidden=!canQueue||!items.size;
 choices=Array.from(items,([u,{row}])=>[row,u]).filter(([,u])=>!seen.has(u));
 $('next').disabled=!choices.length;
 if(canQueue)options(items);
 if(search)return info(t('Clear Instagram search.','Очисти поиск Instagram.'));
 if(!started)return info(message||(followers?t('Start the scan and keep this list open.','Запусти сбор и оставь список открытым.'):t('Open Followers on your profile.','Открой Followers в своём профиле.')),t('The list stays in this tab for up to 30 minutes.','Список хранится в этой вкладке до 30 минут.'));
 if(scanning)return info(t('Reading followers…','Собираю подписчиков…'),t('Wait for scrolling to finish. Keep the tab active.','Дождись конца прокрутки. Оставь вкладку активной.'));
 if(!names.size)return info(t('No followers captured yet.','Пока не нашёл подписчиков.'),t('Check for Remove buttons in Followers and resume.','Проверь, есть ли в Followers кнопки Remove, и продолжи сбор.'));
 const caveat=observed&&goal!==observed?t('Profile shows ','В профиле указано ')+observed+'.':
 !goal?t('Enter the exact count from your profile.','Введи точное число из профиля.'):
 !atEnd?t('Resume Followers and wait for the end.','Продолжи сбор в Followers до конца списка.'):
 t('Counts differ. Check the profile and resume.','Числа расходятся. Проверь счётчик и продолжи сбор.');
 if(!following)return info(complete?t('Open Following in this tab.','Открой Following в этой вкладке.'):message+' '+caveat,
 complete?t('Review the highlighted accounts before you select them.','Проверь выделенные аккаунты перед выбором.'):t('Partial results are available in Following. Batch actions are off.','В Following доступна частичная сверка. Очередь отключена.'));
 if(!found.size)return info(t('Waiting for Following rows. Scroll the list.','Жду строки Following. Прокрути список.'));
 set('missing',complete?t('Not found in Followers','Не найден среди подписчиков'):t('Unverified · partial list','Не проверено · список неполный'));
 $('missing').style.setProperty('--key',complete?'#ff9a1f':'#70b4ff');
 info(t('Loaded rows · ','Загружено строк · ')+found.size,
 !complete?caveat:!canQueue?t('Open your profile with Edit profile visible to use batches.','Для очереди нужен свой профиль с кнопкой редактирования.'):
 t('Check handles first. Scroll for more accounts.','Проверь ники. Для загрузки новых строк листай ниже.'));
}
function run(){
 try{tick()}catch{
   scanning=false;review=null;selected.clear();clearPaint();drawStage();$('batch').hidden=true;
   info(t('Could not read the list. Reopen it.','Не удалось прочитать список. Открой его заново.'));
 }
}
$('select').onclick=()=>{
 if(selected.size)selected.clear();
 else if(validCount()&&mine(owner))for(const u of [...eligible(loaded()).keys()].slice(0,10))selected.add(u);
 run();
};
$('review').onclick=()=>{
 run();
 if(job||!validCount()||!mine(owner)||!selected.size)return;
 const items=eligible(loaded());
 if([...selected].some(u=>!items.has(u)))return;
 review=[...selected];set('plan',review.map(u=>'@'+u).join(' · '));
 set('confirm',t('Unfollow','Отписаться')+' ('+review.length+')');
 bell('');drawStage();
};
$('back').onclick=()=>{review=null;run()};
$('confirm').onclick=async()=>{
 if(!review||job)return;
 const users=review.slice(), controller=new AbortController();
 const {box,mode,search}=getContext();
 if(!box||mode!=='following'||search||!validCount()||!mine(owner))return run();
 job=controller;review=null;drawStage();
 let done=0;
 const status=()=>set('status',t('Processed ','Обработано ')+done+' / '+users.length+(users[done]?' · @'+users[done]:''));
 status();
 try{
   await globalThis.SilansQueue.run({
     users,signal:controller.signal,
     check:()=>!closed&&host.isConnected&&mine(owner)&&Date.now()-startedAt<1800000&&validCount()&&
       box.isConnected&&![...box.querySelectorAll('input')].some(i=>i.value.trim())&&users.every(u=>!names.has(u)),
     find:u=>[...rows(box,false).values()].filter(v=>v.u===u).map(v=>v.button),
     onProgress:(u,n)=>{completed.add(u);selected.delete(u);done=n;status()}
   });
   bell(t('Follow button confirmed for ','Кнопка «Подписаться» появилась у ')+done+' / '+users.length+'.');
 }catch(err){
   bell((controller.signal.aborted?t('Stopped. ','Остановлено. '):t('Stopped on an unexpected response. ','Остановлено из-за неожиданного ответа. '))+
     t('Confirmed ','Подтверждено ')+done+' / '+users.length+'. '+(users[done]?t('Check @','Проверь @')+users[done]+t(' manually before continuing.',' вручную перед продолжением.'):''));
 }finally{
   job=null;selected.clear();run();
 }
};
function stop(){job?.abort()}
function onKey(e){if(e.key==='Escape')stop()}
function close(){
 closed=true;stop();clearInterval(timer);reset();host.remove();active=null;
 document.removeEventListener('keydown',onKey,true);window.removeEventListener('pagehide',close);
}
document.addEventListener('keydown',onKey,true);window.addEventListener('pagehide',close);
$('stop').onclick=stop;
$('swap').onclick=()=>{const left=host.style.right==='12px';host.style.left=left?'12px':'auto';host.style.right=left?'auto':'12px'};
$('fold').onclick=()=>{$('body').hidden=!$('body').hidden;set('fold',$('body').hidden?'+':'−')};
$('lang').onclick=()=>{review=null;show(t('ru','en'))};
$('count').oninput=()=>{manual=true;run()};
$('start').onclick=()=>{
 const {mode,search}=getContext();if(mode!=='followers'||search)return;
 if(!started)startedAt=Date.now();
 scanning=started=true;atEnd=false;message='';lastGrowth=lastMove=Date.now();bottomSince=0;run();
};
$('pause').onclick=()=>{scanning=false;message=t('Paused.','Пауза.');run()};
$('reset').onclick=()=>{reset();run()};
$('next').onclick=()=>{
 run();const item=choices[0];if(!item)return;
 const [el,u]=item;seen.add(u);el.scrollIntoView({block:'center',behavior:'smooth'});run();
};
$('exit').onclick=close;
active={owner,show,close};timer=setInterval(run,650);show(lang);
}
})();