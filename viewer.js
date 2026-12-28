window.initializeHomeViewer = function initializeHomeViewer(){
const D=window.DATA, $=s=>document.querySelector(s);
const SRCK={'네이버':'naver','직방':'zigbang','다방':'dabang','당근':'daangn','럭셔리앤하우스':'luxe'}, SRCN={'네이버':'네이버부동산','직방':'직방','다방':'다방','당근':'당근부동산','럭셔리앤하우스':'럭셔리앤하우스'};
let cur=null, idx=0, list=[], navList=[];
let scoreRanks=new Map();
let returnFocus=null, returnKey='', listScroll=0, bodyStyles=null, historyPending=false;
const NEWLIST=()=>[...D.top,...D.rest].filter(r=>r.isNew&&r.status!=='gone');
const AL=D.alias||{};const resolve=k=>{let x=String(k);const visited=new Set();while(typeof AL[x]==='string'&&!visited.has(x)){visited.add(x);x=AL[x]}return x};
const R=window.RECO||{picks:[],criteria:[],excluded:[]}; const RM={}; R.picks.forEach((p,i)=>{p.i=i+1;p.k=resolve(p.k);RM[p.k]=p});
const V=window.VIEW30||{picks:[],criteria:[],excluded:[]}; const VM={}; V.picks.forEach((p,i)=>{p.i=i+1;p.k=resolve(p.k);VM[p.k]=p});
const ALL=()=>[...D.top,...D.rest];
const companionLink=r=>/^zigbang_[0-9]+$/.test(r.companion) ?
  'https://www.zigbang.com/home/villa/items/'+r.companion.slice(8) : '';
const onSource=(r,src)=>r.src===src || (src==='직방' && !!companionLink(r));
function unitType(r) {
  if(r.k==='daangn_4652894')return '상가주택 5층';
  if(r.type==='타운하우스')return r.type;
  if(r.naverPhotos || r.luxePhotos)return r.type;
  const kind=[r.buildingType,r.usage,r.sub,r.type].filter(Boolean).join(' ');
  if(kind.includes('오피스텔'))return '오피스텔';
  if(kind.includes('다가구주택')||/다가구\s*주택/.test(r.desc))return '다가구주택';
  if(kind.includes('단독주택'))return '단독주택';
  if(kind.includes('아파트'))return '아파트';
  if(kind.includes('빌라')||/다세대|연립/.test(kind))return '빌라';
  return r.type||'유형 미기재';
}
for(const row of ALL()){
  row.kindLabel=unitType(row);
  const parking=window.ListingFacts.parking(row);
  row.p2=parking.kind==='known'&&parking.allocationCount>=2;
  row.space=window.spacePicks?.[row.k]||row.space;
  if(!row.space){
    const feature=(row.desc||'').split(/[\n|]/).find(t=>t.length<96&&!/불가|아님|없|미포함|아니|제외|찾으|전문|공용/.test(t)&&/전용\s*(?:루프탑|정원|옥상|테라스)|단독\s*(?:루프탑|옥상|테라스)|중정이 있는|복층\s*(?:구조|계단|거실)|노출\s*콘크리트|아치형\s*(?:창|문)|건축가\s*설계/.test(t));
    if(feature)row.space={label:feature.match(/루프탑|정원|옥상|테라스|중정|복층|노출\s*콘크리트|아치형\s*(?:창|문)|건축가\s*설계/)[0]+' 언급',note:feature.trim(),photo:0};
  }
}
const focusArea=r=>/^(한남동|이태원동|약수동|신당동|옥수동|성수동[12]가|성수동)$/.test(r.dong);
for(const row of ALL()){
  window.reviewOutlook(row);
  window.applyHouseStyles(row);
}
const TIERN={S:'최우선',A:'강력 추천',B:'대안'};
const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const SS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const normalizeFavorites=keys=>new Set((Array.isArray(keys)?keys:[]).filter(k=>typeof k==='string').map(resolve));
const storedFavorites=LS('h100.favs');
let favs=normalizeFavorites(storedFavorites),memos=LS('h100.memos')||{};let seen=new Set(LS('h100.seen')||[]);
if(Array.isArray(storedFavorites)&&JSON.stringify(storedFavorites)!==JSON.stringify([...favs]))SS('h100.favs',[...favs]);
let preferenceProfile,scoreCache=new Map();
function rebuildScores(){preferenceProfile=window.PreferenceScore.create(ALL(),ALL().filter(x=>favs.has(x.k)).map(x=>x.k),AL);scoreCache=new Map(ALL().map(r=>[r.k,preferenceProfile.score(r)]))}
const scoreFor=r=>scoreCache.get(r.k)||preferenceProfile.score(r);
const scoreLabel=r=>{const score=scoreFor(r),name=preferenceProfile.matchedCount?'맞춤 점수':'조건 점수';return score.total==null?`${name} 미산정`:`${name} ${score.total} / 100점`};
const SCORE_HELP='세대 주차, 전용면적, 화장실, 주택 유형과 독립성, 전망, 촬영에 참고할 구조, 방음 시설, 법인계약 표기를 반영한 조건 점수에 이 브라우저에서 하트를 누른 매물과의 유사도 가산점을 최대 30점 더합니다. 합계는 100점을 넘지 않으며, 확인된 하트가 5건 미만이면 가산 강도를 낮춥니다. 점수가 같으면 한남·이태원·약수(신당)·옥수·성수와 선호하는 공간 특징을 먼저 봅니다. 기본 점수가 없으면 점수를 만들지 않습니다.';
rebuildScores();
function setSeen(k,v){ if(v)seen.add(k); else seen.delete(k); SS('h100.seen',[...seen]); const c=document.querySelector(`.card[data-k="${k}"]`); if(c){c.classList.toggle('seen',v); const e=c.querySelector('.eye'); if(e){e.classList.toggle('on',v); e.textContent=v?'봤음':'안 봄'}} updCount(); }
const DEFAULT_STATE={uiRevision:'priority-v1',q:'',zone:'',dong:'',type:'',src:'',deposit:'',mood:'',rent:600,py:15,corp:false,imm:false,whole:false,recent:false,picked:false,b2:false,p2:false,framed:false,monthly:false,space:false,solo:false,size20:false,outlook:false,studio:false,sound:false,fav:false,eye:'',sort:'score'};
const SORTS=['outdoor','score','rent','rentd','py','ppy','dh','ds','dep','confirm','nph','p2','prom'];
const st={...DEFAULT_STATE};
function restoreFilters(saved){
  // Retain user filters, never apply an obsolete collection or shortlist limit.
  for(const key of Object.keys(DEFAULT_STATE))st[key]=saved?.[key]??DEFAULT_STATE[key];
  if(st.uiRevision!==DEFAULT_STATE.uiRevision||!SORTS.includes(st.sort))st.sort='score';
  if(!Array.from($('#zone').options).some(o=>o.value===st.zone))st.zone='';
  st.uiRevision=DEFAULT_STATE.uiRevision;
}
restoreFilters(LS('h100.st'));
const params=new URLSearchParams(location.search);
const matchView=params.get('match')==='1';
const picksView=params.get('picked')==='1';
const daangnView=params.get('src')==='daangn';
const focusView=params.get('area')==='focus';
const moodView=Array.from($('#mood').options).find(o=>o.value===params.get('style'))?.value||'';
const fitView=params.get('fit')==='1';
const fitDefaults={deposit:'10000',rent:600,py:0,p2:true,b2:true,monthly:true,sort:'outdoor'};
const budgetActive=()=>st.p2&&st.b2&&st.monthly&&st.rent===600&&st.deposit==='10000';
const sharedView=fitView||params.get('space')==='1'||matchView||picksView||daangnView||focusView||!!moodView;
const rentMax=Math.max(600,...ALL().map(r=>Math.ceil((Number(r.rent)||0)/10)*10));
$('#rent').max=rentMax;
st.rent=Math.min(rentMax,st.rent);
if(sharedView)Object.assign(st,DEFAULT_STATE,{space:params.get('space')==='1',p2:matchView,b2:matchView,picked:picksView,src:daangnView?'당근':'',
  zone:focusView?'focus':'',mood:moodView,rent:picksView||daangnView||params.get('rent')==='all'?rentMax:DEFAULT_STATE.rent,
  py:focusView?20:daangnView?0:DEFAULT_STATE.py});
if(fitView)Object.assign(st,DEFAULT_STATE,fitDefaults,{
  zone:focusView?'focus':'',
  framed:params.get('view')==='1',whole:params.get('whole')==='1'
});
const switches=['framed','monthly','corp','imm','whole','recent','picked','b2','p2','space','solo','size20','outlook','studio','sound'];

const won=v=>v==null?'-':(v>=10000?(v/10000).toFixed(v%10000?1:0)+'억':Math.round(v).toLocaleString('ko-KR')+'만');
const pyf=r=>r.py?`${r.py.toFixed(r.py%1?1:0)}평`:'-';
const listingTitle=r=>window.ListingFacts.title(r);
const km=v=>v==null?'-':(v<1?Math.round(v*1000)+'m':v.toFixed(1)+'km');
const img=(r,i,t)=>r.photoUrls?.[i-1]||`https://raw.githubusercontent.com/jhkim-lgtm/home-100/refs/heads/main/img/${r.k}/${t?'t':''}${i}.jpg`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titleHTML=r=>listingTitle(r).split(' / ').map(part=>`<span class="price-part">${esc(part)}</span>`).join(' / ');
const parkingText=r=>{const p=window.ListingFacts.parking(r);return [p.title,p.detail].filter(Boolean).join(' · ')};
const parkingSummary=r=>{const p=window.ListingFacts.parking(r);return `<div class="parking-summary" data-kind="${esc(p.kind)}"><strong class="parking-title">${esc(p.title)}</strong><span class="parking-detail">${esc(p.detail)}</span></div>`};
function scoreContent(r){
  const score=scoreFor(r);
  const breakdown=score.total==null?'기본 조건 점수가 없어 총점을 계산하지 않았습니다.':`조건 ${score.base}점 + 하트 유사도 ${score.bonus}점 = ${score.total}점${score.base+score.bonus>100?' (100점 상한 적용)':''}`;
  return `<summary>${esc(scoreLabel(r))}<span aria-hidden="true"> ⓘ</span></summary><p class="score-breakdown">${esc(breakdown)}</p>${r.tasteWhy?.length?`<p>${esc(r.tasteWhy.join(' · '))}</p>`:''}${score.reasons.length?`<ul class="score-reasons">${score.reasons.map(reason=>`<li>${esc(reason)}</li>`).join('')}</ul>`:''}<p>${esc(SCORE_HELP)}</p>`;
}
const scoreSummary=r=>`<details class="score-summary" data-score-key="${esc(r.k)}">${scoreContent(r)}</details>`;
function renderPreferences(){
  const profile=preferenceProfile,el=$('#preference-profile');
  if(!el)return;
  const summary=profile.favoriteCount?profile.summary:'이 브라우저에 저장된 하트가 없습니다. 하트를 고르면 비슷한 조건의 매물 점수에 반영됩니다.';
  el.innerHTML=`<div class="preference-heading"><h2>하트 기반 맞춤</h2><span>저장 ${profile.favoriteCount}건 · 확인 ${profile.matchedCount}건</span></div><p>${esc(summary)}</p>${profile.features.length?`<div class="preference-chips">${profile.features.map(feature=>`<span>${esc(feature.label)} <b>${feature.support} / ${feature.count}건</b></span>`).join('')}</div>`:''}<p class="preference-note">이 브라우저의 하트 기준 · 하트를 바꾸면 점수도 갱신</p>`;
}
function refreshDetailScore(){
  if(!cur)return;
  const details=$('#dlg .score-summary');
  if(details){const focused=details.contains(document.activeElement);details.innerHTML=scoreContent(cur);if(focused)details.querySelector('summary').focus({preventScroll:true})}
  const button=$('#dfav');if(button)button.textContent=favs.has(cur.k)?'♥ 선택됨':'♡ 선택';
}
function refreshPreferences(){
  const active=document.activeElement,card=active?.closest('.card'),key=card?.dataset.k,oldIndex=list.findIndex(r=>r.k===key);
  const focusSelector=active?.matches('.heart')?'.heart':(active?.matches('.eye')?'.eye':(active?.matches('summary')?'.score-summary summary':'.card-open'));
  const scroll=window.scrollY;
  rebuildScores();render();refreshDetailScore();
  if(!cur){
    window.scrollTo({top:scroll,behavior:'instant'});
    if(card){const cards=[...document.querySelectorAll('.card')],replacement=cards.find(el=>el.dataset.k===key)||cards[Math.max(0,Math.min(oldIndex,cards.length-1))];(replacement?.querySelector(focusSelector)||$('#ftog'))?.focus({preventScroll:true})}
  }
}
window.addEventListener('storage',event=>{
  if(event.storageArea!==localStorage||(event.key!==null&&event.key!=='h100.favs'))return;
  const keys=LS('h100.favs');favs=normalizeFavorites(keys);
  if(Array.isArray(keys)&&JSON.stringify(keys)!==JSON.stringify([...favs]))SS('h100.favs',[...favs]);
  refreshPreferences();
});
const UA=navigator.userAgent||''; const isIOS=/iPhone|iPad|iPod/i.test(UA)||(/Macintosh/i.test(UA)&&navigator.maxTouchPoints>1); const isAndroid=/Android/i.test(UA); const isMobile=isIOS||isAndroid;
const addrFor=r=>r.loc==='exact'?(r.addr||r.dong):(r.addrEst||r.addr||r.dong);
const NAME=r=>encodeURIComponent(addrFor(r)+(r.loc==='approx'?' (추정 위치)':''));
const naverWeb=r=>`https://map.naver.com/p/search/${encodeURIComponent(addrFor(r).replace(/\s*\([^)]*\)\s*$/,''))}`;
const kakaoWeb=r=>`https://map.kakao.com/link/map/${NAME(r)},${r.lat},${r.lon}`;
const naverApp=r=>`nmap://place?lat=${r.lat}&lng=${r.lon}&name=${NAME(r)}&appname=${encodeURIComponent(location.origin)}`;
const naverLink=r=>isAndroid?`intent://place?lat=${r.lat}&lng=${r.lon}&name=${NAME(r)}&appname=${encodeURIComponent(location.origin)}#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;S.browser_fallback_url=${encodeURIComponent(naverWeb(r))};end`:(isIOS?naverApp(r):naverWeb(r));
const googleLink=r=>`https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lon}`;

const corpTag=r=>`<span class="tg ${r.cv!=='check'?'g':''}">${esc(r.corp.replace(/^✅ /,''))}</span>`;
function fillDong(){
  const all=[...D.top,...D.rest]; const m={}; all.forEach(r=>{m[r.dong]=(m[r.dong]||0)+1});
  const amounts=new Set([0,500,1000,2000,3000,4000,5000,7000,8000,10000,15000,20000,30000,40000,50000]);
  for(const r of all)if(Number.isFinite(r.dep)&&r.dep>=0)amounts.add(r.dep);
  if(st.deposit!==''&&Number.isFinite(+st.deposit)&&+st.deposit>=0)amounts.add(+st.deposit);
  else st.deposit='';
  for(const amount of [...amounts].sort((a,b)=>a-b)){
    const label=amount>=10000&&amount%1000===0?(amount/10000)+'억':amount.toLocaleString('ko-KR')+'만';
    $('#deposit').add(new Option(amount===0?'보증금 0원':'보증금 '+label+' 이하',String(amount)));
  }
  const types=[...new Set(all.map(r=>r.kindLabel))];
  types.forEach(name=>$('#type').add(new Option(name,name)));
  if(!types.includes(st.type))st.type='';
  if(!m[st.dong])st.dong='';
  for(const option of $('#src').options){
    if(!option.value)continue;
    const count=all.filter(r=>onSource(r,option.value)).length;
    option.textContent=`${SRCN[option.value]} (${count})`;
    option.disabled=!count&&option.value!==st.src;
  }
  if(st.src&&!Object.prototype.hasOwnProperty.call(SRCN,st.src))st.src='';
  const sel=$('#dong'); Object.keys(m).sort((a,b)=>m[b]-m[a]).forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent=`${d} (${m[d]})`;sel.appendChild(o)});
}
function syncUI(){
  $('#q').value=st.q; $('#zone').value=st.zone; $('#dong').value=st.dong; $('#type').value=st.type; $('#src').value=st.src; $('#sort').value=st.sort;
  $('#deposit').value=st.deposit; $('#mood').value=st.mood;
  $('#rent').value=st.rent; $('#rentv').textContent=st.rent+'만'; $('#py').value=st.py; $('#pyv').textContent=st.py+'평';
  switches.forEach(k=>{const el=$('#'+k);el.classList.toggle('on',!!st[k]);el.setAttribute('aria-pressed',String(!!st[k]))}); $('#favonly').classList.toggle('on',st.fav); const ef=$('#eyef'); ef.classList.toggle('on',!!st.eye); ef.textContent=st.eye==='seen'?'👁 본 매물만':(st.eye==='unseen'?'● 안 본 매물만':'👁 안 본 매물만');
}
function filter(){
  const src=ALL(); const q=st.q.trim().toLowerCase();
  const out=src.filter(r=>{
    if(st.picked&&!r.handpicked)return false;
    if(st.monthly&&(!Number.isFinite(r.rent)||r.rent<=0||r.k==='daangn_5131927'||
      /(?:연세|연납|선납)[^.\n]{0,10}(?:전용|필수|만\s*가능)/.test([r.priceNote,r.desc].join('\n'))))return false;
    if(st.framed&&!r.viewPhoto)return false;
    if(st.deposit!==''&&(!Number.isFinite(r.dep)||r.dep<0||r.dep>Number(st.deposit)))return false;
    if(st.mood&&(st.mood==='choice' ? !r.styles.length : !r.styles.includes(st.mood)))return false;
    if(st.zone==='focus' ? !focusArea(r) : st.zone&&r.zone!==st.zone)return false;
    if(st.dong&&r.dong!==st.dong)return false; if(st.type&&r.kindLabel!==st.type)return false; if(st.src&&!onSource(r,st.src))return false;
    if(r.rent!=null&&r.rent>st.rent)return false; if(r.py!=null&&r.py<st.py)return false;
    if(st.corp&&r.cv==='check')return false; if(st.imm&&!r.imm)return false; if(st.whole&&!r.whole)return false; if(st.recent&&!r.isNew)return false; if(st.b2&&(r.bathNote||!Number.isSafeInteger(r.baths)||r.baths<2))return false; if(st.p2&&!r.p2)return false; if(st.eye==='unseen'&&seen.has(r.k))return false; if(st.eye==='seen'&&!seen.has(r.k))return false; if(st.fav&&!favs.has(r.k))return false;
    if(st.space&&!r.space || st.solo&&!r.whole&&!r.fit?.floor || st.outlook&&!r.styles.includes('view') ||
       st.studio&&!(r.space||r.fit?.studio||r.fit?.shoot) || st.sound&&!r.fit?.sound || st.size20&&!((r.excl||(r.whole&&r.gross))>=66.1157))return false;
    if(q){const h=`${r.id} ${SRCN[r.src]} ${companionLink(r)?'직방 '+r.companion.slice(8):''} ${r.dong} ${r.dong==='신당동'?'약수':''} ${r.addr} ${r.desc} ${r.realtor} ${r.type} ${r.sub} ${r.tags} ${r.rank} ${r.kindLabel} ${r.space?.label||""} ${r.space?.note||""}`.toLowerCase(); if(!h.includes(q))return false}
    return true;
  });
  // These two adverts show the same interior with different payment terms.
  // Keep both in source-specific searches, but give the curated view one card.
  if(st.mood==='choice'&&!st.src&&!st.fav){
    const terrace=out.findIndex(x=>x.k==='dabang_6b0fe46bb04b610248ba6f5c'&&x.otherAd);
    if(terrace!==-1&&out.some(x=>x.k===out[terrace].otherAd))out.splice(terrace,1);
  }
  const n=v=>v==null?1e18:v;
  const rankOf=r=>Number.isFinite(Number(r.rank))&&Number(r.rank)>0?Number(r.rank):1e9;
  const byScore=(a,b)=>{
    const x=scoreFor(a),y=scoreFor(b);
    return (y.total??-1)-(x.total??-1)||(y.base??-1)-(x.base??-1)
      ||Number(focusArea(b))-Number(focusArea(a))||b.styles.length-a.styles.length
      ||rankOf(a)-rankOf(b)||String(a.k).localeCompare(String(b.k));
  };
  const S={score:byScore,rent:(a,b)=>n(a.rent)-n(b.rent),rentd:(a,b)=>n(b.rent)-n(a.rent),py:(a,b)=>(b.py||0)-(a.py||0),
    ppy:(a,b)=>n(a.rent&&a.py?a.rent/a.py:null)-n(b.rent&&b.py?b.rent/b.py:null),dh:(a,b)=>n(a.dh)-n(b.dh),ds:(a,b)=>n(a.ds)-n(b.ds),dep:(a,b)=>n(a.dep)-n(b.dep),
    confirm:(a,b)=>(b.confirm||'').localeCompare(a.confirm||''),nph:(a,b)=>(b.nph||0)-(a.nph||0),p2:(a,b)=>((b.p2?1:0)-(a.p2?1:0)),prom:(a,b)=>(b.prom??-1e9)-(a.prom??-1e9)};
  if(st.sort==='outdoor'){
    out.sort((a,b)=>(a.outlookReview?.rank??99)-(b.outlookReview?.rank??99)||byScore(a,b));
    scoreRanks=new Map(out.map((r,i)=>[r.k,i+1]));
    return out;
  }
  const byDisplayedScore=out.slice().sort(byScore);
  scoreRanks=new Map(byDisplayedScore.filter(r=>scoreFor(r).total!=null).map((r,i)=>[r.k,i+1]));
  if(st.sort==='score')return byDisplayedScore;
  return out.sort((a,b)=>S[st.sort](a,b)||byScore(a,b));
}
const previewIndex=new Map();
const marks={
  parking:'<path d="M3 15v3h3v-2h12v2h3v-7l-2-5H5l-2 5v4Zm0-4h18M6 13.5h2m8 0h2"/>',
  bath:'<path d="M3 12h18v1a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zm2 0V6a3 3 0 0 1 5.8-1M9 7l4-3M7 19l-1 2m11-2 1 2"/>',
  prev:'<path d="m14.5 5-7 7 7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',
  heart:'<path d="M12 20 4 12C-2 4 7 1 12 7c5-6 14-3 8 5Z"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`;
const money=window.ListingFacts.won;
const floorText=r=>!r.floor?'층 미기재':/층$|전체$/.test(r.floor)?r.floor:r.floor+'층';
const fee=r=>{
  const s=String(r.manage||'미기재');
  const m=s.match(/^(\d+)만(\d{1,4})원$/);
  return m?money(Number(m[1])+Number(m[2])/10000):s.replace(/만원$/,'만');
};
const warning=r=>r.priceNote||(r.k==='zigbang_51845124'&&r.dep===1650&&/1,550만원/.test(r.desc)?'보증금은 등록 1,650만, 설명 1,550만으로 다릅니다. 연세 선납 조건도 확인하세요.':'');
const bathLabel=r=>r.bathNote?'정보 상충':r.baths>0?r.baths+'개':'미확인';
function facts(r,detail=false){
  const pk=window.ListingFacts.parking(r);
  const parking={unknown:'대수 미확인',conditional:pk.compact.replace(' · 대수 미확인',' · 미확인'),conflict:'정보 상충'}[pk.kind]||pk.compact;
  return `<div class="identity"><${detail?"h3":"h2"}>${detail?esc(r.dong):`<button type="button" class="card-open" data-open="${r.k}" aria-label="${esc(r.dong+' '+listingTitle(r)+' 상세 보기')}">${esc(r.dong)}</button>`}</${detail?"h3":"h2"}>
      <span>${esc(r.kindLabel)}${r.whole?' · 통임대':r.fit?.floor?' · 한 층 단독':r.kindLabel==='단독주택'&&r.hh>1?` · ${r.hh}세대`:''}</span><b>${r.excl?'전용':r.gross?'연면적':'면적'} ${pyf(r)}</b></div>
    <dl class="terms"><div><dt>보증금</dt><dd>${money(r.dep)}</dd></div><div><dt>월세</dt><dd>${money(r.rent)}</dd></div><div><dt>관리비</dt><dd>${esc(fee(r))}</dd></div></dl>
    <div class="priorities">
      <span class="${r.p2?'meets':pk.kind==='unavailable'?'no':'verify'}">${icon('parking')}주차 <b>${esc(parking)}</b></span>
      <span class="${r.bathNote?'verify':r.baths>=2?'meets':''}">${icon('bath')}화장실 <b>${bathLabel(r)}</b></span>
    </div>${warning(r)?`<p class="verify money-warn">${esc(warning(r))}</p>`:''}`;
}
function feature(r,detail=false){
  const pick=r.space;
  if(!pick)return '';
  const action=pick.photo&&pick.photo<=r.nph?`<button type="button" data-shot="${pick.photo-1}" aria-label="${esc(pick.label)} 사진 ${pick.photo}번 보기">사진 ${pick.photo} ↗</button>`:'<small>매물 설명</small>';
  return `<div class="feature"><strong>${esc(pick.label)}</strong>${action}</div>${detail?`<p class="shot-note">${esc(pick.note)}</p>`:''}`;
}
function outlookNote(r,detail=false){
  const review=r.outlookReview;
  if(!review)return '';
  const dir=r.dir?.replace(/향$/,'');
  const facing=/^[동서남북]{1,2}$/.test(dir)?dir+'향 · ':'';
  return `<details class="sight"${detail?' open':''}><summary>${esc(facing+review.title)}</summary><p>${esc(review.detail)}</p></details>`;
}
function inspectionLinks(r){
  if(!['exact','approx'].includes(r.loc)||!Number.isFinite(r.lat)||!Number.isFinite(r.lon)||!r.lat||!r.lon)return '';
  const {x,y}=r.outlookReview||{};
  const sat=(x&&y&&r.loc==='exact')
    ? `https://map.kakao.com/?map_type=TYPE_SKYVIEW&urlX=${x}&urlY=${y}&level=2&name=위치`
    : `https://www.google.com/maps/@?api=1&map_action=map&center=${r.lat}%2C${r.lon}&zoom=16&basemap=satellite`;
  return `<div class="inspect-links"><span>${r.loc==='approx'&&r.src==='다방'?'반경 100m 주변':'주변 살펴보기'}</span>
    <a href="${esc(sat)}" target="_blank" rel="noopener noreferrer">위성지도 ↗</a>
    <a href="https://map.kakao.com/link/roadview/${r.lat},${r.lon}" target="_blank" rel="noopener noreferrer">로드뷰 ↗</a></div>`;
}
function profileFacts(r){
  const f=r.fit||{};
  const rows=[
    ['독립성',r.whole?(r.k==='daangn_5417579'?'독채 통임대 · 옆 건물과 가까움':'건물 전체 임대 명시'):f.floor?'한 층 단독 사용 명시':`${r.hh?'건물 '+r.hh+'세대 · ':''}층당 세대 수 미확인`],
    ['전망',r.viewPhoto?'사진 '+r.viewPhoto+'에서 확인':f.view?'매물에 전망 표기':'미확인'],
    ['음악·방음',f.sound?'방음 시설 언급 · 허용 음량 확인 필요':'방음 성능과 허용 음량 미확인'],
    ['촬영',f.shoot?'촬영 가능 명시 · 장비와 이용 범위 확인':'임대인 촬영 허용 여부 미확인'],
    ['법인계약',r.corp.replace(/^(✅ )?법인계약 ?/,'')]
  ];
  return `<dl class="fit-list">${rows.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}
function preview(r){
  if(!r.nph)return '<span class="nph">사진 없음</span>';
  return `<div class="slides" aria-label="${esc(r.dong)} 사진 미리보기" role="group">
      ${Array.from({length:r.nph},(_,i)=>`<img draggable="false" loading="lazy" decoding="async" data-photo="${i}" alt="${esc(r.dong)} 사진 ${i+1}">`).join('')}
    </div>
    ${r.nph>1?`<button type="button" class="slide-arrow prev" data-step="-1" aria-label="이전 사진">${icon('prev')}</button><button type="button" class="slide-arrow next" data-step="1" aria-label="다음 사진">${icon('next')}</button>`:''}
    <span class="nph" aria-live="polite">1 / ${r.nph}</span>`;
}
function wirePreview(el,r){
  const track=el.querySelector('.slides');
  if(!track)return;
  const n=r.nph, count=el.querySelector('.nph');
  const hydrate=i=>{
    for(let j=Math.max(0,i-1);j<=Math.min(n-1,i+1);j++){
      const pic=track.children[j];
      if(!pic.hasAttribute('src')){
        pic.onerror=()=>{pic.onerror=null;pic.src=img(r,j+1,1)};
        pic.src=img(r,j+1,0);
      }
    }
  };
  const update=i=>{
    previewIndex.set(r.k,i);
    count.textContent=`${i+1} / ${n}`;
    hydrate(i);
  };
  const current=()=>Math.min(n-1,Math.max(0,Math.round(track.scrollLeft/(track.getBoundingClientRect().width||1))));
  const move=(i,jump=false)=>{
    i=(i+n)%n;
    hydrate(i);
    track.scrollTo({left:Math.round(i*track.getBoundingClientRect().width),behavior:jump||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  el.seekPreview=move;
  const initial=previewIndex.get(r.k)??(budgetActive()&&r.viewPhoto?r.viewPhoto-1:0);
  update(initial);
  if(initial)requestAnimationFrame(()=>{if(el.isConnected)move(initial,true)});
  track.addEventListener('scroll',()=>{if(current()!==previewIndex.get(r.k))update(current())},{passive:true});
  el.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>{
    const i=current()+Number(btn.dataset.step);
    move(i,i<0||i>=n);
  });
  const shot=el.querySelector('[data-shot]');
  if(shot)shot.onclick=()=>move(Number(shot.dataset.shot),true);
  el.addEventListener('keydown',event=>{
    if(event.target.closest('.listing-map')||!['ArrowRight','ArrowLeft'].includes(event.key)||event.altKey||event.ctrlKey)return;
    event.preventDefault();
    move(current()+(event.key==='ArrowRight'?1:-1),true);
  });
}

// Private listings may expose a neighbourhood, never a guessed street address.
function cardMap(r){
  const point=(r.loc==='exact'||r.loc==='approx')&&Number.isFinite(r.lat)&&Number.isFinite(r.lon)
    &&Math.abs(r.lat)<=90&&Math.abs(r.lon)<=180&&r.lat!==0&&r.lon!==0;
  const district=(r.addr||'').match(/(?:^|\s)([가-힣]+구)(?=\s)/)?.[1];
  const area=['서울특별시',district,r.dong].filter(Boolean).join(' ');
  const label=!point ? '동네 기준 · 상세 위치 비공개' : r.loc==='approx'
    ? (r.src==='다방'?'추정 위치 · 반경 100m':'주변 추정 위치') : (r.addr||r.dong).replace(/^서울(?:특별)?시\s+[\w가-힣]+구\s+/,'').replace(/\s*\([^)]*\)\s*$/,'');
  const query=encodeURIComponent(point?`${r.lat},${r.lon}`:area);
  const embed=`https://www.google.com/maps?hl=ko&q=${query}&z=${point?16:14}&output=embed`;
  const google=`https://www.google.com/maps/search/?api=1&query=${query}`;
  const naver=point?naverWeb(r):`https://map.naver.com/p/search/${encodeURIComponent(area)}`;
  return `<div class="listing-map">
    <div class="location-line">
      <span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>${esc(label)}</span>
      <a href="${esc(google)}" target="_blank" rel="noopener noreferrer">구글맵 ↗</a>
      <a href="${esc(naver)}" target="_blank" rel="noopener noreferrer">네이버지도 ↗</a>
    </div>
    <div class="location-view" data-embed="${esc(embed)}" data-title="${esc(r.dong+' 매물 구글지도 · '+label)}"></div>
    ${inspectionLinks(r)}
  </div>`;
}

// Only nearby cards need a running map. Keep the space reserved at all times.
function mountCardMap(slot){
  if(slot.firstElementChild)return;
  const frame=document.createElement('iframe');
  frame.title=slot.dataset.title;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.loading='lazy';
  frame.allowFullscreen=true;
  frame.src=slot.dataset.embed;
  slot.append(frame);
}
const nearbyMaps='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!target.isConnected)continue;
    if(isIntersecting)mountCardMap(target);
    else if(target.firstElementChild)target.replaceChildren();
  }
},{rootMargin:'650px 0px'}):null;

