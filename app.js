/* Miaou Duel */
{
const VERSION='10';
// si la page en cache est plus ancienne que ce code, on recharge une fois pour tout remettre d'aplomb
(()=>{const v=document.querySelector('meta[name=miaou-version]')?.content;
  if(v!==VERSION){try{const k='miaou.reloadedFor';if(sessionStorage.getItem(k)!==VERSION){sessionStorage.setItem(k,VERSION);location.reload();}}catch(e){}}})();
// un élément absent (page plus ancienne) ne doit jamais bloquer le jeu
const $=id=>document.getElementById(id)||document.createElement('div');
const NAMES_D=['Facile','Moyen','Difficile'];
const SIZES=[6,8,9];
const ZONES=['#ef9f3e','#c56aa8','#8fcb6b','#5a6c9e','#5cbfea','#45a99f','#e8716d','#efcd62','#8b68c0'];
const store={get(k,d){try{const v=localStorage.getItem('miaou.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('miaou.'+k,JSON.stringify(v))}catch(e){}}};

function cat(c){c=c||'#ff8a3d';const eye='#2b1a12';
return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 16 L8 3 L17 10 Z M34 16 L32 3 L23 10 Z" fill="${c}" stroke="${eye}" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 13 L9.5 7 L14 10.5 Z M31 13 L30.5 7 L26 10.5Z" fill="#fff" opacity=".45"/><ellipse cx="20" cy="22" rx="15" ry="13" fill="${c}" stroke="${eye}" stroke-width="1.2"/><ellipse cx="14" cy="21" rx="2.6" ry="3.2" fill="#fff"/><ellipse cx="26" cy="21" rx="2.6" ry="3.2" fill="#fff"/><circle cx="14.4" cy="21.6" r="1.6" fill="${eye}"/><circle cx="26.4" cy="21.6" r="1.6" fill="${eye}"/><path d="M18.5 26 h3 l-1.5 1.8z" fill="#ff8fa3"/><path d="M20 27.8 q-2 2.4 -4 .8 M20 27.8 q2 2.4 4 .8" stroke="${eye}" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M4 24 h7 M4 27 l7 -1 M36 24 h-7 M36 27 l-7 -1" stroke="#fff" stroke-width=".7" opacity=".8"/></svg>`}
for(const el of document.querySelectorAll('.heroCat'))el.innerHTML=cat('#ef9f3e').replace('<svg','<svg width="84" height="84"');

/* ---------- générateur de grilles (déterministe : même graine = même grille sur les deux téléphones) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function nb4(N,i){const r=Math.floor(i/N),c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o}
// une colonne par ligne, sans contact en diagonale entre deux lignes voisines
function perm(N,r){const p=[],used=new Set();(function go(i){if(i===N)return true;for(const c of shuffle([...Array(N).keys()],r)){if(used.has(c)||(i&&Math.abs(c-p[i-1])<2))continue;p[i]=c;used.add(c);if(go(i+1))return true;used.delete(c)}return false})(0);return p}
// les zones poussent à partir de chaque chat de la solution
function grow(N,sol,r){const reg=Array(N*N).fill(-1);sol.forEach((c,i)=>reg[i*N+c]=i);let left=N*N-N;
  while(left){const k=Math.floor(r()*N);const cells=[];for(let i=0;i<N*N;i++)if(reg[i]===k)for(const j of nb4(N,i))if(reg[j]<0)cells.push(j);
    if(!cells.length)continue;reg[cells[Math.floor(r()*cells.length)]]=k;left--}return reg}
function solveAll(N,reg,lim){const out=[];const col=Array(N).fill(false),rg=Array(N).fill(false),p=[];
  (function go(i){if(out.length>=lim)return;if(i===N){out.push(p.slice());return}
    for(let c=0;c<N;c++){const k=reg[i*N+c];if(col[c]||rg[k]||(i&&Math.abs(c-p[i-1])<2))continue;col[c]=rg[k]=true;p[i]=c;go(i+1);col[c]=rg[k]=false}})(0);return out}
function connected(N,reg,k,skip){const cells=[];for(let i=0;i<N*N;i++)if(reg[i]===k&&i!==skip)cells.push(i);if(!cells.length)return false;
  const seen=new Set([cells[0]]),st=[cells[0]];while(st.length){const i=st.pop();for(const j of nb4(N,i))if(j!==skip&&reg[j]===k&&!seen.has(j)){seen.add(j);st.push(j)}}return seen.size===cells.length}
// retouche les zones jusqu'à ce qu'il ne reste qu'une solution
function makeUnique(N,sol,reg,r){for(let it=0;it<300;it++){const s=solveAll(N,reg,2);if(s.length===1)return true;const alt=s.find(x=>x.some((c,i)=>c!==sol[i]));
    let done=false;for(const i of shuffle([...Array(N).keys()].filter(i=>alt[i]!==sol[i]),r)){const cell=i*N+alt[i];const k=reg[cell];if(!connected(N,reg,k,cell))continue;
      const opts=shuffle(nb4(N,cell).map(j=>reg[j]).filter(x=>x!==k),r);if(!opts.length)continue;reg[cell]=opts[0];done=true;break}
    if(!done)return false}return false}
function units(N,reg){const u=[];for(let i=0;i<N;i++){u.push([...Array(N).keys()].map(c=>i*N+c));u.push([...Array(N).keys()].map(r=>r*N+i))}
  for(let k=0;k<N;k++)u.push([...Array(N*N).keys()].filter(i=>reg[i]===k));return u}
const touches=(N,reg,a,b)=>{const ra=Math.floor(a/N),ca=a%N,rb=Math.floor(b/N),cb=b%N;return ra===rb||ca===cb||reg[a]===reg[b]||(Math.abs(ra-rb)<=1&&Math.abs(ca-cb)<=1)};
// vérifie qu'une personne peut tout trouver par logique (cases forcées + « si je pose ici, une zone/ligne/colonne n'a plus de place »)
function logical(N,reg,givens){const U=units(N,reg);const cand=new Set([...Array(N*N).keys()]);const cats=new Set();
  const kill=(i,set)=>{for(const j of [...set])if(touches(N,reg,i,j))set.delete(j)};
  const place=i=>{cats.add(i);kill(i,cand)};givens.forEach(place);
  while(cats.size<N){let prog=false;
    for(const u of U){if(u.some(i=>cats.has(i)))continue;const cs=u.filter(i=>cand.has(i));if(!cs.length)return false;if(cs.length===1){place(cs[0]);prog=true;break}}
    if(prog)continue;
    for(const i of [...cand]){const t=new Set(cand);kill(i,t);if(U.some(u=>!u.some(j=>cats.has(j)||j===i)&&!u.some(j=>t.has(j)))){cand.delete(i);prog=true}}
    if(!prog)return false}
  return true}
function make(seed,d){const N=SIZES[d];const r=rng(seed);
  for(let attempt=0;attempt<150;attempt++){const sol=perm(N,r);const reg=grow(N,sol,r);if(!makeUnique(N,sol,reg,r))continue;
    const order=shuffle([...Array(N).keys()],r);const g=[];const maxG=d===2?1:2;const cells=()=>g.map(i=>i*N+sol[i]);
    let ok=logical(N,reg,cells());while(!ok&&g.length<maxG){g.push(order[g.length]);ok=logical(N,reg,cells())}
    if(!ok)continue;if(d===0&&!g.length)g.push(order[0]);
    return{N,sol,reg,giv:cells()}}
  // secours (jamais vu en test) : grille unique avec plus de chats de départ
  const sol=perm(N,r);const reg=grow(N,sol,r);makeUnique(N,sol,reg,r);return{N,sol,reg,giv:[0,1,2].map(i=>i*N+sol[i])}}


/* ---------- helpers ---------- */
const CFG=window.MIAOU_CONFIG||{};
const ONLINE=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const fmt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const score=x=>x.m>=3?1e9:x.t+30*x.m+60*(x.h||0);
const fs=x=>x.m>=3?'ratée':fmt(score(x));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,max)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=0?Math.min(v,max):0};
const detail=x=>x.m>=3?'3 cœurs perdus, grille ratée':`${fmt(x.t)}, ${x.m} erreur${x.m>1?'s':''}${x.h?`, ${x.h} indice${x.h>1?'s':''}`:''}`;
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
const HEARTS=3;
const lost=x=>x.m>=HEARTS;
function start(seed,d,duelId,daily){
  const {N,sol,reg,giv}=make(seed,d);
  const mark=Array(N*N).fill(0);for(const i of giv)mark[i]=2;
  S={v:2,seed,d,duelId:duelId||null,daily:daily||null,N,sol,reg,giv,mark,m:0,h:0,t:0,undo:[],done:false,hinted:[]};
  save();openGame();
}
function games(){return store.get('games2',{})}
function gameKey(){return S.duelId||(S.daily?'daily':'solo')}
function save(){if(!S)return;const g=games();const k=gameKey();if(S.done)delete g[k];else g[k]=S;store.set('games2',g)}
function openGame(){show('game');$('gTitle').textContent=(S.duelId?'Duel · ':S.daily?'Grille du jour · ':'')+NAMES_D[S.d];renderVs();render();run()}
function renderVs(){const v=$('vs');const x=S&&S.duelId&&info(S.duelId);
  if(x&&x.opp){v.classList.remove('hidden');v.innerHTML=lost(x.opp)?`<b>${esc(nm(x.oid))}</b> a perdu ses 3 cœurs : finis la grille pour gagner !`:`<b>${esc(nm(x.oid))}</b> a fait ${esc(detail(x.opp))} → score à battre <b>${fs(x.opp)}</b>`}
  else if(S&&S.duelId){v.classList.remove('hidden');v.textContent='Ton amie recevra ce défi dès que tu auras fini.'}
  else v.classList.add('hidden')}
function run(){clearInterval(tick);tick=setInterval(()=>{if(!S||S.done||document.hidden||!visible('game'))return;S.t++;$('sTime').textContent=fmt(S.t);if(S.t%5===0)save()},1000)}

let justPlaced=-1;
const catsOn=()=>S.mark.map((v,i)=>v===2?i:-1).filter(i=>i>=0);
function render(){const N=S.N,cats=catsOn();
  const blocked=i=>cats.some(c=>c!==i&&touches(N,S.reg,c,i));
  let h='';
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N,k=S.reg[i];
    const st=[`background:${ZONES[k]}`];
        const v=S.mark[i],cls=['q'];if(S.giv.includes(i))cls.push('lock');if(S.hinted.includes(i))cls.push('hint');if(i===justPlaced)cls.push('newcat');
    const inner=v===2?cat('#fff4e6'):v===1?'<span class="xm">✕</span>':(blocked(i)&&store.get('assist2',false)?'<span class="dot"></span>':'');
    h+=`<button class="${cls.join(' ')}" data-i="${i}" style="${st.join(';')}" aria-label="Ligne ${r+1} colonne ${c+1}${v===2?' : chat':v===1?' : barrée':''}">${inner}</button>`}
  const b=$('board');b.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr))`;b.innerHTML=h;justPlaced=-1;
  $('sTime').textContent=fmt(S.t);
  $('sHearts').innerHTML=[...Array(HEARTS)].map((_,k)=>`<svg viewBox="0 0 24 24" class="hrt${k<HEARTS-S.m?'':' off'}"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4.5 6 4.5c2.2 0 3.6 1.2 4.4 2.4h3.2c.8-1.2 2.2-2.4 4.4-2.4 3.7 0 5.6 3.9 4 7.2C19.5 16.4 12 21 12 21z"/></svg>`).join('');
  $('sHint').textContent=S.h;$('sCats').textContent=`${cats.length}/${N}`;
  $('tAssist').setAttribute('aria-pressed',store.get('assist2',false));
}
function snap(){S.undo.push(S.mark.slice());if(S.undo.length>300)S.undo.shift()}
function tryCat(i){const N=S.N,r=Math.floor(i/N),c=i%N;
  if(S.sol[r]===c){snap();S.mark[i]=2;justPlaced=i;render();save();check();return}
  // mauvaise case : un cœur en moins, la case est barrée
  S.m++;snap();S.mark[i]=1;try{navigator.vibrate?.(120)}catch(e){}
  render();const el=$('board').querySelector(`[data-i="${i}"]`);if(el){el.classList.add('bad');}
  save();
  if(lost(S)){S.done=true;save();clearInterval(tick);setTimeout(finish,700)}
  else toast(S.m===HEARTS-1?'Pas de chat ici… plus qu\'un cœur !':'Pas de chat ici : un cœur en moins.')}
function check(){if(catsOn().length===S.N){S.done=true;save();clearInterval(tick);setTimeout(finish,350)}}

// un toucher : vide ↔ ✕ ; deux touchers rapides : chat ; un chat posé est définitif (il est forcément juste)
// glisser depuis une case vide pose des ✕ ; glisser depuis un ✕ les efface
let drag=null,lastTap={i:-1,at:0,prev:0};
const DOUBLE_MS=350;
const cellAt=(x,y)=>{const el=document.elementFromPoint(x,y);const b=el&&el.closest&&el.closest('.q');return b&&$('board').contains(b)?+b.dataset.i:-1};
$('board').addEventListener('pointerdown',e=>{if(!S||S.done)return;const i=cellAt(e.clientX,e.clientY);if(i<0||S.giv.includes(i))return;e.preventDefault();
  if(S.mark[i]===2){drag=null;return}
  const now=Date.now();
  if(lastTap.i===i&&now-lastTap.at<DOUBLE_MS){ // double toucher : on annule le premier toucher et on tente un chat
    S.mark[i]=lastTap.prev;S.undo.pop();lastTap={i:-1,at:0,prev:0};drag=null;tryCat(i);return}
  const v=S.mark[i];lastTap={i,at:now,prev:v};snap();
  if(v===0){S.mark[i]=1;drag={mode:'x',start:i,moved:false}}
  else{S.mark[i]=0;drag={mode:'clear',start:i,moved:false}}
  render();save()});
$('board').addEventListener('pointermove',e=>{if(!drag)return;const i=cellAt(e.clientX,e.clientY);if(i<0||S.giv.includes(i))return;
  if(i!==drag.start){drag.moved=true;lastTap={i:-1,at:0,prev:0}}
  if(!drag.moved)return;
  if(drag.mode==='x'&&S.mark[i]===0){S.mark[i]=1;render()}else if(drag.mode==='clear'&&S.mark[i]===1){S.mark[i]=0;render()}});
const endDrag=()=>{if(!drag)return;drag=null;save()};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',()=>{drag=null});
// clavier : Entrée = ✕, Espace = chat
$('board').addEventListener('keydown',e=>{const b=e.target.closest('.q');if(!b||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();const i=+b.dataset.i;if(S.giv.includes(i)||S.done)return;
  const v=S.mark[i];if(v===2)return;if(e.key===' ')tryCat(i);else{snap();S.mark[i]=v===0?1:0;render();save()}
  $('board').querySelector(`[data-i="${i}"]`)?.focus()});

// Annuler ne touche qu'aux croix : les chats posés restent
$('tUndo').onclick=()=>{if(S.done)return;let u;while((u=S.undo.pop())){const m=u.map((v,i)=>S.mark[i]===2?2:v);if(m.some((v,i)=>v!==S.mark[i])){S.mark=m;render();save();return}}};
$('tRestart').onclick=()=>{if(S.done||!S.mark.includes(1))return;snap();S.mark=S.mark.map(v=>v===2?2:0);render();save()};
$('tHint').onclick=()=>{if(S.done)return;const N=S.N;const rows=[...Array(N).keys()].filter(r=>S.mark[r*N+S.sol[r]]!==2);if(!rows.length)return;
  // indice : la case forcée la plus « évidente » d'abord (zone avec le moins de place)
  const cats=catsOn();const free=i=>S.mark[i]!==1&&!cats.some(c=>touches(N,S.reg,c,i));
  rows.sort((a,b)=>{const ka=S.reg[a*N+S.sol[a]],kb=S.reg[b*N+S.sol[b]];const ca=S.reg.filter((k,i)=>k===ka&&free(i)).length,cb=S.reg.filter((k,i)=>k===kb&&free(i)).length;return ca-cb});
  const i=rows[0]*N+S.sol[rows[0]];snap();S.mark[i]=2;justPlaced=i;S.h++;S.hinted.push(i);render();save();check()};
$('tAssist').onclick=()=>{store.set('assist2',!store.get('assist2',false));render()};
$('back').onclick=()=>{save();goHome()};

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
  const sg=games().solo;$('resumeCard').hidden=!sg;if(sg)$('resumeTxt').textContent=`${NAMES_D[sg.d]} · ${fmt(sg.t)} · ${sg.m} erreur${sg.m>1?'s':''}`;
  const db_=store.get('dailyBest',{})[today()];$('dailyTxt').textContent=db_?`Réussie aujourd'hui en ${fs(db_)}. Une nouvelle grille arrive demain.`:'Une grille Moyenne différente chaque jour.';
  $('newDuel').hidden=!me;$('duelHelp').textContent=me?'Tu joues une grille, ton amie reçoit une notification et joue exactement la même.':'Rejoins un salon pour jouer en duel.';
  $('roomCard').hidden=!me;
  if(!me)return;
  $('hello').textContent=names[uid]?`Coucou ${names[uid]} !`:'Puzzle de chats, en duel à distance';
  $('roomCode').textContent=me.room;renderPush();
  $('inviteHome').hidden=!(loaded&&Object.keys(names).length<2);if(!$('friendName').value)$('friendName').value=store.get('friendName','');
  const L=all(),seen=store.get('seen',{}),g=games();
  const todo=L.filter(x=>!x.mine&&(x.opp||x.by===uid)),wait=L.filter(x=>x.mine&&!x.opp),done=L.filter(x=>x.mine&&x.opp);
  $('todoCard').hidden=!todo.length;
  $('todo').innerHTML=todo.map(x=>{const cur=g[x.id];
    const t=x.opp?`Défi de ${esc(nm(x.oid))}${seen['c:'+x.id]?'':'<span class="new">nouveau</span>'}`:'Ton défi, pas fini';
    const sub=x.opp?`${NAMES_D[x.d]} · score à battre ${fs(x.opp)}`:`${NAMES_D[x.d]} · ${cur?fmt(cur.t)+' de jeu':'à commencer'}`;
    return `<button class="it" data-play="${esc(x.id)}"><span><b>${t}</b><small>${sub}</small></span><em>${cur?'Reprendre':'Jouer'}</em></button>`}).join('');
  $('waitCard').hidden=!wait.length;
  $('wait').innerHTML=wait.map(x=>`<button class="it e" data-see="${esc(x.id)}"><span><b>${x.oid?esc(nm(x.oid))+' doit jouer':'Ton amie doit jouer'}</b><small>${NAMES_D[x.d]} · ton score ${fs(x.mine)} · ${when(x.at)}</small></span><em>Attente</em></button>`).join('');
  $('doneCard').hidden=!done.length;
  const w=done.filter(x=>verdict(x)==='w').length,l=done.filter(x=>verdict(x)==='l').length;
  $('tally').innerHTML=done.length?`<div class="score"><div><b>${w}</b><span>Toi</span></div><div>–</div><div><b>${l}</b><span>${esc(nm(done[0].oid))}</span></div></div>`:'';
  $('done').innerHTML=done.slice(0,12).map(x=>{const v=verdict(x);const nw=seen['r:'+x.id]?'':'<span class="new">nouveau</span>';
    return `<button class="it ${v}" data-see="${esc(x.id)}"><span><b>${v==='w'?'Gagné':v==='l'?'Perdu':'Égalité'} contre ${esc(nm(x.oid))}${nw}</b><small>${NAMES_D[x.d]} · ${fs(x.mine)} contre ${fs(x.opp)}</small></span><em>${v==='w'?'V':v==='l'?'D':'N'}</em></button>`}).join('');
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
  if(!S.duelId){endId=null;$('eTitle').textContent=lost(mine)?'Plus de cœurs…':'Grille terminée !';$('eBars').innerHTML=lost(mine)?'':bars([['Toi',mine]]);
    $('eTxt').textContent=lost(mine)?'Trois chats mal placés : la grille est perdue. Retente ta chance !':`Ton score : ${fs(mine)} (${detail(mine)}).`;
    if(S.daily&&!lost(mine)){const b=store.get('dailyBest',{});if(!b[S.daily]||score(mine)<score(b[S.daily]))b[S.daily]=mine;store.set('dailyBest',b)}
    $('again').textContent='Nouvelle partie';show('end');return}
  const r={duel:S.duelId,u:uid,t:mine.t,m:mine.m,h:mine.h,at:Date.now()};
  results.set(S.duelId+'_'+uid,r);markSeen('r:'+S.duelId);
  showResult(S.duelId);
  if(!await sendResult(r)){store.set('pending',[...store.get('pending',[]),r]);toast("Résultat gardé sur ce téléphone, il partira dès que le réseau revient.")}
  else refresh()
}
function bars(rows){const mx=Math.max(1,...rows.map(r=>lost(r[1])?0:score(r[1])));
  return rows.map(([n,x],i)=>`<div class="bar${i?' o':''}"><span>${esc(n)}</span><div><i style="width:${lost(x)?100:Math.max(6,score(x)/mx*100)}%"></i></div><b>${fs(x)}</b></div>`).join('')}
function showResult(id){const x=info(id);if(!x||!x.mine)return;endId=id;markSeen('r:'+id);
  if(x.opp){const v=verdict(x);$('eTitle').textContent=v==='w'?'Victoire !':v==='l'?`${nm(x.oid)} gagne`:'Égalité parfaite';
    $('eBars').innerHTML=bars([['Toi',x.mine],[nm(x.oid),x.opp]]);
    $('eTxt').textContent=`Toi : ${detail(x.mine)}. ${nm(x.oid)} : ${detail(x.opp)}.`}
  else{$('eTitle').textContent='Grille terminée !';$('eBars').innerHTML=bars([['Toi',x.mine]]);
    $('eTxt').textContent=`Ton score : ${fs(x.mine)} (${detail(x.mine)}). ${x.oid?nm(x.oid):'Ton amie'} reçoit le défi, et tu verras son résultat ici dès qu'elle aura fini.`}
  $('again').textContent=x.opp?'Revanche':'Nouveau défi';show('end')}
$('again').onclick=()=>{if(endId&&me)newDuel();else start(newSeed(),diff,null)};
$('home2').onclick=goHome;
$('newDuel').onclick=newDuel;
$('newSolo').onclick=$('jSolo').onclick=()=>start(newSeed(),diff,null);
$('resume').onclick=()=>{const g=games().solo;if(g){S=g;openGame()}};
function today(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
$('daily').onclick=()=>{const t=today();const g=games().daily;if(g&&g.daily===t){S=g;openGame()}else start(t*7+13,1,null,t)};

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
const normName=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const netErr=e=>e&&e.status?e.message:"Pas de connexion. Réessaie quand tu as du réseau.";
let invite=null; // {room, players:[{id,name}]}
function jErr(t){const e=$('jErr');e.textContent=t||'';e.classList.toggle('hidden',!t)}
function renderJoin(){
  $('installCard').hidden=!(isIOS&&!standalone);
  $('installNote').textContent=invite?"Le lien de ton amie est gardé : dans le jeu installé, tu n'auras qu'à écrire ton prénom.":"C'est dans le jeu installé que les notifications marchent.";
  if(!$('jName').value)$('jName').value=store.get('name','');
  const hosts=invite?invite.players.map(p=>p.name).filter(Boolean):[];
  $('jTitle').textContent=invite?(hosts.length?`${hosts.join(' et ')} ${hosts.length>1?"t'invitent":"t'invite"} à jouer !`:'Rejoins le salon'):'Joue avec ton amie';
  $('jText').textContent=invite?"Écris ton prénom et c'est parti. Si tu as déjà joué sur un autre téléphone, écris le même prénom pour retrouver tes duels.":"Crée votre salon, puis envoie le lien d'invitation à ton amie.";
  $('jGo').textContent=invite?"C'est parti !":'Créer notre salon';
  $('jOther').hidden=!invite;$('jCodeBox').hidden=!!invite;
  $('jGo').disabled=!ONLINE;
  if(!ONLINE)jErr("Le mode duel n'est pas encore configuré sur ce site. La partie solo marche déjà.")}
function enter(room,player){me={room,player};uid=player;invite=null;store.set('me',me);history.replaceState(null,'',location.pathname);show('home');refresh();flush()}
async function loadInvite(room){room=normRoom(room);if(room.length<10){jErr('Ce code de salon est trop court. Colle le code reçu en entier.');return}
  jErr('');try{const list=await rpc('mdk_room',{p_room:room});
    if(!list||!list.length){invite=null;jErr("Ce lien d'invitation ne correspond à aucun salon. Demande un nouveau lien à ton amie.")}
    else invite={room,players:list.filter(p=>p&&typeof p.id==='string').map(p=>({id:p.id,name:String(p.name||'').slice(0,16)}))}}
  catch(e){jErr(netErr(e))}
  renderJoin()}
$('jGo').onclick=async()=>{const n=$('jName').value.trim();if(!n){jErr("Écris d'abord ton prénom.");$('jName').focus();return}
  store.set('name',n);jErr('');$('jGo').disabled=true;
  try{let room,id;
    if(invite){room=invite.room;const same=invite.players.find(p=>normName(p.name)===normName(n));
      id=same?same.id:await rpc('mdk_join',{p_room:room,p_name:n,p_player:null})}
    else{room=roomCode();id=await rpc('mdk_join',{p_room:room,p_name:n,p_player:null})}
    enter(room,id)}
  catch(e){jErr(netErr(e))}
  finally{$('jGo').disabled=!ONLINE}};
$('jName').addEventListener('keydown',e=>{if(e.key==='Enter')$('jGo').click()});
$('jJoin').onclick=()=>loadInvite($('jRoom').value);
$('jOwn').onclick=e=>{e.preventDefault();invite=null;jErr('');history.replaceState(null,'',location.pathname);renderJoin()};

function inviteUrl(friend){let u=location.origin+location.pathname+'?salon='+encodeURIComponent(me.room);if(friend)u+='&ami='+encodeURIComponent(friend.slice(0,16));return u}
async function sendInvite(okEl,friend){const url=inviteUrl(friend);
  const txt=`${friend?friend+', viens':'Viens'} jouer à Miaou Duel avec moi ! Touche le lien, tu arrives direct dans notre partie :`;
  try{if(navigator.share){await navigator.share({text:txt,url});return}await navigator.clipboard.writeText(txt+'\n'+url);$(okEl).textContent='Lien copié ! Colle-le dans Messages.'}
  catch(e){if(e&&e.name==='AbortError')return;$(okEl).textContent='Lien : '+url}}
const otherName=()=>Object.entries(names).find(([id])=>id!==uid)?.[1]||'';
$('invite').onclick=()=>sendInvite('inviteOk',otherName());
$('invite2').onclick=()=>{const f=$('friendName').value.trim();store.set('friendName',f);sendInvite('invite2Ok',f)};
$('friendName').addEventListener('keydown',e=>{if(e.key==='Enter')$('invite2').click()});
$('leave').onclick=()=>show('confirm');
$('cNo').onclick=()=>show('home');
$('cYes').onclick=()=>{store.set('me',null);me=null;uid=null;duels=new Map();results=new Map();names={};show('join')};

/* ---------- push notifications ---------- */
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function b64u(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
function renderPush(){const box=$('pushBox'),t=$('pushTxt'),b=$('pushBtn'),st=$('pushState');let msg='',show=false,btn=false;
  if(!CFG.vapidPublicKey){msg='';}
  else if(isIOS&&!standalone){msg="Pour être prévenue quand ton amie joue, installe le jeu : touche Partager en bas de Safari, puis « Sur l'écran d'accueil », puis ouvre Miaou Duel depuis l'icône. Tu retrouveras directement ta partie.";show=true}
  else if(!canPush)msg="Ce navigateur ne sait pas recevoir de notifications. Le jeu te préviendra à l'ouverture.";
  else if(Notification.permission==='denied'){msg="Les notifications sont bloquées. Réactive-les dans Réglages → Notifications → Miaou Duel.";show=true}
  else if(Notification.permission==='granted'&&store.get('pushOk',false))msg='Notifications activées : tu es prévenue quand ton amie joue.';
  else{msg="Sois prévenue dès que ton amie joue, même quand le jeu est fermé.";show=true;btn=true}
  box.hidden=!show;t.textContent=msg;b.hidden=!btn;st.textContent=msg}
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
 try{goHome()}catch(e){for(const x of document.querySelectorAll('main>section'))x.classList.add('hidden');(document.getElementById(me?'home':'join')||document.querySelector('main>section'))?.classList.remove('hidden')}
 const sal=q.get('salon'),ami=(q.get('ami')||'').trim().slice(0,16);
 if(!me&&sal&&ONLINE){$('jRoom').value=normRoom(sal);loadInvite(sal).then(()=>{if(invite&&ami){$('jName').value=ami;$('jGo').click()}})}
 if(me){refresh().then(()=>{if(d&&info(d))play(d)});flush()}}
}
