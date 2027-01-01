/* Miaou Duel */
{
const VERSION='47';
// si la page en cache est plus ancienne que ce code, on recharge une fois pour tout remettre d'aplomb
(()=>{const v=document.querySelector('meta[name=miaou-version]')?.content;
  if(v!==VERSION){try{const k='miaou.reloadedFor';if(sessionStorage.getItem(k)!==VERSION){sessionStorage.setItem(k,VERSION);location.reload();}}catch(e){}}})();
// un élément absent (page plus ancienne) ne doit jamais bloquer le jeu
const $=id=>document.getElementById(id)||document.createElement('div');
const NAMES_D=['Facile','Moyen','Difficile','Super difficile'];
const SIZES=[6,8,9,10];
const ZONES=['#ef9f3e','#c56aa8','#8fcb6b','#5a6c9e','#5cbfea','#45a99f','#e8716d','#efcd62','#8b68c0','#f29bbd'];
const store={get(k,d){try{const v=localStorage.getItem('miaou.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('miaou.'+k,JSON.stringify(v))}catch(e){}}};

// neuf chatons, un par couleur de zone (pelage choisi pour ressortir sur la case)
const KITTENS=[
  {fur:'#ffffff',ear:'#ffb3c1',eyes:'big',iris:'#d9973f',patch:'tux'},      // zone orange : noir et blanc
  {fur:'#fff1dc',ear:'#ffb3c1',eyes:'happy',iris:'#3a2a20'},                // zone magenta : crème, yeux rieurs
  {fur:'#f6a24a',ear:'#ffb3c1',eyes:'big',iris:'#3a2a20',stripes:'#d97a25'},// zone verte : roux tigré
  {fur:'#ffffff',ear:'#ffc2cf',eyes:'big',iris:'#3f86d8',fluffy:true},       // zone ardoise : angora aux yeux bleus
  {fur:'#a7a9b4',ear:'#ffb3c1',eyes:'big',iris:'#3a2a20',stripes:'#7d8090'},// zone ciel : gris tigré
  {fur:'#ffffff',ear:'#ffb3c1',eyes:'big',iris:'#3a2a20',patch:'calico'},    // zone turquoise : tricolore
  {fur:'#3b3236',ear:'#c98b9a',eyes:'big',iris:'#9be15d',dark:true},         // zone corail : noir aux yeux verts
  {fur:'#fbefdc',ear:'#7a5a4a',eyes:'big',iris:'#4a8ee0',patch:'siamese'},   // zone jaune : siamois
  {fur:'#f4f0f6',ear:'#ffb3c1',eyes:'wink',iris:'#3a2a20',bow:'#ff6f9a'},     // zone violette : blanc avec un nœud
  {fur:'#8e9bb5',ear:'#ffc2cf',eyes:'big',iris:'#7ed957'},                    // zone rose : bleu russe aux yeux verts
];
function kitten(k){const K=KITTENS[((k%KITTENS.length)+KITTENS.length)%KITTENS.length];const line='#3a2420',blush='#ff8fa8';
  const P=[];
  // oreilles
  P.push(`<path d="M7.5 17 Q6 6 9.5 4.5 Q13 5 17 11 Z M32.5 17 Q34 6 30.5 4.5 Q27 5 23 11 Z" fill="${K.fur}" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>`);
  P.push(`<path d="M9.4 14 Q8.6 8 10.2 7 Q12.2 7.6 14.4 11 Z M30.6 14 Q31.4 8 29.8 7 Q27.8 7.6 25.6 11 Z" fill="${K.ear}"/>`);
  if(K.patch==='siamese')P.push(`<path d="M7.5 17 Q6 6 9.5 4.5 Q13 5 17 11 Z M32.5 17 Q34 6 30.5 4.5 Q27 5 23 11 Z" fill="#7a5a4a" opacity=".9"/>`);
  // tête
  P.push(`<ellipse cx="20" cy="23.5" rx="15.5" ry="13" fill="${K.fur}" stroke="${line}" stroke-width="1.3"/>`);
  if(K.fluffy)P.push(`<path d="M5.2 26 l-2.2 1.2 2.6.8 M5.6 29.5 l-1.8 1.8 2.6 0 M34.8 26 l2.2 1.2 -2.6.8 M34.4 29.5 l1.8 1.8 -2.6 0" stroke="${line}" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  // motifs
  if(K.patch==='tux')P.push(`<ellipse cx="13.2" cy="22.2" rx="6.2" ry="5.8" fill="#3b3236"/><path d="M7.5 17 Q6 6 9.5 4.5 Q13 5 17 11 Q12 12 7.5 17 Z" fill="#3b3236" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>`);
  if(K.patch==='calico')P.push(`<path d="M6.5 20 Q9 12.5 17 11.2 Q16 18 9 22 Z" fill="#f29a3f"/><path d="M33.5 21 Q31 12.8 24 11.4 Q24.5 17 31.5 24 Z" fill="#3b3236"/>`);
  if(K.patch==='siamese')P.push(`<ellipse cx="20" cy="27.5" rx="7.5" ry="6" fill="#7a5a4a" opacity=".85"/>`);
  if(K.stripes)P.push(`<path d="M20 11.2 v4 M16.5 11.8 l.8 3.4 M23.5 11.8 l-.8 3.4 M6.8 21.6 h3 M6.6 24.6 h2.8 M33.2 21.6 h-3 M33.4 24.6 h-2.8" stroke="${K.stripes}" stroke-width="1.6" stroke-linecap="round"/>`);
  // yeux
  const eye=(x,kind)=>kind==='happy'||kind==='closed'?`<path d="M${x-3} ${23.5} q3 -3.2 6 0" stroke="${K.dark?'#fff':line}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    :`<ellipse cx="${x}" cy="23" rx="3.3" ry="3.7" fill="${K.iris}"/><circle cx="${x}" cy="23.4" r="1.7" fill="#1d1414"/><circle cx="${x+1.1}" cy="21.7" r="1.25" fill="#fff"/><circle cx="${x-1}" cy="24.6" r=".55" fill="#fff"/>`;
  P.push(eye(13.5,K.eyes==='happy'?'happy':'big'));
  P.push(eye(26.5,K.eyes==='happy'||K.eyes==='wink'?'happy':'big'));
  // joues, nez, bouche
  P.push(`<ellipse cx="9.6" cy="28" rx="2.6" ry="1.6" fill="${blush}" opacity=".55"/><ellipse cx="30.4" cy="28" rx="2.6" ry="1.6" fill="${blush}" opacity=".55"/>`);
  P.push(`<path d="M18.7 26.6 h2.6 l-1.3 1.5 z" fill="#ff7f97" stroke="#ff7f97" stroke-width=".6" stroke-linejoin="round"/>`);
  P.push(`<path d="M20 28.1 q-.4 1.9 -2.3 1.6 M20 28.1 q.4 1.9 2.3 1.6" stroke="${K.dark?'#fff':line}" stroke-width="1" fill="none" stroke-linecap="round"/>`);
  if(K.bow)P.push(`<g transform="translate(29 10.5) rotate(18)"><path d="M0 0 L-5 -3.2 L-5 3.2 Z M0 0 L5 -3.2 L5 3.2 Z" fill="${K.bow}" stroke="${line}" stroke-width=".9" stroke-linejoin="round"/><circle r="1.5" fill="${K.bow}" stroke="${line}" stroke-width=".9"/></g>`);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${P.join('')}</svg>`}
for(const el of document.querySelectorAll('.heroCat'))el.innerHTML=kitten(2).replace('<svg','<svg width="84" height="84"');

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
function makeV1(seed,d){const N=SIZES[d];const r=rng(seed);
  for(let attempt=0;attempt<150;attempt++){const sol=perm(N,r);const reg=grow(N,sol,r);if(!makeUnique(N,sol,reg,r))continue;
    const order=shuffle([...Array(N).keys()],r);const g=[];const maxG=d===2?1:2;const cells=()=>g.map(i=>i*N+sol[i]);
    let ok=logical(N,reg,cells());while(!ok&&g.length<maxG){g.push(order[g.length]);ok=logical(N,reg,cells())}
    if(!ok)continue;if(d===0&&!g.length)g.push(order[0]);
    return{N,sol,reg,giv:cells()}}
  // secours (jamais vu en test) : grille unique avec plus de chats de départ
  const sol=perm(N,r);const reg=grow(N,sol,r);makeUnique(N,sol,reg,r);return{N,sol,reg,giv:[0,1,2].map(i=>i*N+sol[i])}}



/* ---------- générateur v2 : zones plus équilibrées et variées, couleurs mélangées ----------
   Les grilles v2 ont une graine >= 2^31 : un duel lancé avant cette version garde son ancienne grille. */
const V2=2**31;
function grow2(N,sol,r){const reg=Array(N*N).fill(-1);sol.forEach((c,i)=>reg[i*N+c]=i);let left=N*N-N;const size=Array(N).fill(1);
  const snake=r()<0.5; // une grille sur deux : zones plus allongées
  while(left){let tot=0;const w=size.map(s=>1/(s*s));for(const x of w)tot+=x;let t=r()*tot,k=0;while(t>w[k]){t-=w[k];k++}
    const cells=[];for(let i=0;i<N*N;i++)if(reg[i]===k)for(const j of nb4(N,i))if(reg[j]<0)cells.push(j);
    if(!cells.length){size[k]=1e9;if(size.every(s=>s>=1e9))break;continue}
    let pick=cells[Math.floor(r()*cells.length)];
    if(snake){const sc=j=>nb4(N,j).filter(x=>reg[x]===k).length;const best=cells.filter(j=>sc(j)===1);if(best.length&&r()<0.7)pick=best[Math.floor(r()*best.length)]}
    reg[pick]=k;size[k]++;left--}
  for(let pass=0;pass<N*N&&reg.includes(-1);pass++)for(let i=0;i<N*N;i++)if(reg[i]<0){const v=nb4(N,i).map(j=>reg[j]).filter(x=>x>=0);if(v.length)reg[i]=v[Math.floor(r()*v.length)]}
  return reg}
function balanced(N,reg){const c=Array(N).fill(0);for(const z of reg)c[z]++;return Math.min(...c)>=2&&Math.max(...c)<=Math.ceil(N*2.6)}
function makeV2(seed,d){const N=SIZES[d];const r=rng(seed);const A=[300,300,120,20][d];
  const finish=(sol,reg)=>{const order=shuffle([...Array(N).keys()],r);const g=[];const maxG=d===2?1:2;const cells=()=>g.map(i=>i*N+sol[i]);
    let ok=logical(N,reg,cells());while(!ok&&g.length<maxG){g.push(order[g.length]);ok=logical(N,reg,cells())}
    if(!ok)return null;if(d===0&&!g.length)g.push(order[0]);
    const col=shuffle([...Array(N).keys()],r);return{N,sol,reg:reg.map(k=>col[k]),giv:cells()}};
  for(let a=0;a<A;a++){const sol=perm(N,r);const reg=grow2(N,sol,r);if(!makeUnique(N,sol,reg,r)||!balanced(N,reg))continue;const m=finish(sol,reg);if(m)return m}
  for(let a=0;a<150;a++){const sol=perm(N,r);const reg=grow(N,sol,r);if(!makeUnique(N,sol,reg,r))continue;const m=finish(sol,reg);if(m)return m}
  const m=makeV1(seed,d);return m}

/* ---------- mode « 2 chats » : 2 chats par ligne, par colonne et par zone, sans contact ----------
   Grilles de 8×8 à 10×10 (en dessous, c'est impossible : chaque carré 2×2 ne peut avoir qu'un chat).
   Les grilles de ce mode ont une graine >= 2^33. */
const K2=2**33, SIZES2=[8,9,10,10], GIV2=[2,1,1,0];
const isK2=seed=>seed>=K2;
function sol2K(N,r){const rows=[],colc=Array(N).fill(0);const pairs=[];for(let a=0;a<N;a++)for(let b=a+2;b<N;b++)pairs.push([a,b]);
  (function go(i){if(i===N)return colc.every(x=>x===2);
    for(const [a,b] of shuffle(pairs.slice(),r)){if(colc[a]>=2||colc[b]>=2)continue;if(i){const p=rows[i-1];if(p.some(c=>Math.abs(c-a)<2||Math.abs(c-b)<2))continue}
      colc[a]++;colc[b]++;rows[i]=[a,b];const left=N-i-1;let ok=true;for(let c=0;c<N;c++)if(2-colc[c]>Math.ceil(left/2)){ok=false;break}
      if(ok&&go(i+1))return true;colc[a]--;colc[b]--}
    return false})(0);
  return rows}
// zones : on relie les chats deux par deux par un court chemin (cœur de zone), puis les zones grandissent
function grow2K(N,rows,r){const stars=[];rows.forEach((p,i)=>p.forEach(c=>stars.push(i*N+c)));const isStar=new Set(stars);
  const reg=Array(N*N).fill(-1);const unp=new Set(stars);let k=0;
  const path=(a,b)=>{const prev=new Map([[a,-1]]);const q=[a];while(q.length){const x=q.shift();if(x===b)break;for(const y of shuffle(nb4(N,x),r)){if(prev.has(y))continue;if(y!==b&&(reg[y]>=0||isStar.has(y)))continue;prev.set(y,x);q.push(y)}}
    if(!prev.has(b))return null;const p=[];for(let x=b;x!==-1;x=prev.get(x))p.push(x);return p};
  for(const s of shuffle(stars.slice(),r)){if(!unp.has(s))continue;unp.delete(s);
    const cands=[...unp].map(t=>[t,Math.abs(Math.floor(t/N)-Math.floor(s/N))+Math.abs(t%N-s%N)]).sort((a,b)=>a[1]-b[1]).slice(0,3);
    let done=false;for(const [t] of shuffle(cands,r)){const p=path(s,t);if(!p)continue;for(const x of p)reg[x]=k;unp.delete(t);k++;done=true;break}
    if(!done)return null}
  if(k!==N)return null;
  let left=reg.filter(x=>x<0).length;const size=Array(N).fill(0);reg.forEach(x=>{if(x>=0)size[x]++});let guard=0;
  while(left&&guard++<N*N*50){let tot=0;const w=size.map(s=>1/(s*s));for(const x of w)tot+=x;let t=r()*tot,kk=0;while(t>w[kk]){t-=w[kk];kk++}
    const cells=[];for(let i=0;i<N*N;i++)if(reg[i]===kk)for(const j of nb4(N,i))if(reg[j]<0)cells.push(j);
    if(!cells.length){size[kk]=1e9;if(size.every(s=>s>=1e9))break;continue}
    const pick=cells[Math.floor(r()*cells.length)];reg[pick]=kk;size[kk]++;left--}
  for(let pass=0;pass<N*N&&reg.includes(-1);pass++)for(let i=0;i<N*N;i++)if(reg[i]<0){const v=nb4(N,i).map(j=>reg[j]).filter(x=>x>=0);if(v.length)reg[i]=v[Math.floor(r()*v.length)]}
  return reg.includes(-1)?null:reg}
// compte les solutions (jusqu'à lim) ; abandonne au-delà d'un nombre fixe d'étapes (même résultat sur tous les téléphones)
function solve2K(N,reg,lim){const out=[];let nodes=0;out.aborted=false;const colc=new Int8Array(N),rc=new Int8Array(N),rows=[];
  const lastRow=new Int8Array(N).fill(-1),rowsOf=Array.from({length:N},()=>new Set());
  for(let i=0;i<N*N;i++){const k=reg[i],r=Math.floor(i/N);if(r>lastRow[k])lastRow[k]=r;rowsOf[k].add(r)}
  const rowsLeftFor=(k,from)=>{let n=0;for(const r of rowsOf[k])if(r>=from)n++;return n};
  const pairs=[];for(let a=0;a<N;a++)for(let b=a+2;b<N;b++)pairs.push([a,b]);
  (function go(i){if(out.length>=lim||out.aborted)return;if(++nodes>200000){out.aborted=true;return}if(i===N){out.push(rows.map(p=>p.slice()));return}
    for(const [a,b] of pairs){if(colc[a]>=2||colc[b]>=2)continue;const ka=reg[i*N+a],kb=reg[i*N+b];if(rc[ka]>=2||rc[kb]>=2||(ka===kb&&rc[ka]>=1))continue;
      if(i){const p=rows[i-1];if(Math.abs(p[0]-a)<2||Math.abs(p[1]-a)<2||Math.abs(p[0]-b)<2||Math.abs(p[1]-b)<2)continue}
      colc[a]++;colc[b]++;rc[ka]++;rc[kb]++;rows[i]=[a,b];
      const left=N-i-1;let ok=true;
      for(let c=0;c<N&&ok;c++)if(2-colc[c]>Math.ceil(left/2))ok=false;
      if(ok){let need=0;for(let k=0;k<N&&ok;k++){const n=2-rc[k];if(n<=0)continue;need+=n;if(lastRow[k]<=i){ok=false;break}if(n>2*rowsLeftFor(k,i+1))ok=false}
        if(ok&&need!==2*left)ok=false}
      if(ok)go(i+1);colc[a]--;colc[b]--;rc[ka]--;rc[kb]--;if(out.length>=lim||out.aborted)return}})(0);
  return out}
function unique2K(N,rows,reg,r){const star=new Set();rows.forEach((p,i)=>p.forEach(c=>star.add(i*N+c)));
  for(let it=0;it<30;it++){const s=solve2K(N,reg,2);if(s.aborted||!s.length)return false;if(s.length===1)return true;
    const alt=s.find(x=>x.some((p,i)=>p[0]!==rows[i][0]||p[1]!==rows[i][1]));const cand=[];alt.forEach((p,i)=>p.forEach(c=>{const cell=i*N+c;if(!star.has(cell))cand.push(cell)}));
    let done=false;for(const cell of shuffle(cand,r)){const k=reg[cell];if(!connected(N,reg,k,cell))continue;const opts=shuffle(nb4(N,cell).map(j=>reg[j]).filter(x=>x!==k),r);if(!opts.length)continue;reg[cell]=opts[0];done=true;break}
    if(!done)return false}return false}
function makeK2(seed,d){const N=SIZES2[d];const r=rng(seed);
  for(let a=0;a<300;a++){const rows=sol2K(N,r);if(!rows.length)continue;const reg=grow2K(N,rows,r);if(!reg)continue;if(!unique2K(N,rows,reg,r))continue;
    const stars=[];rows.forEach((p,i)=>p.forEach(c=>stars.push(i*N+c)));const col=shuffle([...Array(N).keys()],r);
    return{N,k:2,sol:null,stars,reg:reg.map(x=>col[x]),giv:shuffle(stars.slice(),r).slice(0,GIV2[d])}}
  return null}
function make(seed,d){return isK2(seed)?makeK2(seed-K2,d):seed>=V2?makeV2(seed-V2,d):makeV1(seed,d)}

/* ---------- helpers ---------- */
const CFG=window.MIAOU_CONFIG||{};
const ONLINE=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const fmt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const score=x=>x.t+30*x.m+60*(x.h||0);
const fs=x=>fmt(score(x));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,max)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=0?Math.min(v,max):0};
const detail=x=>`${fmt(x.t)}, ${x.m} erreur${x.m>1?'s':''}${x.h?`, ${x.h} indice${x.h>1?'s':''}`:''}`;
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const newSeed=()=>V2+Math.floor(Math.random()*2**31); // >= 2^31 : générateur v2
const newSeedK=k=>k===2?K2+Math.floor(Math.random()*2**31):newSeed(); // >= 2^33 : mode 2 chats
// nom du niveau (avec « 2 chats » pour ce mode) d'un duel ou d'une partie
const lvl=o=>NAMES_D[o.d]+(isK2(o.s??o.seed??0)?' · 2 chats':'');

// Noël : uniquement le 25 décembre 2026 (date du téléphone)
// jours de fête (date du téléphone) : bandeau sur l'accueil et à la fin des duels, chapeau sur le chaton
const SANTA='<svg class="hat" viewBox="0 0 40 24" aria-hidden="true"><path d="M6 20 Q14 2 30 4 Q36 6 34 14 L30 12 Q28 8 22 9 Q16 12 14 20 Z" fill="#e23b3b" stroke="#3a2420" stroke-width="1.2" stroke-linejoin="round"/><rect x="3" y="17" width="26" height="6" rx="3" fill="#fff" stroke="#3a2420" stroke-width="1.2"/><circle cx="34" cy="15" r="3.4" fill="#fff" stroke="#3a2420" stroke-width="1.2"/></svg>';
const PARTY='<svg class="hat party" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 4 L26 30 L4 30 Z" fill="#5b6fd6" stroke="#3a2420" stroke-width="1.2" stroke-linejoin="round"/><path d="M11.6 12 L18.4 12 M9 19 L21 19 M6.6 25.5 L23.4 25.5" stroke="#f6c945" stroke-width="2.6" stroke-linecap="round"/><circle cx="15" cy="4" r="3.4" fill="#f6c945" stroke="#3a2420" stroke-width="1.2"/><rect x="3" y="28.5" width="24" height="4" rx="2" fill="#f6c945" stroke="#3a2420" stroke-width="1.2"/></svg>';
const FESTS=[
  {y:2026,m:11,d:25,cls:'xmas',title:'Joyeux Noël !',sub:'Miaou Duel te souhaite de belles fêtes',hat:SANTA},
  {y:2027,m:0,d:1,cls:'ny',title:'Bonne année !',sub:'Miaou Duel te souhaite une belle année 2027',hat:PARTY},
];
const fest=()=>{const t=new Date();return FESTS.find(f=>t.getFullYear()===f.y&&t.getMonth()===f.m&&t.getDate()===f.d)||null};

/* ---------- state ---------- */
let S=null, diff=store.get('diff',1), mode=store.get('mode','cats'), tick=null, endId=null;
// profil (un prénom) + un salon privé par adversaire
let profile=store.get('profile',null);           // {name}
let rooms=store.get('rooms',null);                // [{room, player, invited?, at?}]
if(!Array.isArray(rooms)){const old=store.get('me',null);rooms=old&&old.room?[{room:old.room,player:old.player}]:[];store.set('rooms',rooms)}
if(!profile&&rooms.length){profile={name:store.get('name','')||''};store.set('profile',profile)}
let duels=new Map(), results=new Map(), names={}, roomPlayers=new Map(), loaded=false, lastHome='home', recent=new Map(), bonus={}, lastFail=0, oppGroups=new Map(), updateReady=false, pushLost=false, pushErr='';

function setDiff(d){diff=d;store.set('diff',d);for(const b of $('diffSeg').children)b.setAttribute('aria-pressed',b.dataset.d==d)}
setDiff(diff);
$('diffSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setDiff(+b.dataset.d)});

const SECTIONS=['join','home','game','end','confirm'];
const visible=id=>!$(id).classList.contains('hidden');
function show(id){for(const s of SECTIONS)$(s).classList.toggle('hidden',s!==id);window.scrollTo(0,0);if(id!=='game'&&updateReady)setTimeout(applyUpdate,300);
  if(id==='home'||id==='join')lastHome=id;if(id==='home')renderHome();if(id==='join')renderJoin()}
const goHome=()=>show(profile?'home':'join');
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('on'),4500);try{navigator.vibrate?.([80,60,80])}catch(e){}}

/* ---------- server ---------- */
function headers(){const h={'Content-Type':'application/json',apikey:CFG.supabaseKey};if(/^eyJ/.test(CFG.supabaseKey))h.Authorization='Bearer '+CFG.supabaseKey;return h}
async function rpc(fn,args){
  const r=await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`,{method:'POST',headers:headers(),body:JSON.stringify(args)});
  const txt=await r.text();let body=null;try{body=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){const err=new Error((body&&body.message)||txt||('HTTP '+r.status));err.status=r.status;throw err}
  return body}

/* ---------- game ---------- */
function start(seed,d,duelId,daily,room){
  // les grandes grilles prennent un peu de temps à fabriquer : on prévient d'abord
  if((isK2(seed)||SIZES[d]>=10)&&!start.ready){$('prep').hidden=false;setTimeout(()=>{start.ready=true;try{start(seed,d,duelId,daily,room)}finally{start.ready=false;$('prep').hidden=true}},50);return}
  const {N,sol,reg,giv,k,stars}=make(seed,d);
  const mark=Array(N*N).fill(0);for(const i of giv)mark[i]=2;
  S={v:2,seed,d,duelId:duelId||null,room:room||(duelId&&duels.get(duelId)?.room)||null,daily:daily||null,N,k:k||1,stars:stars||null,sol,reg,giv,mark,m:0,h:0,t:0,undo:[],done:false,hinted:[]};
  save();openGame();
}
function games(){return store.get('games2',{})}
function gameKey(){return S.duelId||(S.daily?'daily':'solo')}
function save(){if(!S)return;const g=games();const k=gameKey();if(S.done)delete g[k];else g[k]=S;store.set('games2',g)}
function openGame(){show('game');$('gTitle').textContent=(S.duelId?'Duel · ':S.daily?'Grille du jour · ':'')+lvl(S);renderVs();render();run()}
function renderVs(){const v=$('vs');const x=S&&S.duelId&&info(S.duelId);
  if(x&&x.opp){v.classList.remove('hidden');v.innerHTML=`<b>${esc(nm(x.oid))}</b> a fait ${esc(detail(x.opp))} → score à battre <b>${fs(x.opp)}</b>`}
  else if(S&&S.duelId){v.classList.remove('hidden');v.textContent='Ton adversaire recevra ce défi dès que tu auras fini.'}
  else v.classList.add('hidden')}
function run(){clearInterval(tick);tick=setInterval(()=>{if(!S||S.done||document.hidden||!visible('game'))return;S.t++;$('sTime').textContent=fmt(S.t);if(S.t%5===0)save()},1000)}

let justPlaced=-1,busy_=false;
const catsOn=()=>S.mark.map((v,i)=>v===2?i:-1).filter(i=>i>=0);
function render(){const N=S.N,cats=catsOn();
  let h='';
  for(let i=0;i<N*N;i++){const r=Math.floor(i/N),c=i%N,k=S.reg[i];
    const st=[`background:${ZONES[k]}`];
        const v=S.mark[i],cls=['q'];if(S.giv.includes(i))cls.push('lock');if(S.hinted.includes(i))cls.push('hint');if(i===justPlaced)cls.push('newcat');
    const inner=v===2?kitten(S.reg[i]):v===1?'<svg class="xm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5"/></svg>':'';
    h+=`<button class="${cls.join(' ')}" data-i="${i}" style="${st.join(';')}" aria-label="Ligne ${r+1} colonne ${c+1}${v===2?' : chat':v===1?' : barrée':''}">${inner}</button>`}
  const b=$('board');b.style.gridTemplateColumns=`repeat(${N},minmax(0,1fr))`;b.innerHTML=h;justPlaced=-1;
  $('sTime').textContent=fmt(S.t);
  $('sErr').textContent=S.m;
  $('sCats').textContent=`${cats.length}/${N*(S.k||1)}`;
}
function snap(){S.undo.push(S.mark.slice());if(S.undo.length>300)S.undo.shift()}
function tryCat(i){const N=S.N,r=Math.floor(i/N),c=i%N;
  if(busy_)return;
  if(S.stars?S.stars.includes(i):S.sol[r]===c){snap();S.mark[i]=2;justPlaced=i;render();save();check();return}
  // mauvaise case : la grille recommence depuis le début (le chrono continue, +30 s au score)
  S.m++;busy_=true;try{navigator.vibrate?.(200)}catch(e){}
  S.mark[i]=1;render();const el=$('board').querySelector(`[data-i="${i}"]`);if(el)el.classList.add('bad');$('board').classList.add('shake');
  toast('Pas de chat ici ! La grille recommence (+30 s).');
  setTimeout(()=>{S.mark=S.mark.map((v,k)=>S.giv.includes(k)||S.hinted.includes(k)?2:0);S.undo=[];busy_=false;$('board').classList.remove('shake');render();save()},800);
  save()}
function check(){if(catsOn().length===S.N*(S.k||1)){S.done=true;save();clearInterval(tick);setTimeout(finish,350)}}

// un toucher : vide ↔ ✕ ; deux touchers rapides : chat ; un chat posé est définitif (il est forcément juste)
// glisser depuis une case vide pose des ✕ ; glisser depuis un ✕ les efface
let drag=null,lastTap={i:-1,at:0,prev:0};
const DOUBLE_MS=350;
const cellAt=(x,y)=>{const el=document.elementFromPoint(x,y);const b=el&&el.closest&&el.closest('.q');return b&&$('board').contains(b)?+b.dataset.i:-1};
$('board').addEventListener('pointerdown',e=>{if(!S||S.done||busy_)return;const i=cellAt(e.clientX,e.clientY);if(i<0||S.giv.includes(i))return;e.preventDefault();
  if(S.mark[i]===2){drag=null;return}
  const now=Date.now();
  // double toucher (sur une case vide ou sur une croix) : chat
  if(lastTap.i===i&&now-lastTap.at<DOUBLE_MS&&lastTap.prev!==2){ // on annule le premier toucher et on tente un chat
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
$('back').onclick=()=>{save();goHome()};

/* ---------- duels ---------- */
// chaque adversaire = un salon privé à deux ; on peut en avoir plusieurs
const STALE=7*24*3600*1000; // un duel pas terminé disparaît au bout de 7 jours
const isMe=id=>rooms.some(r=>r.player===id);
const roomPlayer=room=>rooms.find(r=>r.room===room)?.player;
const nm=id=>isMe(id)?'Toi':(names[id]||'Ton adversaire');
function per(){const p={};for(const [,r] of results){if(!r||typeof r.duel!=='string'||typeof r.u!=='string')continue;(p[r.duel]??={})[r.u]={t:num(r.t,86400),m:num(r.m,999),h:num(r.h,99),at:+r.at||0}}return p}
function all(){const p=per();const out=[];
  for(const [id,x] of duels){if(!x||!(x.d>=0&&x.d<NAMES_D.length)||typeof x.s!=='number')continue;
    if(x.at&&Date.now()-x.at>STALE&&!(Object.keys(p[id]||{}).length>=2))continue; // pas terminé au bout de 7 jours : supprimé
    const rs=p[id]||{};const meId=Object.keys(rs).find(isMe);
    const oid=Object.keys(rs).find(u=>!isMe(u))||(!isMe(x.by)&&typeof x.by==='string'?x.by:null)||opponentOf(x.room)?.id||null;
    out.push({id,room:x.room,s:x.s,d:x.d,by:x.by,at:+x.at||0,mine:meId?rs[meId]:null,opp:oid?rs[oid]||null:null,oid})}
  return out.sort((a,b)=>b.at-a.at)}
const info=id=>all().find(x=>x.id===id);
const verdict=x=>{const a=score(x.mine),b=score(x.opp);return a<b?'w':a>b?'l':'e'};
const when=t=>{if(!t)return'';const d=new Date(t);return d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
const opponentOf=room=>(roomPlayers.get(room)||[]).find(p=>!isMe(p.id));

function renderHome(){xmasHome('hXmas');
  const sg=games().solo;$('resumeCard').hidden=!sg;if(sg)$('resumeTxt').textContent=`${lvl(sg)} · ${fmt(sg.t)} · ${sg.m} erreur${sg.m>1?'s':''}`;
  $('hello').textContent=profile?.name?`Coucou ${profile.name} !`:'Puzzle de chats, en duel à distance';
  $('meName').textContent=profile?.name||'';$('appVersion').textContent=VERSION;
  renderPush();
  const L=all(),seen=store.get('seen',{}),g=games();
  // adversaires
  // un même adversaire peut avoir plusieurs salons (plusieurs liens ouverts) : on les regroupe par prénom
  const per0=rooms.map(r=>{const o=opponentOf(r.room);const D=L.filter(x=>x.room===r.room&&x.mine&&x.opp);
    return{r,o,w:D.filter(x=>verdict(x)==='w').length+(bonus[r.player]||0),l:D.filter(x=>verdict(x)==='l').length+(o?bonus[o.id]||0:0),last:Math.max(r.at||0,...L.filter(x=>x.room===r.room).map(x=>x.at))}});
  const grp=new Map();const opps=[];
  for(const e of per0){if(!e.o){opps.push(e);continue}const k=normName(e.o.name)||e.o.id;
    if(!grp.has(k)){const g={...e,key:k,list:[e]};grp.set(k,g);opps.push(g)}else{const g=grp.get(k);g.list.push(e);g.w+=e.w;g.l+=e.l;if(e.last>g.last){g.r=e.r;g.o=e.o;g.last=e.last}}}
  oppGroups=grp;
  opps.sort((a,b)=>(!!b.o-!!a.o)||b.last-a.last);
  $('opps').innerHTML=opps.length?opps.map(({r,o,w,l})=>o
    ?`<div class="it opp"><span class="tap" data-detail="${esc(normName(o.name)||o.id)}" role="button" tabindex="0"><b>${esc(o.name||'Ton adversaire')}</b><small>Toi ${w} – ${l} ${esc(o.name||'')} · détail ›</small></span><button class="pri sm" data-duel="${esc(r.room)}">Défier</button></div>`
    :`<div class="it opp e"><span><b>${esc(r.invited||'Invitation envoyée')}</b><small>${r.invited?"n'a pas encore ouvert ton lien":"personne ne l'a encore ouverte"}</small></span><span class="row nowrap"><button class="ghost sm" data-resend="${esc(r.room)}">Renvoyer</button><button class="ghost sm" data-cancel="${esc(r.room)}" aria-label="Annuler l'invitation">✕</button></span></div>`).join('')
    :'<p class="mute">Invite quelqu\'un ci-dessous pour commencer ton premier duel.</p>';
  const todo=L.filter(x=>!x.mine&&(x.opp||isMe(x.by))),wait=L.filter(x=>x.mine&&!x.opp),done=L.filter(x=>x.mine&&x.opp);
  $('todoCard').hidden=!todo.length;
  $('todo').innerHTML=todo.map(x=>{const cur=g[x.id];
    const t=x.opp?`Défi de ${esc(nm(x.oid))}${seen['c:'+x.id]?'':'<span class="new">nouveau</span>'}`:`Ton défi contre ${esc(nm(x.oid))}, pas fini`;
    const sub=x.opp?`${lvl(x)} · score à battre ${fs(x.opp)}`:`${lvl(x)} · ${cur?fmt(cur.t)+' de jeu':'à commencer'}`;
    return `<button class="it" data-play="${esc(x.id)}"><span><b>${t}</b><small>${sub}</small></span><em>${cur?'Reprendre':'Jouer'}</em></button>`}).join('');
  $('wait').innerHTML=wait.map(x=>`<button class="it e" data-see="${esc(x.id)}"><span><b>${esc(nm(x.oid))} doit jouer</b><small>${lvl(x)} · ton score ${fs(x.mine)} · ${when(x.at)}</small></span><em>Attente</em></button>`).join('')||'<p class="mute">Aucune partie en attente. Quand tu as joué un défi, il reste ici jusqu\'à ce que ton adversaire le joue.</p>';
  // meilleurs scores par niveau, séparés par mode (1 chat / 2 chats), seulement sur les duels terminés par les deux
  const bestTable=list=>{const B=new Map([['me',{name:'Toi',b:[null,null,null,null],n:0}]]);
    const add=(k,name,d,r)=>{if(!B.has(k))B.set(k,{name,b:[null,null,null,null],n:0});const e=B.get(k);e.n++;if(!e.b[d]||score(r)<score(e.b[d]))e.b[d]=r};
    for(const x of list){if(!x.mine||!x.opp)continue;add('me','Toi',x.d,x.mine);if(x.oid)add('o:'+(normName(nm(x.oid))||x.oid),nm(x.oid),x.d,x.opp)}
    const rowsB=[...B.values()].filter(e=>e.n);if(!rowsB.length)return '';
    const top=[0,1,2,3].map(d=>Math.min(...rowsB.map(e=>e.b[d]?score(e.b[d]):Infinity)));
    return rowsB.sort((a,b)=>(b.name==='Toi')-(a.name==='Toi')||a.name.localeCompare(b.name)).map(e=>`<tr${e.name==='Toi'?' class="me"':''}><td>${esc(e.name)}</td>${[0,1,2,3].map(d=>`<td${e.b[d]&&score(e.b[d])===top[d]?' class="win"':''}>${e.b[d]?fs(e.b[d]):'—'}</td>`).join('')}</tr>`).join('')};
  const b1=bestTable(L.filter(x=>!isK2(x.s))),b2=bestTable(L.filter(x=>isK2(x.s)));
  $('bestCard').hidden=!b1&&!b2;$('best').innerHTML=b1;$('best1Box').hidden=!b1;$('best2').innerHTML=b2;$('best2Box').hidden=!b2;
  $('doneCard').hidden=!done.length;
  $('done').innerHTML=done.slice(0,5).map(x=>{const v=verdict(x);const nw=seen['r:'+x.id]?'':'<span class="new">nouveau</span>';
    return `<button class="it ${v}" data-see="${esc(x.id)}"><span><b>${v==='w'?'Gagné':v==='l'?'Perdu':'Égalité'} contre ${esc(nm(x.oid))}${nw}</b><small>${lvl(x)} · ${fs(x.mine)} contre ${fs(x.opp)}</small></span><em>${v==='w'?'V':v==='l'?'D':'N'}</em></button>`}).join('');
}
for(const id of['todo','wait','done'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play)play(b.dataset.play);else if(b.dataset.see)showResult(b.dataset.see)});
$('opps').addEventListener('click',e=>{const t=e.target.closest('[data-detail]');if(t)return scoreDetail(t.dataset.detail);const b=e.target.closest('button');if(!b)return;
  if(b.dataset.duel)newDuel(b.dataset.duel,diff,duelK);
  else if(b.dataset.resend){const r=rooms.find(x=>x.room===b.dataset.resend);if(r)share(r.room,r.invited,null)}
  else if(b.dataset.cancel){rooms=rooms.filter(x=>x.room!==b.dataset.cancel);saveRooms();renderHome()}});

function play(id){const x=info(id);if(!x)return;if(x.mine)return showResult(id);
  markSeen('c:'+id);const g=games()[id];if(g){S=g;openGame()}else start(x.s,x.d,id,null,x.room)}

let creating=false;
// d : niveau voulu (par défaut celui choisi sur l'accueil ; une revanche garde le niveau de la partie)
async function newDuel(room,d=diff,k=1){const player=roomPlayer(room);if(!player||creating)return;creating=true;
  const seed=newSeedK(k);
  try{const id=await rpc('mdk_new_duel',{p_room:room,p_player:player,p_seed:seed,p_d:d});
    duels.set(id,{room,s:seed,d,by:player,at:Date.now()});recent.set(id,duels.get(id));start(seed,d,id,null,room)}
  catch(e){toast(e.status?"Le duel a été refusé : "+e.message:"Pas de connexion. Réessaie quand tu as du réseau.")}
  finally{creating=false}}

function notifyOthers(room,player,duel){if(!ONLINE)return;
  fetch(`${CFG.supabaseUrl}/functions/v1/notify`,{method:'POST',headers:headers(),body:JSON.stringify({room,player,duel})}).catch(()=>{})}
async function sendResult(r){const room=r.room||duels.get(r.duel)?.room;const u=r.u||roomPlayer(room);if(!room||!u)return false;r.room=room;r.u=u;
  try{await rpc('mdk_result',{p_room:room,p_player:u,p_duel:r.duel,p_t:r.t,p_m:r.m,p_h:r.h});notifyOthers(room,u,r.duel);return true}
  catch(e){return !!e.status&&e.status<500&&/introuvable/.test(e.message)}} // seul un duel supprimé fait abandonner le résultat
let sending=0;
const pendingDel=r=>store.set('pending',store.get('pending',[]).filter(x=>!(x.duel===r.duel&&x.at===r.at)));
async function flush(){if(!rooms.length||sending)return;const p=store.get('pending',[]);if(!p.length)return;sending++;let sent=0;
  try{for(const r of p)if(await sendResult(r)){pendingDel(r);sent++}}finally{sending--}
  if(sent)refresh();applyUpdate()}

async function finish(){
  const mine={t:S.t,m:S.m,h:S.h};
  if(!S.duelId){endId=null;$('eXmas').hidden=true;$('eTitle').textContent='Grille terminée !';$('eBars').innerHTML=bars([['Toi',mine]]);
    $('eTxt').textContent=`Ton score : ${fs(mine)} (${detail(mine)}).`;
    if(S.daily){const b=store.get('dailyBest',{});if(!b[S.daily]||score(mine)<score(b[S.daily]))b[S.daily]=mine;store.set('dailyBest',b)}
    lastSoloD=S.d;lastSoloK=S.k||1;$('again').textContent='Nouvelle partie';show('end');return}
  const room=S.room||duels.get(S.duelId)?.room||null,u=roomPlayer(room)||null;
  const r={duel:S.duelId,room,u,t:mine.t,m:mine.m,h:mine.h,at:Date.now()};
  // le résultat est d'abord gardé sur le téléphone : il ne peut plus se perdre (rechargement, réseau coupé…)
  store.set('pending',[...store.get('pending',[]),r]);sending++;
  try{if(u)results.set(S.duelId+'_'+u,r);markSeen('r:'+S.duelId);
    showResult(S.duelId);resultPopups();
    if(await sendResult(r)){pendingDel(r);refresh()}
    else toast("Résultat gardé sur ce téléphone, il partira dès que le réseau revient.")}
  finally{sending--;applyUpdate()}
}
function bars(rows){const mx=Math.max(1,...rows.map(r=>score(r[1])));
  return rows.map(([n,x],i)=>`<div class="bar${i?' o':''}"><span>${esc(n)}</span><div><i style="width:${Math.max(6,score(x)/mx*100)}%"></i></div><b>${fs(x)}</b></div>`).join('')}
/* ---------- détail du score contre un adversaire ---------- */
function scoreDetail(key){const g=oppGroups.get(key);if(!g)return;const roomsSet=new Set(g.list.map(e=>e.r.room));const o=g.o;
  const D=all().filter(x=>roomsSet.has(x.room)&&x.mine&&x.opp).sort((a,b)=>b.at-a.at);
  const bm=g.list.reduce((a,e)=>a+(bonus[e.r.player]||0),0),bo=g.list.reduce((a,e)=>a+(bonus[e.o.id]||0),0);
  const rows=D.map(x=>{const v=verdict(x);return `<tr class="${v}"><td>${when(x.at)}<small>${lvl(x)}</small></td><td>${fs(x.mine)}</td><td>${fs(x.opp)}</td><td><b>${v==='w'?'Toi':v==='l'?esc(o.name):'Égalité'}</b></td></tr>`}).join('');
  $('sdTitle').textContent=`Toi ${g.w} – ${g.l} ${o.name}`;
  $('sdBody').innerHTML=(D.length?`<table class="sd"><thead><tr><th>Duel</th><th>Toi</th><th>${esc(o.name)}</th><th>Gagne</th></tr></thead><tbody>${rows}</tbody></table>`:'<p class="mute">Aucun duel terminé pour l\'instant.</p>')
    +((bm||bo)?`<p class="mute small">Points de compensation : toi +${bm}, ${esc(o.name)} +${bo}.</p>`:'')
    +`<p class="mute small">${D.length} duel${D.length>1?'s':''} terminé${D.length>1?'s':''} · ${g.list.length} salon${g.list.length>1?'s':''} avec ${esc(o.name)}${lastFail?` · ${lastFail} salon${lastFail>1?'s':''} n'a pas répondu à la dernière actualisation`:''} · version ${VERSION}</p>`;
  $('scoreModal').hidden=false}
const closeScore=()=>{$('scoreModal').hidden=true};
$('sdClose').onclick=closeScore;$('sdX').onclick=closeScore;
$('scoreModal').addEventListener('click',e=>{if(e.target===$('scoreModal'))closeScore()}); // toucher en dehors ferme
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('scoreModal').hidden)closeScore()});

/* ---------- fenêtre de fin de duel : victoire / défaite ---------- */
// s'ouvre quand les deux ont joué (tout de suite si l'adversaire avait déjà joué, sinon dès que son résultat arrive)
let popQueue=[],popOpen=null;
function resultPopups(){if(!loaded&&!S?.duelId)return;
  const shown=store.get('popShown',null);const done=all().filter(x=>x.mine&&x.opp);
  if(!shown){const m={};for(const x of done)m[x.id]=1;store.set('popShown',m);return} // première fois : pas de pop-up pour l'historique
  for(const x of done)if(!shown[x.id]&&!popQueue.includes(x.id)&&popOpen!==x.id)popQueue.push(x.id);
  if(!popOpen&&!visible('game'))nextPopup()}
function nextPopup(){const id=popQueue.shift();if(!id){popOpen=null;return}
  const x=info(id);if(!x||!x.mine||!x.opp)return nextPopup();
  popOpen=id;const shown=store.get('popShown',{});shown[id]=1;store.set('popShown',shown);markSeen('r:'+id);
  const v=verdict(x),me={n:'Toi',x:x.mine},op={n:nm(x.oid),x:x.opp};
  $('mTitle').textContent=v==='w'?'Victoire !':v==='l'?'Défaite':'Égalité !';
  $('resultModal').className=v==='w'?'win':v==='l'?'lose':'tie';
  $('mSub').textContent=`${v==='w'?'Tu bats':v==='l'?'Tu perds contre':'Ex æquo avec'} ${op.n} · ${lvl(x)}`;
  $('mCat').innerHTML=kitten(v==='w'?1:v==='l'?6:4).replace('<svg','<svg width="96" height="96"');
  const row=(p,best)=>`<div class="mrow${best?' best':''}"><span><b>${esc(p.n)}</b><small>${esc(detail(p.x))}</small></span><strong>${fs(p.x)}</strong></div>`;
  const sa=score(x.mine),sb=score(x.opp);
  $('mRows').innerHTML=row(me,sa<=sb)+row(op,sb<=sa);
  $('mAgain').dataset.room=x.room||'';$('mAgain').dataset.d=x.d;$('mAgain').dataset.k=isK2(x.s)?2:1;
  const fm=xmas('mXmas');if(fm)$('mCat').insertAdjacentHTML('beforeend',fm.hat);
  $('resultModal').hidden=false;try{navigator.vibrate?.(v==='w'?[60,40,60,40,120]:80)}catch(e){}}
$('mClose').onclick=()=>{$('resultModal').hidden=true;popOpen=null;nextPopup()};
$('mAgain').onclick=()=>{const room=$('mAgain').dataset.room;$('resultModal').hidden=true;popOpen=null;popQueue=[];if(room&&roomPlayer(room))newDuel(room,+$('mAgain').dataset.d||0,+$('mAgain').dataset.k||1)};

// message de Noël : uniquement pour les duels terminés le 25 décembre 2026 (date du téléphone)
function xmas(el){const f=fest(),e=$(el);e.hidden=!f;if(f){e.className='xmas'+(f.cls==='ny'?' ny':'');e.innerHTML=`<b>${f.title}</b><span>${f.sub}</span>`}return f}
// bandeau de Noël sur l'accueil + bonnet sur le chaton du titre
function xmasHome(el){const f=xmas(el);for(const h of document.querySelectorAll('.heroCat')){h.querySelector('.hat')?.remove();if(f)h.insertAdjacentHTML('beforeend',f.hat)}}
function showResult(id){const x=info(id);if(!x||!x.mine)return;endId=id;markSeen('r:'+id);xmas('eXmas');
  if(x.opp){const v=verdict(x);$('eTitle').textContent=v==='w'?'Victoire !':v==='l'?`${nm(x.oid)} gagne`:'Égalité parfaite';
    $('eBars').innerHTML=bars([['Toi',x.mine],[nm(x.oid),x.opp]]);
    $('eTxt').textContent=`Toi : ${detail(x.mine)}. ${nm(x.oid)} : ${detail(x.opp)}.`}
  else{$('eTitle').textContent='Grille terminée !';$('eBars').innerHTML=bars([['Toi',x.mine]]);
    $('eTxt').textContent=`Ton score : ${fs(x.mine)} (${detail(x.mine)}). ${nm(x.oid)} reçoit le défi, et tu verras son résultat ici dès que ce sera joué.`}
  $('again').textContent=x.opp?'Revanche':'Nouveau défi';show('end')}
let lastSoloD=null,lastSoloK=1;
$('again').onclick=()=>{const x=endId&&info(endId),room=x?.room;if(room&&roomPlayer(room))newDuel(room,x.d,isK2(x.s)?2:1);else start(newSeedK(lastSoloK),lastSoloD??soloDiff,null)};
$('home2').onclick=goHome;
// niveau de la partie solo, séparé de celui des duels
let soloDiff=store.get('soloDiff',1);
function setSoloDiff(d){soloDiff=d;store.set('soloDiff',d);for(const seg of document.querySelectorAll('.soloSeg'))for(const b of seg.children)b.setAttribute('aria-pressed',b.dataset.d==d)}
setSoloDiff(soloDiff);
for(const seg of document.querySelectorAll('.soloSeg'))seg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setSoloDiff(+b.dataset.d)});
$('newSolo').onclick=$('jSolo').onclick=()=>start(newSeedK(soloK),soloDiff,null);
// mode 1 chat / 2 chats (duel et solo séparés) ; les tailles affichées suivent le mode
let duelK=store.get('duelK',1),soloK=store.get('soloK',1);
function sizesFor(seg,k){const S_=k===2?SIZES2:SIZES;[...seg.children].forEach((b,i)=>{const sm=b.querySelector('small');if(sm)sm.textContent=`${S_[i]}×${S_[i]}`})}
function setK(which,k){if(which==='duel'){duelK=k;store.set('duelK',k);sizesFor($('diffSeg'),k)}else{soloK=k;store.set('soloK',k);for(const seg of document.querySelectorAll('.soloSeg'))sizesFor(seg,k)}
  for(const seg of document.querySelectorAll(`.kSeg[data-for="${which}"]`))for(const b of seg.children)b.setAttribute('aria-pressed',+b.dataset.k===k)}
setK('duel',duelK);setK('solo',soloK);
for(const seg of document.querySelectorAll('.kSeg'))seg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setK(seg.dataset.for,+b.dataset.k)});
$('resume').onclick=()=>{const g=games().solo;if(g){S=g;openGame()}};
function today(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}

/* ---------- in-app alerts ---------- */
function markSeen(k){const s=store.get('seen',{});if(!s[k]){s[k]=Date.now();store.set('seen',s)}}
function events(){const out=[];for(const x of all()){
  if(!x.mine&&x.opp)out.push(['c:'+x.id,`${nm(x.oid)} t'a lancé un défi (${lvl(x)}) !`]);
  if(x.mine&&x.opp&&isMe(x.by))out.push(['r:'+x.id,`${nm(x.oid)} a joué ton défi : ${verdict(x)==='w'?'tu gagnes !':verdict(x)==='l'?nm(x.oid)+' gagne.':'égalité !'}`])}
  return out}
function alerts(){const notified=store.get('notified',{});const ev=events().filter(([k])=>!notified[k]);
  if(ev.length){toast(ev.length===1?ev[0][1]:`${ev.length} nouveautés dans tes duels !`);for(const [k] of ev)notified[k]=1;store.set('notified',notified)}
  const n=all().filter(x=>!x.mine&&x.opp).length;document.title=(n?`(${n}) `:'')+'Miaou Duel';
  try{n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.()}catch(e){}}

/* ---------- sync ---------- */
function setNet(t){$('net').textContent=t;$('netCard').hidden=!t}
let busy=false;
async function refresh(){if(!rooms.length||busy||!ONLINE)return;busy=true;
  try{const res=await Promise.all(rooms.map(r=>rpc('mdk_state',{p_room:r.room,p_player:r.player}).then(st=>({r,st}),e=>({r,e}))));
    const gone=res.filter(x=>x.e&&x.e.status&&/inconnu|invalide/.test(x.e.message)).map(x=>x.r.room);
    if(gone.length){rooms=rooms.filter(r=>!gone.includes(r.room));saveRooms()}
    const ok=res.filter(x=>x.st);
    if(!ok.length&&res.some(x=>x.e&&!gone.includes(x.r.room)))throw new Error('net');
    const nN={},nP=new Map(),nD=new Map(),nR=new Map(),nB={};
    for(const {r,st} of ok){const ps=[];
      for(const p of st.players||[])if(p&&typeof p.id==='string'){const n=String(p.name||'').slice(0,16);nN[p.id]=n;ps.push({id:p.id,name:n})}
      nP.set(r.room,ps);
      for(const x of st.bonus||[])if(x&&typeof x.player==='string')nB[x.player]=(nB[x.player]||0)+(+x.points||0);
      for(const d of st.duels||[])if(d&&typeof d.id==='string')nD.set(d.id,{room:r.room,s:+d.seed,d:+d.d,by:d.by,at:+d.at});
      for(const x of st.results||[])if(x&&typeof x.duel==='string')nR.set(x.duel+'_'+x.player,{duel:x.duel,u:x.player,t:x.t,m:x.m,h:x.h,at:+x.at})}
    for(const r of store.get('pending',[])){if(!r)continue;const u=r.u||rooms.find(x=>x.room===(r.room||nD.get(r.duel)?.room))?.player;if(u&&!nR.has(r.duel+'_'+u))nR.set(r.duel+'_'+u,{...r,u})}
    // les salons d'un autre téléphone gardés ici quand le réseau manque
    lastFail=res.filter(x=>x.e&&!gone.includes(x.r.room)).length;
    for(const {r,e} of res)if(e&&!gone.includes(r.room)){const ps=roomPlayers.get(r.room)||[];nP.set(r.room,ps);for(const p of ps){if(!(p.id in nN))nN[p.id]=names[p.id]||p.name;if(bonus[p.id]&&!(p.id in nB))nB[p.id]=bonus[p.id]}
      for(const [id,d] of duels)if(d.room===r.room)nD.set(id,d);
      for(const [k,x] of results)if(x&&nD.get(x.duel)?.room===r.room&&!nR.has(k))nR.set(k,x)}
    for(const [id,d] of recent){if(nD.has(id)||Date.now()-d.at>10*60*1000)recent.delete(id);else nD.set(id,d)}
    names=nN;roomPlayers=nP;duels=nD;results=nR;bonus=nB;loaded=true;
    if(profile&&!profile.name){const n=names[rooms[0]?.player];if(n){profile.name=n;store.set('profile',profile)}}
    setNet(res.some(x=>x.e&&!gone.includes(x.r.room))?"Une partie de tes duels n'a pas pu être mise à jour.":'');
    if(visible('home'))renderHome();
    if(visible('end')&&endId)showResult(endId);
    if(visible('game'))renderVs();
    alerts();resultPopups();
  }catch(e){setNet(loaded?"Pas de réseau : les duels affichés peuvent dater un peu.":"Le tableau des duels ne répond pas. Vérifie ta connexion.")}
  finally{busy=false}}
setInterval(()=>{if(!document.hidden&&!visible('game'))refresh()},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();flush();ensurePush()}});
addEventListener('online',flush);

