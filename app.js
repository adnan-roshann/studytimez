/* ---------- STUDY PLAN DATA ---------- */
const PLAN = [
  {id:'p1', title:'Phase 1 – IT & Networking Foundations', weeks:'Weeks 1–4', topics:[
    'How computers, OS, and the internet work','TCP/IP, DNS, HTTP/HTTPS, ports','IP addressing, subnets, CIDR','Firewalls, NAT, load balancers (concepts)','Linux basics: filesystem, users, permissions','Linux: processes, services (systemd), logs','SSH & key-based authentication']},
  {id:'p2', title:'Phase 2 – Scripting & Git', weeks:'Weeks 5–7', topics:[
    'Bash scripting (variables, loops, functions)','Python basics','Python: files, JSON/YAML, APIs, requests','Git fundamentals (commit, branch, merge)','GitHub workflow: PRs, issues','Text editors / VS Code & terminal productivity']},
  {id:'p3', title:'Phase 3 – Cloud Fundamentals (AWS)', weeks:'Weeks 8–11', topics:[
    'Cloud concepts: IaaS/PaaS/SaaS, regions, AZs','AWS account, billing alarms, free tier safety','IAM: users, roles, policies, MFA','EC2: instances, AMIs, security groups, EBS','S3: buckets, policies, versioning, lifecycle','VPC: subnets, route tables, IGW, NAT gateway','RDS & DynamoDB basics','Route 53, CloudFront, ELB/ALB','AWS Cloud Practitioner exam (CLF-C02)']},
  {id:'p4', title:'Phase 4 – Associate-Level Architecture', weeks:'Weeks 12–17', topics:[
    'Solutions Architect Associate (SAA-C03) course','High availability & Auto Scaling','Decoupling: SQS, SNS, EventBridge','Serverless: Lambda, API Gateway, Step Functions','Security: KMS, Secrets Manager, WAF','Cost optimization & Well-Architected Framework','Practice exams (aim 80%+)','Pass SAA-C03']},
  {id:'p5', title:'Phase 5 – Infrastructure as Code & CI/CD', weeks:'Weeks 18–21', topics:[
    'Terraform: providers, resources, variables, outputs','Terraform: state, modules, remote backend','CloudFormation basics','CI/CD concepts','GitHub Actions pipelines','Build & deploy a pipeline to AWS','Ansible basics (config management)']},
  {id:'p6', title:'Phase 6 – Containers & Kubernetes', weeks:'Weeks 22–26', topics:[
    'Docker: images, containers, volumes, networks','Dockerfile best practices & Docker Compose','ECR & ECS / Fargate','Kubernetes architecture','K8s: Pods, Deployments, Services, Ingress','K8s: ConfigMaps, Secrets, storage, RBAC','Helm basics','EKS deployment']},
  {id:'p7', title:'Phase 7 – Observability, Security & DevOps Practices', weeks:'Weeks 27–29', topics:[
    'CloudWatch metrics, logs, alarms','Prometheus & Grafana','Security best practices, least privilege, scanning','Backup, DR strategies','SRE basics: SLI/SLO, incident response']},
  {id:'p8', title:'Phase 8 – Projects, Certs & Job Prep', weeks:'Weeks 30–32', topics:[
    'Project 1: 3-tier app on AWS with Terraform','Project 2: CI/CD → Docker → EKS','Project 3: Serverless app with monitoring','Write READMEs & architecture diagrams on GitHub','Optional: Azure AZ-900 / HashiCorp Terraform Associate / CKA','Resume, LinkedIn, mock interviews','Apply to jobs']}
];

