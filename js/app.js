const CATS=['Study','Work','Personal','Health','Fun'];
const PRI={low:'Low',medium:'Medium',high:'High'};
const MOTTOS=['Small steps still count ✿','You are doing better than you think ☁','One cozy task at a time 🌷','Be gentle with your to-do list 🐾','Rest is part of the plan 🌙'];
const KEY='cozypals.v2',LEGACY_KEY='cozypals.v1',SCHEMA=2;
// Creator contact details for the About & Contact page. The app never sends these; they only open links the user chooses.
const CONTACT={email:'enegartech.products@gmail.com',instagram:'https://www.instagram.com/enegartech/',instagramHandle:'enegartech',telegram:'https://t.me/esupportech',telegramHandle:'esupportech'};

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const addDays=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d);};
const weekStart=k=>{const d=parseKey(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return keyOf(d);};
const fmt=(k,o)=>parseKey(k).toLocaleDateString(undefined,o);
const longDate=k=>fmt(k,{weekday:'long',month:'long',day:'numeric'});
const shortDate=k=>fmt(k,{month:'short',day:'numeric'});
const wdShort=k=>fmt(k,{weekday:'short'});
const wdLong=k=>fmt(k,{weekday:'long'});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const newTask=o=>({id:uid(),desc:'',time:'',done:false,...o});

// Storage: validate everything read back; never overwrite unreadable data silently.
function clean(t){
  if(!t||typeof t.id!=='string'||typeof t.title!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)) return null;
  return{...t,id:t.id,title:t.title.slice(0,80),desc:String(t.desc||'').slice(0,300),date:t.date,
    time:/^\d{2}:\d{2}$/.test(t.time||'')?t.time:'',cat:CATS.includes(t.cat)?t.cat:'Personal',
    pri:['low','medium','high'].includes(t.pri)?t.pri:'medium',done:!!t.done};
}
// Schema v2 is stored under KEY. v1 (LEGACY_KEY) is read once to migrate and is never deleted.
let storageOk=true,storageNotice='';
function parseDB(raw){
  try{
    const d=JSON.parse(raw);
    if(!d||typeof d!=='object'||!Array.isArray(d.tasks)) return null;
    return{...d,schema:SCHEMA,version:undefined,tasks:d.tasks.map(clean).filter(Boolean)};
  }catch(e){return null;}
}
function load(){
  let raw2=null,raw1=null;
  try{raw2=localStorage.getItem(KEY);raw1=localStorage.getItem(LEGACY_KEY);}
  catch(e){storageOk=false;storageNotice='Browser storage is blocked, so changes will not be saved.';}
  if(raw2!==null){
    const d=parseDB(raw2);
    if(d) return d;
    try{localStorage.setItem(KEY+'.unreadable-backup',raw2);}catch(e){}
    storageNotice='Saved data could not be read. A copy was kept in this browser.';
  }
  if(raw1!==null){const d=parseDB(raw1); if(d) return d;} // one-time migration from v1
  return{schema:SCHEMA,tasks:[]};
}
function save(){
  if(!storageOk) return;
  try{localStorage.setItem(KEY,JSON.stringify({...db,schema:SCHEMA,tasks}));}
  catch(e){toast('Browser storage is full or blocked 🥺');}
}

let db=load();
let tasks=db.tasks;
const ui={view:'home',date:keyOf(new Date()),mode:'day',cat:'all',status:'all',q:'',sort:'time',fOpen:false};
const MOTTO=MOTTOS[Math.floor(Math.random()*MOTTOS.length)];

