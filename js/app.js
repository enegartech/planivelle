const CATS=['Study','Work','Personal','Health','Fun'];
const MOTTO_I=Math.floor(Math.random()*5);
const KEY='cozypals.v2',LEGACY_KEY='cozypals.v1',SCHEMA=2;
// Creator contact details for the About & Contact page. The app never sends these; they only open links the user chooses.
const CONTACT={email:'enegartech.products@gmail.com',instagram:'https://www.instagram.com/enegartech/',instagramHandle:'enegartech',telegram:'https://t.me/esupportech',telegramHandle:'esupportech'};

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);};
const addDays=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d);};
let persianCalendar=true;
try{new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric'}).format(new Date());}
catch(e){persianCalendar=false;}
const isPersian=()=>persianCalendar&&I18N.current==='fa';
const weekStartsSaturday=()=>I18N.current==='fa'||I18N.current==='ar';
const weekStart=k=>{const d=parseKey(k);const back=weekStartsSaturday()?1:6;d.setDate(d.getDate()-((d.getDay()+back)%7));return keyOf(d);};
const monthStart=k=>{const d=parseKey(k);return keyOf(new Date(d.getFullYear(),d.getMonth(),1));};
const faParts=date=>{
  const bag={};
  new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date).forEach(p=>{if(p.type!=='literal') bag[p.type]=p.value;});
  return {y:+bag.year,m:+bag.month,d:+bag.day};
};
const persianMonthKeys=k=>{
  const target=faParts(parseKey(k));
  const d=parseKey(k);
  while(faParts(d).d!==1) d.setDate(d.getDate()-1);
  const keys=[];
  for(;;){
    const p=faParts(d);
    if(p.y!==target.y||p.m!==target.m) break;
    keys.push(keyOf(new Date(d.getTime())));
    d.setDate(d.getDate()+1);
  }
  return keys;
};
const addMonths=(k,n)=>{
  if(isPersian()&&n){
    const want=faParts(parseKey(k)).d;
    const d=parseKey(k);
    d.setDate(d.getDate()-(want-1));
    let left=n;
    const dir=n>0?1:-1;
    while(left){
      d.setDate(d.getDate()+dir);
      if(faParts(d).d===1) left-=dir;
    }
    const keys=persianMonthKeys(keyOf(d));
    return keys[Math.min(want,keys.length)-1];
  }
  const d=parseKey(k), day=d.getDate();
  const t=new Date(d.getFullYear(),d.getMonth()+n,1);
  const last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();
  t.setDate(Math.min(day,last));
  return keyOf(t);
};
const monthTitle=k=>I18N.fmtDate(parseKey(isPersian()?persianMonthKeys(k)[0]:monthStart(k)),{month:'long',year:'numeric'});
const yearTitle=k=>I18N.fmtDate(parseKey(k),{year:'numeric'});
const weekdayLabels=()=>{
  const base=weekStartsSaturday()?new Date(2024,0,6):new Date(2024,0,1);
  return [...Array(7)].map((_,i)=>I18N.fmtDate(new Date(base.getFullYear(),base.getMonth(),base.getDate()+i),{weekday:'short'}));
};
const fmt=(k,o)=>I18N.fmtDate(parseKey(k),o);
const T=(key,vars)=>I18N.t(key,vars);
const N=n=>typeof I18N.n==='function'?I18N.n(n):String(n);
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
  catch(e){storageOk=false;storageNotice='toast.storageBlocked';}
  if(raw2!==null){
    const d=parseDB(raw2);
    if(d) return d;
    try{localStorage.setItem(KEY+'.unreadable-backup',raw2);}catch(e){}
    storageNotice='toast.unreadable';
  }
  if(raw1!==null){const d=parseDB(raw1); if(d) return d;} // one-time migration from v1
  return{schema:SCHEMA,tasks:[]};
}
function save(){
  if(!storageOk) return;
  try{localStorage.setItem(KEY,JSON.stringify({...db,schema:SCHEMA,tasks}));}
  catch(e){toast(T('toast.storageFull'));}
}

