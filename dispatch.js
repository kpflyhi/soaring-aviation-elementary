function showDispatch(topic){
const groups=[
['Topics',['latest','Latest Updates'],['messages','Principal’s Messages'],['daily','Staff Bulletin'],['staff','Staff Meeting Running Agenda']],
['MTSS teams',['tier1','Tier I · Schoolwide'],['pbis','PBIS'],['culture','Culture'],['tier2','Tier II · Small Groups'],['tier3','Tier III · Individual']],
['School resources',['data','School Data'],['handbook','Staff Handbook'],['forms','Forms']]]
const titles=new Map(groups.flatMap(g=>g.slice(1)))
if(!titles.has(topic))topic='latest'
const link=(id,label)=>'<a href="#dispatch/'+id+'">'+(label||titles.get(id))+'</a>'

const agendas={
staff:['Staff meeting','Connect classroom evidence to a shared instructional decision.','Library','Elena Reyes|Gabriel Ramírez|Jo Alvarez','All staff and grade leads','Dec 16|Jan 6|Jan 27','Explaining a solution','Three students solved the glider problem correctly but left the last line blank. Sam wondered whether writing was getting in the way.','Collect one written and one spoken explanation from each grade band.','Grade leads','Six anonymous samples','A second way to answer','In four of six samples students explained more aloud. Alex wanted a common frame. Jordan worried it would hide different strategies. We agreed to try a choice of formats.','Bring two examples per band and mark the reasoning a partner could repeat.','Andre Brooks','Annotated work samples','Which evidence counts as reasoning?','Compare a sketch with a written response. Decide whether every student needs the same sentence frame.','How will lunch tutoring continue if Room 4 closes at noon?','Whose thinking was easier to hear this time?'],
tier1:['Tier I leadership','Review evidence across teams and align universal instruction, behavior and belonging supports.','Library','Gabriel Ramírez|Mai Chen|Nina Patel','Grade leads, classified staff, family and student representatives','Nov 10|Dec 9|Jan 13','A schoolwide math concern','Only 20 of 450 students with paired scores met the math standard. Members agreed to examine core instruction before expanding referrals.','Ask each grade band to bring one common task.','Andre Brooks','Task collection','What do our tasks ask students to do?','All three bands asked for answers. Only one explicitly asked partners to explain a strategy. PBIS reported uneven turn-taking.','Test a partner explanation in all three bands and invite the Culture team to gather student feedback.','Nina Patel','Grade-band comparison','What did partners hear?','Compare the staff samples, playground observations and student accounts. Choose one routine to continue and a measure of participation.','How will we include families who cannot attend evening events?','Where did our assumptions about effort change?'],
pbis:['PBIS','Teach SOAR expectations and check whether adults reinforce them consistently across settings.','Room 6','Gabriel Ramírez|Leon Carter|Rosa Vega','Yard supervisors, classroom teachers and student leaders','Nov 4|Dec 2|Jan 6','Joining a game','In three recess observations students waited by the fence. Adults usually reminded them to be kind without showing how to enter a game.','Model an invitation and an accepting reply at recess.','Rosa Vega','Two-line practice script','Watching the first invitation','Students used the invitation in four square. At the basketball court, captains still picked every team.','Rotate captains and tally invitations at both courts.','Gabriel Ramírez','Recess tally','Who gets the first turn?','Compare invitations across courts and plan a classroom version for math partners. Decide what yard staff should record.','Do indoor recess routines give new students a way in?','What did students do without an adult prompt?'],
culture:['Culture','Listen for belonging, well-being and participation across staff, students and families.','Staff room','Rosa Vega|Imani Ellis|Jo Alvarez','Family partners, student delegates and classified staff','Nov 5|Dec 3|Jan 7','Who feels welcome?','Students named the library as a comfortable place at lunch. Several described the yard as already divided into groups.','Invite students to map where they feel welcome.','Imani Ellis','Anonymous campus maps','Quiet places at lunch','Room 4 appeared on maps because older students ate with younger partners. Two staff members raised cleanup concerns.','Interview lunch partners and custodial staff before changing the routine.','Jo Alvarez','Listening notes','What would we lose by moving lunch?','Review the interviews and agree on a cleanup trial. Plan how to hear from families absent from Family Flight Lab.','Could a morning lab reach different households?','Who would have given a different account?'],
tier2:['Tier II support','Check access, delivery and response to short-term small-group support alongside core instruction.','Intervention room','Daniel Park|Andre Brooks|Rosa Vega','Interventionists, teachers and counseling staff','Nov 18|Dec 16|Jan 20','Access before placement','Six learners could describe a model with a partner but struggled independently after classroom practice. The group chose a brief guided rehearsal.','Schedule three short sessions each week and record attendance.','Daniel Park','Session log','Was the support delivered?','Two sessions overlapped with music. The team moved rehearsal and kept the same reasoning task so the next comparison would be fair.','Check sessions delivered and collect an independent response each Friday.','Andre Brooks','Attendance and response chart','Continue, adjust or fade?','Compare responses with opportunities to practice. Agree on a plan for each pattern and share common barriers with Tier I.','Which supports can move into core instruction?','Where did scheduling affect our judgment?'],
tier3:['Tier III support','Design individualized support with a learner and family. Review the interaction between the setting and the learner.','Conference room','Lucía Moreno|Daniel Park|Rosa Vega','Learner, family partner, teacher and specialists · shared summary only','Oct 28|Nov 24|Jan 27','A learner’s account','A learner described losing the steps when directions were read aloud once. The family described successful use of a visual sequence at home.','Co-design a three-step card and agree on a discreet way to request help.','Lucía Moreno','Private support plan','Where does the card work?','The learner used the card during math but left it behind during transitions. The team agreed to test copies at both workstations.','Check independent starts in both settings and ask the learner about the change.','Daniel Park','Private observation log','What can the learner manage independently?','Hear the learner first. Compare starts across settings and decide with the family whether to reduce adult prompting.','How will substitutes know which supports to offer?','Which change to the setting made the most difference?']}
const follow={
tier1:['Feb 10','The three grade bands agreed to let partners restate a solution before writing. The student representative asked who gets to speak first.','Compare participation by partner role and bring a student account.','Mai Chen','Partner participation tally','Who explains first?','Review participation by role. Decide whether to rotate the first speaker across grades.'],
pbis:['Feb 3','Captains invited more students at four square. The team chose to track invitations and waiting at both courts before recommending a wider change.','Observe both courts on January 21 and return tallies the next day.','Gabriel Ramírez','Two-court comparison','Does an invitation lead to participation?','Compare who joined with who was invited. Choose a SOAR routine to reteach.'],
culture:['Feb 4','Lunch partners valued a quiet room. Leon asked for swept floors and a named adult. We agreed to try a student cleanup crew through January 22.','Collect cleanup feedback and family requests for alternate event times.','Jo Alvarez','Custodial feedback and comment cards','What changed after January 25?','Read the principal’s message alongside the trial notes. Decide what to recommend for lunch partners.'],
tier2:['Feb 17','Four learners explained independently on consecutive checks. Two still relied on an adult. The group agreed to fade support for four and adapt rehearsal for two.','Collect independent responses for both groups while checking continued access.','Daniel Park','De-identified progress summary','Did progress hold?','Review transfer to classwork and decide whether to continue, change or end the remaining rehearsals.']}
if(arguments[1]==='dashboard')return {agendas,follow}
function agenda(key){
const [name,goal,room,roles,people,dates,...items]=agendas[key]
const days=dates.split('|'), sessions=[items.slice(0,5),items.slice(5,10),items.slice(10,12)]
if(follow[key]){let [date,notes,task,owner,artifact,title,q]=follow[key];days.push(date);sessions[2].splice(1,1,notes,task,owner,artifact);sessions.push([title,q])}
const [lead,clock,scribe]=roles.split('|')
const full=i=>days[i]+(days[i].match(/Jan|Feb/)?', 2027':', 2026')
const body=sessions.map(([title,notes,task,owner,artifact],i)=>{
const previous=sessions[i-1],pending=!task
const rows=[['5 min','Inclusive opener',clock,'When did you see someone ask for help this week?'],['5 min','Roles, purpose & norms',lead,'Confirm roles. Which SOAR value should guide today’s decision?'],['10 min','Review commitments',previous?.[3]||scribe,previous?previous[4]+' · '+previous[2]:'Gather observations and separate facts from interpretations.'],['20 min',title,lead,pending?notes:'Compare evidence, hear another perspective and agree on a next step.'],['5 min','Commitments & reflection',scribe,'Read back the owner, due date and evidence.']]
return `<details class="session feed-entry" ${pending?'open':''}><summary>${full(i)} · ${title}<small>${pending?'Next agenda':'Agenda & minutes'}</small></summary><div class="feed-content">
<button class="btn" onclick="printSession(this)">Print agenda</button>
<p><b>${key==='tier3'?'2:15–3:00':'3:15–4:00'} p.m.</b> · ${room}<br><b>${pending?'Invited':'Present'}</b> · ${people}<br>Facilitator · ${lead} &nbsp; / &nbsp; Timekeeper · ${clock} &nbsp; / &nbsp; Recorder · ${scribe}</p>
${rows.map(([t,item,who,what])=>`<div class="arow"><b>${t}</b><div><strong>${item}</strong> · ${who}<br>${what}</div></div>`).join('')}
${pending?'':'<h4>Minutes & decision</h4>'+notes+'<div class="commit"><b>Action due by '+full(i+1)+'</b><br>'+owner+' — '+task+'<br>Artifact · '+artifact+'</div>'}
<p><b>Parking lot</b> · ${pending?items[12]:sessions[i+1][0]}<br><b>Reflective learning</b> · ${pending?items[13]:'What evidence should we bring to test today’s decision?'}</p></div></details>`
}).reverse().join('')
return `<a class="btn" href="meetings.html?team=${key}">Open team meeting dashboard →</a><h2>${name} running agenda</h2><p>${goal}</p><div class="commit"><b>Norms</b> · Name the evidence, invite another view and leave time to disagree.<br><b>SOAR</b> · Self-management, Openness to others, Active learning, Responsibility</div>
<p>${link('data')} &nbsp; · &nbsp; ${link('forms','Meeting forms')} &nbsp; · &nbsp; <a href="#school">Mission & vision</a></p>
<div class="jump">${days.map((d,i)=>'<button data-meet="'+(days.length-i-1)+'">'+d+'</button>').join('')}</div>${body}${promptBox('Draft the next 45-minute '+name+' agenda. Purpose: '+goal+' Carry forward this commitment: '+sessions.at(-2)[2]+' Owner: '+sessions.at(-2)[3]+'. Evidence: '+sessions.at(-2)[4]+'. '+sessions.at(-1)[1]+' Include an inclusive opener, roles, norms, timed discussion, a question that challenges our assumptions, action owners, due dates, artifacts, a parking lot and reflection. Leave unknowns open. Keep proposed decisions separate from recorded minutes.')}`
}
function promptBox(prompt){return '<details><summary>Draft with ChatGPT</summary><p>Copy this prompt into ChatGPT and add only fictional, anonymous notes. Review the draft before sharing.</p><textarea readonly aria-label="ChatGPT prompt">'+prompt+'</textarea><button class="btn copy">Copy prompt</button></details>'}
const panel=()=>{
if(topic==='latest')return latestUpdates()
if(agendas[topic])return agenda(topic)
if(topic==='messages')return '<h2>Principal’s messages</h2><div class="by">'+portrait(0)+'<div><b>Dr. Elena Reyes</b><br>Superintendent & Principal</div></div>'+dispatchPosts(topic).map(({date,title,body},i)=>`<details class="feed-entry" ${i?'':'open'}><summary><span>${postDate(date)}</span>${postText(title)}</summary><div class="feed-content"><p style="white-space:pre-wrap;overflow-wrap:anywhere">${postText(body)}</p><p class="sign">Warmly,<br>Elena</p></div></details>`).join('')
if(topic==='daily')return bulletinView()+promptBox('Turn the following fictional office notes into a staff bulletin. Sort by time, give the location and say who needs to act. Flag missing details and conflicts for review. Do not include names of children or private information.')
if(topic==='data')return '<h2>School data</h2><p>Spring 2026 · Grades 3–8 · 450 paired CAASPP results</p>'+[['Math',20],['English language arts',170]].map(([s,n])=>'<div class="measure">'+s+' · <b>'+n+' at or above standard ('+(n/4.5).toFixed(1)+'%)</b><div><i style="width:'+n/4.5+'%"></i></div></div>').join('')+pages.data.slice(pages.data.indexOf('<section',pages.data.indexOf('accessnote')>0?pages.data.lastIndexOf('<section',pages.data.indexOf('accessnote')):0))
if(topic==='handbook')return '<h2>Staff handbook</h2><p>Soaring Aviation Elementary · 2026–27 simulation edition</p><h3>Our purpose</h3><p>We teach children to read, reason and solve problems together. Start each team decision by asking who will get to contribute. <a href="#school">Mission, vision and values</a></p><h3>Our monthly meeting cycle</h3><p>Week 1 · Staff groups, PBIS and Culture gather evidence.<br>Week 2 · Tier I aligns schoolwide practices.<br>Week 3 · Tier II reviews small-group response.<br>Week 4 · Tier III designs individual adaptations with families.</p><p>Gabriel Ramírez coordinates team reports. Bring one observation, a question and an artifact. Record the decision, owner and review date before leaving.</p><h3>Shared records</h3><p>Keep personal details in individual support records. Use anonymous patterns in shared minutes. Use only fictional data in this simulation.</p><a href="#team">Staff directory</a> · <a href="#soar">SOAR expectations</a> · <a href="#calendar">School calendar</a>'
return '<h2>Staff forms</h2><p>Use these templates with fictional information. Copy your work before leaving this topic. Nothing is saved or submitted.</p>'+[['Meeting minutes','Date and team / Roles / Participants / Purpose / Evidence / Other perspectives / Decision / Action, owner and due date / Artifact / Parking lot / Reflection'],['Request for support','Learning goal / Student strengths and perspective / Classroom supports tried / Frequency and duration / Evidence of response / Family input / Question for the team / Review date'],['Team report to Tier I','Team / Schoolwide goal / Practice tested / Who participated? / What changed? / Evidence / What should we keep or adjust? / Decision requested']].map(([label,s],i)=>'<details '+(i?'':'open')+'><summary>'+label+'</summary><textarea aria-label="'+label+'">'+s.split(' / ').join('\n\n')+'</textarea><button class="btn copy">Copy form</button></details>').join('')
}
main.innerHTML=`<div class="dispatch"><div class="wrap desk"><aside aria-label="Staff topics">${groups.map(([group,...links])=>'<div><b>'+group+'</b>'+links.map(([id,t])=>'<a '+(id===topic?'aria-current="page" ':'')+'class="'+(['pbis','culture'].includes(id)?'sub':'')+'" href="#dispatch/'+id+'">'+t+'</a>').join('')+'</div>').join('')}<div><a class="dashboard-link" href="meetings.html">Dashboard</a></div></aside><div class="paper"><div class="mast"><h1>Staff Dispatch</h1></div><div class="read" tabindex="-1">${panel()}</div></div></div></div>`
document.title=titles.get(topic)+' | Staff Dispatch'
main.querySelectorAll('[data-meet]').forEach(b=>b.onclick=()=>{let el=main.querySelectorAll('.session')[+b.dataset.meet];el.open=true;el.scrollIntoView({block:'start'});el.querySelector('summary').focus({preventScroll:true})})
main.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{let area=b.previousElementSibling;area.select();try{await navigator.clipboard.writeText(area.value);b.textContent='Copied'}catch{b.textContent='Select Copy on your device'}})
main.querySelector('.read').focus({preventScroll:true});window.scrollTo(0,0)
}

