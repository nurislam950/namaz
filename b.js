function render(){
  if(!user||!loaded||!bLoaded)return;
  app.textContent="";
  if(banned[user.uid]&&!isAdmin){app.append(el("div","card","Доступ закрыт администратором."));return}
  if(!me){
    const c=el("div","card");c.append(el("h2","","Как тебя зовут?"));
    const i=el("input");i.type="text";i.maxLength=24;i.placeholder="Имя";
    const b=el("button","","Начать");
    b.onclick=()=>{const n=i.value.trim();if(n)save({name:n,week:thisWeek,checks:Array(35).fill(false),prev:null})};
    c.append(i,b);app.append(c);adminBar();return;
  }
  const top=el("div","card");
  top.append(el("div","mut","Твои очки на этой неделе"),el("div","pts",cur(me)+" ELO"),el("div","mut","максимум за неделю: "+MAXW));
  if(isAdmin)top.append(el("div","me","👑 Ты администратор"));
  app.append(top);

  const t=el("div","card");t.append(el("h2","","Сегодня · "+FULL[today]));
  P.forEach((p,pi)=>{
    const k=today*5+pi,row=el("label","row"),cb=el("input");
    cb.type="checkbox";cb.checked=!!me.checks[k];cb.disabled=busy;
    cb.onchange=()=>{const c=me.checks.slice();c[k]=cb.checked;save({...me,checks:c})};
    const l=el("span");l.style.cssText="display:flex;gap:14px;align-items:center;font-size:17px";
    l.append(cb,el("span","",p[0]));
    row.append(l,el("span",cb.checked?"me":"mut","+"+p[1]+" ELO"));t.append(row);
  });
  app.append(t);

  const wc=el("div","card");wc.append(el("h2","","Неделя"));
  const st=el("div");st.style.cssText="display:flex;gap:6px";
  D.forEach((d,di)=>{
    const n=P.reduce((s,p,pi)=>s+(me.checks[di*5+pi]?1:0),0),b=el("div");
    b.style.cssText="flex:1;text-align:center;border:1px solid var(--ln);border-radius:10px;padding:8px 2px;font-size:13px"+(di===today?";border-color:var(--ac)":"")+(di>today?";opacity:.45":"");
    b.append(el("div","mut",d),el("div",n===5?"me":"",di>today?"🔒":n+"/5"));st.append(b);
  });
  wc.append(st,el("div","mut","Прошедшие дни закрыты, будущие откроются в свой день."));app.append(wc);

  const rank=all.filter(p=>!banned[p.id]).map(p=>({p,id:p.id,name:p.name,pts:cur(p)})).sort((a,b)=>b.pts-a.pts||a.name.localeCompare(b.name));
  const lb=el("div","card");lb.append(el("h2","","Таблица недели"));
  rank.forEach((r,i)=>{
    const row=el("div","row"+(r.id===user.uid?" me":"")),right=el("span","",r.pts+" ELO");
    if(isAdmin&&r.id!==user.uid)right.append(armBtn("Обнулить",()=>resetP(r.p)),armBtn("Бан",()=>banP(r.p)));
    row.append(el("span","",(medal[i]||(i+1)+".")+" "+r.name+(r.id===user.uid?" (ты)":"")),right);lb.append(row);
  });
  const my=rank.findIndex(r=>r.id===user.uid);
  if(my>=0)lb.append(el("div","mut","Твоё место: "+(my+1)+" из "+rank.length));
  app.append(lb);

  const w=all.filter(p=>!banned[p.id]).map(p=>({name:p.name,pts:lastPts(p)})).filter(x=>x.pts>0).sort((a,b)=>b.pts-a.pts).slice(0,3);
  const lw=el("div","card");lw.append(el("h2","","🏆 Победители прошлой недели"));
  if(!w.length)lw.append(el("div","mut","Пока нет итогов"));
  w.forEach((r,i)=>{const row=el("div","row");row.append(el("span","",medal[i]+" "+r.name),el("span","",r.pts+" ELO"));lw.append(row)});
  app.append(lw);

  if(isAdmin&&Object.keys(banned).length){
    const bc=el("div","card");bc.append(el("h2","","Забаненные"));
    Object.entries(banned).forEach(([id,b])=>{const row=el("div","row");row.append(el("span","",b.name||id),armBtn("Разбанить",()=>fs.doc("banned/"+id).delete()));bc.append(row)});
    app.append(bc);
  }
  adminBar();
}
function adminBar(){
  const b=el("button","ghost",isAdmin?"Выйти из админа":"Вход для админа");
  b.onclick=()=>isAdmin?auth.signOut():auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>alert(e.message));
  const d=el("div");d.style.textAlign="center";d.append(b);app.append(d);
}