let db=load();
let tasks=db.tasks;
const ui={view:'home',date:keyOf(new Date()),mode:'day',cat:'all',status:'all',q:'',sort:'time',fOpen:false};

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
  document.querySelectorAll('img[data-icon]').forEach(img=>{
    const src=typeof assetIcon==='function'?assetIcon(color,img.dataset.icon):'';
    img.onload=()=>img.classList.add('is-on');
    img.onerror=function(){
      const fallback=typeof assetIcon==='function'?assetIcon('pink',this.dataset.icon):'';
      if(fallback&&this.getAttribute('src')!==fallback){this.src=fallback;return;}
      this.classList.remove('is-on');
      this.removeAttribute('src');
    };
    if(src&&img.getAttribute('src')!==src) img.src=src;
    else if(img.complete&&img.naturalWidth) img.classList.add('is-on');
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
  enhanceSelects(document);
  if(ui.view!=='planner') searchOpen=false;
  const el=focus&&$(focus);
  if(el){
    const target=el.matches('select[data-menu]')?el.parentElement.querySelector('.menu-btn'):el;
    if(target) target.focus();
    if(el.id==='fSearch'){const n=el.value.length;el.setSelectionRange(n,n);}
  }
  syncSearchList();
}
const taskRow=t=>`<article class="task cat-${t.cat.toLowerCase()}${t.done?' done':''}">
  <label class="check"><input type="checkbox" data-toggle="${t.id}" ${t.done?'checked':''} aria-label="${esc(T(t.done?'task.markNotDone':'task.markDone',{title:t.title}))}"><span></span></label>
  <div class="task-body">
    <h3>${esc(t.title)}</h3>
    ${t.desc?`<p class="desc">${esc(t.desc)}</p>`:''}
    <div class="chips">
      ${t.time?`<span class="chip time">⏰ ${esc(I18N.fmtTime(t.time))}</span>`:''}
      <span class="chip">${T('cat.'+t.cat)}</span>
      <span class="chip pri-${t.pri}">${T('pri.'+t.pri)}</span>
    </div>
  </div>
  <button class="icon-btn" data-edit="${t.id}" aria-label="${esc(T('task.edit',{title:t.title}))}">✎</button>
</article>`;
const empty=(pet,title,text,action='')=>`<div class="empty"><div class="pet pet-md" data-pose="${pet}"></div><h3>${title}</h3><p>${text}</p>${action}</div>`;
const dayEmpty=n=>n?empty('shy',T('planner.filterTitle'),T('planner.filterText'))
  :empty('shy',T('planner.freshTitle'),T('planner.freshText'),`<button class="btn" data-new>${T('planner.addTask')}</button>`);

function homeView(){
  const today=keyOf(new Date());
  const list=tasksOn(today);
  const done=list.filter(t=>t.done).length, total=list.length, left=total-done;
  const pct=total?Math.round(done/total*100):0;
  const h=new Date().getHours();
  const greet=h<12?T('home.morning'):h<18?T('home.afternoon'):T('home.evening');
  const ws=weekStart(today);
  const bars=[...Array(7)].map((_,i)=>{
    const k=addDays(ws,i), L=tasksOn(k), d=L.filter(t=>t.done).length;
    const height=L.length?Math.max(8,Math.round(d/L.length*100)):0;
    const label=L.length?T('home.barDone',{done:N(d),total:N(L.length)}):T('home.barEmpty');
    return `<div class="bar-col${k===today?' is-today':''}" title="${esc(label)}"><div class="bar"><span style="height:${height}%"></span></div><small>${wdShort(k)}</small></div>`;
  }).join('');
  let listHTML;
  if(!tasks.length) listHTML=empty('shy',T('home.emptyTitle'),T('home.emptyText'),`<button class="btn" data-view="planner">${T('home.openPlanner')}</button>`);
  else if(!total) listHTML=empty('shy',T('home.quietTitle'),T('home.quietText'));
  else listHTML=(done===total?`<div class="banner"><div class="pet pet-sm" data-pose="cheer"></div><div><b>${T('home.allDone')}</b><br><span class="muted">${T('home.proud')}</span></div></div>`:'')+list.map(taskRow).join('');
  return `
  <section class="card tape hero">
    <div class="pet pet-lg" data-pose="cheer"></div>
    <div>
      <p class="eyebrow">${longDate(today)}</p>
      <h1>${greet}</h1>
      <p class="motto">${T('motto.'+MOTTO_I)}</p>
    </div>
  </section>
  <section class="stats">
    <div class="card"><b>${N(done)}</b><span>${T('home.doneToday')}</span></div>
    <div class="card"><b>${N(left)}</b><span>${T('home.left')}</span></div>
    <div class="card"><b>${N(pct)}%</b><span>${T('home.ofToday')}</span></div>
  </section>
  <section class="card">
    <h2>${T('home.today')}</h2>
    <form class="quick" id="quickForm">
      <input name="title" required maxlength="80" placeholder="${esc(T('home.quickPlaceholder'))}" aria-label="${esc(T('home.quickLabel'))}">
      <button class="btn" type="submit">${T('home.add')}</button>
    </form>
    ${listHTML}
  </section>
  <section class="card">
    <h2>${T('home.week')}</h2>
    <div class="bars">${bars}</div>
  </section>
  <section class="card backup">
    <div><b>${T('home.backup')}</b><p>${T('home.backupHelp')}</p></div>
    <div class="dates"><button class="btn ghost small" id="exportBtn">${T('home.export')}</button><button class="btn ghost small" id="importBtn">${T('home.import')}</button></div>
  </section>`;
}

function plannerBody(today){
  if(ui.mode==='day'){
    const all=tasksOn(ui.date), list=all.filter(passes);
    const done=all.filter(t=>t.done).length;
    return `<section class="card${ui.date===today?' today-col':''}">
      <div class="day-head"><h2>${all.length?T('planner.progress',{done:N(done),total:N(all.length)}):T('planner.schedule')}</h2></div>
      ${list.length?list.map(taskRow).join(''):dayEmpty(all.length)}
    </section>`;
  }
  if(ui.mode==='week'){
    const ws=weekStart(ui.date);
    return `<div class="week">${[...Array(7)].map((_,i)=>{
      const k=addDays(ws,i), list=tasksOn(k).filter(passes);
      const count=list.length?`<span class="count">${N(list.length)}</span>`:`<span class="muted free">${T('planner.nothingYet')}</span>`;
      return `<section class="card day-card${k===today?' today-col':''}${list.length?'':' is-empty'}">
        <header class="day-head"><button class="link" data-goto="${k}">${wdLong(k)}<small>${shortDate(k)}</small></button>${count}</header>
        ${list.map(taskRow).join('')}
      </section>`;
    }).join('')}</div>`;
  }
  if(ui.mode==='year'){
    const y=parseKey(ui.date).getFullYear();
    const spans=isPersian()?(()=>{
      const anchor=persianMonthKeys(ui.date)[0];
      const farvardin=addMonths(anchor,1-faParts(parseKey(anchor)).m);
      return [...Array(12)].map((_,m)=>persianMonthKeys(addMonths(farvardin,m)));
    })():null;
    return `<div class="year">${[...Array(12)].map((_,m)=>{
      const first=spans?spans[m][0]:keyOf(new Date(y,m,1));
      const next=spans?addDays(spans[m][spans[m].length-1],1):keyOf(new Date(y,m+1,1));
      const list=tasks.filter(t=>t.date>=first&&t.date<next&&passes(t));
      const done=list.filter(t=>t.done).length;
      const pct=list.length?Math.round(done/list.length*100):0;
      const name=I18N.fmtDate(parseKey(first),{month:'long'});
      const selected=isPersian()?faParts(parseKey(ui.date)).m===m+1:parseKey(ui.date).getMonth()===m;
      const isNow=isPersian()?faParts(parseKey(today)).y===faParts(parseKey(first)).y&&faParts(parseKey(today)).m===m+1:today.slice(0,7)===first.slice(0,7);
      return `<button type="button" class="year-month${selected?' is-selected':''}${isNow?' is-today':''}" data-goto="${first}" data-zoom="month">
        <span class="year-name">${esc(name)}</span>
        <b>${list.length?T('planner.progress',{done:N(done),total:N(list.length)}):T('planner.nothingYet')}</b>
        <span class="year-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
      </button>`;
    }).join('')}</div>`;
  }
  const inMonth=isPersian()?new Set(persianMonthKeys(ui.date)):null;
  const start=weekStart(isPersian()?[...inMonth][0]:monthStart(ui.date));
  const month=parseKey(monthStart(ui.date)).getMonth();
  const heads=weekdayLabels().map(n=>`<div class="month-dow">${esc(n)}</div>`).join('');
  const cells=[...Array(42)].map((_,i)=>{
    const k=addDays(start,i);
    const d=parseKey(k);
    const list=tasksOn(k).filter(passes);
    const titles=list.slice(0,2).map(t=>`<span class="cal-task cat-${t.cat.toLowerCase()}">${esc(t.title)}</span>`).join('');
    const more=list.length>2?`<span class="cal-more">+${N(list.length-2)}</span>`:'';
    const dots=list.slice(0,4).map(t=>`<i class="cat-${t.cat.toLowerCase()}"></i>`).join('');
    const cls=['cal-day'];
    if(isPersian()?!inMonth.has(k):d.getMonth()!==month) cls.push('is-out');
    if(k===today) cls.push('is-today');
    if(k===ui.date) cls.push('is-selected');
    const dayNum=isPersian()?faParts(d).d:d.getDate();
    return `<button type="button" class="${cls.join(' ')}" data-goto="${k}">
      <span class="cal-num">${N(dayNum)}</span>
      <span class="cal-dots">${dots}</span>
      ${titles}${more}
    </button>`;
  }).join('');
  return `<div class="month">${heads}${cells}</div>`;
}
function plannerView(){
  const today=keyOf(new Date());
  const stepKey=ui.mode==='day'?'planner.stepDay':ui.mode==='week'?'planner.stepWeek':ui.mode==='year'?'planner.stepYear':'planner.stepMonth';
  const label=ui.mode==='day'?longDate(ui.date)
    :ui.mode==='week'?T('planner.weekOf',{date:shortDate(weekStart(ui.date)).replace(' ','\u00a0')})
    :ui.mode==='year'?yearTitle(ui.date)
    :monthTitle(ui.date);
  const opts=(list,cur)=>list.map(([v,l])=>`<option value="${v}"${cur===v?' selected':''}>${l}</option>`).join('');
  const catOpts=opts([['all',T('planner.all')],...CATS.map(c=>[c,T('cat.'+c)])],ui.cat);
  const statusOpts=opts([['all',T('planner.all')],['pending',T('planner.pending')],['done',T('planner.done')]],ui.status);
  const sortOpts=opts([['time',T('planner.sortTime')],['priority',T('planner.sortPriority')],['status',T('planner.sortStatus')],['title',T('planner.sortTitle')]],ui.sort);
  const active=ui.cat!=='all'||ui.status!=='all'||ui.sort!=='time';
  const modes=[['day','planner.day'],['week','planner.week'],['month','planner.month'],['year','planner.year']];
  const body=plannerBody(today);
  return `
  <header class="page-head">
    <div><p class="eyebrow">${T('planner.eyebrow')}</p><h1>${label}</h1></div>
    <button class="btn" data-new>${T('planner.newTask')}</button>
  </header>
  <div class="toolbar">
    <div class="toolbar-top">
    <div class="seg view-seg" role="group" aria-label="${esc(T('planner.view'))}">
      ${modes.map(([id,key])=>`<button data-mode="${id}" aria-pressed="${ui.mode===id}">${T(key)}</button>`).join('')}
    </div>
    <div class="dates">
      <button class="icon-btn" data-shift="-1" aria-label="${esc(T('planner.prev',{step:T(stepKey)}))}">‹</button>
      <input type="date" id="pickDate" value="${ui.date}" aria-label="${esc(T('planner.pickDate'))}">
      <button class="icon-btn" data-shift="1" aria-label="${esc(T('planner.next',{step:T(stepKey)}))}">›</button>
      <button class="btn ghost small" data-today>${T('planner.today')}</button>
    </div>
    </div>
    <div class="filters">
      <div class="search"><input type="text" id="fSearch" value="${esc(ui.q)}" placeholder="${esc(T('planner.searchPlaceholder'))}" aria-label="${esc(T('planner.searchLabel'))}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="searchList" enterkeyhint="search"><div class="search-list menu-list" id="searchList" role="listbox" hidden></div>${ui.q?`<button class="icon-btn" id="clearSearch" aria-label="${esc(T('planner.clearSearch'))}">✕</button>`:''}</div>
      <button class="btn ghost small" id="fToggle" aria-expanded="${ui.fOpen}" aria-controls="fPanel"${active?' data-active':''}>${T('planner.filters')}</button>
      <div class="fpanel${ui.fOpen?' open':''}" id="fPanel">
        <label class="fctl"><span>${T('planner.category')}</span><select id="fCat">${catOpts}</select></label>
        <label class="fctl"><span>${T('planner.status')}</span><select id="fStatus">${statusOpts}</select></label>
        <label class="fctl"><span>${T('planner.sort')}</span><select id="fSort">${sortOpts}</select></label>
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
        <span class="ci" aria-hidden="true"><img data-icon="bell" alt="" width="40" height="40" decoding="async"></span>
        <span><b>${T('about.telegram')}</b><small>@${CONTACT.telegramHandle}</small></span>
      </a>
    </div>
  </section>
  <p class="about-note">${T('about.note')}</p>`;
}
// Category names are stored in English; only the labels shown to the user are translated.
function fillCategoryOptions(){
  const sel=$('#taskForm [name=cat]');
  if(!sel) return;
  const current=sel.value;
  sel.innerHTML=CATS.map(c=>`<option value="${c}">${I18N.t('cat.'+c)}</option>`).join('');
  if(current) sel.value=current;
  enhanceSelect(sel);
}
function fillLanguageSelects(){
  const cur=I18N.current;
  const html=I18N.available().map(c=>`<option value="${c}"${c===cur?' selected':''}>${I18N.LANGS[c].name}</option>`).join('');
  document.querySelectorAll('[data-lang-select]').forEach(s=>{s.innerHTML=html;});
}
// Switching language changes labels and direction only. Tasks, backups, and preferences are not touched.
function changeLanguage(code){
  const previous=I18N.current;
  I18N.setLanguage(code);
  I18N.saveLanguage(I18N.current);
  I18N.applyStatic();
  try{
    fillCategoryOptions();
    render();
  }catch(err){
    console.error(err);
    I18N.setLanguage(previous);
    I18N.saveLanguage(previous);
    I18N.applyStatic();
    try{render();}catch(e){}
  }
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
    <div class="settings-head"><img class="settings-art" data-icon="plant" alt="" width="42" height="42" decoding="async"><div><h2>${T('settings.personalization')}</h2><p class="muted">${T('companion.intro')}</p></div></div>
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
  toast(t.done?T('toast.done'):T('toast.undone'));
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
  syncMenu(form.elements.cat);
  syncMenu(form.elements.pri);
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
  toast(existing?T('toast.saved'):T('toast.savedFor',{date:shortDate(data.date)}));
}
function exportData(){
  const blob=new Blob([JSON.stringify({...db,app:'Planivelle',schema:SCHEMA,tasks},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=Object.assign(document.createElement('a'),{href:url,download:`planivelle-backup-${keyOf(new Date())}.json`});
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast(T('toast.exported'));
}
function importData(file){
  const reader=new FileReader();
  reader.onload=()=>{
    let data=null;
    try{data=JSON.parse(reader.result);}catch(e){}
    if(!data||!Array.isArray(data.tasks)){toast(T('toast.badFile'));return;}
    const version=data.schema??data.version??1; // v1 backups have no schema field
    if(version>SCHEMA){toast(T('toast.newer'));return;}
    const incoming=data.tasks.map(clean).filter(Boolean);
    const skipped=data.tasks.length-incoming.length;
    const ok=confirm(T(skipped?'confirm.restoreSkipped':'confirm.restore',{current:N(tasks.length),incoming:N(incoming.length),skipped:N(skipped)}));
    if(!ok) return;
    try{const raw=localStorage.getItem(KEY); if(raw!==null) localStorage.setItem(KEY+'.before-import',raw);}catch(e){}
    db={...data,schema:SCHEMA,version:undefined,tasks:incoming};
    tasks=incoming; save(); render(); toast(I18N.tn('toast.restored',incoming.length,{n:N(incoming.length)}));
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

// Menus stay open from a click until the user chooses, clicks outside, or presses Escape.
// The native select remains in the form so existing change handlers and FormData keep working.
let openMenu=null;
let menuSeq=0;
let searchOpen=false;
let searchQuiet=false;
function searchHits(){
  const q=ui.q.trim().toLowerCase();
  if(!q) return [];
  return tasks.filter(t=>(t.title+' '+(t.desc||'')).toLowerCase().includes(q))
    .sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''))
    .slice(0,8);
}
function closeSearch(){
  searchOpen=false;
  const list=$('#searchList');
  const input=$('#fSearch');
  if(list) list.hidden=true;
  if(input) input.setAttribute('aria-expanded','false');
}
function positionSearch(){
  const input=$('#fSearch');
  const list=$('#searchList');
  if(!input||!list||list.hidden) return;
  const rect=input.getBoundingClientRect();
  const width=Math.max(rect.width,220);
  const margin=8;
  let left=rect.left;
  if(document.documentElement.dir==='rtl') left=rect.right-width;
  left=Math.max(margin,Math.min(left,window.innerWidth-width-margin));
  list.style.width=width+'px';
  list.style.left=left+'px';
  const below=window.innerHeight-rect.bottom;
  const openUp=below<160&&rect.top>below;
  if(openUp){
    list.style.top='auto';
    list.style.bottom=(window.innerHeight-rect.top+4)+'px';
  }else{
    list.style.bottom='auto';
    list.style.top=(rect.bottom+4)+'px';
  }
}
function syncSearchList(){
  const input=$('#fSearch');
  const list=$('#searchList');
  if(!input||!list) return;
  const hits=searchOpen?searchHits():[];
  list.replaceChildren();
  hits.forEach(t=>{
    const item=document.createElement('button');
    item.type='button';
    item.className='menu-opt search-opt';
    item.setAttribute('role','option');
    item.dataset.date=t.date;
    item.dataset.title=t.title;
    const name=document.createElement('span');
    name.textContent=t.title;
    const meta=document.createElement('small');
    meta.textContent=shortDate(t.date)+(t.time?' · '+I18N.fmtTime(t.time):'');
    item.append(name,meta);
    list.append(item);
  });
  const show=hits.length>0;
  list.hidden=!show;
  input.setAttribute('aria-expanded',show?'true':'false');
  if(show) positionSearch();
}
function chooseSearchHit(hit){
  ui.q=hit.dataset.title;
  ui.date=hit.dataset.date;
  searchOpen=false;
  searchQuiet=true;
  render('#fSearch');
  searchQuiet=false;
}
function closeMenu(){
  if(!openMenu) return;
  const menu=openMenu;
  openMenu=null;
  menu.classList.remove('is-open');
  const btn=menu.querySelector('.menu-btn');
  const list=menu.querySelector('.menu-list');
  if(btn) btn.setAttribute('aria-expanded','false');
  if(list) list.hidden=true;
}
function positionMenu(menu){
  const btn=menu.querySelector('.menu-btn');
  const list=menu.querySelector('.menu-list');
  const rect=btn.getBoundingClientRect();
  const width=Math.max(rect.width,160);
  const margin=8;
  let left=rect.left;
  if(document.documentElement.dir==='rtl') left=rect.right-width;
  left=Math.max(margin,Math.min(left,window.innerWidth-width-margin));
  list.style.width=width+'px';
  list.style.left=left+'px';
  const below=window.innerHeight-rect.bottom;
  const openUp=below<160&&rect.top>below;
  if(openUp){
    list.style.top='auto';
    list.style.bottom=(window.innerHeight-rect.top+4)+'px';
  }else{
    list.style.bottom='auto';
    list.style.top=(rect.bottom+4)+'px';
  }
}
function syncMenu(select){
  if(!select) return;
  const menu=select.closest('.menu');
  if(!menu) return;
  const chosen=select.options[select.selectedIndex];
  const value=menu.querySelector('.menu-value');
  if(value) value.textContent=chosen?chosen.textContent:'';
  menu.querySelectorAll('.menu-opt').forEach(opt=>{
    const on=opt.dataset.value===select.value;
    opt.setAttribute('aria-selected',on?'true':'false');
  });
}
function rebuildMenu(select,menu){
  const list=menu.querySelector('.menu-list');
  list.replaceChildren();
  [...select.options].forEach(opt=>{
    const item=document.createElement('button');
    item.type='button';
    item.className='menu-opt';
    item.setAttribute('role','option');
    item.dataset.value=opt.value;
    item.textContent=opt.textContent;
    list.append(item);
  });
  syncMenu(select);
}
function enhanceSelect(select){
  if(!select) return;
  let menu=select.closest('.menu');
  if(!menu){
    const id='menu-list-'+(++menuSeq);
    menu=document.createElement('div');
    menu.className='menu';
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='menu-btn';
    btn.setAttribute('aria-haspopup','listbox');
    btn.setAttribute('aria-expanded','false');
    btn.setAttribute('aria-controls',id);
    const named=select.getAttribute('aria-label');
    if(named) btn.setAttribute('aria-label',named);
    const value=document.createElement('span');
    value.className='menu-value';
    btn.append(value);
    const list=document.createElement('div');
    list.className='menu-list';
    list.id=id;
    list.setAttribute('role','listbox');
    if(named) list.setAttribute('aria-label',named);
    list.hidden=true;
    select.before(menu);
    menu.append(btn,select,list);
    select.dataset.menu='1';
    select.classList.add('menu-native');
    select.tabIndex=-1;
    select.setAttribute('aria-hidden','true');
  }
  rebuildMenu(select,menu);
}
function enhanceSelects(root){
  if(openMenu&&!openMenu.isConnected) openMenu=null;
  (root||document).querySelectorAll('select').forEach(enhanceSelect);
}
function openMenuEl(menu){
  closeSearch();
  if(openMenu&&openMenu!==menu) closeMenu();
  openMenu=menu;
  menu.classList.add('is-open');
  const btn=menu.querySelector('.menu-btn');
  const list=menu.querySelector('.menu-list');
  btn.setAttribute('aria-expanded','true');
  list.hidden=false;
  positionMenu(menu);
  const current=list.querySelector('[aria-selected=true]')||list.querySelector('.menu-opt');
  if(current) current.focus({preventScroll:true});
}
function chooseMenuOption(menu,value){
  const select=menu.querySelector('select');
  const btn=menu.querySelector('.menu-btn');
  select.value=value;
  syncMenu(select);
  closeMenu();
  select.dispatchEvent(new Event('change',{bubbles:true}));
  if(btn&&btn.isConnected) btn.focus();
}

// Events (delegated)
document.addEventListener('click',e=>{
  const hit=e.target.closest('.search-opt');
  if(hit){
    e.preventDefault();
    chooseSearchHit(hit);
    return;
  }
  const opt=e.target.closest('.menu-opt');
  if(opt){
    e.preventDefault();
    chooseMenuOption(opt.closest('.menu'),opt.dataset.value);
    return;
  }
  const trigger=e.target.closest('.menu-btn');
  if(trigger){
    const menu=trigger.closest('.menu');
    if(openMenu===menu) closeMenu();
    else openMenuEl(menu);
    return;
  }
  if(openMenu&&!e.target.closest('.menu')) closeMenu();
  if(searchOpen&&!e.target.closest('.search')) closeSearch();
  if(e.target.id==='fSearch'&&ui.q.trim()){searchOpen=true;syncSearchList();}
  const el=e.target.closest('[data-view],[data-mode],[data-shift],[data-today],[data-goto],[data-edit],[data-new],#exportBtn,#importBtn,#clearSearch,#fToggle,[data-companion],[data-appear],[data-swatch],[data-sync]');
  if(!el) return;
  if(el.dataset.view){ui.view=el.dataset.view;render();}
  else if(el.dataset.mode){ui.mode=el.dataset.mode;render();}
  else if(el.dataset.shift){
    const dir=Number(el.dataset.shift);
    ui.date=(ui.mode==='month'||ui.mode==='year')?addMonths(ui.date,dir*(ui.mode==='year'?12:1)):addDays(ui.date,dir*(ui.mode==='week'?7:1));
    render();
  }
  else if(el.hasAttribute('data-today')){ui.date=keyOf(new Date());render();}
  else if(el.dataset.goto){
    if(el.dataset.zoom==='month'){
      const first=el.dataset.goto;
      if(isPersian()){
        const want=faParts(parseKey(ui.date)).d;
        const keys=persianMonthKeys(first);
        ui.date=keys[Math.min(want,keys.length)-1];
      }else{
        const target=parseKey(first);
        const cur=parseKey(ui.date);
        const last=new Date(target.getFullYear(),target.getMonth()+1,0).getDate();
        ui.date=keyOf(new Date(target.getFullYear(),target.getMonth(),Math.min(cur.getDate(),last)));
      }
      ui.mode='month';
    }else{ui.date=el.dataset.goto;ui.mode='day';}
    render();
  }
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
  else if(el.id==='clearSearch'){ui.q='';searchOpen=false;render('#fSearch');}
  else if(el.id==='fToggle'){ui.fOpen=!ui.fOpen;render('#fToggle');}
  else if(el.hasAttribute('data-companion')){chooseCompanion(el.dataset.companion);}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&searchOpen){
    closeSearch();
    const input=$('#fSearch');
    if(input) input.focus();
    return;
  }
  if(searchOpen&&(e.key==='Enter'||e.key===' ')&&e.target.classList.contains('search-opt')){
    e.preventDefault();
    chooseSearchHit(e.target);
    return;
  }
  if(searchOpen&&(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End')){
    const opts=[...document.querySelectorAll('#searchList .search-opt')];
    const inList=e.target.id==='fSearch'||e.target.classList.contains('search-opt');
    if(inList&&opts.length){
      const i=opts.indexOf(document.activeElement);
      if(e.key==='ArrowUp'&&i<=0){
        e.preventDefault();
        const input=$('#fSearch');
        if(input) input.focus();
        return;
      }
      let next=opts[0];
      if(e.key==='End') next=opts[opts.length-1];
      else if(e.key==='ArrowDown') next=opts[Math.min(opts.length-1,i<0?0:i+1)];
      else if(e.key==='ArrowUp') next=opts[i-1];
      e.preventDefault();
      next.focus({preventScroll:true});
      return;
    }
  }
  if(e.key==='Escape'&&openMenu){
    const btn=openMenu.querySelector('.menu-btn');
    closeMenu();
    if(btn) btn.focus();
    return;
  }
  if(openMenu&&(e.key==='Enter'||e.key===' ')&&e.target.classList.contains('menu-opt')){
    e.preventDefault();
    e.target.click();
    return;
  }
  if(openMenu&&(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End')){
    const opts=[...openMenu.querySelectorAll('.menu-opt')];
    if(!opts.length) return;
    const i=opts.indexOf(document.activeElement);
    let next=opts[0];
    if(e.key==='End') next=opts[opts.length-1];
    else if(e.key==='ArrowDown') next=opts[Math.min(opts.length-1,i<0?0:i+1)];
    else if(e.key==='ArrowUp') next=opts[Math.max(0,i<0?0:i-1)];
    e.preventDefault();
    next.focus({preventScroll:true});
    return;
  }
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
window.addEventListener('resize',()=>{if(openMenu) positionMenu(openMenu); if(searchOpen) positionSearch();});
window.addEventListener('scroll',()=>{if(openMenu) positionMenu(openMenu); if(searchOpen) positionSearch();},true);
document.addEventListener('focusin',e=>{
  if(e.target.id==='fSearch'){
    if(openMenu) closeMenu();
    if(!searchQuiet&&ui.q.trim()){searchOpen=true;syncSearchList();}
  }else if(searchOpen&&!e.target.closest('.search')) closeSearch();
  if(openMenu&&!openMenu.contains(e.target)) closeMenu();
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
  if(e.target.id==='fSearch'){ui.q=e.target.value;searchOpen=true;render('#fSearch');}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target;
  if(f.id==='quickForm'){
    const title=f.elements.title.value.trim();
    if(!title) return;
    tasks.push(newTask({title,date:keyOf(new Date()),cat:'Personal',pri:'medium'}));
    save(); render('#quickForm input'); toast(T('toast.added'));
  }else if(f.id==='taskForm'){saveTask();}
});

$('#cancelBtn').onclick=()=>$('#taskDlg').close();
$('#delBtn').onclick=()=>{
  const id=$('#taskForm').elements.tid.value;
  const i=tasks.findIndex(x=>x.id===id);
  if(i<0||!confirm(T('confirm.delete',{title:tasks[i].title}))) return;
  const [gone]=tasks.splice(i,1);
  save(); $('#taskDlg').close(); render();
  toast(T('toast.deleted'),{label:T('toast.undo'),run:()=>{tasks.splice(Math.min(i,tasks.length),0,gone);save();render();toast(T('toast.restoredTask'));}});
};
try{
  const appearanceWasSaved=Appearance.load();
  Appearance.apply();
  if(!appearanceWasSaved) Appearance.save();
  paintLogos();
  paintIcons();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{
    if(Appearance.mode!=='system') return;
    Appearance.apply();
    paintPets();
    paintLogos();
    paintIcons();
  });
  I18N.initLanguage();
  I18N.applyStatic();
  const catSel=$('#taskForm [name=cat]');
  if(catSel) fillCategoryOptions();
  fillLanguageSelects();
  try{if(storageOk&&localStorage.getItem(KEY)===null) save();}catch(e){}
  if(storageNotice) setTimeout(()=>toast(T(storageNotice)),600);
  render();
}catch(err){
  console.error(err);
  try{paintLogos();paintIcons();paintPets();}catch(e){}
  const main=$('#main');
  if(main&&!main.innerHTML) main.innerHTML='<section class="card"><h1>Planivelle</h1><p>The planner could not finish loading. Refresh the page.</p></section>';
}
