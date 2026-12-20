function handicapLabel(value){return value!==null&&value!==''&&Number.isFinite(Number(value))&&Number(value)<0?'+'+Math.abs(Number(value)):String(value??'—');}
const decimal=v=>Number.isFinite(Number(v))&&v!==null&&v!==''?Number(v).toFixed(2):'—';
const money=v=>v===null||v===''?'Not set':'$'+Number(v).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
function teamPrizes(){
 const championship=model.fixtures.find(f=>f.id==='FINAL'),third=model.fixtures.find(f=>f.id==='THIRD');
 const decided=f=>model.seeded&&f?.complete&&f.winner;
 const places=[{place:'1st · Champion',team:decided(championship)?championship.winner:null,each:100},{place:'2nd · Runner-up',team:decided(championship)?championship.loser:null,each:75},{place:'3rd · Third-place winner',team:decided(third)?third.winner:null,each:50}];
 return `<section class="card" style="margin-top:24px"><h3>Team playoff prizes</h3><div class="table-wrap"><table><thead><tr><th>Finish</th><th>Team</th><th>Per player</th><th>Team total</th></tr></thead><tbody>${places.map(p=>`<tr><td>${p.place}</td><td>${p.team?esc(name(p.team)):'Pending playoff result'}</td><td>${money(p.each)}</td><td>${money(p.each*4)}</td></tr>`).join('')}</tbody></table></div><p class="note">Based on final playoff results, with four payouts per team. Fourth place has no team payout. Team prizes are separate from individual awards and skins; the individual no-double-dipping rule does not reduce these prizes.</p></section>`;
}
function seasonAwards(){
 const a=LeagueExtras.awards(data);
 function board(title,result,metric){const aFinished=a.finished;const rows=[...result.rows].sort((a,b)=>(metric==='net'&&!aFinished?b.rounds.length-a.rounds.length:Number(!!b.rounds.length)-Number(!!a.rounds.length))||(metric==='net'?a.total-b.total:b.total-a.total)||a.name.localeCompare(b.name));return `<section class="card award-board"><h3>${title}</h3><div class="award-list">${rows.map(p=>{const rank=p.rounds.length?1+rows.filter(q=>q.rounds.length&&(metric==='net'&&!a.finished?(q.rounds.length>p.rounds.length||q.rounds.length===p.rounds.length&&q.total<p.total):(metric==='net'?q.total<p.total:q.total>p.total))).length:'—',prize=a.finished?p.prize:p.projectedPrize;return `<article class="award-row"><span class="award-rank" aria-label="Place ${esc(rank)}">${esc(rank)}</span><div class="award-player"><strong>${esc(p.name)}</strong><small>${p.rounds.length} of ${a.required} rounds${p.rounds.length>=a.required?' · Qualified':''}</small></div><div class="award-result"><strong>${p.rounds.length?p.total:'—'}</strong><small>${metric==='net'?'Net score':'Points'}</small>${metric==='net'?`<span class="award-par">${esc(lowNetToPar(p))} to par</span>`:''}</div><div class="award-prize"><strong>${prize==null?'—':money(prize)}</strong><small>${a.finished?'Prize':'Est. prize'}</small></div></article>`;}).join('')}</div><details class="pair"><summary>Round history</summary>${rows.filter(p=>p.kept.length).map(p=>`<p><strong>${esc(p.name)}</strong>: ${[...p.kept].sort((a,b)=>a.week-b.week).map(r=>'W'+esc(r.week)+': '+esc(r[metric])).join(' · ')}</p>`).join('')}</details></section>`;}

 return heading('The season-long chase','Low net: rounds played, then lowest net. Stableford: highest points lead.')+`<p class="notice notice-info">${a.finished?'Season closed.':'Current scores and prize estimates update as rounds are entered.'} Best ${a.required} rounds count. Ties share prizes. One individual prize per player: larger payout wins; equal payouts go to Low Net.</p><details class="pair"><summary>Qualification rules</summary><p>${a.required} eligible rounds are required at season end. The requirement drops to nine only if nobody reaches ten. Scramble rounds do not count. During the season, low net lists more completed rounds first, then lowest net score. Final prizes use qualifying best-round totals. Players must meet the round requirement to win.</p></details>${a.payoutPending?'<div class="notice">Prize amounts await admin setup.</div>':''}${a.pending?'<div class="notice">No players met the required rounds; final awards await an admin decision.</div>':''}${(a.unawarded||[]).length?'<div class="notice">Unallocated prize money awaits an admin decision.</div>':''}<div class="grid">${board('Low net',a.net,'net')}${board('Stableford',a.stableford,'stableford')}</div>${teamPrizes()}`;
}