/* ---------- profil, invitations ---------- */
const ALPH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function roomCode(){const a=crypto.getRandomValues(new Uint8Array(12));let s='CHAT';for(let i=0;i<12;i++){if(i%4===0)s+='-';s+=ALPH[a[i]%ALPH.length]}return s}
const normRoom=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40);
const normName=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const netErr=e=>e&&e.status?(/complet/.test(e.message)?"Ce duel est déjà complet : ce lien était pour quelqu'un d'autre.":e.message):"Pas de connexion. Réessaie quand tu as du réseau.";
function saveRooms(){store.set('rooms',rooms)}
let invite=null; // {room, players:[{id,name}]}
function jErr(t){const e=$('jErr');e.textContent=t||'';e.classList.toggle('hidden',!t)}
function renderJoin(){xmasHome('jXmas');
  $('installCard').hidden=!(isIOS&&!standalone);
  $('installNote').textContent=invite?"Ton invitation est gardée : dans le jeu installé, tu arriveras directement dans le duel.":"C'est dans le jeu installé que les notifications marchent.";
  if(!$('jName').value)$('jName').value=store.get('name','');
  const hosts=invite?invite.players.map(p=>p.name).filter(Boolean):[];
  $('jTitle').textContent=invite&&hosts.length?`${hosts[0]} t'invite à jouer !`:'Bienvenue !';
  $('jText').textContent=invite?"Écris ton prénom et c'est parti. Tu pourras ensuite inviter qui tu veux.":"Écris ton prénom pour jouer, puis invite qui tu veux à un duel.";
  $('jGo').disabled=!ONLINE&&!!invite;
  if(!ONLINE)jErr("Le mode duel n'est pas encore configuré sur ce site. La partie solo marche déjà.")}
