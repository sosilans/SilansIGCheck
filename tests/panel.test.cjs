const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const source=name=>fs.readFileSync(path.resolve(__dirname,'../extension',name),'utf8');
function fixture(t,{name='nova._7',own=true,n=2,ru=false}={}){
 const w=new JSDOM('<body><header><h2>'+name+'</h2><a href="/'+name+'/followers/"><span title="'+n+'">'+n+'</span> followers</a>'+(own?'<a href="/accounts/edit/">Edit profile</a>':'')+'</header><div role="dialog"><h2>Followers</h2><input><main></main></div></body>',{runScripts:'outside-only',url:'https://www.instagram.com/'+name+'/',pretendToBeVisual:true}).window;
 t.after(()=>w.close());
 const d=w.document;let sh,tick,now=1;
 w.Date.now=()=>now;w.setInterval=fn=>{tick=fn;return 1};
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(o){return sh=attach.call(this,o)};
 w.Element.prototype.getClientRects=function(){return this.isConnected?[1]:[]};
 w.Element.prototype.scrollIntoView=()=>{};
 const rows=(us,button)=>{d.querySelector('main').innerHTML=us.map(u=>'<div><a href="/'+u+'/"><img></a><a href="/'+u+'/">'+u+'<svg><title>Verified</title></svg></a><button>'+button+'</button></div>').join('')};
 const hits=[];
 d.querySelector('main').onclick=e=>{if(e.target.tagName==='BUTTON'){hits.push(e.target.previousElementSibling.pathname);e.target.textContent='Follow'}};
 rows(['lena_1','LENA_1','cat.7'],'Remove');
 w.eval(source('queue.js'));w.eval(source('check.js'));
 const ok=w.SilansCheck.open(ru?'ru':'en');
 const $=id=>sh.getElementById(id);
 const start=()=>{$('start').click();now+=5000;tick()};
 const follow=(extra=2)=>{d.querySelector('[role=dialog] h2').textContent='Following';rows(['cat.7',...Array.from({length:extra},(_,i)=>'nova.'+i)],'Following');w.history.pushState({},'','/'+name+'/following/');tick()};
 return {w,d,ok,$,hits,start,follow,tick,expire:()=>{now+=1800100;tick()}};
}
test('profile guard ignores other accounts',t=>{assert.equal(fixture(t,{own:false}).ok,false)});
test('queue is explicit, selects eligible only, stops after reviewed group',async t=>{
 const {w,d,$,hits,start,follow,ok}=fixture(t);assert.equal(ok,true);start();follow();
 assert.equal($('batch').hidden,false);assert.equal($('people').children.length,2);
 assert.match($('total').textContent,/2 \/ 2/);
 $('select').click();$('review').click();assert.deepEqual(hits,[]);
 assert.equal($('plan').textContent,'@nova.0 · @nova.1');
 $('back').click();assert.deepEqual(hits,[]);
 $('review').click();await $('confirm').onclick();assert.deepEqual(hits,['/nova.0/','/nova.1/']);
 assert.match($('result').textContent,/2 \/ 2/);$('exit').click();
});
test('a different username and Russian captions, max 10, abort on Stop',async t=>{
 const {$,w,hits,start,follow}=fixture(t,{name:'q87__a',ru:true});
 assert.equal($('account').textContent,'@q87__a');assert.match($('start').textContent,/Собрать/);
 start();follow(14);$('select').click();$('review').click();
 assert.equal($('plan').textContent.split(' · ').length,10);
 const promise=$('confirm').onclick();$('stop').click();await promise;assert.deepEqual(hits,[]);
});
test('partial scan keeps green and blue, no queue; expiry removes all',t=>{
 const {$,start,follow,d,expire}=fixture(t,{n:1});start();follow();
 assert.equal($('batch').hidden,true);assert.match(d.querySelector('main').children[1].style.outline,/dashed/);
 expire();assert.equal(d.querySelector('main').children[0].style.outline,'');
});
test('search, count change, session change cancel pending review',t=>{
 const {$,w,d,hits,start,follow,tick}=fixture(t);start();follow();$('select').click();$('review').click();
 d.querySelector('input').value='a';tick();assert.equal($('reviewBox').hidden,true);
 d.querySelector('input').value='';tick();$('select').click();$('review').click();d.querySelector('[title]').title='6';tick();
 assert.equal($('batch').hidden,true);assert.deepEqual(hits,[]);
 w.history.pushState({},'','/other/');tick();assert.equal($('account').isConnected,false);
});
test('release manifest and popup',async t=>{
 const m=JSON.parse(source('manifest.json'));assert.deepEqual(m.permissions,['activeTab','scripting']);assert.equal(m.host_permissions,undefined);
 const w=new JSDOM(source('popup.html'),{runScripts:'outside-only'}).window;
 t.after(()=>w.close());let calls=0;
 w.chrome={tabs:{query:async()=>[{id:8,url:'https://www.instagram.com/u_42/'}]},scripting:{executeScript:async req=>{calls++;if(req.files)req.files.forEach(source);return [{result:true}]}}};
 w.eval(source('popup.js'));w.document.getElementById('lang').click();await w.document.getElementById('open').onclick();assert.equal(calls,2);
});