function weeklySkins(){
 const s=LeagueExtras.skins(data).find(s=>s.week===week),w=data.Weeks.find(w=>+w.week===week);if(!s||!w)return '<p class="notice notice-info">No skins scheduled.</p>';
 const label=id=>s.team?name(id):player(id),holes=data.Holes.filter(h=>+h.week===week),pot=s.pot??80;
 const par=h=>holes.find(x=>+x.hole===+h.hole)?.par;
 const grossFor=(id,hole)=>data.Rounds.find(r=>r.player===id&&data.Matches.some(m=>m.id===r.match&&+m.week===week))?.['h'+hole];
 const grossLeaders=h=>h.leaders.map(id=>{const g=grossFor(id,h.hole);return `<span class="skin-gross-leader">${h.leaders.length>1?esc(label(id))+': ':''}${g==null||g===''?'—':golfScore(g,par(h))}</span>`;}).join('')||'—';

 const scoreWord=(score,holePar)=>{if(!Number.isFinite(+holePar))return score+' strokes';const n=score-Number(holePar);return n<=-3?'albatross':n===-2?'eagle':n===-1?'birdie':n===0?'par':n===1?'bogey':n===2?'double bogey':n+' over par';};

 return heading('Skins watch',`${weekDates(w.week)} · ${s.team?'Gross team':'Net individual'} skins`,`<label>Week <select id="week">${data.Weeks.map(w=>`<option value="${w.week}" ${+w.week===week?'selected':''}>${w.week} · ${weekDates(w.week)}</option>`).join('')}</select></label>`)+`<div class="notice ${s.lastWeekHold?'':'notice-info'}">${s.complete?'All scorecards complete.':'Estimated payouts based on current leaders; unplayed scores can tie or beat them.'} ${s.pot===null?'Using the $80 base pot for estimates; earlier weeks must finish to confirm carryover.':'Total pot: '+money(pot)+'.'} ${s.lastWeekHold?'Final-week pot awaits an admin decision.':s.complete&&!s.total?'No outright skins; the pot carries forward.':''}</div><h3> ${s.complete?'Skins and payouts':'Current skins leaders'}</h3><div class="skins-leader-grid">${[...s.payouts].sort((a,b)=>b.count-a.count||label(a.entity).localeCompare(label(b.entity))).map(p=>`<article class="skin-leader-card"><header class="skin-leader-header"><div><h4>${esc(label(p.entity))}</h4><span class="skin-count">${p.count} ${p.count===1?'skin':'skins'}</span></div><div class="skin-cash"><strong>${money(p.calculated??(s.total?pot*p.count/s.total:0))}</strong><span>${s.complete&&s.pot!==null?'Payout':'Estimated payout'}</span></div></header><ul class="skin-hole-list">${s.holes.filter(h=>h.leaders.length===1&&h.leaders[0]===p.entity).map(h=>{const r=s.team?(data.Scramble||[]).find(r=>+r.week===week&&r.team===p.entity):data.Rounds.find(r=>r.player===p.entity&&data.Matches.some(m=>m.id===r.match&&+m.week===week));const gross=r?.['h'+h.hole];return `<li><div class="skin-hole-title"><strong>Hole ${esc(courseHoleLabel(week,h.hole))}</strong><span>Par ${esc(par(h)??'—')}</span></div><div class="skin-hole-result"><div class="skin-score-pair"><div class="skin-score-value"><span>${s.team?'Gross':'Net'}</span>${golfScore(h.low,par(h))}<small>${esc(scoreWord(h.low,par(h)))}</small></div>${!s.team?`<div class="skin-score-value"><span>Gross</span>${gross==null||gross===''?'—':golfScore(gross,par(h))}<small>${esc(gross==null||gross===''?'':Number(gross)===1?'hole in one':scoreWord(Number(gross),par(h)))}</small></div>`:''}</div></div></li>`;}).join('')}</ul></article>`).join('')||'<p class="notice notice-info">No outright skins currently.</p>'}</div><h3>Hole breakdown</h3><div class="table-wrap"><table class="skins-breakdown ${s.team?'skins-team':'skins-individual'}"><thead><tr><th>Hole</th><th>Par</th><th>Low ${s.team?'gross':'net'}</th>${!s.team?'<th>Gross of leader(s)</th>':''}<th>Current leader(s)</th><th>Still to score</th><th>Status</th></tr></thead><tbody>${s.holes.map(h=>`<tr class="${h.leaders.length===1?(s.complete?'skin-hole-won':'skin-hole-leading'):''}"><td>${esc(courseHoleLabel(week,h.hole))}</td><td>${esc(par(h)??'—')}</td><td>${h.low===null?'—':golfScore(h.low,par(h))}</td>${!s.team?`<td>${grossLeaders(h)}</td>`:''}<td class="skin-hole-names">${h.leaders.length===1?`<strong>${esc(label(h.leaders[0]))}</strong>`:h.leaders.map(id=>esc(label(id))).join(', ')||'—'}</td><td>${h.remaining}</td><td>${h.leaders.length===1?`<span class="skin-outcome">${s.complete?'✓ Skin won':'Provisional leader'}</span>`:s.complete?'Sawed':esc(String(h.state).replace(/cancell?ed|tied/gi,'Sawed'))}</td></tr>`).join('')}</tbody></table></div><p class="note">Payouts are per skin. Tied skins are sawed; an even lower score can still win. Net skins use 100% through Week 4 and 90% from Week 5, independent of opponents. Circles mark birdies; double circles mark eagles or better for the labeled net or gross score. Gross and net descriptions identify strokes received. Estimated payouts are not final until all scores and carryover are known.</p>`;
}