async function loadInvite(room){room=normRoom(room);if(room.length<10)return null;
  try{const list=await rpc('mdk_room',{p_room:room});
    if(!list||!list.length){jErr("Ce lien d'invitation ne correspond à aucun duel. Demande un nouveau lien.");return null}
    invite={room,players:list.filter(p=>p&&typeof p.id==='string').map(p=>({id:p.id,name:String(p.name||'').slice(0,16)}))};return invite}
  catch(e){jErr(netErr(e));return null}
  finally{renderJoin()}}
// entrer dans le duel d'une invitation (ou y revenir avec le même prénom)
async function joinRoom(inv,name){
  if(rooms.some(r=>r.room===inv.room))return true;
  const same=inv.players.find(p=>normName(p.name)===normName(name));
  const id=same?same.id:await rpc('mdk_join',{p_room:inv.room,p_name:name,p_player:null});
  rooms.push({room:inv.room,player:id,at:Date.now()});saveRooms();subscribeRoom(inv.room);return true}
function setProfile(n){profile={name:n.trim().slice(0,16)};store.set('profile',profile);store.set('name',profile.name)}
$('jGo').onclick=async()=>{const n=$('jName').value.trim();if(!n){jErr("Écris d'abord ton prénom.");$('jName').focus();return}
  jErr('');$('jGo').disabled=true;
  try{if(invite)await joinRoom(invite,n);setProfile(n);const host=invite?.players[0]?.name;invite=null;
    history.replaceState(null,'',location.pathname);show('home');refresh();flush();if(host)toast(`Tu es en duel avec ${host} !`)}
  catch(e){jErr(netErr(e))}
  finally{$('jGo').disabled=false}};