// Companion art. Color variants are used when that animal has them. Otherwise the
// original pose files are used. A failed file tries the idle pose, then the paw badge.
function poseSources(pack,color,poseNum){
  const idle=poseNumber(pack,'idle');
  const nums=[...new Set([poseNum,idle])];
  const srcs=[];
  if(typeof assetHasAnimalColor==='function'&&assetHasAnimalColor(pack,color)){
    nums.forEach(n=>srcs.push(assetAnimalPose(pack,color,n)));
  }
  nums.forEach(n=>srcs.push(`assets/animals/${pack}/pose-${n}.webp`));
  return [...new Set(srcs)];
}
function mountPet(el){
  const pack=el.dataset.pack||Companion.id;
  const color=el.dataset.color||Appearance.companionColorResolved();
  const first=el.dataset.num?Number(el.dataset.num):poseNumber(pack,el.dataset.pose);
  const tries=poseSources(pack,color,first);
  let i=0;
  const img=document.createElement('img');
  img.alt=''; img.decoding='async';
  img.onload=()=>el.classList.add('has-art');
  img.onerror=()=>{i++; next();};
  const next=()=>{
    if(i>=tries.length){el.classList.remove('has-art'); img.remove(); return;}
    img.src=tries[i];
  };
  el.replaceChildren(img);
  next();
}
function paintPets(){ document.querySelectorAll('.pet[data-pose],.pet[data-num]').forEach(mountPet); }
function paintLogos(){
  const src=assetLogo(Appearance.logoColorResolved());
  document.querySelectorAll('[data-logo]').forEach(img=>{
    img.onerror=function(){this.onerror=null;this.src=ASSET_REGISTRY.logoFallback;};
    if(img.getAttribute('src')!==src) img.src=src;
  });
}
function paintIcons(){
  const color=Appearance.iconColorResolved();
  document.querySelectorAll('[data-icon]').forEach(img=>{
    const src=assetIcon(color,img.dataset.icon);
    img.onerror=function(){
      this.onerror=null;
      const fallback=assetIcon('pink',this.dataset.icon);
      if(fallback&&this.getAttribute('src')!==fallback) this.src=fallback;
    };
    if(src&&img.getAttribute('src')!==src) img.src=src;
  });
}
function chooseCompanion(id){
  Companion.set(id);
  render(`[data-companion="${id}"]`);
  toast(I18N.t('companion.chosen',{name:I18N.t('character.'+id)}));
}
function swatchGroup(id,label,current){
  const buttons=COLOR_IDS.map(c=>`<button type="button" class="swatch" data-swatch="${id}:${c}" role="radio" aria-checked="${c===current}" aria-label="${esc(I18N.t('color.'+c))}" style="--swatch:${SWATCH[c]}"></button>`).join('');
  return `<div class="swatches" role="radiogroup" aria-label="${esc(label)}">${buttons}</div><p class="swatch-name">${esc(I18N.t('color.'+current))}</p>`;
}
function syncBlock(key){
  const on=key==='companion'?Appearance.syncCompanion:key==='logo'?Appearance.syncLogo:Appearance.syncIcon;
  const resolved=key==='companion'?Appearance.companionColorResolved():key==='logo'?Appearance.logoColorResolved():Appearance.iconColorResolved();
  const titleKey=key==='companion'?'settings.syncCompanion':key==='logo'?'settings.syncLogo':'settings.syncIcon';
  const title=I18N.t(titleKey);
  return `<div class="sync">
    <div id="sync-${key}-label"><b>${title}</b><small>${I18N.t(on?'settings.match':'settings.override')}</small></div>
    <button type="button" class="switch" role="switch" data-sync="${key}" aria-checked="${on}" aria-labelledby="sync-${key}-label"><span class="switch-ui" aria-hidden="true"></span></button>
  </div>
  ${on?'':swatchGroup(key,title,resolved)}`;
}

