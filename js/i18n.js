/* Planivelle i18n engine.
   Each language is a catalog file in js/locales/<code>.js that calls I18N.register(code, dict).
   Missing keys fall back to English, and then to the key itself, so gaps show up during review.
   The chosen language is stored under its own key, separate from task data (cozypals.v2). */
const I18N=(()=>{
  /* Metadata for the eleven planned languages. A language appears in the
     Settings menu only after its catalog is registered, so unfinished
     translations are not offered as if they already work. */
  const LANGS={
    en:{name:'English',dir:'ltr',calendar:'gregory'},
    fa:{name:'فارسی',dir:'rtl',calendar:'persian'},
    tr:{name:'Türkçe',dir:'ltr',calendar:'gregory'},
    hi:{name:'हिन्दी',dir:'ltr',calendar:'gregory'},
    ko:{name:'한국어',dir:'ltr',calendar:'gregory'},
    'zh-CN':{name:'简体中文',dir:'ltr',calendar:'gregory'},
    ja:{name:'日本語',dir:'ltr',calendar:'gregory'},
    de:{name:'Deutsch',dir:'ltr',calendar:'gregory'},
    fr:{name:'Français',dir:'ltr',calendar:'gregory'},
    es:{name:'Español',dir:'ltr',calendar:'gregory'},
    ar:{name:'العربية',dir:'rtl',calendar:'gregory'}
  };
  const LANG_KEY='cozypals.lang';
  const catalogs={};
  let current='en';
  const register=(code,dict)=>{if(LANGS[code]) catalogs[code]=dict;};
  const available=()=>Object.keys(LANGS).filter(c=>catalogs[c]);
  const t=(key,vars={})=>{
    const raw=(catalogs[current]&&catalogs[current][key])??(catalogs.en&&catalogs.en[key])??key;
    return raw.replace(/\{(\w+)\}/g,(m,n)=>(n in vars?String(vars[n]):m));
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
    return new Intl.DateTimeFormat(locale,opts).format(date);
  };
  return{register,available,t,detect,setLanguage,initLanguage,saveLanguage,applyStatic,fmtDate,LANGS,get current(){return current;}};
})();
