// 병원 외출 동안 집과 학원은 원래 상태로 멈춰 둔다.
function createOuting({renderer,keys,animate,makeDoctor,paused,prepareExam,gestures,
  group,box,ball,tube,print,texture,plant,lightsFor,unlit,skyArt}) {
  const $=id=>document.getElementById(id);
  const clamp=THREE.MathUtils.clamp;
  const cream=0xfff6ea,oak=0xbc8962,aqua=0x73b8af,teal=0x307774,rose=0xc97784,ink=0x465065;
  const cam=new THREE.PerspectiveCamera(44,1,.04,65);
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const vector=new THREE.Vector3();
  const scenes={}, staff=[], shutters=[];
  let trip,place,stage,route,curtain,wait,notice,noticeTime,standing,helper,board;
  function person(seed,top,bottom,hair,scale=1.06){
    const d=makeDoctor(seed,hair,scale);
    d.mats.shirt.color.set(top);d.mats.bottom.color.set(bottom);
    d.casual.children.slice(1).forEach(m=>m.visible=false);
    return d;
  }
  function sign(parent,label,x,y,z,w,h,base='#36766e',fg='#fffdf2'){
    const ratio=w/h;
    const map=texture(Math.round(160*ratio),160,(g,W,H)=>{
      g.fillStyle=base;g.fillRect(0,0,W,H);
      g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';
      g.font='bold '+Math.min(105,W/(label.length+.45))+'px Malgun Gothic,sans-serif';
      g.fillText(label,W*.5,H*.51,W*.9);
    });
    return print(parent,x,y,z,w,h,map);
  }
  function scene(id,w){
    const s=scenes[id]=new THREE.Scene();
    s.background=new THREE.Color(0xffefe6);
    lightsFor(s,0xfffafa,0xf1cfbd,.77);
    box(s,0,-.1,1.5,w,.2,9.8,0xf0ddc5);
    return s;
  }
  function door(s,id,x,color){
    const frame=group(s,x,0,0);frame.userData.at=id;
    box(frame,0,1.21,.005,1.76,2.48,.11,cream);
    box(frame,0,1.17,.08,1.55,2.34,.055,0x495766);
    for(const side of [-1,1]){
      const leaf=group(frame,side*.388,0,.126);
      box(leaf,0,1.16,0,.768,2.32,.046,color,.018);
      box(leaf,0,1.42,.025,.623,1.49,.027,0xbad8df);
      box(leaf,0,1.29,.051,.642,.15,.014,cream);
      box(leaf,-side*.314,1.12,.064,.031,.42,.062,0xf0c984,.009);
      shutters.push({leaf,side,id});
    }
    box(frame,0,.014,.56,1.87,.024,.81,color,.009);
    return frame;
  }
  function buildStreet(){
    const s=scene('street',32);
    const sky=skyArt(1024,640,true);
    for(let i=-6;i<=6;i++){
      const h=4+Math.abs(i%3)*1.25;
      box(s,i*3.17,h/2,-5.2,3.13,h,1.2,i%2?0xc7c6d7:0xd2d7de);
      for(let j=0;j<4;j++)box(s,i*3.17-.7+j*.47,h-.69,-4.58,.24,.39,.04,0xffedc9);
    }
    for(let i=-10;i<=10;i++)for(let j=0;j<4;j++)
      box(s,i*1.23,.003,.58+j*1.12,1.211,.01,1.096,(i+j)%2?0xe1cbbb:0xead9c9);
    box(s,0,-.048,5.76,30,.07,2.6,0x71788c);
    for(let i=-8;i<=8;i++)box(s,i*1.6,.006,5.43,.85,.012,.078,0xffe3a6);
    for(const [id,name,x,color,accent] of [
      ['origin',BL(988 /* 우리 집 */),-6,0xf1c6af,0xa8536c],
      ['clinic',BL(1050 /* 봄빛의원 */),0,0xdce9dd,teal],
      ['pharmacy',BL(1051 /* 새봄약국 */),6,0xffe2c5,0xb6584b]
    ]){
      const block=group(s,x,0,0);
      box(block,0,1.92,-1.28,5.72,3.84,2.45,color,.055);
      box(block,0,3.88,-.8,5.96,.16,2.22,accent,.034);
      box(block,0,3.68,-.02,5.81,.17,.15,cream);
      const frame=door(block,id,0,accent);
      box(frame,0,2.65,.035,2.86,.64,.126,cream,.038);
      const banner=sign(frame,name,0,2.65,.11,2.71,.536,'#fff6e5','#'+accent.toString(16).padStart(6,'0'));
      if(id==='origin'){
        const school=sign(frame,BL(989 /* 발레학원 */),0,2.65,.111,2.71,.536,'#fff6e5','#a8536c');
        s.userData.origin={banner,school};
      }else{
        box(frame,0,3.327,.1,.446,.137,.09,accent);
        box(frame,0,3.327,.1,.137,.446,.09,accent);
      }
      for(const sd of [-1,1]){
        const u=sd*1.82;
        box(block,u,1.42,.025,1.37,1.63,.07,cream);
        box(block,u,1.42,.073,1.21,1.49,.035,0x94b5c8);
        box(block,u,1.42,.108,.052,1.49,.05,cream);
        box(block,u,1.38,.108,1.25,.057,.04,cream);
        box(block,u,.58,.16,1.57,.081,.39,accent);
        for(let k=-3;k<=3;k++){
          const c=k%2?cream:accent;
          box(block,u+k*.211,2.32,.21,.211,.084,.56,c).rotation.x=.34;
          box(block,u+k*.211,2.13,.467,.216,.19,.088,c,.038);
        }
        for(const i of [-1,0,1])plant(block,u+i*.392,.63,.193,.39,i!==0);
      }
    }
    for(const x of [-9,-3,3,9]){
      tube(s,x,1.48,.297,.045,.067,2.96,ink);
      tube(s,x,2.94,.297,.196,.16,.4,unlit(0xffedbe),8);
      tube(s,x,3.22,.297,.039,.24,.19,ink,8);
      plant(s,x,.01,.3,.95,true);
    }
    box(s,0,-.21,1,60,.32,50,0x8eaf95);
    const pane=unlit(0xffedc9);
    box(s,0,.28,6.96,34,.63,.29,0xf4cdad);
    for(let j=0;j<22;j++){
      const a=j*Math.PI/11;
      ball(s,13*Math.cos(a),.7,2+11*Math.sin(a),2.75,1.6,2.15,0x6b9c86);
      const h=5+1.8*Math.sin(23*j);
      const apartment=group(s,17*Math.cos(a),0,2+16*Math.sin(a));
      apartment.rotation.y=-Math.PI/2-a;
      box(apartment,0,h/2,0,5,h,5,j%2?0xa8b9ca:0xd3b3b5);
      box(apartment,0,h,0,5.1,.15,5.1,ink);
      for(let i=-1;i<=1;i++)for(let r=0;r<2;r++)box(apartment,i*1.35,h-.87-r*1.41,2.51,.67,.81,.05,pane);
    }
    for(let j=-4;j<=4;j++){
      const x=j*2.95,z=8.1+.61*Math.sin(j);
      tube(s,x,1.15,z,.1,.16,2.3,oak);
      ball(s,x,2.67,z,1.29,1.42,1.24,j%3?0x73ad87:0xe49aaa);
    }
    s.userData.sky=sky;
  }
  function interior(id,accent){
    const s=scene(id,11.2);
    box(s,0,2.3,-.45,12,5,.74,cream);
    box(s,0,.56,-.071,12,1.12,.052,accent);
    for(const y of [1.13,.055,3.44])box(s,0,y,-.033,11.24,.079,.076,0xffffff);
    for(let i=-7;i<=7;i++)for(let j=0;j<7;j++)
      box(s,i*.79,.003,.4+j*.79,.782,.011,.782,(i+j)%2?0xf3e6d7:0xf9efe6);
    for(const side of [-1,1]){
      box(s,side*5.64,2,2.75,.16,4.25,6.22,accent);
      const panel=group(s,side*5.53,1.78,2.55);
      panel.rotation.y=-side*Math.PI/2;
      box(panel,0,0,0,2.37,1.37,.04,cream);
      box(panel,0,0,.023,2.22,1.22,.02,0xbddfee);
      for(let k=0;k<4;k++)ball(panel,-.81+.53*k,-.36,.05,.28,.24+.11*(k%2),.01,k%2?0x639e88:0x8eb69a);
      ball(panel,.53,.27,.05,.16,.16,.02,0xffda93);
      box(panel,0,-.61,.066,2.37,.07,.15,oak);
      plant(s,side*4.93,.016,.5,1.24,true);
    }
    box(s,0,2.05,5.59,11.28,4.1,.16,cream);
    box(s,0,3.91,2.8,11.4,.16,5.8,0xf7eee5);
    const back=door(s,'exit',0,teal);
    back.position.z=5.45;back.rotation.y=Math.PI;
    sign(back,BL(1052 /* 출구 */),0,2.72,.07,1.35,.396);
    for(const sd of [-1,1]){
      box(s,sd*3,1.76,5.46,2.3,1.66,.08,accent);
      box(s,sd*3,1.76,5.39,2.16,1.49,.05,0xbde3ed);
      box(s,sd*3,1.76,5.3,.065,1.51,.08,cream);
      plant(s,sd*3.66,.02,5,1.25,true);
    }
    const mat=box(s,0,.024,4.12,2.36,.018,.72,accent);
    mat.userData.at='exit';
    const exit=sign(s,BL(1053 /* ▼ 나가는 곳 */),0,.049,4.12,2,.455,'#397774');
    exit.rotation.x=-Math.PI/2;exit.userData.at='exit';
    return s;
  }
  function counter(s,id,x,col){
    const desk=group(s,x,0,0);desk.userData.at=id;
    box(desk,0,.49,1.02,2.67,.966,.63,col,.07);
    box(desk,0,.985,1.02,2.79,.088,.732,oak,.023);
    box(desk,0,.14,1.34,2.56,.065,.04,cream);
    sign(desk,id==='desk'?BL(1054 /* 접수 · 안내 */):BL(1055 /* 처방전 제출 */),0,.57,1.352,1.77,.402,'#fffaf0','#396560');
    box(desk,-.74,1.135,1,.1,.23,.07,ink);
    box(desk,-.74,1.376,1,.661,.422,.05,ink,.022);
    plant(desk,.964,1.04,.963,.473,true);
    const d=person(id==='desk'?412:610,id==='desk'?0xb2dae0:cream,teal,0x513938);
    staff.push(d);s.add(d.g);d.g.userData.at=id;d.g.position.set(.1+x,0,.36);
    box(d.body,.076,.3,.124,.109,.058,.022,teal);
  }
  function buildRooms(){
    const s=interior('lobby',0xc2ddd6);
    counter(s,'desk',-2.95,0x78b7aa);
    sign(s,BL(1050 /* 봄빛의원 */),-2.95,2.65,0,2.16,.52);
    door(s,'exam',3.01,0x59988e);
    sign(s,BL(1056 /* 진료실 1 */),3.01,2.72,.08,1.81,.399);
    const chair=group(s,.15,0,.58);chair.userData.at='seat';
    for(let i=-1;i<=1;i++){
      box(chair,i*.855,.614,0,.812,.803,.17,0xe5ad88,.073);
      box(chair,i*.855,.362,.25,.817,.19,.69,0xf4c29e,.057);
      for(const dx of [-.3,.3])box(chair,i*.855+dx,.161,.363,.055,.31,.066,oak);
    }
    helper=person(390,0xda819c,0x635571,0x583638);
    s.add(helper.g);
    box(s,.14,2.532,-.014,2.5,.861,.096,ink,.055);
    board=sign(s,BL(1057 /* 대기 안내 */),.14,2.565,.057,2.29,.508,'#465065');
    const p=interior('shop',0xf2c3ab);
    for(const x of [-2.88,2.88]){
      box(p,x,1.435,-.013,2.31,2.87,.26,oak);
      for(let i=0;i<5;i++){
        const y=.31+.502*i;
        box(p,x,y,.23,2.33,.064,.49,cream);
        for(let k=-4;k<=4;k++){
          const c=[aqua,rose,0xebba69,0x9a92bf][(k+4+i)%4];
          box(p,x+.228*k,y+.209,.206,.192,.35,.207,cream,.01);
          box(p,x+.228*k,y+.188,.314,.185,.089,.01,c);
        }
      }
    }
    counter(p,'pickup',0,0x8ac6b8);
    sign(p,BL(1051 /* 새봄약국 */),0,2.64,0,2.42,.584,'#ab544d');
  }

  const spots={
    street:{origin:[-6,.98],clinic:[0,.98],pharmacy:[6,.98]},
    lobby:{desk:[-2.96,1.92],seat:[.17,1.73],exam:[3.01,.94],exit:[0,4.21]},
    shop:{pickup:[0,1.96],exit:[0,4.21]},
    examRoom:{doctor:[0,1.32],exit:[0,3.79]}
  };
  const names={clinic:BL(1058 /* 병원 문 열기 */),pharmacy:BL(1059 /* 약국 문 열기 */),desk:BL(1060 /* 접수하기 */),seat:BL(1061 /* 대기석에 앉기 */),
    exam:BL(1062 /* 진료실 문 열기 */),doctor:BL(1063 /* 진찰받기 */),pickup:BL(1064 /* 처방전 건네기 */),exit:BL(1065 /* 문 열고 나가기 */)};
  const directions={clinic:BL(1066 /* 병원 */),pharmacy:BL(1067 /* 약국 */),desk:BL(1068 /* 접수대 */),seat:BL(1069 /* 대기석 */),exam:BL(1070 /* 진료실 */),doctor:BL(1071 /* 의사 선생님 */),pickup:BL(1072 /* 약사 */),exit:BL(1052 /* 출구 */)};
  const release=()=>{for(const k in keys)keys[k]=false;};
  const pos=new THREE.Vector3();
  let yaw,pitch,bob,examTime,exam,lookTarget,symptomTime;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function begin(options){
    if(!scenes.street){
      buildStreet();buildRooms();exam=prepareExam();scenes.examRoom=exam.scene;
      const frame=door(exam.scene,'exit',0,teal);
      frame.position.z=4.39;frame.rotation.y=Math.PI;
      sign(frame,BL(1073 /* 대기실 */),0,2.75,.08,1.71,.39);
    }
    trip=options;symptomTime=1.2;gestures.clear();
    const outdoor=scenes.street;
    const school=trip.origin===BL(989 /* 발레학원 */);
    outdoor.userData.origin.school.visible=school;
    outdoor.userData.origin.banner.visible=!school;
    outdoor.background=trip.night?outdoor.userData.sky:new THREE.Color(0xc2e5f8);
    outdoor.children.find(o=>o.isHemisphereLight).intensity=trip.night?.44:.77;
    names.origin=trip.origin+BL(1074 /* 문 열기 */);
    stage=trip.hasPaper?'paper':'start';
    helper.g.visible=true;helper.g.position.set(-.73,0,.895);helper.g.rotation.set(0,0,0);
    helper.faceY=0;helper.pose='stand';helper.striding=false;
    noticeTime=wait=0;curtain=null;
    document.body.classList.add('outing');
    enter('street',-6,2.52,-Math.PI/2);
    showGuide();
  }
  function enter(id,x,z,angle=0){
    release();standing=true;route=null;place=id;lookTarget=null;examTime=0;
    pos.set(x,0,z);yaw=angle;pitch=-.095;bob=0;noticeTime=0;
    gestures.clear();
  }
  function dissolve(fn,id){
    release();route=lookTarget=null;
    curtain={time:0,fn,id,scene:scenes[place]};
  }
  function end(){
    document.body.classList.remove('outing','examining');$('tripShade').style.opacity=0;
    const onReturn=trip.finish;
    trip=null;curtain=null;gestures.clear();release();onReturn();
  }
  function notify(msg){notice=msg;noticeTime=1.65;}
  function desired(){
    if(place==='examRoom')return 'doctor';
    if(place==='shop')return stage==='paper'?'pickup':'exit';
    if(place==='lobby')return ({start:'desk',waiting:'seat',called:'exam'})[stage]||'exit';
    return stage==='paper'?'pharmacy':stage==='filled'?'origin':'clinic';
  }
  const distance=id=>{
    const [x,z]=spots[place][id];
    return Math.hypot(pos.x-x,pos.z-z);
  };
  const near=id=>distance(id)<(id==='doctor'?1.02:1.41);
  function showGuide(){
    const dest=desired(),during=examTime>0;
    let guide={
      start:place==='street'?BL(1075 /* 봄빛의원 문을 눌러 들어가세요 */):BL(1076 /* 접수대에서 이름을 알려 주세요 */),
      waiting:place==='street'?BL(1077 /* 병원 안에서 기다려 주세요 */):wait>2.8?BL(1078 /* 앞에 한 분 계세요. 대기석에 앉으세요. */):BL(1079 /* 곧 이름을 불러 드릴게요. */),
      called:(trip.name?trip.name+BL(730 /* 님 */):BL(742 /* 원장님 */))+BL(1080 /* , 1번 진료실로 들어오세요! */),
      paper:place==='shop'?BL(1081 /* 약사에게 처방전을 건네세요 */):place==='lobby'?BL(1082 /* 출구로 나가서 옆 약국으로 가세요 */):BL(1083 /* 처방전을 들고 새봄약국으로 가세요 */),
      filled:place==='shop'?BL(1084 /* 약을 받았어요. 출구로 나가세요 */):trip.origin+BL(1085 /* 문을 눌러 돌아가세요 */)
    }[stage];
    if(place==='examRoom')guide=!during?BL(1086 /* 의사 선생님 앞으로 걸어가세요 */):
      examTime<.85?BL(1087 /* 원장님 “ */)+trip.symptom+'.”':examTime<2.36?BL(1088 /* 의사 “숨을 편하게 쉬세요. 잠깐 소리 들어볼게요.” */):
      examTime<3.87?BL(1089 /* 의사 “이마에 시원한 수건 잠깐 올릴게요.” */):BL(1090 /* 의사 “다 됐어요. */)+trip.days+BL(1091 /* 일치 처방전 여기 있어요.” */);
    const set=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str;};
    set('tripPlace',({lobby:BL(1050 /* 봄빛의원 */),shop:BL(1051 /* 새봄약국 */),examRoom:BL(1092 /* 봄빛의원 · 1번 진료실 */),street:BL(1093 /* 꽃길 거리 */)})[place]);
    set('tripGoal',noticeTime>0?notice:guide);
    const display=stage==='called'?trip.name+BL(1094 /* 님 ▶ 1번 */):stage==='waiting'?(wait>2.8?BL(1095 /* 대기 1명 */):BL(1096 /* 호출 준비 중 */)):BL(1057 /* 대기 안내 */);
    if(board.userData.text!==display){
      const tex=board.material.map,canvas=tex.image,g=canvas.getContext('2d');
      board.userData.text=display;
      g.fillStyle='#465065';g.fillRect(0,0,canvas.width,canvas.height);
      g.fillStyle=stage==='called'?'#ffe698':'#fffdf2';g.font='bold 91px Malgun Gothic,sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(display,canvas.width/2,80,canvas.width*.96);
      tex.needsUpdate=true;
    }
    const sitting=stage==='waiting'&&!standing;
    const action=$('tripAction');
    set('tripAction',during?BL(1097 /* 처방전 받기 */):sitting?BL(1098 /* 호출 대기 중 */):near(dest)?names[dest]:'◎ '+(directions[dest]||trip.origin)+BL(1099 /* 방향 보기 */));
    action.hidden=during&&examTime<3.87;
    action.disabled=sitting;
    set('tripHome',place==='street'?(near('origin')?names.origin:trip.origin+BL(1099 /* 방향 보기 */)):(near('exit')?BL(1100 /* 나가기 */):BL(1101 /* 출구 방향 보기 */)));
    $('tripHome').hidden=dest==='exit'||dest==='origin';
    $('tripGuide').classList.toggle('called',stage==='called'&&place==='lobby');
    $('queueTime').hidden=stage!=='waiting';
    $('queueTime').value=5-wait;
  }
  function register(){
    if(stage!=='start')return notify(BL(1102 /* 이미 접수했어요. */));
    const submit=()=>{
      const input=$('patientName');
      if(!input)return;
      const name=input.value.trim().replace(/[<>]/g,'').trim();
      if(!name){input.focus();$('nameNote').textContent=BL(1103 /* 불리고 싶은 이름을 적어 주세요. */);return;}
      trip.name=name;trip.register(name);trip.close();trip.sound();
      stage='waiting';wait=5;noticeTime=0;
    };
    trip.show(BL(1104 /* 봄빛의원 · */)+(trip.again?BL(1105 /* 재진 접수 */):BL(1106 /* 방문 접수 */))+BL(1107 /* 안녕하세요. 접수하실 이름을 알려 주시겠어요? 원장님  */),[
      {label:BL(1060 /* 접수하기 */),fn:submit},{label:BL(1108 /* 나중에 접수하기 */),sub:true,fn:trip.close}
    ]);
    const input=$('patientName');input.value=trip.name;input.focus();
    input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();submit();}};
  }
  function pickup(){
    if(stage!=='paper')return notify(BL(1109 /* 먼저 병원에서 처방전을 받아 오세요. */));
    trip.show(BL(1110 /* 새봄약국 약사 처방전 확인했어요. */)+trip.days+BL(1111 /* 일치 약을 시간별로 나누어 담아 드렸어요. */)+
      trip.doses.map((name,i)=>'<div><b>'+[BL(936 /* 아침 */),BL(937 /* 점심 */),BL(938 /* 저녁 */)][i]+'</b><div>'+name+'</div></div>').join('')+BL(1112 /* 오늘 */)+trip.now+BL(1113 /* 부터 시작해요. */),[
      {label:BL(1114 /* 약 봉투 받기 */),fn:()=>{
        if(stage!=='paper')return;
        trip.dispense();stage='filled';trip.sound();trip.close();lookTarget=Math.PI;
      }},
      {label:BL(1115 /* 잠시 후에 받을게요 */),sub:true,fn:trip.close}
    ]);
  }
  function act(id){
    route=lookTarget=null;release();
    if(id==='origin')return dissolve(end,id);
    if(id==='clinic'){
      if(stage==='paper'||stage==='filled')return notify(BL(1116 /* 오늘 진료는 끝났어요. */));
      return dissolve(()=>enter('lobby',0,3.88,.34),id);
    }
    if(id==='exit'){
      if(place==='examRoom')return dissolve(()=>enter('lobby',3.01,1.35,.8),id);
      const x=place==='shop'?6:0;
      return dissolve(()=>enter('street',x,2.4,stage==='paper'?-Math.PI/2:Math.PI/2),id);
    }
    if(id==='pharmacy'){
      if(stage!=='paper')return notify(stage==='filled'?BL(1117 /* 이미 약을 받았어요. */):BL(1109 /* 먼저 병원에서 처방전을 받아 오세요. */));
      return dissolve(()=>enter('shop',0,3.22),id);
    }
    if(id==='desk')return register();
    if(id==='seat'){
      if(stage!=='waiting')return notify(stage==='start'?BL(1118 /* 먼저 접수해 주세요. */):BL(1119 /* 이제 자리에서 일어나세요. */));
      standing=false;pos.set(.17,0,.96);yaw=-1.48;pitch=.03;return;
    }
    if(id==='exam'){
      if(stage!=='called')return notify(stage==='start'?BL(1118 /* 먼저 접수해 주세요. */):BL(1120 /* 이름이 불릴 때까지 기다려 주세요. */));
      return dissolve(()=>enter('examRoom',0,3.55),id);
    }
    if(id==='doctor'){
      if(examTime<.001){
        document.body.classList.add('examining');examTime=.001;noticeTime=0;gestures.clear();
      }else if(examTime>=3.87){
        trip.prescribe(trip.days);stage='paper';trip.sound();
        dissolve(()=>{document.body.classList.remove('examining');enter('lobby',3.01,1.39,2.34);},'exit');
      }
      return;
    }
    if(id==='pickup')pickup();
  }
  function stand(){
    if(!standing){standing=true;pos.z=1.68;}
  }
  function blocked(){
    return !trip||paused()||!!curtain||examTime>0;
  }
  function go(id){
    if(blocked()||!spots[place][id])return;
    if(near(id))return act(id);
    stand();route=null;
    const [x,z]=spots[place][id];
    lookTarget=Math.atan2(pos.x-x,pos.z-z);
    notify(BL(1121 /* 앞으로 걸어가서 */)+names[id]);
  }
  function interact(){
    if(!trip||paused()||curtain)return;
    if(examTime)return act('doctor');
    const next=desired();
    const facing=id=>{
      const [x,z]=spots[place][id];
      return (pos.x-x)*Math.sin(yaw)+(pos.z-z)*Math.cos(yaw)>0;
    };
    const closest=Object.keys(spots[place]).filter(id=>near(id)&&facing(id)).sort((a,b)=>distance(a)-distance(b))[0];
    go(near(next)?next:closest||next);
  }
  $('tripAction').onclick=()=>examTime?interact():go(desired());
  $('tripHome').onclick=()=>go(place==='street'?'origin':'exit');
  function lookAround(dx,dy){
    if(blocked())return;
    yaw+=dx*2.12/innerHeight;pitch=clamp(pitch+dy*2.12/innerHeight,-1.12,.84);
    lookTarget=route=null;
  }
  function tap(x,y){
    if(blocked())return;
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
    for(const hit of ray.intersectObjects(scenes[place].children,true)){
      let o=hit.object;
      while(o&&!o.userData.at)o=o.parent;
      if(o)return go(o.userData.at);
      if(hit.point.y<.06)break;
    }
    if(ray.ray.intersectPlane(plane,vector)){
      stand();release();lookTarget=null;
      route={x:clamp(vector.x,-limit(),limit()),z:clamp(vector.z,minZ(vector.x),maxZ())};
    }
  }
  const limit=()=>place==='street'?8.06:place==='examRoom'?3.17:4.36;
  const maxZ=()=>place==='street'?4.13:place==='examRoom'?3.86:4.7;
  const minZ=x=>place==='street'?.78:place==='shop'?1.69:place==='examRoom'?1.28:x<1.78?1.64:.82;
  function walk(dt){
    const turn=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight));
    const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
    if(turn||f){route=null;if(f)stand();}
    if(turn)lookTarget=null;
    if(lookTarget!==null){
      const delta=Math.atan2(Math.sin(lookTarget-yaw),Math.cos(lookTarget-yaw));
      yaw+=delta*(1-Math.exp(-dt*12));pitch+=(-.11-pitch)*(1-Math.exp(-dt*12));
      if(Math.abs(delta)<.01){yaw=lookTarget;lookTarget=null;}
    }
    yaw+=turn*dt*2.24;
    if(!standing){bob=0;return;}
    const dx=route?route.x-pos.x:-Math.sin(yaw)*f,dz=route?route.z-pos.z:-Math.cos(yaw)*f;
    const len=Math.hypot(dx,dz),step=Math.min(dt*2.85,len)/(len||1);
    const x=clamp(pos.x+dx*step,-limit(),limit());
    const z=clamp(pos.z+dz*step,minZ(x),maxZ());
    const moved=Math.hypot(x-pos.x,z-pos.z);
    bob+=((moved>.001?1:0)-bob)*(1-Math.exp(-dt*8));
    pos.set(x,0,z);
    if(route&&(len<=step*len+.02||moved<.001))route=null;
  }
  function waitTurn(dt){
    wait=Math.max(0,wait-dt);
    if(wait<4.3){
      const f=Math.min(1,(4.3-wait)/2.75);
      helper.g.position.set(-.73+3.74*f,0,.94+Math.sin(f*Math.PI)*1.41);
      helper.faceY=Math.atan2(3.74,4.43*Math.cos(f*Math.PI));
      helper.striding=true;helper.speed=1.92;helper.g.visible=f<1;
    }
    if(wait===0){
      if(!standing)lookTarget=-1.07;
      stage='called';noticeTime=0;trip.sound();stand();
      if(route?.id==='seat')route=null;
    }
  }
  function sit(d){
    d.hip.position.y=.49;
    d.legL.rotation.x=d.legR.rotation.x=-1.38;
    d.legL.userData.joint.rotation.x=d.legR.userData.joint.rotation.x=1.4;
    d.armL.rotation.x=d.armR.rotation.x=-.71;
  }
  function render(dt,t){
    if(curtain){
      const c=curtain;c.time+=dt;
      $('tripShade').style.opacity=Math.min(1,Math.max(0,1-Math.abs(c.time-.27)/.27));
      if(c.time>=.27&&c.fn){const next=c.fn;c.fn=null;next();}
      if(c.time>=.54)curtain=null;
      if(!trip)return;
    }
    if(!paused()&&!curtain){
      noticeTime-=dt;
      if(examTime)examTime+=dt;
      else{
        if(stage==='waiting'&&place==='lobby')waitTurn(dt);
        walk(dt);
      }
    }
    showGuide();
    const s=scenes[place];
    for(const d of staff)if(d.g.parent===s)animate(d,dt,t);
    if(place==='lobby'&&helper.g.visible){
      animate(helper,dt,t);
      if(!helper.striding)sit(helper);
    }
    for(const {leaf,side,id} of shutters){
      const open=curtain?.id===id&&curtain.scene===s||
        (id==='exam'&&stage==='waiting'&&wait<2&&wait>.86);
      leaf.position.x+=(side*(open?1.13:.388)-leaf.position.x)*(1-Math.exp(-dt*13));
    }
    cam.aspect=innerWidth/innerHeight;
    cam.fov=cam.aspect<.9?81:72;
    if(place==='examRoom')exam.examine(dt,t,examTime);
    if(examTime){
      const f=THREE.MathUtils.smoothstep(examTime,0,.6);
      cam.position.set(pos.x*(1-f),1.55-.13*f,pos.z*(1-f)+1.06*f);
      cam.rotation.set(-.045-.09*Math.sin(Math.min(1,examTime/2.39)*Math.PI),Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-f),0,'YXZ');
    }else{
      const sway=reduced.matches?0:bob;
      cam.position.set(pos.x,(standing?1.55:1.12)+.015*sway*Math.sin(t*11),pos.z);
      cam.rotation.set(pitch,yaw,.003*sway*Math.sin(t*5.5),'YXZ');
      if(!paused()&&!curtain&&place!=='examRoom'&&stage!=='filled'){
        symptomTime-=dt;
        if(symptomTime<=0){gestures.start(trip.kind);symptomTime=22;}
        gestures.tick(dt);gestures.view(cam);
      }else gestures.clear();
    }
    cam.updateProjectionMatrix();renderer.render(s,cam);gestures.draw();
  }
  return {begin,render,interact,tap,lookAround};
}