function printSchoolPage(html){
 let sheet=document.getElementById('schoolPrint')
 if(!sheet){
  sheet=document.createElement('div')
  sheet.id='schoolPrint'
  document.body.appendChild(sheet)
  const style=document.createElement('style')
  style.textContent=`#schoolPrint{display:none}
  @media print{
   body.printSchool> :not(#schoolPrint){display:none!important}
   body.printSchool #schoolPrint{display:block!important;color:#142b41;font:11pt/1.4 Arial,sans-serif;overflow-wrap:anywhere}
   body.printSchool{background:white;margin:0}
   #schoolPrint h1{font-size:21pt}#schoolPrint h2{font-size:16pt;margin-top:15pt}
   #schoolPrint h3{font-size:12pt}#schoolPrint h1,#schoolPrint h2,#schoolPrint h3{break-after:avoid}
   #schoolPrint article{margin:9pt 0;padding:7pt 10pt;border:0;border-left:4pt solid #aa710e;border-radius:4pt;break-inside:avoid}
   #schoolPrint .wrap{width:100%;white-space:pre-wrap}
   #schoolPrint table{width:100%;border-collapse:collapse}
   #schoolPrint th,#schoolPrint td{padding:6pt 3pt;text-align:left;border-bottom:1px solid #ccc;vertical-align:top}
   #schoolPrint tr{break-inside:avoid}#schoolPrint button,#schoolPrint .hide{display:none!important}
   #schoolPrint img{max-width:100%;max-height:350px}
  }`
  document.head.appendChild(style)
 }
 sheet.innerHTML='<div style="letter-spacing:1.5px;font-weight:bold">SOARING AVIATION ELEMENTARY</div>'+html
 document.body.classList.add('printSchool')
 window.addEventListener('afterprint',()=>{document.body.classList.remove('printSchool');sheet.innerHTML=''},{once:true})
 const imgs=Array.from(sheet.querySelectorAll('img'))
 if(imgs.length)Promise.allSettled(imgs.map(img=>img.decode())).then(()=>window.print())
 else window.print()
}
function printSession(button){
 const copy=button.closest('details').cloneNode(true)
 copy.querySelector('button').remove()
 printSchoolPage('<h1>'+button.closest('.read').querySelector('h2').textContent+'</h1>'+copy.innerHTML)
}
function dispatchPosts(kind){
const messages=[
['January 25, 2027','A favor at lunchtime','Good morning, everyone! Leon stayed late Friday to get the fourth-grade rooms ready for us. He found cracker crumbs under two tables, and I told him I’d take care of it.','Starting today, please have everyone finish snacks outside and eat your own lunch in the staff room. I know we’re all happy to give Leon a hand. I’ve asked Jo to put a reminder in the bulletin so we can use Wednesday’s meeting for math.','I made a pot of soup for the staff room. Bring a bowl!'],
['January 15, 2027','Something to celebrate','I wish you could have heard the noise in the makerspace last night. One grandpa kept adjusting the wing on his glider until his granddaughter took the tape out of his hand. “My turn to teach you,” she said.','We had a full room, so I think we’ve found a time that works for our families. Jo, would you hold 5:30 for the rest of our family nights? Thank you to everyone who stayed to put the room back together.'],
['January 11, 2027','A head start on Wednesday','Andre left three samples of fourth-grade math work on my desk. All three children got the right answer and left the explanation blank. I suspect they’re rushing to finish.','I’ve tucked a copy of the sentence frame I used in my classroom into each of your boxes. Let’s have every grade use it before students turn in their work. That should save us some planning time on Wednesday. I know how precious those minutes are.'],
['January 4, 2027','Welcome back','During break I found a stack of the little paper planes you wrote on in August. One said, “I want someone to notice when I’m having a hard day, too.” I’ve kept that one on my desk.','Gabriel and I will cover morning duty on Friday. Have coffee with a colleague you haven’t seen in a while. I’m so glad we’re back together.']]
const bulletin=[
['Monday, January 25','8:05 · Courtyard|Gabriel covers the east gate. Send late arrivals through the office.','Lunch · Staff room|Soup is on the counter. Please finish food outside the classrooms. For individual meal arrangements, check with Jo privately.','3:10 · Library|Grade leads, leave two anonymous math explanations in Andre’s tray for Wednesday. Include a drawing if you have one.'],
['Friday, January 22','8:10 · Office|Pick up family night comment cards. Two families asked about a morning option.','12:15 · Room 4|Peer tutors and their fourth-grade partners will meet over lunch. Leon has left a broom by the sink.','3:00 · Staff room|Please return the yard observation sheets to Gabriel.'],
['Thursday, January 21','8:20 · Classrooms|Practice asking a partner how they got their answer. Allow a sketch or a spoken response.','10:15 · Blacktop|Duty staff, tally invitations to join a game as well as students waiting alone.','3:10 · Library|Get the small-group math materials from Daniel.']]
 const daily=kind==='daily'
 const defaults=(daily?bulletin:messages).map(([day,...parts],i)=>{
 const d=new Date(daily?day.split(', ')[1]+', 2027':day)
 const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 return {id:'original'+i,date,pinUntil:!daily&&i===0?'2027-01-25':'',...(daily?{entries:parts.map(t=>t.split('|'))}:{title:parts[0],body:parts.slice(1).join('\n\n')})}
 })
 const changes=postChanges(kind)
 return [...changes,...defaults.filter(d=>!changes.some(c=>c.id===d.id))].sort((a,b)=>b.date.localeCompare(a.date))
}
function postChanges(kind){
 try{return JSON.parse(localStorage.getItem('saPosts-'+kind)||'[]')}catch{return []}
}
function postDate(d,daily=false){return new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:daily?'long':undefined,month:'long',day:'numeric',year:'numeric'})}
function postText(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

const bulletinTypes=['Information','Event / Activity','To Do','Staffing / Coverage','Celebrations','Reminder','Other']
function bulletinData(){
 const saved=JSON.parse(localStorage.getItem('saBulletins1')||'{}')
 return {published:[],drafts:[],requests:[],...saved}
}
function issuedBulletins(state=bulletinData()){
 const originals=dispatchPosts('daily').map(r=>({...r,end:r.date,weekly:false,entries:r.entries.map(([heading,body],i)=>({heading,body,category:({'original0':[3,0,2],'original1':[2,1,5],'original2':[0,2,5]})[r.id]?.[i]??0}))}))
 return [...state.published,...originals.filter(r=>!state.published.some(y=>y.id===r.id))].sort((a,b)=>b.date.localeCompare(a.date))
}
function bulletinLabel(r){return r.weekly?'Weekly · '+postDate(r.date)+' – '+postDate(r.end):'Daily · '+postDate(r.date,true)}
function noticeHTML(item){
 const time=item.time?new Date('2000-01-01T'+item.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''
 const when=[item.heading,item.day?(item.category===2?'Due ':'')+postDate(item.day,true):'',time,item.place].filter(Boolean).join(' · ')
 return `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${when?'<b>'+postText(when)+'</b><br>':''}${postText(item.body)}</p>`
}
function bulletinBody(r){
 return bulletinTypes.map((c,i)=>{
 const entries=r.entries.filter(y=>y.category===i)
 return entries.length?`<div style="border-top:1px solid #b8cbd9;padding-top:12px;margin-top:16px"><h3>${c}</h3>${entries.map(noticeHTML).join('')}</div>`:''
 }).join('')
}
function bulletinPrint(r){printSchoolPage(`<h1>Staff Bulletin</h1><h2>${bulletinLabel(r)}</h2><p>From the front office · Jo Alvarez</p>`+bulletinBody(r))}
let visibleIssues
function bulletinView(){
 visibleIssues=issuedBulletins()
 return `<h2>Staff Bulletin</h2><p>From the front office · Jo Alvarez</p><a class="btn" href="meetings.html?submit=bulletin">Submit a bulletin item</a>`+visibleIssues.map((r,i)=>`<details class="feed-entry office" ${i?'':'open'}><summary>${bulletinLabel(r)}</summary><div class="feed-content"><button class="btn" onclick="bulletinPrint(visibleIssues[${i}])">Print bulletin</button>${bulletinBody(r)}</div></details>`).join('')
}
let displayedUpdates=[]
function latestUpdates(){
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 const key='saDispatchSeen1'
 let seen=null
 try{seen=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 const make=(r,office)=>{
  const stamp=r.postedAt?new Date(r.postedAt):new Date(r.date+(office?'T07:15:00':'T08:00:00'))
  const published=stamp.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+' · '+stamp.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
  const token=[office,r.id,r.updatedAt||r.date].join('/')
  return {r,office,stamp,published,token,pinned:!!r.pinUntil&&r.pinUntil>=today,fresh:Array.isArray(seen)&&!seen.includes(token)}
 }
 const rows=[...dispatchPosts('messages').map(r=>make(r,false)),...issuedBulletins().map(r=>make(r,true))]
 // The supplied simulation dates extend into January. New local publications follow the sample archive.
 rows.sort((a,b)=>Number(!!b.r.postedAt)-Number(!!a.r.postedAt)||b.stamp-a.stamp)
 const newest=rows[0]
 displayedUpdates=rows.sort((a,b)=>Number(b.pinned)-Number(a.pinned))
 try{localStorage.setItem(key,JSON.stringify(rows.map(row=>row.token)))}catch{}
 return '<h2>Latest Updates</h2>'+displayedUpdates.map((row,i)=>{
  const {r,office,published,pinned,fresh}=row
  const title=office?bulletinLabel(r):postText(r.title)
  return `<details class="feed-entry ${office?'office':''}" ${row===newest?'open':''}>
  <summary><span>${office?'Staff Bulletin':'Principal’s Message'}${pinned?'<em>Pinned through '+postDate(r.pinUntil)+'</em>':''}${fresh?'<em class="fresh">New since last visit</em>':''}</span>${title}<small>${office?'Jo Alvarez':'Dr. Elena Reyes'} · ${published}</small></summary>
  <div class="feed-content">${office?bulletinBody(r):messageContent(r)}<button class="btn" onclick="printUpdate(${i})">Print ${office?'bulletin':'message'}</button></div></details>`
 }).join('')
}
function messageContent(r){
 return `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${postText(r.body)}</p><p class="sign">Warmly,<br>Elena</p>`
}
function printUpdate(i){
 const {r,office}=displayedUpdates[i]
 if(office)return bulletinPrint(r)
 printSchoolPage('<h1>'+postText(r.title)+'</h1><p>Dr. Elena Reyes · '+postDate(r.date)+'</p>'+messageContent(r))
}
