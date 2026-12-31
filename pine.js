(()=>{
'use strict';
const maps={"2": [[391, 638], [204, 579], [200, 57], [391, 638], [200, 304]], "6": [[766, 1332], [387, 1164], [387, 165], [766, 1332], [384, 595]], "7": [[766, 1332], [387, 1216], [386, 122], [766, 1332], [384, 551]], "10": [[766, 1332], [386, 1216], [386, 122], [766, 1332], [383, 605]], "11": [[766, 1332], [387, 1211], [387, 118], [766, 1332], [383, 622]], "14": [[766, 1332], [371, 1161], [395, 170], [766, 1332], [386, 613]], "15": [[766, 1332], [389, 1160], [385, 167], [766, 1332], [384, 607]], "17": [[766, 1332], [384, 1160], [385, 167], [766, 1332], [391, 622]], "18": [[766, 1332], [384, 1160], [384, 167], [766, 1332], [383, 571]]},holes=Object.keys(maps).map(Number),ref=[424.366577,36.244156,1156.37634],tee2=[508.64563,18.0587,1480.3374];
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
// Use adjacent turf in the same map coordinate space, avoiding nearby markers.
function turf(layer,image,size,x,y,d,dx,dy){
 const [w,h]=size;
 const mask='radial-gradient(closest-side,#000 74%,transparent 100%)';
 layer.style.cssText='position:absolute;pointer-events:none;overflow:hidden;border-radius:50%;-webkit-mask-image:'+mask+';mask-image:'+mask+';left:'+100*(x-d/2)/w+'%;top:'+100*(y-d/2)/h+'%;width:'+100*d/w+'%;height:'+100*d/h+'%;';
 const img=layer.firstElementChild;
 img.style.cssText='position:absolute;display:block;max-width:none;max-height:none;border-radius:0;width:'+100*w/d+'%;height:'+100*h/d+'%;left:'+100*(.5-(x+dx)/d)+'%;top:'+100*(.5-(y+dy)/d)+'%';
 img.src=image.src;layer.hidden=false
}
const anchors={"2": {"Black": [508.64563, 18.0372238, 1480.3374], "White": [507.128662, 18.0372143, 1471.57056], "Yellow": [505.929535, 18.0392723, 1464.09473], "Saturday": [406.1244, 37.0751648, 1153.50317], "Sunday": [424.366577, 36.3961525, 1156.37634]}, "6": {"Black": [670.207764, 35.40711, 938.534546], "White": [654.47345, 35.7277832, 924.022156], "Yellow": [642.2926, 35.68329, 910.6752], "Saturday": [365.9122, 42.1880646, 799.5929], "Sunday": [344.022919, 42.89274, 799.277954]}, "7": {"Black": [299.155945, 41.85034, 796.7643], "White": [339.4604, 40.9475632, 750.322754], "Yellow": [374.67572, 40.690033, 765.9125], "Saturday": [838.30896, 41.95157, 555.167358], "Sunday": [825.692261, 41.6951523, 559.2018]}, "10": {"Black": [896.165344, 36.4058762, 989.447632], "White": [907.7612, 35.8072662, 983.3508], "Yellow": [914.9391, 35.8072472, 964.005859], "Saturday": [1028.90356, 32.1362228, 934.123657], "Sunday": [1020.489, 32.015583, 931.4364]}, "11": {"Black": [1055.43689, 31.8482342, 912.447266], "White": [1048.58118, 31.8447552, 907.4911], "Yellow": [1040.81433, 31.8447552, 902.5942], "Saturday": [733.3661, 31.6320248, 770.1966], "Sunday": [720.1475, 32.1325378, 762.626343]}, "14": {"Black": [1470.98364, 36.4385376, 409.4172], "White": [1468.9917, 34.9695663, 423.815948], "Yellow": [1464.95227, 32.95575, 444.784], "Saturday": [1443.92175, 20.7211666, 592.1707], "Sunday": [1450.17859, 20.9449043, 600.2271]}, "15": {"Black": [1454.167, 21.7135525, 528.1478], "White": [1412.36353, 20.65974, 597.9076], "Yellow": [1406.77209, 20.6595039, 605.426758], "Saturday": [900.064453, 33.14742, 691.479736], "Sunday": [888.0547, 33.5688553, 692.270447]}, "17": {"Black": [1375.47949, 22.2062988, 713.6102], "White": [1325.03955, 22.0425873, 747.980469], "Yellow": [1316.81445, 22.0425873, 754.4798], "Saturday": [1078.06567, 31.8521538, 915.87384], "Sunday": [1080.67371, 31.7443237, 913.737549]}, "18": {"Black": [1104.353, 30.1249638, 933.743164], "White": [1053.74683, 33.86812, 940.920532], "Yellow": [1024.642, 29.3749142, 958.185242], "Saturday": [766.7637, 20.5988579, 1212.1272], "Sunday": [780.334045, 20.08456, 1203.2373]}};
function calibration(h,green,rows,feed){
 const v=anchors[h],m=maps[h];
 rows=feed.shots.filter(s=>s.h===h);
 const samples=rows.filter(s=>s.c&&!s.beforeGimme&&!s.pen&&!s.done&&!s.gimme&&Number.isFinite(s.r)&&!(length(s.a,s.c)>1&&Math.abs(length(s.a,v.Saturday)-s.r)<.4&&Math.abs(length(s.c,v.Saturday)-s.r)>1.25)&&s.r>=0);
 const fits=p=>p&&samples.every(s=>Math.abs(length(s.c,p)-s.r)<1.25);
 const finish=rows.find(s=>s.done&&s.c&&!s.confirmedMake&&!s.gimme)?.c;
 let cup=finish||v.Saturday;
 if(!finish&&(!fits(cup)||(!samples.length&&rows.some(s=>s.done)))){
  cup=rows.find(s=>s.done&&s.c)?.c||solve(samples)||(fits(v.Sunday)?v.Sunday:null);
 }
 if(!cup||!fits(cup)||length(cup,v.Sunday)>55)return null;
 const base=transform(v.Black,h===2?v.Sunday:v.Saturday,m[1],m[2]);
 let project=base;
 if(green&&h===2)project=transform([424.717346,36.496,1153.18225],ref,[200,332],m[4]);
 else if(green){
  const [scale,angle]=fit[h],c=scale*Math.cos(angle*Math.PI/180),b=scale*Math.sin(angle*Math.PI/180);
  project=pos=>{const q=base(pos),x=q[0]-m[2][0],y=q[1]-m[2][1];
   return [m[4][0]+c*x-b*y,m[4][1]+b*x+c*y]};
 }
 project.pin=project(cup);project.day=length(cup,v.Saturday)<1.25?'Saturday':length(cup,v.Sunday)<1.25?'Sunday':'Live';
 return project
}
const css=document.createElement('style');
css.textContent=`
.pv-launch{width:100%;margin:.65rem 0;padding:.8rem;background:var(--green,#234e40);color:white;border:1px solid #83ac97;border-radius:10px;font-weight:700}
button.pv-launch.preview{background:#203e65;color:#fff;border-color:#6588b6}
button.pv-launch.review{background:#115442;color:#fff;border-color:#539781}
button.pv-launch.review:before{content:"✓";margin-right:.55em}
button.pv-launch.preview:hover{background:#182f50}
button.pv-launch.review:hover{background:#0b4031}
button.pv-launch:focus-visible{outline:3px solid #cf9f43;outline-offset:3px}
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
#pv button.pv-shot{width:100%;display:block;text-align:left;white-space:normal;line-height:1.5}
#pv button.pv-shot:hover,#pv button.pv-shot:focus-visible{outline:2px solid #ffe6a2;outline-offset:-3px}
#pv .pv-shot i{float:right;font-size:14px;color:#d1dfcb;font-style:normal}
#pv .pv-shot{border-left:5px solid var(--side);background:#1b3c32;padding:9px 12px;margin:7px 0;border-radius:6px}
#pv .pv-shot b{display:block;color:white}
#pv .pv-player{border-left:5px solid var(--side);margin:7px 0;background:#17382f;border-radius:9px;padding:4px}
#pv .pv-head{display:flex;width:100%;justify-content:space-between;gap:6px;text-align:left;align-items:center;background:transparent;border:0}
#pv .pv-head span{color:#ffe6a2;text-align:right;font-size:14px}
#pv .pv-head[aria-expanded=true]{background:#285244;color:white}
#pv .pv-log{max-height:58vh;overflow:auto}
@media(max-width:620px){#pv .pv-grid{grid-template-columns:1fr}#pv .pv-map{max-width:27vh}#pv section{padding:6px 10px}#pv .pv-log{max-height:none}}
#pv .pv-head{padding:9px;font-size:16px}
#pv .pv-shot[aria-current=true]{outline:2px solid #f6d68f;outline-offset:-2px;background:#295148}
#pv button:disabled{opacity:.48}
#pv #pv-play{background:#e4f0cb;color:#12342b;min-width:98px}
#pv #pv-count{font-size:14px;font-variant-numeric:tabular-nums}
@media(prefers-reduced-motion:no-preference){
 #pv .pv-lens,#pv .pv-map{transition:transform 540ms cubic-bezier(.22,.72,.24,1)}
}
#pv .pv-player .pv-head{width:100%;display:flex;background:transparent;color:inherit;min-height:48px;border:0;text-align:left}
#pv .pv-head b{flex:1}
#pv .pv-head:before{content:"›";font-size:22px;line-height:1}
#pv .pv-head[aria-expanded=true]:before{transform:rotate(90deg)}
#pv .pv-player .pv-head[aria-expanded=true]{background:#285244}
#pv .pv-head:focus-visible{outline:2px solid #ffe6a2}
#pv .pv-lens{position:relative;transform-origin:0 0}
#pv .pv-lens>img{height:auto}
#pv .pv-map{border-radius:12px;cursor:zoom-in;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#pv .pv-map img{pointer-events:none;-webkit-user-drag:none}
#pv .pv-map.pannable{touch-action:none;cursor:grab}
#pv .pv-map.panning{cursor:grabbing}
#pv .pv-map.panning .pv-lens{transition:none!important}
#pv .pv-zoom{display:flex;align-items:center;gap:4px;margin-left:auto}
#pv .pv-zoom button{min-width:40px;padding:7px;font-size:17px}
#pv #pv-level{font-size:14px;width:42px;text-align:center;font-variant-numeric:tabular-nums}
@media(max-width:620px){#pv .pv-zoom{margin:auto}#pv section{justify-content:center}}
#pv .pv-map{margin:0 auto;scroll-margin-top:6px}
#pv button{touch-action:manipulation}
@media(max-width:620px){
 #pv .pv-replay{justify-content:space-between;padding:4px 10px 8px}
 #pv .pv-replay input{order:5;flex:1 0 100%;min-width:0;width:100%;margin:0;height:28px}
 #pv .pv-replay button{min-height:44px}
 #pv .pv-map{max-width:min(78vw,31svh)}
 #pv .pv-grid{padding:0 10px 12px;gap:8px}
 #pv .pv-log{overflow:visible}
 
 #pv .pv-shot{font-size:16px}
}

html:has(#pv[open]){overflow:hidden}
#pv[open]{box-sizing:border-box;position:fixed;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;border:0;border-radius:0;overscroll-behavior:contain;padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#pv header{position:sticky;top:0;z-index:10;background:#193a31;padding:calc(8px + env(safe-area-inset-top)) 16px 8px}
#pv #pv-exit{min-height:44px}
@media(min-width:621px) and (min-height:580px){
 #pv[open]{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto auto minmax(0,1fr)}
 #pv header,#pv .pv-replay,#pv .pv-grid{grid-column:1/-1}
 #pv nav{grid-area:2/1/3/2;align-self:center}
 #pv section{grid-area:2/2/3/3;padding:8px;flex-wrap:nowrap}
 #pv .pv-replay{grid-row:3}
 #pv .pv-grid{grid-row:4;grid-template-columns:minmax(0,1fr) minmax(310px,46%);min-height:0;container-type:size;max-width:1440px;width:100%;margin:auto;height:100%}
 #pv .pv-map{align-self:center;max-width:57cqh}
 #pv .pv-grid>div:last-child{min-height:0;overflow:auto;overscroll-behavior:contain}
 #pv .pv-log{max-height:none;overflow:visible}
}
@media(min-width:621px) and (max-width:850px){#pv section button,#pv .pv-zoom button{padding:6px;font-size:14px}#pv nav{gap:2px;padding:6px}}
@media(max-width:620px){
 #pv header small{display:none}
 #pv header h2{font-size:22px}
 #pv .pv-map{max-width:min(86vw,34svh)}
 #pv nav{padding:7px 6px;gap:3px}
}
#pv header{height:auto;max-width:none;width:100%;min-width:0}
#pv.diagram .pv-lens{background-color:#173c35;background-image:linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px);background-size:10% 5.7143%}
#pv.diagram .pv-lens>img{display:none}
#pv.no-map .pv-grid{grid-template-columns:minmax(0,1fr);max-width:850px}
#pv.no-map .pv-grid>div:last-child{grid-column:1/-1}
#pv header>div:first-child{min-width:0;flex:1}
#pv header h2{overflow-wrap:anywhere}
#pv #pv-last{flex:1 0 100%;min-width:0;display:flex;align-items:baseline;flex-wrap:wrap;gap:3px 12px;border-left:5px solid var(--team);padding:7px 11px;background:#0e2822;border-radius:6px;font:500 16px/1.35 system-ui;overflow-wrap:anywhere}
#pv #pv-last b{font-size:18px;color:#fff}
#pv #pv-last em{font:700 12px system-ui;letter-spacing:.07em;text-transform:uppercase;color:#ffe6a2}
#pv #pv-last span{color:#e0eee7}
@media(max-width:620px){#pv #pv-last{font-size:14px;gap:1px 8px;padding:5px 8px}#pv #pv-last span{flex-basis:100%}#pv #pv-last b{font-size:16px}}
#pv #pv-points{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 10px;align-items:center;padding:10px 12px;background:#193a31;border:1px solid #43675a;border-radius:12px;margin:0 0 12px;font:600 15px system-ui}
#pv #pv-points small{letter-spacing:0;text-align:right}
#pv #pv-points small:first-child{text-align:left}
#pv #pv-points b{padding-left:8px;border-left:5px solid var(--team);margin:9px 0;overflow-wrap:anywhere}
#pv #pv-points strong{text-align:right;font:750 22px system-ui;font-variant-numeric:tabular-nums}
#pv #pv-points strong:nth-child(3n){color:#ffe6a2}
#pv #pv-points small:last-child{grid-column:1/-1;text-align:left}
#pv #pv-watch{margin-left:auto;min-height:44px;max-width:45%;padding:6px 8px;border:1px solid #71998b;background:#23493e;color:white;border-radius:9px;font:600 16px system-ui}
@media(max-width:450px){#pv header{padding-inline:8px}#pv #pv-watch{max-width:42%;min-width:0}#pv header h2{font-size:17px}#pv #pv-exit{padding-inline:8px}}
`;document.head.append(css);
const dlg=document.createElement('dialog');dlg.id='pv';
dlg.innerHTML=`<header><div><small>LEAGUECAST &nbsp; / &nbsp; WEEK 5</small><h2>Pine Valley</h2></div><select id="pv-watch" aria-label="Watch shots by player"></select><button id="pv-exit">Close</button><div id="pv-last" role="status" aria-atomic="true" hidden></div></header><nav aria-label="Course hole">${holes.map(n=>'<button data-hole="'+n+'">'+n+'</button>').join('')}</nav><section><div><button id="pv-full">Full hole</button> <button id="pv-green">Green</button></div><button id="pv-follow">Follow play</button><div class="pv-zoom" role="group" aria-label="Map zoom"><button id="pv-minus" aria-label="Zoom out">−</button><span id="pv-level"></span><button id="pv-plus" aria-label="Zoom in">+</button><button id="pv-auto">Auto</button></div></section><div class="pv-replay" hidden><button id="pv-prev" aria-label="Previous shot">‹</button><button id="pv-play">Play hole</button><button id="pv-next" aria-label="Next shot">›</button><input type="range" id="pv-cursor" aria-label="Shot number" min="0" value="0"><span id="pv-count"></span></div><div class="pv-grid"><div class="pv-map"><div class="pv-lens"><img alt=""><span class="pv-old" hidden aria-hidden="true"><img alt=""></span><span class="pv-grass" hidden aria-hidden="true"><img alt=""></span><svg></svg></div></div><div><div id="pv-points" hidden></div><small id="pv-mid"></small><h2 id="pv-title"></h2><p id="pv-state" role="status"></p><div id="pv-recent"></div><div class="pv-log"></div></div></div>`;document.body.append(dlg);
const el=q=>dlg.querySelector(q);
let preview=false,review=false,cursor=0,playback,available={};let match,h=2,green=false,follow=true,feed={shots:[]},session=0,timer,connection='';
const label=id=>data.Players.find(p=>p.id===id)?.name||id;
const recovered={"W5A-2":{"shots":[{"n":1,"h":2,"id":"CK","side":"A","k":1,"a":[508.646,18.059,1480.337],"b":[466.56,25.762,1257.789],"c":[466.311,26.435,1243.701],"r":108.940536,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":1,"y":263.06},{"n":2,"h":2,"id":"RK","side":"B","k":1,"a":[507.129,18.059,1471.571],"b":[427.34,24.954,1294.103],"c":[425.383,25.591,1289.237],"r":137.5608,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":1,"y":218.68},{"n":3,"h":2,"id":"BGay","side":"B","k":1,"a":[507.129,18.059,1471.571],"b":[453.599,22.179,1346.224],"c":[439.032,23.411,1325.325],"r":175.465332,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":1,"y":176.52},{"n":4,"h":2,"id":"MT","side":"A","k":1,"a":[507.129,18.059,1471.571],"b":[448.816,22.395,1346.559],"c":[446.746,22.444,1342.364],"r":193.722168,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":156.04},{"n":5,"h":2,"id":"MT","side":"A","k":2,"a":[446.746,22.444,1342.365],"b":[445.483,26.61,1245.423],"c":[446.745,27.591,1229.52],"r":86.69312,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":2,"y":123.54},{"n":6,"h":2,"id":"BGay","side":"B","k":2,"a":[439.032,23.411,1325.325],"b":[436.063,27.634,1234.406],"c":[435.923,27.788,1231.885],"r":84.351,"putt":false,"gimme":false,"done":false,"club":"I4","selected":16,"surface":2,"y":102.36},{"n":7,"h":2,"id":"RK","side":"B","k":2,"a":[425.383,25.591,1289.237],"b":[397.821,35.714,1175.797],"c":[397.62,35.873,1175.068],"r":23.2051182,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":11,"y":128.99},{"n":8,"h":2,"id":"CK","side":"A","k":2,"a":[466.311,26.435,1243.702],"b":[403.138,36.777,1148.75],"c":[400.099,36.172,1143.778],"r":11.4654417,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":1,"y":131.52},{"n":9,"h":2,"id":"MT","side":"A","k":3,"a":[446.745,27.592,1229.52],"b":[413.269,36.509,1166.769],"c":[420.978,35.911,1168.651],"r":21.2396736,"putt":false,"gimme":false,"done":false,"club":"SW","selected":24,"surface":5,"y":72.86},{"n":10,"h":2,"id":"BGay","side":"B","k":3,"a":[435.923,27.791,1231.885],"b":[413.97,36.209,1172.162],"c":[414.72,36.123,1171.675],"r":20.1183338,"putt":false,"gimme":false,"done":false,"club":"SW","selected":24,"surface":11,"y":70.4},{"n":11,"h":2,"id":"RK","side":"B","k":3,"a":[397.62,35.872,1175.068],"b":[407.911,37.021,1152.21],"c":[410.035,36.381,1142.002],"r":12.1598635,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":38.63},{"n":12,"h":2,"id":"MT","side":"A","k":4,"a":[420.978,35.909,1168.651],"b":[405.632,37.114,1156.056],"c":[401.63,37.031,1152.0],"r":4.739891,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":27.94},{"n":13,"h":2,"id":"BGay","side":"B","k":4,"a":[414.72,36.123,1171.675],"b":[408.967,36.974,1158.798],"c":[408.144,37.048,1153.86],"r":2.05482364,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":20.79},{"n":14,"h":2,"id":"RK","side":"B","k":4,"a":[410.035,36.381,1142.002],"b":[406.509,37.036,1151.675],"c":[405.663,37.161,1158.789],"r":5.311639,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":18.99},{"n":15,"h":2,"id":"CK","side":"A","k":3,"a":[400.099,36.172,1143.777],"b":[402.884,36.789,1148.993],"c":[403.723,36.965,1150.27],"r":4.02778053,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":2,"y":8.18},{"n":16,"h":2,"id":"RK","side":"B","k":5,"a":[405.663,37.157,1158.79],"b":null,"c":[407.301,37.046,1151.545],"r":2.28832245,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":8.12},{"n":17,"h":2,"id":"MT","side":"A","k":5,"a":[401.63,37.031,1152.0],"b":[404.18,37.068,1152.711],"c":[410.519,36.926,1153.285],"r":4.400528,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":9.82},{"n":18,"h":2,"id":"MT","side":"A","k":6,"a":[410.52,36.923,1153.285],"b":null,"c":[406.964,37.08,1153.702],"r":0.877020061,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.92},{"n":19,"h":2,"id":"MT","side":"A","k":7,"a":[406.964,37.08,1153.702],"b":null,"c":[406.124,36.923,1153.503],"r":0.877020061,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.96},{"n":20,"h":2,"id":"CK","side":"A","k":4,"a":[403.723,36.96,1150.27],"b":null,"c":[406.07,37.098,1153.451],"r":0.1909759,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.33,"beforeGimme":true},{"n":21,"h":2,"id":"CK","side":"A","k":5,"a":[406.07,37.098,1153.451],"b":null,"c":[406.124,36.923,1153.503],"r":0.1909759,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.21},{"n":22,"h":2,"id":"RK","side":"B","k":6,"a":[407.301,37.045,1151.545],"b":null,"c":[406.085,37.1,1153.831],"r":0.3751883,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.83,"beforeGimme":true},{"n":23,"h":2,"id":"RK","side":"B","k":7,"a":[406.085,37.1,1153.831],"b":null,"c":[406.124,36.923,1153.503],"r":0.3751883,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.41},{"n":24,"h":2,"id":"BGay","side":"B","k":5,"a":[408.144,37.046,1153.86],"b":null,"c":[406.124,36.996,1153.503],"r":2.05482364,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.2471824584426945,"confirmedMake":true},{"n":25,"h":6,"id":"CK","side":"A","k":1,"a":[670.208,35.43,938.535],"b":[465.952,40.245,806.427],"c":[448.738,40.642,797.357],"r":82.86806,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":287.28},{"n":26,"h":6,"id":"BGay","side":"B","k":1,"a":[654.473,35.749,924.022],"b":[530.338,37.546,827.459],"c":[524.327,36.237,828.882],"r":161.203369,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":3,"y":176.31},{"n":27,"h":6,"id":"RK","side":"B","k":1,"a":[654.473,35.749,924.022],"b":[484.506,40.402,789.026],"c":[467.419,40.074,772.101],"r":105.182114,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":263.58},{"n":28,"h":6,"id":"MT","side":"A","k":1,"a":[654.473,35.749,924.022],"b":[511.956,34.452,832.934],"c":[510.17,34.504,832.465],"r":148.147141,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":11,"y":186.9},{"n":29,"h":6,"id":"BGay","side":"B","k":2,"a":[524.327,36.236,828.882],"b":[439.876,40.82,808.196],"c":[423.426,41.383,803.541],"r":57.65241,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":2,"y":113.91},{"n":30,"h":6,"id":"MT","side":"A","k":2,"a":[510.17,34.504,832.465],"b":[457.955,53.397,821.519],"c":[474.606,22.837,899.363],"r":148.785034,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":-105,"y":83.83},{"n":31,"h":6,"id":"MT","side":"A","k":4,"a":[514.858,40.09,792.27],"b":[389.219,41.739,803.215],"c":[376.788,41.662,799.453],"r":10.8832893,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":2,"y":151.21},{"n":32,"h":6,"id":"RK","side":"B","k":2,"a":[467.419,40.073,772.101],"b":[362.979,40.467,789.296],"c":[364.889,39.863,787.7],"r":12.1322861,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":11,"y":113.42},{"n":33,"h":6,"id":"CK","side":"A","k":2,"a":[448.738,40.643,797.357],"b":[365.618,42.188,799.084],"c":[368.713,42.114,798.479],"r":3.01516271,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":87.54},{"n":34,"h":6,"id":"BGay","side":"B","k":3,"a":[423.426,41.381,803.541],"b":[354.28,42.489,797.112],"c":[353.668,42.533,797.077],"r":12.5103,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":76.63},{"n":35,"h":6,"id":"BGay","side":"B","k":4,"a":[353.668,42.531,797.077],"b":null,"c":[370.651,42.07,800.044],"r":4.76005554,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":18.86},{"n":36,"h":6,"id":"RK","side":"B","k":3,"a":[364.889,39.863,787.7],"b":[364.025,42.222,797.769],"c":[364.581,42.399,804.044],"r":4.65998268,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":18.09},{"n":37,"h":6,"id":"MT","side":"A","k":5,"a":[376.788,41.661,799.453],"b":[373.693,41.86,799.911],"c":[370.154,42.087,800.0],"r":4.26205254,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":7.29},{"n":38,"h":6,"id":"BGay","side":"B","k":5,"a":[370.651,42.067,800.044],"b":null,"c":[366.955,42.178,799.339],"r":1.08256567,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.12},{"n":39,"h":6,"id":"BGay","side":"B","k":6,"a":[366.955,42.178,799.339],"b":null,"c":[365.912,42.035,799.593],"r":1.08256567,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.18},{"n":40,"h":6,"id":"RK","side":"B","k":4,"a":[364.581,42.395,804.044],"b":null,"c":[366.312,42.182,798.152],"r":1.50279617,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":6.72,"beforeGimme":true},{"n":41,"h":6,"id":"RK","side":"B","k":5,"a":[366.312,42.182,798.152],"b":null,"c":[365.912,42.035,799.593],"r":1.50279617,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.64},{"n":42,"h":6,"id":"MT","side":"A","k":6,"a":[370.154,42.087,800.0],"b":null,"c":[364.995,42.229,799.455],"r":0.9481516,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.68,"beforeGimme":true},{"n":43,"h":6,"id":"MT","side":"A","k":7,"a":[364.995,42.229,799.455],"b":null,"c":[365.912,42.035,799.593],"r":0.9481516,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.04},{"n":44,"h":6,"id":"CK","side":"A","k":3,"a":[368.713,42.112,798.479],"b":null,"c":[365.912,42.108,799.593],"r":3.01516271,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":3.297422036307961,"confirmedMake":true},{"n":45,"h":7,"id":"CK","side":"A","k":1,"a":[299.156,41.872,796.764],"b":[494.435,39.356,652.007],"c":[498.914,39.487,646.708],"r":null,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":-104,"y":273.24},{"n":46,"h":7,"id":"RK","side":"B","k":1,"a":[339.46,40.969,750.323],"b":[507.194,39.228,687.762],"c":[508.425,39.249,686.807],"r":355.1887,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":197.42},{"n":47,"h":7,"id":"BGay","side":"B","k":1,"a":[339.46,40.969,750.323],"b":[486.551,38.982,705.765],"c":[492.079,39.121,699.883],"r":375.266632,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":175.8},{"n":48,"h":7,"id":"MT","side":"A","k":1,"a":[339.46,40.969,750.323],"b":[525.222,38.813,730.661],"c":[532.501,39.019,729.898],"r":352.217041,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":212.3},{"n":49,"h":7,"id":"CK","side":"A","k":3,"a":[299.156,41.872,796.764],"b":[529.828,43.309,757.015],"c":[516.626,39.046,762.309],"r":382.615784,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":240.81},{"n":50,"h":7,"id":"CK","side":"A","k":4,"a":[516.626,39.048,762.309],"b":[589.786,55.76,753.679],"c":[552.549,38.294,762.774],"r":353.2302,"putt":false,"gimme":false,"done":false,"club":"I4","selected":16,"surface":1,"y":39.3},{"n":51,"h":7,"id":"BGay","side":"B","k":2,"a":[492.079,39.122,699.883],"b":[601.098,40.238,669.634],"c":[605.031,39.966,668.334],"r":259.2851,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":3,"y":128.26},{"n":52,"h":7,"id":"RK","side":"B","k":2,"a":[508.425,39.249,686.807],"b":[679.526,40.02,663.639],"c":[681.224,40.247,663.245],"r":190.679749,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":190.73},{"n":53,"h":7,"id":"CK","side":"A","k":5,"a":[552.549,38.294,762.774],"b":[698.914,41.711,645.798],"c":[716.86,41.705,634.793],"r":145.224136,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":227.8},{"n":54,"h":7,"id":"MT","side":"A","k":2,"a":[532.501,39.019,729.899],"b":[667.234,39.135,663.68],"c":[668.559,39.295,663.638],"r":201.4624,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":165.5},{"n":55,"h":7,"id":"BGay","side":"B","k":3,"a":[605.031,39.966,668.334],"b":[682.173,42.327,618.629],"c":[695.209,41.76,608.521],"r":152.7224,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":118.36},{"n":56,"h":7,"id":"MT","side":"A","k":3,"a":[668.559,39.295,663.638],"b":[669.024,39.505,663.337],"c":[663.504,38.638,672.088],"r":210.325958,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":10.79},{"n":57,"h":7,"id":"MT","side":"A","k":4,"a":[663.505,38.638,672.088],"b":[754.29,41.134,589.591],"c":[766.603,41.139,579.742],"r":75.80347,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":151.39},{"n":58,"h":7,"id":"RK","side":"B","k":3,"a":[681.224,40.247,663.245],"b":[796.875,40.019,559.88],"c":[798.111,40.072,559.114],"r":40.42755,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":11,"y":171.2},{"n":59,"h":7,"id":"BGay","side":"B","k":4,"a":[695.21,41.76,608.521],"b":[840.607,42.035,557.199],"c":[843.521,41.88,555.501],"r":5.22362,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":1,"y":172.25},{"n":60,"h":7,"id":"CK","side":"A","k":6,"a":[716.86,41.704,634.793],"b":[842.736,41.682,567.934],"c":[847.178,41.348,566.559],"r":14.4439592,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":1,"y":160.87},{"n":61,"h":7,"id":"MT","side":"A","k":5,"a":[766.603,41.139,579.742],"b":[838.357,42.061,560.152],"c":[839.119,42.1,560.019],"r":4.928352,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":82.19},{"n":62,"h":7,"id":"RK","side":"B","k":4,"a":[798.111,40.072,559.115],"b":[803.09,40.416,556.597],"c":[801.999,40.283,555.881],"r":36.34815,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":5.54},{"n":63,"h":7,"id":"RK","side":"B","k":5,"a":[801.999,40.285,555.881],"b":[837.239,41.925,555.367],"c":[837.84,41.959,555.16],"r":0.496467382,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":39.25},{"n":64,"h":7,"id":"RK","side":"B","k":6,"a":[837.84,41.959,555.16],"b":[837.239,41.925,555.367],"c":[838.309,41.796,555.167],"r":0.496467382,"putt":false,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.54},{"n":65,"h":7,"id":"CK","side":"A","k":7,"a":[847.178,41.348,566.559],"b":[838.59,41.954,554.271],"c":[833.49,41.77,550.572],"r":6.659109,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":23.02},{"n":66,"h":7,"id":"CK","side":"A","k":8,"a":[833.49,41.768,550.572],"b":null,"c":[838.309,41.869,555.167],"r":6.659109,"putt":true,"gimme":false,"done":true,"club":null,"selected":26,"surface":5,"y":7.28},{"n":67,"h":7,"id":"BGay","side":"B","k":5,"a":[843.521,41.88,555.501],"b":[836.028,41.886,554.98],"c":[832.085,41.743,554.057],"r":6.3225503,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":12.61},{"n":68,"h":7,"id":"BGay","side":"B","k":6,"a":[832.085,41.741,554.057],"b":null,"c":[836.722,41.93,555.268],"r":1.59563828,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.25},{"n":69,"h":7,"id":"MT","side":"A","k":6,"a":[839.119,42.099,560.019],"b":null,"c":[838.62,41.976,554.638],"r":0.6393658,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.91},{"n":70,"h":7,"id":"MT","side":"A","k":7,"a":[838.62,41.976,554.638],"b":null,"c":[838.309,41.796,555.167],"r":0.6393658,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.7},{"n":71,"h":7,"id":"BGay","side":"B","k":7,"a":[836.722,41.931,555.268],"b":null,"c":[838.309,41.869,555.167],"r":1.59563828,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":1.7450112423447068,"confirmedMake":true},{"n":72,"h":10,"id":"RK","side":"B","k":1,"a":[907.761,35.829,983.351],"b":[1016.396,31.897,930.983],"c":[1018.56,31.966,927.663],"r":12.195117,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":5,"y":135.68},{"n":73,"h":10,"id":"BGay","side":"B","k":1,"a":[907.761,35.829,983.351],"b":[1028.988,32.159,914.912],"c":[1032.457,31.531,909.156],"r":25.2229671,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":1,"y":158.75},{"n":74,"h":10,"id":"MT","side":"A","k":1,"a":[907.761,35.829,983.351],"b":[1016.837,30.94,938.846],"c":[1014.247,28.445,947.646],"r":20.2525368,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":11,"y":123.09},{"n":75,"h":10,"id":"CK","side":"A","k":1,"a":[896.165,36.428,989.448],"b":[1031.201,31.43,940.223],"c":[1033.3,30.824,943.116],"r":10.0767717,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":11,"y":158.42},{"n":76,"h":10,"id":"BGay","side":"B","k":2,"a":[1032.457,31.531,909.156],"b":[1027.801,30.406,943.206],"c":[1027.574,30.222,944.54],"r":10.6471767,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":39.09},{"n":77,"h":10,"id":"MT","side":"A","k":2,"a":[1014.248,28.445,947.646],"b":[1023.897,31.903,938.223],"c":[1030.912,32.219,932.063],"r":2.88727736,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":25.29},{"n":78,"h":10,"id":"RK","side":"B","k":2,"a":[1018.561,31.966,927.663],"b":null,"c":[1026.484,32.126,932.844],"r":2.740581,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":10.36},{"n":79,"h":10,"id":"BGay","side":"B","k":3,"a":[1027.574,30.221,944.539],"b":[1029.349,32.086,938.521],"c":[1029.58,32.177,934.727],"r":0.927007139,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":11.16},{"n":80,"h":10,"id":"BGay","side":"B","k":4,"a":[1029.58,32.177,934.727],"b":[1029.349,32.086,938.521],"c":[1028.904,31.983,934.124],"r":0.927007139,"putt":false,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.01},{"n":81,"h":10,"id":"CK","side":"A","k":2,"a":[1033.3,30.823,943.116],"b":[1032.307,31.681,939.431],"c":[1032.242,30.67,943.084],"r":9.651772,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":1.17},{"n":82,"h":10,"id":"CK","side":"A","k":3,"a":[1032.242,30.67,943.084],"b":[1030.967,32.042,938.889],"c":[1027.453,32.152,932.075],"r":2.51572037,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":13.23},{"n":83,"h":10,"id":"MT","side":"A","k":3,"a":[1030.912,32.22,932.062],"b":null,"c":[1028.904,32.056,934.124],"r":2.88727736,"putt":true,"gimme":false,"done":true,"club":null,"selected":26,"surface":5,"y":2.75},{"n":84,"h":10,"id":"RK","side":"B","k":3,"a":[1026.484,32.126,932.844],"b":null,"c":[1028.954,32.158,934.314],"r":0.2642229,"putt":true,"gimme":false,"done":true,"club":"PT","selected":26,"surface":5,"y":3.14},{"n":85,"h":10,"id":"RK","side":"B","k":4,"a":[1028.954,32.158,934.314],"b":null,"c":[1028.904,31.983,934.124],"r":0.2642229,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.29},{"n":86,"h":10,"id":"CK","side":"A","k":4,"a":[1027.453,32.151,932.075],"b":null,"c":[1028.904,32.056,934.124],"r":2.51572037,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.7512252515310585,"confirmedMake":true},{"n":87,"h":11,"id":"MT","side":"A","k":1,"a":[1048.581,31.866,907.491],"b":[904.595,27.45,791.068],"c":[889.293,25.934,769.794],"r":156.026489,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":230.36},{"n":88,"h":11,"id":"RK","side":"B","k":1,"a":[1048.581,31.866,907.491],"b":[855.466,30.678,855.703],"c":[855.505,30.692,855.563],"r":149.017319,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":218.66},{"n":89,"h":11,"id":"BGay","side":"B","k":1,"a":[1048.581,31.866,907.491],"b":[909.271,29.545,839.815],"c":[901.243,29.564,838.761],"r":181.348465,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":177.82},{"n":90,"h":11,"id":"CK","side":"A","k":1,"a":[1055.437,31.866,912.447],"b":[859.756,26.611,795.229],"c":[846.222,27.339,781.745],"r":113.520454,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":269.82},{"n":91,"h":11,"id":"BGay","side":"B","k":2,"a":[901.243,29.564,838.761],"b":[767.905,31.452,799.743],"c":[762.542,30.947,797.412],"r":39.9025879,"putt":false,"gimme":false,"done":false,"club":"I4","selected":16,"surface":3,"y":158.29},{"n":92,"h":11,"id":"MT","side":"A","k":2,"a":[889.293,25.934,769.794],"b":[781.924,30.778,764.505],"c":[760.149,30.607,761.83],"r":28.0726948,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":11,"y":141.59},{"n":93,"h":11,"id":"RK","side":"B","k":2,"a":[855.505,30.693,855.563],"b":[801.794,28.587,781.273],"c":[797.772,28.745,779.601],"r":65.1461639,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":2,"y":104.37},{"n":94,"h":11,"id":"CK","side":"A","k":2,"a":[846.221,27.343,781.745],"b":[732.436,31.783,764.545],"c":[732.147,31.787,765.057],"r":5.29130268,"putt":false,"gimme":false,"done":false,"club":"GW","selected":23,"surface":5,"y":126.18},{"n":95,"h":11,"id":"RK","side":"B","k":3,"a":[797.772,28.741,779.601],"b":[732.148,31.731,765.914],"c":[731.445,31.753,766.283],"r":4.36814165,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":74.06},{"n":96,"h":11,"id":"BGay","side":"B","k":3,"a":[762.543,30.947,797.412],"b":[746.707,30.688,780.599],"c":[745.391,30.73,779.444],"r":15.1876984,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":3,"y":27.17},{"n":97,"h":11,"id":"MT","side":"A","k":3,"a":[760.149,30.607,761.83],"b":[748.242,30.89,764.591],"c":[747.63,30.922,764.706],"r":15.2937489,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":14.05},{"n":98,"h":11,"id":"MT","side":"A","k":4,"a":[747.629,30.922,764.707],"b":[739.733,31.537,766.901],"c":[736.769,31.556,769.247],"r":3.53318262,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":12.89},{"n":99,"h":11,"id":"BGay","side":"B","k":4,"a":[745.39,30.73,779.444],"b":[736.812,31.511,773.833],"c":[735.904,31.556,772.768],"r":3.61391735,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":12.72},{"n":100,"h":11,"id":"CK","side":"A","k":3,"a":[732.147,31.786,765.057],"b":null,"c":[733.908,31.635,771.119],"r":1.0804646,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":6.91},{"n":101,"h":11,"id":"CK","side":"A","k":4,"a":[733.908,31.635,771.119],"b":null,"c":[733.366,31.48,770.197],"r":1.0804646,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.18},{"n":102,"h":11,"id":"RK","side":"B","k":4,"a":[731.445,31.751,766.283],"b":null,"c":[733.366,31.553,770.197],"r":4.36814165,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":4.777057797462818,"confirmedMake":true},{"n":103,"h":11,"id":"BGay","side":"B","k":5,"a":[735.904,31.555,772.768],"b":null,"c":[733.803,31.64,770.212],"r":0.4651357,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.62,"beforeGimme":true},{"n":104,"h":11,"id":"BGay","side":"B","k":6,"a":[733.803,31.64,770.212],"b":null,"c":[733.366,31.48,770.197],"r":0.4651357,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.51},{"n":105,"h":11,"id":"MT","side":"A","k":5,"a":[736.769,31.554,769.248],"b":null,"c":[733.564,31.646,770.356],"r":0.303466648,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.71,"beforeGimme":true},{"n":106,"h":11,"id":"MT","side":"A","k":6,"a":[733.564,31.646,770.356],"b":null,"c":[733.366,31.48,770.197],"r":0.303466648,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.33},{"n":107,"h":14,"id":"RK","side":"B","k":1,"a":[1468.992,34.991,423.816],"b":[1469.58,19.435,578.213],"c":[1469.678,19.605,578.996],"r":28.9459934,"putt":false,"gimme":false,"done":false,"club":"I5","selected":17,"surface":11,"y":170.54},{"n":108,"h":14,"id":"CK","side":"A","k":1,"a":[1470.984,36.459,409.417],"b":[1427.643,19.4,572.928],"c":[1437.704,19.902,537.995],"r":54.5352,"putt":false,"gimme":false,"done":false,"club":null,"selected":17,"surface":-101,"y":170.54},{"n":109,"h":14,"id":"MT","side":"A","k":1,"a":[1468.992,34.991,423.816],"b":[1463.499,19.4,572.967],"c":[1465.569,19.943,542.342],"r":54.33088,"putt":false,"gimme":false,"done":false,"club":null,"selected":17,"surface":-101,"y":170.54},{"n":110,"h":14,"id":"BGay","side":"B","k":1,"a":[1468.992,34.991,423.816],"b":[1452.394,19.4,568.239],"c":[1455.553,20.236,537.064],"r":56.321434,"putt":false,"gimme":false,"done":false,"club":null,"selected":17,"surface":-101,"y":170.54},{"n":111,"h":14,"id":"BGay","side":"B","k":2,"a":[1468.992,34.991,423.816],"b":[1452.394,19.4,568.239],"c":[1454.441,21.697,531.795],"r":61.29535,"putt":false,"gimme":false,"done":false,"club":null,"selected":25,"surface":-102,"y":170.54},{"n":112,"h":14,"id":"BGay","side":"B","k":3,"a":[1454.441,21.697,531.795],"b":[1441.243,20.73,596.921],"c":[1440.822,20.75,598.335],"r":6.90194845,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":74.28},{"n":113,"h":14,"id":"MT","side":"A","k":3,"a":[1466.257,20.876,535.095],"b":[1449.285,20.86,593.897],"c":[1448.491,20.884,595.793],"r":5.83951044,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":69.16},{"n":114,"h":14,"id":"CK","side":"A","k":3,"a":[1437.704,19.902,537.995],"b":[1444.015,20.828,603.478],"c":[1444.013,20.869,605.372],"r":13.2049456,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":74.01},{"n":115,"h":14,"id":"RK","side":"B","k":2,"a":[1469.678,19.604,578.996],"b":[1434.465,20.705,593.766],"c":[1432.951,20.76,595.711],"r":11.5291557,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":44.15},{"n":116,"h":14,"id":"CK","side":"A","k":4,"a":[1444.013,20.869,605.372],"b":null,"c":[1443.912,20.729,590.632],"r":1.54773176,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":16.12},{"n":117,"h":14,"id":"RK","side":"B","k":3,"a":[1432.952,20.76,595.711],"b":[1435.213,20.524,594.976],"c":[1436.47,20.577,594.673],"r":7.86099958,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":2,"y":4.02},{"n":118,"h":14,"id":"RK","side":"B","k":4,"a":[1436.469,20.579,594.673],"b":null,"c":[1443.51,20.735,591.889],"r":0.525817037,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":8.28},{"n":119,"h":14,"id":"RK","side":"B","k":5,"a":[1443.51,20.735,591.889],"b":null,"c":[1443.922,20.567,592.171],"r":0.525817037,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.58},{"n":120,"h":14,"id":"BGay","side":"B","k":4,"a":[1440.822,20.75,598.335],"b":null,"c":[1444.12,20.739,591.542],"r":0.6810234,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":8.26,"beforeGimme":true},{"n":121,"h":14,"id":"BGay","side":"B","k":5,"a":[1444.12,20.739,591.542],"b":null,"c":[1443.922,20.567,592.171],"r":0.6810234,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.74},{"n":122,"h":14,"id":"MT","side":"A","k":4,"a":[1448.491,20.883,595.793],"b":null,"c":[1442.604,20.73,591.164],"r":1.66625965,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":8.19,"beforeGimme":true},{"n":123,"h":14,"id":"MT","side":"A","k":5,"a":[1442.604,20.73,591.164],"b":null,"c":[1443.922,20.64,592.171],"r":1.66625965,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":1.8222437117235346,"confirmedMake":true},{"n":124,"h":14,"id":"CK","side":"A","k":5,"a":[1443.912,20.728,590.631],"b":null,"c":[1443.922,20.64,592.171],"r":1.54773176,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":1.6926200349956255,"confirmedMake":true},{"n":125,"h":15,"id":"RK","side":"B","k":1,"a":[1412.364,20.681,597.908],"b":[1252.05,22.381,642.315],"c":[1238.287,21.571,658.584],"r":340.010864,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":201.61},{"n":126,"h":15,"id":"CK","side":"A","k":1,"a":[1454.167,21.735,528.148],"b":[1231.572,24.079,624.801],"c":[1214.718,23.509,642.037],"r":318.655426,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":289.98},{"n":127,"h":15,"id":"MT","side":"A","k":1,"a":[1412.364,20.681,597.908],"b":[1232.497,22.637,645.212],"c":[1213.089,22.227,659.037],"r":314.885345,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":227.96},{"n":128,"h":15,"id":"BGay","side":"B","k":1,"a":[1412.364,20.681,597.908],"b":[1299.347,23.55,582.172],"c":[1283.282,20.228,652.313],"r":385.425629,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":153.19},{"n":129,"h":15,"id":"BGay","side":"B","k":2,"a":[1283.282,20.227,652.313],"b":[1159.516,22.484,669.622],"c":[1153.96,22.094,671.815],"r":254.889252,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":143.04},{"n":130,"h":15,"id":"RK","side":"B","k":2,"a":[1238.287,21.571,658.583],"b":[1090.612,23.653,670.061],"c":[1084.769,23.109,672.741],"r":185.91568,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":168.61},{"n":131,"h":15,"id":"CK","side":"A","k":2,"a":[1214.718,23.504,642.037],"b":[1007.589,29.763,627.133],"c":[1000.276,30.464,628.293],"r":118.496025,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":235.12},{"n":132,"h":15,"id":"MT","side":"A","k":2,"a":[1213.089,22.227,659.037],"b":[1064.43,26.201,633.282],"c":[1036.67,27.544,631.378],"r":149.3418,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":195.38},{"n":133,"h":15,"id":"BGay","side":"B","k":3,"a":[1153.96,22.094,671.815],"b":[1043.944,26.374,647.847],"c":[1038.962,26.345,649.485],"r":145.259308,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":128.2},{"n":134,"h":15,"id":"RK","side":"B","k":3,"a":[1084.769,23.108,672.741],"b":[1004.162,23.423,715.137],"c":[1003.609,23.492,716.489],"r":106.945122,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":1,"y":100.83},{"n":135,"h":15,"id":"MT","side":"A","k":3,"a":[1036.669,27.541,631.377],"b":[974.17,29.143,656.62],"c":[955.147,29.708,671.313],"r":58.7497444,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":2,"y":99.31},{"n":136,"h":15,"id":"BGay","side":"B","k":4,"a":[1038.962,26.34,649.485],"b":[919.395,28.811,704.12],"c":[917.956,28.297,709.416],"r":25.7657623,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":11,"y":147.69},{"n":137,"h":15,"id":"CK","side":"A","k":3,"a":[1000.276,30.463,628.293],"b":[962.795,31.436,651.711],"c":[963.953,30.421,654.123],"r":74.053,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":3,"y":48.74},{"n":138,"h":15,"id":"RK","side":"B","k":4,"a":[1003.609,23.492,716.489],"b":[933.323,26.676,712.888],"c":[932.905,26.721,713.043],"r":39.7853355,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":11,"y":77.49},{"n":139,"h":15,"id":"CK","side":"A","k":4,"a":[963.953,30.42,654.123],"b":[909.677,32.544,686.922],"c":[904.946,32.97,690.065],"r":5.082515,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":75.61},{"n":140,"h":15,"id":"MT","side":"A","k":4,"a":[955.147,29.704,671.313],"b":[906.661,32.867,690.139],"c":[905.515,32.952,690.389],"r":5.55867147,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":58.26},{"n":141,"h":15,"id":"RK","side":"B","k":5,"a":[932.905,26.72,713.043],"b":[890.88,33.613,684.206],"c":[894.734,33.39,687.113],"r":6.902411,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":50.99},{"n":142,"h":15,"id":"BGay","side":"B","k":5,"a":[917.956,28.297,709.416],"b":[908.589,31.663,699.45],"c":[910.552,30.211,701.198],"r":14.56682,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":3,"y":12.28},{"n":143,"h":15,"id":"BGay","side":"B","k":6,"a":[910.553,30.209,701.198],"b":[901.163,33.128,691.973],"c":[898.945,33.188,688.837],"r":2.87615657,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":18.83},{"n":144,"h":15,"id":"RK","side":"B","k":6,"a":[894.733,33.388,687.113],"b":null,"c":[902.395,33.115,691.805],"r":2.35642457,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":9.83},{"n":145,"h":15,"id":"MT","side":"A","k":5,"a":[905.515,32.954,690.389],"b":null,"c":[901.363,33.136,691.259],"r":1.32492661,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.64},{"n":146,"h":15,"id":"MT","side":"A","k":6,"a":[901.363,33.136,691.259],"b":null,"c":[900.064,32.995,691.48],"r":1.32492661,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.45},{"n":147,"h":15,"id":"CK","side":"A","k":5,"a":[904.946,32.973,690.065],"b":null,"c":[900.064,33.068,691.48],"r":5.082515,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":5.558305993000875,"confirmedMake":true},{"n":148,"h":15,"id":"BGay","side":"B","k":7,"a":[898.945,33.187,688.837],"b":null,"c":[901.048,33.16,692.739],"r":1.60636187,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.85,"beforeGimme":true},{"n":149,"h":15,"id":"RK","side":"B","k":7,"a":[902.395,33.113,691.805],"b":null,"c":[900.064,33.068,691.48],"r":2.35642457,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.577017246281715,"confirmedMake":true},{"n":150,"h":15,"id":"BGay","side":"B","k":8,"a":[901.048,33.159,692.739],"b":null,"c":[900.064,33.068,691.48],"r":1.60636187,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":1.7567387029746282,"confirmedMake":true},{"n":151,"h":17,"id":"CK","side":"A","k":1,"a":[1375.479,22.228,713.61],"b":[1190.12,24.064,796.012],"c":[1187.3,23.272,807.285],"r":154.255341,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":229.89},{"n":152,"h":17,"id":"MT","side":"A","k":1,"a":[1325.04,22.064,747.98],"b":[1168.296,25.837,844.48],"c":[1149.914,26.358,852.343],"r":96.05648,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":223},{"n":153,"h":17,"id":"RK","side":"B","k":1,"a":[1325.04,22.064,747.98],"b":[1195.614,25.467,875.999],"c":[1196.202,25.481,876.846],"r":124.571289,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":199.32},{"n":154,"h":17,"id":"BGay","side":"B","k":1,"a":[1325.04,22.064,747.98],"b":[1201.812,24.404,818.794],"c":[1200.472,24.346,819.185],"r":156.160187,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":11,"y":156.93},{"n":155,"h":17,"id":"BGay","side":"B","k":2,"a":[1200.472,24.346,819.185],"b":[1113.959,30.396,903.421],"c":[1112.463,30.771,905.471],"r":35.9476128,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":1,"y":134.97},{"n":156,"h":17,"id":"CK","side":"A","k":2,"a":[1187.299,23.271,807.285],"b":[1079.523,29.765,900.324],"c":[1078.793,29.847,901.148],"r":14.8601131,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":11,"y":157.07},{"n":157,"h":17,"id":"RK","side":"B","k":2,"a":[1196.202,25.481,876.846],"b":[1187.121,30.428,878.376],"c":[1144.052,20.116,964.041],"r":null,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":1,"y":111.27},{"n":158,"h":17,"id":"RK","side":"B","k":3,"a":[1196.202,25.481,876.846],"b":[1187.121,30.428,878.376],"c":[1196.202,25.481,876.846],"r":124.5713,"putt":false,"gimme":false,"done":false,"club":null,"selected":21,"surface":-103,"y":111.27},{"n":159,"h":17,"id":"RK","side":"B","k":4,"a":[1196.202,25.481,876.846],"b":[1104.595,31.406,915.46],"c":[1095.088,30.057,914.925],"r":17.1275654,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":11,"y":118.27},{"n":160,"h":17,"id":"MT","side":"A","k":2,"a":[1149.914,26.359,852.343],"b":[1060.557,31.905,912.198],"c":[1054.184,31.871,915.499],"r":23.8853836,"putt":false,"gimme":false,"done":false,"club":"GW","selected":23,"surface":12,"y":125.57},{"n":161,"h":17,"id":"BGay","side":"B","k":3,"a":[1112.463,30.771,905.471],"b":[1075.786,31.955,917.227],"c":[1074.217,32.038,917.671],"r":4.261646,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":43.93},{"n":162,"h":17,"id":"MT","side":"A","k":3,"a":[1054.183,31.871,915.5],"b":[1096.458,30.321,917.297],"c":[1097.224,30.359,917.07],"r":19.2418861,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":47.13},{"n":163,"h":17,"id":"MT","side":"A","k":4,"a":[1097.224,30.359,917.07],"b":[1072.704,32.104,918.146],"c":[1069.123,32.252,917.877],"r":9.180802,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":30.81},{"n":164,"h":17,"id":"RK","side":"B","k":5,"a":[1095.088,30.057,914.925],"b":[1079.469,31.792,914.899],"c":[1074.044,32.008,914.484],"r":4.265785,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":23.12},{"n":165,"h":17,"id":"CK","side":"A","k":3,"a":[1078.792,29.847,901.148],"b":[1077.782,31.844,911.952],"c":[1078.078,32.013,918.881],"r":3.02342582,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":19.55},{"n":166,"h":17,"id":"MT","side":"A","k":5,"a":[1069.123,32.25,917.877],"b":null,"c":[1079.855,31.811,914.988],"r":1.99956107,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":12.16},{"n":167,"h":17,"id":"RK","side":"B","k":6,"a":[1074.044,32.009,914.484],"b":null,"c":[1079.373,31.832,915.489],"r":1.36953139,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.93},{"n":168,"h":17,"id":"RK","side":"B","k":7,"a":[1079.373,31.832,915.489],"b":null,"c":[1078.066,31.7,915.874],"r":1.36953139,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.5},{"n":169,"h":17,"id":"BGay","side":"B","k":4,"a":[1074.217,32.04,917.671],"b":null,"c":[1078.066,31.773,915.874],"r":4.261646,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":4.660592738407699,"confirmedMake":true},{"n":170,"h":17,"id":"CK","side":"A","k":4,"a":[1078.078,32.01,918.881],"b":null,"c":[1078.657,31.828,914.535],"r":1.46936679,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.8,"beforeGimme":true},{"n":171,"h":17,"id":"CK","side":"A","k":5,"a":[1078.657,31.828,914.535],"b":null,"c":[1078.066,31.7,915.874],"r":1.46936679,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.61},{"n":172,"h":17,"id":"MT","side":"A","k":6,"a":[1079.855,31.809,914.988],"b":null,"c":[1078.066,31.773,915.874],"r":1.99956107,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.1867465769903762,"confirmedMake":true},{"n":173,"h":18,"id":"BGay","side":"B","k":1,"a":[1054.727,33.89,942.185],"b":[913.026,20.287,1044.945],"c":[911.717,19.236,1066.713],"r":205.324554,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":208},{"n":174,"h":18,"id":"CK","side":"A","k":1,"a":[1104.353,30.146,933.743],"b":[900.784,17.02,1099.819],"c":[897.22,16.993,1104.89],"r":168.910217,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":294.2},{"n":175,"h":18,"id":"MT","side":"A","k":1,"a":[1053.747,33.89,940.921],"b":[923.15,20.835,1089.765],"c":[1014.604,15.074,1029.796],"r":307.730682,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":-105,"y":294.2},{"n":176,"h":18,"id":"RK","side":"B","k":1,"a":[1053.747,33.89,940.921],"b":[863.219,19.989,1084.98],"c":[846.357,18.559,1110.203],"r":129.33374,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":293.25},{"n":177,"h":18,"id":"MT","side":"A","k":3,"a":[1019.436,17.028,1026.24],"b":[901.943,18.833,1077.156],"c":[900.076,18.477,1083.473],"r":185.278259,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":144.77},{"n":178,"h":18,"id":"BGay","side":"B","k":2,"a":[911.717,19.231,1066.714],"b":[825.322,17.198,1137.682],"c":[821.832,17.254,1141.044],"r":89.97504,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":127.57},{"n":179,"h":18,"id":"MT","side":"A","k":4,"a":[900.076,18.476,1083.474],"b":[778.161,20.621,1185.827],"c":[767.624,20.44,1201.36],"r":10.8017855,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":5,"y":193.93},{"n":180,"h":18,"id":"CK","side":"A","k":2,"a":[897.22,16.993,1104.89],"b":[831.345,16.787,1152.914],"c":[830.251,16.828,1154.057],"r":86.11541,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":1,"y":90.86},{"n":181,"h":18,"id":"RK","side":"B","k":2,"a":[846.357,18.556,1110.203],"b":[768.046,20.407,1201.176],"c":[767.593,20.435,1202.966],"r":9.198891,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":5,"y":133.1},{"n":182,"h":18,"id":"BGay","side":"B","k":3,"a":[821.831,17.254,1141.044],"b":[762.404,20.596,1205.481],"c":[761.628,20.663,1206.69],"r":7.482504,"putt":false,"gimme":false,"done":false,"club":"SW","selected":24,"surface":5,"y":97.48},{"n":183,"h":18,"id":"CK","side":"A","k":3,"a":[830.251,16.828,1154.057],"b":[760.049,20.942,1216.454],"c":[756.338,21.204,1219.544],"r":12.8175392,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":108.1},{"n":184,"h":18,"id":"CK","side":"A","k":4,"a":[756.337,21.204,1219.544],"b":[760.312,20.931,1216.427],"c":[767.818,20.56,1210.17],"r":2.22592735,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":16.22},{"n":185,"h":18,"id":"MT","side":"A","k":5,"a":[767.624,20.439,1201.36],"b":null,"c":[767.191,20.572,1210.232],"r":1.94700372,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":9.72},{"n":186,"h":18,"id":"RK","side":"B","k":3,"a":[767.593,20.434,1202.966],"b":null,"c":[767.497,20.608,1212.051],"r":0.755213261,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":9.94},{"n":187,"h":18,"id":"RK","side":"B","k":4,"a":[767.497,20.608,1212.051],"b":null,"c":[766.764,20.446,1212.127],"r":0.755213261,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.83},{"n":188,"h":18,"id":"BGay","side":"B","k":4,"a":[761.628,20.663,1206.69],"b":null,"c":[767.956,20.615,1212.457],"r":1.24848068,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":9.36,"beforeGimme":true},{"n":189,"h":18,"id":"BGay","side":"B","k":5,"a":[767.956,20.615,1212.457],"b":null,"c":[766.764,20.446,1212.127],"r":1.24848068,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.37},{"n":190,"h":18,"id":"CK","side":"A","k":5,"a":[767.818,20.559,1210.17],"b":null,"c":[766.72,20.63,1212.646],"r":0.552196145,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.96,"beforeGimme":true},{"n":191,"h":18,"id":"CK","side":"A","k":6,"a":[766.72,20.63,1212.646],"b":null,"c":[766.764,20.446,1212.127],"r":0.552196145,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.6},{"n":192,"h":18,"id":"MT","side":"A","k":6,"a":[767.191,20.572,1210.232],"b":null,"c":[766.653,20.631,1212.644],"r":0.5597782,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.7,"beforeGimme":true},{"n":193,"h":18,"id":"MT","side":"A","k":7,"a":[766.653,20.631,1212.644],"b":null,"c":[766.764,20.446,1212.127],"r":0.5597782,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.61}],"ok":true},"W5B-2":{"shots":[{"n":1,"h":2,"id":"CG","side":"A","k":1,"a":[505.93,18.059,1464.095],"b":[442.903,23.474,1324.814],"c":[439.705,23.469,1320.67],"r":171.036392,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":11,"y":172.86},{"n":2,"h":2,"id":"MB","side":"A","k":1,"a":[507.129,18.059,1471.571],"b":[469.956,24.36,1288.97],"c":[466.576,24.962,1276.522],"r":137.590759,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":2,"y":218},{"n":3,"h":2,"id":"MP","side":"B","k":1,"a":[505.93,18.059,1464.095],"b":[465.971,22.98,1319.784],"c":[457.646,24.067,1303.259],"r":158.891815,"putt":false,"gimme":false,"done":false,"club":null,"selected":0,"surface":2,"y":183.76},{"n":4,"h":2,"id":"DP","side":"B","k":1,"a":[505.93,18.059,1464.095],"b":[511.025,23.188,1285.186],"c":[512.258,23.363,1278.488],"r":164.527969,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":203.18},{"n":5,"h":2,"id":"CG","side":"A","k":2,"a":[439.705,23.469,1320.671],"b":[452.839,25.669,1264.418],"c":[453.721,25.844,1260.395],"r":117.533287,"putt":false,"gimme":false,"done":false,"club":"I5","selected":17,"surface":2,"y":67.73},{"n":6,"h":2,"id":"DP","side":"B","k":2,"a":[512.258,23.363,1278.489],"b":[444.54,29.496,1203.253],"c":[446.265,28.251,1208.755],"r":68.84215,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":11,"y":105.13},{"n":7,"h":2,"id":"MP","side":"B","k":2,"a":[457.646,24.069,1303.259],"b":[428.096,35.821,1170.399],"c":[422.799,36.452,1156.323],"r":16.9175949,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":5,"y":165.7},{"n":8,"h":2,"id":"MB","side":"A","k":2,"a":[466.576,24.964,1276.522],"b":[396.488,35.532,1181.085],"c":[395.946,35.612,1180.401],"r":28.7891579,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":11,"y":130.97},{"n":9,"h":2,"id":"CG","side":"A","k":3,"a":[453.721,25.846,1260.395],"b":[420.602,35.788,1171.534],"c":[420.301,35.804,1171.885],"r":23.240881,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":5,"y":104.04},{"n":10,"h":2,"id":"DP","side":"B","k":3,"a":[446.265,28.251,1208.756],"b":[408.134,36.918,1166.863],"c":[405.707,37.193,1163.817],"r":10.3257027,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":66.92},{"n":11,"h":2,"id":"MB","side":"A","k":3,"a":[395.946,35.612,1180.401],"b":[411.124,36.874,1152.471],"c":[412.023,36.872,1151.417],"r":6.2569356,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":36.27},{"n":12,"h":2,"id":"CG","side":"A","k":4,"a":[420.301,35.802,1171.885],"b":null,"c":[417.86,36.31,1162.225],"r":14.6342344,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":10.91},{"n":13,"h":2,"id":"MP","side":"B","k":3,"a":[422.799,36.452,1156.323],"b":null,"c":[409.414,36.982,1155.183],"r":3.69426918,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":14.7},{"n":14,"h":2,"id":"CG","side":"A","k":5,"a":[417.86,36.307,1162.225],"b":null,"c":[408.901,37.011,1155.899],"r":3.66850638,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":12.02},{"n":15,"h":2,"id":"DP","side":"B","k":4,"a":[405.706,37.193,1163.817],"b":[404.946,37.198,1160.309],"c":[405.857,37.092,1152.914],"r":0.668373466,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":11.92},{"n":16,"h":2,"id":"DP","side":"B","k":5,"a":[405.857,37.092,1152.914],"b":[404.946,37.198,1160.309],"c":[406.124,36.923,1153.503],"r":0.668373466,"putt":false,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.73},{"n":17,"h":2,"id":"MB","side":"A","k":4,"a":[412.023,36.87,1151.417],"b":null,"c":[405.605,37.099,1153.244],"r":0.6064165,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.3,"beforeGimme":true},{"n":18,"h":2,"id":"MB","side":"A","k":5,"a":[405.605,37.099,1153.244],"b":null,"c":[406.124,36.923,1153.503],"r":0.6064165,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.66},{"n":19,"h":2,"id":"MP","side":"B","k":4,"a":[409.414,36.985,1155.183],"b":null,"c":[405.011,37.097,1152.958],"r":1.25211656,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.4,"beforeGimme":true},{"n":20,"h":2,"id":"MP","side":"B","k":5,"a":[405.011,37.097,1152.958],"b":null,"c":[406.124,36.923,1153.503],"r":1.25211656,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.37},{"n":21,"h":2,"id":"CG","side":"A","k":6,"a":[408.901,37.009,1155.899],"b":null,"c":[404.654,37.061,1151.763],"r":2.28217244,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":6.48,"beforeGimme":true},{"n":22,"h":2,"id":"CG","side":"A","k":7,"a":[404.654,37.059,1151.763],"b":null,"c":[406.305,37.092,1153.313],"r":2.28217244,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.4958141294838145,"confirmedMake":true},{"n":23,"h":6,"id":"MB","side":"A","k":1,"a":[654.473,35.749,924.022],"b":[577.334,36.414,846.782],"c":[570.671,36.626,845.537],"r":209.919632,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":3,"y":125.57},{"n":24,"h":6,"id":"MP","side":"B","k":1,"a":[642.293,35.705,910.675],"b":[609.55,39.178,839.154],"c":[609.557,39.135,837.251],"r":246.554443,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":88},{"n":25,"h":6,"id":"DP","side":"B","k":1,"a":[642.293,35.705,910.675],"b":[544.746,39.469,790.28],"c":[534.745,38.319,768.605],"r":171.6937,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":194.89},{"n":26,"h":6,"id":"CG","side":"A","k":1,"a":[641.503,35.705,911.579],"b":[537.832,34.862,845.813],"c":[536.474,34.809,845.904],"r":176.884552,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":11,"y":135.47},{"n":27,"h":6,"id":"MP","side":"B","k":2,"a":[609.557,39.135,837.251],"b":[498.492,37.248,810.206],"c":[495.114,37.119,811.947],"r":129.883926,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":128.2},{"n":28,"h":6,"id":"MB","side":"A","k":2,"a":[570.671,36.624,845.537],"b":[483.895,35.855,823.447],"c":[482.135,34.262,830.488],"r":120.509575,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":98.25},{"n":29,"h":6,"id":"CG","side":"A","k":2,"a":[536.474,34.809,845.905],"b":[448.028,40.404,810.307],"c":[443.961,40.597,809.589],"r":78.69903,"putt":false,"gimme":false,"done":false,"club":"I4","selected":16,"surface":2,"y":108.87},{"n":30,"h":6,"id":"DP","side":"B","k":2,"a":[534.746,38.319,768.605],"b":[396.221,41.349,799.948],"c":[373.441,41.892,799.481],"r":7.53096962,"putt":false,"gimme":false,"done":false,"club":"I5","selected":17,"surface":2,"y":179.65},{"n":31,"h":6,"id":"MP","side":"B","k":3,"a":[495.114,37.119,811.947],"b":[405.315,41.929,808.293],"c":[383.16,41.334,797.607],"r":17.376049,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":1,"y":123.52},{"n":32,"h":6,"id":"MB","side":"A","k":3,"a":[482.135,34.262,830.488],"b":[360.824,42.303,795.463],"c":[353.574,42.555,794.083],"r":13.5231571,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":5,"y":146.41},{"n":33,"h":6,"id":"CG","side":"A","k":3,"a":[443.96,40.6,809.59],"b":[350.544,42.624,797.121],"c":[349.846,42.677,797.339],"r":16.236311,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":103.82},{"n":34,"h":6,"id":"MP","side":"B","k":4,"a":[383.16,41.334,797.606],"b":[366.215,42.154,797.637],"c":[360.761,42.327,797.606],"r":5.528973,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":24.52},{"n":35,"h":6,"id":"CG","side":"A","k":4,"a":[349.846,42.675,797.339],"b":null,"c":[363.575,42.259,798.309],"r":2.67629528,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":15.06},{"n":36,"h":6,"id":"MB","side":"A","k":4,"a":[353.574,42.555,794.083],"b":null,"c":[366.931,42.186,799.735],"r":1.03985476,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":15.87},{"n":37,"h":6,"id":"MB","side":"A","k":5,"a":[366.931,42.186,799.735],"b":null,"c":[365.912,42.035,799.593],"r":1.03985476,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.14},{"n":38,"h":6,"id":"DP","side":"B","k":3,"a":[373.441,41.893,799.481],"b":null,"c":[366.741,42.189,799.777],"r":0.862712443,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.34,"beforeGimme":true},{"n":39,"h":6,"id":"DP","side":"B","k":4,"a":[366.741,42.189,799.777],"b":null,"c":[365.912,42.035,799.593],"r":0.862712443,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.94},{"n":40,"h":6,"id":"MP","side":"B","k":5,"a":[360.761,42.329,797.606],"b":null,"c":[367.403,42.168,799.44],"r":1.50493515,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.54,"beforeGimme":true},{"n":41,"h":6,"id":"MP","side":"B","k":6,"a":[367.403,42.168,799.44],"b":null,"c":[365.912,42.035,799.593],"r":1.50493515,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.65},{"n":42,"h":6,"id":"CG","side":"A","k":5,"a":[363.575,42.257,798.309],"b":null,"c":[367.209,42.181,799.9],"r":1.34083164,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.34,"beforeGimme":true},{"n":43,"h":6,"id":"CG","side":"A","k":6,"a":[367.209,42.181,799.9],"b":null,"c":[365.912,42.035,799.593],"r":1.34083164,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.47},{"n":44,"h":7,"id":"DP","side":"B","k":1,"a":[374.676,40.712,765.913],"b":[541.577,39.026,735.933],"c":[558.84,38.829,736.393],"r":333.098175,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":203.99},{"n":45,"h":7,"id":"MB","side":"A","k":1,"a":[339.46,40.969,750.323],"b":[519.78,39.294,702.613],"c":[538.139,39.622,695.254],"r":331.257,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":225.47},{"n":46,"h":7,"id":"MP","side":"B","k":1,"a":[374.676,40.712,765.913],"b":[519.515,39.329,693.824],"c":[531.465,39.605,684.691],"r":333.067566,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":193.11},{"n":47,"h":7,"id":"CG","side":"A","k":1,"a":[374.125,40.712,764.41],"b":[517.7,38.93,726.621],"c":[523.793,38.997,724.078],"r":357.01416,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":169.53},{"n":48,"h":7,"id":"CG","side":"A","k":2,"a":[523.793,38.997,724.078],"b":[652.711,38.461,663.717],"c":[653.973,38.569,662.947],"r":213.556763,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":157.28},{"n":49,"h":7,"id":"DP","side":"B","k":2,"a":[558.84,38.829,736.393],"b":[651.649,40.874,635.853],"c":[655.059,41.262,632.739],"r":198.992813,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":3,"y":154.69},{"n":50,"h":7,"id":"MP","side":"B","k":2,"a":[531.465,39.605,684.69],"b":[654.94,38.354,668.723],"c":[658.094,38.444,668.698],"r":213.021225,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":139.59},{"n":51,"h":7,"id":"MB","side":"A","k":2,"a":[538.139,39.623,695.254],"b":[719.204,39.256,696.661],"c":[741.078,36.379,701.242],"r":175.559738,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":3,"y":222.06},{"n":52,"h":7,"id":"CG","side":"A","k":3,"a":[653.973,38.569,662.947],"b":[764.762,41.263,611.594],"c":[770.231,41.257,607.911],"r":86.12051,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":140.7},{"n":53,"h":7,"id":"MP","side":"B","k":3,"a":[658.094,38.444,668.698],"b":[741.091,41.171,596.619],"c":[758.28,41.094,576.167],"r":82.74088,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":149.17},{"n":54,"h":7,"id":"DP","side":"B","k":3,"a":[655.059,41.262,632.739],"b":[702.869,41.764,608.931],"c":[730.482,41.276,594.481],"r":114.771576,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":2,"y":92.49},{"n":55,"h":7,"id":"MB","side":"A","k":3,"a":[741.078,36.379,701.243],"b":[768.272,40.718,650.057],"c":[767.964,40.567,645.564],"r":114.5491,"putt":false,"gimme":false,"done":false,"club":"I4","selected":16,"surface":11,"y":67.77},{"n":56,"h":7,"id":"DP","side":"B","k":4,"a":[730.482,41.275,594.481],"b":[836.114,40.046,533.521],"c":[837.121,40.184,533.058],"r":22.1997337,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":11,"y":134.59},{"n":57,"h":7,"id":"MB","side":"A","k":4,"a":[767.964,40.567,645.564],"b":[807.81,41.792,553.671],"c":[807.008,41.758,552.668],"r":31.4010429,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":1,"y":110.21},{"n":58,"h":7,"id":"CG","side":"A","k":4,"a":[770.231,41.257,607.911],"b":[836.644,42.021,566.572],"c":[839.933,42.109,565.205],"r":10.1727762,"putt":false,"gimme":false,"done":false,"club":"SW","selected":24,"surface":1,"y":89.4},{"n":59,"h":7,"id":"MP","side":"B","k":4,"a":[758.28,41.094,576.167],"b":[828.814,41.676,550.611],"c":[829.685,41.714,550.005],"r":10.0512428,"putt":false,"gimme":false,"done":false,"club":"SW","selected":24,"surface":5,"y":83.17},{"n":60,"h":7,"id":"MB","side":"A","k":5,"a":[807.008,41.752,552.668],"b":[820.379,41.663,553.391],"c":[830.927,41.718,554.306],"r":7.432442,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":26.22},{"n":61,"h":7,"id":"DP","side":"B","k":5,"a":[837.121,40.183,533.058],"b":[837.546,41.803,547.677],"c":[836.94,42.071,566.072],"r":10.9931383,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":36.16},{"n":62,"h":7,"id":"DP","side":"B","k":6,"a":[836.94,42.071,566.072],"b":[838.08,42.104,561.715],"c":[838.424,41.971,553.593],"r":1.5883081,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":13.74},{"n":63,"h":7,"id":"CG","side":"A","k":5,"a":[839.933,42.109,565.205],"b":[839.633,42.067,559.219],"c":[838.564,41.981,551.636],"r":3.54551864,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":14.92},{"n":64,"h":7,"id":"MP","side":"B","k":5,"a":[829.685,41.715,550.005],"b":null,"c":[837.664,41.953,554.589],"r":0.880372345,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":10.07},{"n":65,"h":7,"id":"MP","side":"B","k":6,"a":[837.664,41.953,554.589],"b":null,"c":[838.309,41.796,555.167],"r":0.880372345,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.96},{"n":66,"h":7,"id":"MB","side":"A","k":6,"a":[830.927,41.719,554.306],"b":null,"c":[837.58,41.952,554.943],"r":0.7785407,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.31,"beforeGimme":true},{"n":67,"h":7,"id":"MB","side":"A","k":7,"a":[837.58,41.952,554.943],"b":null,"c":[838.309,41.796,555.167],"r":0.7785407,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.85},{"n":68,"h":7,"id":"CG","side":"A","k":6,"a":[838.564,41.98,551.636],"b":null,"c":[838.596,41.976,554.811],"r":0.491594374,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.47,"beforeGimme":true},{"n":69,"h":7,"id":"CG","side":"A","k":7,"a":[838.596,41.976,554.811],"b":null,"c":[838.309,41.796,555.167],"r":0.491594374,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.54},{"n":70,"h":7,"id":"DP","side":"B","k":7,"a":[838.424,41.971,553.593],"b":null,"c":[838.062,41.982,556.328],"r":1.20069551,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.02,"beforeGimme":true},{"n":71,"h":7,"id":"DP","side":"B","k":8,"a":[838.062,41.982,556.328],"b":null,"c":[838.309,41.796,555.167],"r":1.20069551,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.31},{"n":72,"h":10,"id":"MP","side":"B","k":1,"a":[914.939,35.829,964.006],"b":[1006.722,31.108,928.212],"c":[1010.869,31.443,929.414],"r":18.64739,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":1,"y":111.63},{"n":73,"h":10,"id":"MB","side":"A","k":1,"a":[907.761,35.829,983.351],"b":[1016.27,31.147,919.788],"c":[1016.618,30.739,917.806],"r":20.4636459,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":11,"y":139.07},{"n":74,"h":10,"id":"CG","side":"A","k":1,"a":[914.939,35.829,964.006],"b":[999.375,30.192,933.033],"c":[1000.994,30.357,933.009],"r":27.9794464,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":3,"y":100.21},{"n":75,"h":10,"id":"DP","side":"B","k":1,"a":[914.939,35.829,964.006],"b":[1017.552,31.889,934.672],"c":[1019.03,31.981,934.719],"r":9.891285,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":5,"y":118.33},{"n":76,"h":10,"id":"CG","side":"A","k":2,"a":[1000.993,30.357,933.009],"b":[1024.302,32.057,935.18],"c":[1029.904,32.197,936.049],"r":2.180694,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":31.86},{"n":77,"h":10,"id":"MB","side":"A","k":2,"a":[1016.618,30.738,917.806],"b":[1025.231,32.234,927.207],"c":[1027.923,32.15,932.841],"r":1.623538,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":20.63},{"n":78,"h":10,"id":"MP","side":"B","k":2,"a":[1010.869,31.442,929.414],"b":[1026.202,32.088,934.657],"c":[1029.588,32.183,936.043],"r":2.04769158,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":21.73},{"n":79,"h":10,"id":"DP","side":"B","k":2,"a":[1019.03,31.982,934.719],"b":null,"c":[1028.295,32.146,934.039],"r":0.635872066,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":10.16},{"n":80,"h":10,"id":"DP","side":"B","k":3,"a":[1028.295,32.146,934.039],"b":null,"c":[1028.904,31.983,934.124],"r":0.635872066,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.7},{"n":81,"h":10,"id":"CG","side":"A","k":3,"a":[1029.904,32.198,936.049],"b":null,"c":[1028.904,32.056,934.124],"r":2.180694,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.384835958005249,"confirmedMake":true},{"n":82,"h":10,"id":"MP","side":"B","k":3,"a":[1029.588,32.185,936.043],"b":null,"c":[1028.467,32.151,934.209],"r":0.475986838,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.35,"beforeGimme":true},{"n":83,"h":10,"id":"MP","side":"B","k":4,"a":[1028.467,32.151,934.209],"b":null,"c":[1028.904,31.983,934.124],"r":0.475986838,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.52},{"n":84,"h":10,"id":"MB","side":"A","k":3,"a":[1027.923,32.149,932.841],"b":null,"c":[1028.904,32.056,934.124],"r":1.623538,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":1.7755227471566053,"confirmedMake":true},{"n":85,"h":11,"id":"MB","side":"A","k":1,"a":[1048.581,31.866,907.491],"b":[879.156,26.19,779.059],"c":[867.077,27.247,771.486],"r":133.7837,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":248.09},{"n":86,"h":11,"id":"CG","side":"A","k":1,"a":[1040.814,31.866,902.594],"b":[895.242,27.211,788.456],"c":[869.824,27.321,769.104],"r":136.525391,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":237.29},{"n":87,"h":11,"id":"DP","side":"B","k":1,"a":[1040.814,31.866,902.594],"b":[868.8,29.214,836.088],"c":[859.021,28.687,831.613],"r":139.889175,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":213.46},{"n":88,"h":11,"id":"MP","side":"B","k":1,"a":[1040.814,31.866,902.594],"b":[926.3,28.923,826.099],"c":[915.206,28.757,815.838],"r":187.499969,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":166.98},{"n":89,"h":11,"id":"MP","side":"B","k":2,"a":[915.206,28.755,815.838],"b":[765.562,30.647,766.772],"c":[761.366,30.865,765.744],"r":28.3582821,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":3,"y":176.95},{"n":90,"h":11,"id":"DP","side":"B","k":2,"a":[859.021,28.687,831.613],"b":[824.32,36.056,811.272],"c":[888.614,26.056,779.336],"r":155.6111,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":2,"y":65.76},{"n":91,"h":11,"id":"DP","side":"B","k":3,"a":[888.614,26.053,779.336],"b":[745.289,31.143,786.714],"c":[741.193,31.036,786.377],"r":17.9794769,"putt":false,"gimme":false,"done":false,"club":"I6","selected":18,"surface":3,"y":161.5},{"n":92,"h":11,"id":"CG","side":"A","k":2,"a":[869.824,27.321,769.104],"b":[817.975,44.054,768.575],"c":[770.607,29.763,776.555],"r":37.8185768,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":3,"y":108.84},{"n":93,"h":11,"id":"MB","side":"A","k":2,"a":[867.076,27.246,771.486],"b":[722.207,34.042,805.663],"c":[716.912,34.24,805.432],"r":38.9857445,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":1,"y":168.54},{"n":94,"h":11,"id":"MB","side":"A","k":3,"a":[716.912,34.24,805.432],"b":[721.128,32.226,774.103],"c":[726.638,31.974,761.546],"r":10.9700336,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":49.22},{"n":95,"h":11,"id":"CG","side":"A","k":3,"a":[770.607,29.763,776.555],"b":[743.591,31.217,770.122],"c":[737.275,31.521,769.762],"r":3.93291283,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":37.25},{"n":96,"h":11,"id":"MP","side":"B","k":3,"a":[761.366,30.865,765.744],"b":[748.248,30.895,768.238],"c":[743.225,31.219,771.77],"r":9.98753,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":2,"y":20.91},{"n":97,"h":11,"id":"DP","side":"B","k":4,"a":[741.194,31.035,786.377],"b":[737.757,31.199,781.22],"c":[742.553,30.304,781.926],"r":14.9449577,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":5.15},{"n":98,"h":11,"id":"DP","side":"B","k":5,"a":[742.553,30.304,781.926],"b":[739.049,31.54,778.244],"c":[738.54,31.613,777.609],"r":9.040265,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":6.6},{"n":99,"h":11,"id":"MB","side":"A","k":4,"a":[726.638,31.972,761.546],"b":null,"c":[736.163,31.54,771.974],"r":3.31402,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":15.45},{"n":100,"h":11,"id":"MP","side":"B","k":4,"a":[743.226,31.215,771.77],"b":null,"c":[736.408,31.536,770.717],"r":3.08634257,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.55},{"n":101,"h":11,"id":"DP","side":"B","k":6,"a":[738.54,31.612,777.609],"b":[736.748,31.526,774.246],"c":[734.801,31.653,767.806],"r":2.7939074,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":11.47},{"n":102,"h":11,"id":"CG","side":"A","k":4,"a":[737.275,31.518,769.762],"b":null,"c":[733.333,31.653,770.462],"r":0.3183899,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.38},{"n":103,"h":11,"id":"CG","side":"A","k":5,"a":[733.333,31.653,770.462],"b":null,"c":[733.366,31.48,770.197],"r":0.3183899,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.35},{"n":104,"h":11,"id":"MB","side":"A","k":5,"a":[736.163,31.538,771.973],"b":null,"c":[733.779,31.64,770.157],"r":0.4443176,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.28,"beforeGimme":true},{"n":105,"h":11,"id":"MB","side":"A","k":6,"a":[733.779,31.64,770.157],"b":null,"c":[733.366,31.48,770.197],"r":0.4443176,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.49},{"n":106,"h":11,"id":"MP","side":"B","k":5,"a":[736.408,31.537,770.717],"b":null,"c":[733.366,31.553,770.197],"r":3.08634257,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":3.3752652777777774,"confirmedMake":true},{"n":107,"h":11,"id":"DP","side":"B","k":7,"a":[734.801,31.654,767.806],"b":null,"c":[732.935,31.669,771.587],"r":2.7939074,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":3.0554542869641295,"confirmedMake":true},{"n":108,"h":14,"id":"CG","side":"A","k":1,"a":[1464.952,32.977,444.784],"b":[1457.289,19.4,552.454],"c":[1458.014,20.016,537.973],"r":56.0027237,"putt":false,"gimme":false,"done":false,"club":null,"selected":19,"surface":-101,"y":0},{"n":109,"h":14,"id":"MP","side":"B","k":1,"a":[1464.952,32.977,444.784],"b":[1433.628,19.4,569.87],"c":[1436.99,19.906,538.153],"r":54.46486,"putt":false,"gimme":false,"done":false,"club":null,"selected":19,"surface":-101,"y":0},{"n":110,"h":14,"id":"MB","side":"A","k":1,"a":[1468.992,34.991,423.816],"b":[1463.368,20.466,583.543],"c":[1465.566,20.652,587.086],"r":22.23365,"putt":false,"gimme":false,"done":false,"club":"I5","selected":17,"surface":1,"y":179.28},{"n":111,"h":14,"id":"DP","side":"B","k":1,"a":[1464.952,32.977,444.784],"b":[1431.291,20.126,602.207],"c":[1431.428,19.389,607.358],"r":19.7013416,"putt":false,"gimme":false,"done":false,"club":null,"selected":19,"surface":1,"y":179.28},{"n":112,"h":14,"id":"CG","side":"A","k":2,"a":[1464.952,32.977,444.784],"b":[1431.291,20.126,602.207],"c":[1458.447,21.728,526.801],"r":66.9743652,"putt":false,"gimme":false,"done":false,"club":null,"selected":25,"surface":-102,"y":179.28},{"n":113,"h":14,"id":"CG","side":"A","k":3,"a":[1458.447,21.728,526.801],"b":[1444.5,20.774,596.707],"c":[1444.472,20.799,597.737],"r":5.59836626,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":79.07},{"n":114,"h":14,"id":"MP","side":"B","k":3,"a":[1436.989,19.906,538.153],"b":[1444.548,20.775,596.785],"c":[1444.867,20.834,600.367],"r":8.255257,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":68.59},{"n":115,"h":14,"id":"MB","side":"A","k":2,"a":[1465.566,20.652,587.086],"b":[1449.801,20.844,592.049],"c":[1442.465,20.744,593.319],"r":1.86347938,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":26.17},{"n":116,"h":14,"id":"DP","side":"B","k":3,"a":[1431.427,19.389,607.358],"b":[1447.139,20.617,586.24],"c":[1447.35,19.634,580.911],"r":11.8072081,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":33.76},{"n":117,"h":14,"id":"DP","side":"B","k":4,"a":[1447.35,19.634,580.911],"b":[1446.39,20.303,584.539],"c":[1445.994,20.394,585.09],"r":7.379683,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":1,"y":4.88},{"n":118,"h":14,"id":"MP","side":"B","k":4,"a":[1444.867,20.833,600.367],"b":null,"c":[1443.264,20.734,592.053],"r":0.6893094,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":9.26},{"n":119,"h":14,"id":"MP","side":"B","k":5,"a":[1443.264,20.734,592.053],"b":null,"c":[1443.922,20.567,592.171],"r":0.6893094,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.75},{"n":120,"h":14,"id":"DP","side":"B","k":5,"a":[1445.994,20.393,585.09],"b":[1444.528,20.684,588.944],"c":[1442.179,20.749,593.986],"r":2.52280712,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":10.59},{"n":121,"h":14,"id":"CG","side":"A","k":4,"a":[1444.472,20.799,597.737],"b":null,"c":[1443.515,20.742,592.516],"r":0.5615205,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.81},{"n":122,"h":14,"id":"CG","side":"A","k":5,"a":[1443.515,20.742,592.516],"b":null,"c":[1443.922,20.567,592.171],"r":0.5615205,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.61},{"n":123,"h":14,"id":"DP","side":"B","k":6,"a":[1442.179,20.749,593.986],"b":null,"c":[1445.128,20.742,590.552],"r":2.52280712,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":2.7589754155730533,"confirmedMake":true},{"n":124,"h":14,"id":"MB","side":"A","k":3,"a":[1442.464,20.743,593.319],"b":null,"c":[1444.166,20.741,591.747],"r":0.519003,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.53,"beforeGimme":true},{"n":125,"h":14,"id":"MB","side":"A","k":4,"a":[1444.166,20.741,591.747],"b":null,"c":[1443.922,20.567,592.171],"r":0.519003,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.57},{"n":126,"h":15,"id":"MB","side":"A","k":1,"a":[1412.364,20.681,597.908],"b":[1232.658,25.459,599.207],"c":[1230.713,25.472,599.632],"r":343.2508,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":11,"y":198.73},{"n":127,"h":15,"id":"CG","side":"A","k":1,"a":[1406.772,20.681,605.427],"b":[1262.65,23.0,633.542],"c":[1249.558,21.745,651.233],"r":351.9833,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":179.08},{"n":128,"h":15,"id":"MP","side":"B","k":1,"a":[1406.772,20.681,605.427],"b":[1289.586,21.235,634.237],"c":[1266.211,20.754,655.834],"r":368.081146,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":163.31},{"n":129,"h":15,"id":"DP","side":"B","k":1,"a":[1406.772,20.681,605.427],"b":[1224.118,22.312,650.733],"c":[1205.149,21.707,664.703],"r":306.465118,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":229.83},{"n":130,"h":15,"id":"MP","side":"B","k":2,"a":[1266.211,20.753,655.834],"b":[1137.962,25.124,625.214],"c":[1114.718,26.208,626.055],"r":224.505478,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":168.95},{"n":131,"h":15,"id":"CG","side":"A","k":2,"a":[1249.558,21.742,651.233],"b":[1157.297,25.461,615.205],"c":[1151.925,25.577,614.38],"r":263.5014,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":114.2},{"n":132,"h":15,"id":"MB","side":"A","k":2,"a":[1230.714,25.472,599.632],"b":[1109.868,25.737,644.697],"c":[1102.516,25.311,653.485],"r":206.129181,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":152.07},{"n":133,"h":15,"id":"DP","side":"B","k":2,"a":[1205.149,21.707,664.703],"b":[1154.182,23.528,651.899],"c":[1086.99,25.685,641.303],"r":193.681168,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":2,"y":131.8},{"n":134,"h":15,"id":"CG","side":"A","k":3,"a":[1151.925,25.575,614.38],"b":[1037.56,26.554,646.567],"c":[1024.901,24.035,666.659],"r":127.595512,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":150.23},{"n":135,"h":15,"id":"MP","side":"B","k":3,"a":[1114.718,26.204,626.055],"b":[1039.532,26.914,640.526],"c":[974.098,25.955,682.636],"r":74.89152,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":165.77},{"n":136,"h":15,"id":"MB","side":"A","k":3,"a":[1102.516,25.307,653.485],"b":[953.64,33.448,652.17],"c":[946.784,31.638,659.965],"r":56.3715553,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":3,"y":170.6},{"n":137,"h":15,"id":"DP","side":"B","k":3,"a":[1086.99,25.68,641.303],"b":[1050.671,25.288,656.605],"c":[962.227,25.978,702.06],"r":63.4459267,"putt":false,"gimme":false,"done":false,"club":"H3","selected":8,"surface":1,"y":151.76},{"n":138,"h":15,"id":"CG","side":"A","k":4,"a":[1024.901,24.035,666.659],"b":[937.898,30.7,683.964],"c":[932.675,30.871,686.526],"r":33.05309,"putt":false,"gimme":false,"done":false,"club":"I9","selected":21,"surface":2,"y":103.44},{"n":139,"h":15,"id":"MP","side":"B","k":4,"a":[974.098,25.955,682.636],"b":[910.774,32.664,691.922],"c":[906.586,32.97,692.004],"r":6.542219,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":74.93},{"n":140,"h":15,"id":"DP","side":"B","k":4,"a":[962.227,25.977,702.06],"b":[919.75,29.474,699.318],"c":[918.491,29.463,699.334],"r":20.3396816,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":48.07},{"n":141,"h":15,"id":"MB","side":"A","k":4,"a":[946.784,31.636,659.966],"b":[896.536,33.253,692.25],"c":[894.863,33.317,693.901],"r":5.746662,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":67.86},{"n":142,"h":15,"id":"CG","side":"A","k":5,"a":[932.675,30.871,686.526],"b":[902.505,33.085,691.64],"c":[898.913,33.199,692.263],"r":1.40739822,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":37.54},{"n":143,"h":15,"id":"CG","side":"A","k":6,"a":[898.913,33.199,692.263],"b":[902.505,33.085,691.64],"c":[900.064,32.995,691.48],"r":1.40739822,"putt":false,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.54},{"n":144,"h":15,"id":"DP","side":"B","k":5,"a":[918.491,29.463,699.333],"b":[909.479,32.703,695.249],"c":[907.62,33.03,694.797],"r":8.25153351,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":13.46},{"n":145,"h":15,"id":"DP","side":"B","k":6,"a":[907.62,33.033,694.797],"b":null,"c":[900.51,33.164,691.91],"r":0.642442346,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":8.39},{"n":146,"h":15,"id":"DP","side":"B","k":7,"a":[900.51,33.164,691.91],"b":null,"c":[900.064,32.995,691.48],"r":0.642442346,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.7},{"n":147,"h":15,"id":"MP","side":"B","k":5,"a":[906.586,32.967,692.004],"b":null,"c":[899.896,33.168,691.054],"r":0.489195675,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.39,"beforeGimme":true},{"n":148,"h":15,"id":"MP","side":"B","k":6,"a":[899.896,33.168,691.054],"b":null,"c":[900.064,32.995,691.48],"r":0.489195675,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.53},{"n":149,"h":15,"id":"MB","side":"A","k":5,"a":[894.863,33.316,693.901],"b":null,"c":[900.345,33.169,691.973],"r":0.5934923,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":6.36,"beforeGimme":true},{"n":150,"h":15,"id":"MB","side":"A","k":6,"a":[900.345,33.169,691.973],"b":null,"c":[900.064,32.995,691.48],"r":0.5934923,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.65},{"n":151,"h":17,"id":"MB","side":"A","k":1,"a":[1325.04,22.064,747.98],"b":[1161.824,24.818,828.363],"c":[1151.814,25.093,831.116],"r":112.545013,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":210.15},{"n":152,"h":17,"id":"CG","side":"A","k":1,"a":[1316.814,22.064,754.48],"b":[1190.373,25.282,833.749],"c":[1189.329,25.456,834.485],"r":137.995361,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":11,"y":164.64},{"n":153,"h":17,"id":"MP","side":"B","k":1,"a":[1316.814,22.064,754.48],"b":[1162.848,24.712,808.557],"c":[1136.581,25.36,828.702],"r":105.181961,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":213.2},{"n":154,"h":17,"id":"DP","side":"B","k":1,"a":[1316.814,22.064,754.48],"b":[1143.04,25.055,825.268],"c":[1127.908,25.975,833.916],"r":96.09434,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":224.15},{"n":155,"h":17,"id":"CG","side":"A","k":2,"a":[1189.329,25.456,834.485],"b":[1109.075,31.001,921.511],"c":[1109.896,30.108,927.278],"r":33.8485527,"putt":false,"gimme":false,"done":false,"club":"I8","selected":20,"surface":1,"y":133.68},{"n":156,"h":17,"id":"MB","side":"A","k":2,"a":[1151.814,25.089,831.116],"b":[1093.457,31.143,923.728],"c":[1090.309,31.096,925.585],"r":15.6390181,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":11,"y":123.45},{"n":157,"h":17,"id":"MP","side":"B","k":2,"a":[1136.58,25.359,828.702],"b":[1102.309,29.071,869.312],"c":[1099.085,29.274,877.636],"r":43.7021065,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":1,"y":67.55},{"n":158,"h":17,"id":"DP","side":"B","k":2,"a":[1127.908,25.977,833.917],"b":[1106.296,45.702,907.887],"c":[1119.246,28.318,886.448],"r":50.72651,"putt":false,"gimme":false,"done":false,"club":"GW","selected":23,"surface":11,"y":58.28},{"n":159,"h":17,"id":"DP","side":"B","k":3,"a":[1119.246,28.318,886.448],"b":[1081.823,31.999,918.979],"c":[1080.472,31.905,917.238],"r":2.77373385,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":54.29},{"n":160,"h":17,"id":"MP","side":"B","k":3,"a":[1099.085,29.274,877.635],"b":[1082.868,30.261,903.403],"c":[1080.799,29.842,902.005],"r":14.2566547,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":33.33},{"n":161,"h":17,"id":"CG","side":"A","k":3,"a":[1109.895,30.108,927.278],"b":[1086.756,32.294,923.939],"c":[1076.184,31.935,915.743],"r":1.90068758,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":39.02},{"n":162,"h":17,"id":"MB","side":"A","k":3,"a":[1090.309,31.096,925.585],"b":[1086.282,32.335,922.982],"c":[1079.74,31.778,911.743],"r":4.458117,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":19.06},{"n":163,"h":17,"id":"MP","side":"B","k":4,"a":[1080.799,29.842,902.005],"b":[1080.153,30.578,904.832],"c":[1079.873,29.835,901.959],"r":14.1547794,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":11,"y":1.01},{"n":164,"h":17,"id":"MP","side":"B","k":5,"a":[1079.873,29.835,901.959],"b":[1077.636,31.849,912.228],"c":[1075.091,32.418,926.462],"r":11.0212669,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":27.45},{"n":165,"h":17,"id":"MP","side":"B","k":6,"a":[1075.092,32.415,926.462],"b":null,"c":[1079.865,31.772,912.465],"r":3.85549331,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":16.19},{"n":166,"h":17,"id":"MB","side":"A","k":4,"a":[1079.74,31.776,911.743],"b":null,"c":[1078.49,31.863,915.912],"r":0.45604977,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.76},{"n":167,"h":17,"id":"MB","side":"A","k":5,"a":[1078.49,31.863,915.912],"b":null,"c":[1078.066,31.7,915.874],"r":0.45604977,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.5},{"n":168,"h":17,"id":"MP","side":"B","k":7,"a":[1079.865,31.771,912.465],"b":null,"c":[1077.915,31.898,916.554],"r":3.85549331,"putt":true,"gimme":false,"done":true,"club":"Putter","selected":26,"surface":5,"y":4.216418755468067,"confirmedMake":true},{"n":169,"h":17,"id":"DP","side":"B","k":4,"a":[1080.472,31.902,917.238],"b":null,"c":[1077.936,31.862,915.06],"r":0.8397682,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":3.66,"beforeGimme":true},{"n":170,"h":17,"id":"DP","side":"B","k":5,"a":[1077.936,31.862,915.06],"b":null,"c":[1078.066,31.7,915.874],"r":0.8397682,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.92},{"n":171,"h":17,"id":"CG","side":"A","k":4,"a":[1076.184,31.933,915.743],"b":null,"c":[1079.995,31.82,915.354],"r":2.0019536,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.19,"beforeGimme":true},{"n":172,"h":17,"id":"CG","side":"A","k":5,"a":[1079.995,31.819,915.354],"b":null,"c":[1078.105,31.871,915.827],"r":0.181527019,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":2.13,"beforeGimme":true},{"n":173,"h":17,"id":"CG","side":"A","k":6,"a":[1078.105,31.871,915.827],"b":null,"c":[1078.066,31.7,915.874],"r":0.181527019,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.2},{"n":174,"h":18,"id":"MB","side":"A","k":1,"a":[1053.747,33.89,940.921],"b":[895.361,28.164,1013.921],"c":[894.612,24.366,1027.138],"r":224.902908,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":198.21},{"n":175,"h":18,"id":"DP","side":"B","k":1,"a":[1024.642,29.395,958.185],"b":[876.281,33.162,1011.999],"c":[877.666,24.847,1031.004],"r":212.424484,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":179.45},{"n":176,"h":18,"id":"CG","side":"A","k":1,"a":[1025.708,29.386,959.51],"b":[875.808,20.519,1070.966],"c":[863.098,19.265,1099.209],"r":148.433029,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":2,"y":234.71},{"n":177,"h":18,"id":"MP","side":"B","k":1,"a":[1024.642,29.395,958.185],"b":[913.799,19.821,1051.928],"c":[911.796,18.887,1070.499],"r":202.7199,"putt":false,"gimme":false,"done":false,"club":"DR","selected":0,"surface":1,"y":174.5},{"n":178,"h":18,"id":"MB","side":"A","k":2,"a":[894.612,24.365,1027.138],"b":[856.044,19.42,1097.529],"c":[849.016,17.418,1126.828],"r":118.5357,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":120.12},{"n":179,"h":18,"id":"DP","side":"B","k":2,"a":[877.666,24.847,1031.005],"b":[850.884,18.82,1106.035],"c":[844.824,17.24,1130.281],"r":113.14846,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":1,"y":114.66},{"n":180,"h":18,"id":"MP","side":"B","k":2,"a":[911.796,18.886,1070.5],"b":[835.774,16.788,1131.137],"c":[835.104,16.955,1131.984],"r":105.382805,"putt":false,"gimme":false,"done":false,"club":"W3","selected":2,"surface":11,"y":107.52},{"n":181,"h":18,"id":"CG","side":"A","k":2,"a":[863.099,19.262,1099.209],"b":[769.891,20.618,1175.098],"c":[769.266,20.71,1175.836],"r":36.37862,"putt":false,"gimme":false,"done":false,"club":"I7","selected":19,"surface":11,"y":132.5},{"n":182,"h":18,"id":"MB","side":"A","k":3,"a":[849.016,17.418,1126.828],"b":[776.581,20.176,1202.727],"c":[772.603,20.425,1208.762],"r":6.73957729,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":5,"y":122.57},{"n":183,"h":18,"id":"DP","side":"B","k":3,"a":[844.825,17.24,1130.281],"b":[768.253,20.474,1208.269],"c":[763.761,20.706,1212.814],"r":3.09149361,"putt":false,"gimme":false,"done":false,"club":"PW","selected":22,"surface":5,"y":126.57},{"n":184,"h":18,"id":"MP","side":"B","k":3,"a":[835.104,16.955,1131.984],"b":[811.937,15.848,1167.53],"c":[817.603,16.124,1164.755],"r":69.62337,"putt":false,"gimme":false,"done":false,"club":null,"selected":22,"surface":1,"y":126.57},{"n":185,"h":18,"id":"MP","side":"B","k":4,"a":[835.104,16.955,1131.984],"b":[811.937,15.848,1167.53],"c":[825.285,17.096,1157.597],"r":80.0592041,"putt":false,"gimme":false,"done":false,"club":null,"selected":25,"surface":-102,"y":126.57},{"n":186,"h":18,"id":"MP","side":"B","k":5,"a":[825.285,17.096,1157.597],"b":[767.831,20.417,1205.159],"c":[763.423,20.644,1209.318],"r":4.36943436,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":88.27},{"n":187,"h":18,"id":"CG","side":"A","k":3,"a":[769.266,20.71,1175.836],"b":[766.953,20.845,1189.607],"c":[769.252,20.421,1205.989],"r":6.62374258,"putt":false,"gimme":false,"done":false,"club":"LW","selected":25,"surface":5,"y":32.98},{"n":188,"h":18,"id":"MB","side":"A","k":4,"a":[772.603,20.427,1208.762],"b":null,"c":[767.159,20.617,1212.286],"r":0.459141672,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":7.1},{"n":189,"h":18,"id":"MB","side":"A","k":5,"a":[767.159,20.617,1212.286],"b":null,"c":[766.764,20.446,1212.127],"r":0.459141672,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.5},{"n":190,"h":18,"id":"CG","side":"A","k":4,"a":[769.252,20.42,1205.989],"b":null,"c":[767.096,20.605,1211.622],"r":0.6253532,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":6.6,"beforeGimme":true},{"n":191,"h":18,"id":"CG","side":"A","k":5,"a":[767.096,20.605,1211.622],"b":null,"c":[766.764,20.446,1212.127],"r":0.6253532,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":0.68},{"n":192,"h":18,"id":"MP","side":"B","k":6,"a":[763.423,20.646,1209.318],"b":null,"c":[767.617,20.624,1212.684],"r":1.03418493,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":5.88,"beforeGimme":true},{"n":193,"h":18,"id":"MP","side":"B","k":7,"a":[767.617,20.624,1212.684],"b":null,"c":[766.764,20.446,1212.127],"r":1.03418493,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.13},{"n":194,"h":18,"id":"DP","side":"B","k":4,"a":[763.761,20.708,1212.814],"b":null,"c":[767.859,20.597,1211.677],"r":1.19351411,"putt":true,"gimme":false,"done":false,"club":"PT","selected":26,"surface":5,"y":4.65,"beforeGimme":true},{"n":195,"h":18,"id":"DP","side":"B","k":5,"a":[767.859,20.597,1211.677],"b":null,"c":[766.764,20.446,1212.127],"r":1.19351411,"putt":true,"gimme":true,"done":true,"club":null,"selected":26,"surface":5,"y":1.31}],"ok":true}};
function penalties(input,mid){
 const out=[],last=new Map();
 for(const raw of input){
  const s={...raw},key=s.id+'/'+s.h,p=last.get(key);
  // Confirmed make. GSPro stored a zero-length gimme but preserved the start and cup.
  if(mid==='W5A-2'&&s.id==='CK'&&s.h===6&&s.k===3&&s.putt&&s.done&&s.gimme&&s.y===0&&Math.abs(s.r-3.015)<.01){
   s.gimme=false;s.y=s.r/.9144;s.club='Putter';s.confirmedMake=true;
  }
  const reset=s.surface===-103||s.surface===-102;
  if(p&&!p.done&&!s.gimme&&(reset||s.k===p.k+2)){
   const back=s.surface===-103||p.surface===-104||(p.a&&s.a&&length(p.a,s.a)<.15&&p.c&&length(p.c,s.a)>1);
   const sim=mid==='W5A-2'&&s.id==='MT'&&s.h===6&&p.k===2;
   if(reset||back||sim||p.surface===-101||p.surface===-105||p.c&&s.a&&length(p.c,s.a)>1){
    p.pen=sim?'Sim drop':p.surface===-101?'Water':back?'OB':'Drop';
    p.drop=reset?s.c:s.a;
    p.r=null;
   }
  }
  if(reset)continue;
  if(p?.done&&s.k>p.k){
   p.done=false;p.gimme=false;p.confirmedMake=false;p.beforeGimme=true
  }
  if(s.surface===-101&&!s.done){s.pen='Water';s.r=null}
  last.set(key,s);out.push(s)
 }
 return out
}
let watched='';
const visibleShot=s=>!watched||s.id===watched;
const holeShots=()=>feed.shots.filter(s=>s.h===h&&visibleShot(s));
function setupWatch(){
 watched='';
 const select=el('#pv-watch');
 select.hidden=preview;
 select.replaceChildren();
 const add=(id,text)=>{const o=document.createElement('option');o.value=id;o.textContent=text;select.append(o)};
 add('','All players');
 for(const id of new Set(data.Rounds.filter(r=>r.match===match).map(r=>r.player)))add(id,label(id));
 select.onchange=()=>{
  pause();watched=select.value;cursor=0;rewind=0;green=false;lastMotion=null;
  focusId=null;manualZoom=null;follow=!review;
  if(watched)expandedPlayers.add(watched);
  if(follow)followPlay();
  renderMap();el('.pv-log').scrollTop=0;el('.pv-grid>div:last-child').scrollTop=0
 }
}
const expandedPlayers=new Set();
let placeLabels=null;
let manualZoom=null,zoomKey='',lensState;
function applyLens(){
 const {size,inset,auto}=lensState;
 const [z,x,y]=manualZoom||auto;
 const offset=t=>Math.min(0,Math.max(1-z,.5-z*t))*100;
 const map=el('.pv-map');
 map.classList.toggle('pannable',z>1);
 map.title=z>1?'Drag to move the map · Auto follows play':'Tap to zoom';
 map.style.overflow=inset&&z===1?'visible':'hidden';
 el('.pv-lens').style.transform='translate('+offset(x)+'%,'+offset(y)+'%) scale('+z+')';
 placeLabels?.();
 el('#pv-level').textContent=+z.toFixed(1)+'×';
 el('#pv-minus').disabled=z<=1;
 el('#pv-plus').disabled=z>=3;
 el('#pv-auto').setAttribute('aria-pressed',String(!manualZoom));
}
let panStart=null,ignoreTap=false;
const viewport=el('.pv-map');
function endPan(e){
 if(!panStart||(e&&e.pointerId!==panStart.id))return;
 const id=panStart.id;
 panStart=null;
 viewport.classList.remove('panning');
 if(viewport.hasPointerCapture?.(id))viewport.releasePointerCapture(id)
}
viewport.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 ignoreTap=false;
 if(!lensState||!viewport.classList.contains('pannable'))return;
 const frame=viewport.getBoundingClientRect(),picture=el('.pv-lens').getBoundingClientRect();
 if(!picture.width||!picture.height)return;
 panStart={id:e.pointerId,x:e.clientX,y:e.clientY,frame,picture,z:(manualZoom||lensState.auto)[0]};
 viewport.setPointerCapture(e.pointerId)
};
viewport.onpointermove=e=>{
 if(!panStart||e.pointerId!==panStart.id)return;
 const {frame,picture,z,x,y}=panStart,dx=e.clientX-x,dy=e.clientY-y;
 if(!ignoreTap&&Math.hypot(dx,dy)<5)return;
 ignoreTap=true;
 viewport.classList.add('panning');
 const bound=v=>Math.max(.5/z,Math.min(1-.5/z,v));
 manualZoom=[z,bound((frame.left+frame.width/2-picture.left)/picture.width-dx/(frame.width*z)),
  bound((frame.top+frame.height/2-picture.top)/picture.height-dy/(frame.height*z))];
 applyLens()
};
viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=endPan;
function lens(proj,latest,rows,size,inset){
 const key=h+'/'+green;
 if(key!==zoomKey){endPan();manualZoom=null;zoomKey=key}
 let auto=[1,.5,.5];
 if(proj&&latest&&latest.a&&latest.c&&!inset){
  const pts=[proj.pin,proj(latest.a),proj(latest.c)];
  if(latest.b&&!latest.putt)pts.push(proj(latest.b));
  if(latest.drop)pts.push(proj(latest.drop));
  if(green)for(const s of new Map(rows.map(s=>[s.id,s])).values()){
   if(!s.done&&s.c&&s.surface===5)pts.push(proj(s.c))
  }
  const bounds=size.map((w,i)=>{
   const values=pts.map(p=>p[i]/w);return [Math.min(...values),Math.max(...values)]
  });
  const span=Math.max(...bounds.map(([a,b])=>b-a));
  const z=Math.max(1,Math.min(green?2.2:1.65,.70/Math.max(.01,span)));
  if(bounds.every(([a,b])=>a>=0&&b<=1)&&z>1.1)auto=[z,...bounds.map(([a,b])=>(a+b)/2)]
 }
 lensState={size,inset,auto};applyLens();
 return (manualZoom||auto)[0];
}
let explicit=false,resume=false;
function showMap(){
 if(window.matchMedia?.('(max-width:620px)').matches){
  const target=review?el('.pv-replay'):dlg.classList.contains('no-map')?el('#pv-points'):el('.pv-map');
  dlg.scrollTop+=target.getBoundingClientRect().top-el('header').getBoundingClientRect().bottom-5;
 }
}
let focusId=null,rewind=0,lastMotion;const savedPoints={"W5A-2": [[1, 3, 1, 3, 3, 1, 5, 2, 0], [2, 3, 3, 2, 4, 1, 1, 3, 5]], "W5B-2": [[2, 3, 2, 5, 3, 2, 4, 3, 4], [4, 4, 2, 4, 2, 0, 4, 2, 2]]};
// Read the sheet independently of the shot timestamp. A score can arrive
// after the last shot, including while a spectator is watching a replay.
let scoreTimer,scoreStale=false;
async function pollScores(token){
 if(!dlg.open||session!==token||preview||review)return;
 try{
  const ok=await load();
  if(session!==token||!dlg.open)return;
  scoreStale=ok===false;
 }catch{if(session!==token||!dlg.open)return;scoreStale=true}
 scoreTimer=setTimeout(()=>pollScores(token),20000);
 showStableford()
}
let viewerWeek=5,pack=null;
const pineHoles=holes.slice();
function actualHole(o){return +(o.courseHole||o.hole)}
function layoutFor(w){return data.Holes.filter(o=>+o.week===w).sort((a,b)=>a.hole-b.hole)}
function configure(m){
 viewerWeek=+m.week;pack=packs.get(viewerWeek)||null;
 const weekInfo=data.Weeks.find(w=>+w.week===viewerWeek);
 holes.splice(0,holes.length,...layoutFor(viewerWeek).map(actualHole));
 el('header small').textContent='LEAGUECAST / WEEK '+viewerWeek;
 el('header h2').textContent=weekInfo?.course||'Week '+viewerWeek;
 el('nav').innerHTML=holes.map(n=>'<button data-hole="'+esc(n)+'">'+esc(n)+'</button>').join('');
 h=holes[0];
}
// Fit recorded coordinates to a neutral field, with the opening shot pointing up.
// No cup or gimme ring until a recorded finish locates the hole.
function diagram(rows,size){
 const first=rows.find(s=>s.a&&s.c&&Math.hypot(s.c[0]-s.a[0],s.c[2]-s.a[2])>.05);
 if(!first)return null;
 const dx=first.c[0]-first.a[0],dz=first.c[2]-first.a[2],l=Math.hypot(dx,dz);
 const rotate=p=>{
  const x=p[0]-first.a[0],z=p[2]-first.a[2];
  return [(x*dz-z*dx)/l,-(x*dx+z*dz)/l]
 };
 const pts=rows.flatMap(s=>[s.a,s.b,s.c,s.drop]).filter(Boolean).map(rotate);
 const bounds=[0,1].map(i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))]);
 const scale=Math.min(...size.map((n,i)=>.76*n/Math.max(3,bounds[i][1]-bounds[i][0])));
 const proj=p=>rotate(p).map((v,i)=>size[i]/2+scale*(v-(bounds[i][0]+bounds[i][1])/2));
 const end=rows.find(s=>s.done&&s.c&&!s.gimme&&!s.pen&&!s.confirmedMake);
 proj.pin=proj(end?end.c:rows.at(-1).c||first.c);proj.unknown=!end;
 return proj
}
const packs=new Map(),requested=new Set();
function prepareMaps(w){
 if(!(w>5)||requested.has(w))return;
 requested.add(w);
 fetch('league-maps/week-'+w+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(p=>{
  if(!p||p.week!==w||!p.holes)return;
  for(const [n,a] of Object.entries(p.holes)){
   if(!a||!['size','tee','pin','start','cup'].every(k=>Array.isArray(a[k])&&a[k].length===(['start','cup'].includes(k)?3:2)&&a[k].every(Number.isFinite))||!a.size.every(x=>x>0)||!transform(a.start,a.cup,a.tee,a.pin))delete p.holes[n]
  }
  packs.set(w,p);
  if(dlg.open&&viewerWeek===w){pack=p;renderMap()}
  install()
 }).catch(()=>{})
}
function matchBoard(m,board){
 const roster=data.Rounds.filter(r=>r.match===match);
 const n=League.formatFor(data,m)==='SINGLES'?1:2;
 const sides=['A','B'].map(side=>roster.filter(r=>r.side===side));
 if(sides.some(team=>team.length!==n))return;
 let lead=0,through=0,finish='',current=[],pending=false;
 const cards=layoutFor(+m.week);
 for(const hole of cards.slice(0,holes.indexOf(h)+1)){
  const course=actualHole(hole);
  let provisional=false;
  const net=sides.map(team=>Math.min(...team.map(r=>{
   let gross=+r['h'+hole.hole];
   if(!Number.isInteger(gross)||gross<1||gross>30){
    const last=feed.shots.filter(s=>s.h===course&&s.id===r.player).at(-1);
    if(!last?.done||last.pen||!(last.k>0&&last.k<=30))return NaN;
    gross=+last.k;provisional=true
   }
   return gross-League.strokes(playingShots(r),+hole.rank)
  })));
  if(!net.every(Number.isFinite))break;
  pending ||= provisional;
  if(course===h)current=net;
  through++;
  lead+=Math.sign(net[1]-net[0]);
  const left=cards.length-through;
  if(Math.abs(lead)>left){finish=left?Math.abs(lead)+'&'+left:Math.abs(lead)+' UP';break}
 }
 const lines=sides.map((team,i)=>{
  const margin=i?-lead:lead;
  const status=finish?(margin>0?finish:''):!margin?'AS':Math.abs(margin)+(margin>0?' UP':' DN');
  return '<b style="--team:'+(i?'#fa5759':'#579cff')+'">'+esc(team.map(r=>label(r.player)).join(' + '))+'</b><strong>'+esc(current[i]??'…')+'</strong><strong>'+esc(status)+'</strong>'
 });
 board.innerHTML='<small>'+(n===1?'Singles':'Best ball')+'</small><small>Net · '+esc(h)+'</small><small>'+(finish?'Result':'Thru '+through)+'</small>'+lines.join('')+(pending||scoreStale?'<small>'+(pending?'Provisional until scores sync':'Score refresh delayed')+'</small>':'');
 board.hidden=false
}

function playingShots(r){
 const m=data.Matches.find(x=>x.id===match);
 if(!m)return NaN;
 const cap=LeagueExtras.competitionCap(r,m);
 return League.formatFor(data,m)==='STABLEFORD'?cap:cap-Math.min(...data.Rounds.filter(v=>v.match===match).map(v=>LeagueExtras.competitionCap(v,m)))
}
function showStableford(){
 const board=el('#pv-points');
 board.hidden=true;
 if(preview)return;
 const m=data.Matches.find(x=>x.id===match);
 if(!m)return;if(League.formatFor(data,m)!=='STABLEFORD')return matchBoard(m,board);
 const roster=data.Rounds.filter(r=>r.match===match);
 const index=holes.indexOf(h);
 if(index<0||roster.length!==4)return;
 const layout=data.Holes.filter(x=>+x.week===+m.week);
 const finished=new Map();
 for(const s of feed.shots)finished.set(s.id+'/'+s.h,s);
 let provisional=false,partial=false;
 const lines=['A','B'].map((side,i)=>{
  const team=roster.filter(r=>r.side===side);
  const names=team.map(r=>label(r.player)).join(' + ');
  const values=holes.slice(0,index+1).map((course,j)=>{
   const hole=layout.find(x=>actualHole(x)===course);
   const backup=review?savedPoints[match]?.[i]?.[j]:null;
   if(!hole||!(+hole.par>0&&+hole.rank>=1&&+hole.rank<=9)||team.length!==2)return backup;
   let total=0,pending=false;
   for(const r of team){
    const shots=playingShots(r);
    if(!Number.isInteger(shots))return backup;
    let gross=Number(r['h'+hole.hole]);
    if(!Number.isInteger(gross)||gross<1||gross>30){
     if(Number.isFinite(backup))return backup;
     const last=finished.get(r.player+'/'+course);
     if(!last?.done||last.pen||!Number.isInteger(+last.k)||+last.k<1||+last.k>30)return null;
     gross=+last.k;pending=true
    }
    total+=League.stableford(gross-League.strokes(shots,+hole.rank),+hole.par)
   }
   if(pending)provisional=true;
   return total
  });
  const played=values.filter(Number.isFinite);
  if(played.length!==values.length)partial=true;
  const score=values[index]??'…';
  const sum=played.length?played.reduce((a,b)=>a+b,0):'—';
  return '<b style="--team:'+(i?'#fa5759':'#579cff')+'">'+esc(names)+'</b><strong>'+esc(score)+'</strong><strong>'+esc(sum)+'</strong>'
 });
 const note=[partial?'… Waiting for both scores on a hole':'',provisional?'Provisional until scores sync':'',scoreStale?'Score refresh delayed':''].filter(Boolean).join(' · ');
 board.innerHTML='<small>Stableford</small><small>Hole '+esc(h)+'</small><small>Total</small>'+lines.join('')+(note?'<small>'+esc(note)+'</small>':'');
 board.hidden=false
}
function renderMap(){
 showStableford();
 const all=holeShots(),rows=review?all.slice(0,cursor):feed.shots.slice(0,rewind||undefined).filter(s=>s.h===h&&visibleShot(s)),latest=rows.at(-1);
 const pine=viewerWeek===5,asset=(!pine&&pack&&(!feed.course||pack.course===feed.course))?pack.holes[h]:null;
 const drawing=!pine&&!asset?diagram(rows,[400,700]):null;
 const mapped=!!(pine||asset||drawing);
 dlg.classList.toggle('diagram',!!drawing);
 el('.pv-lens').style.aspectRatio=drawing?'4/7':'';
 const m=pine?maps[h]:null,size=pine?m[green?3:0]:asset?.size||[400,700];
 dlg.classList.toggle('no-map',!mapped);
 el('.pv-map').hidden=!mapped;
 el('#pv-full').hidden=el('#pv-green').hidden=el('.pv-zoom').hidden=!mapped;
 const inset=pine&&green&&h===2;
 const changing=zoomKey===h+'/'+!green;
 const smooth=!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const lensEl=el('.pv-lens'),oldTransform=lensEl.style.transform;
 const mapEl=el('.pv-map');
 if(changing||!zoomKey.startsWith(h+'/')){
  el('.pv-outgoing')?.remove();
  if(changing&&smooth&&lensEl.animate){
   const layer=document.createElement('div'),copy=lensEl.cloneNode(true);
   layer.className='pv-outgoing';layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:12px';
   copy.querySelector('svg')?.remove();copy.style.transform=getComputedStyle(lensEl).transform;
   copy.style.transition='none';
   layer.append(copy);mapEl.append(layer);
   const motion=layer.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:green?'translateY(12%) scale(1.4)':'translateY(-16%) scale(.75)'}],{duration:540,easing:'cubic-bezier(.22,.72,.24,1)',fill:'forwards'});
   motion.onfinish=motion.oncancel=()=>layer.remove()
  }
  lensEl.style.transition='none';
  lensEl.style.transform=green?'translate(0%, -8%) scale(1)':'translate(-20%, 0%) scale(1.4)';
  if(changing&&smooth)lensEl.getBoundingClientRect();
 }

 el('.pv-map').style.transform=inset?'scale(.78) translateX(13%)':'';
 el('svg').style.overflow=inset?'visible':'hidden';
 const image=el('img'),url='pine/'+h+'-'+(green?'green':'hole')+'.png';
 if(!pine){
  el('.pv-grass').hidden=el('.pv-old').hidden=true;
  if(asset){
   const src='league-maps/w'+viewerWeek+'-'+h+'.png';
   image.onerror=()=>{if(pack?.holes[h]===asset){delete pack.holes[h];renderMap()}};
   if(image.getAttribute('src')!==src)image.src=src
  }
 }else if(image.getAttribute('src')!==url){
  image.onerror=null;
  el('.pv-grass').hidden=true;
  image.src=url;
  if(green){
   const [x,y]=dots[h];
   turf(el('.pv-grass'),image,size,x,y,h===2?23:48,h===2?-23:-46,0)
  }
  const [x,y]=green?m[4]:m[2];
  // Match the original flag on eight holes. Only the small capture needs relocation.
  turf(el('.pv-old'),image,size,x,y,green?(h===2?37:74):(h===2?22:46),green?(h===2?-35:-72):0,green?0:(h===2?18:37));
 }
 el('.pv-replay').hidden=!review||!feed.shots.length;
 el('#pv-follow').hidden=review||preview;
 el('#pv-follow').textContent=rewind?'Return to live':'Follow play';
 el('#pv-cursor').max=all.length||1;el('#pv-cursor').value=cursor;
 el('#pv-count').textContent='Hole '+h+' · '+cursor+' / '+all.length;
 el('#pv-prev').disabled=!cursor;el('#pv-next').disabled=cursor>=all.length;el('#pv-play').disabled=!all.length;el('#pv-cursor').disabled=!all.length;
 image.alt='Pine Valley hole '+h+(green?' green':' full hole');
 for(const b of dlg.querySelectorAll('button[data-hole]'))b.setAttribute('aria-pressed',+b.dataset.hole===h);
 for(const [id,flag] of [['full',!green],['green',green],['follow',follow]])el('#pv-'+id).setAttribute('aria-pressed',flag);
 const par=data.Holes.find(x=>+x.week===viewerWeek&&actualHole(x)===h)?.par;
 el('#pv-title').textContent='Hole '+h+(par?' · Par '+par:'');
 el('#pv-mid').textContent=match+'  /  '+(green?'GREEN':'FULL HOLE');
 el('#pv-state').textContent=connection;
 const proj=pine?calibration(h,green,rows,feed):asset?transform(asset.start,asset.cup,asset.tee,asset.pin):drawing;
 if(asset&&proj)proj.pin=asset.pin;
 if(!pine)el('#pv-mid').textContent=match+(drawing?' / Shot diagram':proj?' / '+(green?'Green zoom':'Full hole'):' / Shot log');
 const svg=el('svg');svg.setAttribute('viewBox','0 0 '+size.join(' '));svg.replaceChildren();
 const node=(tag,attrs)=>{const o=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)o.setAttribute(k,attrs[k]);svg.append(o);return o};
 if(changing)lensEl.style.transition='';
 placeLabels=null;
 const zoom=lens(proj,latest,rows,size,inset);
 if(!pine&&proj&&green&&!manualZoom){
  const p=proj.pin,q=latest?.c?proj(latest.c):p;
  const span=Math.max(...size.map((n,i)=>Math.abs(p[i]-q[i])/n));
  lensState.auto=[Math.max(1,Math.min(3,.65/Math.max(.01,span))),...size.map((n,i)=>(p[i]+q[i])/2/n)];applyLens()
 }
 if(lensEl.style.transition==='none'){lensEl.getBoundingClientRect();lensEl.style.transition=''}
 const settle=smooth&&(changing||oldTransform!==lensEl.style.transform)?360:0;
 const scale=size[0]/390/Math.sqrt(zoom);
 const points=rows.filter(s=>s.a&&s.c&&!s.gimme&&(s===latest||(!green&&!s.putt)));
 const color=s=>s.side==='A'?'#1265ea':'#de283a';
 if(proj){
  if(green&&!proj.unknown){
   const a=proj([0,0,0]),b=proj([1,0,0]),radius=1.524*Math.hypot(a[0]-b[0],a[1]-b[1]);
   node('circle',{cx:proj.pin[0],cy:proj.pin[1],r:radius,fill:'#ffffff26',stroke:'#ffffff','stroke-width':1.6*scale,'stroke-dasharray':4*scale+' '+3*scale})
  }
  const animate=latest&&latest!==lastMotion&&typeof requestAnimationFrame==='function'&&(explicit||!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  explicit=false;
  let movingBall;
  for(const s of points){
   const moving=animate&&s===latest,ink=color(s),a=proj(s.a),b=proj(s.putt||!s.b?s.c:s.b),c=proj(s.c);
   const curve=!s.putt&&s.b,arc=curve?Math.min(52*scale,Math.hypot(a[0]-b[0],a[1]-b[1])*.15):0;
   const at=t=>[a[0]+(b[0]-a[0])*t+4*arc*t*(1-t),a[1]+(b[1]-a[1])*t];
   const lines=(tag,dash)=>[['#102023',4],[ink,2.5]].map(([stroke,w])=>node(tag,{fill:'none',stroke,opacity:focusId?(s.id===focusId?1:.12):s===latest?1:.42,'stroke-width':w*scale,'stroke-dasharray':dash?6*scale+' '+4*scale:'none'}));
   const flight=lines(curve?'path':'line',s.putt||!s.b),roll=curve?lines('line',true):[];
   const ball=moving?node('circle',{fill:'white',stroke:ink,'stroke-width':2*scale}):null;
   const set=(o,attrs)=>{for(const k in attrs)o.setAttribute(k,attrs[k])};
   if(ball)movingBall=ball;
   const draw=ms=>{
    const duration=s.putt?1750:curve?1350:1650,t=Math.min(1,ms/duration),u=1-Math.pow(1-Math.max(0,Math.min(1,(ms-duration)/650)),2);
    const [x,y]=at(s.putt?1-(1-t)**2:t),end=[b[0]+(c[0]-b[0])*u,b[1]+(c[1]-b[1])*u];
    for(const o of flight)set(o,curve?{d:'M'+a+' Q'+[a[0]+((b[0]-a[0])/2+2*arc)*t,a[1]+(b[1]-a[1])*t/2]+' '+[x,y]}:{x1:a[0],y1:a[1],x2:x,y2:y});
    for(const o of roll)set(o,{x1:b[0],y1:b[1],x2:end[0],y2:end[1]});
    if(ball){if(s.pen&&ms>=2050)ball.setAttribute('opacity','0');const pulse=Math.max(0,Math.min(1,(ms-2000)/400));set(ball,{cx:t<1?x:end[0],cy:t<1?y:end[1],r:scale*(5+6*Math.sin(pulse*Math.PI))})}
   };
   draw(moving?0:2500);
   if(moving){
    let start;
    const frame=now=>{
     if(!dlg.open||!ball.isConnected)return;
     start??=now;const ms=Math.max(0,now-start-settle);draw(ms);
     if(ms<2400)requestAnimationFrame(frame);
     else {ball.remove();if(!review&&follow&&!green&&latest===s&&s.r!=null&&s.r<28){green=true;renderMap()}}
    };
    requestAnimationFrame(frame)
   }
  }
  lastMotion=latest;
  // Reserve the pin and every ball before placing any nameplate.
  const balls=[...new Map(rows.map(s=>[s.id,s])).values()].filter(s=>!s.done&&s.c)
   .map(s=>({s,pos:proj(s.drop||s.c)}));
  const [px,py]=proj.pin;
  for(const ball of balls){
   const {s,pos:[cx,cy]}=ball;
   ball.marker=node('circle',{cx,cy,r:9*scale,fill:color(s),stroke:'white','stroke-width':2*scale});
   ball.stem=node('line',{stroke:'white','stroke-width':scale});
   ball.plate=node('rect',{rx:6*scale,fill:color(s),stroke:'white','stroke-width':scale});
   ball.text=node('text',{fill:'white','font-size':15*scale,'font-weight':800,'text-anchor':'middle'});
   ball.text.textContent=String(s.id).slice(0,4);
   if(animate&&s===latest&&points.includes(s))for(const part of [ball.marker,ball.stem,ball.plate,ball.text])part.animate?.([{opacity:0},{opacity:1}],{delay:2100+settle,duration:200,fill:'backwards'})
  }
  placeLabels=()=>{
   const [z,u,v]=manualZoom||lensState.auto;
   const left=inset&&z===1?-85:size[0]*Math.max(0,Math.min(1-1/z,u-.5/z));
   const top=size[1]*Math.max(0,Math.min(1-1/z,v-.5/z));
   const right=inset&&z===1?size[0]:left+size[0]/z,bottom=top+size[1]/z;
   const reserved=[[px+7*scale,py-12*scale,19*scale,25*scale],
    ...balls.map(({pos:[x,y]})=>[x,y,11*scale,11*scale])];
   const set=(el,attrs)=>{for(const k in attrs)el.setAttribute(k,attrs[k])};
   if(movingBall&&latest?.a)reserved.push([...proj(latest.a),11*scale,11*scale]);
   for(const {pos:[cx,cy],plate,text,stem} of balls){
    const w=(text.textContent.length>3?31:23)*scale,h=13*scale,gap=4*scale;
    const parts=[plate,text,stem];
    for(const p of parts)p.setAttribute('visibility','hidden');
    if(cx<left||cx>right||cy<top||cy>bottom)continue;
    let best=null,cost=Infinity;
    for(let radius=32;radius<=210;radius+=12){
     for(let k=0;k<24;k++){
      const a=k*Math.PI/12;
      const x=Math.max(left+w+gap,Math.min(right-w-gap,cx+Math.cos(a)*radius*scale));
      const y=Math.max(top+h+gap,Math.min(bottom-h-gap,cy+Math.sin(a)*radius*scale));
      if(reserved.some(([rx,ry,rw,rh])=>Math.abs(x-rx)<w+rw+gap&&Math.abs(y-ry)<h+rh+gap))continue;
      const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);
      let score=d+.22*Math.abs(dy)+.15*Math.max(0,Math.hypot(cx-px,cy-py)-Math.hypot(x-px,y-py));
      for(const [rx,ry,rw,rh] of reserved){
       const t=((rx-cx)*dx+(ry-cy)*dy)/(d*d);
       if(t>0&&t<1&&Math.hypot(rx-cx-t*dx,ry-cy-t*dy)<Math.min(rw,rh)+scale)score+=90*scale
      }
      if(score<cost){cost=score;best=[x,y]}
     }
     if(cost<radius*scale)break
    }
    if(!best)continue;
    const [x,y]=best;
    reserved.push([x,y,w,h]);
    set(stem,{x1:cx,y1:cy,x2:x,y2:y});
    set(plate,{x:x-w,y:y-h,width:2*w,height:2*h});
    set(text,{x,y:y+5*scale});
    for(const p of parts)p.setAttribute('visibility','visible')
   }
  };
  placeLabels();
  for(const b of balls)svg.append(b.stem);
  for(const b of balls)svg.append(b.marker,b.plate,b.text);
  if(movingBall)svg.append(movingBall);

 }
 if(proj&&!proj.unknown){const [cx,cy]=proj.pin;
 node('circle',{cx,cy,r:8*scale,fill:'#fff9dc',stroke:'#142523','stroke-width':2*scale});
 node('path',{d:`M${cx} ${cy}v${-32*scale}l${22*scale} ${7*scale}l${-22*scale} ${7*scale}`,fill:'#ef3333',stroke:'#15271d','stroke-width':1.7*scale});
 }
 const describe=s=>s.gimme?'Gimme':(s.putt?'Putt':'Shot')+' '+s.k+' · '+(Number.isFinite(s.y)?(s.putt?Math.round(s.y*3)+' ft':Math.round(s.y)+' yd'):'Distance pending')+(s.done?' · Holed':Number.isFinite(s.r)?' · '+(s.r<10?Math.round(s.r*3.28084)+' ft':Math.round(s.r/.9144)+' yd')+' left':'');
 const detail=s=>{
  const club=s.gimme?'Gimme':s.club|| (s.putt?'Putter':({0:'Driver',25:'LW',26:'Putter'}[s.selected]|| (s.selected!=null?'Club #'+s.selected:'Club unavailable'))+(s.selected!=null?' (selected)':''));
  if(s.pen)return club+' · '+s.pen+' · +1 penalty'+(s.drop?(s.pen==='OB'?' · Rehit':' · Drop taken'):' · Drop pending');
  if(!s.done)return club+' · '+({1:'Fairway',2:'Rough',3:'Deep rough',5:'Green',11:'Bunker',12:'Semi rough'}[s.surface]||'Lie unavailable');
  const n=+s.k,d=n-par;
  const name=n===1?'Hole in one':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Double bogey',3:'Triple bogey',4:'Quadruple bogey'}[d]|| (Number.isFinite(d)?(d>0?'+':'')+d:'Holed'));
  return club+(s.confirmedMake||s.putt&&!s.gimme?' · Made putt':'')+' · '+name+' ('+n+')'
 };
 const strip=el('#pv-last');
 strip.hidden=preview||!latest;
 if(!strip.hidden){
  const tag=review||rewind?'Replay':follow?'Last shot':'Last on hole';
  const title=label(latest.id)+' · Hole '+h+' · '+(latest.gimme?'Gimme':latest.putt?'Putt':'Shot')+' '+latest.k;
  const distance=describe(latest).split(' · ').slice(1).filter(t=>t!=='Holed'&&(!latest.pen||!t.endsWith(' left')));
  const line=[...distance,detail(latest)].join(' · ');
  const html='<em>'+esc(tag)+'</em><b>'+esc(title)+'</b><span>'+esc(line)+'</span>';
  strip.style.setProperty('--team',color(latest));
  if(strip.innerHTML!==html)strip.innerHTML=html
 }
 const inside=s=>!s.done&&!s.gimme&&Number.isFinite(s.r)&&s.r>=0&&s.r<=1.524&&(s.surface===5||s.surface==null&&s.putt);
 const card=s=>`<button type="button" class="pv-shot" aria-current="${s===latest}" data-replay="${(review?all:feed.shots).indexOf(s)+1}" style="--side:${color(s)}"><i>${s.gimme?'View':'↻ Replay'}</i>${esc(s.gimme?'Stroke '+s.k:describe(s))}<strong style="display:block;color:#ffe6a2;margin-top:5px">${esc(detail(s))}${inside(s)?' · Gimme range':''}</strong></button>`;
 const log=el('.pv-log'),top=log.scrollTop;
 if(preview){
  el('.pv-log').replaceChildren();
  if(!pine){
   el('#pv-recent').textContent=asset?'Capture tee · '+Math.round(length(asset.start,asset.cup)/.9144)+' yd':'Map unavailable for this hole';
   return
  }
  el('#pv-recent').textContent='Black, White and Yellow tee distances to the Saturday pin';
  const v=anchors[h];
  for(const tee of ['Black','White','Yellow']){
   const row=document.createElement('p');
   row.textContent=tee+' · '+Math.round(Math.hypot(v[tee][0]-v.Saturday[0],v[tee][2]-v.Saturday[2])/.9144)+' yd';
   el('.pv-log').append(row)
  }
  return
 }
 const players=new Map();
 for(const r of data.Rounds||[])if(r.match===match&&r.player)players.set(r.player,{id:r.player,side:r.side});
 for(const s of feed.shots)players.set(s.id,s);
 const info=data.Holes.find(x=>+x.week===viewerWeek&&actualHole(x)===h);
 const summary=s=>{
  if(!s)return 'Waiting';
  if(s.pen)return s.pen+' · +1 penalty · Next '+(s.k+2);
  if(s.done)return (s.gimme?'Gimme · ':'')+detail(s).split(' · ').slice(1).join(' · ');
  if(s.gimme)return 'Gimme';
  if(inside(s))return 'Gimme range · '+(s.r/.3048).toFixed(1)+' ft';
  const result=({'-2':'eagle','-1':'birdie',0:'par',1:'bogey',2:'double bogey'})[+s.k+1-par];
  return (s.surface===5?'Putting':'Hitting')+(result?' for '+result:' shot '+(+s.k+1))
 };
 el('#pv-recent').textContent=latest?.pen?label(latest.id)+' · '+latest.pen+' · +1 penalty':green&&proj&&!proj.unknown?'Dashed circle · 5 ft gimme range':'';
 log.innerHTML=[...players.values()].filter(visibleShot).sort((a,b)=>String(a.side).localeCompare(String(b.side))).map(p=>{
  const list=all.filter(s=>s.id===p.id),last=list.at(-1);
  const r=data.Rounds?.find(x=>x.match===match&&x.player===p.id);
  const strokes=r&&info?.rank&&Number.isFinite(playingShots(r))?League.strokes(playingShots(r),+info.rank):0;
  return `<div class="pv-player" style="--side:${color(p)}"><button type="button" class="pv-head" data-player="${esc(p.id)}" aria-expanded="${expandedPlayers.has(p.id)}"><b>${esc(label(p.id))}${strokes>0?' •'.repeat(Math.min(3,strokes)):strokes<0?' −1':''}</b><span>${esc(summary(last))}</span></button><div class="pv-history" ${expandedPlayers.has(p.id)?'':'hidden'}>${list.map(card).join('')||'<p>Waiting for first shot</p>'}</div></div>`
 }).join('');
 log.scrollTop=top;
 if(!mapped&&!latest&&!review&&!watched)el('#pv-state').textContent=connection;
 if(watched&&!latest)el('#pv-state').textContent=all.length?'Play '+label(watched)+'’s shots':'Waiting for '+label(watched);else if(review)el('#pv-state').textContent=latest?label(latest.id)+' · '+describe(latest):all.length?'Choose a shot or play this hole':connection;

 if(rewind)el('#pv-state').textContent='Replaying a previous shot · Return to live to catch up';
}
function followPlay(){
 const last=review?holeShots()[cursor-1]:rewind?feed.shots[rewind-1]:feed.shots.filter(visibleShot).at(-1);
 if(last){h=last.h;green=!!(last.putt||last.gimme||last.a&&last.c&&length(last.a,last.c)<30&&last.r!=null&&last.r<28)}
}
async function refresh(token){
 if(!dlg.open||session!==token)return;
 try{
 const r=review&&Object.hasOwn(recovered,match)?{json:async()=>recovered[match]}:await fetch(window.LEAGUE_CONFIG.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'syncPineRead',match}),signal:AbortSignal.timeout(15000)});
 const d=await r.json();if(session!==token)return;
 if(!d.ok||!Array.isArray(d.shots))throw Error();
 if(!review&&feed.updated&&feed.updated===d.updated&&!connection.startsWith('Shot feed unavailable')){timer=setTimeout(()=>refresh(token),12000);return}
 if(follow)focusId=null;feed={...d,shots:penalties(d.shots.filter(s=>holes.includes(s.h)),match)};
 connection=d.updated?'Last shot update '+new Date(d.updated).toLocaleTimeString():'Waiting for the first shot.';
 if(review)connection=feed.shots.length?'Match replay':'Scorecard only · No recorded shots available';if(follow)followPlay()
 }catch{if(session!==token)return;connection='Shot feed unavailable. Showing saved scores.'}
 renderMap();if(!review||connection.startsWith("Shot feed unavailable"))timer=setTimeout(()=>refresh(token),12000)
}

