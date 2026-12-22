const displayYear = year => String(year-1)+'–'+String(year).slice(2);
const missing = 'Not recorded';
const grades = ['TK','K','1','2','3','4','5','6','7','8'];
const filterLabels = {grade:'All grades',race:'All groups',gender:'All genders',el:'All language statuses',
  disability:'All disability statuses',economic:'All economic statuses',entry:'All entry types'};
const fields = Object.keys(filterLabels);
const studentName = student => student.name || 'Historical student';
const normalize = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const number = value => typeof value==='number' ? value.toLocaleString() : '—';

export function forYear(students, year){
  return students.filter(s=>s.years[year]).map(student=>({student,record:student.years[year]}));
}
export function filterRoster(rows, query, selections){
  const terms=normalize(query).trim().split(/\s+/).filter(Boolean);
  return rows.filter(({student,record})=>{
    const haystack=normalize([student.name,student.id].filter(Boolean).join(' '));
    return terms.every(term=>haystack.includes(term)) &&
      fields.every(field=>!selections[field]||(record[field]??missing)===selections[field]);
  });
}
export function summarize(rows){
  const values = key => rows.map(({record})=>record.test?.[key]).filter(x=>typeof x==='number');
  const math=values('mathDfs'), ela=values('elaDfs');
  const mean = list => list.length ? (list.reduce((sum,n)=>sum+n,0)/list.length).toFixed(1) : '—';
  return {enrolled:rows.length,paired:rows.filter(({record})=>record.test?.status==='Paired scores').length,
    math:mean(math),ela:mean(ela),in:rows.filter(({record})=>record.entry==='Transfer in').length,
    out:rows.filter(({record})=>record.exit==='Transfer out').length};
}

const $ = id => document.getElementById(id);
function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function addRow(parent,values){
  const row=el('tr');
  values.forEach(value=>{
    const cell=el('td');
    if(typeof value==='object'&&value!==null)cell.append(value);
    else cell.textContent=value;
    row.append(cell);
  });
  parent.append(row);
  return row;
}
function selectOptions(select, first, options){
  const selected=select.value;
  select.replaceChildren();
  if(first)select.add(new Option(first,''));
  options.forEach(([value,label])=>select.add(new Option(label,value)));
  if([...select.options].some(option=>option.value===selected))select.value=selected;
}
function getSelection(){
  return Object.fromEntries(fields.map(field=>[field,$(field).value]));
}
function statusText(record){
  if(!record.test) return 'Assessment starts in grade 3';
  return record.test.status;
}

function sortedRoster(students,year){
  return forYear(students,year).sort((a,b)=>{
    const ordering=grades.indexOf(a.record.grade)-grades.indexOf(b.record.grade);
    return ordering||studentName(a.student).localeCompare(studentName(b.student))||a.student.id.localeCompare(b.student.id);
  });
}
function rosterOptions(rows,field){
  const values=[...new Set(rows.map(({record})=>record[field]??missing))];
  values.sort(field==='grade'?(a,b)=>grades.indexOf(a)-grades.indexOf(b):(a,b)=>a.localeCompare(b));
  return values.map(v=>[v,v]);
}
function recordGroup(title,attributes){
  const group=el('section',undefined,'card-group');
  const details=el('dl',undefined,'card-details');
  for(const [label,value] of attributes){
    const pair=el('div');
    pair.append(el('dt',label),el('dd',value??missing));
    details.append(pair);
  }
  group.append(el('h3',title),details);
  return group;
}
function setupCard(students,year){
  const roster=sortedRoster(students,year);
  const search=$('card-search'), previous=$('card-prev'), next=$('card-next');
  const output=$('card-record'), position=$('card-position');
  let matches=roster, index=0;
  $('card-year').textContent=displayYear(year)+' school year';
  for(const field of fields)selectOptions($('card-'+field),filterLabels[field],rosterOptions(roster,field));

  function render(){
    previous.disabled=index===0;
    next.disabled=index>=matches.length-1;
    output.replaceChildren();
    if(!matches.length){
      position.textContent='0 matching students';
      output.append(el('p','No students match these filters.','empty'));
      return;
    }
    const {student,record}=matches[index];
    position.textContent='Student '+number(index+1)+' of '+number(matches.length)+' · '+(student.name||student.id);
    const identity=el('div',undefined,'card-identity');
    identity.append(el('h2',studentName(student)),el('p',student.id+' · Grade '+record.grade));
    const demographics=recordGroup('Demographics',[
      ['Gender',record.gender],['Race / ethnicity',record.race],['English learner status',record.el],
      ['Disability status',record.disability],['Economic disadvantage',record.economic]
    ]);
    const enrollment=recordGroup('Current enrollment',[['Grade',record.grade],['Entry status',record.entry],['Roster source',record.source]]);
    const assessment=recordGroup('Current assessment',[
      ['Assessment status',statusText(record)],['Math DFS',number(record.test?.mathDfs)],['ELA DFS',number(record.test?.elaDfs)]
    ]);
    output.append(identity,demographics,enrollment,assessment);
  }

  function applyFilters(){
    const selection=Object.fromEntries(fields.map(field=>[field,$('card-'+field).value]));
    matches=filterRoster(roster,search.value,selection);
    index=0;
    render();
  }
  $('card-filters').addEventListener('submit',event=>event.preventDefault());
  search.addEventListener('input',applyFilters);
  for(const field of fields)$('card-'+field).addEventListener('change',applyFilters);
  $('card-reset').addEventListener('click',()=>{
    search.value='';
    for(const field of fields)$('card-'+field).value='';
    applyFilters();
  });
  previous.addEventListener('click',()=>{if(index>0){index--;render();}});
  next.addEventListener('click',()=>{if(index+1<matches.length){index++;render();}});
  render();
}

