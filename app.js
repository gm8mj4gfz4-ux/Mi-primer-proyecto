const KEY="athletic-os-v1";
const defaults=[
 {id:"push",name:"Push",desc:"Pecho · Hombros · Tríceps",exercises:[["Press banca",3,6,80],["Press inclinado mancuernas",3,10,24],["Press militar",3,8,35],["Elevaciones laterales",3,15,8],["Extensión tríceps polea",3,12,25]]},
 {id:"pull",name:"Pull",desc:"Espalda · Bíceps",exercises:[["Dominadas",4,8,0],["Remo con barra",3,8,50],["Jalón al pecho",3,10,45],["Face pull",3,15,15],["Curl bíceps",3,10,12]]},
 {id:"legs",name:"Legs",desc:"Cuádriceps · Femoral · Glúteo",exercises:[["Sentadilla",3,8,60],["Peso muerto rumano",3,10,60],["Prensa",3,12,100],["Curl femoral",3,12,30],["Gemelos",3,15,40]]},
 {id:"torso",name:"Torso",desc:"Tren superior completo",exercises:[["Press banca",3,8,75],["Dominadas",3,8,0],["Remo",3,10,45],["Press hombro",3,10,25],["Curl bíceps",2,12,10],["Tríceps polea",2,12,20]]}
];
let data=load(),activeRoutine=null,currentSession=[],timer=90,timerInterval=null,timerRunning=false;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{routines:defaults,sessions:[],profile:{}}}catch(e){return {routines:defaults,sessions:[],profile:{}}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("active",b.dataset.view===id));if(id==="stats")renderStats();if(id==="workouts")renderRoutines();if(id==="home")renderHome();window.scrollTo(0,0)}
function renderAll(){renderHome();renderRoutines();renderStats();fillProfile()}
function fmt(n){return Math.round(n).toLocaleString("es-ES")}
function getVolume(s){return (s.exercises||[]).reduce((a,e)=>a+(e.sets||[]).reduce((b,x)=>b+(+x.weight||0)*(+x.reps||0),0),0)}
function renderHome(){
 const sessions=data.sessions,now=new Date(),month=sessions.filter(s=>{let d=new Date(s.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()});
 document.getElementById("monthSessions").textContent=month.length;
 document.getElementById("monthVolume").textContent=fmt(month.reduce((a,s)=>a+getVolume(s),0))+" kg";
 const next=data.routines[(sessions.length)%Math.max(data.routines.length,1)];
 document.getElementById("todayName").textContent=next?next.name:"Crea tu primera rutina";
 document.getElementById("todayDesc").textContent=next?next.desc:"Empieza a organizar tus entrenamientos";
 const start=new Date();start.setDate(start.getDate()-((start.getDay()+6)%7));start.setHours(0,0,0,0);
 const days=["L","M","X","J","V","S","D"],counts=days.map((_,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);return sessions.filter(s=>new Date(s.date).toDateString()===d.toDateString()).length});
 document.getElementById("weekCount").textContent=counts.reduce((a,b)=>a+b,0)+" sesiones";
 document.getElementById("weekDays").innerHTML=days.map((d,i)=>`<div class="stat" style="text-align:center;padding:10px"><small>${d}</small><strong style="font-size:19px;color:${counts[i]?"var(--accent)":"var(--text)"}">${counts[i]?"●":"·"}</strong></div>`).join("");
}
function renderRoutines(){
 const el=document.getElementById("routineList");
 el.innerHTML=data.routines.map(r=>`<div class="panel"><div class="row"><div><h3>${esc(r.name)}</h3><p>${esc(r.desc||"")} · ${r.exercises.length} ejercicios</p></div><button class="btn" onclick="startRoutine('${r.id}')">Empezar</button></div><div class="row" style="margin-top:12px"><span class="muted" style="font-size:12px">${r.exercises.map(e=>esc(e[0])).join(" · ")}</span><button class="btn ghost" onclick="editRoutine('${r.id}')">Editar</button></div></div>`).join("")||'<div class="empty">Todavía no tienes rutinas. Crea la primera.</div>';
}
function newRoutine(){
 const name=prompt("Nombre de la rutina (por ejemplo, Full Body)");if(!name)return;
 const desc=prompt("Descripción breve")||"Entrenamiento personalizado";
 const raw=prompt("Ejercicios separados por comas","Sentadilla, Press banca, Remo");
 if(!raw)return;
 const exercises=raw.split(",").map(x=>[x.trim(),3,10,0]).filter(x=>x[0]);
 data.routines.push({id:"r"+Date.now(),name,desc,exercises});save();
}
function editRoutine(id){
 const r=data.routines.find(x=>x.id===id);if(!r)return;
 const raw=prompt("Edita los ejercicios separados por comas",r.exercises.map(e=>e[0]).join(", "));if(!raw)return;
 r.exercises=raw.split(",").map(x=>[x.trim(),3,10,0]).filter(x=>x[0]);save();
}
function startSuggested(){let r=data.routines[(data.sessions.length)%Math.max(data.routines.length,1)];if(r)startRoutine(r.id);else showView("workouts")}
function startRoutine(id){
 activeRoutine=data.routines.find(r=>r.id===id);if(!activeRoutine)return;
 currentSession=activeRoutine.exercises.map(e=>({name:e[0],targetSets:e[1],targetReps:e[2],sets:Array.from({length:e[1]},()=>({weight:e[3],reps:e[2]}))}));
 document.getElementById("sessionTitle").textContent=activeRoutine.name;
 document.getElementById("sessionSubtitle").textContent=activeRoutine.desc||"Registra cada serie";
 renderSession();showView("session");
}
function renderSession(){
 document.getElementById("sessionExercises").innerHTML=currentSession.map((e,i)=>`<div class="panel"><div class="row"><div><h3>${esc(e.name)}</h3><p>${e.targetSets} series · objetivo ${e.targetReps} reps</p></div><span class="pill">${i+1}/${currentSession.length}</span></div>${e.sets.map((s,j)=>`<div class="fields"><div class="field"><label>Serie ${j+1} · kg</label><input type="number" min="0" step=".5" value="${s.weight}" onchange="updateSet(${i},${j},'weight',this.value)"></div><div class="field"><label>Repeticiones</label><input type="number" min="0" value="${s.reps}" onchange="updateSet(${i},${j},'reps',this.value)"></div><div class="field"><label>Completada</label><button class="btn secondary" style="width:100%;padding:10px" onclick="this.textContent=this.textContent==='✓'?'○':'✓';this.style.color=this.textContent==='✓'?'var(--accent)':'var(--text)'">○</button></div></div>`).join("")}<button class="btn ghost" style="margin-top:10px" onclick="addSet(${i})">+ Añadir serie</button></div>`).join("");
}
function updateSet(i,j,k,v){currentSession[i].sets[j][k]=Number(v)||0}
function addSet(i){let e=currentSession[i];e.sets.push({weight:e.sets.at(-1)?.weight||0,reps:e.targetReps});renderSession()}
function finishSession(){
 if(!activeRoutine)return;
 const session={id:Date.now(),date:new Date().toISOString(),name:activeRoutine.name,exercises:currentSession.map(e=>({name:e.name,sets:e.sets.map(s=>({...s}))}))};
 data.sessions.push(session);save();stopTimer();alert("Entrenamiento guardado. ¡Buen trabajo!");showView("stats");
}
function toggleTimer(){
 if(timerRunning){stopTimer();return}
 timerRunning=true;document.getElementById("timerButton").textContent="Pausar";
 timerInterval=setInterval(()=>{timer=Math.max(0,timer-1);renderTimer();if(timer===0){stopTimer();if(navigator.vibrate)navigator.vibrate([250,100,250]);}},1000);
}
function stopTimer(){clearInterval(timerInterval);timerInterval=null;timerRunning=false;let b=document.getElementById("timerButton");if(b)b.textContent="Iniciar"}
function adjustTimer(n){timer=Math.max(0,timer+n);renderTimer()}
function renderTimer(){document.getElementById("timerDisplay").textContent=String(Math.floor(timer/60)).padStart(2,"0")+":"+String(timer%60).padStart(2,"0")}
function renderStats(){
 const ss=data.sessions,vol=ss.reduce((a,s)=>a+getVolume(s),0),weekStart=new Date();weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));weekStart.setHours(0,0,0,0);
 document.getElementById("totalSessions").textContent=ss.length;document.getElementById("totalVolume").textContent=fmt(vol)+" kg";document.getElementById("weeklyStreak").textContent=ss.filter(s=>new Date(s.date)>=weekStart).length;
 let bench=0;ss.forEach(s=>(s.exercises||[]).filter(e=>e.name.toLowerCase().includes("press banca")).forEach(e=>e.sets.forEach(x=>bench=Math.max(bench,+x.weight||0))));
 document.getElementById("benchBest").textContent=bench?bench+" kg":"—";
 document.getElementById("history").innerHTML=ss.slice().reverse().slice(0,8).map(s=>`<div class="list-item row"><div><b>${esc(s.name)}</b><p>${new Date(s.date).toLocaleDateString("es-ES")} · ${s.exercises.length} ejercicios</p></div><b>${fmt(getVolume(s))} kg</b></div>`).join("")||'<div class="empty">Aquí aparecerá tu historial.</div>';
 let best={};ss.forEach(s=>(s.exercises||[]).forEach(e=>(e.sets||[]).forEach(x=>best[e.name]=Math.max(best[e.name]||0,+x.weight||0))));
 document.getElementById("records").innerHTML=Object.keys(best).map(k=>`<div class="list-item row"><span>${esc(k)}</span><b>${best[k]} kg</b></div>`).join("")||'<p class="muted">Aún no hay récords registrados.</p>';
}
function fillProfile(){let p=data.profile||{};document.getElementById("profileName").value=p.name||"";document.getElementById("bodyWeight").value=p.weight||"";document.getElementById("height").value=p.height||""}
function saveProfile(){data.profile={name:document.getElementById("profileName").value,weight:document.getElementById("bodyWeight").value,height:document.getElementById("height").value};save();alert("Perfil guardado")}
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="athletic-os-backup.json";a.click();URL.revokeObjectURL(a.href)}
function resetData(){if(confirm("¿Seguro que quieres borrar rutinas, perfil e historial? Esta acción no se puede deshacer.")){localStorage.removeItem(KEY);data=load();renderAll();showView("home")}}
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderAll();renderTimer();