function card(r){
  const el=document.createElement('article');
  el.className='card'+(seen.has(r.k)?' seen':'');el.dataset.k=r.k;el.dataset.score=scoreFor(r).total??'';
  const pk=window.ListingFacts.parking(r);
  el.innerHTML=`<div class="ph">${preview(r)}
    <div class="badges"><span class="bd rank">${scoreRanks.has(r.k)?scoreRanks.get(r.k)+'위 · ':''}${SRCN[r.src]}</span>${r.isNew?'<span class="bd new">신규</span>':''}</div>
    <button class="heart ${favs.has(r.k)?'on':''}" data-fav="${r.k}" aria-label="${esc(r.dong+' 매물 하트')}" aria-pressed="${favs.has(r.k)}">${icon('heart')}</button>
    <button class="eye ${seen.has(r.k)?'on':''}" data-eye="${r.k}" title="본 매물 표시 전환">${seen.has(r.k)?'봤음':'안 봄'}</button>
  </div>
  <div class="body">${facts(r)}${feature(r)}${outlookNote(r)}
    <div class="explain"><details class="evidence"><summary>주차·계약 근거</summary><p>${esc(pk.detail)}</p>${profileFacts(r)}${r.bathNote?`<p>화장실 · ${esc(r.bathNote)}</p>`:''}</details>
      ${scoreSummary(r)}</div>
  </div>${cardMap(r)}`;
  wirePreview(el,r);
  return el;
}
function render(){
  nearbyMaps?.disconnect();
  list=filter(); const g=$('#grid'); g.innerHTML=''; const frag=document.createDocumentFragment();
  list.forEach(r=>frag.appendChild(card(r)));
  g.appendChild(frag);
  g.querySelectorAll('.location-view').forEach(slot=>nearbyMaps?nearbyMaps.observe(slot):mountCardMap(slot));
  $('#empty').style.display=list.length?'none':'block';
  $('#empty-msg').textContent=st.deposit!==''?'보증금과 다른 조건을 모두 만족하는 매물이 없습니다. 보증금이 미확인인 매물은 제외했습니다.':st.p2?'이 조건에서 세대 주차 2대 이상이 명시된 매물이 없습니다. 건물 전체 대수와 세대당 평균은 제외했습니다.':st.solo?'독채 또는 한 층 단독 사용이 명시된 매물이 없습니다.':'선택한 조건에 맞는 매물이 없습니다.';
  $('#budgetFit').classList.toggle('on',budgetActive());
  $('#budgetFit').setAttribute('aria-pressed',String(budgetActive()));
  $('#fitnote').hidden=!budgetActive();
  $('#fitcount').textContent=list.length+'건';
  $('#showing').textContent=list.length+'건';
  $('#showing').title=`${st.deposit!==''?'보증금 '+money(+st.deposit)+' 이하 · ':''}평수 ${st.py}평 이상 · 월세 ${st.rent}만 이하`;
  $('#apply').textContent=list.length+'건 보기';
  const ri=$('#rintro');
  ri.classList.add('on');
  ri.innerHTML=`<div class="scope-heading"><h2>${st.fav?'내 선택':'매물 목록'}</h2><span>조건 일치 ${list.length}건</span></div>
    <details class="scope-criteria"><summary>추천·업데이트 기준</summary><p>${esc(SCORE_HELP)}</p>
    <p>조망·독립성 순위는 실내 사진, 창 방향, 앞 건물과 도로, 마당과 이웃 세대를 함께 보고 정했습니다. 저층도 창 앞에 공간이 넉넉하면 우선했습니다. 사진과 거리뷰의 촬영 시점은 다를 수 있습니다.</p>
    <p>게시 상태 점검 ${esc(D.built)} · 정기 수집 매일 07:40</p></details>`;
  renderPreferences();
  updateFilterToggle();
  updCount();
  if(!sharedView)SS('h100.st',st);
}
function updCount(){ const base=ALL().length; const sn=list.filter(r=>seen.has(r.k)).length; $('#count').innerHTML=`<b style="color:var(--txt)">${list.length}건</b> / ${base}건 · ♥ ${ALL().filter(x=>favs.has(x.k)).length}건 선택 · 👁 본 매물 ${sn}건 · ● 안 본 매물 ${list.length-sn}건`; }
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1600)}
function toggleFav(k){k=resolve(k);if(favs.has(k))favs.delete(k);else favs.add(k);SS('h100.favs',[...favs]);refreshPreferences()}
function lineOf(r){return [listingTitle(r),parkingText(r),scoreLabel(r),`${r.dong} · ${r.kindLabel}`,
  [seen.has(r.k)?'봤음':'',VM[r.k]?'조망 추천 '+VM[r.k].i+'위':'',RM[r.k]?'BK 추천 '+RM[r.k].i+'위':'',scoreRanks.has(r.k)?(st.sort==='outdoor'?'조망·독립성 순위 ':'현재 목록 점수순 ')+scoreRanks.get(r.k)+'위':''].filter(Boolean).join(' · '),
  warning(r),r.manage?'관리비 '+r.manage:'',r.addr,r.loc!=='exact'&&r.addrEst?'추정 지번 '+r.addrEst:'',
  `${floorText(r)}${r.rooms?' · '+(r.rooms==='개방형 홀'||/룸/.test(r.rooms)?r.rooms:'방 '+r.rooms):''}${r.baths?' · 욕실 '+r.baths:''}${r.hh?' · '+r.hh+'세대':''}`,`입주 ${r.movein||'미기재'}`,
  r.tels.length?`${r.realtor||'중개사'} ${r.tels.join(', ')}`:'',memos[r.k]?'메모: '+memos[r.k]:'',r.url].filter(Boolean).join('\n')}

