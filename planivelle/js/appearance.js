/* Appearance preferences. Tasks stay in cozypals.v2 and are never written here.
   cozypals.appearance holds the Phase 1 choices.
   cozypals.theme is still updated (light, dark, or system) so the early boot
   script and any older reader keep working. */
const APPEARANCE_KEY='cozypals.appearance';
const THEME_KEY='cozypals.theme';
const COLOR_IDS=['black','white','blue','green','red','pink','orange','yellow','purple'];
const DEFAULT_COLOR='pink';
const SWATCH={
  black:'#2c2a28',white:'#f7f4ee',blue:'#7eb6ff',green:'#6dcc96',red:'#f08a9a',
  pink:'#ff8fc0',orange:'#f0a36a',yellow:'#e6b325',purple:'#b59bff'
};

function appearanceColor(value){
  return COLOR_IDS.indexOf(value)===-1?null:value;
}
function appearanceBool(value,fallback){
  return typeof value==='boolean'?value:fallback;
}

const Appearance={
  mode:'system',
  color:DEFAULT_COLOR,
  syncCompanion:true,
  syncLogo:true,
  syncIcon:true,
  companionColor:DEFAULT_COLOR,
  logoColor:DEFAULT_COLOR,
  iconColor:DEFAULT_COLOR,

  resolvedTheme(){
    if(this.mode==='dark') return 'dark';
    if(this.mode==='light') return 'light';
    try{return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
    catch(e){return 'light';}
  },
  companionColorResolved(){return this.syncCompanion?this.color:this.companionColor;},
  logoColorResolved(){return this.syncLogo?this.color:this.logoColor;},
  iconColorResolved(){return this.syncIcon?this.color:this.iconColor;},

  load(){
    let raw=null;
    try{raw=localStorage.getItem(APPEARANCE_KEY);}catch(e){}
    let data=null;
    if(raw){try{data=JSON.parse(raw);}catch(e){data=null;}}
    if(!data||typeof data!=='object'||Array.isArray(data)){
      let legacy=null;
      try{legacy=localStorage.getItem(THEME_KEY);}catch(e){}
      this.mode=(legacy==='light'||legacy==='dark')?legacy:'system';
      this.color=DEFAULT_COLOR;
      this.syncCompanion=this.syncLogo=this.syncIcon=true;
      this.companionColor=this.logoColor=this.iconColor=DEFAULT_COLOR;
      return false;
    }
    const mode=data.mode;
    this.mode=(mode==='light'||mode==='dark'||mode==='system')?mode:'system';
    this.color=appearanceColor(data.color)||DEFAULT_COLOR;
    this.syncCompanion=appearanceBool(data.syncCompanion,true);
    this.syncLogo=appearanceBool(data.syncLogo,true);
    this.syncIcon=appearanceBool(data.syncIcon,true);
    this.companionColor=appearanceColor(data.companionColor)||this.color;
    this.logoColor=appearanceColor(data.logoColor)||this.color;
    this.iconColor=appearanceColor(data.iconColor)||this.color;
    return true;
  },
  save(){
    const payload={
      mode:this.mode,
      color:this.color,
      syncCompanion:this.syncCompanion,
      syncLogo:this.syncLogo,
      syncIcon:this.syncIcon,
      companionColor:this.companionColor,
      logoColor:this.logoColor,
      iconColor:this.iconColor
    };
    try{
      localStorage.setItem(APPEARANCE_KEY,JSON.stringify(payload));
      localStorage.setItem(THEME_KEY,this.mode);
    }catch(e){}
  },
  apply(){
    const root=document.documentElement;
    root.dataset.mode=this.mode;
    root.dataset.theme=this.resolvedTheme();
    root.dataset.color=this.color;
  },
  setMode(mode){
    if(mode!=='light'&&mode!=='dark'&&mode!=='system') return;
    this.mode=mode;
    this.save();
    this.apply();
  },
  setColor(color){
    const next=appearanceColor(color);
    if(!next) return;
    this.color=next;
    this.save();
    this.apply();
  },
  setSync(key,on){
    const flag=key==='companion'?'syncCompanion':key==='logo'?'syncLogo':key==='icon'?'syncIcon':null;
    const field=key==='companion'?'companionColor':key==='logo'?'logoColor':key==='icon'?'iconColor':null;
    if(!flag||!field) return;
    this[flag]=!!on;
    if(!on) this[field]=this.color;
    this.save();
    this.apply();
  },
  setOverride(key,color){
    const field=key==='companion'?'companionColor':key==='logo'?'logoColor':key==='icon'?'iconColor':null;
    const next=appearanceColor(color);
    if(!field||!next) return;
    this[field]=next;
    this.save();
    this.apply();
  }
};
