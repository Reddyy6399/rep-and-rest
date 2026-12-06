'use strict';
const $ = id => document.getElementById(id);
const names = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const warm = [
 ['Brisk Walking','5 minutes',300], ['Arm Circles','10 forward + 10 backward'], ['Cat-Cow Pose','2 × 10 reps']
];
const strength = [
 ['Masai Jumps','2 × 10 reps · optional'], ['Bodyweight Squats','2 × 12 reps'], ['Push-ups','2 × 10 reps'],
 ['Glute Bridges','2 × 12 reps'], ['Plank','2 × 30 seconds',30], ['Wall Angels','2 × 10 reps'], ['Dead Hangs','2 × 15 seconds · optional',15]
];
const stretch = [
 ['Tadasana','2 × 30 seconds',30], ['Tadasana Walk','2 × 20 seconds',20], ['Cobra Stretch','2 × 20 seconds',20],
 ['Hip Flexor Stretch','2 × 20 seconds per side',20], ['Standing Forward Bend','2 × 20 seconds',20],
 ['Seated Forward Bend','2 × 20 seconds',20], ["Child’s Pose",'2 × 30 seconds',30]
];
const full = {type:'Full routine', short:'Full', note:'All 17 exercises. Rest about 30–60 seconds between sets, or longer if needed. Masai jumps and dead hangs are optional.', phases:[
 ['Warm-up','5:45–5:55 AM',warm],['Strengthening','5:55–6:20 AM',strength],['Stretching','6:20–6:40 AM',stretch]
]};
const light = {type:'Light workout',short:'Light',note:'Warm-up, jogging and stretching. No gym equipment needed.',phases:[
 ['Warm-up','',warm],['Jogging','',[['Jogging','Set your own duration']]],['Stretching','',stretch]
]};
const easy = {type:'Easy movement',short:'Easy',note:'Walking and gentle stretching.',phases:[
 ['Walking','',[['Walking','Set your own duration']]],['Gentle stretching','',[
 ['Tadasana','Gentle stretch'],['Cat-Cow Pose','Gentle movement'],["Child’s Pose",'Gentle stretch']
 ]]
]};
const rest = {type:'Rest day',short:'Rest',note:'Complete rest or an optional light walk. No workout to log.',phases:[
 ['Optional movement','',[['Light Walking','Set your own duration']]]]};