$('jName').addEventListener('keydown',e=>{if(e.key==='Enter')$('jGo').click()});

const inviteUrl=(room,friend)=>location.origin+location.pathname+'?salon='+encodeURIComponent(room)+(friend?'&ami='+encodeURIComponent(friend.slice(0,16)):'');
async function share(room,friend,okEl){const url=inviteUrl(room,friend);
  const txt=`${friend?friend+', viens':'Viens'} jouer à Miaou Duel avec moi !

Pour l'installer comme une appli sur ton iPhone :
1. Ouvre le lien ci-dessous dans Safari.
2. Touche le bouton Partager (le carré avec une flèche vers le haut), puis « Sur l'écran d'accueil », puis « Ajouter ».
3. Ouvre Miaou Duel depuis sa nouvelle icône et écris ton prénom : tu arrives direct dans notre duel.

Pense à toucher « Activer les notifications » pour savoir quand je te défie.`;
  try{if(navigator.share){await navigator.share({text:txt,url});return}await navigator.clipboard.writeText(txt+'\n'+url);toast('Lien copié ! Colle-le dans Messages.')}
  catch(e){if(e&&e.name==='AbortError')return;if(okEl)$(okEl).textContent='Lien : '+url}}
$('invite2').onclick=async()=>{if(!profile||!ONLINE)return;const b=$('invite2');b.disabled=true;$('invite2Ok').textContent='';
  try{const room=roomCode();const id=await rpc('mdk_join',{p_room:room,p_name:profile.name||'Moi',p_player:null});
    rooms.push({room,player:id,at:Date.now()});saveRooms();subscribeRoom(room);renderHome();
    await share(room,'','invite2Ok');refresh()}
  catch(e){$('invite2Ok').textContent=netErr(e)}
  finally{b.disabled=false}};
