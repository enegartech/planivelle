/* Planivelle i18n engine.
   Each language is a catalog file in js/locales/<code>.js that calls I18N.register(code, dict).
   Missing keys fall back to English, and then to the key itself, so gaps show up during review.
   The chosen language is stored under its own key, separate from task data (cozypals.v2). */
const I18N=(()=>{
  /* English is the default. A language appears in Settings only after its catalog is registered. */
  const LANGS={
    en:{name:'English',dir:'ltr',calendar:'gregory'},
    fa:{name:'فارسی',dir:'rtl',calendar:'persian'},
    ko:{name:'한국어',dir:'ltr',calendar:'gregory'},
    'zh-CN':{name:'中文',dir:'ltr',calendar:'gregory'},
    ja:{name:'日本語',dir:'ltr',calendar:'gregory'},
    ar:{name:'العربية',dir:'rtl',calendar:'gregory'},
    es:{name:'Español',dir:'ltr',calendar:'gregory'},
    tr:{name:'Türkçe',dir:'ltr',calendar:'gregory'},
    ru:{name:'Русский',dir:'ltr',calendar:'gregory'},
    hi:{name:'हिन्दी',dir:'ltr',calendar:'gregory'},
    it:{name:'Italiano',dir:'ltr',calendar:'gregory'},
    de:{name:'Deutsch',dir:'ltr',calendar:'gregory'}
  };
  const LANG_KEY='cozypals.lang';
  const catalogs={};
  let current='en';
  const fill=(raw,vars)=>String(raw).replace(/\{(\w+)\}/g,(m,name)=>(name in vars?String(vars[name]):m));
  const register=(code,dict)=>{if(LANGS[code]) catalogs[code]=dict;};
  const available=()=>Object.keys(LANGS).filter(c=>catalogs[c]);
  const t=(key,vars={})=>{
    const raw=(catalogs[current]&&catalogs[current][key])??(catalogs.en&&catalogs.en[key])??key;
    return fill(raw,vars);
  };
  /* one / other, plus Russian few/many and Arabic zero/two/few/many. */
  const pluralCategory=n=>{
    const abs=Math.abs(Number(n)||0);
    if(current==='ru'){
      const m10=abs%10,m100=abs%100;
      if(m10===1&&m100!==11) return 'one';
      if(m10>=2&&m10<=4&&(m100<12||m100>14)) return 'few';
      return 'many';
    }
    if(current==='ar'){
      if(abs===0) return 'zero';
      if(abs===1) return 'one';
      if(abs===2) return 'two';
      if(abs%100>=3&&abs%100<=10) return 'few';
      if(abs%100>=11&&abs%100<=99) return 'many';
      return 'other';
    }
    return abs===1?'one':'other';
  };
  const tn=(key,n,vars={})=>{
    const cat=pluralCategory(n);
    const dict=catalogs[current]||{};
    const en=catalogs.en||{};
    const raw=dict[key+'.'+cat]??dict[key+'.other']??dict[key+'.many']??en[key+'.'+cat]??en[key+'.other']??key;
    return fill(raw,vars);
  };
  const numLocale=()=>current==='fa'?'fa-IR':current;
  const n=value=>{
    try{return new Intl.NumberFormat(numLocale()).format(value);}
    catch(e){return String(value);}
  };
  const fmtTime=hhmm=>{
    if(!hhmm) return '';
    const parts=String(hhmm).split(':').map(Number);
    if(!Number.isFinite(parts[0])||!Number.isFinite(parts[1])) return String(hhmm);
    try{
      return new Intl.DateTimeFormat(numLocale(),{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(2000,0,1,parts[0],parts[1]));
    }catch(e){return String(hhmm);}
  };
  // First browser language that has a catalog. Any Chinese variant maps to Simplified Chinese.
  const detect=()=>{
    for(const raw of (navigator.languages||[navigator.language||'en'])){
      const p=raw.toLowerCase();
      const code=p.startsWith('zh')?'zh-CN':p.split('-')[0];
      if(catalogs[code]) return code;
    }
    return 'en';
  };
  const setLanguage=code=>{
    current=catalogs[code]?code:'en';
    document.documentElement.lang=current;
    document.documentElement.dir=LANGS[current].dir;
    const meta=document.querySelector('meta[name="description"]');
    if(meta) meta.setAttribute('content',t('meta.description'));
    return current;
  };
  // Saved choice if its catalog is loaded, otherwise the browser's, otherwise English.
  // A saved choice whose catalog isn't loaded is left in storage, not overwritten.
  const initLanguage=()=>{
    let saved=null;
    try{saved=localStorage.getItem(LANG_KEY);}catch(e){}
    return setLanguage(saved&&catalogs[saved]?saved:detect());
  };
  const saveLanguage=code=>{try{localStorage.setItem(LANG_KEY,code);}catch(e){}};
  // data-i18n="key" sets text; data-i18n-attr="attr:key;attr2:key2" sets attributes.
  const applyStatic=(root=document)=>{
    root.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
    root.querySelectorAll('[data-i18n-attr]').forEach(el=>{
      el.dataset.i18nAttr.split(';').forEach(pair=>{
        const[attr,key]=pair.split(':');
        if(attr&&key) el.setAttribute(attr.trim(),t(key.trim()));
      });
    });
  };
  // Dates go through Intl. Persian uses the Jalali (Solar Hijri) calendar from the browser's ICU data.
  const fmtDate=(date,opts)=>{
    const locale=LANGS[current].calendar==='persian'?'fa-IR-u-ca-persian':current;
    try{return new Intl.DateTimeFormat(locale,opts).format(date);}
    catch(e){
      try{return new Intl.DateTimeFormat(current==='fa'?'fa-IR':current,opts).format(date);}
      catch(e2){return new Intl.DateTimeFormat('en',opts).format(date);}
    }
  };
  return{register,available,t,tn,n,fmtTime,detect,setLanguage,initLanguage,saveLanguage,applyStatic,fmtDate,LANGS,get current(){return current;}};
})();
