'use strict';
const $=id=>document.getElementById(id);
const paths={
save:'M6 3H18Q19 3 19 5V21L12 16L5 21V5Q5 3 6 3Z',
help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.3',
search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0M16 16l5 5',
smile:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M8 14Q12 19 16 14M9 9v.4M15 9v.4',
clock:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 14',
down:'M6 9L12 15L18 9',left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',x:'M6 6L18 18M6 18L18 6',
plus:'M5 12H19M12 5V19',check:'M4 12L10 18L20 6',
fire:'M12 2C14 9 5 9 6 4C-5 24 24 29 20 12Q19 9 17 8Q18 12 15 13Q18 7 12 2ZM12 14Q6 21 12 22Q18 21 12 14Z',
magic:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2V8M16 5H22M19 17V21M17 19H21',
star:'M12 2L15 8.5L22 9.5L17 14.5L18.3 22L12 18.5L5.7 22L7 14.5L2 9.5L9 8.5Z'};
const icon=(key,fill=false)=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg></i>';
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
const num=n=>n.toLocaleString('fa-IR'), safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=id=>films.find(m=>m.id===id);
const genre={'Science Fiction':'علمی‌تخیلی',Drama:'درام',Mystery:'معمایی',Thriller:'دلهره‌آور',Action:'اکشن',Comedy:'کمدی',Family:'خانوادگی',Horror:'ترسناک',Fantasy:'فانتزی',Adventure:'ماجراجویی',Music:'موزیکال',War:'جنگی',History:'تاریخی',Animation:'انیمیشن',Romance:'عاشقانه',Crime:'جنایی',Western:'وسترن',Documentary:'مستند'};
const aliases={263:"ماتریکس بارگذاری مجدد",332:"انقلاب های ماتریکس",318:"پیشتازان فضا",0:'اینسپشن سرآغاز',1:'بین ستاره ای اینترستلار اینتر استلار',2:'بتمن دارک نایت',7:'فایت کلاب',9:'پالپ فیکشن',21:'شاتر آیلند شاتر ایلند',43:'اینساید اوت',45:'سون',54:'مارشن',80:'ورود آریوال',81:'پاراسایت',98:'موش سرآشپز',114:'پرستیژ',135:'شلاق',139:'ممنتو',309:'دون دیون',621:'اوپن هایمر'};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[^a-z0-9ا-ی]/g,'');
films.forEach(m=>m.q=norm([m.t,m.f,m.y,aliases[m.id]].join(' ')));
const picked=[],modal=$('modal'),box=$('content'),seen=new Set();
let saved=[],mode='',mood=0,time=0,batch=[],slide=0,toastTimer,rankTimer;
try{saved=JSON.parse(localStorage.getItem('cine.saved')||'[]').filter(i=>get(i))}catch{}
const moods=['همه حال‌وهواها','هیجانی','عاشقانه','غمگین','خنده‌دار','معمایی','ترسناک','علمی‌تخیلی','خانوادگی'];
const times=['هر مدتی','تا ۹۰ دقیقه','تا ۱۲۰ دقیقه','تا ۱۵۰ دقیقه','بیش از ۱۵۰ دقیقه'];
const moodGenres=[[],['Action','Thriller'],['Romance'],['Drama'],['Comedy'],['Mystery'],['Horror'],['Science Fiction'],['Family']];
const sad=/death|traged|loss|sadness|illness|grief|cancer|heartbreak|dying|mourning|suicide|loneliness|depression|widow|terminal|farewell|funeral|holocaust|tearjerker|leukemia|melanchol|orphan/i;
function eligible(m){
 return (!time||(time===4?m.d>150:m.d<=[0,90,120,150][time]))&&(!mood||m.g.some(g=>moodGenres[mood].includes(g)))&&(mood!==3||sad.test(m.k.join(' ')+' '+m.o)&&!m.g.includes('Comedy'));
}
function notify(text){clearTimeout(toastTimer);$('toast').textContent=text;toastTimer=setTimeout(()=>$('toast').textContent='',2600)}
function panel(title,html,key){
 mode=key;$('modalTitle').textContent=title;box.innerHTML=html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
$('close').onclick=()=>modal.close();
modal.onclose=()=>{clearTimeout(rankTimer);mode='';document.body.append($('toast'));$('toast').textContent=''};
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)modal.close()}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.style.visibility='hidden';e.target.closest('.cover')?.insertAdjacentHTML('beforeend','<span style="position:absolute;inset:40% 4% auto">'+safe(e.target.alt)+'</span>')}},true);
const art=[1,54,366,197];
function change(delta){
 slide=(slide+delta+art.length)%art.length;const m=get(art[slide]);
 $('scene').src='img/bg'+m.p+'.webp';$('feature').textContent=m.t;$('year').textContent=m.y;
 $('dots').innerHTML=art.map((v,i)=>'<span class="'+(i===slide?'on':'')+'"></span>').join('');
}
$('next').onclick=()=>change(1);$('prev').onclick=()=>change(-1);$('feature').onclick=()=>detail(art[slide]);change(0);
const popular=[1,0,21,309,18,2,621,100,81,7,43,14,80,54,17,114,63,45,366,53,66,175,236,10,22,307,98,139,135,238,240,97,606,220,607,89,91,197,107,93,61,512,601,354,622,140,331,429,69];
const image=(m,cls='thumb')=>'<img class="'+cls+'" src="img/'+m.p+'.webp" alt="'+safe(m.t)+'" loading="lazy">';
const rail=$('rail');
rail.innerHTML=[...new Set(popular)].map(i=>{
 const m=get(i);return '<article class="poster"><button class="cover" data-pick="'+i+'" aria-label="انتخاب '+safe(m.t)+'">'+image(m,'')+'<span class="add"></span><span class="rating" dir="ltr">'+icon('star')+m.a.toFixed(1)+'</span></button><button class="name" dir="auto" data-info="'+i+'">'+safe(m.f||m.t)+'</button></article>'
}).join('');
function scrollState(){$('back').disabled=Math.abs(rail.scrollLeft)<3;$('more').disabled=Math.abs(rail.scrollLeft)+rail.clientWidth>=rail.scrollWidth-3}
rail.onscroll=scrollState;window.addEventListener('resize',scrollState);scrollState();
for(const [id,dir] of [['more',-1],['back',1]])$(id).onclick=()=>rail.scrollBy({left:dir*rail.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
function chips(){return picked.map(i=>'<button class="chip" data-pick="'+i+'" aria-label="حذف '+safe(get(i).t)+'">'+icon('x')+'<span dir="auto">'+safe(get(i).f||get(i).t)+'</span></button>').join('')}
function sync(){
 $('counter').textContent=num(picked.length)+' / ۳';$('chips').innerHTML=chips();$('badge').textContent=saved.length?num(saved.length):'';
 rail.querySelectorAll('.cover').forEach(el=>{const on=picked.includes(+el.dataset.pick);el.classList.toggle('selected',on);el.setAttribute('aria-pressed',String(on));el.querySelector('.add').innerHTML=icon(on?'check':'plus')});
 for(const [id,labels,value,label] of [['mood',moods,mood,'حال‌وهوا'],['time',times,time,'مدت فیلم']]){
 $(id).querySelector('span').textContent=value?labels[value]:label;$(id).classList.toggle('chosen',!!value)
 }
}
function toggle(i){
 if(picked.includes(i))picked.splice(picked.indexOf(i),1);
 else if(picked.length<3)picked.push(i);
 else {if(modal.open)modal.append($('toast'));notify('برای تغییر انتخاب، اول یکی از سه فیلم رو حذف کن.');return}
 seen.clear();sync();
 if(mode==='search'&&modal.open){$('query').value='';showList();if(picked.length===3)$('finish').focus();else $('query').focus()}
 else if(modal.open)modal.close();
 if(picked.length===3&&!modal.open){notify('هر سه فیلم انتخاب شدن!');$('recommend').scrollIntoView({block:'nearest'})}
}
function meta(m){return '<div class="meta"><span>'+m.y+'</span> · '+num(m.d)+' دقیقه · <b dir="ltr">★ '+m.a.toFixed(1)+'</b></div>'}
function row(m,save=false){
 const on=picked.includes(m.id);
 return '<div class="line"><button data-'+(save?'info':'pick')+'="'+m.id+'">'+image(m)+'<span><strong dir="auto">'+safe(m.t)+'</strong><span class="sub">'+safe(m.f)+'</span>'+meta(m)+'</span></button>'+(save?bookmark(m):'<button aria-label="انتخاب '+safe(m.t)+'" class="'+(on?'active':'')+'" data-pick="'+m.id+'">'+icon(on?'check':'plus')+'</button>')+'</div>'
}
function showList(){
 const q=norm($('query').value);
 const matches=q?films.filter(m=>m.q.includes(q)).sort((a,b)=>a.q.indexOf(q)-b.q.indexOf(q)):films;
 let count=40;
 const list=$('list');
 list.onscroll=()=>{
  if(count<matches.length&&list.scrollHeight-list.scrollTop-list.clientHeight<140){
   list.insertAdjacentHTML('beforeend',matches.slice(count,count+40).map(m=>row(m)).join(''));count+=40;
  }
 };
 $('tray').innerHTML=chips();$('finish').textContent='تأیید انتخاب‌ها ('+num(picked.length)+' از ۳)';
 $('list').innerHTML=matches.slice(0,count).map(m=>row(m)).join('')||'<p class="notice">فیلمی پیدا نشد. اسم انگلیسی یا بخشی از عنوان رو امتحان کن.</p>';
 $('list').scrollTop=0;
}
function search(){
 panel('انتخاب سه فیلم','<input id="query" type="search" aria-label="جستجوی نام فیلم" placeholder="نام انگلیسی یا فارسی فیلم" autocomplete="off"><div class="tray" id="tray"></div><div id="list"></div><button class="primary" id="finish"></button>','search');
 $('query').oninput=showList;$('finish').onclick=()=>modal.close();showList();$('query').focus()
}
$('search').onclick=search;
for(const [key,opts,title] of [['mood',moods,'امشب چه حال‌وهوایی داری؟'],['time',times,'چقدر وقت داری؟']]){
 $(key).onclick=()=>{const v=key==='time'?time:mood;
 panel(title,'<div class="options">'+opts.map((t,i)=>'<button data-opt="'+i+'" class="'+(v===i?'active':'')+'">'+t+(v===i?icon('check'):'')+'</button>').join('')+'</div>',key)}
}
function bookmark(m){const on=saved.includes(m.id);return '<button class="bookmark '+(on?'active':'')+'" data-save="'+m.id+'" aria-label="'+(on?'حذف از ذخیره‌ها':'ذخیره فیلم')+'" aria-pressed="'+on+'">'+icon('save',on)+'</button>'}
function library(){panel('فیلم‌های ذخیره‌شده',saved.map(i=>row(get(i),true)).join('')||'<p class="notice">هنوز فیلمی ذخیره نکردی. نشانک کنار هر پیشنهاد رو بزن تا اینجا بمونه.</p>','library')}
$('saved').onclick=library;
function saveMovie(btn,i){
 if(saved.includes(i))saved.splice(saved.indexOf(i),1);else saved.unshift(i);
 try{localStorage.setItem('cine.saved',JSON.stringify(saved))}catch{modal.append($('toast'));notify('ذخیره فقط تا وقتی این صفحه بازه در دسترسه.')}
 sync();if(mode==='library')library();else btn.outerHTML=bookmark(get(i))
}
function summary(m){
 return '<details><summary>خلاصه داستان</summary><p dir="auto">'+safe(stories[m.id]||m.o||'خلاصه در دسترس نیست.')+'</p></details>'
}
function card(m,reason=''){
 return '<article class="suggest">'+image(m)+'<div class="copy"><div class="flex">'+bookmark(m)+'<h3 dir="ltr">'+safe(m.t)+'</h3></div><strong>'+safe(m.f)+'</strong>'+meta(m)+'<div class="sub">'+m.g.map(g=>genre[g]).join('، ')+'</div>'+(reason?'<div class="reason">'+reason+'</div>':'')+summary(m)+'</div></article>'
}
function detail(i){
 const from=mode==='library';
 panel('درباره فیلم',card(get(i))+'<button class="primary" data-pick="'+i+'">'+(picked.includes(i)?'حذف از انتخاب‌ها':'انتخاب این فیلم')+'</button>'+(from?'<button class="secondary" id="return">بازگشت به ذخیره‌ها</button>':''),'detail');
 box.querySelector('details').open=true;if(from)$('return').onclick=library
}
// Cosine similarity of normalized latent semantic vectors, plus genre and keyword overlap.
const themes=[
 ['معماهای ذهنی',/subconscious|amnesia|memory loss|twist ending|time loop|psychological thriller|mind control|time paradox/],
 ['بازی با زمان',/time travel|time warp|time loop|time.manipulation|time paradox|alternate timeline|quantum mechanics/],
 ['مرز خیال و واقعیت',/subconscious|amnesia|memory loss|virtual reality|surrealism|illusion|hallucination|psychological thriller|dream world/],
 ['سفرهای فضایی',/spacecraft|space travel|outer space|astronaut|space station|nasa/],
 ['کشف یک راز',/investigation|whodunit|detective|missing person|conspiracy theory/],
 ['هوش مصنوعی',/artificial intelligence|android|cyborg/],
 ['رقابت و جاه‌طلبی',/obsession|competition|rivalry|ambition/],
 ['روابط خانوادگی',/family relationships|father daughter relationship|mother son relationship|father son relationship/],
 ['عشق و جدایی',/falling in love|first love|heartbreak|love affair|lost love|romantic relationship/],
 ['تلاش برای بقا',/survival|stranded|disaster|apocalypse/],
 ['ماجراهای ابرقهرمانی',/superhero|super power|superhuman/],
 ['دنیای زیرزمینی جرم',/gangster|mafia|organized crime|drug cartel/],
 ['سرقت‌های برنامه‌ریزی‌شده',/heist|robbery|bank robber/],
 ['موجودات فراطبیعی',/ghost|demon|haunted house|supernatural/]
];
for(const m of films)m.themes=themes.filter(([,re])=>re.test(m.k.join(', '))).map(([label])=>label);
const saga=m=>m.t.toLowerCase().replace(/^the /,'').split(/:| part | [0-9]/)[0].split(' ').slice(0,2).join(' ').replace(/^matrix .*/, 'matrix');
function similarity(m,a){
 const dot=m.v.reduce((s,x,i)=>s+x*a.v[i],0)/32400;
 const shared=m.g.filter(g=>a.g.includes(g));
 const tags=m.k.filter(k=>k&&a.k.includes(k));
 const theme=m.themes.find(t=>a.themes.includes(t));
 return {a,shared,theme,score:dot+(theme ? .32 : 0)+.22*shared.length/Math.sqrt(a.g.length*m.g.length)+.11*Math.min(tags.length,3)};
}
function rank(){
 const favorites=picked.map(get);
 const earlier=new Map();
 for(const m of films)earlier.set(saga(m),Math.min(earlier.get(saga(m))||Infinity,+m.y));
 const pool=films.filter(m=>!picked.includes(m.id)&&!seen.has(m.id)&&eligible(m)).map(m=>{
 const sims=favorites.map(a=>similarity(m,a)).sort((a,b)=>b.score-a.score);
 const score=sims[0].score*.45+sims[1].score*.32+sims[2].score*.23+(m.a-6)*.065-((m.k.includes('sequel')||m.y>earlier.get(saga(m)))&&!favorites.some(a=>saga(a)===saga(m)) ? .28 : 0);
 const {shared,a,theme}=sims.find(s=>s.theme&&s.score>sims[0].score*.64)||sims[0],name='<bdi>'+safe(a.f||a.t)+'</bdi>';
 const reason=theme?'اگه '+theme+' در '+name+' برات جذاب بود، این فیلم رو امتحان کن.':shared.length?'مثل '+name+'، حال‌وهوای '+shared.slice(0,2).map(g=>genre[g]).join(' و ')+' داره.':mood?'متناسب با حال‌وهوای '+moods[mood]+' که انتخاب کردی.':'از نظر مضمون داستان، به '+name+' نزدیکه.';
 return {m,score,reason}
 });
 const chosen=[],families=new Set();
 while(chosen.length<5&&pool.length){
  pool.sort((a,b)=>b.score-a.score);
  const item=pool.shift(),family=saga(item.m);
  if(families.has(family))continue;
  families.add(family);chosen.push(item);
  for(const other of pool)other.score-=.17*Math.max(0,similarity(other.m,item.m).score);
 }
 return chosen
}
function results(){
 batch=rank();
 if(!batch.length){
 panel('پیشنهادی باقی نمونده','<p>با این انتخاب‌ها فیلم تازه‌ای پیدا نکردم. می‌تونی فیلترها رو تغییر بدی یا دوباره از اول شروع کنی.</p><button class="primary" id="reset">نمایش دوباره بدون فیلتر</button><button class="secondary" id="edit">تغییر انتخاب‌ها</button>','results');
 $('reset').onclick=()=>{time=mood=0;seen.clear();sync();results()}
 }else{
 panel('پیشنهادهای امشب', '<div class="sub">'+(batch.length<5?'فقط '+num(batch.length)+' فیلم با این شرایط باقی مونده.':'بر اساس سه فیلم انتخابی تو')+'</div>'+batch.map(x=>card(x.m,x.reason)).join('')+'<button class="primary" id="again">اینا رو دیدم، پیشنهاد بعدی</button><button class="secondary" id="edit">تغییر انتخاب‌ها</button>','results');
 $('again').onclick=()=>{batch.forEach(x=>seen.add(x.m.id));results()}
 }
 $('edit').onclick=()=>modal.close()
}
$('recommend').onclick=()=>{
 if(picked.length<3)return search();
 panel('تحلیل سلیقه','<p class="notice" role="status">دارم فیلم‌های مشابه رو پیدا می‌کنم…</p>','loading');
 rankTimer=setTimeout(()=>{if(modal.open&&mode==='loading')results()},360)
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('pick'in d)toggle(+d.pick);
 if('info'in d)detail(+d.info);
 if('save'in d)saveMovie(b,+d.save);
 if('opt'in d){if(mode==='time')time=+d.opt;else mood=+d.opt;seen.clear();sync();modal.close()}
});
$('help').onclick=()=>panel('چطور فیلم پیدا کنم؟','<p>از روی پوسترها یا با جستجو، سه فیلم محبوبت رو انتخاب کن. برای دیدن جزئیات روی اسم زیر پوستر بزن.</p><p>حال‌وهوا و مدت فیلم اختیاری‌ان. بعد «فیلممو پیدا کن» رو بزن تا مدل شباهت داستان، ژانر و موضوع رو بررسی کنه و تا پنج فیلم پیشنهاد بده.</p><p>ذخیره‌ها فقط روی همین مرورگر می‌مونن.</p><button class="primary" id="begin">انتخاب فیلم‌ها</button>','help')||($('begin').onclick=search);
$('about').onclick=()=>panel('درباره سینِمود','<p>پیشنهادها با مدل تحلیل معنایی پنهان (LSA) در مرورگر محاسبه می‌شن. مجموعه شامل '+num(films.length)+' فیلمه. امتیازها از ۱۰ هستن و به‌صورت زنده تغییر نمی‌کنن. جستجوی فارسی و خلاصه فارسی برای بخشی از مجموعه در دسترسه.</p><p>منبع اطلاعات، امتیازها و تصاویر فیلم‌ها TMDB است. این محصول مورد تأیید یا حمایت TMDB نیست.</p><p dir="ltr">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>','about');
sync();
const stories={
128:'گروهی از شورشیان مأمور می‌شوند نقشه‌های مخفی یک سلاح عظیم را از امپراتوری به دست آورند.',
263:'نئو و یارانش برای نجات آخرین شهر انسان‌ها از حمله ماشین‌ها به دنبال راهی برای ورود به قلب ماتریکس می‌گردند.',
318:'جیم کرک جوان و اسپاک باید اختلاف‌هایشان را کنار بگذارند و جلوی دشمنی از آینده را بگیرند.',
332:'در حالی که جنگ انسان‌ها و ماشین‌ها به اوج رسیده، نئو راهی شهر ماشین‌ها می‌شود.',

242:'کشف جسمی اسرارآمیز در ماه، گروهی از فضانوردان را همراه یک رایانه هوشمند روانه سفری دور می‌کند.',
45:'دو کارآگاه رد قاتلی را دنبال می‌کنند که جنایت‌هایش را بر اساس هفت گناه کبیره طراحی کرده است.',
70:'ناپدید شدن زنی در سالگرد ازدواجش، شوهر او را به مرکز توجه رسانه‌ها تبدیل می‌کند.',
201:'نوجوانی پس از نجات از یک حادثه، با پیش‌بینی عجیبی درباره پایان دنیا روبه‌رو می‌شود.',
233:'روان‌شناسی سعی می‌کند به پسری کمک کند که رازی ترسناک را از همه پنهان کرده است.',
173:'یک برنامه‌نویس جوان به اقامتگاهی دورافتاده دعوت می‌شود تا با رباتی انسان‌نما گفت‌وگو کند.',
600:'مادری با دو فرزندش در خانه‌ای بزرگ زندگی می‌کند. صداهای مشکوک او را به حضور غریبه‌ها بدگمان می‌کند.',
145:'مردی تنها به تدریج با دستیار صوتی هوشمند خود رابطه‌ای عاطفی پیدا می‌کند.',
150:'خدمه یک سفینه در راه بازگشت به زمین پیام مرموزی دریافت می‌کنند.',
171:'دو مسافر یک سفینه سال‌ها قبل از رسیدن به مقصد از خواب مصنوعی بیدار می‌شوند.',
78:'مردی با مشاهده چند اتفاق عجیب به زندگی عادی خود و رفتار اطرافیانش شک می‌کند.',
14:'مردی که به زندان شاوشنک فرستاده شده، در طول سال‌ها با یکی از زندانیان دوست می‌شود و امیدش را زنده نگه می‌دارد.',
43:'با جابه‌جایی خانواده رایلی به شهری تازه، احساسات او برای سازگار شدن با این تغییر تلاش می‌کنند.',
17:'در نخستین سفر تایتانیک، دختری از خانواده‌ای ثروتمند با هنرمندی جوان آشنا می‌شود.',
53:'مایکل که می‌خواست از کار خانواده دور بماند، به‌تدریج وارد دنیای پدرش می‌شود.',
66:'پسری عاشق موسیقی برای کشف راز خانوادگی‌اش به سرزمین مردگان سفر می‌کند.',
135:'یک نوازنده جوان برای رسیدن به اوج توانایی‌اش زیر نظر استادی سخت‌گیر تمرین می‌کند.',

0:'یک متخصص نفوذ به رؤیا مأمور می‌شود به جای دزدیدن یک فکر، ایده‌ای را در ذهن کسی بکارد.',
1:'یک خلبان برای یافتن خانه‌ای تازه برای انسان‌ها، زمین و فرزندانش را ترک می‌کند.',
2:'بتمن با تبهکاری روبه‌رو می‌شود که می‌خواهد شهر گاتهام را به آشوب بکشد.',
21:'دو مأمور برای بررسی ناپدید شدن یک بیمار به آسایشگاهی در جزیره‌ای دورافتاده می‌روند.',
309:'پل همراه خانواده‌اش به سیاره‌ای بیابانی می‌رود که قدرت‌های بزرگ برای کنترل آن می‌جنگند.',
18:'مردی تنها در گاتهام رؤیای کمدین شدن دارد اما اتفاق‌ها مسیر دیگری برایش می‌سازند.',
621:'زندگی فیزیکدانی که هدایت علمی پروژه ساخت نخستین بمب اتمی را به عهده می‌گیرد.',
54:'فضانوردی که در مریخ تنها مانده، با کمک دانش و خلاقیتش برای زنده ماندن تلاش می‌کند.',
366:'یک رشته قتل، بتمن را به جست‌وجوی رازهای پنهان گاتهام می‌کشاند.',
197:'راننده‌ای کم‌حرف برای کمک به همسایه‌اش درگیر یک سرقت خطرناک می‌شود.',
80:'با ورود سفینه‌های ناشناخته به زمین، یک زبان‌شناس تلاش می‌کند راهی برای گفت‌وگو با مسافران آن‌ها پیدا کند.',
114:'رقابت دو شعبده‌باز برای اجرای یک نمایش باورنکردنی کم‌کم به وسواس تبدیل می‌شود.',
429:'سربازی مدام هشت دقیقه آخر یک سفر با قطار را از نو تجربه می‌کند تا عامل انفجاری را بیابد.',
139:'مردی که نمی‌تواند خاطرات تازه بسازد، با کمک عکس‌ها و یادداشت‌ها دنبال قاتل همسرش می‌گردد.',
354:'مأموری برای جلوگیری از فاجعه‌ای جهانی با فناوری وارونگی زمان آشنا می‌شود.',
175:'یک مأمور در آینده‌ای بارانی به رازی برمی‌خورد که می‌تواند نظم جامعه را به هم بزند.',
601:'مأموری در آخرین مأموریتش در زمان سفر می‌کند تا جلوی یک بمب‌گذاری را بگیرد.',
512:'مردی با خواندن دفتر خاطراتش به گذشته برمی‌گردد و پیامد تغییر تصمیم‌هایش را می‌بیند.',
161:'سربازی در نبرد با مهاجمان فضایی، هر بار پس از مرگ همان روز را دوباره آغاز می‌کند.',
16:'یک برنامه‌نویس به واقعی بودن جهان اطرافش شک می‌کند و راهی برای دیدن حقیقت پیدا می‌کند.',
123:'پس از حادثه‌ای در مدار زمین، دو فضانورد برای بازگشت به خانه تلاش می‌کنند.',
236:'با ناپدید شدن دو کودک، پدری نگران خودش دست به جست‌وجو می‌زند.',
100:'یک نوازنده جاز و بازیگری جوان در لس‌آنجلس بین عشق و رؤیاهایشان تصمیم می‌گیرند.',
7:'یک کارمند خسته از روزمرگی با غریبه‌ای آشنا می‌شود و باشگاهی مخفی راه می‌اندازد.',
81:'اعضای یک خانواده کم‌درآمد یکی پس از دیگری در خانه خانواده‌ای ثروتمند مشغول به کار می‌شوند.'
};
