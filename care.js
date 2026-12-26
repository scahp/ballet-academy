// 하루의 시간대에 맞춰 진행하는 원장님 생활 기록. 약과 증상 수치는 게임 전용이다.
function createCare({state,phase,paused,show,close,save,canCover,cover,visit,sound,gestures}) {
  const $ = id => document.getElementById(id);
  const times = ['아침','점심','저녁'];
  const cases = [
    ['목이 따끔하고 기침이 나요', '콜록, 콜록… 목이 잠기네.', '목을 좀 가다듬어야겠어.', ['감기약','기침약','목감기약']],
    ['머리가 지끈거려요', '관자놀이가 또 지끈거리네…', '잠깐만, 머리가 좀 아프네.', ['두통약','진통제','두통 완화제']],
    ['속이 더부룩해요', '아이고, 속이 또 울렁거리네.', '배가 불편해서 잠깐 앉고 싶어.', ['소화제','위장약','소화불량약']],
    ['콧물이 나고 재채기가 나요', '에취! 휴지가 어디 있더라…', '코가 간질간질해… 에취!', ['코감기약','콧물약','비염약']],
    ['온몸이 무겁고 쑤셔요', '어깨가 뻐근하네…', '몸이 무거워서 좀 쉬어야겠어.', ['몸살약','근육통약','몸살감기약']]
  ];
  let visiting=false, elapsed=0, line=0, fade, walkTime=0, since=0;
  function data() {
    const s=state();
    return s.care ||= {day:s.day,slot:0,water:3,level:0,next:Math.max(3,s.day+1),taken:[],missed:[],kind:-1};
  }
  function begin(){
    const h=data(), day=state().day;
    if(h.day!==day){
      Object.assign(h,{day,slot:0,taken:[],missed:[],rested:false,water:3});
    }
    if(!h.level&&!h.rx&&day>=h.next){
      h.kind=(h.kind+1+Math.floor(Math.random()*(cases.length-1)))%cases.length;
      h.level=5+Math.floor(Math.random()*9);
      h.again=false;
    }
    elapsed=0;line=0;since=0;walkTime=0;gestures.clear();
  }
  const due=(h=data())=>!!h.rx && h.day<=h.rx.end && !h.taken.includes(h.slot);
  const pack=h=>cases[h.kind][3][h.slot];
  const now=()=>times[data().slot];
  function advance(slot) {
    const h=data();
    while(h.slot<slot && h.slot<3){
      if(due(h)){
        h.missed.push(h.slot);
        h.level=Math.min(14,h.level+2);
      }
      h.slot++;
    }
    elapsed=0;
  }
  function finish(){
    const h=data();
    advance(3);
    const result=[];
    if(h.taken.length) result.push('복약 완료 · '+h.taken.map(i=>times[i]).join(' / '));
    if(h.missed.length) result.push(h.missed.map(i=>times[i]).join('·')+' 약을 거르면서 증상이 심해졌어요.');
    if(h.rx && h.day>=h.rx.end){
      delete h.rx;
      h.again=h.level>0;
      if(h.again)result.push('처방이 끝났지만 아직 아파요. 병원에서 다시 진료를 받아요.');
    }else if(!h.rx&&h.level>0&&!h.rested)h.level=Math.min(14,h.level+1);
    if(!h.level)delete h.paper;
    if(!h.rx&&!h.level&&h.kind>=0&&h.next<=h.day){
      h.next=h.day+5+Math.floor(Math.random()*7);
      result.push('몸이 다 나았어요. 가뿐한 마음으로 내일을 맞아요.');
    }
    if(h.rested)result.push('집에서 한숨 자고 나니 몸이 한결 가벼워요.');
    return result.join('<br>');
  }
  function rest(){
    const h=data();
    if(!h.rested){h.rested=true;h.level=Math.max(0,h.level-1);}
    advance(h.slot+1);
  }
  function tell(msg){
    const el=$('symptom');
    el.textContent=msg;el.hidden=false;
    clearTimeout(fade);fade=setTimeout(()=>el.hidden=true,2600);
  }
  function tick(dt){
    const where=phase(), home=['morning','home'].includes(where);
    const walking=where==='commute'||where==='street';
    const hidden=visiting||paused()||(!home&&!['prep','class'].includes(where));
    const bar=$('wellness');
    if(bar.hidden!==hidden)bar.hidden=hidden;
    if(visiting){$('symptom').hidden=true;return;}
    if(gestures.drinking){gestures.tick(dt);return;}
    if(hidden&&!walking){$('symptom').hidden=true;gestures.clear();return;}
    const h=data();
    gestures.tick(dt);
    since+=dt;
    const passing=walking&&walkTime<1.1&&walkTime+dt>=1.1;
    walkTime=walking?walkTime+dt:0;
    if(h.level>0&&!gestures.active){
      elapsed+=dt;
      if((passing&&(line===0||since>18))||elapsed>(line===0?7:Math.max(34,70-h.level*2.6))){
        since=elapsed=0;
        gestures.start(h.kind);
        tell('원장님  “'+cases[h.kind][1+(line++%2)]+'”');
      }
    }
    if(walking)return;
    const btn=$('careBtn');
    const status=due(h)?'약 먹을 시간':h.rx?'복약 완료':h.paper?'약국 가기':h.level?(h.again?'재진 받기':'병원 가기'):'내 컨디션';
    const title=(due(h)?'💊 ':h.level?'🩺 ':'🌿 ')+now()+' · '+status;
    if(btn.textContent!==title)btn.textContent=title;
    btn.classList.toggle('due',due(h)||(!h.rx&&h.level>0));
    const hideCover=!canCover();
    if($('coverBtn').hidden!==hideCover)$('coverBtn').hidden=hideCover;
  }
  function drink(withMedicine){
    const h=data();
    if(!h.water||gestures.drinking||(withMedicine&&!due(h)))return;
    const info={time:now(),slot:h.slot,name:withMedicine?pack(h):''};
    h.water--;
    if(withMedicine){h.taken.push(h.slot);h.level=Math.max(0,h.level-1);}
    save();elapsed=since=0;
    $('symptom').hidden=true;
    document.body.classList.add('taking');
    show('<b id="doseStep"></b>',[{label:'건너뛰기',fn:()=>gestures.finish()}]);
    gestures.start(withMedicine?'dose':'drink',info,()=>{
      document.body.classList.remove('taking');
      if(withMedicine)sound();
      open(withMedicine?info.time+' 약을 물과 함께 먹었어요.':'물을 마셨어요. '+(due(h)?'아직 약은 먹지 않았어요.':''));
    });
  }
  function confirmAdvance(next,fn) {
    const h=data();
    if(next<=h.slot||!due(h))return fn();
    show('<h2>💊 '+now()+' 약이 남았어요</h2><p>시간이 지나면 이 약은 건너뛰고 증상이 심해져요.</p>',[
      {label:'약 봉투 열기',fn:()=>open()},
      {label:'이번 약은 건너뛰고 계속하기',sub:true,fn:()=>{close();fn();}}
    ]);
  }
  function clinic(){
    const h=data(), s=state();
    if(visiting||h.rx||!h.level)return;
    close();visiting=true;
    visit({
      origin:['morning','home'].includes(phase())?'우리 집':'발레학원',
      name:s.directorName||'',again:h.again,night:h.slot===2,hasPaper:!!h.paper,
      kind:h.kind,symptom:cases[h.kind][0],days:h.paper?.days||Math.min(5,Math.ceil((h.level+h.slot)/3)),
      doses:cases[h.kind][3],now:now(),show,close,sound,
      register(name){s.directorName=name;save();},
      prescribe(days){h.paper={days};save();},
      dispense(){
        if(!h.paper||h.rx)return;
        h.rx={start:h.day,first:h.slot,end:h.day+h.paper.days-1};
        delete h.paper;h.again=false;save();
      },
      finish(){
        visiting=false;close();
        if(due(h))open('약국에서 약을 받아 왔어요. 지금은 '+now()+' 봉투를 열 차례예요.');
      }
    });
  }
  function open(msg=''){
    const h=data(), s=state(), atHome=['home','morning'].includes(phase());
    const rx=h.rx, ill=h.level>0;
    const text=ill?cases[h.kind][0]:rx?'증상이 가라앉았어요':'오늘은 몸이 가뿐해요';
    let html='<h2>원장님의 하루</h2><div class="healthCard"><b>'+s.day+'일차 · '+now()+'</b><p>'+text+'</p><div class="condition"><i style="width:'+Math.round(100*(14-h.level)/14)+'%"></i></div><small>컨디션 '+Math.round(100*(14-h.level)/14)+'%　·　물병 '+h.water+' / 3</small></div>';
    if(msg)html+='<p class="healthMsg">'+msg+'</p>';
    const buttons=[];
    if(rx){
      html+='<p><b>새봄약국</b>　'+(h.day-rx.start+1)+' / '+(rx.end-rx.start+1)+'일째 · '+rx.end+'일차 저녁까지</p><div class="packs">';
      times.forEach((time,i)=>{
        const label=h.taken.includes(i)?'✓ 먹었어요':h.missed.includes(i)?'건너뜀':i===h.slot?'지금':i<h.slot?'처방 전':'예정';
        html+='<div class="'+(i===h.slot?'current':'')+'"><b>'+time+'</b><div>'+cases[h.kind][3][i]+'</div><small>'+label+'</small></div>';
      });
      html+='</div><small>게임 속 가상 약이에요. 시간을 넘기면 해당 봉투는 사라져요.</small>';
      if(due(h)&&h.water)buttons.push({label:'💧 물과 함께 '+now()+' 약 먹기 · '+pack(h),fn:()=>drink(true)});
    }else if(ill){
      if(h.paper)html+='<p>처방전이 있어요. 약국에서 약을 받아 오세요.</p>';
      else if(h.again)html+='<p>처방 기간이 끝났어요. 남은 증상은 다시 진료받을 수 있어요.</p>';
      buttons.push({label:h.paper?'약국 가기 · 약 받기':'🏥 병원 가기 · '+(h.again?'재진':'진료받기'),fn:clinic});
    }
    if(h.water<3)buttons.push({label:(atHome?'주방':'학원 정수기')+'에서 물 채우기',fn:()=>{h.water=3;save();open('시원한 물을 가득 채웠어요.');}});
    if(h.water)buttons.push({label:'💧 물만 한 모금 마시기',sub:true,fn:()=>drink(false)});
    if(canCover())buttons.push({label:'강사에게 맡기고 집에서 쉬기',fn:cover});
    if(s.cover)html+='<p>💌 '+s.cover.report+'</p>';
    buttons.push({label:atHome?'집으로 돌아가기':'학원으로 돌아가기',sub:true,fn:close});
    show(html,buttons);
  }
  $('careBtn').onclick=()=>open();
  $('coverBtn').onclick=cover;
  return {tick,begin,advance,finish,rest,now,open,confirmAdvance,data,get visiting(){return visiting;}};
}