/* ---------- STATE ---------- */
const KEY = 'studytrack.v1';
const defState = () => ({settings:{daily:7,weekly:45,focus:25,short:5,long:15}, logs:[], plan:{}});
let S = load();
function load(){
  try{ const d = JSON.parse(localStorage.getItem(KEY));
    if(d){ const b = defState(); return {...b, ...d, settings:{...b.settings, ...d.settings}}; } }catch(e){}
  return defState();
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* ---------- HELPERS ---------- */
const pad = n => String(n).padStart(2,'0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y,m-1,d); };
const fmt = min => { const h = Math.floor(min/60), m = Math.round(min%60); return h ? `${h}h ${m}m` : `${m}m`; };
const goalMin = () => S.settings.daily * 60;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function dayTotals(){
  const m = {};
  S.logs.forEach(l => m[l.date] = (m[l.date]||0) + l.minutes);
  return m;
}
function level(min){
  if(min <= 0) return 0;
  const r = min / goalMin();
  return r >= 1 ? 4 : r >= .5 ? 3 : r >= .25 ? 2 : 1;
}
function weekStart(d){ // Monday
  const x = new Date(d); x.setHours(0,0,0,0);
  x.setDate(x.getDate() - ((x.getDay()+6)%7));
  return x;
}
const subjects = () => [...PLAN.map(p => p.title.replace(/^Phase \d – /,'')), 'Other'];

/* ---------- TABS ---------- */
$$('.tab').forEach(b => b.onclick = () => {
  $$('.tab').forEach(x => x.classList.remove('active')); b.classList.add('active');
  $$('.view').forEach(v => v.classList.remove('active'));
  $('#'+b.dataset.tab).classList.add('active');
});

/* ---------- LOGGING ---------- */
function addLog(subject, minutes, note='', date=dkey(new Date())){
  if(minutes <= 0) return;
  S.logs.push({id:uid(), date, subject, minutes, note});
  save(); renderAll();
}
$('#logForm').onsubmit = e => {
  e.preventDefault();
  const min = (+$('#logH').value||0)*60 + (+$('#logM').value||0);
  if(!min) return alert('Enter some time.');
  addLog($('#logSubject').value, min, $('#logNote').value.trim(), $('#logDate').value);
  $('#logNote').value = '';
};
function delLog(id){ S.logs = S.logs.filter(l => l.id !== id); save(); renderAll(); }
window.delLog = delLog;

/* ---------- RENDER ---------- */
function fillSelects(){
  const opts = subjects().map(s => `<option>${esc(s)}</option>`).join('');
  ['#logSubject','#pomoSubject'].forEach(sel => {
    const cur = $(sel).value; $(sel).innerHTML = opts; if(cur) $(sel).value = cur;
  });
}
function renderToday(){
  const t = dayTotals()[dkey(new Date())] || 0, g = goalMin();
  const pct = Math.min(1, t/g);
  $('#ringFg').style.strokeDashoffset = 326.7 * (1 - pct);
  $('#todayHours').textContent = fmt(t);
  $('#todayGoal').textContent = `of ${S.settings.daily}h goal`;
  const reached = t >= g;
  $('#todayCard').classList.toggle('reached', reached);
  $('#todayMsg').textContent = reached ? '✅ Daily goal reached! Green light is ON 🟢'
    : `${fmt(g - t)} left to light up today`;
}
function renderWeek(){
  const totals = dayTotals(), start = weekStart(new Date());
  let sum = 0, html = '';
  for(let i=0;i<7;i++){
    const d = new Date(start); d.setDate(start.getDate()+i);
    const m = totals[dkey(d)] || 0; sum += m;
    html += `<div class="wd"><i class="l${level(m)}" title="${fmt(m)}"></i>${'MTWTFSS'[i]}</div>`;
  }
  const wg = S.settings.weekly * 60;
  $('#weekHours').textContent = fmt(sum);
  $('#weekBar').style.width = Math.min(100, sum/wg*100) + '%';
  $('#weekBar').classList.toggle('done', sum >= wg);
  $('#weekGoal').textContent = `${Math.round(sum/wg*100)}% of ${S.settings.weekly}h weekly goal`;
  $('#weekDays').innerHTML = html;
}
function renderStats(){
  const totals = dayTotals(), g = goalMin(), today = new Date();
  // streak ending today (or yesterday if today not yet reached)
  let streak = 0, d = new Date(today);
  if((totals[dkey(d)]||0) < g) d.setDate(d.getDate()-1);
  while((totals[dkey(d)]||0) >= g){ streak++; d.setDate(d.getDate()-1); }
  // best streak
  const keys = Object.keys(totals).sort();
  let best = 0, run = 0, prev = null;
  keys.forEach(k => {
    if(totals[k] < g){ run = 0; prev = null; return; }
    const cur = fromKey(k);
    run = (prev && (cur - prev)/864e5 === 1) ? run+1 : 1;
    prev = cur; best = Math.max(best, run);
  });
  // 30 days
  let goalDays = 0, studyDays = 0, sum30 = 0;
  for(let i=0;i<30;i++){
    const x = new Date(today); x.setDate(x.getDate()-i);
    const m = totals[dkey(x)] || 0; sum30 += m;
    if(m > 0) studyDays++; if(m >= g) goalDays++;
  }
  const all = Object.values(totals).reduce((a,b)=>a+b,0);
  $('#stStreak').textContent = streak;
  $('#stBest').textContent = best;
  $('#stGoalPct').textContent = Math.round(goalDays/30*100)+'%';
  $('#stStudyPct').textContent = Math.round(studyDays/30*100)+'%';
  $('#stAvg').textContent = fmt(sum30/30);
  $('#stTotal').textContent = fmt(all);
}
function renderHeat(){
  const totals = dayTotals(), today = new Date(); today.setHours(0,0,0,0);
  const start = new Date(today); start.setDate(start.getDate() - 26*7 + 1);
  start.setDate(start.getDate() - start.getDay()); // align to Sunday
  let html = '';
  for(let d = new Date(start); d <= today; d.setDate(d.getDate()+1)){
    const k = dkey(d), m = totals[k] || 0;
    html += `<i class="cell l${level(m)} ${k===dkey(today)?'today':''}" title="${k}: ${fmt(m)}"></i>`;
  }
  $('#heat').innerHTML = html;
}
function renderSubjects(){
  const start = weekStart(new Date()), by = {};
  S.logs.filter(l => fromKey(l.date) >= start).forEach(l => by[l.subject] = (by[l.subject]||0) + l.minutes);
  const rows = Object.entries(by).sort((a,b)=>b[1]-a[1]);
  const max = rows[0]?.[1] || 1;
  $('#subjects').innerHTML = rows.length ? rows.map(([s,m]) =>
    `<div class="subrow">${esc(s)} <span class="muted">– ${fmt(m)}</span><div class="bar"><div style="width:${m/max*100}%"></div></div></div>`
  ).join('') : '<p class="muted">Nothing logged this week yet.</p>';
}
function renderLogs(){
  const rows = [...S.logs].sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0,25);
  $('#logList').innerHTML = rows.length ? rows.map(l =>
    `<li><div><b>${fmt(l.minutes)}</b> · ${esc(l.subject)}<small>${l.date}${l.note ? ' – '+esc(l.note) : ''}</small></div>
     <button onclick="delLog('${l.id}')" title="Delete">✕</button></li>`).join('')
    : '<li class="muted">No sessions yet.</li>';
}
function renderPlan(){
  let total = 0, done = 0;
  $('#planList').innerHTML = PLAN.map(p => {
    const d = p.topics.filter((_,i) => S.plan[`${p.id}-${i}`]).length;
    total += p.topics.length; done += d;
    return `<details class="phase" ${d < p.topics.length && !PLAN.slice(0, PLAN.indexOf(p)).some(q => q.topics.some((_,i)=>!S.plan[`${q.id}-${i}`])) ? 'open' : ''}>
      <summary><span>${esc(p.title)} <small>${p.weeks}</small></span><small>${d}/${p.topics.length}</small></summary>
      ${p.topics.map((t,i) => {
        const id = `${p.id}-${i}`, c = S.plan[id];
        return `<div class="topic ${c?'done':''}"><input type="checkbox" ${c?'checked':''} onchange="togglePlan('${id}')"><span>${esc(t)}</span>
        <button onclick="studyTopic('${p.id}')">Study ▶</button></div>`;
      }).join('')}
    </details>`;
  }).join('');
  const pct = Math.round(done/total*100);
  $('#planBar').style.width = pct+'%';
  $('#planBar').classList.toggle('done', pct === 100);
  $('#planPct').textContent = `${done}/${total} topics complete (${pct}%)`;
}
window.togglePlan = id => { S.plan[id] = !S.plan[id]; save(); renderPlan(); };
window.studyTopic = pid => {
  const p = PLAN.find(x => x.id === pid);
  const name = p.title.replace(/^Phase \d – /,'');
  $('#pomoSubject').value = name; $('#logSubject').value = name;
  $$('.tab')[0].click(); window.scrollTo({top:0,behavior:'smooth'});
};
function renderSettings(){
  const s = S.settings;
  $('#sDaily').value = s.daily; $('#sWeekly').value = s.weekly;
  $('#sFocus').value = s.focus; $('#sShort').value = s.short; $('#sLong').value = s.long;
}
function renderAll(){ renderToday(); renderWeek(); renderStats(); renderHeat(); renderSubjects(); renderLogs(); renderPlan(); }

/* ---------- SETTINGS ---------- */
$('#setForm').onsubmit = e => {
  e.preventDefault();
  S.settings = {daily:+$('#sDaily').value||7, weekly:+$('#sWeekly').value||45,
    focus:+$('#sFocus').value||25, short:+$('#sShort').value||5, long:+$('#sLong').value||15};
  save(); if(!P.running){ P.left = dur(P.mode); drawTimer(); } renderAll(); alert('Saved ✔');
};
$('#exportBtn').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));
  a.download = `studytrack-${dkey(new Date())}.json`; a.click();
};
$('#importFile').onchange = async e => {
  try{ const d = JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(d.logs)) throw 0;
    S = {...defState(), ...d, settings:{...defState().settings, ...d.settings}};
    save(); fillSelects(); renderSettings(); renderAll(); alert('Imported ✔');
  }catch{ alert('Invalid file'); }
};
$('#resetBtn').onclick = () => {
  if(confirm('Delete ALL data? This cannot be undone.')){ S = defState(); save(); renderSettings(); renderAll(); }
};

