/* Miaou Duel */
{
const $=id=>document.getElementById(id);
const COLORS=['#ff6b6b','#ffa53d','#f5c518','#5cc46b','#2bb3c0','#4a7cf0','#9b6cf0','#ef6fb4','#8d6e63'];
const NAMES_D=['Facile','Moyen','Difficile'];
const CLUES=[40,32,26];
const store={get(k,d){try{const v=localStorage.getItem('miaou.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('miaou.'+k,JSON.stringify(v))}catch(e){}}};

function cat(n){const c=COLORS[n-1];const eye='#2b1a12';
return `<svg viewBox="0 0 40 40" aria-label="chat ${n}"><path d="M6 16 L8 3 L17 10 Z M34 16 L32 3 L23 10 Z" fill="${c}"/><path d="M9 13 L9.5 7 L14 10.5 Z M31 13 L30.5 7 L26 10.5Z" fill="#fff" opacity=".45"/><ellipse cx="20" cy="22" rx="15" ry="13" fill="${c}"/><ellipse cx="14" cy="21" rx="2.6" ry="3.2" fill="#fff"/><ellipse cx="26" cy="21" rx="2.6" ry="3.2" fill="#fff"/><circle cx="14.4" cy="21.6" r="1.6" fill="${eye}"/><circle cx="26.4" cy="21.6" r="1.6" fill="${eye}"/><path d="M18.5 26 h3 l-1.5 1.8z" fill="#ff8fa3"/><path d="M20 27.8 q-2 2.4 -4 .8 M20 27.8 q2 2.4 4 .8" stroke="${eye}" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M4 24 h7 M4 27 l7 -1 M36 24 h-7 M36 27 l-7 -1" stroke="#fff" stroke-width=".7" opacity=".8"/><text x="20" y="38.5" font-size="7" font-weight="800" text-anchor="middle" fill="${eye}" font-family="Nunito,sans-serif" opacity=".55">${n}</text></svg>`}
for(const el of document.querySelectorAll('.heroCat'))el.innerHTML=cat(2).replace('<svg','<svg width="84" height="84"').replace(/<text[^>]*>2<\/text>/,'');

/* ---------- seeded sudoku ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const R=i=>Math.floor(i/9),C=i=>i%9,B=i=>Math.floor(R(i)/3)*3+Math.floor(C(i)/3);
function cand(g,i){let m=0;const r=R(i),c=C(i),br=r-r%3,bc=c-c%3;for(let k=0;k<9;k++){m|=1<<g[r*9+k];m|=1<<g[k*9+c];m|=1<<g[(br+Math.floor(k/3))*9+bc+k%3]}return m}
function fill(g,r){const i=g.indexOf(0);if(i<0)return true;const m=cand(g,i);for(const v of shuffle([1,2,3,4,5,6,7,8,9],r)){if(m&(1<<v))continue;g[i]=v;if(fill(g,r))return true}g[i]=0;return false}
function count(g,lim){let best=-1,bm=0,bc=10;for(let i=0;i<81;i++){if(g[i])continue;const m=cand(g,i);let n=0;for(let v=1;v<=9;v++)if(!(m&(1<<v)))n++;if(n<bc){bc=n;best=i;bm=m;if(n<2)break}}
if(best<0)return 1;if(bc===0)return 0;let t=0;for(let v=1;v<=9;v++){if(bm&(1<<v))continue;g[best]=v;t+=count(g,lim-t);if(t>=lim)break}g[best]=0;return t}
function make(seed,d){const r=rng(seed);const sol=Array(81).fill(0);fill(sol,r);const p=sol.slice();let clues=81;
for(const i of shuffle([...Array(81).keys()],r)){if(clues<=CLUES[d])break;const v=p[i];p[i]=0;if(count(p.slice(),2)!==1)p[i]=v;else clues--}
return{sol,giv:p}}

/* ---------- helpers ---------- */
const CFG=window.MIAOU_CONFIG||{};
const ONLINE=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const fmt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const score=x=>x.t+30*x.m+60*(x.h||0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,max)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=0?Math.min(v,max):0};
const detail=x=>`${fmt(x.t)}, ${x.m} erreur${x.m>1?'s':''}${x.h?`, ${x.h} indice${x.h>1?'s':''}`:''}`;
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const newSeed=()=>Math.floor(Math.random()*2**31);

/* ---------- state ---------- */
let S=null, diff=store.get('diff',1), mode=store.get('mode','cats'), tick=null, endId=null;
let me=store.get('me',null); // {room, player}
let uid=me?me.player:null, duels=new Map(), results=new Map(), names={}, loaded=false, lastHome='home';

function setDiff(d){diff=d;store.set('diff',d);for(const b of $('diffSeg').children)b.setAttribute('aria-pressed',b.dataset.d==d)}
setDiff(diff);
$('diffSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setDiff(+b.dataset.d)});

const SECTIONS=['join','home','game','end','confirm'];
const visible=id=>!$(id).classList.contains('hidden');
function show(id){for(const s of SECTIONS)$(s).classList.toggle('hidden',s!==id);window.scrollTo(0,0);
  if(id==='home'||id==='join')lastHome=id;if(id==='home')renderHome();if(id==='join')renderJoin()}
const goHome=()=>show(me?'home':'join');
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('on'),4500);try{navigator.vibrate?.([80,60,80])}catch(e){}}

/* ---------- server ---------- */
function headers(){const h={'Content-Type':'application/json',apikey:CFG.supabaseKey};if(/^eyJ/.test(CFG.supabaseKey))h.Authorization='Bearer '+CFG.supabaseKey;return h}
async function rpc(fn,args){
  const r=await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`,{method:'POST',headers:headers(),body:JSON.stringify(args)});
  const txt=await r.text();let body=null;try{body=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){const err=new Error((body&&body.message)||txt||('HTTP '+r.status));err.status=r.status;throw err}
  return body}
function notifyOthers(duel){if(!ONLINE||!me)return;
  fetch(`${CFG.supabaseUrl}/functions/v1/notify`,{method:'POST',headers:headers(),body:JSON.stringify({room:me.room,player:me.player,duel})}).catch(()=>{})}

/* ---------- game ---------- */
function start(seed,d,duelId){
  const {sol,giv}=make(seed,d);
  S={seed,d,duelId:duelId||null,sol,giv,cur:giv.slice(),notes:Array(81).fill(0),bad:[],m:0,h:0,t:0,sel:giv.indexOf(0),note:false,undo:[],done:false};
  save();openGame();
}
function games(){return store.get('games',{})}
function save(){if(!S)return;const g=games();const k=S.duelId||'solo';if(S.done)delete g[k];else g[k]=S;store.set('games',g)}
function openGame(){show('game');$('gTitle').textContent=(S.duelId?'Duel · ':'')+NAMES_D[S.d];renderVs();render();run()}
function renderVs(){const v=$('vs');const x=S&&S.duelId&&info(S.duelId);
  if(x&&x.opp){v.classList.remove('hidden');v.innerHTML=`<b>${esc(nm(x.oid))}</b> a fait ${esc(detail(x.opp))} → score à battre <b>${fmt(score(x.opp))}</b>`}
  else if(S&&S.duelId){v.classList.remove('hidden');v.textContent='Ton amie recevra ce défi dès que tu auras fini.'}
  else v.classList.add('hidden')}
function run(){clearInterval(tick);tick=setInterval(()=>{if(!S||S.done||document.hidden||!visible('game'))return;S.t++;$('sTime').textContent=fmt(S.t);if(S.t%5===0)save()},1000)}

function cell(i){const v=S.cur[i];
  if(v)return mode==='cats'?cat(v):v;
  const n=S.notes[i];if(!n)return'';let h='<span class="nt">';for(let k=1;k<=9;k++)h+=`<i>${n&(1<<k)?(mode==='cats'?`<svg viewBox="0 0 10 10" width="70%"><circle cx="5" cy="5" r="4" fill="${COLORS[k-1]}"/></svg>`:k):''}</i>`;return h+'</span>'}
function render(){
  const sel=S.sel,sv=sel>=0?S.cur[sel]:0;let h='';
  for(let i=0;i<81;i++){const cls=['c'];if(S.giv[i])cls.push('g');if(S.bad.includes(i))cls.push('x');
    if(i===sel)cls.push('on');else if(sv&&S.cur[i]===sv)cls.push('s');else if(sel>=0&&(R(i)===R(sel)||C(i)===C(sel)||B(i)===B(sel)))cls.push('p');
    h+=`<button class="${cls.join(' ')}" data-i="${i}" aria-label="Ligne ${R(i)+1} colonne ${C(i)+1}${S.cur[i]?' : '+S.cur[i]:''}">${cell(i)}</button>`}
  $('board').innerHTML=h;
  const left=k=>9-S.cur.filter((v,i)=>v===k&&!S.bad.includes(i)).length;
  $('pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(k=>`<button data-k="${k}" ${left(k)<=0?'disabled':''} aria-label="${k}">${mode==='cats'?cat(k):k}<small>${Math.max(0,left(k))}</small></button>`).join('');
  $('sTime').textContent=fmt(S.t);$('sErr').textContent=S.m;$('sHint').textContent=S.h;
  $('tNote').setAttribute('aria-pressed',S.note);$('modeBtn').textContent=mode==='cats'?'Chiffres':'Chats';
}

function push(){S.undo.push({cur:S.cur.slice(),notes:S.notes.slice(),bad:S.bad.slice()});if(S.undo.length>200)S.undo.shift()}
function put(k){const i=S.sel;if(S.done||i<0||S.giv[i])return;
  if(S.note){if(S.cur[i])return;push();S.notes[i]^=1<<k;render();save();return}
  if(S.cur[i]===k&&!S.bad.includes(i))return;
  push();S.cur[i]=k;S.notes[i]=0;S.bad=S.bad.filter(x=>x!==i);
  if(S.sol[i]!==k){S.bad.push(i);S.m++;try{navigator.vibrate?.(60)}catch(e){}}
  else{for(let j=0;j<81;j++)if(R(j)===R(i)||C(j)===C(i)||B(j)===B(i))S.notes[j]&=~(1<<k)}
  render();save();check()}
function erase(){const i=S.sel;if(i<0||S.giv[i]||S.done)return;if(!S.cur[i]&&!S.notes[i])return;
  if(S.cur[i]&&!S.bad.includes(i))return; // bonnes réponses verrouillées
  push();S.cur[i]=0;S.notes[i]=0;S.bad=S.bad.filter(x=>x!==i);render();save()}
function hint(){if(S.done)return;let i=S.sel;if(i<0||S.giv[i]||(S.cur[i]===S.sol[i]))i=S.cur.findIndex((v,j)=>v!==S.sol[j]);if(i<0)return;
  push();S.cur[i]=S.sol[i];S.notes[i]=0;S.bad=S.bad.filter(x=>x!==i);S.h++;S.sel=i;render();save();check()}
function check(){if(S.cur.every((v,i)=>v===S.sol[i])){S.done=true;save();clearInterval(tick);finish()}}

$('board').addEventListener('click',e=>{const b=e.target.closest('.c');if(!b)return;S.sel=+b.dataset.i;render()});
$('pad').addEventListener('click',e=>{const b=e.target.closest('button');if(b)put(+b.dataset.k)});
$('tUndo').onclick=()=>{const u=S.undo.pop();if(!u)return;Object.assign(S,u);render();save()};
$('tErase').onclick=erase;
$('tNote').onclick=()=>{S.note=!S.note;render()};
$('tHint').onclick=hint;
$('modeBtn').onclick=()=>{mode=mode==='cats'?'digits':'cats';store.set('mode',mode);render()};
$('back').onclick=()=>{save();goHome()};
addEventListener('keydown',e=>{if(!S||!visible('game'))return;
  if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')erase();
  else if(e.key==='n')$('tNote').click();
  else{const d={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();S.sel=(Math.max(S.sel,0)+d+81)%81;render()}}});

/* ---------- duels ---------- */
const nm=id=>id===uid?'Toi':(names[id]||'Ton amie');
function per(){const p={};for(const [,r] of results){if(!r||typeof r.duel!=='string'||typeof r.u!=='string')continue;(p[r.duel]??={})[r.u]={t:num(r.t,86400),m:num(r.m,999),h:num(r.h,99),at:+r.at||0}}return p}
function all(){const p=per();const out=[];
  for(const [id,x] of duels){if(!x||!(x.d>=0&&x.d<=2)||typeof x.s!=='number')continue;
    const rs=p[id]||{};const oid=Object.keys(rs).find(u=>u!==uid)||(x.by!==uid&&typeof x.by==='string'?x.by:null);
    out.push({id,s:x.s,d:x.d,by:x.by,at:+x.at||0,mine:rs[uid]||null,opp:oid?rs[oid]||null:null,oid})}
  return out.sort((a,b)=>b.at-a.at)}
const info=id=>all().find(x=>x.id===id);
const verdict=x=>{const a=score(x.mine),b=score(x.opp);return a<b?'w':a>b?'l':'e'};
const when=t=>{if(!t)return'';const d=new Date(t);return d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};

function renderHome(){
  const sg=games().solo;$('resumeCard').hidden=!sg;if(sg)$('resumeTxt').textContent=`${NAMES_D[sg.d]} · ${fmt(sg.t)}`;
  $('newDuel').hidden=!me;$('duelHelp').textContent=me?'Tu joues une grille, ton amie reçoit une notification et joue exactement la même.':'Rejoins un salon pour jouer en duel.';
  $('roomCard').hidden=!me;
  if(!me)return;
  $('hello').textContent=names[uid]?`Coucou ${names[uid]} !`:'Sudoku des chats, en duel à distance';
  $('roomCode').textContent=me.room;renderPush();
  const L=all(),seen=store.get('seen',{}),g=games();
  const todo=L.filter(x=>!x.mine&&(x.opp||x.by===uid)),wait=L.filter(x=>x.mine&&!x.opp),done=L.filter(x=>x.mine&&x.opp);
  $('todoCard').hidden=!todo.length;
  $('todo').innerHTML=todo.map(x=>{const cur=g[x.id];
    const t=x.opp?`Défi de ${esc(nm(x.oid))}${seen['c:'+x.id]?'':'<span class="new">nouveau</span>'}`:'Ton défi, pas fini';
    const sub=x.opp?`${NAMES_D[x.d]} · score à battre ${fmt(score(x.opp))}`:`${NAMES_D[x.d]} · ${cur?fmt(cur.t)+' de jeu':'à commencer'}`;
    return `<button class="it" data-play="${esc(x.id)}"><span><b>${t}</b><small>${sub}</small></span><em>${cur?'Reprendre':'Jouer'}</em></button>`}).join('');
  $('waitCard').hidden=!wait.length;
  $('wait').innerHTML=wait.map(x=>`<button class="it e" data-see="${esc(x.id)}"><span><b>${x.oid?esc(nm(x.oid))+' doit jouer':'Ton amie doit jouer'}</b><small>${NAMES_D[x.d]} · ton score ${fmt(score(x.mine))} · ${when(x.at)}</small></span><em>Attente</em></button>`).join('');
  $('doneCard').hidden=!done.length;
  const w=done.filter(x=>verdict(x)==='w').length,l=done.filter(x=>verdict(x)==='l').length;
  $('tally').innerHTML=done.length?`<div class="score"><div><b>${w}</b><span>Toi</span></div><div>–</div><div><b>${l}</b><span>${esc(nm(done[0].oid))}</span></div></div>`:'';
  $('done').innerHTML=done.slice(0,12).map(x=>{const v=verdict(x);const nw=seen['r:'+x.id]?'':'<span class="new">nouveau</span>';
    return `<button class="it ${v}" data-see="${esc(x.id)}"><span><b>${v==='w'?'Gagné':v==='l'?'Perdu':'Égalité'} contre ${esc(nm(x.oid))}${nw}</b><small>${NAMES_D[x.d]} · ${fmt(score(x.mine))} contre ${fmt(score(x.opp))}</small></span><em>${v==='w'?'V':v==='l'?'D':'N'}</em></button>`}).join('');
}
for(const id of['todo','wait','done'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play)play(b.dataset.play);else if(b.dataset.see)showResult(b.dataset.see)});

function play(id){const x=info(id);if(!x)return;if(x.mine)return showResult(id);
  markSeen('c:'+id);const g=games()[id];if(g){S=g;openGame()}else start(x.s,x.d,id)}

async function newDuel(){if(!me)return;const b=$('newDuel');b.disabled=true;$('again').disabled=true;
  const seed=newSeed();
  try{const id=await rpc('mdk_new_duel',{p_room:me.room,p_player:me.player,p_seed:seed,p_d:diff});
    duels.set(id,{s:seed,d:diff,by:uid,at:Date.now()});start(seed,diff,id)}
  catch(e){toast(e.status?"Le salon a refusé : "+e.message:"Pas de connexion. Réessaie quand tu as du réseau.")}
  finally{b.disabled=false;$('again').disabled=false}}

async function sendResult(r){try{await rpc('mdk_result',{p_room:me.room,p_player:me.player,p_duel:r.duel,p_t:r.t,p_m:r.m,p_h:r.h});notifyOthers(r.duel);return true}
  catch(e){return !!e.status&&e.status<500&&/introuvable|inconnu/.test(e.message)?true:false}} // perdu côté serveur : on n'insiste pas
async function flush(){if(!me)return;const p=store.get('pending',[]);if(!p.length)return;const left=[];
  for(const r of p)if(!await sendResult(r))left.push(r);store.set('pending',left);if(left.length<p.length)refresh()}

async function finish(){
  const mine={t:S.t,m:S.m,h:S.h};
  if(!S.duelId){endId=null;$('eTitle').textContent='Grille terminée !';$('eBars').innerHTML=bars([['Toi',mine]]);$('eTxt').textContent=`Ton score : ${fmt(score(mine))} (${detail(mine)}).`;$('again').textContent='Nouvelle partie';show('end');return}
  const r={duel:S.duelId,u:uid,t:mine.t,m:mine.m,h:mine.h,at:Date.now()};
  results.set(S.duelId+'_'+uid,r);markSeen('r:'+S.duelId);
  showResult(S.duelId);
  if(!await sendResult(r)){store.set('pending',[...store.get('pending',[]),r]);toast("Résultat gardé sur ce téléphone, il partira dès que le réseau revient.")}
  else refresh()
}
function bars(rows){const mx=Math.max(1,...rows.map(r=>score(r[1])));
  return rows.map(([n,x],i)=>`<div class="bar${i?' o':''}"><span>${esc(n)}</span><div><i style="width:${Math.max(6,score(x)/mx*100)}%"></i></div><b>${fmt(score(x))}</b></div>`).join('')}
function showResult(id){const x=info(id);if(!x||!x.mine)return;endId=id;markSeen('r:'+id);
  if(x.opp){const v=verdict(x);$('eTitle').textContent=v==='w'?'Victoire !':v==='l'?`${nm(x.oid)} gagne`:'Égalité parfaite';
    $('eBars').innerHTML=bars([['Toi',x.mine],[nm(x.oid),x.opp]]);
    $('eTxt').textContent=`Toi : ${detail(x.mine)}. ${nm(x.oid)} : ${detail(x.opp)}.`}
  else{$('eTitle').textContent='Grille terminée !';$('eBars').innerHTML=bars([['Toi',x.mine]]);
    $('eTxt').textContent=`Ton score : ${fmt(score(x.mine))} (${detail(x.mine)}). ${x.oid?nm(x.oid):'Ton amie'} reçoit le défi, et tu verras son résultat ici dès qu'elle aura fini.`}
  $('again').textContent=x.opp?'Revanche':'Nouveau défi';show('end')}
$('again').onclick=()=>{if(endId&&me)newDuel();else start(newSeed(),diff,null)};
$('home2').onclick=goHome;
$('newDuel').onclick=newDuel;
$('newSolo').onclick=$('jSolo').onclick=()=>start(newSeed(),diff,null);
$('resume').onclick=()=>{const g=games().solo;if(g){S=g;openGame()}};

/* ---------- in-app alerts ---------- */
function markSeen(k){const s=store.get('seen',{});if(!s[k]){s[k]=Date.now();store.set('seen',s)}}
function events(){const out=[];for(const x of all()){
  if(!x.mine&&x.opp)out.push(['c:'+x.id,`${nm(x.oid)} t'a lancé un défi (${NAMES_D[x.d]}) !`]);
  if(x.mine&&x.opp&&x.by===uid)out.push(['r:'+x.id,`${nm(x.oid)} a joué ton défi : ${verdict(x)==='w'?'tu gagnes !':verdict(x)==='l'?'elle gagne.':'égalité !'}`])}
  return out}
function alerts(){const notified=store.get('notified',{});const ev=events().filter(([k])=>!notified[k]);
  if(ev.length){toast(ev.length===1?ev[0][1]:`${ev.length} nouveautés dans tes duels !`);for(const [k] of ev)notified[k]=1;store.set('notified',notified)}
  const n=all().filter(x=>!x.mine&&x.opp).length;document.title=(n?`(${n}) `:'')+'Miaou Duel';
  try{n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.()}catch(e){}}

/* ---------- sync ---------- */
function setNet(t){$('net').textContent=t;$('netCard').hidden=!t}
let busy=false;
async function refresh(){if(!me||busy)return;busy=true;
  try{const st=await rpc('mdk_state',{p_room:me.room,p_player:me.player});
    names={};for(const p of st.players||[])if(p&&typeof p.id==='string')names[p.id]=String(p.name||'').slice(0,16);
    duels=new Map((st.duels||[]).map(d=>[d.id,{s:+d.seed,d:+d.d,by:d.by,at:+d.at}]));
    const m=new Map((st.results||[]).map(r=>[r.duel+'_'+r.player,{duel:r.duel,u:r.player,t:r.t,m:r.m,h:r.h,at:+r.at}]));
    for(const r of store.get('pending',[]))if(!m.has(r.duel+'_'+uid))m.set(r.duel+'_'+uid,r);
    results=m;loaded=true;setNet('');
    if(visible('home'))renderHome();
    if(visible('end')&&endId)showResult(endId);
    if(visible('game'))renderVs();
    alerts();
  }catch(e){
    if(e.status&&/inconnu|invalide/.test(e.message)){store.set('me',null);me=null;uid=null;toast("Ce salon n'existe plus sur ce téléphone, rejoins-le à nouveau.");goHome()}
    else setNet(loaded?"Pas de réseau : les duels affichés peuvent dater un peu.":"Le tableau des duels ne répond pas. Vérifie ta connexion.")}
  finally{busy=false}}
setInterval(()=>{if(!document.hidden&&!visible('game'))refresh()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();flush()}});
addEventListener('online',flush);

/* ---------- join ---------- */
const ALPH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function roomCode(){const a=crypto.getRandomValues(new Uint8Array(12));let s='CHAT';for(let i=0;i<12;i++){if(i%4===0)s+='-';s+=ALPH[a[i]%ALPH.length]}return s}
const normRoom=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40);
function jErr(t){const e=$('jErr');e.textContent=t||'';e.classList.toggle('hidden',!t)}
function renderJoin(){$('installCard').hidden=!(isIOS&&!standalone);
  const q=new URLSearchParams(location.search).get('salon');if(q&&!$('jRoom').value)$('jRoom').value=normRoom(q);
  $('jName').value=$('jName').value||store.get('name','');
  for(const b of['jCreate','jJoin'])$(b).disabled=!ONLINE;
  if(!ONLINE)jErr("Le mode duel n'est pas encore configuré sur ce site. La partie solo marche déjà.")}
function enter(room,player){me={room,player};uid=player;store.set('me',me);history.replaceState(null,'',location.pathname);show('home');refresh();flush()}
async function joinAs(room,name,player){jErr('');
  try{const id=await rpc('mdk_join',{p_room:room,p_name:name,p_player:player||null});enter(room,id)}
  catch(e){jErr(e.status?e.message:"Pas de connexion. Réessaie quand tu as du réseau.")}}
$('jCreate').onclick=()=>{const n=$('jName').value.trim();if(!n)return jErr("Écris d'abord ton prénom.");store.set('name',n);joinAs(roomCode(),n)};
$('jJoin').onclick=async()=>{const room=normRoom($('jRoom').value);if(room.length<10)return jErr('Ce code de salon est trop court. Colle le code reçu en entier.');
  jErr('');let list;
  try{list=await rpc('mdk_room',{p_room:room})}catch(e){return jErr(e.status?e.message:"Pas de connexion. Réessaie quand tu as du réseau.")}
  if(!list||!list.length)return jErr("Aucun salon avec ce code. Vérifie-le avec ton amie.");
  $('jWho').classList.remove('hidden');
  $('jWhoList').innerHTML=list.map(p=>`<button class="it" data-p="${esc(p.id)}"><span><b>${esc(p.name)}</b><small>C'est moi, je reviens</small></span><em>Moi</em></button>`).join('')+
    `<button class="it" data-new="1"><span><b>Je suis nouvelle</b><small>avec le prénom écrit plus haut</small></span><em>Entrer</em></button>`;
  $('jWhoList').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.p)return enter(room,b.dataset.p);
    const n=$('jName').value.trim();if(!n)return jErr("Écris d'abord ton prénom.");store.set('name',n);joinAs(room,n)}};