$('leave').onclick=()=>show('confirm');
$('cNo').onclick=()=>show('home');
$('cYes').onclick=()=>{store.set('profile',null);store.set('rooms',[]);store.set('me',null);profile=null;rooms=[];duels=new Map();results=new Map();names={};roomPlayers=new Map();show('join')};

/* ---------- push notifications ---------- */
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function b64u(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
function renderPush(){const box=$('pushBox'),t=$('pushTxt'),b=$('pushBtn'),st=$('pushState');let msg='',show_=false,btn=false;
  if(!CFG.vapidPublicKey){msg='';}
  else if(isIOS&&!standalone){msg="Pour être prévenu·e quand on te défie, installe le jeu : touche Partager en bas de Safari, puis « Sur l'écran d'accueil », puis ouvre Miaou Duel depuis l'icône. Tu retrouveras directement tes duels.";show_=true}
  else if(!canPush)msg="Ce navigateur ne sait pas recevoir de notifications. Le jeu te préviendra à l'ouverture.";
  else if(Notification.permission==='denied'){msg="Les notifications sont bloquées. Réactive-les dans Réglages → Notifications → Miaou Duel.";show_=true}
  else if(Notification.permission==='granted'&&pushLost){msg="Les notifications se sont désactivées sur ce téléphone (ça arrive après certaines mises à jour d'iOS). Touche le bouton pour les réactiver.";show_=true;btn=true}
  else if(Notification.permission==='granted')msg='Notifications activées : tu es prévenu·e quand on te défie ou qu\'on joue ton défi.';
  else{msg="Sois prévenu·e dès qu'on te défie, même quand le jeu est fermé.";show_=true;btn=true}
  box.hidden=!show_;t.textContent=msg;b.hidden=!btn;b.textContent=pushLost?'Réactiver les notifications':'Activer les notifications';st.textContent=msg}
async function currentSub(){const reg=await navigator.serviceWorker.ready;return await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(CFG.vapidPublicKey)})}
async function subscribeRoom(room){try{if(!canPush||!store.get('pushOk',false)||Notification.permission!=='granted')return;const r=rooms.find(x=>x.room===room);if(!r)return;
  const sub=await currentSub();await rpc('mdk_subscribe',{p_room:r.room,p_player:r.player,p_sub:sub.toJSON()})}catch(e){}}
