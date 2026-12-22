
const $=s=>document.querySelector(s),main=$('main'),pop=$('dialog'),{agendas,follow}=showDispatch(null,'dashboard'),keys=Object.keys(agendas)
const e=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const b=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`,nm=i=>staff[i]?.[0]||'Unassigned',opts=(ids,n)=>ids.map(i=>`<option value="${i}" ${i==n?'selected':''}>${nm(i)}</option>`).join(''),roles=['Facilitator','Timekeeper','Recorder']
const field=(label,id,v='',t='text',a='')=>`<label>${label}${t==='area'?`<textarea id="${id}" ${a}>${e(v)}</textarea>`:`<input id="${id}" type="${t}" value="${e(v)}" ${a}>`}</label>`
const val=id=>$('#'+id).value.trim(),link=(u,t)=>`<a target="_blank" rel="noopener noreferrer" href="${e(u)}">${e(t)}</a>`
const key='saMeet1'
let waiting=[]
function readState(){
 const raw=JSON.parse(localStorage.getItem(key)||'[]')
 return Array.isArray(raw)?{meetings:raw,waiting:[]}:raw
}
function read(){
 const state=readState()
 waiting=state.waiting
 return state.meetings
}
function queueNotice(){
 const n=waiting.filter(q=>q.team===team).length
 return n?`<p class="note">${n} forwarded ${n===1?'item will':'items will'} appear automatically when you create the next ${e(agendas[team][0])} agenda.</p>`:''
}
let data=read(),team=new URLSearchParams(location.search).get('team'),m,p=0,x,idx,stale=false
if(!keys.includes(team))team='staff'
function past(which=team){
 let [group,goal,room,who,people,dates,...a]=agendas[which],days=dates.split('|'),rows=[a.slice(0,5),a.slice(5,10)]
 if(follow[which]){rows.push([a[10],...follow[which].slice(1,5)]);days.push(follow[which][0])}
 if(which==='staff'){
 days.unshift('Oct 21','Nov 18')
 rows.unshift(['Whose thinking can we see?','Fourth graders described how far their gliders flew, but several left the written explanation blank. We agreed to compare two formats.','Try a partner explanation before independent writing.','Sam Rivera','Two anonymous glider responses'],['Listening for reasoning','Students named a strategy more often when a partner asked “How do you know?” Does that reasoning transfer to paper?','Bring a written solution and record what the student said about it.','Jordan Singh','Glider task and teacher notes'])
 }
 return rows.map(([title,notes,task,owner,artifact],i)=>({title,notes,task,owner,artifact,group,goal,room,who,people,date:days[i]+(/Jan|Feb/.test(days[i])?', 2027':', 2026'),due:days[i+1]})).filter(r=>new Date(r.date)<=new Date()).reverse()
}
function show(title,html){pop.innerHTML=`<div class="spread"><h2>${title}</h2>${b(title==='Add agenda item'?'Cancel':'Close','pop.close()')}</div>${html}`;if(!pop.open)pop.showModal();pop.scrollTop=0}
function finishedRow(a,i){
 const d=new Date(a.date+'T12:00:00'),valid=!isNaN(d)
 const badge=valid?`<span class="date"><small>${d.toLocaleString('en-US',{month:'short'})}</small>${d.getDate()}</span>`:''
 return `<section class="finished"><div class="recordRow">
 <button type="button" class="recordTitle" aria-expanded="false" aria-controls="record${i}" onclick="toggleRecord(${i})">${badge}<span class="grow"><span class="tag">${agendas[a.team][0]} · ${valid?d.getFullYear():''} · Minutes</span><strong>${e(a.title)}</strong><span class="muted">${a.items.length} items · ${a.guests.length} staff · ${visitors(a).length} guests</span></span></button>
 <div class="row recordActions">${b('Print',`printMeeting(data[${i}])`)}${b('Reopen Meeting',`reopenRecord(${i})`,'primary')}${b('Delete',`removeMeeting(data[${i}])`,'deleteMeeting')}<button class="expandRecord" aria-label="Show minutes for ${e(a.title)}" aria-controls="record${i}" aria-expanded="false" onclick="toggleRecord(${i})">＋</button></div></div>
 <div class="pad" id="record${i}" hidden></div></section>`
}
function toggleRecord(i){
 const a=data[i],panel=$('#record'+i),open=panel.hidden
 panel.hidden=!open
 panel.innerHTML=open?`<p class="line">${e(a.room)} · ${e(a.start)} · ${e(a.duration)} minutes · ${a.guests.map(nm).join(', ')}</p>
 ${guestLine(a)?'<p>'+e(guestLine(a))+'</p>':''}<p>${roles.map((r,j)=>r+' · '+nm(a.roles[j])).join(' / ')}</p><p class="wrap">${e(a.purpose)}</p>
 <div class="ai">${a.items.map(y=>e(y.minutes)+' min · '+e(y.title)+' · '+nm(y.lead)).join('<br>')||'No agenda items'}</div>
 <h3>Minutes &amp; decisions</h3>
 ${a.items.map((y,j)=>`<div class="recordItem"><b>${j+1}. ${e(y.title)}</b><p class="wrap">${e(y.desc)}</p>${resources(y)}${graphic(y.chart)}
 <p class="wrap">${e(y.notes||'No minutes recorded for this item.')}</p><small>${e(labels(y))}</small>
 ${flagged(y,'followUp')?`<div class="note"><small>Follow-up</small><b>${e(assigned(y))}</b><div class="wrap">${e(y.action)}</div></div>`:''}
 ${y.sourceId?b('View original meeting',`viewSource(${j},data[${i}])`):''}</div>`).join('')}
 ${[['Additional notes and decisions',a.notes],['Parking lot',a.parking],['Reflective learning',a.reflection]].filter(([,v])=>v).map(([t,v])=>`<h3>${t}</h3><p class="wrap">${e(v)}</p>`).join('')}
 ${b('Share & export',`share(data[${i}])`,'primary')}`:''
 panel.parentElement.querySelectorAll('[aria-controls]').forEach(el=>el.setAttribute('aria-expanded',String(open)))
 const btn=panel.parentElement.querySelector('.expandRecord')
 btn.textContent=open?'−':'＋'
 btn.setAttribute('aria-label',(open?'Hide':'Show')+' minutes for '+a.title)
}
function reopenRecord(i){
 const a=data[i]
 a.done=false
 openM(i,true,true)
}

function home(){
 running=false
 m=null;p=0;data=read();stale=false;$('#warn').textContent=''
 $('#who').innerHTML=portrait(0)+'<div><small>Demo account</small>Dr. Elena Reyes</div>'
 main.innerHTML=`<div class="spread"><div><div class="tag">Soaring Aviation · Staff workspace</div><h1>Dashboard</h1></div><div class="row">${b('Report','openReport()','primary')}${b('＋ Create new meeting','create()','gold')}</div></div>
 <section class="spread"><h2>Staff Dispatch</h2><div class="row">${b('Principal’s Messages',"managePosts('messages')")}${b('Staff Bulletin','bulletinDesk()')}</div><span class="muted">Add or revise posts for this browser’s demo. Other visitors won’t see your edits.</span></section>
 <h2>Team meetings</h2><div class="spread line"><select aria-label="Team" onchange="team=this.value;home()">${keys.map(k=>`<option value="${k}" ${team===k?'selected':''}>${agendas[k][0]}</option>`).join('')}</select><div class="row">${b('Import meeting','importer.click()','link')}<input hidden id="importer" type="file" accept=".json" onchange="loadFile(this)">${link('./#dispatch/'+team,'Original running agenda ↗')}</div></div>
 ${queueNotice()}
 ${data.filter(y=>y.team===team).map(y=>y.done?finishedRow(y,data.indexOf(y)):`<section class="spread"><div><div class="tag">${y.paused?'Paused':y.inProgress?'In progress':'Draft'} · ${e(y.date)}</div><h3>${e(y.title)}</h3>${y.items.length} items · ${y.guests.length} staff · ${visitors(y).length} guests</div><div class="row">${b('Print',`printMeeting(data[${data.indexOf(y)}])`)}${b('Edit agenda',`openM(${data.indexOf(y)})`)}${b('Run Meeting',`openM(${data.indexOf(y)},true)`,'gold')}${b('Delete',`removeMeeting(data[${data.indexOf(y)}])`,'deleteMeeting')}</div></section>`).join('')}
 <h2 class="line">Previous meetings</h2><p class="muted">Open a summary to review the agenda, minutes and commitments.</p>
 ${past().map((r,i)=>`<details><summary><span class="date"><small>${r.date.split(' ')[0]}</small>${r.date.split(' ')[1].replace(',','')}</span><span class="grow"><span class="tag">${r.group} · ${r.date.slice(-4)}</span><strong style="font-size:18px">${r.title}</strong><span class="muted" style="display:block">${r.task}</span></span></summary><div class="pad"><p class="line">${r.room} · ${team==='tier3'?'2:15–3:00':'3:15–4:00'} p.m. · ${r.people}</p><p>${r.who.split('|').map((n,j)=>roles[j]+' · '+n).join(' / ')}</p><p>${r.goal}</p><div class="ai">5 min · Inclusive opener<br>5 min · Roles, purpose & norms<br>10 min · Review commitments<br>20 min · ${r.title}<br>5 min · Commitments & reflection</div><h3>Minutes & decision</h3>${r.notes}<div class="note"><small>Follow-up</small><b>${r.owner} · by ${r.due}</b><br>${r.task}<br>Evidence · ${r.artifact}</div>${b('Print agenda',`printHistory(${i})`)} ${b('Start with this follow-up',`create(${i})`,'primary')}</div></details>`).join('')}`
 scrollTo(0,0)
}
function newDraft(team,date){return {title:agendas[team][0],team,date,start:team==='tier3'?'14:15':'15:15',duration:45,room:agendas[team][2],purpose:'',guests:[0],roles:[0,-1,-1],items:[]}}
function create(i){
 let d=new Date();d.setDate(d.getDate()+7);if(d<new Date(2027,0,6))d=new Date(2027,0,6)
 const draft=newDraft(team,isoDay(d)),previous=waiting
 draft.items=waiting.filter(q=>q.team===team).map(q=>q.item)
 waiting=waiting.filter(q=>q.team!==team)
 data.unshift(draft)
 if(!save()){data.shift();waiting=previous;return}
 openM(0);if(i!=null){edit();reuse(i)}
}
function openM(i,run=false,reopening=false){
 m=data[i];team=m.team;p=0;running=run
 // Older drafts preselected carried on copied items. Preserve recorded meeting decisions.
 if(run&&!reopening&&!m.paused&&!m.inProgress&&m.currentItem==null){
  for(const item of m.items)item.carried=false
 }
 render()
}
function savePlan(){
 const ok=save()
 $('#planStatus').textContent=ok?'Saved in this browser at '+new Date().toLocaleTimeString():'Not saved · check the alert above'
}
function save(){
 if($('#planStatus'))$('#planStatus').textContent='Autosave in this browser'
 if(stale)return false
 try{localStorage.setItem(key,JSON.stringify({meetings:data,waiting}));if($('#liveSave'))$('#liveSave').textContent='Saved in this browser';return true}
 catch{if($('#liveSave'))$('#liveSave').textContent='Not saved';alert('Storage full. Export this meeting before leaving or remove a file.');return false}
}
window.addEventListener('storage',ev=>{if(ev.key!==key)return;if(!m)return home();stale=true;$('#warn').innerHTML='Another tab changed the meetings. Export edits before reloading. '+b('Reload','location.reload()')})


function inp(k,l,t='text'){return field(l,k,m[k],t,`oninput="m.${k}=this.value;save();budget()"`)}
function budget(){let n=m.items.reduce((s,y)=>s+y.minutes,0),left=m.duration-n;$('#budget').textContent=`${n} min planned · ${Math.abs(left)} min ${left<0?'over':'remaining'}`}
function render(){
 $('#who').innerHTML=portrait(p)+`<div><small>Demo · Switch member</small><select aria-label="Switch member" onchange="p=+this.value;render()">${opts(m.guests,p)}</select></div>`
 if(running)return liveView()
 main.innerHTML=`<div class="spread hide">${b('← Dashboard','home()','link')}<span class="muted" role="status" id="planStatus">Autosave in this browser</span><div class="row">${m.done?'':b('Save','savePlan()','gold')}${b('Print','printMeeting(m)')}${b('Share & export','share()')}</div></div>
 <section><div class="spread"><h2>${m.done?'Meeting record':'Meeting plan'}</h2><div class="row hide">${b('Invite · '+m.guests.length,'invite()','primary')}${b('Roles','assign()')}</div></div>
 <div class="grid">${inp('title','Meeting title')}${inp('date','Date','date')}${inp('start','Start','time')}${inp('duration','Length in minutes','number')}${inp('room','Location')}</div>
 ${inp('purpose','What should we accomplish?')}${guestField()}<p>${roles.map((r,i)=>`<b>${r}</b> · ${nm(m.roles[i])}`).join(' &nbsp; ')}</p><div class="muted">SOAR · Self-management, Openness to others, Active learning, Responsibility<br>Name the evidence, invite another view and leave time to disagree.</div></section>
 <div class="spread"><div><h2>Agenda</h2><div id="budget" class="tag"></div></div><div class="agendaTools">${b('＋ Add agenda item','edit()','gold')}${followMenu()}</div></div>
 ${m.items.map((y,i)=>`<section class="agendaEntry"><div class="spread"><span class="tag">Item ${i+1} · ${y.minutes} min · ${nm(y.lead)}</span><div class="row">${i?b('↑ Move up',`move(${i})`):''}${b('Edit',`edit(${i})`)}</div></div><h2 class="wrap">${e(y.title)}</h2><p class="wrap">${e(y.desc)}</p>${resources(y)}${graphic(y.chart)}
 ${sourceButton(y,i)}${m.done?recordMinutes(y):''}<small id="by${i}">${y.writer!=null?'Last notes by '+nm(y.writer):'Added by '+nm(y.author)}</small></section>`).join('')||'<div class="blank">No items yet. Add a new topic or bring forward a past discussion.</div>'}
 ${m.done?`<section class="wrapEntry"><h2>Meeting wrap-up</h2>${[['Additional notes and decisions',m.notes],['Parking lot',m.parking],['Reflective learning',m.reflection]].filter(([,v])=>v).map(([label,v])=>`<h3>${label}</h3><p class="wrap">${e(v)}</p>`).join('')}${b('Reopen meeting','m.done=false;running=true;render()','primary')}</section>`:''}`
 budget();scrollTo(0,0)
}
function logItem(i,k,v){m.items[i][k]=v;m.items[i].writer=p;$('#by'+i).textContent='Last notes by '+nm(p);save()}
function move(i){m.items.splice(i-1,0,...m.items.splice(i,1));save();render()}
function removeMeeting(record=m){
 if(!record||stale)return
 show('Delete meeting?',`<h3 class="wrap">${e(record.title||'Untitled meeting')}</h3>
 <p>${e(agendas[record.team][0])} · ${e(record.date)} · ${e(record.start)}</p>
 <p>This will permanently delete this meeting, its agenda, minutes and follow-ups from this browser.</p>
 <div class="row">${b('Cancel','pop.close()')}<button id="confirmDelete" class="deleteMeeting">Delete meeting</button></div>`)
 $('#confirmDelete').onclick=()=>{
  const i=data.indexOf(record)
  if(i<0||stale||JSON.stringify(readState())!==JSON.stringify({meetings:data,waiting})){
   pop.close()
   $('#warn').textContent='The meeting list changed. Reload before deleting.'
   return
  }
  data.splice(i,1)
  if(!save()){data.splice(i,0,record);return}
  pop.close()
  home()
 }
}
const groups={'All staff':rosterOrder,'Grade leads':[2,3,4],...teams,...Object.fromEntries(grades.map(g=>['Grade '+g,gradeTeams[g]]))}
function invite(){
 show('Invite staff',`<p>Choose a group or select individuals. Switch members in the header after saving. No emails will be sent.</p><select aria-label="Add group" onchange="if(this.value)groups[this.value].forEach(i=>$('#g'+i).checked=true);this.value=''"><option value="">Add a group…</option>${Object.keys(groups).map(g=>`<option>${g}</option>`).join('')}</select> ${b('Clear selection',`document.querySelectorAll('.list input:enabled').forEach(el=>el.checked=false)`)}
 ${field('Find staff','search','','search',`oninput="document.querySelectorAll('.list label').forEach(el=>el.style.display=el.textContent.toLowerCase().includes(this.value.toLowerCase())?'flex':'none')"`)}
 <div class="list">${rosterOrder.map(i=>`<label><input type="checkbox" id="g${i}" ${m.guests.includes(i)?'checked':''} ${!i?'disabled':''}>${portrait(i)}<span>${nm(i)}<br><span class="muted">${staff[i][1]}</span></span></label>`).join('')}</div><div class="stick">${b('Save invite list','guests()','primary')}</div>`)
}
function guests(){m.guests=rosterOrder.filter(i=>$('#g'+i).checked);let valid=i=>m.guests.includes(i)?i:-1;m.roles=m.roles.map(valid);m.items.forEach(y=>{y.lead=valid(y.lead)});if(valid(p)<0)p=0;finish()}
function assign(){show('Meeting roles',`Choose from invited staff. ${b('Edit invite list','invite()','link')}${roles.map((r,i)=>`<label>${r}<br><select id="role${i}">${opts([-1,...m.guests],m.roles[i])}</select></label>`).join('')}${b('Save roles',`m.roles=roles.map((_,i)=>+val('role'+i));finish()`,'primary')}`)}
function finish(){if(save()){pop.close();render()}}


const urlOK=u=>/^https?:\/\/[^\s]+$/i.test(u),fileOK=u=>/^data:(image\/(png|jpeg|webp|gif)|application\/pdf);base64,[a-zA-Z0-9+/=]+$/.test(u)
function resources(y){
 return y.links.filter(urlOK).map(u=>`<p class="wrap">${link(u,u)}</p>`).join('')+y.files.filter(f=>fileOK(f.url)).map(f=>`<p><a download="${e(f.name)}" href="${f.url}">${e(f.name)} ↓</a>${f.url.startsWith('data:image')?`<img class="file" alt="${e(f.name)}" src="${f.url}">`:''}</p>`).join('')
}
function graphic(c){
 const rows=String(c||'').split('\n').map(l=>l.split('|')).filter(a=>a.length===2&&a[1].trim()&&Number.isFinite(+a[1])&&+a[1]>=0)
 let max=Math.max(1,...rows.map(a=>+a[1]))
 return rows.length?`<div class="ai"><small>Evidence comparison</small>${rows.map(([label,n])=>`<div class="spread"><b>${e(label)}</b>${+n}</div><div class="track"><div class="bar" style="width:${100*n/max}%"></div></div>`).join('')}</div>`:''
}
function edit(i){
 idx=i;x=i==null?{minutes:10,author:p,lead:p,owner:-1,links:[],files:[]}:structuredClone(m.items[i])
 show(i==null?'Add agenda item':'Edit agenda item',`
 ${field('Item title','topic',x.title)}<div class="grid">${field('Minutes','mins',x.minutes,'number')}<label>Discussion lead<br><select id="lead">${opts([-1,...m.guests],x.lead)}</select></label></div>${field('Description & intended outcome','desc',x.desc,'area')}
 <div class="ai"><h3>Plan with ChatGPT</h3><p class="muted">Try an editable example or take this item to ChatGPT for a custom draft.</p><div class="row">${b('Implementation Science','starter(0)')}${b('Continuous Improvement','starter(1)')}</div>
 ${field('What would you like help with?','ask',x.ask,'area','placeholder="How could we test this idea in ten minutes? Paste evidence or studio notes here."')}
 ${b('Prepare ChatGPT prompt','promptAI()','primary')}<div id="bridge"></div></div>
 ${field('Web resources · one URL per line','urls',x.links.join('\n'),'area')}
 <label>Upload images or PDFs · up to 1 MB each<input id="upload" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" onchange="attach(this)"></label><div id="files"></div>
 ${i!=null && x.chart?field('Existing bar chart · one label | number per line','chart',x.chart,'area'):''}
 <div class="spread stick">${b('Save agenda item','commit()','primary')}${i!=null?b('Remove item',`if(confirm('Remove this item and its minutes?')){m.items.splice(idx,1);finish()}`):''}</div>`)
 filesView()
}

function append(id,v){$('#'+id).value=[val(id),v].filter(Boolean).join('\n')}

const flags={info:'Info Only',followUp:'Follow-up',tabled:'Tabled',carried:'Carried Forward',complete:'Completed'}
function flagged(y,k){
 if(k==='followUp'&&y.followUp===undefined)return !!(y.action||y.due||y.owner>=0)
 return y[k]===true
}
function labels(y){return [...Object.keys(flags).filter(k=>flagged(y,k)).map(k=>flags[k]),sentLabel(y)].filter(Boolean).join(' · ')}
function assigned(y){return [y.owner>=0?nm(y.owner):'',keys.includes(y.target)?agendas[y.target][0]:'',y.due?'Due '+y.due:''].filter(Boolean).join(' · ')}
function forwardPanel(y,i){
 const teams=keys.filter(k=>k!==m.team)
 const choices=teams.map(k=>{
  const drafts=data.filter(a=>a.team===k&&!a.done&&!a.inProgress&&!a.paused).sort((a,b)=>a.date.localeCompare(b.date))
  const name=e(agendas[k][0])
  const options=drafts.map(a=>{
   const duplicate=y.forwardId&&a.items.some(item=>item.sourceId===y.forwardId)
   return `<option value="${data.indexOf(a)}" ${duplicate?'disabled':''}>${e(a.title)} · ${e(a.date)} · ${e(a.start)}${duplicate?' (already added)':''}</option>`
  }).join('')
  const queued=waiting.some(q=>q.team===k&&q.item.sourceId===y.forwardId)
  return `<div class="destination"><label><input type="checkbox" data-team="${k}" onchange="pickDestination(this)" ${queued?'disabled':''}> ${name}${queued?' · Waiting for next agenda':''}</label>
   <div hidden><label>Agenda for ${name}<select id="dest-${k}"><option value="next">Next agenda they create</option>${options}</select></label></div></div>`
 }).join('')
 return `<details class="sendTeams"><summary>Forward to team agendas</summary>
 <div class="sendBody"><p>Choose one or more teams. Each item will appear on the next agenda that team creates in this browser. You can also choose an existing draft.</p>
 <p class="muted">Copies the topic, time and resources. Receiving teams can open this meeting’s full agenda, minutes and follow-ups in this browser, including later updates. Private planning prompts are excluded.</p>
 ${choices}
 ${field('Message for the receiving teams (optional)','forwardNote','','area')}
 <div class="row"><button class="primary" disabled onclick="forwardItem(${i})">Forward item</button>${b('Cancel',`cancelForward(${i})`)}</div></div></details>
 <p role="status" class="forwardReceipt">${e(sentLabel(y))}</p>`
}

function pickDestination(box){
 const panel=box.closest('.sendTeams'),row=box.closest('.destination')
 row.querySelector('div').hidden=!box.checked

 const count=panel.querySelectorAll('[data-team]:checked').length
 const button=panel.querySelector('button.primary')
 button.disabled=!count
 button.textContent=count?'Forward to '+count+(count===1?' team':' teams'):'Forward item'
}
function cancelForward(i){
 const panel=$('.sendTeams')
 panel.open=false
 panel.querySelectorAll('[data-team]').forEach(el=>{el.checked=false;pickDestination(el)})
 panel.querySelectorAll('select').forEach(el=>el.selectedIndex=Array.from(el.options).findIndex(o=>!o.disabled))
 $('#forwardNote').value=''
}
function sentLabel(y){
 return Array.isArray(y.destinations)&&y.destinations.length?'Forwarded to '+y.destinations.join(' · '):''
}
function forwardItem(i){
 if(!running||stale)return
 const y=m.items[i],id=y.forwardId||crypto.randomUUID()
 const picks=Array.from(document.querySelectorAll('.sendTeams [data-team]:checked'),box=>box.dataset.team)
 if(!picks.length)return
 const plans=[]
 for(const k of picks){
  if(waiting.some(q=>q.team===k&&q.item.sourceId===id))return
  const index=val('dest-'+k)
  if(index==='next'){plans.push({k});continue}
  const dest=data[+index]
  if(!dest||dest.team!==k||dest.done||dest.paused||dest.inProgress||dest.items.some(z=>z.sourceId===id))return alert('Choose a draft that does not already contain this item.')
  plans.push({k,dest})
 }
 const note=val('forwardNote')
 const before={forwardId:y.forwardId,destinations:y.destinations}
 y.forwardId=id
 y.destinations=[...(Array.isArray(y.destinations)?y.destinations:[])]
 const oldLength=waiting.length
 for(const {k,dest} of plans){
  const item={sourceId:id,title:y.title,minutes:y.minutes,author:p,lead:-1,owner:-1,
   desc:['From '+agendas[m.team][0]+' · '+m.date,note,y.desc].filter(Boolean).join('\n\n'),
   links:[...y.links],files:structuredClone(y.files),chart:y.chart,carried:false}
  if(dest)dest.items.push(item)
  else waiting.push({team:k,item})
  y.destinations.push(agendas[k][0]+(dest?' ('+dest.date+')':' (next agenda)'))
 }
 if(!save()){
  Object.assign(y,before)
  waiting.length=oldLength
  for(const {dest} of plans)if(dest)dest.items.pop()
  return
 }
 $('#controls'+i).innerHTML=controls(y,i)
 $('.forwardReceipt').scrollIntoView({block:'nearest'})
}
function recordMinutes(y){
  const follow=flagged(y,'followUp')?[assigned(y),y.action].filter(Boolean).join(' · '):''
  return `<div class="line">${y.notes?'<h3>Minutes & decisions</h3><p class="wrap">'+e(y.notes)+'</p>':''}<b>${e(labels(y))}</b>${follow?'<p class="wrap">'+e(follow)+'</p>':''}</div>`
}
function controls(y,i){
 if(!running)return ''
 return `<div class="line">${field('Item minutes & decisions','minutes'+i,y.notes,'area',`placeholder="Record the discussion and any decision…" oninput="logItem(${i},'notes',this.value)"`)}
 <div class="row">${Object.entries(flags).map(([k,t])=>`<label class="flag"><input type="checkbox" onchange="mark(${i},'${k}',this.checked)" ${flagged(y,k)?'checked':''}>${t}</label>`).join('')}</div>
 ${flagged(y,'followUp')?`<div class="ai"><div class="spread"><b>${y.complete?'Completed follow-up':'Follow-up'}</b>${b(assigned(y)?'Edit assignment':'Assign follow-up',`assignFollow(${i})`,'primary')}</div><p class="wrap">${e(assigned(y)||'Choose a staff member, a team or both.')}</p>${field('Next step and evidence','action'+i,y.action,'text',`oninput="logItem(${i},'action',this.value)"`)}</div>`:''}${forwardPanel(y,i)}</div>`
}
function refreshItem(i){
 const root=$('#controls'+i),panel=root.querySelector('.sendTeams')
 root.innerHTML=controls(m.items[i],i)
 if(panel)root.querySelector('.sendTeams').replaceWith(panel)
 save()
}
function mark(i,k,on){
 const y=m.items[i];y[k]=on
 if(on&&k==='info')Object.assign(y,{followUp:false,tabled:false,carried:false,complete:false})
 if(on&&k!=='info')y.info=false
 if(on&&k==='tabled')y.complete=false
 if(on&&k==='complete')y.tabled=false
 if(on&&k==='followUp')y.complete=false
 refreshItem(i)
}
function assignFollow(i){
 const y=m.items[i]
 show('Assign follow-up',`<h3 class="wrap">${e(y.title)}</h3><div class="grid"><label>Who will follow up?<br><select id="owner">${opts([-1,...rosterOrder],y.owner)}</select></label><label>Team<br><select id="target"><option value="">No team assignment</option>${keys.map(k=>`<option value="${k}" ${y.target===k?'selected':''}>${agendas[k][0]}</option>`).join('')}</select></label></div>
 ${field('Due date','due',y.due,'date')}<p class="muted">Use Add Followup when planning an agenda for this team or the assigned team in this browser.</p>${b('Save assignment',`setFollow(${i})`,'primary')}`)
}
function setFollow(i){Object.assign(m.items[i],{owner:+val('owner'),target:val('target'),due:val('due')});refreshItem(i);pop.close()}
function pending(){
 return data.filter(a=>a!==m).flatMap(a=>a.items.filter(y=>flagged(y,'followUp')&&!y.complete&&(a.team===team||y.target===team)).map(y=>({...y,date:a.date,group:agendas[a.team][0],task:y.action,origin:a})))
}
function followMenu(){
 const rows=sources(), options=rows.map((r,i)=>`<option value="${i}">${e([r.title,r.date,r.group,r.task,r.origin?assigned(r):r.owner].filter(Boolean).join(' · '))}</option>`)
 const group=(name,local)=>{const list=options.filter((_,i)=>!!rows[i].origin===local);return list.length?`<optgroup label="${name}">${list.join('')}</optgroup>`:''}
 return `<select aria-label="Add Followup" ${rows.length?'':'disabled'} onchange="if(this.value!==''){const i=+this.value;this.value='';edit();reuse(i)}"><option value="">${rows.length?'Add Followup':'No follow-ups available'}</option>${group('Open follow-ups',true)}${group('Previous meeting commitments',false)}</select>`
}
function sources(){return [...past().map(r=>({...r,followUp:true})),...pending()]}
function reuse(i){
 let r=sources()[i];if(!r)return
 if(!val('topic'))$('#topic').value='Follow-up · '+r.title
 append('desc',[r.group,r.date,r.notes||r.desc,r.task,r.artifact,r.origin?assigned(r):r.owner].filter(Boolean).join(' — '))
 if(r.links)append('urls',r.links.join('\n'))
 x.carried=false;x.info=false
}

function filesView(){$('#files').innerHTML=x.files.map((f,i)=>`<div>${e(f.name)} ${b('Remove',`x.files.splice(${i},1);filesView()`)}</div>`).join('')}
async function attach(el){
 let target=x;$('.stick button').disabled=true
 try{for(let f of el.files){if(f.size>1000000){alert('Please use a link for files over 1 MB.');continue}
 let url=await new Promise((ok,no)=>{let reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(f)})
 if(fileOK(url))target.files.push({name:f.name,url});else alert('Choose a PNG, JPEG, GIF, WebP or PDF.')}}
 finally{if(x===target&&el.isConnected){el.value='';filesView();$('.stick button').disabled=false}}
}
function commit(){
 let links=val('urls').split('\n').map(s=>s.trim()).filter(Boolean)
 if(!val('topic')||!(+val('mins')>0)||!links.every(urlOK))return alert('Enter a title, positive minutes and a full http or https address for each link.')
 Object.assign(x,{title:val('topic'),minutes:+val('mins'),lead:+val('lead'),desc:val('desc'),ask:val('ask'),links})
 if($('#chart'))x.chart=val('chart')
 let old=m.items;m.items=old.slice();m.items[idx??old.length]=x
 if(save()){pop.close();render()}else m.items=old
}
function starter(i){
 const title=val('topic')||(i?'Testing partner explanations':'Coaching for mathematical reasoning')
 $('#topic').value=title
 append('desc',i?'Study the evidence in pairs. What did we predict? Where did the result surprise us? Choose one change for the next lesson, a measure and a review date.':'Identify one move students need adults to model. Rehearse it in pairs. Agree who will coach the first attempt and what the observer will look for.')
 append('urls',i?'https://continuous-improvement-studio-phase-one.kevin596555.chatgpt.site/#phase2':'https://implementation-science-studio.kevin596555.chatgpt.site/resources/IQ_Wheel_Drivers.pdf')
 append('ask',i?'Design a short Plan–Do–Study–Act discussion for this item.':'Use the Capacity driver to design a rehearsal and feedback routine.')
}
async function copyText(id,el){let area=$('#'+id);area.select();try{await navigator.clipboard.writeText(area.value);el.textContent='Copied'}catch{el.textContent='Select Copy on your device'}}
function promptAI(){
 const q=`Help me plan a Soaring Aviation team meeting. Purpose: ${m.purpose}. Item: ${val('topic')} (${val('mins')} minutes). Current draft: ${val('desc')}. Resource links: ${val('urls')}. My request: ${val('ask')}. Propose facilitation steps with times, a question inviting disagreement and a decision to make. Do not invent evidence or decisions. Return only JSON with string fields title and description.`
 $('#bridge').innerHTML=field('Review before copying · uploads excluded','promptText',q,'area')+b('Copy prompt',`copyText('promptText',this)`)+` ${link('https://chatgpt.com/','Open ChatGPT ↗')}<p>Paste the prompt into ChatGPT. Return here with the response. You can repeat this to revise.</p>`+field('Paste response','reply','','area')+b('Apply to draft','applyAI()')
}
function applyAI(){
 let text=val('reply');if(!text)return
 try{let r=JSON.parse(text.replace(/^```(?:json)?/i,'').replace(/```$/,''));if(!r.description)throw Error();if(r.title)$('#topic').value=r.title;$('#desc').value=r.description}catch{append('desc',text)}
 $('#desc').focus()
}


function summaryText(m){
 return [`${m.title} · ${m.date} · ${m.start} · ${m.duration} minutes · ${m.room}`,m.purpose,roles.map((r,i)=>r+' · '+nm(m.roles[i])).join('\n'),'Invited · '+m.guests.map(nm).join(', '),guestLine(m),...m.items.map((y,i)=>[`${i+1}. ${y.title} · ${y.minutes} min · ${nm(y.lead)}`,y.desc,...y.links,y.chart,...y.files.map(f=>'Attachment · '+f.name),y.notes&&'Minutes · '+y.notes,labels(y),flagged(y,'followUp')&&assigned(y),flagged(y,'followUp')&&y.action&&'Next · '+y.action].filter(Boolean).join('\n')),m.notes&&'Additional notes and decisions · '+m.notes,m.parking&&'Parking lot · '+m.parking,m.reflection&&'Reflection · '+m.reflection].filter(Boolean).join('\n\n')
}
let sharedRecord
function share(record=m){
 sharedRecord=record
 show('Share agenda & minutes',`<p>Copy the text or print a snapshot. To pass editing to a colleague with dashboard access, send the editable file and use Import meeting. Each import creates a separate copy.</p><div class="row">${b('Copy text',`copyText('out',this)`,'primary')}${b('Print / PDF','printView()')}${b('Export editable file','downloadM()')}</div><p class="muted">Only the editable file includes uploaded documents. Private AI requests are omitted.</p><textarea id="out" aria-label="Meeting text" style="height:40vh" readonly>${e(summaryText(record))}</textarea>`)
}
function printView(){pop.close();printMeeting(sharedRecord)}
function downloadM(m=sharedRecord){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(m,(k,v)=>k==='ask'?undefined:v)],{type:'application/json'}));a.download='Soaring-meeting-'+m.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function loadFile(el){
 try{
 let y=JSON.parse(await el.files[0].text()),valid=i=>Number.isInteger(i)&&rosterOrder.includes(i)
 if(!keys.includes(y.team)||!y.guests.includes(0)||!y.guests.every(valid)||y.roles.length!==3||!y.roles.every(i=>i===-1||valid(i))||!y.items.every(z=>Number.isFinite(z.minutes)&&z.links.every(urlOK)&&z.files.every(f=>fileOK(f.url))&&[z.author,z.writer,z.owner,z.lead].every(i=>i==null||i===-1||valid(i))))throw Error()
 y.title=String(y.title)+' (copy)';data.unshift(y);if(save()){if(y.done){team=y.team;home();toggleRecord(0)}else openM(0)}else data.shift()
 }catch{alert('Choose an editable meeting JSON file exported from this dashboard.')}
}
function printHistory(i){
 const r=past()[i]
 printSchoolPage(`<h1>${r.group} · ${r.date}</h1><h2>${r.title}</h2><p>${team==='tier3'?'2:15–3:00':'3:15–4:00'} p.m. · ${r.room} · ${r.people}</p><p>${r.who.split('|').map((n,j)=>roles[j]+' · '+n).join(' / ')}</p><p>${r.goal}</p><h2>Agenda</h2>5 min · Inclusive opener<br>5 min · Roles, purpose & norms<br>10 min · Review commitments<br>20 min · ${r.title}<br>5 min · Commitments & reflection<h2>Minutes & decision</h2>${r.notes}<h2>Follow-up</h2><b>${r.owner} · by ${r.due}</b><br>${r.task}<br>Evidence · ${r.artifact}`)
}
function sourceButton(y,i){
 if(!y.sourceId)return ''
 return `<div class="sourceLink">${b('View original meeting',`viewSource(${i})`,'primary')}</div>`
}
function viewSource(i,origin=m){
 let id=origin.items[i].sourceId,html=''
 const visited=new Set([origin])
 while(id){
  const a=data.find(a=>!visited.has(a)&&a.items.some(item=>item.forwardId===id))
  if(!a){html+='<p>The original is no longer available in this browser.</p>';break}
  visited.add(a)
  const match=a.items.find(item=>item.forwardId===id)
  html+=`<section class="sourceMeeting"><h2 class="wrap">${e(a.title)}</h2>${meetingBody(a,match)}</section>`
  id=match.sourceId
 }
 show('Original meeting',`<p class="muted">Read only · Latest saved discussion in this browser</p>${html}`)
}
function printMeeting(a){
 printSchoolPage(`<h1>${e(a.title)}</h1>${meetingBody(a)}`)
}
function meetingBody(a,match){
 return `<b>${agendas[a.team][0]} · ${a.done?'Agenda & minutes':a.paused?'Paused meeting':a.inProgress?'Meeting in progress':'Draft agenda'}</b>
 <p>${e(a.date)} · ${e(a.start)} · ${e(a.duration)} minutes · ${e(a.room)}</p><p class="wrap">${e(a.purpose)}</p>
 <p>${roles.map((r,i)=>r+' · '+nm(a.roles[i])).join(' / ')}</p><p>Invited · ${a.guests.map(nm).join(', ')}</p>${guestLine(a)?'<p>'+e(guestLine(a))+'</p>':''}
 ${a.items.map((y,i)=>`<article${y===match?' class="sourceMatch"':''}>${y===match?'<small>Forwarded item</small>':''}<h3>${i+1}. ${e(y.title)} · ${y.minutes} min · ${nm(y.lead)}</h3><div class="wrap">${e(y.desc)}</div>${resources(y)}${graphic(y.chart)}<b>${e(labels(y))}</b><p class="wrap">Minutes · ${e(y.notes||'________________________')}</p>${flagged(y,'followUp')?'<div class="wrap">'+e([y.action,assigned(y)].filter(Boolean).join(' · '))+'</div>':''}</article>`).join('')}
 ${[['Additional notes and decisions',a.notes],['Parking lot',a.parking],['Reflection',a.reflection]].filter(pair=>pair[1]).map(([l,t])=>'<h3>'+l+'</h3><div class="wrap">'+e(t)+'</div>').join('')}`
}
const fmtDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const isoDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function records(){
 const current=isoDay(new Date())
 const historic=keys.flatMap(k=>past(k).map(r=>({team:k,title:r.title,date:isoDay(new Date(r.date)),summary:r.notes,actions:[{task:r.task,owner:r.owner,due:r.due+(/Jan|Feb/.test(r.due)?', 2027':', 2026'),status:'Unverified'}]})))
 const local=data.filter(a=>a.done&&/^\d{4}-\d\d-\d\d$/.test(a.date)&&a.date<=current).map(a=>({
 team:a.team,title:a.title,date:a.date,
 summary:[guestLine(a),...a.items.map(y=>[y.title,y.notes||labels(y)].filter(Boolean).join(' — ')),a.notes,a.parking&&'Parking lot · '+a.parking,a.reflection&&'Reflection · '+a.reflection].filter(Boolean).join('\n'),
 actions:a.items.filter(y=>flagged(y,'followUp')).map(y=>({task:y.action||y.title,owner:y.owner>=0?nm(y.owner):'',target:keys.includes(y.target)?y.target:null,due:y.due?fmtDay(y.due):'',status:y.complete?'Completed':'Open'}))
 }))
 return historic.concat(local).sort((a,b)=>b.date.localeCompare(a.date))
}
function openReport(){
 main.innerHTML=`<div class="spread">${b('← Dashboard','home()','link')}${b('Print report',"reportPrint('all')",'primary')}</div><div class="tag">Soaring Aviation · Staff workspace</div><h1>Meeting report</h1>
 <p class="muted">Includes school history and meetings marked finished in this browser through today. Drafts and future dates are excluded.</p>
 <section class="grid"><label>Team<br><select id="rt" onchange="buildReport()"><option value="">All teams</option>${keys.map(k=>'<option value="'+k+'">'+agendas[k][0]+'</option>').join('')}</select></label>
 ${field('From','rf','','date','onchange="buildReport()"')}${field('Through','ru',isoDay(new Date()),'date','onchange="buildReport()"')}
 <label>Follow-up status<br><select id="rs" onchange="buildReport()"><option value="">All statuses</option><option>Open</option><option>Unverified</option><option>Completed</option></select></label></section><div id="reportBody"></div>`
 buildReport();scrollTo(0,0)
}
let reportParts={}
function buildReport(){
 const k=val('rt'),from=val('rf'),until=val('ru'),status=val('rs')
 const list=records().filter(a=>(!from||a.date>=from)&&(!until||a.date<=until))
 const meetings=list.filter(a=>!k||a.team===k)
 const tasks=list.flatMap(a=>a.actions.filter(y=>(!k||k===a.team||k===y.target)&&(!status||status===y.status)).map(y=>({...y,date:a.date,team:a.team})))
 const table=(cols,rows)=>'<div style="overflow-x:auto"><table class="stats"><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'
 const counts=table(['Team','Meetings','Average gap','Meeting dates'],(k?[k]:keys).map(id=>{
 const dates=meetings.filter(a=>a.team===id).map(a=>a.date)
 const gap=dates.length<2?'—':+( (Date.parse(dates[0])-Date.parse(dates.at(-1)))/86400000/(dates.length-1)).toFixed(1)+' days'
 return `<tr><td><b>${agendas[id][0]}</b></td><td>${dates.length}</td><td>${gap}</td><td>${dates.map(fmtDay).join(' · ')||'—'}</td></tr>`
 }))
 const tasksBody=tasks.length?table(['Source meeting','Follow-up','Assigned to','Due','Status'],tasks.map(t=>`<tr><td>${agendas[t.team][0]}<br>${fmtDay(t.date)}</td><td class="wrap">${e(t.task)}</td><td>${e([t.owner,t.target&&agendas[t.target][0]].filter(Boolean).join(' · ')||'Unassigned')}</td><td>${e(t.due||'—')}</td><td>${t.status}</td></tr>`)):'<p>No matching follow-ups.</p>'
 const summaries=meetings.map(a=>`<article><div class="tag">${agendas[a.team][0]} · ${fmtDay(a.date)}</div><h3>${e(a.title)}</h3><div class="wrap">${e(a.summary||'No minutes recorded.')}</div>${a.actions.map(y=>'<p class="wrap"><b>Follow-up · </b>'+e([y.task,y.owner,y.target&&agendas[y.target][0],y.due,y.status].filter(Boolean).join(' · '))+'</p>').join('')}</article>`)
 reportParts={title:`<h1>Meeting report</h1><p>${k?agendas[k][0]:'All teams'} · ${from?fmtDay(from):'Start of records'} through ${fmtDay(until||isoDay(new Date()))}</p>`,frequency:'<h2>Meeting frequency · '+meetings.length+' meetings</h2>'+counts,
 tasks:'<h2>Follow-ups · '+tasks.length+'</h2><p class="muted">'+(status||'All statuses')+' · Includes assignments received from other teams. Unverified means the historical record has no completion status.</p>'+tasksBody,
 summaries:'<h2>Meeting summaries</h2>'+(summaries.join('')||'<p>No matching meetings.</p>'),individual:summaries}
 $('#reportBody').innerHTML=`<section>${reportParts.frequency}</section><section>${b('Print follow-ups',"reportPrint('tasks')")}${reportParts.tasks}</section><section>${b('Print summaries',"reportPrint('summaries')",'primary')}<h2 class="line">Meeting summaries</h2>${summaries.map((s,i)=>s.replace('<article>','<article>'+b('Print summary',`reportPrint(${i})`,'link'))).join('')||'No matching meetings.'}</section>`
}
function reportPrint(part){
 const r=reportParts
 printSchoolPage(typeof part==='number'?r.individual[part]:r.title+(part==='all'?r.frequency+r.tasks+r.summaries:r[part]))
}

let running=false
home()
let postKind,activePost,postList
function managePosts(kind,savedId){
 postKind=kind
 postList=dispatchPosts(kind)
 show('Principal’s Messages',`<div class="spread line">${b('＋ New message','editPost()','primary')}<a href="./#dispatch/${kind}">View in Staff Dispatch →</a></div>
 <p class="muted" style="margin-top:12px">${savedId?'Saved in this browser. ':''}Choose a post to revise or start a new one.</p>
 ${postList.map((r,i)=>`<div class="spread line"><div class="grow wrap"><div class="tag">${postDate(r.date)}</div><b>${e(r.title)}</b>${r.id===savedId?' · Saved':''}</div>${b('Edit',`editPost(${i})`)}</div>`).join('')}`)
}
function editPost(i){
 activePost=postList[i]||{date:isoDay(new Date()),entries:[['','']]}
 const r=activePost
 show((r.id?'Edit ':'New ')+('principal’s message'),`
 <div class="grid">${field('Message date','postDay',r.date,'date')}${pinField(r)}</div>
 ${field('Subject','postTitle',r.title)+field('Message from Dr. Elena Reyes','postBody',r.body,'area','style="height:230px"')+'<p class="muted">“Warmly, Elena” is added automatically.</p>'}
 <p class="muted line">Use fictional information only. Changes appear in Staff Dispatch on this browser only.</p>
 <div class="spread stick">${b('Cancel','managePosts(postKind)')}${b('Save message','savePost()','primary')}</div>`)

}
function savePost(){
 const date=val('postDay')
 if(!date)return alert('Choose a date.')
 const row={id:activePost.id||crypto.randomUUID(),date}
 row.pinUntil=val('pinUntil');row.postedAt=activePost.postedAt||Date.now();row.updatedAt=Date.now()
 row.title=val('postTitle');row.body=val('postBody')
 if(!row.title||!row.body)return alert('Enter a subject and message.')
 try{localStorage.setItem('saPosts-'+postKind,JSON.stringify([row,...postChanges(postKind).filter(r=>r.id!==row.id)]))}
 catch{return alert('This browser could not save your edits. Copy your text before closing.')}
 managePosts(postKind,row.id)
}

let deskState,issues,issue
function storeDesk(state){
 try{localStorage.setItem('saBulletins1',JSON.stringify(state));return true}
 catch{alert('This browser could not save the bulletin. Copy your text before closing.');return false}
}
function noticeForm(y={}){
 return `<label>Category<br><select class="category" onchange="noticeFields(this.closest('article'))">${bulletinTypes.map((c,i)=>`<option value="${i}" ${i===y.category?'selected':''}>${c}</option>`).join('')}</select></label>
 ${y.heading?`<label>Heading<input class="heading" value="${e(y.heading)}"></label>`:''}
 <div class="grid"><label><span class="dayLabel">Date</span><input class="day" type="date" value="${e(y.day)}"></label><label>Time<input class="time" type="time" value="${e(y.time)}"></label><label>Location<input class="place" value="${e(y.place)}"></label></div>
 <label>Description<textarea class="description">${e(y.body)}</textarea></label>`
}
function noticeFields(el){
 const c=+el.querySelector('.category').value
 el.querySelector('.dayLabel').textContent=c===2?'Due date':c===5?'Reminder date (optional)':'Event date'
 for(const k of ['day','time','place'])el.querySelector('.'+k).closest('label').style.display=(c===1||k==='day'&&[2,5].includes(c))?'block':'none'
}
function readNotice(el){
 const v=k=>el.querySelector('.'+k)?.value.trim()||''
 const category=+v('category'),event=category===1
 return {category,heading:v('heading'),body:v('description'),day:[1,2,5].includes(category)?v('day'):'',time:event?v('time'):'',place:event?v('place'):'',source:el.dataset.source||''}
}
function noticeValid(y){
 if(!y.body){alert('Please enter a description for each item.');return false}
 if(y.category===1&&!y.heading&&(!y.day||!y.time)){alert('Enter the event date and time.');return false}
 return true
}
function submitScreen(){
 pop.close()
 $('#who').innerHTML='<small>Staff submission · Demo</small>'
 main.innerHTML=`<a href="./#dispatch/daily">← Staff Bulletin</a><h1 class="line">Submit a bulletin item</h1><p>Jo will review your item before it appears. Use fictional details. This demo saves submissions only in this browser.</p><section><div class="grid"><label>Submitted by<br><select id="sender">${opts(rosterOrder,2)}</select></label>${field('Requested publication date','wanted',isoDay(new Date()),'date')}</div><article id="proposal">${noticeForm()}</article>${b('Submit for approval','sendNotice()','primary')}</section>`
 noticeFields($('#proposal'));scrollTo(0,0)
}
function sendNotice(){
 const wanted=val('wanted'),item=readNotice($('#proposal'))
 if(!wanted)return alert('Choose a publication date.')
 if(!noticeValid(item))return
 const state=bulletinData()
 state.requests.push({wanted,item,by:+val('sender'),id:crypto.randomUUID()})
 if(storeDesk(state))main.innerHTML=`<section><h2>Submitted for review</h2><p>Requested for ${postDate(wanted)}. It will appear only after approval and publication.</p><div class="row"><a href="./#dispatch/daily">Back to Staff Bulletin</a>${b('Submit another','submitScreen()')}${b('Review as Jo','home();bulletinDesk()')}</div></section>`
}
function matchesDate(r,d){return r.date<=d&&d<=r.end}
function deskRows(state){return [...state.drafts,...issuedBulletins(state).filter(r=>!state.drafts.some(d=>d.id===r.id))].sort((a,b)=>b.date.localeCompare(a.date))}
function remaining(state,rows){
 const used=new Set(rows.flatMap(r=>r.entries.map(y=>y.source)))
 return state.requests.filter(q=>!used.has(q.id))
}
function bulletinDesk(msg=''){
 deskState=bulletinData();issues=deskRows(deskState)
 const queue=remaining(deskState,issues)
 show('Staff Bulletin',`<p class="muted">Prepared by Jo Alvarez · Browser-only demo</p><div class="row">${b('＋ New bulletin','editIssue()','primary')}${b('Submit an item','submitScreen()')}<a href="./#dispatch/daily">Staff view →</a></div>
 ${msg?`<p class="ai" role="status">${e(msg)}</p>`:''}
 <h3 class="line">Awaiting approval · ${queue.length}</h3>
 ${queue.map(q=>{const i=issues.findIndex(r=>matchesDate(r,q.wanted))
 return `<div class="note"><b>${postDate(q.wanted)} · ${nm(q.by)}</b><br>${bulletinTypes[q.item.category]}${noticeHTML(q.item)}${b(i<0?'Create bulletin for this date':'Review in bulletin',i<0?`editIssue(-1,'${q.wanted}')`:`editIssue(${i})`)}</div>`}).join('')}
 <h3 class="line">Bulletins</h3>${issues.map((r,i)=>`<div class="spread line"><div class="grow"><div class="tag">${deskState.drafts.includes(r)?'Draft':'Published'} · ${r.entries.length} items</div><b>${bulletinLabel(r)}</b></div>${b('Edit',`editIssue(${i})`)}${b('Print',`bulletinPrint(issues[${i}])`)}</div>`).join('')}`)
}


function editIssue(i=-1,date=isoDay(new Date())){
 issue=structuredClone(issues[i]||{id:crypto.randomUUID(),date,end:date,entries:[]})
 show(i<0?'New Staff Bulletin':'Edit Staff Bulletin',`<p>Jo Alvarez · Front office</p><div class="grid"><label>Frequency<br><select id="frequency" onchange="issueDates(true)"><option>Daily</option><option ${issue.weekly?'selected':''}>Weekly</option></select></label>${field('Publication date','issueStart',issue.date,'date','onchange="issueDates(true)"')}${field('Through','issueEnd',issue.end,'date','onchange="issueDates()"')}</div>
 ${pinField(issue)}<div id="approval"></div><div id="issueEntries"></div>${b('＋ Add bulletin item','insertNotice()')}
 <p class="muted">Approval adds an item to this draft. Publish to show the bulletin in Staff Dispatch on this browser.</p>
 <div class="row stick">${b('Back','bulletinDesk()')}${b('Save draft','saveIssue(false)')}${b('Print preview','printIssueDraft()')}${b('Publish','saveIssue(true)','primary')}</div>`)
 issue.entries.forEach(y=>insertNotice(y))
 issueDates()
}
function insertNotice(y={}){
 const el=document.createElement('article');el.dataset.source=y.source||''
 el.innerHTML=(y.source?'<small>Approved submission</small>':'')+noticeForm(y)+b('Remove item',"this.closest('article').remove();issueDates()",'link')
 $('#issueEntries').appendChild(el);noticeFields(el)
 if(!y.body)el.querySelector('.category').focus()
}
function currentEntries(){return Array.from($('#issueEntries').children,readNotice)}
function issueDates(reset=false){
 issue.weekly=val('frequency')==='Weekly';issue.date=val('issueStart')
 $('#issueEnd').parentElement.style.display=issue.weekly?'block':'none'
 if(reset&&issue.weekly&&issue.date){
 const d=new Date(issue.date+'T12:00:00');d.setDate(d.getDate()+6);$('#issueEnd').value=isoDay(d)
 }
 issue.end=issue.weekly?val('issueEnd'):issue.date
 const open=remaining(deskState,[...issues.filter(r=>r.id!==issue.id),{entries:currentEntries()}]).filter(q=>matchesDate(issue,q.wanted))
 $('#approval').innerHTML=open.map(q=>`<div class="note"><small>Pending · Requested ${postDate(q.wanted)}</small><b>${nm(q.by)} · ${bulletinTypes[q.item.category]}</b>${noticeHTML(q.item)}${b('Approve',`approveNotice(${deskState.requests.indexOf(q)})`,'primary')}</div>`).join('')
}
function approveNotice(i){
 const q=deskState.requests[i]
 insertNotice({...q.item,source:q.id});issueDates()
}
function validateIssue(publish){
 issueDates();issue.entries=currentEntries()
 if(!issue.date||!issue.end||issue.end<issue.date){alert('Choose a valid date or date range.');return false}
 if(issue.weekly&&(Date.parse(issue.end)-Date.parse(issue.date)>6*86400000)){alert('A weekly bulletin can cover up to seven days.');return false}
 if(issues.some(r=>r.id!==issue.id&&r.date===issue.date&&r.weekly===issue.weekly)){alert('This issue already exists. Edit it or choose another date.');return false}
 if(issue.entries.some(y=>y.source&&deskState.requests.some(q=>q.id===y.source&&!matchesDate(issue,q.wanted)))){alert('An approved item falls outside this issue. Restore the date or remove the item to return it to the queue.');return false}
 if(publish&&!issue.entries.length){alert('Add at least one item.');return false}
 return !publish||issue.entries.every(noticeValid)
}
function printIssueDraft(){if(validateIssue(true))bulletinPrint(issue)}
function saveIssue(publish){
 if(!validateIssue(publish))return
 const state=bulletinData()
 if(JSON.stringify(state.drafts)!==JSON.stringify(deskState.drafts)||JSON.stringify(state.published)!==JSON.stringify(deskState.published))return alert('Bulletins changed in another tab. Reopen the bulletin before saving.')
 state.drafts=state.drafts.filter(r=>r.id!==issue.id)
 issue.pinUntil=val('pinUntil')
 if(publish){issue.postedAt=issue.postedAt||Date.now();issue.updatedAt=Date.now()}
 if(publish)state.published=[issue,...state.published.filter(r=>r.id!==issue.id)]
 else state.drafts.unshift(issue)
 if(storeDesk(state))bulletinDesk(publish?'Published in Staff Dispatch on this browser.':'Draft saved. Staff Dispatch is unchanged.')
}
if(new URLSearchParams(location.search).get('submit')==='bulletin')submitScreen()
function pinField(r){return field('Pin in Latest Updates through (optional)','pinUntil',r.pinUntil,'date')+'<small style="font:14px Arial;letter-spacing:0;text-transform:none">Clear the date to unpin. Pins expire at the end of the selected day.</small>'}

function visitors(a){return String(a.visitorNames||'').split('\n').map(n=>n.trim()).filter(Boolean)}
function guestLine(a){return visitors(a).length?'Guests · '+visitors(a).join(', '):''}
function guestField(){
 return field('Guests · one name per line','visitorNames',m.visitorNames,'area','placeholder="Non-staff guests" oninput="m.visitorNames=this.value;save()"')
}
function jumpLive(i){
 m.currentItem=i
 if(save())liveView()
}
function pauseLive(){
 m.paused=true
 m.inProgress=false
 if(save())home()
 else {m.paused=false;m.inProgress=true}
}
function endLive(){
 m.done=true;m.inProgress=false
 if(save()){home()}else{m.done=false;m.inProgress=true}
}
function addLive(){
 show('Add agenda item',`${field('Item title','newTopic')}<div class="grid">${field('Minutes','newTime',5,'number','min="1"')}<label>Discussion lead<br><select id="newLead">${opts([-1,...m.guests],m.roles[0])}</select></label></div>
 ${field('Description & intended outcome','newDesc','','area')}
 <div class="row">${m.items.length?b('Insert after current item','insertLive(m.currentItem+1)'):''}${b('Add to end','insertLive(m.items.length)','primary')}</div>`)
 $('#newTopic').focus()
}
function insertLive(at){
 const minutes=+val('newTime')
 if(!val('newTopic')||!Number.isFinite(minutes)||minutes<=0)return alert('Enter an item title and a positive number of minutes.')
 const old=m.currentItem
 m.items.splice(at,0,{title:val('newTopic'),minutes,lead:+val('newLead'),desc:val('newDesc'),author:p,owner:-1,links:[],files:[]})
 m.currentItem=at
 if(!save()){m.items.splice(at,1);m.currentItem=old;return}
 pop.close();liveView();$('#minutes'+at).focus()
}
function liveView(){
 const n=m.items.length,i=Number.isInteger(m.currentItem)?Math.min(Math.max(0,m.currentItem),Math.max(0,n-1)):0,y=m.items[i]
 m.currentItem=i;m.inProgress=true;m.paused=false
 main.innerHTML=`<div class="spread"><div><span class="muted" id="liveSave">Unsaved</span></div><div class="row">${b('Share & export','share()')}${b('Pause Meeting','pauseLive()','gold')}${b('Finalize Meeting','endLive()','primary')}</div></div>
 <section class="liveHead"><div class="spread"><div><div class="tag">Run meeting · ${e(m.date)} · ${e(m.start)} · ${e(m.room)}</div><h2 class="wrap">${e(m.title)}</h2></div>${b('Staff list · '+m.guests.length,'invite()')}</div>
 ${m.purpose?'<p class="wrap">'+e(m.purpose)+'</p>':''}
 <div class="liveRoles">${roles.map((r,j)=>`<label>${r}<select onchange="m.roles[${j}]=+this.value;save()">${opts([-1,...m.guests],m.roles[j])}</select></label>`).join('')}</div>${guestField()}</section>
 <div class="liveLayout"><section class="liveNav"><h2>Agenda</h2><div id="budget" class="tag"></div>
 ${m.items.map((item,k)=>`<button onclick="jumpLive(${k})" ${k===i?'aria-current="step"':''}>${k+1}. ${e(item.title)}<small>${item.minutes} min · ${e(nm(item.lead))}</small></button>`).join('')}
 ${b('＋ Add agenda item','addLive()','gold')}</section>
 <div><section class="liveNotes">${y?`<div class="spread"><span class="tag">Item ${i+1} of ${n} · ${y.minutes} min</span><label>Discussion lead <select onchange="m.items[${i}].lead=+this.value;save();liveView()">${opts([-1,...m.guests],y.lead)}</select></label></div>
 <h2 class="wrap">${e(y.title)}</h2><p class="wrap">${e(y.desc)}</p>${resources(y)}${graphic(y.chart)}
 ${sourceButton(y,i)}<div id="controls${i}">${controls(y,i)}</div><small id="by${i}">${y.writer!=null?'Last notes by '+nm(y.writer):'Added by '+nm(y.author)}</small>
 <div class="spread line">${i?b('← Previous item',`jumpLive(${i-1})`):'<span></span>'}${i<n-1?b('Next item →',`jumpLive(${i+1})`,'primary'):b('Wrap up ↓',"document.getElementById('notes').focus()",'primary')}</div>`:'Choose Add agenda item to start the discussion.'}</section>
 <section class="wrapEntry"><h2>Meeting wrap-up</h2>${inp('notes','Additional notes and decisions','area')}${inp('parking','Parking lot','area')}${inp('reflection','Reflective learning')}</section></div></div>`
 budget();save();scrollTo(0,0)
}
