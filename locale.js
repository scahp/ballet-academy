const balletLang=(()=>{
  let code;
  try{code=localStorage.getItem('ballet-language')}catch{}
  const language=(code||navigator.language||'en').slice(0,2).toLowerCase();
  return ['ko','en','ja','zh'].includes(language)?language:'en';
})();
const BLindex=['ko','en','ja','zh'].indexOf(balletLang);
const BLtext=(...words)=>words[BLindex]??words[0];
function BL(id,...values){
  return BLtext(...balletStrings[id]).replace(/@(\d+)/g,(_,n)=>String(values[n]));
}
function languageMenu(parent){
  const label=document.createElement('label');
  label.className='language';
  label.textContent='🌐 ';
  const select=document.createElement('select');
  select.setAttribute('aria-label',BLtext('언어','Language','言語','语言'));
  for(const [code,name] of Object.entries({ko:'한국어',en:'English',ja:'日本語',zh:'简体中文'})){
    select.add(new Option(name,code,false,code===balletLang));
  }
  select.onchange=()=>{
    try{localStorage.setItem('ballet-language',select.value);location.reload()}
    catch{select.value=balletLang}
  };
  label.append(select);
  parent.after(label);
}
(()=>{
  document.documentElement.lang=balletLang==='zh'?'zh-Hans':balletLang;
  document.title=BLtext('발레학원 원장님','Ballet Academy','バレエ教室の先生','芭蕾舞校长');
  document.documentElement.style.setProperty('--pharmacy',JSON.stringify('✚  '+BLtext('새봄약국','Spring Pharmacy','春薬局','新春药房')));
  const byId=id=>document.getElementById(id);
  byId('volumeBox').firstChild.nodeValue=BLtext('음악','Music','音楽','音乐');
  byId('volume').ariaLabel=BLtext('수업 음악 음량','Class music volume','レッスンの音量','课堂音乐音量');
  function labels(selector,ko,en,ja,zh,prop='textContent'){
    const labels=BLtext(ko,en,ja,zh).split('|');
    document.querySelectorAll(selector).forEach((el,i)=>el[prop]=labels[i]);
  }
  labels('#nextMove,#findStudent','출석 확인 중|찾기','Roll call|Find','出席確認中|探す','正在点名|查找');
  labels('#pad button','앞으로|왼쪽으로 돌기|뒤로|오른쪽으로 돌기','Forward|Turn left|Back|Turn right','前進|左を向く|後退|右を向く','前进|左转|后退|右转','title');
  labels('#nav button','🎯 미션|🚪 로비|🩰 연습실|🖥️ 원장실','🎯 Goals|🚪 Lobby|🩰 Studio|🖥️ Office','🎯 目標|🚪 ロビー|🩰 スタジオ|🖥️ 院長室','🎯 任务|🚪 大厅|🩰 练功房|🖥️ 办公室');
  labels('[data-at]','침실|거실|주방|화장실|컴퓨터|현관으로|침대에서 쉬기','Bedroom|Lounge|Kitchen|Bathroom|Computer|Entrance|Rest in bed','寝室|リビング|キッチン|洗面所|パソコン|玄関へ|ベッドで休む','卧室|客厅|厨房|卫生间|电脑|去门口|上床休息');
  byId('restroom').textContent=BLtext('볼일 보기','Use toilet','トイレ','上厕所');
  byId('coverBtn').textContent=BLtext('강사에게 맡기기','Ask for cover','代講を頼む','请老师代课');
  byId('help').textContent=BLtext('👉 바닥을 눌러 이동 · 화면을 끌어 둘러보기','👉 Tap floor to walk · Drag to look','👉 床をタップして移動・ドラッグで見る','👉 点地面移动 · 拖动查看');
  document.querySelector('#tripLinks small').textContent=BLtext('▲▼ 걷기 · ◀▶ 돌기 · 화면 끌어 보기 · E로 선택','▲▼ Walk · ◀▶ Turn · Drag to look · E to select','▲▼ 移動 · ◀▶ 回転 · ドラッグで見る · Eで選択','▲▼ 走路 · ◀▶ 转向 · 拖动查看 · E选择');
})();