// à chaque ouverture : si les notifications sont autorisées, on renouvelle l'abonnement pour tous les duels
let lastEnsure=0;
// force = appelé après un toucher : on peut (re)créer l'abonnement. Sinon on ne fait que renvoyer l'abonnement existant.
async function ensurePush(force){if(!CFG.vapidPublicKey||!canPush||!rooms.length)return false;if(Notification.permission!=='granted')return false;
  if(!force&&Date.now()-lastEnsure<30*60*1000)return !pushLost;lastEnsure=Date.now();pushErr='';
  try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(!sub){if(!force){pushLost=true;renderPush();return false}sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(CFG.vapidPublicKey)})}
    for(const r of rooms)await rpc('mdk_subscribe',{p_room:r.room,p_player:r.player,p_sub:sub.toJSON()});
    store.set('pushOk',true);pushLost=false;renderPush();return true}
  catch(e){lastEnsure=0;pushErr=e&&e.message||String(e);return false}}
$('pushTest').onclick=async()=>{const b=$('pushTest');b.disabled=true;
  try{if(Notification.permission==='denied'){toast('Les notifications sont bloquées : Réglages de l\'iPhone → Notifications → Miaou Duel → Autoriser.');return}
    if(Notification.permission!=='granted'){toast("Active d'abord les notifications (carte en haut de l'accueil).");return}
    const list=rooms.filter(x=>opponentOf(x.room));if(!list.length&&rooms[0])list.push(rooms[0]);if(!list.length){toast("Invite d'abord quelqu'un : les notifications passent par tes duels.");return}
    if(!await ensurePush(true)){toast("Ton téléphone refuse l'abonnement aux notifications"+(pushErr?` (${pushErr})`:'')+". Ferme le jeu, rouvre-le depuis l'icône et réessaie.");return}
    // on vérifie chaque duel : le serveur dit combien d'abonnements il a pour toi dans ce duel, et en envoie un test
    let ok=0,sent=0,fail=null;
    for(const r of list){const res=await fetch(`${CFG.supabaseUrl}/functions/v1/notify`,{method:'POST',headers:headers(),body:JSON.stringify({room:r.room,player:r.player,test:true})});
      const j=await res.json().catch(()=>({}));if(!res.ok){fail=res.status;break}if(j.subscriptions>0)ok++;if(j.sent>0)sent++}
    const n=list.length;
    if(fail)toast("Le serveur des notifications ne répond pas ("+fail+"). Vérifie la fonction notify dans Supabase (et que « Verify JWT » est désactivé).");
    else if(ok===n&&sent>0)toast(`Tout est bon pour tes ${n} duel${n>1?'s':''} : notification envoyée ! Si rien n'arrive, vérifie Réglages → Notifications → Miaou Duel et les modes Concentration.`);
    else if(ok===n)toast("Tes abonnements sont bien enregistrés, mais l'envoi vers Apple a échoué. Vérifie les clés VAPID dans les secrets de la fonction notify (Supabase).");
    else if(ok>0)toast(`Seulement ${ok} duel${ok>1?'s':''} sur ${n} ont ton abonnement : le correctif SQL des abonnements n'est pas encore appliqué dans Supabase.`);
    else toast(`Aucun de tes ${n} duel${n>1?'s':''} n'a ton abonnement côté serveur. Vérifie que le correctif SQL des abonnements a bien été lancé dans Supabase, puis réessaie.`)}
  catch(e){toast("Impossible de tester : pas de réseau ?")}
  finally{b.disabled=false}};