async function start(){
  const response=await fetch('./students.json');
  if(!response.ok) throw new Error('Student data request failed');
  const {students}=await response.json();
  const state={year:2026,page:0,pageSize:18,rows:[]};
  const yearChoices=[2026,2025,2024,2023,2022];
  selectOptions($('year'),null,yearChoices.map(y=>[String(y),displayYear(y)]));
  $('year').value=String(state.year);
  function updateYear(resetFilters){
    state.year=Number($('year').value);
    state.rows=sortedRoster(students,state.year);
    for(const field of fields){
      selectOptions($(field),filterLabels[field],rosterOptions(state.rows,field));
      if(resetFilters)$(field).value='';
    }
    state.page=0;
    renderDirectory();
  }
  function renderDirectory(){
    const matches=filterRoster(state.rows,$('search').value,getSelection());
    const summary=summarize(matches);
    const cards=[['Students shown',number(summary.enrolled)],['Paired scores',number(summary.paired)],['Mean Math DFS',summary.math]];
    $('metrics').replaceChildren(...cards.map(([label,value])=>{
      const card=el('div',undefined,'metric');card.append(el('span',label),el('strong',value));return card;
    }));
    const startIndex=state.page*state.pageSize;
    const endIndex=Math.min(matches.length,startIndex+state.pageSize);
    $('results').textContent=number(matches.length)+' of '+number(state.rows.length)+' students match';
    $('page-summary').textContent=matches.length ? 'Showing '+(startIndex+1)+'–'+endIndex+' of '+number(matches.length) : '0 students';
    $('prev').disabled=state.page===0;
    $('next').disabled=endIndex>=matches.length;
    const body=$('roster');body.replaceChildren();
    if(!matches.length){
      const row=el('tr'), cell=el('td','No students match these filters.','empty');
      cell.colSpan=6;row.append(cell);body.append(row);
    }
    for(const {student,record} of matches.slice(startIndex,endIndex)){
      const name=el('div');
      const show=el('button',studentName(student),'student');
      show.type='button';
      show.setAttribute('aria-label','Open '+studentName(student)+' '+student.id);
      show.addEventListener('click',()=>openProfile(student,state.year));
      name.append(show,el('small',student.id));
      addRow(body,[name,record.grade,record.race??missing,record.entry,number(record.test?.mathDfs),number(record.test?.elaDfs)]);
    }
  }
  function openProfile(student,year){
    const record=student.years[year];
    const content=$('profile-content');
    content.replaceChildren();
    const heading=el('div',undefined,'profile-heading');
    const name=el('h2',studentName(student)); name.id='profile-title';
    heading.append(name,el('p',student.id+' · '+displayYear(year)+' · Grade '+record.grade));
    const info=el('dl',undefined,'profile-info');
    for(const [label,value] of [['Gender',record.gender],['Race / ethnicity',record.race],
      ['English learner status',record.el],['Disability status',record.disability],['Economic disadvantage',record.economic],
      ['Roster source',record.source]]){
      const pair=el('div'); pair.append(el('dt',label),el('dd',value??missing));info.append(pair);
    }
    const section=el('section',undefined,'profile-section');
    section.append(el('h3','Enrollment and assessment history'));
    const scroller=el('div',undefined,'table-scroll');
    const table=el('table'),header=el('thead'),headerRow=el('tr'),body=el('tbody');
    for(const label of ['School year','Grade','Entry','Next-year status','Math DFS','ELA DFS','Assessment status']){
      const cell=el('th',label);cell.scope='col';headerRow.append(cell);
    }
    header.append(headerRow);table.append(header,body);scroller.append(table);
    for(const [spring,data] of Object.entries(student.years).sort((a,b)=>Number(b[0])-Number(a[0]))){
      const row=addRow(body,[displayYear(Number(spring)),data.grade,data.entry,data.exit,number(data.test?.mathDfs),number(data.test?.elaDfs),statusText(data)]);
      if(Number(spring)===year)row.className='active-row';
    }
    section.append(scroller,el('p','DFS is the distance from the grade-level standard. Zero meets standard. An em dash indicates no score.','note'));
    content.append(heading,info,section);
    $('profile').showModal();
    $('close').focus();
  }
  $('close').addEventListener('click',()=>$('profile').close());
  $('search').addEventListener('input',()=>{state.page=0;renderDirectory();});
  $('filters').addEventListener('submit',event=>event.preventDefault());
  for(const field of fields)$(field).addEventListener('change',()=>{state.page=0;renderDirectory();});
  $('year').addEventListener('change',()=>updateYear(false));
  $('reset').addEventListener('click',()=>{$('search').value='';updateYear(true);});
  $('prev').addEventListener('click',()=>{state.page--;renderDirectory();});
  $('next').addEventListener('click',()=>{state.page++;renderDirectory();});
  for(const year of [...yearChoices].reverse()){
    const stats=summarize(forYear(students,year));
    addRow($('year-rows'),[displayYear(year),number(stats.enrolled),year===2022?'—':number(stats.in),
      year===2026?'—':number(stats.out),number(stats.paired),stats.math,stats.ela]);
  }
  function route(){
    const routes={'#overview':['overview','nav-overview'],'#student-card':['student-card','nav-card']};
    const [section,nav]=routes[location.hash]??['directory','nav-directory'];
    for(const id of ['directory','overview','student-card'])$(id).hidden=id!==section;
    for(const id of ['nav-directory','nav-overview','nav-card']){
      if(id===nav)$(id).setAttribute('aria-current','page');
      else $(id).removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange',route);
  setupCard(students,yearChoices[0]);
  updateYear(true);route();
  $('status').hidden=true;
}
if(typeof document!=='undefined') start().catch(()=>{
  $('status').textContent='Student records could not load. Refresh the page to try again.';
});

