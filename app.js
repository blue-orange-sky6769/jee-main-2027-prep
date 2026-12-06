(() => {
  const KEY = 'jeeDesk2027.v1';
  const defaults = { statuses: {}, tasks: [], practice: [], mocks: [] };
  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { state = { ...defaults }; }
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const today = new Date(); today.setHours(0,0,0,0);
  const dateISO = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const dateFmt = (d, opts={weekday:'short',month:'short',day:'numeric'}) => new Intl.DateTimeFormat('en-IN',opts).format(d);
  const daysUntil = date => Math.max(0,Math.ceil((new Date(`${date}T00:00:00`)-today)/86400000));
  const subjectKeys = {Physics:'P',Chemistry:'C',Mathematics:'M'};
  const statuses = ['Not Started','Learning','Practicing','Revision','Completed'];
  const chapters = window.CHAPTERS || [];
  const toast = message => { const el=$('#toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2100); };
  const completed = subject => chapters.filter(c=>(!subject||c.subject===subject) && (state.statuses[c.subject+'|'+c.name]||'Not Started')==='Completed').length;
  const progress = subject => chapters.filter(c=>c.subject===subject).length ? Math.round(completed(subject)/chapters.filter(c=>c.subject===subject).length*100) : 0;

  function setInitialDates(){
    $('#todayDate').textContent=dateFmt(today,{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
    $('#plannerDate').textContent=dateFmt(today,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();
    const n=daysUntil('2027-01-21'); $('#examDays').textContent=n; $('#heroDays').textContent=n;
    const b=daysUntil('2027-03-04'); $('.board-line strong').textContent=b;
    const start=new Date('2026-11-01T00:00:00'),exam=new Date('2027-01-21T00:00:00');
    $('.board-card .thin-progress i').style.width=`${Math.max(0,Math.min(100,Math.round((1-(exam-today)/(exam-start))*100)))}%`;
  }
  function renderSubjects(){
    const subjects=['Physics','Chemistry','Mathematics'];
    $('#subjectCards').innerHTML=subjects.map(s=>{const total=chapters.filter(c=>c.subject===s).length,done=completed(s),active=chapters.filter(c=>c.subject===s&&['Learning','Practicing','Revision'].includes(state.statuses[c.subject+'|'+c.name])).length;return `<article class="subject-card" data-subject="${s}"><div class="subject-head"><span class="subject-symbol">${subjectKeys[s]}</span><strong>${s}</strong><span class="subject-total">${total} CHAPTERS</span></div><div class="subject-numbers"><b>${done}</b><span>of ${total} complete</span></div><div class="thin-progress"><i style="width:${progress(s)}%"></i></div><div class="substats"><span><strong>${progress(s)}%</strong> progress</span><span>${active} in progress</span></div></article>`}).join('');
    $$('.subject-card').forEach(el=>el.addEventListener('click',()=>{navigate('chapters');$('#subjectFilters .filter').forEach(b=>b.classList.toggle('active',b.dataset.subject===el.dataset.subject));renderChapters()}));
    $('#overallDone').textContent=completed();
  }
  let activeSubject='All';
  function renderChapters(){
    const term=$('#chapterSearch').value.trim().toLowerCase(),status=$('#statusFilter').value;
    const rows=chapters.filter(c=>(activeSubject==='All'||c.subject===activeSubject)&&(!term||c.name.toLowerCase().includes(term)||c.subject.toLowerCase().includes(term))&&((state.statuses[c.subject+'|'+c.name]||'Not Started')===status||status==='All'));
    $('#chapterSummary').innerHTML=['Physics','Chemistry','Mathematics'].map(s=>`<span class="summary-chip"><b>${completed(s)}</b> / ${chapters.filter(c=>c.subject===s).length} ${s}</span>`).join('');
    $('#chapterList').innerHTML=rows.length?rows.map(c=>{const key=c.subject+'|'+c.name,st=state.statuses[key]||'Not Started',vaultFile=`Chapters/${c.subject}/${c.name}`;return `<article class="chapter-row"><span class="subject-dot ${c.subject.toLowerCase()}">${subjectKeys[c.subject]}</span><div><div class="chapter-title">${esc(c.name)}</div><div class="chapter-meta">${c.subject} · ${c.historical} historical questions</div></div><span class="priority ${c.priority.toLowerCase()}">${c.priority==='High'?'<i class="priority-dot"></i>':''}${c.priority} priority</span><select aria-label="${esc(c.name)} status" data-key="${esc(key)}">${statuses.map(x=>`<option ${x===st?'selected':''}>${x}</option>`).join('')}</select><a class="chapter-open" href="obsidian://open?vault=JEE%20Main%202027&file=${encodeURIComponent(vaultFile)}" title="Open chapter note in Obsidian">NOTE ↗</a></article>`}).join(''):'<div class="empty-state">No chapters match these filters.</div>';
    $$('#chapterList select').forEach(el=>el.addEventListener('change',()=>{state.statuses[el.dataset.key]=el.value;save();renderAll();toast('Chapter status updated');}));
  }
  function taskMarkup(t,planner=false){return `<div class="${planner?'planner-task':'today-task'} ${t.done?'is-done':''}"><input type="checkbox" class="task-check" data-task="${t.id}" ${t.done?'checked':''} aria-label="Mark task complete"><span class="${planner?'task-text':''}">${esc(t.text)}</span>${planner?`<span class="task-tag">${esc(t.subject)}</span><button class="delete-task" data-delete="${t.id}" aria-label="Delete task">×</button>`:`<small>${esc(t.subject)}</small>`}</div>`;}
  function renderTasks(){
    const tasks=state.tasks;
    $('#todayTasks').innerHTML=tasks.length?tasks.slice(0,4).map(t=>taskMarkup(t)).join(''):'<div class="empty-line">No priorities yet. Add your first task in the planner.</div>';
    $('#plannerTasks').innerHTML=tasks.length?tasks.map(t=>taskMarkup(t,true)).join(''):'<div class="empty-line">Add a few realistic targets to get started.</div>';
    const done=tasks.filter(t=>t.done).length;$('#taskCount').textContent=`${done} / ${tasks.length} done`;
    $$('.task-check').forEach(el=>el.addEventListener('change',()=>{const t=tasks.find(x=>x.id===el.dataset.task);if(t){t.done=el.checked;save();renderTasks();}}));
    $$('[data-delete]').forEach(el=>el.addEventListener('click',()=>{state.tasks=state.tasks.filter(t=>t.id!==el.dataset.delete);save();renderTasks();}));
  }
  function renderPractice(){
    const totals={Physics:[0,0],Chemistry:[0,0],Mathematics:[0,0]};state.practice.forEach(x=>{totals[x.subject][0]+=x.attempted;totals[x.subject][1]+=x.correct;});
    const total=Object.values(totals).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);
    $('#practiceStats').innerHTML=`<div class="stat-card"><div class="eyebrow">QUESTIONS ATTEMPTED</div><strong>${total[0]}</strong><span>across all subjects</span></div><div class="stat-card"><div class="eyebrow">CORRECT</div><strong>${total[1]}</strong><span>from logged sessions</span></div><div class="stat-card"><div class="eyebrow">OVERALL ACCURACY</div><strong>${total[0]?Math.round(total[1]/total[0]*100)+'%':'—'}</strong><span>correct ÷ attempted</span></div>`;
    const data=[...state.practice].sort((a,b)=>b.date.localeCompare(a.date));$('#practiceRows').innerHTML=data.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.subject)}</td><td>${esc(x.chapter)}</td><td>${esc(x.source||'—')}</td><td>${x.attempted}</td><td>${x.correct}</td><td class="accuracy">${x.attempted?Math.round(x.correct/x.attempted*100)+'%':'—'}</td></tr>`).join('');$('#emptyPractice').classList.toggle('hidden',data.length>0);
  }
  function renderMocks(){
    const data=[...state.mocks].sort((a,b)=>b.date.localeCompare(a.date));$('#mockCount').textContent=data.length;$('#latestScore').textContent=data.length?data[0].total:'—';
    $('#mockList').innerHTML=data.map(x=>`<article class="mock-card"><div class="mock-card-head"><h3>${esc(x.name)}</h3><time>${esc(x.date)}</time></div><div class="score-strip"><span class="score-total">${x.total}<small style="font-size:11px;color:#9aa39b"> / 300</small></span><span class="score-subject">PHY <b>${x.physics}</b></span><span class="score-subject">CHEM <b>${x.chemistry}</b></span><span class="score-subject">MATH <b>${x.maths}</b></span></div><div class="mock-notes"><div><b>MAIN FINDING</b>${esc(x.finding||'Not recorded')}</div><div><b>NEXT ACTION</b>${esc(x.action||'Not recorded')}</div></div></article>`).join('');$('#emptyMocks').classList.toggle('hidden',data.length>0);
  }
  function renderAll(){renderSubjects();renderChapters();renderTasks();renderPractice();renderMocks();}
  function navigate(view){$$('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+view));$$('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.view===view));$('#crumb').textContent=({overview:'OVERVIEW',chapters:'CHAPTERS',planner:'DAILY PLANNER',practice:'PRACTICE LOG',mocks:'MOCK TESTS'})[view]||view.toUpperCase();window.scrollTo({top:0,behavior:'smooth'});$('.sidebar').classList.remove('open');}
  $$('.nav-item').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.view)));
  $$('[data-jump]').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.jump)));
  $('#mobileMenu').addEventListener('click',()=>$('.sidebar').classList.toggle('open'));
  $$('#subjectFilters .filter').forEach(el=>el.addEventListener('click',()=>{activeSubject=el.dataset.subject;$$('#subjectFilters .filter').forEach(b=>b.classList.toggle('active',b===el));renderChapters()}));
  $('#chapterSearch').addEventListener('input',renderChapters);$('#statusFilter').addEventListener('change',renderChapters);
  $('#taskForm').addEventListener('submit',e=>{e.preventDefault();const text=$('#taskInput').value.trim();if(!text)return;state.tasks.push({id:crypto.randomUUID(),text,subject:$('#taskSubject').value,done:false});save();e.target.reset();renderTasks();toast('Task added to today’s plan');});
  function fillChapters(){const subj=$('#practiceSubject').value;$('#practiceChapter').innerHTML=chapters.filter(c=>c.subject===subj).map(c=>`<option>${esc(c.name)}</option>`).join('');}
  $('#practiceSubject').addEventListener('change',fillChapters);
  $('#showPracticeForm').addEventListener('click',()=>{$('#practicePanel').classList.toggle('hidden');$('#practiceDate').value=dateISO(today);fillChapters();});
  $('#showMockForm').addEventListener('click',()=>{$('#mockPanel').classList.toggle('hidden');$('#mockDate').value=dateISO(today);});
  $$('.close-form').forEach(b=>b.addEventListener('click',()=>b.closest('.form-panel').classList.add('hidden')));
  $('#practiceForm').addEventListener('submit',e=>{e.preventDefault();const attempted=Number($('#practiceAttempted').value),correct=Number($('#practiceCorrect').value);if(correct>attempted){toast('Correct answers cannot exceed attempts');return;}state.practice.push({id:crypto.randomUUID(),date:$('#practiceDate').value,subject:$('#practiceSubject').value,chapter:$('#practiceChapter').value,source:$('#practiceSource').value.trim(),attempted,correct,notes:$('#practiceNotes').value.trim()});save();e.target.reset();$('#practicePanel').classList.add('hidden');renderPractice();toast('Practice session saved');});
  $('#mockForm').addEventListener('submit',e=>{e.preventDefault();const physics=Number($('#scorePhysics').value),chemistry=Number($('#scoreChemistry').value),maths=Number($('#scoreMaths').value);if(physics+chemistry+maths>300){toast('Subject scores cannot total over 300');return;}state.mocks.push({id:crypto.randomUUID(),date:$('#mockDate').value,name:$('#mockName').value.trim(),physics,chemistry,maths,total:physics+chemistry+maths,finding:$('#mockFinding').value.trim(),action:$('#mockAction').value.trim()});save();e.target.reset();$('#mockPanel').classList.add('hidden');renderMocks();toast('Mock result saved');});
  $('#exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),...state},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jee-desk-progress.json';a.click();URL.revokeObjectURL(url);toast('Progress exported');});
  setInitialDates();renderAll();
})();