function pause(keep=false){
 clearInterval(playback);playback=null;resume=keep;
 el('#pv-play').textContent=keep?'Resume':'Play hole'
}
function seek(n,manual=false){
 const all=holeShots();
 cursor=Math.max(0,Math.min(all.length,n));
 const shot=all[cursor-1];
 focusId=manual?shot?.id:null;lastMotion=null;explicit=!!shot;
 green=false;followPlay();renderMap();
 if(cursor>=all.length)pause()
}
el('#pv-cursor').oninput=e=>{pause();seek(+e.target.value,true)};
dlg.onclick=e=>{
 if(e.target.closest('.pv-map')&&lensState){
  if(ignoreTap){ignoreTap=false;return}
  const r=el('.pv-lens').getBoundingClientRect();
  const z=(manualZoom||lensState.auto)[0];
  manualZoom=[Math.min(3,Math.max(1.6,z)),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  applyLens();return
 }
 const b=e.target.closest('button');if(!b)return;
 if(['pv-auto','pv-minus','pv-plus'].includes(b.id)){
  const [z,x,y]=manualZoom||lensState.auto;
  manualZoom=b.id==='pv-auto'?null:[Math.max(1,Math.min(3,z+(b.id==='pv-plus'?.5:-.5))),x,y];
  applyLens();return
 }
 if(b.dataset.player){
  const id=b.dataset.player,open=!expandedPlayers.has(id);
  if(open)expandedPlayers.add(id);else expandedPlayers.delete(id);
  b.setAttribute('aria-expanded',String(open));b.nextElementSibling.hidden=!open;return
 }
 if(b.dataset.replay){
  pause();const n=Number(b.dataset.replay);follow=false;
  if(review)seek(n,true);
  else{rewind=n;focusId=feed.shots[n-1].id;lastMotion=null;explicit=true;followPlay();renderMap()}
  showMap();return
 }
 if(b.id==='pv-exit'){dlg.close();return}
 if(b.id==='pv-play'){
  if(playback){pause(true);return}
  const start=resume?cursor+1:1;resume=false;
  el('#pv-play').textContent='Pause';
  playback=setInterval(()=>seek(cursor+1),3000);
  seek(start);showMap();return
 }
 pause();
 if(b.id==='pv-prev'||b.id==='pv-next'){seek(cursor+(b.id==='pv-prev'?-1:1),true);return}
 if(b.id==="pv-follow"||b.dataset.hole){focusId=null;rewind=0;}follow=b.id==='pv-follow';
 if(follow)followPlay();else if(b.dataset.hole){
  h=+b.dataset.hole;green=false;cursor=0;lastMotion=null;el('.pv-log').scrollTop=0;
 }else green=b.id==='pv-green';
 renderMap()
};
dlg.onclose=()=>{endPan();pause();session++;clearTimeout(timer);clearTimeout(scoreTimer)};
const selector='.scorer-action[data-match]';
let statusKnown=false,courseReady=false,checkingMaps=false;
async function checkMaps(){
 if(checkingMaps||courseReady||!document.querySelector('.scorer-action[data-match^="W5"]'))return;
 checkingMaps=true;
 try{
  await Promise.all(pineHoles.flatMap(h=>['hole','green'].map(async type=>{
   const img=new Image();img.src='pine/'+h+'-'+type+'.png';await img.decode();
   const size=maps[h][type==='green'?3:0];
   if(!anchors[h]?.Saturday||img.naturalWidth!==size[0]||img.naturalHeight!==size[1])throw Error('Incomplete maps')
  })));
  courseReady=true;install()
 }catch{setTimeout(()=>{checkingMaps=false},60000)}
}
function install(){
 checkMaps();
 document.querySelectorAll(selector).forEach(div=>{
 const id=div.dataset.match,game=data.Matches.find(x=>x.id===id);
 if(!game||+game.week<5||!['STABLEFORD','BEST_BALL','SINGLES'].includes(League.formatFor(data,game)))return;
 const layout=layoutFor(+game.week);
 if(layout.length!==9||new Set(layout.map(actualHole)).size!==9||layout.some(o=>!Number.isInteger(actualHole(o))||actualHole(o)<1||actualHole(o)>18))return;
 let btn=div.previousElementSibling?.classList.contains('pv-launch')?div.previousElementSibling:null;
 const final=!!div.closest('.schedule-match')?.querySelector('.badge-final');
 
 const started=data.Rounds?.some(r=>r.match===id&&layout.some((_,i)=>+r['h'+(i+1)]>0));
 const before=!started&&!available[id]&&!(final&&Object.hasOwn(recovered,id));
 prepareMaps(+game.week);
 const valid=+game.week!==5?layout.every(o=>packs.get(+game.week)?.holes[actualHole(o)]):/^W5[AB]-[12]$/.test(id)&&pineHoles.every((n,i)=>data.Holes.some(o=>+o.week===5&&+o.hole===i+1&&+o.courseHole===n));
 if(before&&(!statusKnown||(+game.week===5&&!courseReady)||!valid||started||final)){btn?.remove();return}
 if(!btn){btn=document.createElement('button');div.before(btn)}
 const cls='pv-launch '+(before?'preview':final?'review':'live');
 
 btn.className=cls;btn.dataset.matchId=id;
 const caption=final&&!available[id]&&!Object.hasOwn(recovered,id)?'Review scores':before?'Preview Course':final?'Review Match':'Follow Live';
 if(btn.textContent!==caption)btn.textContent=caption;
 btn.onclick=()=>{expandedPlayers.clear();zoomKey='';manualZoom=null;preview=before;focusId=null;rewind=0;review=final;cursor=0;match=id;configure(game);if(final&&!available[id]&&!Object.hasOwn(recovered,id))h=holes.at(-1);setupWatch();green=false;follow=true;feed={shots:[]};scoreStale=false;connection=preview?'Course preview':'Checking shot feed…';dlg.showModal();dlg.scrollTop=0;el('.pv-grid>div:last-child').scrollTop=0;renderMap();session++;prepareMaps(viewerWeek);if(!preview)refresh(session);if(!preview&&!review)pollScores(session)};
 })
}
let scrambleTimer;
function scrambleScores(){
 const root=document.querySelector('.schedule-scramble-results');
 clearTimeout(scrambleTimer);
 if(!root||typeof week==='undefined')return;
 const layout=layoutFor(+week),cards=(data.Scramble||[]).filter(r=>+r.week===+week);
 if(!cards.length||layout.length!==9)return;
 const rows=cards.map(r=>{
  const done=layout.filter(o=>+r['h'+o.hole]>0);
  const total=done.reduce((a,o)=>a+Number(r['h'+o.hole]),0);
  const diff=total-done.reduce((a,o)=>a+Number(o.par),0);
  return {name:data.Teams.find(t=>t.id===r.team)?.name||r.team,count:done.length,total,diff}
 });
 if(rows.every(r=>r.count===9))return;
 if(rows.some(r=>r.count)&&!root.querySelector('.cast-scramble')){
  const box=document.createElement('div');box.className='cast-scramble table-wrap';
  box.innerHTML='<table><caption>Live scramble · gross scores</caption><thead><tr><th>Team</th><th>Played</th><th>Gross</th><th>To par</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+r.count+'</td><td>'+(r.total||'—')+'</td><td>'+esc(!r.count?'—':r.diff===0?'E':r.diff>0?'+'+r.diff:r.diff)+'</td></tr>').join('')+'</tbody></table>';
  root.prepend(box)
 }
 if(!document.hidden)scrambleTimer=setTimeout(()=>{if(root.isConnected&&!document.hidden)load()},13000)
}

let pending=false,checked=0;
async function check(){
 scrambleScores();install();
 if(pending||document.hidden||!document.querySelector(selector)||Date.now()-checked<12000)return;
 checked=Date.now();pending=true;
 try{
 const res=await fetch(window.LEAGUE_CONFIG.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'syncPineRead',match:'status'}),signal:AbortSignal.timeout(15000)});
 const d=await res.json();if(d.ok&&d.matches){statusKnown=true;statusKnown=true;available=d.matches;install()}
 }catch{}finally{pending=false}
}
new MutationObserver(check).observe(document.getElementById('view'),{childList:true,subtree:true});
document.addEventListener('visibilitychange',check);setInterval(check,18000);check()
})();
