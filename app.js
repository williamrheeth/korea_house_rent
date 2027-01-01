'use strict'
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)]
const icons={
 heart:'<path d="M20.84 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.06-1.1a5.5 5.5 0 0 0-7.8 7.8l1.07 1.1L12 21l7.76-7.5 1.08-1.1a5.5 5.5 0 0 0 0-7.8Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.65"/>',
 tune:'<path d="M3 7h5m6 0h7M3 17h9m6 0h3"/><circle cx="11" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
 reset:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 .7 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',link:'<path d="M7 17 20 4m-9 0h9v9M6 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
 list:'<path d="M4 5h16M4 12h16M4 19h16" stroke-width="2.3"/>',
 grid:'<g stroke="none" fill="currentColor"><rect x="3" y="3" width="7.8" height="7.8" rx="1.3"/><rect x="13.2" y="3" width="7.8" height="7.8" rx="1.3"/><rect x="3" y="13.2" width="7.8" height="7.8" rx="1.3"/><rect x="13.2" y="13.2" width="7.8" height="7.8" rx="1.3"/></g>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 15H3V4a1 1 0 0 1 1-1h11v1"/>'
}
const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const external=(url,label)=>'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+icon('link')+'</a>'
const cities=['전체','서울','광명','안양','과천','성남','시흥','부천','고양','김포']
const links={'서울시 청년안심주택':'https://soco.seoul.go.kr/youth/bbs/BMSR00015/list.do?menuNo=400008','서울주거포털':'https://housing.seoul.go.kr/site/main/sh/publicLease/list?cp=1','SH 인터넷청약':'https://www.i-sh.co.kr/app','LH 청약플러스':'https://apply.lh.or.kr/lhapply/apply/wt/wrtanc/selectWrtancList.do?mi=1026','GH 주택청약센터':'https://apply.gh.or.kr/','광명도시공사':'https://house.gmuc.co.kr','마이홈':'https://www.myhome.go.kr/','서울 사회주택':'https://soco.seoul.go.kr/soHouse/pgm/home/sohome/list.do?menuNo=300006','서울 공동체주택':'https://soco.seoul.go.kr/coHouse/pgm/home/cohome/list.do?menuNo=200043'}
const offices={광명:'gm',안양:'anyang',과천:'gccity',성남:'seongnam',시흥:'siheung',부천:'bucheon',고양:'goyang',김포:'gimpo'}
const notice=window.NOTICES
let tab='home',city='전체',status='all',layout='grid',day=0,clock,now,active=null,toastTimer,trigger
let likes=new Set()
try{likes=new Set(JSON.parse(localStorage.getItem('zipmoa.v1')||'[]'))}catch{}
const pad=n=>String(n).padStart(2,'0')
function dateTime(s){return (s.includes('-')?'2026-':'2027-01-')+s.replace(' ','T')+':00+09:00'}
const time=s=>Date.parse(dateTime(s))
function tick(){
 now=Math.max(Date.now(),time('01 00:00'))
 clock=new Date(now+32400000).toISOString().slice(0,10)
}
const md=s=>s.slice(0,5)==='12-21'?'12.21':'01.'+s.slice(0,2)
const hour=s=>s.split(' ')[1]
const week=s=>'일월화수목금토'[new Date(time(s)+32400000).getUTCDay()]
const format=s=>md(s)+'('+week(s)+') '+hour(s)
const after=s=>Math.round((Date.parse(dateTime(s).slice(0,10))-Date.parse(clock))/86400000)
function phase(r){return (r.phases||[[r.start,r.end,'']]).find(p=>time(p[1])+59999>=now)}
const opened=r=>{const p=phase(r);return p&&time(p[0])<=now}
function deadline(r){
 const [a,b,title]=phase(r),is=opened(r),delta=after(is?b:a)
 return (title.includes('잔여')?'조건부 ':is?'마감 ':'시작 ')+(delta?'D-'+delta:'오늘')
}
const comma=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:3})
function value(n){
 if(n===0)return '0원'
 if(n%10000===0)return comma(n/10000)+'만원'
 if(n%1000===0)return comma(n/10000)+'만원'
 return comma(n)+'원'
}
function short(n){if(n%1000)return comma(n)+'<small>원</small>';return n===0?'0<small>원</small>':comma(n/10000)+'<small>만원</small>'}
function option(id,name,val=name){$(id).add(new Option(name,val))}
;[...new Set(notice.map(r=>r.kind))].forEach(k=>option('kind',k))
;[100,200,500,1000,2000,3000,5000,7000,10000,15000,20000,30000,50000].forEach(n=>option('deposit',(n%10000===0?n/10000+'억원':comma(n)+'만원')+' 이하',n*10000))
;[0,10,15,20,25,30,35,40,50,60,80,100].forEach(n=>option('rent',n?n+'만원 이하':'월세 없음',n*10000))
const districts=[...new Set(notice.filter(r=>r.city==='서울').flatMap(r=>r.units.map(u=>u[0].split(' ')[0])))].sort((a,b)=>a.localeCompare(b,'ko'))
districts.forEach(k=>option('district',k))
const filters=['kind','audience','deposit','rent','district','provider']
const norm=s=>s.toLowerCase().replace(/[\s·.,()-]/g,'')
const unitText=new Map()
notice.forEach(r=>{
 r.query=norm([r.city,r.city==='서울'?'서울시':'경기도 '+r.city+'시',r.name,r.kind,r.org,r.org==='민간'?'민간임대':'공공임대',r.units.length<=10?r.area:''].join(' '))
 r.units.forEach(u=>unitText.set(u,norm(u.slice(0,3).join(' '))))
})
function addressLink(addr,name){
 const query=(/^(광명시|안양시)/.test(addr)?'경기도 ':'서울 ')+addr+(addr.includes(' ')?'':' '+name)
 return '<a class="maplink" target="_blank" rel="noopener noreferrer" href="https://map.naver.com/p/search/'+encodeURIComponent(query)+'">'+esc(addr)+' '+icon('link')+'</a>'
}
const matchesAudience=(u,a)=>!a||u[5]===2||u[5]===(a==='youth'?0:1)
function matches(r){
 if(city!=='전체'&&city!==r.city||!phase(r)||tab==='saved'&&!likes.has(r.id))return []
 if($('kind').value&&$('kind').value!==r.kind)return []
 if($('provider').value&&$('provider').value!==(r.org==='민간'?'민간':'공공'))return []
 const tokens=$('q').value.trim().split(/\s+/).map(norm).filter(t=>!r.query.includes(t))
 const d=$('deposit').value,m=$('rent').value,a=$('audience').value,gu=$('district').value
 return r.units.filter(u=>matchesAudience(u,a)&&(!d||u[3]<=+d)&&(!m||u[4]<=+m)&&(!gu||u[0].split(' ')[0]===gu)&&tokens.every(t=>unitText.get(u).includes(t)))
}
const order=(ix=3)=>(u,v)=>u[ix]-v[ix]||u[7-ix]-v[7-ix]
function pair(units){
 const mode=$('sort').value
 let preferred=mode==='usual'?units.filter(u=>u[5]===0||u[5]===2):units
 return [...(preferred.length?preferred:units)].sort(order(mode==='rent'?4:3))[0]
}
function family(r){return r.units.every(u=>u[5]===1)}
function sortItems(a,b){
 const x=a.r,y=b.r,mode=$('sort').value
 if(['deposit','rent'].includes(mode))return order(mode==='rent'?4:3)(a.u,b.u)
 if(mode==='deadline')return time(phase(x)[1])-time(phase(y)[1])
 if(mode==='start')return time(phase(x)[0])-time(phase(y)[0])
 return family(x)-family(y)||Number(opened(y))-Number(opened(x))|| (opened(x)?time(phase(x)[1])-time(phase(y)[1]):phase(x)[0].slice(0,2)-phase(y)[0].slice(0,2))||order(4)(a.u,b.u)
}
function art(r){
 const palette=[['#f9a474','#e8835a','#fff1d9','#b9624a'],['#89aeff','#5988ed','#e2edff','#416cca'],['#65cbb3','#3dae9a','#dcf5f1','#218c83'],['#b5a1f7','#9183df','#efebff','#7666c7'],['#ffc360','#efa446','#fff1ce','#ce803c']]
 const seed=notice.indexOf(r),i=r.id==='gm'?2:r.id==='lh6'?1:seed%5
 const [c,k,l,w]=palette[i]
 const building=(x,y,n,alt)=>'<g transform="translate('+x+' '+y+')"><path fill="'+(alt?l:c)+'" d="M0 0h31v'+(n*10+8)+'H0z"/><path fill="'+(alt?c:k)+'" d="M31 0h10v'+(n*10+8)+'H31z"/><rect x="-1" y="-2" width="43" height="4" rx="1.5" fill="'+(alt?c:k)+'"/><path d="M5-2v-5h16v5" fill="'+(alt?c:k)+'"/>'+Array.from({length:n},(_,a)=>'<path transform="translate(5 '+(a*10+6)+')" fill="'+(alt?w:'#fff')+'" d="M0 0h5v5H0zm9 0h5v5H9zm9 0h5v5h-5Z"/>').join('')+'<path fill="'+w+'" d="M12 '+(n*10)+'h8v8h-8z"/></g>'
 const tree=(x,y,col)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="'+(73-y)+'" fill="'+col+'"/><path d="M'+x+' '+(y+1)+'V77" stroke="#68a88b" stroke-width="2"/>'
 return '<svg class="art" aria-hidden="true" viewBox="0 0 100 85"><ellipse cx="51" cy="77" rx="47" ry="4" fill="#e5edfa"/><circle cx="49" cy="42" r="37" fill="'+l+'" opacity=".55"/><circle cx="'+(seed%2?20:78)+'" cy="20" r="7" fill="#ffdb80"/><path d="M18 31q2-8 8-6 5-11 12-1 6-1 8 7Z" fill="#fff"/>'+building(seed%2?42:18,17,5,false)+building(seed%2?14:41,37,3,true)+tree(10,65,'#8ed6a5')+tree(87,58,'#64c7a1')+tree(94,68,'#a2dc91')+'</svg>'
}
function heart(r){
 const liked=likes.has(r.id)
 return '<button class="heart '+(liked?'liked':'')+'" data-save="'+r.id+'" aria-pressed="'+liked+'" aria-label="'+esc(r.name)+' 관심 공고 '+(liked?'삭제':'저장')+'">'+icon('heart')+'</button>'
}
function badges(r){
 const op=opened(r),conditional=phase(r)[2].includes('잔여')
 return '<div class="labels"><span class="badge '+(conditional?'conditional':op?'open':'soon')+'">'+(conditional?'잔여 시':op?'접수 중':'접수 예정')+'</span><span class="badge">'+(r.org==='민간'?'민간':r.org)+' · '+r.kind+'</span>'+(family(r)?'<span class="badge conditional">신혼·가족</span>':'')+'</div>'
}
function card({r,u,units}){
 const [a,b]=phase(r),mail=!r.apply
 const dates=md(a)+(md(a)===md(b)?'':' ~ '+md(b))+(mail?' 소인까지':' '+hour(b))
 const isMany=r.units.length>1
 const filtered=$('district').value||$('q').value.trim()
 let area=filtered&&new Set(units.map(v=>v[0].split(' ')[0])).size===1&&r.units.length>10?u[0].split(' ')[0]+' · '+u[1]:r.area
 return '<article class="card"><div>'+badges(r)+heart(r)+'<h2><button data-detail="'+r.id+'">'+esc(r.name)+'</button></h2><div class="where">'+icon('pin')+esc(area)+'</div></div><div class="price"><div><span>보증금'+(isMany?' 예시':'')+'</span><b>'+short(u[3])+'</b></div><div><span>월세</span><b>'+short(u[4])+'</b></div>'+art(r)+'</div><div class="line">'+icon('cal')+dates+'<b class="'+(opened(r)?'now':'')+'">'+deadline(r)+'</b></div></article>'
}
function chips(){
 $('regions').innerHTML=cities.map(c=>'<button data-city="'+c+'" aria-pressed="'+(c===city)+'" class="'+(c===city?'on':'')+'">'+c+'</button>').join('')
 $('districtWrap').hidden=city!=='서울'
}
function empty(){
 const special=offices[city]&&!notice.some(r=>r.city===city&&phase(r))
 const saved=tab==='saved'&&![...likes].some(id=>notice.find(r=>r.id===id&&phase(r)))
 const title=saved?'저장한 공고가 없어요':special?city+'시에서 확인된 공고가 없어요':'조건에 맞는 공고가 없어요'
 const desc=saved?'목록에서 하트를 누르면 이 브라우저에 관심 공고가 저장됩니다.':special?'1월 1일 조사에서 접수 중이거나 접수 일정이 확정된 청년 임대 공고를 확인하지 못했습니다. 새 공고는 아래 기관에서도 확인해 보세요.':'지역, 검색어 또는 예산을 바꿔서 다시 찾아보세요.'
 return '<div class="empty">'+icon(saved?'heart':special?'pin':'search')+'<h2>'+title+'</h2><p>'+desc+'</p>'+(special&&!saved?external('https://www.'+offices[city]+'.go.kr/',city+'시청')+external(links['GH 주택청약센터'],'GH 청약센터')+external(links['LH 청약플러스'],'LH 청약플러스'):'')+'<button class="btn primary" data-tab="home">전체 공고 보기</button></div>'
}
function render(){
 tick()
 $('saveCount').textContent=notice.filter(r=>phase(r)&&likes.has(r.id)).length
 $('clearq').hidden=!$('q').value
 filters.forEach(id=>$(id).parentElement.classList.toggle('active',!!$(id).value))
 let found=[]
 notice.forEach(r=>{let units=matches(r);if(units.length)found.push({r,units,u:pair(units)})})
 const opens=found.filter(x=>opened(x.r))
 $('statuses').innerHTML=[['all','전체',found.length],['open','접수 중',opens.length],['soon','접수 예정',found.length-opens.length]].map(([id,label,n])=>'<button data-status="'+id+'" aria-pressed="'+(status===id)+'" class="'+(status===id?'on':'')+'">'+label+'<b>'+n+'</b></button>').join('')
 let items=found.filter(x=>status==='all'||opened(x.r)===(status==='open')).sort(sortItems)
 $('cal').hidden=tab!=='calendar'
 if(tab==='calendar'){
  calendar(items)
  if(day)items=items.filter(x=>covers(x.r,day))
 }
 const msg=$('deposit').value||$('rent').value?'같은 임대 조건에서 보증금과 월세가 모두 맞는 공고만 표시합니다. 관리비는 별도입니다.':$('sort').value==='rent'?'월세가 가장 낮은 조건의 보증금을 함께 표시합니다. 전세와 특별공급도 포함됩니다.':''
 $('info').hidden=!msg;$('info').textContent=msg
 $('matches').textContent='검색 결과 '+items.length+'건'
 $('cards').className=layout
 $('cards').innerHTML=items.length?items.map(card).join(''):empty()
}
function reset(){
 filters.forEach(id=>$(id).value='')
 $('q').value='';city='전체';day=0;status='all';$('sort').value='usual';chips()
}
function switchTab(t){
 tab=t;reset()
 all('[data-tab]').forEach(b=>{b.classList.toggle('current',b.dataset.tab===t);b.setAttribute('aria-pressed',b.dataset.tab===t)})
 $('intro').hidden=t!=='home';$('secondary').hidden=t==='home'
 $('secondary').innerHTML=t==='calendar'?'<h1>2027년 1월 청약 달력</h1><p>날짜를 선택하면 그날 신청할 수 있는 공고가 아래에 표시됩니다.</p>':'<h1>관심 공고</h1><p>이 브라우저에서 저장한 공고 중 접수가 끝나지 않은 공고입니다.</p>'
 $('results').hidden=$('filters').hidden=t==='rooms'
 $('vacancies').hidden=t!=='rooms'
 if(t==='rooms'){
  $('secondary').innerHTML='<h1>서울 사회주택·공동체주택 공실</h1><p>2027년 1월 1일 서울시 포털에서 입주 가능으로 표시된 방입니다. 청약 공고와 별도로 운영하며, 입주 가능일은 신청 마감일과 다릅니다. 실제 공실과 자격은 운영자에게 확인하세요.</p>'
  resetRooms()
 }
 if(t==='calendar')$('cards').before($('cal'))
 render();window.scrollTo(0,0)
}
function covers(r,d){
 const start=time(pad(d)+' 00:00')
 return (r.phases||[[r.start,r.end]]).some(([a,b])=>time(a)<start+86400000&&time(b)+59999>=Math.max(start,now))
}
function calendar(items){
 let html='<div class="calgrid">'+[...'일월화수목금토'].map(c=>'<div class="weekday">'+c+'</div>').join('')+'<div class="blank"></div>'.repeat(5)
 for(let d=1;d<=31;d++){
  const rows=items.filter(({r})=>covers(r,d))
  const closing=rows.filter(({r})=>(r.phases||[[r.start,r.end]]).some(p=>md(p[1])==='01.'+pad(d))).length
  html+='<button class="day '+(day===d?'chosen':'')+'" data-day="'+d+'" '+(rows.length?'':'disabled')+' aria-pressed="'+(day===d)+'">'+d+(rows.length?'<span class="badge soon">접수 '+rows.length+'</span>':'')+(closing?'<span class="badge conditional">마감 '+closing+'</span>':'')+'</button>'
 }
 $('cal').innerHTML=html+'<div class="blank"></div>'.repeat(6)+'</div><div class="calhead"><strong>'+(day?'1월 '+day+'일 접수 공고':'1월 전체 공고')+'</strong>'+(day?'<button data-day="0">날짜 선택 해제</button>':'')+'</div>'
}