// Task helpers
const PRI_RANK={high:0,medium:1,low:2};
const byTime=(a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99')||a.title.localeCompare(b.title);
const SORTS={
  time:byTime,
  priority:(a,b)=>PRI_RANK[a.pri]-PRI_RANK[b.pri]||byTime(a,b),
  status:(a,b)=>Number(a.done)-Number(b.done)||byTime(a,b),
  title:(a,b)=>a.title.localeCompare(b.title)
};
const tasksOn=k=>tasks.filter(t=>t.date===k).sort(SORTS[ui.sort]||byTime);
const matchesQ=t=>{const q=ui.q.trim().toLowerCase();return !q||(t.title+' '+t.desc).toLowerCase().includes(q);};
const passes=t=>(ui.cat==='all'||t.cat===ui.cat)&&(ui.status==='all'||(ui.status==='done')===t.done)&&matchesQ(t);

// Rendering
function render(focus){
  document.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===ui.view;
    b.classList.toggle('active',on);
    if(on) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  $('#main').innerHTML=ui.view==='home'?homeView():ui.view==='about'?aboutView():ui.view==='settings'?settingsView():plannerView();
  paintPets();
  paintLogos();
  paintIcons();
  fillLanguageSelects();
  const el=focus&&$(focus);
  if(el){el.focus(); if(el.type==='search'){const n=el.value.length;el.setSelectionRange(n,n);}}
}
const taskRow=t=>`<article class="task cat-${t.cat.toLowerCase()}${t.done?' done':''}">
  <label class="check"><input type="checkbox" data-toggle="${t.id}" ${t.done?'checked':''} aria-label="Mark ${esc(t.title)} as ${t.done?'not done':'done'}"><span></span></label>
  <div class="task-body">
    <h3>${esc(t.title)}</h3>
    ${t.desc?`<p class="desc">${esc(t.desc)}</p>`:''}
    <div class="chips">
      ${t.time?`<span class="chip time">⏰ ${t.time}</span>`:''}
      <span class="chip">${I18N.t('cat.'+t.cat)}</span>
      <span class="chip pri-${t.pri}">${I18N.t('pri.'+t.pri)}</span>
    </div>
  </div>
  <button class="icon-btn" data-edit="${t.id}" aria-label="Edit ${esc(t.title)}">✎</button>
</article>`;
const empty=(pet,title,text,action='')=>`<div class="empty"><div class="pet pet-md" data-pose="${pet}"></div><h3>${title}</h3><p>${text}</p>${action}</div>`;
const dayEmpty=n=>n?empty('shy','Nothing matches these filters','Try a different search, category, or status.')
  :empty('shy','A fresh, empty day','Plan something for this date, even if it is tiny.','<button class="btn" data-new>+ Add a task</button>');

function homeView(){
  const today=keyOf(new Date());
  const list=tasksOn(today);
  const done=list.filter(t=>t.done).length, total=list.length, left=total-done;
  const pct=total?Math.round(done/total*100):0;
  const h=new Date().getHours();
  const greet=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const ws=weekStart(today);
  const bars=[...Array(7)].map((_,i)=>{
    const k=addDays(ws,i), L=tasksOn(k), d=L.filter(t=>t.done).length;
    const height=L.length?Math.max(8,Math.round(d/L.length*100)):0;
    const label=L.length?`${d} of ${L.length} done`:'Nothing planned';
    return `<div class="bar-col${k===today?' is-today':''}" title="${label}"><div class="bar"><span style="height:${height}%"></span></div><small>${wdShort(k)}</small></div>`;
  }).join('');
  let listHTML;
  if(!tasks.length) listHTML=empty('shy','Your cozy planner is empty','Add a first task above, or open the Planner to plan any date.','<button class="btn" data-view="planner">Open Planner</button>');
  else if(!total) listHTML=empty('shy','Nothing planned today','A quiet day is allowed ✿');
  else listHTML=(done===total?`<div class="banner"><div class="pet pet-sm" data-pose="cheer"></div><div><b>All done for today!</b><br><span class="muted">The turtle is very proud of you 🐢</span></div></div>`:'')+list.map(taskRow).join('');
  return `
  <section class="card tape hero">
    <div class="pet pet-lg" data-pose="cheer"></div>
    <div>
      <p class="eyebrow">${longDate(today)}</p>
      <h1>${greet} ✿</h1>
      <p class="motto">${MOTTO}</p>
    </div>
  </section>
  <section class="stats">
    <div class="card"><b>${done}</b><span>done today</span></div>
    <div class="card"><b>${left}</b><span>left to do</span></div>
    <div class="card"><b>${pct}%</b><span>of today</span></div>
  </section>
  <section class="card">
    <h2>Today</h2>
    <form class="quick" id="quickForm">
      <input name="title" required maxlength="80" placeholder="Quick add for today…" aria-label="Quick add task title">
      <button class="btn" type="submit">+ Add</button>
    </form>
    ${listHTML}
  </section>
  <section class="card">
    <h2>This week</h2>
    <div class="bars">${bars}</div>
  </section>
  <section class="card backup">
    <div><b>Backup</b><p>Your tasks are saved in this browser only. Export a copy now and then, because clearing site data will erase them.</p></div>
    <div class="dates"><button class="btn ghost small" id="exportBtn">Export</button><button class="btn ghost small" id="importBtn">Import</button></div>
  </section>`;
}

function plannerView(){
  const today=keyOf(new Date());
  const isDay=ui.mode==='day';
  const label=isDay?longDate(ui.date):`Week of ${shortDate(weekStart(ui.date)).replace(' ','\u00a0')}`;
  const opts=(list,cur)=>list.map(([v,l])=>`<option value="${v}"${cur===v?' selected':''}>${l}</option>`).join('');
  const catOpts=opts([['all','All'],...CATS.map(c=>[c,c])],ui.cat);
  const statusOpts=opts([['all','All'],['pending','Pending'],['done','Done']],ui.status);
  const sortOpts=opts([['time','Time'],['priority','Priority'],['status','Done last'],['title','Title']],ui.sort);
  const active=ui.cat!=='all'||ui.status!=='all'||ui.sort!=='time';
  const step=isDay?'day':'week';
  let body;
  if(isDay){
    const all=tasksOn(ui.date), list=all.filter(passes);
    const done=all.filter(t=>t.done).length;
    body=`<section class="card${ui.date===today?' today-col':''}">
      <div class="day-head"><h2>${all.length?`${done} of ${all.length} done`:'Schedule'}</h2></div>
      ${list.length?list.map(taskRow).join(''):dayEmpty(all.length)}
    </section>`;
  }else{
    const ws=weekStart(ui.date);
    body=`<div class="week">${[...Array(7)].map((_,i)=>{
      const k=addDays(ws,i), list=tasksOn(k).filter(passes);
      const count=list.length?`<span class="count">${list.length}</span>`:'<span class="muted free">Nothing yet</span>';
      return `<section class="card day-card${k===today?' today-col':''}${list.length?'':' is-empty'}">
        <header class="day-head"><button class="link" data-goto="${k}">${wdLong(k)}<small>${shortDate(k)}</small></button>${count}</header>
        ${list.map(taskRow).join('')}
      </section>`;
    }).join('')}</div>`;
  }
  return `
  <header class="page-head">
    <div><p class="eyebrow">Planner</p><h1>${label}</h1></div>
    <button class="btn" data-new>+ New task</button>
  </header>
  <div class="toolbar">
    <div class="seg" role="group" aria-label="View">
      <button data-mode="day" aria-pressed="${isDay}">Day</button>
      <button data-mode="week" aria-pressed="${!isDay}">Week</button>
    </div>
    <div class="dates">
      <button class="icon-btn" data-shift="-1" aria-label="Previous ${step}">‹</button>
      <input type="date" id="pickDate" value="${ui.date}" aria-label="Pick a date">
      <button class="icon-btn" data-shift="1" aria-label="Next ${step}">›</button>
      <button class="btn ghost small" data-today>Today</button>
    </div>
    <div class="filters">
      <div class="search"><input type="search" id="fSearch" value="${esc(ui.q)}" placeholder="Search tasks…" aria-label="Search tasks by title or description">${ui.q?'<button class="icon-btn" id="clearSearch" aria-label="Clear search">✕</button>':''}</div>
      <button class="btn ghost small" id="fToggle" aria-expanded="${ui.fOpen}" aria-controls="fPanel"${active?' data-active':''}>Filters</button>
      <div class="fpanel${ui.fOpen?' open':''}" id="fPanel">
        <label class="fctl"><span>Category</span><select id="fCat">${catOpts}</select></label>
        <label class="fctl"><span>Status</span><select id="fStatus">${statusOpts}</select></label>
        <label class="fctl"><span>Sort</span><select id="fSort">${sortOpts}</select></label>
      </div>
    </div>
  </div>
  ${body}`;
}

// Task actions
function aboutView(){
  const T=I18N.t;
  const mail=subject=>`mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`;
  return `
  <header class="page-head brand-head">
    <img class="about-logo" data-logo src="assets/brand/planivelle-logo-512.png" width="72" height="72" alt="" decoding="async">
    <div><p class="eyebrow">${T('about.eyebrow')}</p><h1>${T('about.title')}</h1><p class="motto">${T('brand.tagline')}</p></div>
  </header>
  <section class="card tape hero">
    <div class="pet pet-lg" data-pose="wave"></div>
    <div>
      <h2 class="hero-title">${T('about.madeWith')}</h2>
      <p class="motto">${T('about.intro')}</p>
    </div>
  </section>
  <section class="card">
    <h2>${T('about.ideaTitle')}</h2>
    <p class="muted">${T('about.ideaText')}</p>
    <div class="contact-grid">
      <a class="contact-card" href="${mail(T('about.bugSubject'))}">
        <span class="ci" aria-hidden="true"><img data-icon="pencil" alt="" width="40" height="40" decoding="async"></span>
        <span><b>${T('about.reportBug')}</b><small>${CONTACT.email}</small></span>
      </a>
      <a class="contact-card" href="${mail(T('about.featureSubject'))}">
        <span class="ci" aria-hidden="true"><img data-icon="envelope" alt="" width="40" height="40" decoding="async"></span>
        <span><b>${T('about.suggestFeature')}</b><small>${CONTACT.email}</small></span>
      </a>
    </div>
  </section>
  <section class="card">
    <h2>${T('about.connectTitle')}</h2>
    <p class="muted">${T('about.followText')}</p>
    <div class="contact-grid">
      <a class="contact-card" href="${CONTACT.instagram}" target="_blank" rel="noopener noreferrer">
        <span class="ci" aria-hidden="true"><img data-icon="heart" alt="" width="40" height="40" decoding="async"></span>
        <span><b>${T('about.instagram')}</b><small>@${CONTACT.instagramHandle}</small></span>
      </a>
      <a class="contact-card" href="${CONTACT.telegram}" target="_blank" rel="noopener noreferrer">
        <span class="ci" aria-hidden="true"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 6.5h14a1 1 0 0 1 1 1v8.2a1 1 0 0 1-1 1H9l-4 3v-3H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1z"/></svg></span>
        <span><b>${T('about.telegram')}</b><small>@${CONTACT.telegramHandle}</small></span>
      </a>
    </div>
  </section>
  <p class="about-note">${T('about.note')}</p>`;
}
// Category names are stored in English; only the labels shown to the user are translated.
function fillCategoryOptions(){
  $('#taskForm [name=cat]').innerHTML=CATS.map(c=>`<option value="${c}">${I18N.t('cat.'+c)}</option>`).join('');
}
function fillLanguageSelects(){
  const cur=I18N.current;
  const html=I18N.available().map(c=>`<option value="${c}"${c===cur?' selected':''}>${I18N.LANGS[c].name}</option>`).join('');
  document.querySelectorAll('[data-lang-select]').forEach(s=>{s.innerHTML=html;});
}
// Switching language changes labels and direction only. Tasks, backups, and preferences are not touched.
function changeLanguage(code){
  I18N.setLanguage(code);
  I18N.saveLanguage(code);
  I18N.applyStatic();
  fillCategoryOptions();
  fillLanguageSelects();
  render();
}
function settingsView(){
  const T=I18N.t;
  const mode=Appearance.mode;
  const color=Appearance.color;
  const companionColor=Appearance.companionColorResolved();
  const missing=!assetHasAnimalColor(Companion.id,companionColor);
  const lang=I18N.available().map(c=>`<option value="${c}"${c===I18N.current?' selected':''}>${I18N.LANGS[c].name}</option>`).join('');
  const appearIcon=Appearance.resolvedTheme()==='dark'?'moon':'sun';
  return `
  <header class="page-head">
    <div><p class="eyebrow">${T('settings.eyebrow')}</p><h1>${T('settings.title')}</h1></div>
  </header>
  <section class="card settings-card">
    <div class="settings-head"><img class="settings-art" data-icon="${appearIcon}" alt="" width="42" height="42" decoding="async"><div><h2>${T('settings.appearance')}</h2><p class="muted">${T('settings.appearanceHelp')}</p></div></div>
    <div class="seg" role="group" aria-label="${esc(T('settings.appearance'))}">
      <button type="button" data-appear="light" aria-pressed="${mode==='light'}">${T('settings.light')}</button>
      <button type="button" data-appear="dark" aria-pressed="${mode==='dark'}">${T('settings.dark')}</button>
      <button type="button" data-appear="system" aria-pressed="${mode==='system'}">${T('settings.system')}</button>
    </div>
    <h3 class="settings-label">${T('settings.themeColor')}</h3>
    <p class="muted">${T('settings.themeColorHelp')}</p>
    ${swatchGroup('theme',T('settings.themeColor'),color)}
  </section>
  <section class="card settings-card">
    <div class="settings-head"><img class="settings-art" data-icon="heart" alt="" width="42" height="42" decoding="async"><div><h2>${T('settings.personalization')}</h2><p class="muted">${T('companion.intro')}</p></div></div>
    <h3 class="settings-label">${T('settings.companion')}</h3>
    <div class="settings-preview"><span class="pet pet-md" data-pose="wave"></span><div><b>${T('character.'+Companion.id)}</b><p class="muted">${T('color.'+companionColor)}</p></div></div>
    <div class="companion-grid" role="group" aria-label="${esc(T('companion.title'))}">
      ${CHARACTERS.map(c=>{
        const has=assetHasAnimalColor(c.id,companionColor);
        return `<button type="button" class="companion-card${has?'':' is-missing'}" data-companion="${c.id}" aria-pressed="${c.id===Companion.id}"><span class="pet pet-card" data-pose="idle" data-pack="${c.id}"></span><span>${T('character.'+c.id)}</span>${has?'':`<small>${T('settings.noMatch')}</small>`}</button>`;
      }).join('')}
    </div>
    ${syncBlock('companion')}
    ${missing?`<p class="muted settings-note">${T('settings.missingArt')}</p>`:''}
    <div class="settings-preview"><img class="logo-preview" data-logo src="${esc(assetLogo(Appearance.logoColorResolved()))}" alt="" width="72" height="72" decoding="async"></div>
    ${syncBlock('logo')}
    ${syncBlock('icon')}
  </section>
  <section class="card settings-card">
    <div class="settings-head"><img class="settings-art" data-icon="notepad" alt="" width="42" height="42" decoding="async"><div><h2>${T('settings.language')}</h2><p class="muted">${T('settings.languageHelp')}</p></div></div>
    <label class="fctl"><span>${T('lang.label')}</span><select data-lang-select aria-label="${esc(T('lang.label'))}">${lang}</select></label>
  </section>`;
}
function toggle(id){
  const t=tasks.find(x=>x.id===id); if(!t) return;
  t.done=!t.done; save(); render(`[data-toggle="${id}"]`);
  toast(t.done?'One down, nice work! ✿':'Back on the list 🌙');
}
function openDialog(t){
  const form=$('#taskForm');
  form.reset();
  const d=t||{id:'',title:'',desc:'',date:ui.date,time:'',cat:'Personal',pri:'medium'};
  form.elements.tid.value=d.id;
  form.elements.title.value=d.title;
  form.elements.desc.value=d.desc;
  form.elements.date.value=d.date;
  form.elements.time.value=d.time;
  form.elements.cat.value=d.cat;
  form.elements.pri.value=d.pri;
  $('#dlgTitle').textContent=I18N.t(t?'dialog.editTask':'dialog.newTask');
  $('#delBtn').hidden=!t;
  $('#taskDlg').showModal();
  form.elements.title.focus();
}
function saveTask(){
  const f=new FormData($('#taskForm'));
  const data={title:f.get('title').trim(),desc:f.get('desc').trim(),date:f.get('date'),time:f.get('time'),cat:f.get('cat'),pri:f.get('pri')};
  if(!data.title||!data.date) return;
  const existing=tasks.find(t=>t.id===f.get('tid'));
  if(existing) Object.assign(existing,data); else tasks.push(newTask(data));
  save();
  $('#taskDlg').close();
  ui.date=data.date;
  render();
  toast(existing?'Changes saved ✿':`Saved for ${shortDate(data.date)} 🌷`);
}
function exportData(){
  const blob=new Blob([JSON.stringify({...db,app:'Planivelle',schema:SCHEMA,tasks},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=Object.assign(document.createElement('a'),{href:url,download:`planivelle-backup-${keyOf(new Date())}.json`});
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Backup downloaded 🌷');
}
function importData(file){
  const reader=new FileReader();
  reader.onload=()=>{
    let data=null;
    try{data=JSON.parse(reader.result);}catch(e){}
    if(!data||!Array.isArray(data.tasks)){toast("That file doesn't look like a Planivelle backup 🥺");return;}
    const version=data.schema??data.version??1; // v1 backups have no schema field
    if(version>SCHEMA){toast('This backup is from a newer Planivelle version 🌱');return;}
    const incoming=data.tasks.map(clean).filter(Boolean);
    const skipped=data.tasks.length-incoming.length;
    const ok=confirm(`Restore this backup?\n\nYour ${tasks.length} current tasks will be replaced with ${incoming.length} from the file${skipped?` (${skipped} unreadable entries skipped)`:''}.\n\nA copy of your current data is kept in this browser first, so it can be recovered.`);
    if(!ok) return;
    try{const raw=localStorage.getItem(KEY); if(raw!==null) localStorage.setItem(KEY+'.before-import',raw);}catch(e){}
    db={...data,schema:SCHEMA,version:undefined,tasks:incoming};
    tasks=incoming; save(); render(); toast(`Backup restored: ${incoming.length} ${incoming.length===1?'task':'tasks'} ✿`);
  };
  reader.readAsText(file);
}

let toastTimer;
function toast(msg,action){
  const el=$('#toast');
  el.replaceChildren(msg);
  if(action){
    const b=document.createElement('button');
    b.className='btn small toast-btn';
    b.textContent=action.label;
    b.onclick=()=>{el.classList.remove('show');action.run();};
    el.append(' ',b);
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),action?6000:2400);
}

// Events (delegated)
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-view],[data-mode],[data-shift],[data-today],[data-goto],[data-edit],[data-new],#exportBtn,#importBtn,#clearSearch,#fToggle,[data-companion],[data-appear],[data-swatch],[data-sync]');
  if(!el) return;
  if(el.dataset.view){ui.view=el.dataset.view;render();}
  else if(el.dataset.mode){ui.mode=el.dataset.mode;render();}
  else if(el.dataset.shift){ui.date=addDays(ui.date,Number(el.dataset.shift)*(ui.mode==='day'?1:7));render();}
  else if(el.hasAttribute('data-today')){ui.date=keyOf(new Date());render();}
  else if(el.dataset.goto){ui.date=el.dataset.goto;ui.mode='day';render();}
  else if(el.dataset.edit){openDialog(tasks.find(t=>t.id===el.dataset.edit));}
  else if(el.hasAttribute('data-new')){openDialog(null);}
  else if(el.dataset.appear){Appearance.setMode(el.dataset.appear);render(`[data-appear="${el.dataset.appear}"]`);}
  else if(el.dataset.swatch){
    const parts=el.dataset.swatch.split(':');
    if(parts[0]==='theme') Appearance.setColor(parts[1]);
    else Appearance.setOverride(parts[0],parts[1]);
    render(`[data-swatch="${el.dataset.swatch}"]`);
  }
  else if(el.dataset.sync){
    const key=el.dataset.sync;
    const on=el.getAttribute('aria-checked')==='true';
    Appearance.setSync(key,!on);
    render(`[data-sync="${key}"]`);
  }
  else if(el.id==='exportBtn'){exportData();}
  else if(el.id==='importBtn'){$('#importFile').click();}
  else if(el.id==='clearSearch'){ui.q='';render('#fSearch');}
  else if(el.id==='fToggle'){ui.fOpen=!ui.fOpen;render('#fToggle');}
  else if(el.hasAttribute('data-companion')){chooseCompanion(el.dataset.companion);}
});
document.addEventListener('keydown',e=>{
  const key=e.key;
  if(key!=='ArrowRight'&&key!=='ArrowLeft'&&key!=='ArrowUp'&&key!=='ArrowDown') return;
  const sw=e.target.closest('.swatch');
  const group=sw?sw.parentElement:null;
  if(!group) return;
  const items=[...group.querySelectorAll('.swatch')];
  const i=items.indexOf(sw);
  if(i<0) return;
  const dir=(key==='ArrowRight'||key==='ArrowDown')?1:-1;
  e.preventDefault();
  items[(i+dir+items.length)%items.length].click();
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.hasAttribute('data-lang-select')){changeLanguage(t.value);}
  else if(t.id==='pickDate'){if(t.value){ui.date=t.value;render('#pickDate');}}
  else if(t.id==='fCat'){ui.cat=t.value;render('#fCat');}
  else if(t.id==='fStatus'){ui.status=t.value;render('#fStatus');}
  else if(t.id==='fSort'){ui.sort=t.value;render('#fSort');}
  else if(t.dataset.toggle){toggle(t.dataset.toggle);}
  else if(t.id==='importFile'){if(t.files[0]) importData(t.files[0]);t.value='';}
});
document.addEventListener('input',e=>{
  if(e.target.id==='fSearch'){ui.q=e.target.value;render('#fSearch');}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target;
  if(f.id==='quickForm'){
    const title=f.elements.title.value.trim();
    if(!title) return;
    tasks.push(newTask({title,date:keyOf(new Date()),cat:'Personal',pri:'medium'}));
    save(); render('#quickForm input'); toast('Added to today ✿');
  }else if(f.id==='taskForm'){saveTask();}
});

$('#cancelBtn').onclick=()=>$('#taskDlg').close();
$('#delBtn').onclick=()=>{
  const id=$('#taskForm').elements.tid.value;
  const i=tasks.findIndex(x=>x.id===id);
  if(i<0||!confirm(`Delete "${tasks[i].title}"?`)) return;
  const [gone]=tasks.splice(i,1);
  save(); $('#taskDlg').close(); render();
  toast('Task deleted 🍃',{label:'Undo',run:()=>{tasks.splice(Math.min(i,tasks.length),0,gone);save();render();toast('Task restored ✿');}});
};
const appearanceWasSaved=Appearance.load();
Appearance.apply();
if(!appearanceWasSaved) Appearance.save();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{
  if(Appearance.mode!=='system') return;
  Appearance.apply();
  paintPets();
  paintLogos();
  paintIcons();
});
I18N.initLanguage();
I18N.applyStatic();
fillCategoryOptions();
fillLanguageSelects();
try{if(storageOk&&localStorage.getItem(KEY)===null) save();}catch(e){}
if(storageNotice) setTimeout(()=>toast(storageNotice),600);
render();
