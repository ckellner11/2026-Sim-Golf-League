(()=>{
'use strict';
const maps={"2": [[391, 638], [204, 579], [202, 57], [391, 638], [199, 303]], "6": [[766, 1332], [387, 1164], [387, 164], [766, 1332], [384, 597]], "7": [[766, 1332], [387, 1216], [386, 120], [766, 1332], [384, 554]], "10": [[766, 1332], [386, 1216], [386, 120], [766, 1332], [382, 606]], "11": [[766, 1332], [387, 1211], [386, 117], [766, 1332], [386, 623]], "14": [[766, 1332], [371, 1161], [393, 169], [766, 1332], [386, 616]], "15": [[766, 1332], [389, 1160], [386, 165], [766, 1332], [383, 606]], "17": [[766, 1332], [384, 1160], [384, 165], [766, 1332], [393, 623]], "18": [[766, 1332], [384, 1160], [384, 165], [766, 1332], [382, 570]]},holes=Object.keys(maps).map(Number),ref=[424.366577,36.244156,1156.37634],tee2=[508.64563,18.0587,1480.3374];
const length=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
// Solve differences of squared 3D ranges. Require independent checks.
function solve(rows){
 const q=rows.filter(s=>s.c&&!s.done&&Number.isFinite(s.r)&&s.r>0);
 if(q.length<5)return null;
 const [o,...others]=q;
 const norm=s=>s.c.reduce((v,x)=>v+x*x,-s.r*s.r);
 const eq=others.map(s=>[...s.c.map((x,i)=>2*(x-o.c[i])),norm(s)-norm(o)]);
 const A=[0,1,2].map(i=>[0,1,2,3].map(j=>eq.reduce((v,r)=>v+r[i]*r[j],0)));
 for(let i=0;i<3;i++){
  for(let j=i+1;j<3;j++)if(Math.abs(A[j][i])>Math.abs(A[i][i]))[A[i],A[j]]=[A[j],A[i]];
  const n=A[i][i];if(Math.abs(n)<.1)return null;
  A[i]=A[i].map(x=>x/n);
  for(let j=0;j<3;j++)if(j!==i)A[j]=A[j].map((x,k)=>x-A[j][i]*A[i][k]);
 }
 const pin=A.map(r=>r[3]);
 return pin.every(Number.isFinite)&&q.every(s=>Math.abs(length(s.c,pin)-s.r)<.4)?pin:null;
}
function transform(start,cup,t,p){
 const u=start[0]-cup[0],v=cup[2]-start[2],l=u*u+v*v;
 if(l<1)return null;
 const a=((t[0]-p[0])*u+(t[1]-p[1])*v)/l,b=((t[1]-p[1])*u-(t[0]-p[0])*v)/l;
 return pos=>{const x=pos[0]-cup[0],y=cup[2]-pos[2];return [p[0]+a*x-b*y,p[1]+b*x+a*y]};
}
// Scale and rotation about the cup from matching grass and bunker contours.
const fit={6:[5.45,169],7:[9.48,36],10:[2.34,87],11:[5.69,-141],14:[3.05,124],15:[9.55,-46],17:[5.70,130],18:[7.17,-44]};
const dots={2:[198,331,9],6:[384,741,17],7:[384,785,17],10:[383,727,17],11:[383,711,17],14:[388,717,17],15:[383,721,17],17:[385,711,17],18:[383,759,17]};
function coverBall(image,h){
 const [x,y,r]=dots[h],patch=el('.pv-grass'),[w,height]=maps[h][3];
 const d=2*(r+4),left=x-d/2,top=y-d/2;
 patch.style.cssText='position:absolute;pointer-events:none;overflow:hidden;border-radius:50%;mask-image:radial-gradient(closest-side,#000 81%,transparent);left:'+100*left/w+'%;top:'+100*top/height+'%;width:'+100*d/w+'%;height:'+100*d/height+'%';
 const grass=patch.firstElementChild;
 grass.style.cssText='position:absolute;max-width:none;border-radius:0;width:'+100*w/d+'%;height:'+100*height/d+'%;left:'+100*(d+2-left)/d+'%;top:'+(-100*top/d)+'%';
 grass.src=image.src;
 patch.hidden=false;
}
function calibration(h,green,rows,feed){
 rows=feed.shots.filter(s=>s.h===h);

 let cup=rows.find(s=>s.done)?.c||feed.cups?.[h]||solve(rows)||(h===2?ref:null);
 let tee=rows.find(s=>s.k===1&&['CK','MK','PPK'].includes(s.id))?.a||feed.back?.[h]||(h===2?tee2:null);
 if(!cup||rows.some(s=>!s.done&&s.c&&Number.isFinite(s.r)&&Math.abs(length(s.c,cup)-s.r)>1))return null;
 if(h===2&&(length(cup,ref)>1||tee&&length(tee,tee2)>2))return null;
 if(green&&h===2)return transform([424.717346,36.496,1153.18225],ref,[200,332],[200,304]);
 if(!tee||length(tee,cup)<45)return null;
 const base=transform(tee,cup,maps[h][1],maps[h][2]);
 if(!base||!green)return base;
 const [scale,angle]=fit[h],c=scale*Math.cos(angle*Math.PI/180),s=scale*Math.sin(angle*Math.PI/180);
 return pos=>{const q=base(pos),x=q[0]-maps[h][2][0],y=q[1]-maps[h][2][1];
 return [maps[h][4][0]+c*x-s*y,maps[h][4][1]+s*x+c*y]};
}
const css=document.createElement('style');
css.textContent=`
.pv-launch{width:100%;margin:.65rem 0;padding:.8rem;background:var(--green,#234e40);color:white;border:1px solid #83ac97;border-radius:10px;font-weight:700}
.pv-launch.live{background:#bc172b;color:#fff;border-color:#a81626}
.pv-launch.live:before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:white;margin-right:9px}
@media(prefers-reduced-motion:no-preference){.pv-launch.live:before{animation:pvPulse 1.6s infinite alternate}@keyframes pvPulse{to{opacity:.4}}}
#pv [hidden]{display:none!important}
#pv .pv-replay{display:flex;align-items:center;gap:5px;padding:5px 12px 12px;flex-wrap:wrap}
#pv .pv-replay input{flex:1;min-width:85px;accent-color:#bce593}
#pv{background:#102a24;color:#fcf8e9;padding:0;border:1px solid #55786a;border-radius:18px;width:min(850px,96vw);max-height:94dvh;margin:auto;overflow:auto;font:16px/1.4 system-ui}
#pv::backdrop{background:#020d0bcc}
#pv *{box-sizing:border-box}#pv header,#pv section,#pv nav{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 16px;background:transparent;position:static;margin:0;width:auto;flex-wrap:wrap}
#pv header{background:#193a31}#pv h2{color:inherit;font: bold 25px Georgia;margin:0}
#pv small{font-size:13px;letter-spacing:1px;color:#bed9c9}#pv button{color:#fff;background:#24493f;padding:8px 12px;border:1px solid #57786b;border-radius:9px;min-height:40px;cursor:pointer;font:600 15px system-ui}
#pv button[aria-pressed=true]{background:#e4f0cb;color:#13332a}
#pv nav{display:grid;grid-template-columns:repeat(9,1fr);padding:10px;gap:4px}
#pv nav button{padding:5px 0;min-width:0}
#pv .pv-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 16px 16px}
#pv .pv-map{position:relative;align-self:start;margin:auto;width:100%;max-width:40vh}
#pv img{width:100%;display:block;border-radius:12px}
#pv svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#pv p{color:#cbded6;font:15px/1.4 system-ui;margin:8px 0}
#pv .pv-shot{border-left:5px solid var(--side);background:#1b3c32;padding:9px 12px;margin:7px 0;border-radius:6px}
#pv .pv-shot b{display:block;color:white}
#pv .pv-log{max-height:48vh;overflow:auto}
@media(max-width:620px){#pv .pv-grid{grid-template-columns:1fr}#pv .pv-map{max-width:27vh}#pv section{padding:6px 10px}#pv .pv-log{max-height:none}}
`;document.head.append(css);
const dlg=document.createElement('dialog');dlg.id='pv';
dlg.innerHTML=`<header><div><small>LEAGUECAST &nbsp; / &nbsp; WEEK 5</small><h2>Pine Valley</h2></div><button id="pv-exit">Close</button></header><nav aria-label="Course hole">${holes.map(n=>'<button data-hole="'+n+'">'+n+'</button>').join('')}</nav><section><div><button id="pv-full">Full hole</button> <button id="pv-green">Green</button></div><button id="pv-follow">Follow play</button></section><div class="pv-replay" hidden><button id="pv-prev" aria-label="Previous shot">‹</button><button id="pv-play">Play</button><button id="pv-next" aria-label="Next shot">›</button><input type="range" id="pv-cursor" aria-label="Shot number" min="1" value="1"><span id="pv-count"></span></div><div class="pv-grid"><div class="pv-map"><img alt=""><span class="pv-grass" hidden aria-hidden="true"><img alt=""></span><svg></svg></div><div><small id="pv-mid"></small><h2 id="pv-title"></h2><p id="pv-state" role="status"></p><div id="pv-recent"></div><p id="pv-note"></p><div class="pv-log"></div></div></div>`;document.body.append(dlg);
const el=q=>dlg.querySelector(q);
let review=false,cursor=1,playback,available={};let match,h=2,green=false,follow=true,feed={shots:[]},session=0,timer,connection='';
const label=id=>data.Players.find(p=>p.id===id)?.name||id;
function renderMap(){
 const rows=feed.shots.slice(0,review?cursor:undefined).filter(s=>s.h===h),latest=rows.at(-1),m=maps[h],size=m[green?3:0];
 const image=el('img'),url='pine/'+h+'-'+(green?'green':'hole')+'.png';
 if(image.getAttribute('src')!==url){
  el('.pv-grass').hidden=true;
  image.src=url;
  if(green)coverBall(image,h);
 }
 el('.pv-replay').hidden=!review||!feed.shots.length;
 el('#pv-follow').hidden=review;
 el('#pv-cursor').max=feed.shots.length||1;el('#pv-cursor').value=cursor;
 el('#pv-count').textContent=cursor+' / '+feed.shots.length;
 image.alt='Pine Valley hole '+h+(green?' green':' full hole');
 for(const b of dlg.querySelectorAll('button[data-hole]'))b.setAttribute('aria-pressed',+b.dataset.hole===h);
 for(const [id,flag] of [['full',!green],['green',green],['follow',follow]])el('#pv-'+id).setAttribute('aria-pressed',flag);
 const par=data.Holes.find(x=>+x.week===5&&+x.courseHole===h)?.par;
 el('#pv-title').textContent='Hole '+h+(par?' · Par '+par:'');
 el('#pv-mid').textContent=match+'  /  '+(green?'GREEN':'FULL HOLE');
 el('#pv-state').textContent=connection;
 const proj=calibration(h,green,rows,feed),svg=el('svg');svg.setAttribute('viewBox','0 0 '+size.join(' '));svg.replaceChildren();
 const node=(tag,attrs)=>{const o=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)o.setAttribute(k,attrs[k]);svg.append(o);return o};
 const scale=size[0]/390;
 const points=rows.filter(s=>s.a&&s.c&&!s.gimme);
 const color=s=>s.side==='A'?'#1265ea':'#de283a';
 if(proj){
  const line=(a,b,dash,c)=>{const [x1,y1]=proj(a),[x2,y2]=proj(b);for(const [stroke,w] of [['#102023',4],[c,2.5]])node('line',{x1,y1,x2,y2,stroke,'stroke-width':w*scale,'stroke-dasharray':dash?6*scale+' '+4*scale:'none'})};
  for(const s of points){
   if(s.b&&!s.putt)line(s.a,s.b,false,color(s));
   line(s.putt?s.a:s.b||s.a,s.c,!!s.b||s.putt,color(s))
  }
  for(const s of new Map(rows.map(s=>[s.id,s])).values()){
   if(s.done||!s.c)continue;
   const [cx,cy]=proj(s.c);
   node('circle',{cx,cy,r:9*scale,fill:color(s),stroke:'white','stroke-width':2*scale})
  }
 }
 const [cx,cy]=green?m[4]:m[2];
 node('circle',{cx,cy,r:8*scale,fill:'#fff9dc',stroke:'#142523','stroke-width':2*scale});
 node('path',{d:`M${cx} ${cy}v${-32*scale}l${22*scale} ${7*scale}l${-22*scale} ${7*scale}`,fill:'#ef3333',stroke:'#15271d','stroke-width':1.7*scale});
 el('#pv-note').textContent=(rows.length?(proj?'Estimated positions · Solid to landing, dashed for roll or putt. ':'Map only · Positions unavailable for this view. '):'')+(green?'':'The red tee dot is a reference marker.');
 const describe=s=>s.gimme?'Gimme':(s.putt?'Putt':'Shot')+' '+s.k+' · '+(Number.isFinite(s.y)?(s.putt?Math.round(s.y*3)+' ft':Math.round(s.y)+' yd'):'Distance pending')+(s.done?' · Holed':Number.isFinite(s.r)?' · '+(s.r<10?Math.round(s.r*3.28084)+' ft':Math.round(s.r/.9144)+' yd')+' left':'');
 const card=s=>`<div class="pv-shot" style="--side:${color(s)}"><b>${esc(label(s.id))}</b>${esc(describe(s))}</div>`;
 el('#pv-recent').innerHTML=latest?card(latest):'<p>No shots received on this hole.</p>';
 el('.pv-log').innerHTML=rows.slice(0,-1).reverse().map(card).join('');
}
function followPlay(){
 const last=review?feed.shots[cursor-1]:feed.shots.at(-1);
 if(last){h=last.h;green=!!last.putt||(!last.done&&Number.isFinite(last.r)&&last.r<10)}
}
async function refresh(token){
 if(!dlg.open||session!==token)return;
 try{
 const r=await fetch(window.LEAGUE_CONFIG.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'syncPineRead',match}),signal:AbortSignal.timeout(15000)});
 const d=await r.json();if(session!==token)return;
 if(!d.ok||!Array.isArray(d.shots))throw Error();
 feed=d;feed.shots=d.shots.filter(s=>holes.includes(s.h));
 connection=d.updated?'Last shot update '+new Date(d.updated).toLocaleTimeString():'Waiting for the first shot.';
 if(review)connection='Match replay';if(follow)followPlay()
 }catch{if(session!==token)return;connection='Shot feed unavailable. Maps are still available.'}
 renderMap();if(!review||!feed.shots.length)timer=setTimeout(()=>refresh(token),12000)
}