$('pushBtn').onclick=async()=>{try{
  const perm=await Notification.requestPermission();if(perm!=='granted'){renderPush();return}
  if(!await ensurePush(true))throw new Error(pushErr||'abonnement refusé');
  toast('Notifications activées !')}
  catch(e){toast("Impossible d'activer les notifications : "+(e.message||e))}
  renderPush()};

if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// nouvelle version téléchargée en arrière-plan : on recharge dès qu'on n'est pas en pleine partie
function applyUpdate(){if(updateReady&&!sending&&!visible('game')&&$('resultModal').hidden){try{sessionStorage.setItem('miaou.updated','1')}catch(e){}location.reload()}}
// vérifie les mises à jour sans avoir à fermer l'appli : au retour sur l'appli et toutes les 15 minutes
let lastCheck=0;
function checkForUpdate(){if(Date.now()-lastCheck<60*1000)return;lastCheck=Date.now();
  try{navigator.serviceWorker?.controller?.postMessage('check');navigator.serviceWorker?.getRegistration?.().then(r=>r&&r.update()).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForUpdate()});
setInterval(()=>{if(!document.hidden)checkForUpdate()},15*60*1000);
navigator.serviceWorker?.addEventListener?.('message',e=>{if(e.data==='refresh')refresh();if(e.data==='update'){updateReady=true;applyUpdate()}});

