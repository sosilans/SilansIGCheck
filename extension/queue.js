// Only operate on a reviewed queue. Never infer permission from page text.
(()=>{
'use strict';
const clean=s=>(s||'').replace(/[\u200b-\u200f\ufeff]/g,'').trim().toLowerCase();
const visible=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const enabled=b=>visible(b)&&!b.disabled&&b.getAttribute('aria-disabled')!=='true';
const btn='button,[role="button"]';
const list='[role="dialog"],dialog[open],[aria-modal="true"]';
const dialogs=()=>[...document.querySelectorAll(list)].filter(visible);
const waiting=/^(?:following|вы подписаны|подписки|подписан[аы]?|вы подписан[а]?|подписаны на этот аккаунт)\s*[⌄▾˅]?$/i;
const done=/^(?:follow|follow back|подписаться|подписаться в ответ)$/i;
const fail=reason=>{throw Error(reason)};
function rowOf(el,u){
 for(let p=el.parentElement;p&&!p.matches(list);p=p.parentElement){
   const links=[...p.querySelectorAll('a[href]')].filter(a=>a.origin===location.origin);
   const accounts=new Set(links.map(a=>a.pathname.toLowerCase().match(/^\/(?:_u\/)?([a-z0-9_.]{1,30})\/?$/)?.[1]).filter(Boolean));
   if(accounts.size)return accounts.size===1&&accounts.has(u)?p:null;
 }
 return null;
}
async function run({users,signal,check,find,onProgress=()=>{},timing={}}){
 const cfg={poll:140,settle:650,timeout:6500,delay:4200,...timing};
 if(!Array.isArray(users)||!users.length||users.length>10||new Set(users).size!==users.length||
   users.some(u=>!(/^[a-z0-9_.]{1,30}$/).test(u)))fail('selection');
 const queue=users.slice(), completed=[];
 function guard(){
   if(signal?.aborted)fail('cancelled');
   if(document.hidden||!check())fail('changed');
   if([...document.querySelectorAll('[role="alert"],[role="alertdialog"],[data-silans-warning]')].some(e=>visible(e)&&clean(e.textContent)))fail('warning');
   if([...document.querySelectorAll('[role="dialog"],[aria-live="assertive"],[role="status"]')].some(e=>visible(e)&&
    /try again later|we restrict certain activity|please wait a few minutes|something went wrong|challenge required|попробуйте (?:снова )?позже|ограничиваем некоторые действия|подождите несколько минут|произошла ошибка/i.test(e.textContent)))fail('warning');
 }
 function wait(ms){
   guard();
   return new Promise((resolve,reject)=>{
     const cancel=()=>{clearTimeout(id);reject(Error('cancelled'))};
     const id=setTimeout(()=>{signal?.removeEventListener('abort',cancel);resolve()},ms);
     signal?.addEventListener('abort',cancel,{once:true});
   });
 }
 async function until(read){
   const end=Date.now()+cfg.timeout;
   while(Date.now()<end){
     guard();const result=read();if(result)return result;
     await wait(cfg.poll);
   }
   fail('timeout');
 }
 function locate(u){
   const matches=find(u);
   if(matches.length!==1)fail('row');
   const b=matches[0];
   if(!enabled(b)||!waiting.test(clean(b.textContent))||!rowOf(b,u))fail('row');
   return b;
 }
 guard();
 if(dialogs().length!==1)fail('dialog');
 queue.forEach(locate);
 for(const u of queue){
   guard();
   const before=dialogs();
   if(before.length!==1)fail('dialog');
   const target=locate(u);
   const row=rowOf(target,u);
   if(!before[0].contains(row))fail('row');
   target.scrollIntoView({block:'nearest'});
   await wait(cfg.settle);
   guard();
   if(dialogs().length!==1||!before[0].contains(row)||locate(u)!==target)fail('row');
   target.click();
   // Some variants switch to Follow directly. Otherwise require a named prompt.
   function changed(){
     if(!row.isConnected)return false;
     return [...row.querySelectorAll(btn)].some(b=>visible(b)&&done.test(clean(b.textContent))&&rowOf(b,u)===row);
   }
   function prompt(){
     const extra=dialogs().filter(e=>!before.includes(e));
     if(!extra.length)return changed()?'changed':null;
     if(extra.length!==1)fail('dialog');
     const dialog=extra[0], label=clean(dialog.innerText||dialog.textContent);
     const options=[...dialog.querySelectorAll(btn)].filter(b=>enabled(b)&&/^(unfollow|отписаться|отменить подписку)$/i.test(clean(b.textContent)));
     if(!options.length)return null;
     const handles=Array.from(label.matchAll(/@([a-z0-9_.]+)/g),m=>m[1].replace(/\.$/,''));
     if(!handles.length||handles.some(h=>h!==u)||options.length!==1||!/(?:unfollow|отписаться|отменить подписку)/i.test(label))fail('identity');
     return options[0];
   }
   const action=await until(prompt);
   if(action!=='changed'){
     guard();
     if(prompt()!==action||!enabled(action))fail('identity');
     action.click();
   }
   await until(()=>dialogs().length===1&&dialogs()[0]===before[0]&&changed());
   await wait(cfg.settle);
   guard();
   if(!changed()||dialogs().length!==1)fail('uncertain');
   completed.push(u);onProgress(u,completed.length);
   if(completed.length<queue.length)await wait(cfg.delay);
 }
 return completed;
}
globalThis.SilansQueue=Object.freeze({run});
})();