/* ---------- POMODORO ---------- */
const P = {mode:'focus', running:false, end:0, left:S.settings.focus*60, cycle:0};
const dur = m => S.settings[m]*60;
const LABEL = {focus:'Focus time 🎯', short:'Short break ☕', long:'Long break 🌴'};

function drawTimer(){
  const m = Math.floor(P.left/60), s = P.left%60;
  $('#timer').textContent = `${pad(m)}:${pad(s)}`;
  document.title = P.running ? `${pad(m)}:${pad(s)} · ${LABEL[P.mode]}` : 'StudyTrack – Cloud Engineer Path';
  $$('.mode').forEach(b => b.classList.toggle('active', b.dataset.mode === P.mode));
  $('#pInfo').textContent = `Completed focus sessions this run: ${P.cycle} · Long break every 4`;
}
function setMode(m){ P.mode = m; P.running = false; P.left = dur(m); drawTimer(); }
function beep(){
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    [0,.25,.5].forEach(t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.2, ctx.currentTime+t); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+t+.2);
      o.start(ctx.currentTime+t); o.stop(ctx.currentTime+t+.2);
    });
  }catch(e){}
}
function notify(title, body){
  beep();
  if('Notification' in window && Notification.permission === 'granted'){
    new Notification(title, {body});
  }
}
function complete(){
  const wasFocus = P.mode === 'focus';
  if(wasFocus){
    addLog($('#pomoSubject').value, S.settings.focus, '🍅 Pomodoro');
    P.cycle++;
    const next = P.cycle % 4 === 0 ? 'long' : 'short';
    notify('🍅 Focus session done!', `Great work. Take a ${next === 'long' ? 'long' : 'short'} break.`);
    setMode(next);
  }else{
    notify('Break over ⏰', 'Time to get back to studying.');
    setMode('focus');
  }
}
setInterval(() => {
  if(!P.running) return;
  P.left = Math.max(0, Math.ceil((P.end - Date.now())/1000));
  drawTimer();
  if(P.left <= 0) complete();
}, 250);