const plans = [rest,light,full,full,light,full,easy];
const key = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parse = s => new Date(...s.split('-').map((x,i)=>Number(x)-(i===1?1:0)),12);
const step = (d,n) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
const today = () => parse(key(new Date()));
const dateText = (d,options) => d.toLocaleDateString(undefined,options);
const regular = d => d.getDay() !== 0;
const STORE = 'rep-rest.v1.';
const get = (k,fallback) => {try{return JSON.parse(localStorage.getItem(STORE+k))??fallback;}catch{return fallback;}};
const save = (k,v) => {try{localStorage.setItem(STORE+k,JSON.stringify(v));return true;}catch{return false;}};
let logs = get('logs',{}), session = get('session',null);
let day = today().getDay(), selected = today(), month = new Date(selected.getFullYear(),selected.getMonth(),1,12);
let timer = get('timer',{seconds:30,remaining:30000,end:0,done:false,label:'Workout timer'});
let audio, wake, requestingWake = false;
const activeSession = () => session?.date === key(today()) && day === today().getDay() && regular(today());
const plural = (n,s) => n+' '+s+(n===1?'':'s');
function stats(now, entries){
 const dates = Object.keys(entries).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&k<=key(now)&&regular(parse(k))&&entries[k]).sort();
 let best=0, run=0, prev;
 for(const k of dates){
   const d=parse(k); let before=step(d,-1);
   if(!regular(before))before=step(before,-1);
   run=prev===key(before)?run+1:1; best=Math.max(best,run); prev=k;
 }
 let current=0, d=now;
 if(!regular(d)||!entries[key(d)])d=step(d,-1);
 while(dates.length&&key(d)>=dates[0]){
   if(regular(d)){if(!entries[key(d)])break;current++;}
   d=step(d,-1);
 }
 return {current,best,total:dates.length};
}
function renderStats(){
 const info=stats(today(),logs);
 for(const k of ['current','best','total']) $(k).textContent=info[k];
 $('today-label').textContent=dateText(today(),{weekday:'long',month:'short',day:'numeric'})+' · '+plans[today().getDay()].type;
}
function renderWorkout(){
 const p=plans[day], realDay=day===today().getDay(), inSession=activeSession();
 $('week').replaceChildren(...[1,2,3,4,5,6,0].map(n=>{
   const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-pressed',n===day);
   btn.setAttribute('aria-label',names[n]+': '+plans[n].type);
   btn.textContent=names[n].slice(0,3);
   const small=document.createElement('small');small.textContent=plans[n].short;btn.append(small);
   btn.onclick=()=>{day=n;renderWorkout();};return btn;
 }));
 $('routine-kicker').textContent=names[day].toUpperCase()+(realDay?' / TODAY':' / WEEKLY PLAN');
 $('routine-title').textContent=p.type;
 $('routine-note').textContent=p.note;
 $('start-workout').hidden=!realDay||!regular(today());
 $('start-workout').textContent=inSession?'Resume workout':'Start workout';
 const count=p.phases.reduce((n,[,,rows])=>n+rows.length,0);
 $('session-info').textContent=inSession?plural(session.done.length,'exercise')+' checked off · '+count+' listed':'';
 $('plan').replaceChildren(...p.phases.map(([title,time,rows],i)=>{
   const el=document.createElement('section');el.className='card phase';
   const header=document.createElement('header'), h=document.createElement('h2'), span=document.createElement('span');
   h.textContent=title;span.textContent=time;header.append(h,span);el.append(header);
   rows.forEach(([name,label,duration],j)=>{
     const id=i+'-'+j, row=document.createElement('div'), copy=document.createElement('div'), strong=document.createElement('strong'), small=document.createElement('small');
     row.className='exercise';strong.textContent=name;small.textContent=label;copy.append(strong,small);row.append(copy);
     if(realDay&&(duration||label==='Set your own duration')){
       const btn=document.createElement('button');btn.textContent=duration?(duration>=60?duration/60+' min':duration+'s'):'Timer';
       btn.setAttribute('aria-label','Set timer for '+name);
       btn.onclick=()=>{const nameForTimer=name+(name==='Hip Flexor Stretch'?' · each side':'');if(duration){setTimer(duration,nameForTimer);}else{setTimer(300,nameForTimer);openCustom(true);}showTimer();};row.append(btn);
     }
     if(inSession){
       const check=document.createElement('button'), checked=session.done.includes(id);
       check.className='check';check.textContent=checked?'✓':'○';check.setAttribute('aria-pressed',checked);check.setAttribute('aria-label','Mark '+name+' complete');
       check.onclick=()=>{session.done=checked?session.done.filter(x=>x!==id):[...session.done,id];save('session',session);renderWorkout();$('plan').querySelectorAll('.check')[Array.from(document.querySelectorAll('.phase')).slice(0,i).reduce((sum,e)=>sum+e.querySelectorAll('.check').length,0)+j]?.focus({preventScroll:true});};row.append(check);
     }
     el.append(row);
   });return el;
 }));
 const already=!!logs[key(today())];
 $('finish-workout').disabled=!realDay||!regular(today())||already;
 $('finish-workout').textContent=already&&realDay?'Workout logged':'Log today’s workout';
 $('finish-info').textContent=!realDay?'You’re previewing '+names[day]+'. To log a past workout, choose its date in Calendar.':already?'Saved in your calendar.':!regular(today())?'Rest days are not counted against your streak.':'';
}
function renderCal(){
 $('month').textContent=dateText(month,{month:'long',year:'numeric'});
 const offset=(month.getDay()+6)%7, count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(), nodes=[];
 for(let j=0;j<offset;j++)nodes.push(document.createElement('span'));
 for(let n=1;n<=count;n++){
   const d=new Date(month.getFullYear(),month.getMonth(),n,12), k=key(d), logged=!!logs[k], btn=document.createElement('button'), mark=document.createElement('small');
   btn.textContent=n;mark.textContent=logged?'●':regular(d)?'○':'·';mark.setAttribute('aria-hidden','true');btn.append(mark);
   if(logged)btn.classList.add('logged');if(k===key(today()))btn.classList.add('today');
   btn.setAttribute('aria-pressed',k===key(selected));btn.setAttribute('aria-label',dateText(d,{weekday:'long',month:'long',day:'numeric'})+', '+(logged?'completed':regular(d)?'scheduled':'rest'));
   btn.onclick=()=>{selected=d;$('cal-status').textContent='';renderCal();$('dates').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};nodes.push(btn);
 }
 $('dates').replaceChildren(...nodes);
 $('date-label').textContent=dateText(selected,{weekday:'long',month:'short',day:'numeric'});
 const done=!!logs[key(selected)], future=key(selected)>key(today());
 $('date-routine').textContent=plans[selected.getDay()].type+(done?' · Completed':future?' · Upcoming':'');
 $('log-date').disabled=(!regular(selected)||future)&&!done;
 $('log-date').textContent=done?'Remove workout log':future?'Not available yet':regular(selected)?'Mark workout complete':'Rest day';
}
function logWorkout(d,doLog,status){
 if(doLog){if(!regular(d)||key(d)>key(today()))return;logs[key(d)]={type:plans[d.getDay()].type};}
 else delete logs[key(d)];
 const ok=save('logs',logs);
 renderStats();renderWorkout();renderCal();
 if(status) $(status).textContent=ok?(doLog?'Workout saved.':'Workout log removed.'):'Browser storage is unavailable. This change won’t persist after closing the page.';
}
function alignMonth(){month=new Date(selected.getFullYear(),selected.getMonth(),1,12);}
['prev','next'].forEach((id,i)=>$(id).onclick=()=>{
 month=new Date(month.getFullYear(),month.getMonth()+(i?1:-1),1,12);
 selected=key(month).slice(0,7)===key(today()).slice(0,7)?today():new Date(month);
 $('cal-status').textContent='';renderCal();
});
$('log-date').onclick=()=>logWorkout(selected,!logs[key(selected)],'cal-status');
$('finish-workout').onclick=()=>{if(day===today().getDay())logWorkout(today(),true,'finish-info');};
$('export').onclick=()=>{
 const csv=['Date,Routine',...Object.keys(logs).sort().map(k=>k+','+plans[parse(k).getDay()].type)].join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='rep-and-rest-log.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
document.querySelectorAll('[data-tab]').forEach(tab=>tab.onclick=()=>{
 document.querySelectorAll('[data-tab]').forEach(n=>n.removeAttribute('aria-current'));
 tab.setAttribute('aria-current','page');
 $('workout').hidden=tab.dataset.tab!=='workout';$('calendar').hidden=tab.dataset.tab!=='calendar';
 if(!$('calendar').hidden)renderCal();
});
function showTimer(){ $('timer').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }
$('start-workout').onclick=()=>{
 if(!activeSession()){
   session={date:key(today()),done:[]};save('session',session);renderWorkout();
   const first=plans[day].phases[0][2][0];
   if(!timer.end){setTimer(first[2]||300,first[0]);startTimer();}
 }
 showTimer();
};
function unlockAudio(){
 try{audio ||= new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
function chime(){
 try{
  if(audio?.state==='running'){
   [0,.15,.3].forEach((offset,i)=>{const tone=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+offset;
    tone.frequency.value=660+i*110;gain.gain.value=.11;tone.connect(gain);gain.connect(audio.destination);tone.start(t);tone.stop(t+.12);});
  }
  navigator.vibrate?.([100,80,100]);
 }catch{}
}
async function holdScreen(){
 if(wake||requestingWake||!timer.end||document.hidden||!navigator.wakeLock)return;
 requestingWake=true;
 try{const lock=await navigator.wakeLock.request('screen');if(!timer.end){await lock.release();return;}wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null;});}catch{}finally{requestingWake=false;}
}
function releaseScreen(){if(wake){const lock=wake;wake=null;lock.release().catch(()=>{});}}
function remaining(){return timer.end?Math.max(0,timer.end-Date.now()):timer.remaining;}
function fmt(s){
 const hours=Math.floor(s/3600), mins=Math.floor(s%3600/60), secs=s%60, pad=x=>String(x).padStart(2,'0');
 return (hours?pad(hours)+':':'')+pad(mins)+':'+pad(secs);
}
function drawTimer(alert=true){
 const ms=remaining();
 if(timer.end&&!ms){
  timer.end=0;timer.remaining=0;timer.done=true;save('timer',timer);releaseScreen();
  if(alert){$('timer-live').textContent='Time is up for '+timer.label+'.';chime();}
 }
 const seconds=Math.ceil(ms/1000), reading=fmt(seconds);
 if($('clock').textContent!==reading)$('clock').textContent=reading;
 $('timer-title').textContent=timer.label;
 const paused=!timer.end&&!timer.done&&timer.remaining<timer.seconds*1000;
 $('timer-state').textContent=timer.end?'RUNNING':timer.done?'TIME’S UP':paused?'PAUSED':'READY';
 $('timer-toggle').textContent=timer.end?'Pause':timer.done?'Start again':paused?'Resume':'Start timer';
}
function setTimer(s,label){
 timer={seconds:s,remaining:s*1000,end:0,done:false,label};releaseScreen();save('timer',timer);$('timer-live').textContent='';drawTimer();
}
function startTimer(){
 unlockAudio();timer.remaining=timer.remaining||timer.seconds*1000;timer.end=Date.now()+timer.remaining;timer.done=false;save('timer',timer);holdScreen();drawTimer();
}
$('timer-toggle').onclick=()=>{
 if(timer.end){timer.remaining=remaining();timer.end=0;timer.done=!timer.remaining;releaseScreen();save('timer',timer);drawTimer();}
 else startTimer();
};
$('timer-reset').onclick=()=>setTimer(timer.seconds,timer.label);
document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>setTimer(Number(b.dataset.time),Number(b.dataset.time)===60?'Rest between sets':'Workout timer'));
function openCustom(open){
 $('custom-form').hidden=!open;$('custom-toggle').setAttribute('aria-expanded',open);
 if(open){$('minutes').value=Math.floor(timer.seconds/60);$('seconds').value=timer.seconds%60;}
}
$('custom-toggle').onclick=()=>openCustom($('custom-form').hidden);
$('custom-form').onsubmit=e=>{
 e.preventDefault();const n=60*$('minutes').valueAsNumber+$('seconds').valueAsNumber;
 if(Number.isInteger(n)&&n>0&&n<=10859){setTimer(n,timer.label);openCustom(false);$('timer-toggle').focus();}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){drawTimer();holdScreen();}});
let lastDay=key(today());
setInterval(()=>{drawTimer();const k=key(today());if(k!==lastDay){lastDay=k;day=today().getDay();selected=today();alignMonth();renderStats();renderWorkout();renderCal();}},200);
renderStats();renderWorkout();renderCal();drawTimer(false);
