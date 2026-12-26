// 시작 화면에서만 연다. 게임 진행 중인 장면과 자동 저장에는 개입하지 않는다.
function createRecords({key,load,show,title,writeFile,localGame,ages,days,parts,moves}){
  const previousKey=key+'-before-import';
  const maxBytes=4900000;
  const dict=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
  const validName=name=>typeof name==='string'&&name.length>0&&name.length<=64&&!has(Object.prototype,name);
  const check=ok=>{if(!ok)throw new Error('invalid record');};
  function parse(text){
    const doc=JSON.parse(text.replace(/^\uFEFF/,''));
    check(dict(doc));
    const wrapped=has(doc,'game')||has(doc,'version');
    if(wrapped)check(doc.game==='ballet-academy'&&doc.version===1);
    const s=wrapped?doc.state:doc;
    // 일기는 textarea.value로만 표시한다. 다른 문자열은 게임 안의 HTML에도 쓰인다.
    function inspect(value,depth=0,journal=false){
      check(depth<13);
      if(typeof value==='string')check(journal||(!value.includes('<')&&value.length<2000));
      else if(typeof value==='number')check(Number.isFinite(value));
      else if(value&&typeof value==='object'){
        for(const [k,v] of Object.entries(value)){
          check(!has(Object.prototype,k)&&k!=='prototype'&&!k.includes('<'));
          inspect(v,depth+1,journal||(depth===0&&k==='diary'));
        }
      }
    }
    inspect(s);
    check(dict(s)&&integer(s.day,1,9999999)&&Number.isFinite(s.money)&&Number.isFinite(s.rep));
    check(dict(s.up)&&Number.isFinite(s.tuition)&&Array.isArray(s.students)&&s.students.length<=500);
    if(s.tier!==undefined)check(integer(s.tier,0,4));
    for(const st of s.students){
      check(dict(st)&&validName(st.name)&&has(ages,st.age)&&Number.isFinite(st.skill)&&Number.isFinite(st.sat));
      check(Number.isFinite(st.talent)&&Number.isFinite(st.color));
      if(st.cls!==undefined)check(integer(st.cls,0,3));
      if(st.days!==undefined)check(has(days,st.days));
    }
    for(const k of ['deco','garden','diary','routine','atHome','cover','plans','care'])if(s[k]!=null)check(dict(s[k]));
    if(s.alumni)check(Array.isArray(s.alumni)&&s.alumni.every(a=>dict(a)&&validName(a.name)));
    if(s.diary)check(Object.entries(s.diary).every(([date,line])=>/^\d+$/.test(date)&&typeof line==='string'));
    if(s.atHome){
      const {stats,today,flags}=s.atHome;
      check(dict(stats)&&dict(today)&&dict(flags)&&Object.values(today).every(dict));
    }
    if(s.cover)check(s.atHome&&typeof s.cover.report==='string');
    if(s.care){
      const h=s.care;
      check(integer(h.kind,-1,4)&&integer(h.slot,0,3)&&integer(h.level,0,14)&&integer(h.water,0,3));
      check([h.taken,h.missed].every(list=>Array.isArray(list)&&list.every(i=>integer(i,0,2))));
      if(h.level||h.rx||h.paper)check(h.kind>=0);
      if(h.rx)check(dict(h.rx)&&integer(h.rx.start,1,s.day)&&integer(h.rx.end,h.rx.start,h.rx.start+4));
      if(h.paper)check(dict(h.paper)&&integer(h.paper.days,1,5));
    }
    for(const [idx,plan] of Object.entries(s.plans||{})){
      check(/^[0-3]$/.test(idx)&&dict(plan));
      for(const {key:part} of parts){
        const rows=plan[part],options=moves(Number(idx),part);
        check(Array.isArray(rows)&&rows.length>0&&rows.length<100);
        for(const row of rows)check(Array.isArray(row)&&typeof row[1]==='string'&&options.some(m=>m[0]===row[0]));
      }
    }
    check(new Blob([JSON.stringify(s)]).size<=maxBytes);
    return s;
  }
  function backup(){
    try{const text=localStorage.getItem(previousKey);return text?parse(text):null;}catch{return null;}
  }
  function download(s){
    const data={game:'ballet-academy',version:1,exportedAt:new Date().toISOString(),state:s};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download='ballet-day-'+s.day+'.json';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  const summary=s=>s?s.day+'일차 · 학생 '+s.students.length+'명 · '+Math.round(s.money)+'만원':'저장 기록 없음';
  const back={label:'돌아가기',sub:true,fn:()=>manage()};
  let screen=0;
  function settings(){
    screen++;
    show('<h2>설정</h2>',[
      {label:'저장 기록 관리',fn:()=>manage()},
      {label:'시작 화면으로',sub:true,fn:title}
    ]);
  }
  function manage(message=''){
    const token=++screen,saved=load(),old=backup();
    const items=[];
    if(saved)items.push({label:'파일로 내보내기',small:'원장님 이름과 일기가 포함된 JSON 파일',fn:()=>download(saved)});
    items.push({label:'파일에서 불러오기',fn:()=>document.getElementById('recordFile').click()});
    if(old)items.push({label:'이전 기록 복구',small:summary(old),sub:true,fn:()=>preview(old)});
    items.push({label:'설정으로',sub:true,fn:settings});
    show('<h2>저장 기록 관리</h2><p><b>'+summary(saved)+'</b></p>'+
      '<p>마지막 자동 저장 기록을 다른 기기의 발레학원 게임으로 옮길 수 있어요. 진행 중이던 수업 동작과 위치는 이어지지 않아요.</p>'+
      (message?'<p role="alert" class="recordError">'+message+'</p>':'')+
      '<input id="recordFile" type="file" accept=".json,application/json" hidden>',items);
    document.getElementById('recordFile').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      if(file.size>5000000)return manage('5MB 이하의 저장 파일을 선택해 주세요.');
      try{
        const s=parse(await file.text());
        if(screen===token)preview(s);
      }catch{
        if(screen===token)manage('이 버전에서 읽을 수 없는 파일이에요. 기존 기록은 그대로예요.');
      }
    };
  }
  function preview(state){
    screen++;
    const current=load(),before=JSON.stringify(current);
    const notice=current?'현재 기록은 이 브라우저에 한 번만 백업해요. 이전 백업이 있다면 교체돼요.':'';
    show('<h2>저장 기록 확인</h2><p>현재 기록<br>'+summary(current)+'</p><p>불러올 기록<br><b>'+summary(state)+'</b></p>'+
      '<p>'+notice+(localGame?' PC 게임 폴더의 save.json도 바뀌어요.':'')+'</p>',[
      {label:current?'현재 기록 교체하기':'이 기록 불러오기',fn:async()=>{
        const text=JSON.stringify(state);
        try{
          if(before!==JSON.stringify(load()))return manage('기록이 바뀌었어요. 다시 확인해 주세요.');
          if(current)localStorage.setItem(previousKey,before);
          localStorage.setItem(key,text);
        }catch{return manage('저장 공간을 확인해 주세요. 현재 기록은 교체하지 않았어요.');}
        show('<p>기록을 저장하고 있어요…</p>',[]);
        const ok=!localGame||await writeFile(text);
        show('<h2>불러오기 완료</h2><p>'+summary(state)+'</p><p>'+(ok?'시작 화면에서 이어하기를 눌러 주세요.':'브라우저에만 저장했어요. PC 파일 저장 상태를 확인해 주세요.')+'</p>',[
          {label:'시작 화면으로',fn:title}
        ]);
      }},{...back,label:'취소'}
    ]);
  }
  return {settings};
}