function alphabeticHandicaps(rows){
 const display=h=>String(player(h.player)).trim();
 const first=h=>display(h).split(/\s+/)[0];
 return [...rows].sort((a,b)=>first(a).localeCompare(first(b),'en',{sensitivity:'base'})||display(a).localeCompare(display(b),'en',{sensitivity:'base'})||String(a.player).localeCompare(String(b.player)));
}
// Preserve explicit decisions and binding movement limits. Otherwise retain
// the full precision of the selected differentials through the allowance.
// The historical reference only identifies a constrained saved value.
// Never subtract it from the differential used for the 90% display.
function playingBasis(full,calc,zero,locked){
 if(full==null||String(full).trim()===''||!Number.isFinite(Number(full)))return null;
 const target=LeagueExtras.handicapTarget(calc,zero);
 return !locked&&target===Number(full)&&Number.isFinite(calc?.base)?calc.base:Number(full);
}
function currentPlayingBasis(h,value){
 const last=h?.steps?.at(-1);
 return playingBasis(value,h?.calculation,h?.zeroReference,
  data.baselinePending||!h?.approved||last?.type==='override'||last?.frozen);
}
function playingLabel(basis){
 if(basis==null)return '—';
 const adjusted=basis*90/100;
 return handicapLabel(League.round(adjusted+Math.sign(adjusted)*1e-10));
}
function handicapHistory(h){
 if(!h)return '<p class="note">Score history is not available yet.</p>';
 const calc=h.calculation,selected=new Set(calc?.selected||[]),manual=h.steps.filter(r=>r.type==='override'&&!String(r.id).startsWith('five-seven-transition-'));
 return `<div class="table-wrap"><table><thead><tr><th>Round</th><th>Differential</th><th>Counts</th></tr></thead><tbody>${h.window.map((r,i)=>`<tr><td>${esc(r.season)} · Week ${esc(r.week)}</td><td>${decimal(r.adjusted)}</td><td>${calc?.held?'—':selected.has(i)?'Yes':'No'}</td></tr>`).join('')}</tbody></table></div><p class="handicap-math">${calc&&!calc.held?`Best ${calc.keptCount} of ${calc.count}: (${h.window.filter((r,i)=>selected.has(i)).map(r=>decimal(r.adjusted)).join(' + ')}) ÷ ${calc.keptCount} = <strong>${decimal(calc.base)}</strong>.<br>`:'Starting handicap is held until three eligible rounds are finalized, unless manually adjusted.'}</p>${manual.length?`<h4>Admin adjustments</h4>${manual.map(r=>`<p>After Week ${esc(r.week)}: ${esc(handicapLabel(r.before))} → ${esc(handicapLabel(r.after))} · ${esc(r.reason)}</p>`).join('')}`:''}${upcomingHandicapSection(h)}`;
}
function handicapView(){return teams();}
function teamHandicaps(){
 const hh=LeagueExtras.handicaps(data);
 return heading('Teams / Handicaps','Playing handicaps · 90% allowance from Week 5')+`${data.baselinePending?'<div class="notice">History changes await admin approval. Saved handicaps remain in use.</div>':''}<div class="grid teams-handicaps">${data.Teams.map(t=>`<section class="card"><h3>${team(t.id)}</h3>${data.Players.filter(p=>p.team===t.id).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>{const h=hh.find(h=>h.player===p.id),value=data.baselinePending?p.hcp:h?.current??p.hcp,basis=currentPlayingBasis(h,value),mark=String(h?.tee).toLowerCase()==='forward'?'▼':String(h?.tee).toLowerCase()==='back'?'▲':'';return `<article class="team-player"><div class="team-player-name"><strong>${esc(p.name)}</strong><span class="player-handicap" aria-label="90% playing handicap ${esc(playingLabel(basis))}">${esc(playingLabel(basis))}${mark}</span></div><details class="player-history" data-player-history="${esc(p.id)}"><summary>Score history & calculation</summary><p>${basis==null?'No handicap available':basis===Number(value)&&h?.calculation?.base!==basis?'Saved or limited handicap':'Differential basis'} ${decimal(basis)} × 90% → <strong>${esc(playingLabel(basis))} playing</strong> after rounding</p>${handicapHistory(h)}</details></article>`;}).join('')||'<p>Roster to be announced.</p>'}</section>`).join('')}</div><p class="note">▲ Back tees · ▼ Forward tees · Unmarked = middle tees. Best ball and singles subtract the lowest playing handicap in the match. A plus handicap, such as +1, gives a stroke back. Weekly changes are limited to two down or two up. Saved match handicaps remain fixed on the scorecards.</p>`;
}