$('invite').onclick=async()=>{const url=location.origin+location.pathname+'?salon='+encodeURIComponent(me.room);
  const txt=`Viens jouer à Miaou Duel avec moi !\n1. Ouvre ${url} dans Safari\n2. Partager → Sur l'écran d'accueil\n3. Ouvre le jeu depuis l'icône, puis « Rejoindre » avec le code : ${me.room}`;
  try{if(navigator.share){await navigator.share({text:txt});return}await navigator.clipboard.writeText(txt);$('inviteOk').textContent='Copié ! Colle-le dans Messages.'}
  catch(e){if(e&&e.name==='AbortError')return;$('inviteOk').textContent='Code : '+me.room}};
$('leave').onclick=()=>show('confirm');
$('cNo').onclick=()=>show('home');
$('cYes').onclick=()=>{store.set('me',null);me=null;uid=null;duels=new Map();results=new Map();names={};show('join')};

/* ---------- push notifications ---------- */
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function b64u(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
function renderPush(){const t=$('pushTxt'),b=$('pushBtn');
  if(!CFG.vapidPublicKey){$('pushBox').hidden=true;return}
  $('pushBox').hidden=false;b.hidden=true;
  if(isIOS&&!standalone){t.textContent="Pour recevoir les notifications sur iPhone, installe d'abord le jeu : Partager → Sur l'écran d'accueil, puis ouvre-le depuis l'icône.";return}
  if(!canPush){t.textContent="Ce navigateur ne sait pas recevoir de notifications. Le jeu te préviendra à l'ouverture.";return}
  if(Notification.permission==='denied'){t.textContent="Les notifications sont bloquées. Réactive-les dans Réglages → Notifications → Miaou Duel.";return}
  if(Notification.permission==='granted'&&store.get('pushOk',false)){t.textContent='Notifications activées : tu es prévenue quand ton amie joue.';return}
  t.textContent="Sois prévenue même quand le jeu est fermé.";b.hidden=false}
$('pushBtn').onclick=async()=>{try{
  const perm=await Notification.requestPermission();if(perm!=='granted'){renderPush();return}
  const reg=await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(CFG.vapidPublicKey)});
  await rpc('mdk_subscribe',{p_room:me.room,p_player:me.player,p_sub:sub.toJSON()});
  store.set('pushOk',true);toast('Notifications activées !')}
  catch(e){toast("Impossible d'activer les notifications : "+(e.message||e))}
  renderPush()};

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.serviceWorker?.addEventListener?.('message',e=>{if(e.data==='refresh')refresh()});

/* ---------- boot ---------- */
{const q=new URLSearchParams(location.search);const d=q.get('duel');
 const g=games();
 goHome();
 if(me){refresh().then(()=>{if(d&&info(d))play(d)});flush()}}
}
