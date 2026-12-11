const CFG = {
  apiKey: "AIzaSyDHrrTdy0Z7hsE679SkL2joAAPuDMl9iV0",
  authDomain: "namaz-9225c.firebaseapp.com",
  projectId: "namaz-9225c",
  storageBucket: "namaz-9225c.firebasestorage.app",
  messagingSenderId: "605138181289",
  appId: "1:605138181289:web:d8f8da4da13fbfe091ddb8"
};
const ADMIN_EMAIL = "geniymilliarder38@gmail.com";
const P=[["Багымдат",50],["Бешим",30],["Аср",30],["Шам",25],["Куптан",40]];
const D=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
const FULL=["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const medal=["🥇","🥈","🥉"],pad=n=>String(n).padStart(2,"0");
const key=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const mon=(()=>{const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x})();
const pm=new Date(mon);pm.setDate(pm.getDate()-7);
const thisWeek=key(mon),lastWeek=key(pm),today=(new Date().getDay()+6)%7;
const score=c=>(c||[]).reduce((s,v,i)=>s+(v?P[i%5][1]:0),0);
const MAXW=7*P.reduce((s,p)=>s+p[1],0);
const cur=p=>p.week===thisWeek?score(p.checks):0;
const lastPts=p=>p.week===lastWeek?score(p.checks):(p.prev&&p.prev.week===lastWeek?p.prev.points:0);
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
const app=document.getElementById("app");
document.getElementById("wk").textContent="Неделя с "+mon.toLocaleDateString("ru-RU",{day:"numeric",month:"long"})+" · очки обнуляются в понедельник";

let auth,fs,user,me=null,all=[],banned={},isAdmin=false,busy=false,loaded=false,bLoaded=false,unsubs=[];
function fail(e){console.error(e);app.textContent="";app.append(el("div","card","Ошибка: "+(e.message||e)))}
try{
  firebase.initializeApp(CFG);auth=firebase.auth();fs=firebase.firestore();
  auth.onAuthStateChanged(u=>{
    if(!u){auth.signInAnonymously().catch(fail);return}
    user=u;isAdmin=!!u.email&&u.email===ADMIN_EMAIL;start();
  });
}catch(e){fail(e)}

function start(){
  unsubs.forEach(f=>f());unsubs=[];loaded=bLoaded=false;
  unsubs.push(fs.collection("players").onSnapshot(s=>{all=s.docs.map(d=>({...d.data(),id:d.id}));sync()},fail));
  unsubs.push(fs.collection("banned").onSnapshot(s=>{banned={};s.docs.forEach(d=>banned[d.id]=d.data());bLoaded=true;render()},fail));
}
async function sync(){
  const mine=all.find(p=>p.id===user.uid);
  if(mine&&mine.week!==thisWeek&&!busy){
    await save({name:mine.name,week:thisWeek,checks:Array(35).fill(false),prev:{week:mine.week,points:score(mine.checks)}});return;
  }
  me=mine||null;loaded=true;render();
}
async function save(doc){
  if(busy)return;busy=true;
  try{await fs.doc("players/"+user.uid).set(doc);me=doc}catch(e){console.error(e)}
  busy=false;const i=all.findIndex(p=>p.id===user.uid);
  if(i>=0)all[i]={...doc,id:user.uid};else all.push({...doc,id:user.uid});
  loaded=true;render();
}
const armBtn=(txt,fn,cls)=>{const b=el("button",cls||"red",txt);let a=false;b.onclick=()=>{if(!a){a=true;b.textContent="Точно?";setTimeout(()=>{a=false;b.textContent=txt},3000);return}fn()};return b};
const resetP=p=>fs.doc("players/"+p.id).set({name:p.name,week:thisWeek,checks:Array(35).fill(false),prev:p.prev||null});
const banP=async p=>{await fs.doc("banned/"+p.id).set({name:p.name,t:Date.now()});await fs.doc("players/"+p.id).delete()};
