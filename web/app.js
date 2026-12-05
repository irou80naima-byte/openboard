const statuses = ['Backlog', 'To Do', 'In Progress', 'Done'];
const seed = [
  { id:'WEB-1', title:'Dark mode for the blog', status:'Backlog', type:'Feature', priority:'No priority', labels:['Design'], module:'Blog' },
  { id:'WEB-2', title:'Newsletter sign-up form', status:'Backlog', type:'Feature', priority:'Low', labels:[], module:'Blog' },
  { id:'WEB-3', title:'Write a post about the move to Rust', status:'Backlog', type:'Task', priority:'No priority', labels:['Content'], module:'Blog' },
  { id:'WEB-4', title:'Fix the HTTPS redirect loop', status:'To Do', type:'Bug', priority:'Urgent', labels:['Bug'], module:'Launch' },
  { id:'WEB-5', title:'Draft three case studies', status:'To Do', type:'Task', priority:'Medium', labels:['Content'], module:'Portfolio' },
  { id:'WEB-6', title:'Compress hero images', status:'To Do', type:'Improvement', priority:'Low', labels:[], module:'Launch' },
  { id:'WEB-7', title:'Write the About page', status:'In Progress', type:'Task', priority:'High', labels:['Content'], module:'Launch', notes:'Short bio, photo, and links to past work.' },
  { id:'WEB-8', title:'Pick a font pairing', status:'Done', type:'Task', priority:'No priority', labels:['Design'], module:'Launch' },
  { id:'WEB-9', title:'Sketch the homepage layout', status:'Done', type:'Feature', priority:'No priority', labels:['Design','Content'], module:'Launch' }
];
const $ = (s) => document.querySelector(s);
const safe = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let items; try { items = JSON.parse(localStorage.getItem('openboard-web-preview')) || seed; } catch { items = seed; }
let selected = null, query = '', listMode = false, dragged = null;
function save(){ localStorage.setItem('openboard-web-preview', JSON.stringify(items)); render(); }
function toast(message){ const el=$('#toast'); el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),1800); }
function openDialog(status='Backlog'){ $('#taskStatus').innerHTML=statuses.map(s=>`<option ${s===status?'selected':''}>${s}</option>`).join(''); $('#taskDialog').showModal(); $('#taskTitle').focus(); }
function render(){
  const board=$('#board');
  board.innerHTML=statuses.map(status=>{ const visible=items.filter(x=>x.status===status && (!query || JSON.stringify(x).toLowerCase().includes(query))); return `<section class="lane"><header class="lane-head"><i class="lane-status ${status.toLowerCase().replaceAll(' ','-')}"></i><strong>${status}</strong><span class="count">${visible.length}</span><button class="lane-menu" aria-label="Column menu">···</button></header><div class="lane-cards" data-status="${status}">${visible.map(x=>`<article class="task-card ${selected===x.id?'selected':''}" draggable="true" data-id="${x.id}"><div class="card-top"><span class="type-icon">${x.type==='Bug'?'⚑':x.type==='Feature'?'✦':'☑'}</span><span>${x.id}</span></div><h3 class="card-title">${safe(x.title)}</h3><div class="card-footer">${x.priority!=='No priority'?`<span class="chip priority">▥ ${safe(x.priority)}</span>`:''}${(x.labels||[]).map(label=>`<span class="chip"><i class="dot ${label==='Content'?'teal':''}"></i>${safe(label)}</span>`).join('')}<span class="chip">⬡ ${safe(x.module||'')}</span></div></article>`).join('')}<button class="add-card" data-status="${status}">＋ Add work item</button></div></section>`; }).join('');
  board.classList.toggle('hidden',listMode); $('#listView').classList.toggle('hidden',!listMode);
  if(listMode) $('#listView').innerHTML=`<table><thead><tr><th>Work item</th><th>Status</th><th>Priority</th></tr></thead><tbody>${items.filter(x=>!query||JSON.stringify(x).toLowerCase().includes(query)).map(x=>`<tr data-id="${x.id}"><td><b>${x.id}</b> &nbsp; ${safe(x.title)}</td><td>${safe(x.status)}</td><td>${safe(x.priority)}</td></tr>`).join('')}</tbody></table>`;
  document.querySelectorAll('.task-card').forEach(card=>{card.onclick=()=>{selected=card.dataset.id;render();};card.ondragstart=()=>{dragged=card.dataset.id;};});
  document.querySelectorAll('.lane-cards').forEach(lane=>{lane.ondragover=e=>e.preventDefault();lane.ondrop=()=>{const item=items.find(x=>x.id===dragged);if(item){item.status=lane.dataset.status;dragged=null;save();}};});
  document.querySelectorAll('.add-card').forEach(button=>button.onclick=()=>openDialog(button.dataset.status));
  document.querySelectorAll('tr[data-id]').forEach(row=>row.onclick=()=>{selected=row.dataset.id;render();});
  renderDetails();
}
function renderDetails(){ const panel=$('#detailPanel'), item=items.find(x=>x.id===selected); if(!item){panel.classList.add('hidden');panel.innerHTML='';return;} panel.classList.remove('hidden'); panel.innerHTML=`<div class="detail-head"><div><span class="eyebrow">WORK ITEM</span><div class="detail-id">${item.id}</div></div><button class="detail-close" aria-label="Close details">×</button></div><input class="detail-title" aria-label="Title" value="${safe(item.title)}"><div class="detail-card">${[['Status',statuses],['Type',['Task','Feature','Improvement','Bug']],['Priority',['Urgent','High','Medium','Low','No priority']],['Module',['Launch','Portfolio','Blog']]].map(([key,options])=>`<label class="property-row"><span>${key}</span><select data-key="${key.toLowerCase()}">${options.map(value=>`<option ${item[key.toLowerCase()]===value?'selected':''}>${value}</option>`).join('')}</select></label>`).join('')}</div><div class="detail-card"><b>Notes</b><textarea class="notes-area" placeholder="Add a description…">${safe(item.notes||'')}</textarea></div><button class="delete-button">Delete work item</button>`;
  panel.querySelector('.detail-close').onclick=()=>{selected=null;render();}; panel.querySelector('.detail-title').onchange=e=>{item.title=e.target.value.trim()||item.title;save();}; panel.querySelectorAll('select').forEach(el=>el.onchange=()=>{item[el.dataset.key]=el.value;save();}); panel.querySelector('.notes-area').onchange=e=>{item.notes=e.target.value;save();}; panel.querySelector('.delete-button').onclick=()=>{items=items.filter(x=>x.id!==item.id);selected=null;save();toast('Work item deleted');};
}
$('#addTask').onclick=()=>openDialog(); $('#search').oninput=e=>{query=e.target.value.toLowerCase().trim();render();};
$('#viewToggle').onclick=()=>{listMode=!listMode;$('#viewToggle').innerHTML=listMode?'☷ &nbsp;List <span>⌄</span>':'▥ &nbsp;Kanban <span>⌄</span>';render();};
$('#themeBtn').onclick=()=>document.body.classList.toggle('dark'); $('#filterBtn').onclick=()=>toast('Filters will be added in a later build'); $('#shareBtn').onclick=()=>toast('Project sharing is planned for a later build');
$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('mobile-open'); $('#collapse').onclick=()=>$('#sidebar').classList.toggle('collapsed');
$('#closeDialog').onclick=()=>$('#taskDialog').close(); $('#cancelDialog').onclick=()=>$('#taskDialog').close();
$('#taskForm').onsubmit=e=>{e.preventDefault();const title=$('#taskTitle').value.trim();if(!title)return;const next=Math.max(0,...items.map(x=>Number(x.id.split('-')[1])||0))+1;items.push({id:`WEB-${next}`,title,status:$('#taskStatus').value,type:$('#taskType').value,priority:$('#taskPriority').value,labels:[],module:'Launch'});$('#taskForm').reset();$('#taskDialog').close();save();toast('Work item created');};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').focus();}if(e.key==='Escape'&&selected){selected=null;render();}}); render();