const sheet=$('sheet')
function openSheet(top,main,actions=''){
 $('content').innerHTML='<div class="dtop">'+top+'<button type="button" class="close" aria-label="닫기" id="close">'+icon('close')+'</button></div><div class="scroll">'+main+'</div>'+actions
 $('close').onclick=()=>sheet.close()
 if(!sheet.open)sheet.showModal()
 $('close').focus({preventScroll:true})
}
let limit=12,selected=[]
function showUnits(){
 const qs=$('uq').value.trim().split(/\s+/).map(norm)
 const chosen=$('ua').value
 const rows=selected.filter(u=>matchesAudience(u,chosen)&&qs.every(t=>unitText.get(u).includes(t))).sort(order(+$('us').value))
 $('unitCount').textContent=comma(rows.length)+'개 조건'
 $('unitList').innerHTML=rows.length?rows.slice(0,limit).map(([addr,name,type,dep,month])=>'<div class="unit"><div><h4>'+esc(name)+'</h4><p>'+addressLink(addr,name)+'<br>'+esc(type)+'</p></div><div class="money"><div><small>보증금</small><b>'+value(dep)+'</b></div><div><small>월세</small><b>'+value(month)+'</b></div></div></div>').join(''):'<p>일치하는 임대 조건이 없습니다. 검색어 또는 신청 대상을 바꿔 보세요.</p>'
 $('more').hidden=rows.length<=limit
}
function showDetail(r){
 if(!phase(r))return
 active=r
 const match=matches(r)
 selected=match.length?match:r.units
 limit=12
 const dates=r.apply?(r.phases||[[r.start,r.end,'']]).map(([a,b,c])=>(c?c+' ':'')+format(a)+' ~ '+(md(a)===md(b)?hour(b):format(b))).join('<br>'):'2026.12.21 ~ 2027.01.04 우체국 소인'
 const tools='<div class="tools"><button class="btn" id="share">'+icon('copy')+'링크 복사</button><button class="btn" id="ics">'+icon('cal')+'일정 저장</button>'+external(r.pdf,'공고문 PDF')+'</div>'
 let more=selected.length<r.units.length?'<button class="btn" id="expandAll">전체 조건 보기</button>':''
 const units='<div class="units"><h3>보증금과 월세 <em id="unitCount"></em></h3><p>조건 하나에 보증금과 월세를 함께 표시합니다. 같은 집도 순위와 계약 조건에 따라 금액이 달라집니다. 관리비는 별도입니다.</p><div class="tools"><input id="uq" placeholder="단지·주소·유형 검색" aria-label="공고 내 검색"><label class="pick"><select id="ua" aria-label="공고 내 신청 대상"><option value="">대상 전체</option><option value="youth">청년 1인</option><option value="family">신혼·가족</option></select></label><label class="pick"><select id="us" aria-label="임대 조건 정렬"><option value="3">보증금순</option><option value="4">월세순</option></select></label>'+more+'</div><div id="unitList"></div><button class="btn" id="more">조건 더 보기</button></div>'
 const right=r.apply?'<a class="btn primary" rel="noopener noreferrer" target="_blank" href="'+esc(r.apply)+'">'+(r.org==='민간'?'신청 페이지':r.org==='광명도시공사'?'광명 청약센터':r.org+' 청약센터')+icon('link')+'</a>':'<a class="btn primary" href="tel:'+r.phone+'">우편 접수 문의</a>'
 openSheet(badges(r)+heart(r),'<h2 id="sheetTitle">'+esc(r.name)+'</h2><div class="meta">'+icon('pin')+esc(r.area)+' · '+esc(r.amount)+'</div><dl class="details"><dt>신청 기간</dt><dd><b>'+dates+'</b></dd><dt>신청 대상</dt><dd>'+esc(r.who)+'</dd><dt>확인 사항</dt><dd>'+esc(r.note)+'</dd><dt>공고일</dt><dd>'+r.posted.replaceAll('-','.')+' · '+esc(r.org)+'</dd><dt>문의</dt><dd><a href="tel:'+r.phone+'">'+r.phone+'</a></dd></dl>'+tools+units,'<div class="actions">'+external(r.source,'공식 공고 원문')+right+'</div>')
 $('us').value=$('sort').value==='rent'?'4':'3'
 $('ua').value=$('audience').value
 ;['uq','ua','us'].forEach(k=>$(k).oninput=()=>{limit=12;showUnits()})
 if($('expandAll'))$('expandAll').onclick=()=>{selected=r.units;$('uq').value='';$('ua').value='';$('expandAll').remove();limit=12;showUnits()}
 $('more').onclick=()=>{limit+=30;showUnits()}
 $('ics').onclick=()=>downloadCalendar(r)
 $('share').onclick=async()=>{
  const url=new URL(location.href);url.hash='notice-'+r.id
  try{await navigator.clipboard.writeText(url.href);toast('공고 링크를 복사했어요.')}catch{
   const f=document.createElement('input');f.value=url.href;f.readOnly=true;f.setAttribute('aria-label','공고 링크');$('share').replaceWith(f);f.select()
  }
 }
 showUnits()
}
function downloadCalendar(r){
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Zipmoa//Housing//KO','CALSCALE:GREGORIAN']
 const plain=s=>s.replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n')
 for(const [a,b,c] of r.phases||[[r.start,r.end,'']]){
  if(time(b)+59999<now)continue
  data.push('BEGIN:VEVENT','UID:'+r.id+'-'+a.slice(0,2)+'@williamrheeth.github.io','DTSTAMP:'+stamp(Date.now()))
  if(r.apply)data.push('DTSTART:'+stamp(time(a)),'DTEND:'+stamp(time(b)))
  else data.push('DTSTART;VALUE=DATE:20270104','DTEND;VALUE=DATE:20270105')
  data.push('SUMMARY:'+plain(r.name+' '+(r.apply?'청약 '+c:'등기우편 소인 마감')),'DESCRIPTION:'+plain(r.note+'\n'+r.source),'URL:'+r.source,'END:VEVENT')
 }
 data.push('END:VCALENDAR')
 const fold=l=>{let res='',len=0;for(const ch of l){let n=new TextEncoder().encode(ch).length;if(len+n>74){res+='\r\n ';len=1}res+=ch;len+=n}return res}
 const url=URL.createObjectURL(new Blob([data.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='집모아-'+r.name+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function renderRooms(){
 const q=$('roomq').value.trim().split(/\s+/).map(norm),d=$('roomd').value,m=$('roomm').value
 const rows=window.ROOMS.filter(r=>(!d||r[8]<=+d)&&(!m||r[9]<=+m)&&q.every(t=>norm(r.slice(1,8).join(' ')).includes(t)))
 const mode=+$('roomorder').value
 rows.sort((a,b)=>mode===5?b[5].localeCompare(a[5]):mode===10?a[9]+a[10]-b[9]-b[10]:a[mode]-b[mode])
 $('vacount').innerHTML='주택 '+new Set(rows.map(a=>a[0])).size+'곳 · <em>'+rows.length+'실</em>'
 $('roomlist').innerHTML=rows.map(([id,name,kind,addr,note,mod,room,size,dep,rent,fee,when,url])=>
  '<article class="room"><div><span class="badge soon">'+kind+'</span> <span class="badge">입주 '+esc(when)+'</span><h3>'+esc(name)+' · '+esc(room)+'</h3><p>'+addressLink(addr,name)+' · '+esc(size)+'<br>'+esc(note)+'</p></div><div class="money"><div><small>보증금</small><b>'+value(dep)+'</b></div><div><small>월세</small><b>'+value(rent)+'</b></div><div><small>관리비</small><b>'+(fee?value(fee):'별도 확인')+'</b></div></div><div>'+external(url,'공실·문의처')+'<small>'+mod+' 수정</small></div></article>'
 ).join('')||'<div class="empty">조건에 맞는 방이 없습니다. 검색어나 상한을 바꿔 보세요.</div>'
}
$('roomd').innerHTML=$('deposit').innerHTML
$('roomm').innerHTML=$('rent').innerHTML
function resetRooms(){$('roomq').value=$('roomd').value=$('roomm').value='';$('roomorder').value='5';renderRooms()}
$('roomreset').onclick=resetRooms
;['roomq','roomd','roomm','roomorder'].forEach(id=>$(id).oninput=renderRooms)
function guide(){
 openSheet('<b>집모아</b>','<h2 id="sheetTitle">이용 안내와 자료 출처</h2><h3>어떤 공고를 모았나요?</h3><p>2027년 1월 1일 기준 서울과 경기 8개 시(광명·안양·과천·성남·시흥·부천·고양·김포)에서 신청 중이거나 신청 일정이 공지된 1월 임대 공고를 모았습니다. 청년 개인 외에 청년이 신청할 수 있는 무주택 가구와 신혼·가족 대상도 포함합니다. 매매·분양, 월세 지원금, 접수가 끝난 공고는 제외했습니다.</p><p>공고 자료는 1월 1일에 확인한 내용입니다. 한국 시각에 따라 접수 상태가 바뀌며 마감된 공고는 숨깁니다. 새 공고나 변경·취소 공지는 자동으로 수집하지 않습니다. 지역에 검색 결과가 없어도 다른 모집이 있을 수 있습니다.</p><h3>내 상황에 맞게 찾기</h3><p>기본순은 청년 1인이 가능한 공고를 먼저, 각 그룹에서 접수 중인 공고와 시작일이 빠른 공고 순으로 보여줍니다. 시작일이 같으면 예시 월세가 낮은 순으로 정렬합니다. 가족 전용 공고를 빼려면 신청 대상에서 ‘청년 1인 가능’을 선택하세요. 순위, 나이, 세대구성, 근로 조건, 소득과 자산은 원문에서 확인하세요.</p><p>카드 금액은 한 가지 조건의 실제 조합입니다. 기본순에서는 청년이 가능한 조건 중 보증금이 가장 낮은 예시를 우선 표시합니다. 상세 화면에서는 유형별 가격, 등급, 주소를 검색할 수 있습니다. 동일한 주택도 유형과 임대조건에 따라 여러 줄로 표시됩니다. 전환금액, 관리비와 입주 시점의 변경 금액은 공고문을 참고하세요.</p><h3>일정과 관심 공고</h3><p>달력에서 날짜를 선택해 신청 가능한 공고를 확인하세요. ‘일정 저장’은 개인 달력에 가져올 수 있는 파일을 만듭니다. 하트로 표시한 관심 공고는 현재 브라우저에만 저장됩니다. 실제 신청은 사업자 또는 기관의 청약 페이지에서 진행합니다.</p><h3>서울 공실은 어떻게 골랐나요?</h3><p>서울시 사회주택·공동체주택 포털에서 1월 1일에 입주 가능으로 표시된 방 중 2026년에 정보가 수정되고 입주 가능일이 2027년 또는 상시·즉시·협의인 곳을 따로 정리했습니다. 근린생활시설로 표시된 호실은 제외했습니다. 운영자에게 공실 여부, 실제 임대 조건과 입주 자격을 문의하세요.</p><h3>공식 자료</h3><p>집모아는 독립적으로 만든 공고 모음입니다. 각 상세 화면에서 공고 원문과 첨부 자료를 확인할 수 있습니다. 예비입주자 선정은 즉시 입주를 보장하지 않습니다.</p><div class="tools">'+Object.entries(links).map(([n,url])=>external(url,n)).join('')+'</div>')
}
function toast(msg){
 const el=$('toast');(sheet.open?sheet:document.body).append(el);el.innerText=msg;el.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)
}
function save(id){
 if(likes.has(id))likes.delete(id);else likes.add(id)
 let message=likes.has(id)?'관심 공고에 저장했어요.':'관심 공고에서 삭제했어요.'
 try{localStorage.setItem('zipmoa.v1',JSON.stringify([...likes]))}catch{message='이 탭에서만 저장할 수 있어요.'}
 $('saveCount').textContent=notice.filter(r=>phase(r)&&likes.has(r.id)).length
 all('[data-save="'+id+'"]').forEach(b=>{b.classList.toggle('liked',likes.has(id));b.setAttribute('aria-pressed',likes.has(id));b.setAttribute('aria-label',notice.find(r=>r.id===id).name+' 관심 공고 '+(likes.has(id)?'삭제':'저장'))})
 if(tab==='saved')render()
 toast(message)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.save)return save(d.save)
 if(d.detail){trigger=b;return showDetail(notice.find(r=>r.id===d.detail))}
 if(d.tab){
  history.replaceState(null,'',location.pathname+location.search+(d.tab==='home'?'':'#'+d.tab))
  return switchTab(d.tab)
 }
 if(d.city){city=d.city;$('district').value='';day=0;chips();render()}
 if(d.status){status=d.status;day=0;render()}
 if(d.layout){layout=d.layout;all('[data-layout]').forEach(el=>{el.classList.toggle('on',el.dataset.layout===layout);el.setAttribute('aria-pressed',el.dataset.layout===layout)});render()}
 if(d.day){day=day===+d.day?0:+d.day;render();if(day&&innerWidth<671)$('cal').querySelector('.calhead').scrollIntoView({block:'nearest'})}
})
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()})
sheet.addEventListener('close',()=>{
 document.body.append($('toast'))
 if(active&&location.hash.startsWith('#notice-'))history.replaceState(null,'',location.pathname+location.search)
 active=null;if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null
})
$('guide').onclick=$('sources').onclick=guide
$('reset').onclick=()=>{reset();render()}
$('q').oninput=render;$('clearq').onclick=()=>{$('q').value='';render();$('q').focus()}
$('searchbar').onsubmit=e=>{e.preventDefault();render();$('filters').scrollIntoView({block:'start'})}
;[...filters,'sort'].forEach(id=>$(id).onchange=()=>{if(id!=='sort')day=0;render()})
function direct(){
 tick()
 const route=location.hash.slice(1)
 if(['rooms','calendar','saved'].includes(route))return switchTab(route)
 if(route==='youth'){switchTab('home');$('audience').value='youth';render();return}
 const record=notice.find(r=>'#notice-'+r.id===location.hash)
 if(record&&phase(record))showDetail(record)
 else if(record)toast('접수가 마감된 공고입니다.')
}
chips();render();direct()
window.addEventListener('hashchange',direct)
setInterval(()=>{
 const prior=notice.map(r=>[phase(r)?.[0],opened(r)]).join(),date=clock
 tick()
 if(prior!==notice.map(r=>[phase(r)?.[0],opened(r)]).join()||date!==clock){
  if(active&&!phase(active)){sheet.close();toast('접수가 마감되었습니다.')}
  render()
 }
},15000)