function copy(text,msg){navigator.clipboard?.writeText(text).then(()=>toast(msg),()=>{const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast(msg)})}

// One history entry per detail visit. Moving between listings replaces that entry,
// so browser Back always returns to the collection, not every viewed listing.
const baseUrl=()=>location.pathname+location.search;
const historyInfo=()=>history.state?.homeCollection;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function context(){return {keys:navList.map(r=>r.k),scroll:listScroll,returnKey,filters:{...st}}}
function writeHistory(layer,method='replaceState',mapView){
  history[method]({...history.state,homeCollection:{layer,key:cur?.k,photo:idx,context:context(),mapView}},'',layer==='list'?baseUrl():baseUrl()+'#'+encodeURIComponent(cur.k));
}
// A map click saves a return point. Only the clicked link can launch a map.
// Restoring a tab must never replay the app scheme, even when the launch was cancelled.
const mapVisitKey='h100.mapVisit.v1';
function forgetMapVisit(){
  try{sessionStorage.removeItem(mapVisitKey)}catch{}
}
function rememberMapVisit(){
  if(!cur)return;
  const scroller=$('#detail-scroll'), map=$('#dmap');
  const center=LMAP?.getCenter();
  const view={
    top:scroller.scrollTop,
    zoom:LMAP?.getZoom(),center:center?[center.lat,center.lng]:null,
    expanded:!!$('#dlg .score-summary')?.open
  };
  // Store the offset relative to the scroller, including after font/viewport changes.
  view.mapOffset=map.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
  writeHistory('detail','replaceState',view);
  try{sessionStorage.setItem(mapVisitKey,JSON.stringify({url:location.href,state:historyInfo()}))}catch{}
}
function previousVisit(row){
  const state=historyInfo();
  if(state?.key===row.k&&state.layer==='detail')return state;
  const type=performance.getEntriesByType('navigation')[0]?.type;
  if(type==='reload'||type==='back_forward'){
    try{
      const saved=JSON.parse(sessionStorage.getItem(mapVisitKey));
      if(saved?.url===location.href&&saved.state?.key===row.k&&saved.state.layer==='detail')return saved.state;
    }catch{}
  }
  return null;
}
function restoreMapVisit(view){
  const scroller=$('#detail-scroll'), map=$('#dmap');
  if(view.expanded&&$('#dlg .score-summary'))$('#dlg .score-summary').open=true;
  if(LMAP&&view.center&&Number.isFinite(view.zoom))LMAP.setView(view.center,view.zoom,{animate:false});
  const align=()=>{
    if(!scroller.isConnected)return;
    const diff=map.getBoundingClientRect().top-scroller.getBoundingClientRect().top-view.mapOffset;
    scroller.scrollTop=map.hidden?view.top:scroller.scrollTop+diff;
  };
  align();
  const applied=scroller.scrollTop;
  document.fonts?.ready.then(()=>{if(Math.abs(scroller.scrollTop-applied)<2)align()});
}
function hashListing(){
  try{return ALL().find(r=>r.k===resolve(decodeURIComponent(location.hash.slice(1))))||null}catch(e){return null}
}
function setBackgroundInert(value){document.querySelectorAll('body > header, body > main').forEach(el=>{el.inert=value})}
function clearMap(){if(LMAP){try{LMAP.remove()}catch(e){} LMAP=null}}
function open(r,options={}){
  if(!r)return;
  const entering=!cur;
  if(entering){
    const c=options.context;
    if(c?.filters){restoreFilters(c.filters);syncUI();render()}
    // Previous versions saved a truncated list in the map return entry.
    navList=c?.filters?.uiRevision===DEFAULT_STATE.uiRevision&&Array.isArray(c.keys)
      ?c.keys.map(k=>ALL().find(x=>x.k===k)).filter(Boolean):list.slice();
    if(!navList.some(x=>x.k===r.k))navList.unshift(r);
    listScroll=c?.scroll??window.scrollY;
    returnKey=c?.returnKey||r.k;
    returnFocus=[...document.querySelectorAll('.card')].find(el=>el.dataset.k===returnKey)?.querySelector('.card-open')||document.activeElement;
    bodyStyles={position:document.body.style.position,top:document.body.style.top,width:document.body.style.width,overflow:document.body.style.overflow};
    Object.assign(document.body.style,{position:'fixed',top:`-${listScroll}px`,width:'100%',overflow:'hidden'});
    if(!options.fromHistory)writeHistory('list');
  }
  closeLbVisual(false);clearMap();
  cur=r;idx=Math.max(0,Math.min(options.photo??previewIndex.get(r.k)??0,(r.nph||1)-1));
  if(!seen.has(r.k))setSeen(r.k,true);
  $('#ov').classList.add('on');$('#ov').setAttribute('aria-hidden','false');
  drawDetail();
  const target=options.focusId&&document.getElementById(options.focusId);
  (target&&!target.disabled?target:$('#close')).focus({preventScroll:true});
  setBackgroundInert(true);
  if(!options.fromHistory)writeHistory('detail',entering?'pushState':'replaceState');
}
function hideDetail(){
  if(!cur)return;
  forgetMapVisit();
  closeLbVisual(false);clearMap();
  $('#ov').classList.remove('on');$('#ov').setAttribute('aria-hidden','true');
  setBackgroundInert(false);cur=null;
  if(bodyStyles){Object.assign(document.body.style,bodyStyles);bodyStyles=null}
  window.scrollTo({top:listScroll,behavior:'instant'});
  const fallback=[...document.querySelectorAll('.card')].find(el=>el.dataset.k===returnKey)?.querySelector('.card-open');
  const target=returnFocus?.isConnected&&returnFocus!==document.body?returnFocus:(fallback||$('#grid .card-open')||$('#ftog'));
  target?.focus({preventScroll:true});
}
function close(){
  if(!cur||historyPending)return;
  if($('#lb').classList.contains('on')){closeLb();return}
  if(historyInfo()?.layer==='detail'){historyPending=true;history.back()}
  else{writeHistory('list');hideDetail()}
}
function nextListing(delta,focusId){
  const pos=navList.findIndex(r=>r.k===cur?.k),r=navList[pos+delta];
  if(r)open(r,{focusId});
}
function syncHistory(){
  historyPending=false;
  const r=hashListing(),state=historyInfo();
  if(!r){hideDetail();if(location.hash)history.replaceState({...history.state,homeCollection:{layer:'list'}},'',baseUrl());return}
  const entering=!cur||cur.k!==r.k;
  if(entering)open(r,{fromHistory:true,context:state?.context,photo:state?.photo});
  if(state?.layer==='photo'&&state.key===r.k){idx=Math.max(0,Math.min(state.photo||0,(cur.nph||1)-1));if(cur.nph){showIdx();openLb(true)}}
  else{
    closeLbVisual();
    if(entering&&state?.key===r.k&&state.mapView)restoreMapVisit(state.mapView);
    if(state?.key!==r.k||state?.layer!=='detail')writeHistory('detail');
  }
}
window.addEventListener('popstate',syncHistory);
window.addEventListener('hashchange',()=>{if(hashListing()?.k!==cur?.k)syncHistory()});
function drawDetail(){
  const r=cur, pos=navList.findIndex(x=>x.k===r.k);
  const comparison=r.otherAd&&ALL().find(x=>x.k===r.otherAd);
  const kv=[['주소',r.addr],['유형',`${r.kindLabel}${r.sub&&r.sub!==r.type?` · ${r.sub}`:''}${r.usage?` · 용도 ${r.usage}`:''}`],['면적',`${r.excl?'전용':r.gross?'연면적':'면적'} ${pyf(r)}${r.excl||r.gross?` (${r.excl||r.gross}㎡)`:''}${r.sup&&r.sup!==r.excl?` · 공급 ${r.sup}㎡`:''}`],
    ['층·구조',`${floorText(r)}${r.rooms?` · ${r.rooms==='개방형 홀'||/룸/.test(r.rooms)?r.rooms:'방 '+r.rooms}`:''}${r.baths?` · 욕실 ${r.baths}`:''}${r.dir?` · ${r.dir}`:''}`],['세대수',r.hh?`${r.hh}세대 (건축물대장)`:'미기재 · 중개사 확인'],['입주',r.movein||'미기재'],['주차',parkingText(r)],['사용승인',r.apr||'-'],['관리비',r.manage||'미기재'],
    ['거리',`집 ${km(r.dh)} · 서울숲역 ${km(r.ds)}`],[r.src==='당근'?'원문 등록일':'원문 확인일',r.confirm||'-'],['중개사',r.realtor||'-'],['게시 확인',r.lastSeen],['처음 발견',r.firstSeen||'-'],['가격 변동',r.chg||'없음'],['조건 검토',r.tasteWhy?.length?r.tasteWhy.join(', '):'추가 확인 필요']].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  const thumbs=r.nph?Array.from({length:r.nph},(_,i)=>`<img src="${img(r,i+1,1)}" data-i="${i}" class="${i===idx?'on':''}" alt="사진 ${i+1}" role="button" tabindex="0" aria-label="${i+1}번째 사진 보기">`).join(''):'';
  $('#dlg').innerHTML=`<div class="dhead"><button type="button" class="detail-back" id="backlist">목록</button><h2 id="detail-title" tabindex="-1"><span class="head-primary">${titleHTML(r)}</span><span class="head-secondary">${esc(r.dong)} · ${esc(r.kindLabel)}${RM[r.k]?` · BK 추천 ${RM[r.k].i}위`:''}</span></h2>
      <button type="button" class="x" id="close" aria-label="매물 상세 닫기" title="닫기 (Esc)">✕</button></div>
    <div class="detail-scroll" id="detail-scroll"><div class="gal"><div class="main" id="main">${r.nph?`<img id="mainimg" src="${img(r,idx+1,0)}" alt="${esc(r.dong)} 매물 사진 ${idx+1}" role="button" tabindex="0" aria-label="현재 사진 크게 보기"><div class="cnt" id="cnt">사진 ${idx+1} / ${r.nph}</div><button type="button" class="ar l" id="al" aria-label="이전 사진">‹</button><button type="button" class="ar r" id="ar" aria-label="다음 사진">›</button>`:'<div class="none">원문에 사진이 없는 매물입니다</div>'}</div>
      ${thumbs?`<div class="thumbs" id="thumbs">${thumbs}</div>`:''}</div>
    <div class="dbody"><div class="col">
      ${facts(r,true)}
      ${feature(r,true)}${outlookNote(r,true)}
      ${parkingSummary(r)}
      ${r.bathNote?`<p class="verify">화장실 · ${esc(r.bathNote)}</p>`:''}
      ${profileFacts(r)}
      ${scoreSummary(r)}
      <div class="tagsrow" style="margin:0 0 12px">${r.whole?'<span class="tg b">통건물</span>':''}${r.pick10?`<span class="tg a">⭐ 1차 10선 ${r.pick10}번</span>`:''}<span class="tg">${SRCN[r.src]}</span>${r.also.length?`<span class="tg">${r.also.join('·')}에도 노출</span>`:''}${r.tags?r.tags.split(',').filter(Boolean).map(t=>`<span class="tg">${esc(t)}</span>`).join(''):''}</div>
      ${VM[r.k]?`<div class="rbox" style="border-color:rgba(31,143,106,.5);background:rgba(31,143,106,.12)"><div class="rt">🏞 조망 추천 ${VM[r.k].i}위 — ${esc(VM[r.k].title)}</div><div class="tagsrow" style="margin:0 0 6px">${VM[r.k].vt.map(t=>`<span class="tg g">${esc(t)}</span>`).join('')}</div><ul>${VM[r.k].why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>${VM[r.k].caution?`<div class="cau">⚠️ ${esc(VM[r.k].caution)}</div>`:''}</div>`:''}
      ${RM[r.k]?`<div class="rbox"><div class="rt">⭐ BK 추천 ${RM[r.k].i} · ${TIERN[RM[r.k].tier]} — ${esc(RM[r.k].title)}</div><ul>${RM[r.k].why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>${RM[r.k].caution?`<div class="cau">⚠️ ${esc(RM[r.k].caution)}</div>`:''}</div>`:''}
      <h3 style="margin-top:0">위치</h3>
      <div class="addrbox">📍 ${r.loc==='exact'||!r.lat||!r.lon||r.loc==='approx'&&r.src!=='다방'?esc(r.addr):`${esc(r.addr)} <span class="est">· ${r.loc==='approx'?'다방 추정 지번 ':'추정 지번 '}${esc(r.addrEst||'미확인')}</span>`}${r.roadEst?`<br><span style="color:var(--txt2)">도로명(추정) ${esc(r.roadEst)}</span>`:''}${r.elev!=null?`<br><span style="color:var(--txt2)">해발 ${r.elev}m · 주변 300m 대비 ${r.prom>0?'+':''}${r.prom}m${r.open&&r.open.length?` · 트인 방향 ${r.open.join('·')}`:''}</span>`:''}</div>
      <div class="map-bar">
        <a class="btn mapapp naver-primary" href="${naverWeb(r)}" target="_blank" rel="noopener noreferrer" aria-label="네이버지도 새 탭에서 열기">네이버지도 ↗</a>
        ${isMobile&&r.lat&&r.lon?`<a class="mapapp naver-native" href="${naverLink(r)}" aria-label="네이버지도 앱에서 열기">앱에서 열기</a>`:''}
        ${r.lat&&r.lon?`<a class="mapapp" href="${kakaoWeb(r)}" target="_blank" rel="noopener noreferrer">카카오맵</a>
        <a href="${googleLink(r)}" target="_blank" rel="noopener">구글맵</a>`:''}
      </div>
      ${inspectionLinks(r)}
      <div class="dmap" id="dmap" aria-label="주변 지도"></div>
      <p class="map-caption">${r.lat&&r.lon?`OpenStreetMap · 두 손가락이나 + / − 버튼으로 확대·축소${r.loc==='approx'?(r.src==='다방'?' · 반경 100m 추정 위치':' · 주변 추정 위치'):''}`:'상세 위치 비공개 · 네이버지도에서 동네를 볼 수 있습니다.'}</p>
      <dl class="kv">${kv}</dl>
      <div class="corpbox ${r.cv==='check'?'check':'high'}">${esc(r.corp)}<span>${esc(r.corpHint||'설명문에 법인 관련 언급 없음')} · 문의할 내용 · 법인 명의 계약, 전입, 상업 촬영 가능 여부, 방음과 허용 시간</span></div>
      <div class="acts"><a class="btn pri" href="${r.url}" target="_blank" rel="noopener">${SRCN[r.src]} 원문 보기 ↗</a><a class="btn mapapp" href="${naverWeb(r)}" target="_blank" rel="noopener noreferrer">네이버지도 ↗</a>
        ${companionLink(r)?`<a class="btn" href="${companionLink(r)}" target="_blank" rel="noopener noreferrer">직방 원문 보기 ↗</a>`:''}
        ${comparison?`<a class="btn" href="${esc(comparison.url)}" target="_blank" rel="noopener noreferrer">${SRCN[comparison.src]} 비교 공고 ↗</a>`:''}
        ${/^\d+$/.test(r.companionNaver)?`<a class="btn" href="https://fin.land.naver.com/articles/${r.companionNaver}" target="_blank" rel="noopener noreferrer">주차 비교 공고 ↗</a>`:''}
        <button class="btn" id="dfav">${favs.has(r.k)?'♥ 선택됨':'♡ 선택'}</button><button class="btn" id="deye">봤음 (해제하려면 클릭)</button><button class="btn" id="dcopy">요약 복사</button></div>
      <h3>연락처</h3><div>${r.tels.length?r.tels.map(t=>`<a class="tel" href="tel:${t.replace(/[^\d+]/g,'')}">📞 ${esc(t)}</a>`).join(''):'<span style="color:var(--txt3)">원문에서 확인</span>'}</div>
      <h3>내 메모</h3><textarea class="memo" id="memo" aria-label="내 메모" placeholder="통화 결과·느낀 점 (이 브라우저에만 저장)">${esc(memos[r.k]||'')}</textarea>
    </div><div class="col"><h3 style="margin-top:0">${r.handpicked||r.src==='당근'?'매물 설명 요약':'매물 설명 (원문)'}</h3><div class="desc">${esc(r.desc||'설명 없음')}</div></div></div></div>
    <div class="detail-footer" aria-label="매물 이동"><button type="button" id="prev" class="btn" ${pos<=0?'disabled':''}>이전 매물</button><div class="detail-position" role="status" aria-live="polite"><strong>${pos+1} / ${navList.length}</strong><span>현재 목록</span></div><button type="button" id="next" class="btn pri" ${pos>=navList.length-1?'disabled':''}>다음 매물</button></div>`;
  $('#close').onclick=close;$('#backlist').onclick=close;
  $('#prev').onclick=()=>nextListing(-1,'prev');$('#next').onclick=()=>nextListing(1,'next');
  $('#dfav').onclick=()=>{toggleFav(r.k);$('#dfav').textContent=favs.has(r.k)?'♥ 선택됨':'♡ 선택'};
  $('#deye').onclick=()=>{setSeen(r.k,!seen.has(r.k));$('#deye').textContent=seen.has(r.k)?'봤음 (해제하려면 클릭)':'안 봄 (봤음으로 표시)'};
  $('#dcopy').onclick=()=>copy(lineOf(r),'매물 요약을 복사했습니다');
  $('#memo').oninput=e=>{memos[r.k]=e.target.value; if(!memos[r.k])delete memos[r.k]; SS('h100.memos',memos)};
  document.querySelectorAll('#dlg .map-bar a,#dlg .inspect-links a,#dlg .acts .mapapp').forEach(a=>a.addEventListener('click',rememberMapVisit));
  initMap(r);
  const shot=$('#dlg [data-shot]');
  if(shot)shot.onclick=()=>{idx=Number(shot.dataset.shot);showIdx();$('#detail-scroll').scrollTop=0};
  if(idx&&$('#thumbs'))$('#thumbs').scrollLeft=$('#thumbs').children[idx].offsetLeft-80;
  if(r.nph===1)for(const selector of ['#al','#ar','#thumbs'])$(selector).style.display='none';
  if(r.nph){ $('#al').onclick=()=>go(-1); $('#ar').onclick=()=>go(1); $('#mainimg').onclick=()=>openLb();
    $('#mainimg').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openLb()}};
    $('#thumbs').querySelectorAll('img').forEach(t=>{t.onclick=()=>{idx=+t.dataset.i;showIdx()};t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click()}}});
    let sx=null; const m=$('#main'); m.ontouchstart=e=>sx=e.touches[0].clientX; m.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(dx<0?1:-1);sx=null};
    // preload next
    [idx+2,idx+3].forEach(i=>{if(i<=r.nph){const p=new Image();p.src=img(r,i,0)}});
  }
  $('#detail-scroll').scrollTop=0;
}
let LMAP=null;
function initMap(r){
  clearMap();
  const el=$('#dmap');
  if(!r.lat||!r.lon){el.hidden=true;return}
  try{LMAP=window.HomeMap.mount(el,r)}
  catch{el.textContent='지도를 불러올 수 없습니다. 네이버지도로 위치를 확인하세요.'}
}
function go(d){ if(!cur||!cur.nph)return; idx=(idx+d+cur.nph)%cur.nph; showIdx(); }
function showIdx(){ const r=cur;
  const card=document.querySelector(`.card[data-k="${r.k}"]`);
  if(card?.seekPreview){previewIndex.set(r.k,idx);card.seekPreview(idx,true)}
 $('#mainimg').src=img(r,idx+1,0); $('#cnt').textContent=`사진 ${idx+1} / ${r.nph}`;$('#mainimg').alt=`${r.dong} 매물 사진 ${idx+1}`;
  $('#thumbs').querySelectorAll('img').forEach((t,i)=>{t.classList.toggle('on',i===idx); if(i===idx)t.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
  const n=(idx+2)%r.nph; const p=new Image(); p.src=img(r,n+1,0);
  if($('#lb').classList.contains('on')){$('#lbimg').src=img(r,idx+1,0);$('#lbcnt').textContent=`사진 ${idx+1} / ${r.nph}`;writeHistory('photo')}
}
let lightboxFocus=null;
function openLb(fromHistory=false){
  if(!cur?.nph)return;
  const entering=!$('#lb').classList.contains('on');
  for(const btn of [$('#lbl'),$('#lbr')])btn.style.display=cur.nph===1?'none':'';
  if(entering)lightboxFocus=document.activeElement;
  $('#lb').classList.add('on');$('#lb').setAttribute('aria-hidden','false');
  $('#lbimg').src=img(cur,idx+1,0);$('#lbimg').alt=`${cur.dong} 매물 사진 ${idx+1}`;
  $('#lbcnt').textContent=`사진 ${idx+1} / ${cur.nph}`;
  if(entering)$('#lbx').focus({preventScroll:true});
  $('#dlg').inert=true;
  if(!fromHistory)writeHistory('photo',entering?'pushState':'replaceState');
}
function closeLbVisual(restoreFocus=true){
  const wasOpen=$('#lb').classList.contains('on');
  $('#lb').classList.remove('on');$('#lb').setAttribute('aria-hidden','true');$('#dlg').inert=false;
  if(wasOpen&&restoreFocus){const target=lightboxFocus?.isConnected?lightboxFocus:$('#mainimg');target?.focus({preventScroll:true})}
}
function closeLb(){
  if(historyPending)return;
  if(historyInfo()?.layer==='photo'){historyPending=true;history.back()}
  else{closeLbVisual();if(cur)writeHistory('detail')}
}
const largeImage=document.createElement('img');
largeImage.id='lbimg';largeImage.alt='매물 확대 사진';
$('#photo-host').replaceWith(largeImage);
$('#lbx').onclick=closeLb;$('#lbx').setAttribute('aria-label','사진 확대 닫기');
$('#lbl').onclick=()=>go(-1);$('#lbr').onclick=()=>go(1);$('#lbimg').onclick=closeLb;
['lbl','lbr'].forEach((id,i)=>{const el=$('#'+id);el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label',i?'다음 사진':'이전 사진');el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}});
{let sx=null; const lb=$('#lb'); lb.ontouchstart=e=>sx=e.touches[0].clientX; lb.ontouchend=e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(dx<0?1:-1);sx=null}}

// events
$('#grid').addEventListener('click',e=>{if(e.target.closest('details,[data-step],[data-shot],.listing-map'))return; const f=e.target.closest('[data-fav]'); if(f){e.stopPropagation();toggleFav(f.dataset.fav);return} const ey=e.target.closest('[data-eye]'); if(ey){e.stopPropagation();setSeen(ey.dataset.eye,!seen.has(ey.dataset.eye));return}
  const c=e.target.closest('.card'); if(c){const r=list.find(x=>x.k===c.dataset.k); if(r)open(r)} });
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')close()});
function trapFocus(e,root){
  const targets=[...root.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[inert]'));
  const first=targets[0],last=targets[targets.length-1];
  if(!first){e.preventDefault();return}
  if(!root.contains(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus()}
  else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
document.addEventListener('keydown',e=>{
  if(!cur)return;
  const lightbox=$('#lb').classList.contains('on');
  if(e.key==='Escape'){e.preventDefault();lightbox?closeLb():close();return}
  if(e.key==='Tab'){trapFocus(e,lightbox?$('#lb'):$('#dlg'));return}
  if(e.target.closest('.dmap,input,textarea,select,[contenteditable="true"]'))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(lightbox){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}return}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.altKey){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}
});
['zone','dong','type','src','deposit','mood','sort'].forEach(k=>$('#'+k).onchange=e=>{st[k]=e.target.value;render()});
$('#rent').oninput=e=>{st.rent=+e.target.value;$('#rentv').textContent=st.rent+'만';render()};
$('#py').oninput=e=>{st.py=+e.target.value;$('#pyv').textContent=st.py+'평';render()};
switches.forEach(k=>$('#'+k).onclick=()=>{
  st[k]=!st[k];
  if(k==='picked'&&st.picked&&st.rent===DEFAULT_STATE.rent)st.rent=rentMax;
  else if(k==='picked'&&!st.picked&&st.rent===rentMax)st.rent=DEFAULT_STATE.rent;
  syncUI();render();if(['p2','b2','space'].includes(k))window.scrollTo(0,0);
});
$('#budgetFit').onclick=()=>{
  clearTimeout(qt);
  if(budgetActive())Object.assign(st,DEFAULT_STATE);
  else Object.assign(st,DEFAULT_STATE,fitDefaults);
  syncUI();render();window.scrollTo(0,0);
};
$('#favonly').onclick=()=>{st.fav=!st.fav;syncUI();render()};
$('#eyef').onclick=()=>{st.eye=st.eye===''?'unseen':(st.eye==='unseen'?'seen':'');syncUI();render()};
let qt; $('#q').oninput=e=>{clearTimeout(qt);qt=setTimeout(()=>{st.q=e.target.value;render()},150)};
$('#reset').onclick=()=>{Object.assign(st,DEFAULT_STATE);syncUI();render()};
$('#copyfav').onclick=()=>{const rs=[...D.top,...D.rest].filter(r=>favs.has(r.k)); if(!rs.length)return toast('선택한 매물이 없습니다'); copy(`이사 매물 선택 ${rs.length}건\n\n`+rs.map(lineOf).join('\n\n'),`${rs.length}건을 복사했습니다`)};
$('#copyall').onclick=()=>copy(`이사 매물 ${list.length}건\n\n`+list.map(lineOf).join('\n\n'),`${list.length}건을 복사했습니다`);

function updateFilterToggle(){
  const count=['zone','dong','q','type','src','deposit','mood','fav','eye',...switches.filter(k=>!['p2','b2','space'].includes(k))].filter(k=>!!st[k]).length+(st.rent!==600?1:0)+(st.py!==15?1:0)+(st.sort!=='score'?1:0);
  const button=$('#ftog');button.textContent=`검색·필터${count?' '+count:''}`;button.setAttribute('aria-expanded',String($('#filters').classList.contains('open')));button.setAttribute('aria-controls','filters');
}
$('.jump-grid').onclick=()=>$('#grid').focus();
$('#ftog').onclick=()=>{$('#filters').classList.toggle('open');updateFilterToggle()};
$('#clear').onclick=()=>$('#reset').click();
$('#apply').onclick=()=>{$('#filters').classList.remove('open');updateFilterToggle();window.scrollTo(0,0);$('#ftog').focus({preventScroll:true})};
$('#live-count').textContent=ALL().filter(r=>r.status!=='gone').length.toLocaleString('ko-KR');
$('#new-count').textContent=NEWLIST().length.toLocaleString('ko-KR');
$('#latest-check').textContent=D.built;
$('#footer-date').textContent=`${D.collected} 게시 확인 · ${[...new Set(ALL().map(r=>r.src))].join(' · ')} ${ALL().length}건. 게시 상태를 확인하지 못한 출처의 매물은 숨깁니다.`;
fillDong(); syncUI(); render();
// A direct listing link also gets an in-page collection entry behind it.
const initialListing=hashListing();
if(initialListing){
  const savedVisit=previousVisit(initialListing);
  if(savedVisit){
    const photo=Math.max(0,Math.min(savedVisit.photo||0,(initialListing.nph||1)-1));
    previewIndex.set(initialListing.k,photo);
    const hasEntry=historyInfo()?.layer==='detail'&&historyInfo().key===initialListing.k;
    open(initialListing,{fromHistory:hasEntry,context:savedVisit.context,photo});
    if(savedVisit.mapView)restoreMapVisit(savedVisit.mapView);
  }else{
    open(initialListing);
  }
}else if(location.hash){history.replaceState({...history.state,homeCollection:{layer:'list'}},'',baseUrl())}
};