function upcomingHandicapSteps(h){
 if(!h||data.baselinePending||!h.approved||!Number.isFinite(h.current))return [];
 const c=LeagueExtras.config(data),zero=0;
 if(!Number.isFinite(zero))return [];
 const finalized=new Set((data.HandicapWeeks||[]).map(w=>+w.week)),completed=new Set(model.results.filter(p=>p.complete).map(p=>p.id));
 const pending=LeagueExtras.individualRounds(data).filter(r=>r.player===h.player&&r.eligible&&!finalized.has(r.week)&&completed.has(r.match)).sort((a,b)=>a.week-b.week);
 let current=h.current,window=h.window.map(r=>({week:r.week,season:r.season,adjusted:r.adjusted}));
 return pending.map(r=>{
  window=[...window,{week:r.week,season:'Current',adjusted:r.raw}].slice(-7);
  const calc=LeagueExtras.index(window.map(x=>x.adjusted)),before=current,frozen=r.week>10&&String(c.resumePlayoffUpdates).toLowerCase()!=='true';
  current=LeagueExtras.nextHandicap(current,calc,r.week>=5?0:Number(c.zeroReference),frozen,r.week>=Number(c.twoStrokeFromWeek||Infinity)?2:1);
  if(String(c.allowPlusHandicaps).toLowerCase()!=='true'||r.week<Number(c.plusHandicapsFromWeek||1))current=Math.max(0,current);
  const basis=playingBasis(current,calc,r.week>=5?0:Number(c.zeroReference),frozen);
  return {basis,round:r,window:[...window],calc,before,after:current,frozen,zero};
 });
}
function upcomingHandicapSection(h){
 const steps=upcomingHandicapSteps(h);if(!steps.length)return '';
 return `<section class="upcoming-handicap"><h4>Upcoming handicap estimate</h4>${steps.map(s=>{const kept=new Set(s.calc?.selected||[]),r=s.round;return `<p><strong>New round · Week ${esc(r.week)}</strong><br>Gross ${esc(r.gross)} · Score to par ${r.raw>0?'+':''}${esc(r.raw)} · Estimated differential ${decimal(r.raw)}</p>${s.calc.held?'<p>Fewer than three eligible rounds: keep the current handicap.</p>':`<p>Best ${s.calc.keptCount} of ${s.calc.count}: (${s.window.filter((r,i)=>kept.has(i)).map(r=>decimal(r.adjusted)).join(' + ')}) ÷ ${s.calc.keptCount} = <strong>${decimal(s.calc.base)}</strong>.<br>Apply 90% before rounding. Weekly movement is limited to two strokes${s.frozen?' and the playoff handicap freeze':''}.</p>`}<p>Estimated next playing handicap (90%): <strong>${esc(playingLabel(s.basis))}</strong> <span class="note">(current: ${esc(playingLabel(currentPlayingBasis(h,h.current)))} · basis: ${decimal(s.basis)} × 90%)</span></p>`;}).join('')}<p class="note">Preview only: new rounds assume zero course-difficulty adjustment. The final weekly adjustment may change this estimate. Current and saved match handicaps do not change here.</p></section>`;
}