function pause(){clearInterval(playback);playback=null;el('#pv-play').textContent='Play'}
function seek(n){
 cursor=Math.max(1,Math.min(feed.shots.length,n));followPlay();renderMap();
 if(cursor>=feed.shots.length)pause()
}
el('#pv-cursor').oninput=e=>{pause();seek(+e.target.value)};
dlg.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='pv-exit'){dlg.close();return}
 if(b.id==='pv-play'){
  if(playback){pause();return}
  if(cursor>=feed.shots.length)seek(1);
  el('#pv-play').textContent='Pause';playback=setInterval(()=>seek(cursor+1),1700);return
 }
 pause();
 if(b.id==='pv-prev'||b.id==='pv-next'){seek(cursor+(b.id==='pv-prev'?-1:1));return}
 follow=b.id==='pv-follow';
 if(follow)followPlay();else if(b.dataset.hole){
  h=+b.dataset.hole;green=false;
  if(review){const i=feed.shots.findLastIndex(s=>s.h===h);if(i>=0)cursor=i+1}
 }else green=b.id==='pv-green';
 renderMap()
};
dlg.onclose=()=>{pause();session++;clearTimeout(timer)};
const selector='.scorer-action[data-match^="W5"]';
function install(){
 document.querySelectorAll(selector).forEach(div=>{
 const id=div.dataset.match;
 let btn=div.previousElementSibling?.classList.contains('pv-launch')?div.previousElementSibling:null;
 const final=!!div.closest('.schedule-match')?.querySelector('.badge-final');
 if(!available[id]){btn?.remove();return}
 if(!btn){btn=document.createElement('button');div.before(btn)}
 const cls='pv-launch '+(final?'review':'live');
 if(btn.className===cls&&btn.dataset.matchId===id)return;
 btn.className=cls;btn.dataset.matchId=id;
 const caption=final?'Review Match':'Follow Live';
 if(btn.textContent!==caption)btn.textContent=caption;
 btn.onclick=()=>{review=final;cursor=1;match=id;h=2;green=false;follow=true;feed={shots:[]};connection='Checking shot feed…';dlg.showModal();renderMap();refresh(++session)};
 })
}
let pending=false,checked=0;
async function check(){
 install();
 if(pending||document.hidden||!document.querySelector(selector)||Date.now()-checked<12000)return;
 checked=Date.now();pending=true;
 try{
 const res=await fetch(window.LEAGUE_CONFIG.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'syncPineRead',match:'status'}),signal:AbortSignal.timeout(15000)});
 const d=await res.json();if(d.ok&&d.matches){available=d.matches;install()}
 }catch{}finally{pending=false}
}
new MutationObserver(check).observe(document.getElementById('view'),{childList:true,subtree:true});
document.addEventListener('visibilitychange',check);setInterval(check,18000);check()
})();
