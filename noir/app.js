import {db,auth,change,connect} from './data.js';
const $=s=>document.querySelector(s),screen=$('#screen'),sheet=$('#sheet');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n).toLocaleString('fa-IR');
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=()=>iso(new Date()),fmt=(s,options)=>new Intl.DateTimeFormat('fa-IR',options).format(new Date(s+'T12:00'));
const label={home:'خانه',tasks:'کارها',calendar:'تقویم',music:'موسیقی',notes:'دفتر',projects:'پروژه‌ها',settings:'تنظیمات',search:'جستجو',meetings:'قرارها',archive:'آرشیو',practice:'برنامه تمرین',scores:'بانک نت',metro:'مترونوم',sessions:'تاریخچه تمرین',gear:'تجهیزات',solo:'سولوها',audio:'فایل‌های صوتی',events:'کلاس و اجرا'};
const paths={home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',tasks:'M22 12a10 10 0 1 1-3-7 M7 12l3 3 8-9',calendar:'M3 6h18v15H3z M3 10h18 M7 3v6 M17 3v6 M7 14h2 M14 14h2',music:'M9 17V5l12-3v13 M9 17a3 3 0 1 1-3-2h3 M21 15a3 3 0 1 1-3-2h3',notes:'M5 3h15v18H5z M3 7h4 M3 12h4 M3 17h4 M10 8h6 M10 12h5',projects:'M2 7h8l2 2h10v12H2z M4 7V4h7l3 3',settings:'M12 2l3 3 4 1 1 4 2 2-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-2 1-4 4-1z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0 M16 16l6 6',voice:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4',spark:'M12 2l2 7 7 3-7 2-2 8-2-8-7-2 7-3z'};
const glassColors={home:['#bbdef6','#4a779c','#223953'],tasks:['#eee8df','#8e8985','#403e43'],calendar:['#cae6ff','#7497b0','#29455f'],music:['#c9efeb','#659b9a','#2e565f'],notes:['#e4cadf','#95788e','#48394e'],projects:['#f5d5b5','#b18465','#604631'],settings:['#dddeda','#898d92','#373c42'],search:['#e2edf2','#94a7b5','#46535f']};
let glyphId=0;
function icon(k){
 const colors=glassColors[k];
 if(!colors)return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
 const id='glass'+(++glyphId);
 const gradient='<linearGradient id="'+id+'" x1="0%" y1="0%" x2="65%" y2="100%"><stop stop-color="#f8fcff"/><stop offset=".2" stop-color="'+colors[0]+'"/><stop offset=".48" stop-color="'+colors[1]+'"/><stop offset=".72" stop-color="'+colors[2]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient>';
 return '<svg class="glassIcon" aria-hidden="true" viewBox="-1 -1 26 26"><defs>'+gradient+'</defs><path d="'+paths[k]+'" style="stroke:'+colors[2]+';stroke-width:3.7" transform="translate(0 .55)"/><path d="'+paths[k]+'" style="stroke:url(#'+id+');stroke-width:2.55;fill:'+colors[1]+';fill-opacity:.19"/></svg>';
}
const logo='<div class="logo">آریا<span>ARIA</span><small>Personal Intelligence</small></div>';
let page=location.hash.slice(1)||'home',month=new Date(),date=today(),filter='باز',query='',metro=null;
const nav=k=>'<button data-go="'+k+'" class="'+(page===k?'active':'')+'">'+icon(k)+label[k]+'</button>';
const action=(a,t,c='soft')=>'<button class="'+c+'" data-action="'+a+'">'+t+'</button>';
const go=(k,t,c='soft')=>'<button class="'+c+'" data-go="'+k+'">'+t+'</button>';
const empty=t=>'<p class="empty">'+t+'</p>';
const read=k=>JSON.parse(localStorage.getItem(k)||'[]');
const daysTasks=()=>db.tasks.filter(x=>x.date===today());
const plan=()=>read('ARIA_MUSIC_PLAN_V1').filter(x=>x.date===today()).map(x=>({...x,title:x.topic,duration:x.minutes})).concat(db.music.filter(x=>x.date===today()&&x.type==='practice'));
const row=(k,x)=>'<div class="row">'+(k==='tasks'?'<button aria-label="تغییر وضعیت" data-check="'+esc(x.id)+'"><span class="check '+(x.status==='done'?'checked':'')+'">'+(x.status==='done'?'✓':'')+'</span></button>':'')+'<button class="text" data-edit="'+k+'" data-id="'+esc(x.id)+'">'+esc(x.title||x.name)+'</button><small>'+esc(x.time?.slice(0,5)||'')+'</small></div>';
const rows=(k,a)=>a.map(x=>row(k,x)).join('')||empty('هنوز موردی ثبت نشده است.');
function calendar(){
 let start=new Date(month),day=Number(new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(start));start.setDate(start.getDate()-day+1);
 let s='<div class="bar">'+action('prev','‹','')+'<b>'+fmt(iso(start),{month:'long',year:'numeric'})+'</b>'+action('next','›','')+'</div><div class="cal">';
 for(const w of ['ش','ی','د','س','چ','پ','ج'])s+='<small>'+w+'</small>';
 s+='<i></i>'.repeat((start.getDay()+1)%7);
 const d=new Date(start);do{const v=iso(d);s+='<button data-day="'+v+'" class="'+(v===date?'sel':'')+'">'+fmt(v,{day:'numeric'})+'</button>';d.setDate(d.getDate()+1)}while(new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(d)!=='1');
 return s+'</div>';
}
const image=(name,opacity='.35')=>'background-image:linear-gradient(180deg,rgba(0,0,0,'+opacity+'),transparent 80%),url(noir/'+name+'.webp)';
const tiles=(a,cls='')=>'<div class="tiles '+cls+'">'+a.map(([k,img,t])=>'<button class="tile" data-go="'+k+'" style="'+image(img)+'">'+esc(t||label[k])+'</button>').join('')+'</div>';
function home(){
 const h=new Date().getHours(),night=h<5||h>=19,items=daysTasks(),p=plan()[0];
 const next=db.meetings.filter(x=>x.date&&new Date(x.date+'T'+(x.time||'23:59'))>=new Date()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
 return '<header class="hero" style="--hero:url(/noir/'+(night?'night':'dawn')+'.webp)">'+logo+action('quick',icon('voice'),'voice onlyphone')+'<div><h1>'+(night?'شب بخیر':h<12?'صبح بخیر':h<17?'روز بخیر':'عصر بخیر')+' آریا</h1><p>'+fmt(today(),{weekday:'long',day:'numeric',month:'long'})+' · '+(items.length?num(items.filter(x=>x.status!=='done').length)+' کار امروز باقی مانده':'برای امروز کاری ثبت نشده است.')+'</p></div>'+action('quick',icon('voice')+' بگو چه کاری در ذهنت هست… '+icon('spark'),'cmd')+'</header><div class="quick">'+[['music','موسیقی','تمرین امروز'],['tasks','کارها',num(items.length)+' مورد'],['calendar','امروز',fmt(today(),{day:'numeric',month:'short'})]].map(([k,t,s])=>go(k,icon(k)+'<b>'+t+'</b><small>'+s+'</small>','')).join('')+'</div>'+go('meetings','<img src="noir/projects.webp" alt=""><span><small>قرار بعدی</small><br>'+esc(next?.title||'قراری ثبت نشده')+'<br><small>'+(next?fmt(next.date,{day:'numeric',month:'long'})+' '+esc(next.time?.slice(0,5)):'')+'</small></span>','next')+'<div class="grid"><section class="card calendar">'+calendar()+'</section><section class="card"><div class="bar"><h2>کارهای امروز</h2>'+go('tasks','همه','')+'</div>'+rows('tasks',items.slice(0,4))+'</section><button class="card practice" data-go="practice" style="'+image('drums','.62')+'"><b>تمرین امروز</b><div><h2>'+esc(p?.title||'کنگا و بانگو')+'</h2><small>'+esc(p?.duration?num(p.duration)+' دقیقه':'مشاهدهٔ برنامه تمرین')+'</small></div></button></div>'+tiles([['metro','metro'],['scores','scores'],['notes','journal','دفتر یادداشت'],['projects','projects']],'home');
}
const subMusic=['practice','metro','scores','solo','audio','events','sessions','gear'];
const assetsKey=k=>'ARIA_NOIR_'+k;
function inner(){
 let content='',add='';
 if(page==='tasks'){add='tasks';const options=['باز','امروز','عقب‌افتاده','تکرارشونده','انجام‌شده'];content='<div class="tabs">'+options.map(f=>'<button data-filter="'+f+'" class="'+(f===filter?'sel':'')+'">'+f+'</button>').join('')+'</div>'+rows('tasks',db.tasks.filter(t=>filter==='انجام‌شده'?t.status==='done':t.status!=='done'&&(filter==='امروز'?t.date===today():filter==='عقب‌افتاده'?t.date&&t.date<today():filter==='تکرارشونده'?t.repeat&&t.repeat!=='none':true)))}
 if(page==='calendar')content=calendar()+'<h2>'+fmt(date,{day:'numeric',month:'long'})+'</h2>'+rows('tasks',db.tasks.filter(x=>x.date===date))+db.meetings.filter(x=>x.date===date).map(x=>row('meetings',x)).join('');
 if(['notes','projects','meetings'].includes(page)){add=page;content=(page==='notes'?searchBox():'')+rows(page,db[page].filter(x=>page!=='notes'||(x.title+' '+x.body).includes(query)))}
 if(page==='notes'){
 const bookOf=x=>JSON.parse(localStorage.getItem('ARIA_NOIR_NOTE_'+x.id)||'{}').book||'دفتر روزانه';
 const books=[...new Set(['دفتر روزانه','جلسات',...db.notes.map(bookOf)])];
 content=searchBox()+'<div class="tabs">'+['',...books].map(b=>'<button data-book="'+esc(b)+'">'+esc(b||'همه دفترها')+'</button>').join('')+'</div>'+rows('notes',db.notes.filter(x=>(!notebook||bookOf(x)===notebook)&&(x.title+' '+x.body).includes(query)));
 }
 if(page==='music')content=tiles([['practice','drums'],['metro','metro'],['scores','scores'],['sessions','journal']])+musicTabs();
 if(subMusic.includes(page)){content=musicTabs();if(['practice','events'].includes(page)){add='music';content+=rows('music',db.music.filter(x=>page==='practice'?x.type==='practice':x.type!=='practice'));if(page==='practice')content+=read('ARIA_MUSIC_PLAN_V1').map(x=>'<p>'+esc(x.date)+' · '+esc(x.instrument)+' · '+esc(x.topic)+'</p>').join('')}
 else if(page==='metro')content+='<div class="box"><label>سرعت <output id="bpmout">۹۰</output> BPM<input id="bpm" type="range" min="35" max="240" value="90"></label>'+action('tick',metro?'توقف':'شروع','solid')+'</div>';
 else if(page==='sessions')content+=read('ARIA_MUSIC_SESSIONS_V1').map(x=>'<p>'+esc(x.date)+' · '+esc(x.instrument)+' · '+num(x.minutes)+' دقیقه</p>').join('')||empty('تمرینی ثبت نشده است.');
 else {add='asset';content+=read(assetsKey(page)).map(x=>assetRow(x)).join('')||empty('هنوز موردی ثبت نشده است.');if(page==='scores')content+=read('ARIA_MUSIC_SONGS_V1').map(x=>'<p>'+esc(x.title||x.name)+'</p>').join('');if(page==='audio')content+=action('record','ضبط تمرین')}}
 if(page==='practice')content+=action('timer',practiceStart?'پایان و ثبت تمرین':'شروع زمان‌سنج تمرین');
 if(page==='settings')content=action('account','حساب کاربری')+action('push','فعال‌سازی اعلان دستگاه')+' <a href="legacy.html">ابزارهای نسخهٔ قبلی</a>';
 if(page==='archive')content=rows('archive',db.archive);
 if(page==='search')content=searchBox()+['tasks','meetings','projects','music','notes'].map(k=>rows(k,db[k].filter(x=>query&&(x.title||x.name||'').includes(query)))).join('');
 const life=['tasks','calendar','meetings','projects','archive'];
 return '<div class="section"><header class="heading"><div><small>ARIA '+(page==='notes'?'JOURNAL':subMusic.includes(page)||page==='music'?'MUSIC':'LIFE')+'</small><h1>'+esc(label[page]||'خانه')+'</h1></div>'+(add?action('add-'+add,'＋ افزودن','solid'):go('home','خانه'))+'</header>'+(life.includes(page)?'<div class="tabs">'+life.map(k=>go(k,label[k])).join('')+'</div>':'')+'<section class="box">'+content+'</section>'+go('settings','تنظیمات','onlyphone')+'</div>';
}
async function completeTask(x){
 const done=x.status!=='done';
 if(done&&x.date&&['daily','weekly','monthly'].includes(x.repeat)){
  const next=new Date(x.date+'T12:00');
  if(x.repeat==='monthly')next.setMonth(next.getMonth()+1);else next.setDate(next.getDate()+(x.repeat==='daily'?1:7));
  const nextId=x.meta?.nextId||crypto.randomUUID();
  await change('tasks',{...x,status:'done',meta:{...x.meta,nextId}});
  if(!db.tasks.some(t=>t.id===nextId))try{await change('tasks',{...x,id:nextId,date:iso(next),status:'todo',meta:{...x.meta,nextId:null}})}catch(e){await change('tasks',{...x,status:'todo',meta:{...x.meta,nextId}});throw e}
 }else await change('tasks',{...x,status:done?'done':'todo'});
}
function searchBox(){return '<input id="query" placeholder="جستجو…" value="'+esc(query)+'">'}
function musicTabs(){return '<div class="tabs">'+subMusic.map(k=>go(k,label[k])).join('')+'</div>'}
function render(){
 $('#rail').innerHTML=logo+['home','tasks','calendar','music','notes','projects','settings'].map(nav).join('');
 $('#dock').innerHTML=nav('home')+nav('notes')+action('quick','＋','plus')+nav('music')+nav('search');
 screen.innerHTML=page==='home'?home():inner();
}
function navigate(k){if(!(k in label))k='home';if(k!==page){stopMetro();query=''}page=k;history.replaceState(null,'','#'+k);render();scrollTo(0,0)}
function toast(t){$('#notice').textContent=t;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#notice').textContent='',4500)}
function modal(t,html){sheet.innerHTML='<div class="bar"><h2>'+t+'</h2>'+action('close','بستن','')+'</div>'+html;if(!sheet.open)sheet.showModal()}
const input=(k,t,v='',type='text')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'"></label>';
const area=(k,t,v)=>'<label>'+t+'<textarea name="'+k+'">'+esc(v)+'</textarea></label>';
let draft=null;
let practiceStart=0,notebook='',selectedSuggestion=null;
function edit(k,x={},existing=false){
 draft={k,x,existing};const isNote=k==='notes',isProj=k==='projects';
 let fields=input('title',isProj?'نام پروژه':'عنوان',x.title||x.name);
 if(['tasks','meetings','music'].includes(k))fields+='<div class="formrow">'+input('date','تاریخ',x.date||date,'date')+(k==='music'?input('duration','مدت (دقیقه)',x.duration,'number'):input('time','ساعت',x.time?.slice(0,5),'time'))+'</div>';
 if(k==='tasks')fields+='<label>پروژه<select name="project"><option value="">عمومی</option>'+db.projects.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===x.project?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label><div class="formrow">'+select('priority','اولویت',{normal:'عادی',important:'مهم',urgent:'فوری'},x.priority)+select('repeat','تکرار',{none:'یک‌بار',daily:'روزانه',weekly:'هفتگی',monthly:'ماهانه'},x.repeat)+'</div>';
 const bodyKey=isNote?'body':isProj?'desc':k==='meetings'?'notes':k==='music'?'note':'description';
 fields+=area(bodyKey,isNote?'متن یادداشت':'توضیحات',x[bodyKey]||'');
 if(isNote)fields+=input('book','دفتر موضوعی',JSON.parse(localStorage.getItem('ARIA_NOIR_NOTE_'+x.id)||'{}').book||notebook||'دفتر روزانه')+'<details><summary>دست‌نویس و ضمیمه</summary><canvas id="ink" width="800" height="320"></canvas><input id="attachment" type="file"></details>'+action('extract','استخراج کار از متن','soft');
 modal(existing?'ویرایش':'ثبت جدید','<form id="edit">'+fields+'<div class="bar"><button class="solid">ذخیره</button>'+(existing?action('remove','حذف','soft'):'')+'</div></form>');
 sheet.querySelector('[name=title]').required=true;
 if(isNote)setupInk(x.id);
}
function select(k,t,a,v){return '<label>'+t+'<select name="'+k+'">'+Object.entries(a).map(([id,title])=>'<option value="'+id+'" '+(v===id?'selected':'')+'>'+title+'</option>').join('')+'</select></label>'}
function setupInk(id){
 const c=$('#ink'),ctx=c.getContext('2d');let on=false;const old=JSON.parse(localStorage.getItem('ARIA_NOIR_NOTE_'+id)||'{}');
 if(old.ink){const i=new Image();i.onload=()=>ctx.drawImage(i,0,0);i.src=old.ink}
 if(old.file)$('#attachment').insertAdjacentHTML('beforebegin',assetRow(old.file));
 function pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);on=true;ctx.beginPath();ctx.moveTo(...pos(e))};
 c.onpointermove=e=>{if(on){ctx.lineWidth=3;ctx.lineTo(...pos(e));ctx.stroke();c.dataset.dirty='1'}};
 c.onpointerup=c.onpointercancel=()=>on=false;
}
const fileData=f=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f)});
function assetRow(x){const url=String(x.url||'');return '<div class="row">'+(url.startsWith('data:')?'<a download="'+esc(x.title)+'" href="'+esc(url)+'">'+esc(x.title)+'</a>':esc(x.title))+(url.startsWith('data:audio/')?'<audio controls src="'+esc(url)+'"></audio>':'')+'</div>'}
function stopMetro(){if(metro){clearInterval(metro.timer);metro.ctx.close();metro=null}}
async function playMetro(){
 if(metro){stopMetro();render();return}
 const ctx=new AudioContext();await ctx.resume();let next=ctx.currentTime;
 const tick=()=>{while(next<ctx.currentTime+.12){const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=1050;g.gain.setValueAtTime(.32,next);g.gain.exponentialRampToValueAtTime(.001,next+.035);o.start(next);o.stop(next+.04);next+=60/(Number($('#bpm')?.value)||90)}};
 tick();metro={ctx,timer:setInterval(tick,25)};document.querySelector('[data-action=tick]').textContent='توقف';
}
let recording=null;
async function record(voice){
 if(recording){recording.stop();return}
 const stream=await navigator.mediaDevices.getUserMedia({audio:true});let rec;
 try{rec=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
 const chunks=[];recording=rec;rec.ondataavailable=e=>chunks.push(e.data);
 rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());recording=null;try{const blob=new Blob(chunks,{type:rec.mimeType});
 if(voice){const text=await window.ARIA_SERVER_TRANSCRIBE(blob);quick(text)}
 else{const k=assetsKey('audio'),items=read(k);items.push({title:'تمرین '+fmt(today(),{day:'numeric',month:'long'}),url:await fileData(blob)});localStorage.setItem(k,JSON.stringify(items));render()}}catch(e){toast(e.message)}};
 rec.start();const b=document.querySelector('[data-action="'+(voice?'voice':'record')+'"]');if(b)b.textContent='توقف ضبط';toast('ضبط شروع شد');
}
function quick(text=''){modal('ثبت سریع',area('command','چه کاری در ذهنت هست؟',text)+'<div class="tabs">'+action('interpret','تشخیص هوشمند','solid')+action('plain','ثبت به‌عنوان کار')+action('voice',icon('voice')+' گفتن')+'</div><div id="results"></div>');sheet.querySelector('textarea').focus()}
let suggestions=[];
async function interpret(){
 const query=sheet.querySelector('textarea').value.trim();if(!query)return;
 const token=await window.ARIA_GET_AUTH_TOKEN();if(!token)throw Error('برای تشخیص هوشمند ابتدا وارد حساب آریا شو.');
 const response=await fetch('/api/aria-ai?mode=assistant',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query:'فرمان فارسی را تحلیل کن. برای هر مورد یک action شامل type (create_task/create_meeting/create_note/create_music)، title، date میلادی، time، project، priority، duration، instrument و technique در صورت ارتباط برگردان. فرمان: '+query,context:{today:today(),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,projects:db.projects.map(({id,name})=>({id,name}))},history:[]})});
 if(!response.ok)throw Error('پاسخ مدل دریافت نشد. متن فرمان حفظ شده است.');
 const r=await response.json();suggestions=Array.isArray(r.actions)?r.actions:[];
 if(!suggestions.length){try{suggestions=JSON.parse(String(r.text).replace(/^```(?:json)?|```$/g,'').trim()).actions||[]}catch{}}
 showSuggestions(r.text);
}
function showSuggestions(message){
 $('#results').innerHTML=suggestions.map((x,i)=>'<button class="listbtn" data-suggestion="'+i+'">'+esc(x.title)+' · '+esc(x.date||'')+' '+esc(x.time||'')+' — بررسی و ثبت</button>').join('')||esc(message||'نتیجه‌ای دریافت نشد.');
}
function account(){modal('حساب کاربری','<form id="account">'+input('email','ایمیل','','email')+input('password','رمز عبور','','password')+'<button class="solid">ورود</button></form><div class="tabs">'+action('register','ساخت حساب')+action('recover','بازیابی رمز')+'</div>')}
async function act(a){
 if(a==='timer'){if(!practiceStart){practiceStart=Date.now();toast('زمان‌سنج شروع شد.')}else{const k='ARIA_MUSIC_SESSIONS_V1',items=read(k);items.push({id:Date.now(),date:today(),ts:Date.now(),instrument:plan()[0]?.title||'پرکاشن',minutes:Math.max(1,Math.round((Date.now()-practiceStart)/60000))});localStorage.setItem(k,JSON.stringify(items));practiceStart=0;toast('تمرین در تاریخچه ذخیره شد.')}render();return}
 if(a==='push'){await ARIA_NOTIFICATIONS.subscribe();toast('اعلان فعال شد.');return}
 if(a==='close'){sheet.close();return}
 if(a==='quick'){suggestions=[];selectedSuggestion=null;quick();return}
 if(a==='account'){account();return}
 if(a==='interpret'){await interpret();return}
 if(a==='plain'){edit('tasks',{title:sheet.querySelector('textarea').value});return}
 if(a==='extract'){quick(sheet.querySelector('[name=body]').value);return}
 if(a==='record'||a==='voice'){await record(a==='voice');return}
 if(a==='tick'){await playMetro();return}
 if(a==='next'||a==='prev'){const d=new Date(month),day=Number(new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(d));d.setDate(d.getDate()-day+(a==='next'?34:0));month=d;render();return}
 if(a==='add-asset'){modal('افزودن '+label[page],'<form id="asset">'+input('title','عنوان')+'<input type="file" id="file"><button class="solid">ذخیره</button></form>');return}
 if(a.startsWith('add-')){edit(a.slice(4),page==='practice'?{type:'practice'}:page==='events'?{type:'class'}:{});return}
 if(a==='remove'){if(confirm('این مورد حذف شود؟')){await change(draft.k,draft.x,true);sheet.close();render()}return}
 if(a==='recover'||a==='register'){const f=new FormData($('#account')),r=a==='recover'?await ARIA_SYNC.requestPasswordReset(f.get('email')):await ARIA_SYNC.signUp(f.get('email'),f.get('password'));toast(r.ok?'ایمیل خود را بررسی کن.':r.error)}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 try{if(d.action){e.preventDefault();await act(d.action)}
 else if(d.book!==undefined){notebook=d.book;render()}
 else if(d.go)navigate(d.go);
 else if(d.day){date=d.day;navigate('calendar')}
 else if(d.check){const x=db.tasks.find(x=>x.id===d.check);await completeTask(x);render()}
 else if(d.filter){filter=d.filter;render()}
 else if(d.edit){const x=db[d.edit].find(x=>String(x.id)===d.id);if(d.edit==='archive')modal('آرشیو',esc(x.title||x.name));else edit(d.edit,x,true)}
 else if(d.suggestion){selectedSuggestion=Number(d.suggestion);const x=suggestions[selectedSuggestion],k=({create_task:'tasks',create_music:'music',create_meeting:'meetings',create_note:'notes'})[x.type];if(!k)throw Error('نوع پیشنهاد پشتیبانی نمی‌شود.');edit(k,{...x,type:k==='music'?'practice':undefined,note:[x.instrument,x.technique].filter(Boolean).join(' · ')})}
 }catch(e){toast(e.message)}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),submit=f.querySelector('button.solid');if(submit)submit.disabled=true;
 try{
 if(f.id==='edit'){const {k,x}=draft,item={...x,...v,id:x.id||crypto.randomUUID()};
 if(!v.title.trim())throw Error('عنوان را وارد کن.');
 if(k==='projects'){item.name=v.title;delete item.title}
 if(k==='tasks'){item.status??='todo';item.area??='general'}
 if(k==='music')item.type||='practice';
 if(k==='notes'){const key='ARIA_NOIR_NOTE_'+item.id,att=JSON.parse(localStorage.getItem(key)||'{}'),file=$('#attachment').files[0];if(file)att.file={title:file.name,url:await fileData(file)};if($('#ink').dataset.dirty)att.ink=$('#ink').toDataURL();att.book=v.book;delete item.book;localStorage.setItem(key,JSON.stringify(att))}
 await change(k,item);
 if(selectedSuggestion!==null){suggestions.splice(selectedSuggestion,1);selectedSuggestion=null}
 if(suggestions.length){quick();showSuggestions()}else sheet.close();render();
 }else if(f.id==='asset'){const k=assetsKey(page),a=read(k),file=$('#file').files[0];if(!v.title&&!file)throw Error('عنوان یا فایل را انتخاب کن.');a.push({title:v.title||file.name,url:file?await fileData(file):''});localStorage.setItem(k,JSON.stringify(a));sheet.close();render()}
 else if(f.id==='account'){const r=await auth.signInWithPassword(v);if(r.error)throw Error(r.error.message);await connect();sheet.close();render();toast('حساب همگام شد.')}
 }catch(e){toast(e.message)}finally{if(submit)submit.disabled=false}
});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;render();$('#query').focus();$('#query').setSelectionRange(query.length,query.length)}if(e.target.id==='bpm')$('#bpmout').textContent=num(e.target.value)});
sheet.addEventListener('close',()=>{if(recording?.state==='recording')recording.stop()});
const delivered=new Set();
setInterval(async()=>{
 if(!window.Notification||Notification.permission!=='granted')return;
 const now=new Date(),time=now.toTimeString().slice(0,5);
 for(const t of db.tasks){const key=[t.id,t.date,t.time].join('|');if(t.status==='done'||t.date!==today()||t.time?.slice(0,5)!==time||delivered.has(key))continue;
 delivered.add(key);try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(t.title,{body:t.description||'',tag:key})}catch{delivered.delete(key)}}
},15000);
render();connect().then(render).catch(e=>toast(e.message));
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>toast('ثبت سرویس یادآوری انجام نشد.'));
