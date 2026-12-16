// تنظیمات مراسم: تاریخ میلادی به همراه اختلاف ساعت ایران، نمونه قالب 2027-01-15T18:00:00+03:30
const settings={dateISO:'2027-01-14T19:00:00+03:30',dateText:'پنجشنبه، ۲۴ دی‌ماه ۱۴۰۵',timeText:'از ساعت ۱۹ تا ۲۲',venue:'تالار پاسارگاد',address:'تهران، بلوار ابوذر، گل، بین گلستان و پرستار (محله‌ی تاکسیرانی)',mapURL:'https://neshan.org/maps/places/2de9974fc64a5a84df154f3fa7bd0418#c35.674-51.486-16z-0p',musicFile:'music/wedding.mp3',rsvpDeadline:'2027-01-11T00:00:00+03:30'};
const $=id=>document.getElementById(id);
const fa=n=>n.toLocaleString('fa-IR');
$('hero-date').textContent=settings.dateText;
$('event-date').textContent=settings.dateText||'تاریخ مراسم: در انتظار تنظیم';
$('event-time').textContent=settings.timeText||'ساعت مراسم: در انتظار تنظیم';
$('event-venue').textContent=settings.venue;
$('event-address').textContent=settings.address;
if(settings.mapURL){$('map-link').href=settings.mapURL;$('map-link').hidden=false;}
const music=$('music');music.volume=.65;const toggle=$('music-toggle');const sealSfx=$('seal-sfx');sealSfx.volume=0.95;sealSfx.src='music/seal-break.wav';music.addEventListener('play',()=>{toggle.setAttribute('aria-pressed','true');toggle.textContent='Ⅱ';});music.addEventListener('pause',()=>{toggle.setAttribute('aria-pressed','false');toggle.textContent='♫';});if(settings.musicFile){music.src=settings.musicFile;}
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting&&!entry.target.classList.contains('hero-copy')&&!document.body.classList.contains('locked')){entry.target.classList.add('visible');observer.unobserve(entry.target);}});},{threshold:.2});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
function playSealBreak(){
  try{
    sealSfx.currentTime=0;
    const promise=sealSfx.play();
    if(promise&&promise.catch) promise.catch(()=>{});
  }catch(err){}
}

const envelope=$('envelope'), curtain=$('curtain-trigger'), hero=document.querySelector('.hero');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const delay=(ms)=>reduced?0:ms;
envelope.addEventListener('click',()=>{
 if(envelope.classList.contains('breaking'))return;
 envelope.classList.add('breaking');
 playSealBreak();
 if(settings.musicFile){toggle.hidden=false;music.play().catch(()=>{toggle.title='برای پخش موسیقی لمس کنید';});}
 setTimeout(()=>{
  envelope.classList.add('zoom-away');
 },delay(620));
 setTimeout(()=>{
  envelope.hidden=true;
  $('invitation').inert=false;
  curtain.focus({preventScroll:true});
 },delay(1850));
});
curtain.addEventListener('click',()=>{
 if(hero.classList.contains('stage-open'))return;
 hero.classList.add('stage-open');
 curtain.disabled=true;
 setTimeout(()=>{
  curtain.hidden=true;
  document.body.classList.remove('locked');
  document.querySelector('.hero-copy').classList.add('visible');
  document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight && el.getBoundingClientRect().bottom>0)el.classList.add('visible');});
 },delay(2200));
});
$('music-toggle').addEventListener('click',()=>{if(music.paused){music.play().catch(()=>{$('music-toggle').title='فایل آهنگ موجود نیست یا پخش مجاز نیست';});}else{music.pause();}});
function updateClock(){const date=Date.parse(settings.dateISO);if(!Number.isFinite(date))return;$('clock').hidden=false;$('count-note').textContent='';let s=Math.max(0,Math.floor((date-Date.now())/1000));$('days').textContent=fa(Math.floor(s/86400));$('hours').textContent=fa(Math.floor(s%86400/3600));$('minutes').textContent=fa(Math.floor(s%3600/60));$('seconds').textContent=fa(s%60);if(!s)$('count-note').textContent='روز جشن فرا رسیده است.';}updateClock();setInterval(updateClock,1000);
document.querySelectorAll('[name=attendance]').forEach(r=>r.addEventListener('change',()=>{const absent=document.querySelector('[name=attendance]:checked').value==='no';$('party-label').hidden=absent;$('party').disabled=absent;}));

const rsvpURL='https://script.google.com/macros/s/AKfycbxVnaTyu1nVXhZdPC0oBwOEUvAIp3RT1p3lPqQVPcs5q6Hg8DAcc3WHJ_zEVqE3xyllxA/exec';
const form=$('rsvp-form'), submit=form.querySelector('button[type=submit]'), statusBox=$('form-status');
form.addEventListener('submit',async e=>{
 e.preventDefault(); if(submit.disabled)return;
 if(Date.now()>=Date.parse(settings.rsvpDeadline)){statusBox.textContent='مهلت اعلام حضور به پایان رسیده است.';return;}
 const status=form.querySelector('[name=attendance]:checked').value;
 const name=$('guest').value.trim(); const count=status==='yes'?Number($('party').value):0;
 if(!name||!Number.isSafeInteger(count)||(status==='yes'&&count<1)){statusBox.textContent='لطفاً نام و تعداد نفرات را درست وارد کنید.';return;}
 submit.disabled=true; statusBox.textContent='در حال ارسال پاسخ…';
 const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),30000);
 try{
 const response=await fetch(rsvpURL,{method:'POST',body:new URLSearchParams({name,status,count:String(count),message:$('message').value}),signal:controller.signal,credentials:'omit',redirect:'follow'});
 if(!response.ok)throw Error('HTTP'); const result=await response.json();
 if(result.success===true){statusBox.textContent='پاسخ شما با موفقیت ثبت شد. سپاس از شما!';form.reset();$('party').disabled=false;$('party-label').hidden=false;}
 else statusBox.textContent=result.message||'ثبت پاسخ انجام نشد.';
 }catch(err){statusBox.textContent='تأیید ثبت دریافت نشد؛ ممکن است پاسخ ذخیره شده باشد. پیش از ارسال مجدد با میزبان بررسی کنید.';}
 finally{clearTimeout(timer);submit.disabled=false;}
});

// Decorative effects only; do not modify RSVP transport.
const stage=document.querySelector('.hero');
const field=stage.querySelector('.petal-field');
for(let i=0;i<10;i++){const petal=document.createElement('span');petal.className='petal';const artwork=document.createElement('img');artwork.src='images/petal.png';artwork.alt='';petal.appendChild(artwork);petal.style.left=(5+(i*29)%90)+'%';petal.style.setProperty('--size',(11+i%5*2)+'px');petal.style.setProperty('--duration',(8+i%4*2)+'s');petal.style.setProperty('--delay',(-i*1.3)+'s');petal.style.setProperty('--drift',((i%2?1:-1)*(20+i*4))+'px');field.appendChild(petal);}
new IntersectionObserver(([entry])=>stage.classList.toggle('offscreen',!entry.isIntersecting)).observe(stage);