/* ---------- boot ---------- */
try{if(sessionStorage.getItem('miaou.updated')){sessionStorage.removeItem('miaou.updated');setTimeout(()=>toast(`Miaou Duel est à jour (version ${VERSION}) !`),600)}}catch(e){}
{const q=new URLSearchParams(location.search);const d=q.get('duel');
 try{goHome()}catch(e){for(const x of document.querySelectorAll('main>section'))x.classList.add('hidden');(document.getElementById(profile?'home':'join')||document.querySelector('main>section'))?.classList.remove('hidden')}
 const sal=normRoom(q.get('salon')||''),ami=(q.get('ami')||'').trim().slice(0,16);
 if(sal&&ONLINE){
   if(profile&&rooms.some(r=>r.room===sal)){history.replaceState(null,'',location.pathname)}
   else loadInvite(sal).then(async inv=>{if(!inv)return;
     if(profile){try{await joinRoom(inv,profile.name);invite=null;history.replaceState(null,'',location.pathname);toast(`Tu es en duel avec ${inv.players[0]?.name||'ton adversaire'} !`);show('home');refresh()}catch(e){toast(netErr(e))}}
     else if(ami){$('jName').value=ami;$('jGo').click()}})}
 if(rooms.length){refresh().then(()=>{if(d&&info(d))play(d)});flush();ensurePush()}}
}