$('#pStart').onclick = () => {
  if(P.running) return;
  if('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  P.running = true; P.end = Date.now() + P.left*1000; drawTimer();
};
$('#pPause').onclick = () => {
  if(!P.running) return;
  P.left = Math.max(0, Math.ceil((P.end - Date.now())/1000)); P.running = false; drawTimer();
};
$('#pReset').onclick = () => setMode(P.mode);
$('#pSkip').onclick = () => {
  if(P.mode === 'focus'){
    const elapsed = Math.floor((dur('focus') - (P.running ? Math.ceil((P.end-Date.now())/1000) : P.left))/60);
    if(elapsed >= 1) addLog($('#pomoSubject').value, elapsed, '🍅 Pomodoro (skipped early)');
    setMode(P.cycle % 4 === 3 ? 'long' : 'short'); P.cycle++;
  }else setMode('focus');
  drawTimer();
};
$$('.mode').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('#notifBtn').onclick = async () => {
  if(!('Notification' in window)) return alert('Notifications not supported in this browser.');
  const r = await Notification.requestPermission();
  $('#notifBtn').textContent = r === 'granted' ? '🔔 Notifications enabled ✔' : '🔕 Notifications blocked – allow them in browser site settings';
  if(r === 'granted') new Notification('StudyTrack', {body:'Notifications are working 🎉'});
};
if('Notification' in window && Notification.permission === 'granted') $('#notifBtn').textContent = '🔔 Notifications enabled ✔';

/* ---------- INIT ---------- */
$('#logDate').value = dkey(new Date());
fillSelects(); renderSettings(); renderAll(); drawTimer();
// refresh at midnight / when tab regains focus
document.addEventListener('visibilitychange', () => { if(!document.hidden){ $('#logDate').value = dkey(new Date()); renderAll(); } });