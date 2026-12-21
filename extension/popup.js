const $=id=>document.getElementById(id);
let ru=navigator.language.startsWith('ru');
const t=(en,russian)=>ru?russian:en;
function render(){
 document.documentElement.lang=ru?'ru':'en';
 $('lang').textContent=ru?'EN':'RU';
 $('title').textContent=t('Check who follows back','Кто подписан в ответ?');
 $('tip').textContent=t('Open your own Instagram profile. Scan Followers, then review Following in this tab.','Зайди в свой профиль Instagram. Собери подписчиков и открой подписки в той же вкладке.');
 $('open').textContent=t('Open panel  ↗','Открыть панель  ↗');
 $('status').textContent=t('Lists stay in your tab. You approve each batch.','Списки остаются во вкладке. Ты подтверждаешь каждую группу отписок.');
}
$('lang').onclick=()=>{ru=!ru;render()};
$('open').onclick=async()=>{
 try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  const {hostname,protocol,pathname}=new URL(tab.url);
  if(!['www.instagram.com','instagram.com'].includes(hostname)||protocol!=='https:'||!/^\/[a-z0-9._]{1,30}(?:\/(?:followers|following))?\/?$/i.test(pathname))throw Error();
  const target={tabId:tab.id};
  await chrome.scripting.executeScript({target,files:['queue.js','check.js']});
  const [{result}]=await chrome.scripting.executeScript({target,func:lang=>globalThis.SilansCheck?.open(lang),args:[ru?'ru':'en']});
  if(result!==true)throw Error();
  window.close();
 }catch{
  $('status').textContent=t('Open your own profile on instagram.com. Wait until Edit profile is visible and try again.','Открой свой профиль на instagram.com. Дождись кнопки «Редактировать профиль» и попробуй ещё раз.');
 }
};
render();