// 원장님 손과 소품은 같은 3D 렌더러로 마지막에 그린다.
function createGestures(renderer){
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,16);
  cam.position.z=5;
  scene.add(new THREE.HemisphereLight(0xfffbf4,0xe6c6b7,.82));
  const light=new THREE.DirectionalLight(0xfff4e8,.58);
  light.position.set(-3,6,4);scene.add(light);
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
  const rise=(v,a,b)=>smooth((v-a)/(b-a));
  const beat=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
  const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const color=c=>new THREE.MeshStandardMaterial({color:c,roughness:.72});
  const skin=color(0xffd4b6),jacket=color(0x729dac),knit=color(0xafd3d3),white=color(0xfffcf1);
  const sphere=new THREE.SphereGeometry(1,20,14);
  function add(parent,obj,x=0,y=0,z=0){
    parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  const group=(parent,...p)=>add(parent,new THREE.Group(),...p);
  const mesh=(parent,geo,mat,...p)=>add(parent,new THREE.Mesh(geo,mat),...p);
  function oval(parent,mat,x,y,z,a,b,c){
    const o=mesh(parent,sphere,mat,x,y,z);o.scale.set(a,b,c);return o;
  }
  function tube(parent,mat,a,b,h,...p){
    return mesh(parent,new THREE.CylinderGeometry(a,b,h,32),mat,...p);
  }
  function hand(side){
    const root=group(scene),palm=group(root);
    palm.scale.x=side;
    oval(palm,skin,0,.016,0,.173,.194,.082);
    oval(palm,skin,-.084,-.015,.027,.106,.139,.086);
    const thumb=group(palm,-.132,-.038,.06);
    const fingers=[];
    for(let i=0;i<5;i++){
      const base=i===4?thumb:group(palm,-.12+i*.081,.122-(i===3?.034:0),0);
      const r=i===4?.053:.043-i*.0012;
      const joints=[];
      let prev=base;
      const length=[.285,.318,.297,.241,.222][i];
      for(const portion of i===4?[.56,.44]:[.43,.325,.245]){
        const joint=group(prev);joints.push(joint);
        const size=length*portion;
        oval(joint,skin,0,0,0,r,r,r);
        tube(joint,skin,r*.93,r,size,0,size/2,0);
        prev=group(joint,0,size);oval(prev,skin,0,0,0,r*.94,r*.94,r*.94);
      }
      fingers.push(joints);
    }
    const arm=group(scene);
    tube(arm,skin,.092,.119,.22,0,-.11,0);
    const sleeve=tube(arm,jacket,.131,.28,1,0,0,0);
    tube(arm,knit,.124,.136,.095,0,-.215,0);
    const wrist=new THREE.Vector3();
    function pose(x,y,roll,curl,size=1,tilt=0){
      root.visible=arm.visible=true;
      root.position.set(x,y,0);root.rotation.set(tilt,0,roll);
      root.scale.setScalar(size);
      for(let i=0;i<5;i++){
        const [a,b,c]=fingers[i];
        if(i===4){
          a.rotation.z=.78-curl*1.22;a.rotation.x=.54;
          b.rotation.x=.28+curl*.68;b.rotation.z=-.43;
        }else{
          a.rotation.z=(1.5-i)*.065*(1-curl);
          a.rotation.x=.07+curl*.99;b.rotation.x=.05+curl*1.51;c.rotation.x=.05+curl*.88;
        }
      }
      wrist.set(0,-.097,0).applyQuaternion(root.quaternion).multiplyScalar(size).add(root.position);
      arm.position.copy(wrist);arm.scale.setScalar(size);
      arm.rotation.z=Math.atan2(side*.83-wrist.x,1.42+wrist.y);
      sleeve.scale.y=Math.max(1.98,(H+wrist.y+.24)/(size*Math.max(.4,Math.cos(arm.rotation.z))));
      sleeve.position.y=-.21-sleeve.scale.y/2;
    }
    return {root,arm,pose};
  }
  const left=hand(-1),right=hand(1);
  const shoulder=group(scene),belly=group(scene);
  oval(shoulder,jacket,0,0,0,.58,.52,.27);
  oval(shoulder,knit,.07,.065,.012,.49,.46,.28);
  oval(belly,jacket,0,0,0,.78,.49,.28);
  oval(belly,knit,0,0,.058,.073,.5,.24);
  oval(belly,white,0,.408,.21,.032,.028,.021);
  const paper=group(scene),tear=group(paper);
  const label=document.createElement('canvas');label.width=600;label.height=720;
  const texture=new THREE.CanvasTexture(label);
  const labelMat=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});
  mesh(paper,new THREE.PlaneGeometry(.57,.684),labelMat);
  mesh(tear,new THREE.BoxGeometry(.57,.044,.008),white,0,0,0);
  function printPack(info){
    const g=label.getContext('2d'),tone=['#be7028','#25776d','#685a9a'][info.slot];
    g.fillStyle='#fffcf3';g.fillRect(0,0,600,720);
    g.fillStyle=tone;g.fillRect(0,52,600,133);
    g.fillStyle='#fff';g.fillRect(41,103,75,30);g.fillRect(64,80,29,76);
    g.textAlign='center';g.textBaseline='middle';
    g.font='bold 65px Malgun Gothic';g.fillText(BL(1051 /* 새봄약국 */),329,116);
    g.fillStyle=tone;g.font='bold 94px Malgun Gothic';g.fillText(info.time+BL(1122 /* 약 */),300,281);
    g.fillStyle='#344242';g.font='bold 76px Malgun Gothic';g.fillText(info.name,300,401,529);
    g.fillStyle='#667573';g.font='41px Malgun Gothic';g.fillText(BL(1123 /* 봄빛의원 · 조제약 */),300,531);
    g.fillStyle=tone;g.fillRect(60,473,480,5);
    for(let i=0;i<600;i+=10){
      g.fillStyle='#e6e1da';g.fillRect(i,0,4,36);g.fillRect(i,666,4,54);
      if(i%30===0)g.fillRect(i,617,17,4);
    }
    texture.needsUpdate=true;
  }
  const pill=group(scene);
  const coral=color(0xec795c);
  for(const side of [-1,1]){
    const mat=side>0?white:coral;
    tube(pill,mat,.034,.034,.048,0,side*.024,0);
    oval(pill,mat,0,side*.048,0,.034,.033,.034);
  }
  const tissue=group(scene);
  for(let i=0;i<3;i++){
    const geo=new THREE.PlaneGeometry(.395,.285,12,12),v=geo.attributes.position;
    for(let n=0;n<v.count;n++)v.setZ(n,.016*Math.sin(v.getX(n)*42+i)+.014*Math.sin(v.getY(n)*39));
    geo.computeVertexNormals();mesh(tissue,geo,white,.013*i,.006*i,.009*i).rotation.z=i*.25-.28;
  }
  const cup=group(scene);
  const glass=new THREE.MeshPhongMaterial({color:0xaee2f7,transparent:true,opacity:.43,depthWrite:false,side:THREE.DoubleSide,shininess:75});
  const water=new THREE.MeshPhongMaterial({color:0x78cef3,transparent:true,opacity:.72,depthWrite:false});
  const liquid=tube(cup,water,.18,.154,.393,0,-.056,0);
  tube(cup,glass,.214,.168,.54);
  const rim=color(0xdaf4fa);
  for(const side of [-1,1])mesh(cup,new THREE.TorusGeometry(side>0?.211:.161,.012,10,44),rim,0,side*.27,0).rotation.x=Math.PI/2;
  oval(cup,rim,-.123,.032,.144,.012,.147,.013).rotation.z=.09;
  const all=[left.root,left.arm,right.root,right.arm,shoulder,belly,tissue,paper,pill,cup];
  let motion=null, W=1,H=1;
  const clear=()=>{motion=null;};
  function start(kind,info,done){
    if(kind==='dose')printPack(info);
    motion={kind,t:0,end:kind==='dose'?4.25:kind==='drink'?2.1:2.55,done,info};
  }
  function finish(){
    const cb=motion?.done;clear();if(cb)cb();
  }
  function tick(dt){
    if(!motion)return;
    motion.t+=dt;
    if(motion.done){
      const el=document.getElementById('doseStep'), info=motion.info;
      const message=motion.kind==='drink'||motion.t>2.17?BL(1124 /* 물 마시는 중 */):motion.t>1.42?info.name+BL(1125 /* 먹는 중 */):info.time+BL(1126 /* 약 봉투 열기 */);
      if(el&&el.textContent!==message)el.textContent=message;
    }
    if(motion.t>=motion.end)finish();
  }
  function view(camera){
    if(!motion||lowMotion.matches)return;
    const {kind,t,end}=motion;
    const f=rise(t,0,.49)*(1-rise(t,end-.55,end));
    let pitch=0,lean=0;
    if(kind===0)pitch=-.054*(beat(t,.86,.13)+beat(t,1.31,.14));
    if(kind===1)lean=-.044*f;
    if(kind===2)pitch=-.19*f;
    if(kind===3)pitch=.037*beat(t,.6,.23)-.108*beat(t,1.04,.12);
    if(kind===4){lean=.034*f;pitch=-.049*f;}
    if(kind==='dose'||kind==='drink')pitch=.056*beat(t,end-.87,.38);
    camera.rotation.x+=pitch;camera.rotation.z+=lean;
  }
  function symptom(k,t){
    const f=rise(t,.03,.59)*(1-rise(t,1.87,2.54));
    const down=(1-f)*(H+1.1);
    const jolt=beat(t,.86,.1)+beat(t,1.31,.13);
    if(k===0){
      right.pose(.16,-.42-down+jolt*.086,.45,.94,1.37,-.15);
    }else if(k===1){
      right.pose(Math.min(W-.053,1.02)+down,.21-down*.48,.57,.16+.063*Math.sin(t*9),1.16,-.16);
    }else if(k===2){
      belly.visible=true;belly.position.set(0,-H-.046-down,-.49);
      left.pose(-.205,-H+.175-down,-1.38,.095,1.27,-.16);
      right.pose(.145,-H+.293-down+.018*Math.sin(t*5),1.35,.13,1.29);
      right.root.position.z=.21;
    }else if(k===3){
      const y=-.265-down+.085*beat(t,1.07,.12);
      tissue.visible=true;tissue.position.set(0,y,.075);tissue.scale.setScalar(1.17);
      for(const [hand,side] of [[left,-1],[right,1]]){
        hand.pose(side*.256,y-.198,side*.43,.53,1.04);
        hand.root.position.z=.13;
      }
    }else{
      const x=-Math.min(.58,W*.57);
      shoulder.visible=true;shoulder.position.set(x-.23,-H+.012-down,-.49);
      right.pose(x+.044*Math.sin(t*8),-H+.363-down+.037*Math.cos(t*8),1.15,.22,1.15);
    }
  }
  function swallow(t){
    const f=rise(t,0,.81)*(1-rise(t,1.45,2.09)),tilt=rise(t,.72,1.21)*(1-rise(t,1.31,1.8));
    const x=.7*(1-f),y=-H-.52+f*(H+.23)-tilt*.19;
    cup.visible=true;cup.position.set(x,y,.1);cup.rotation.x=tilt*.91;
    cup.scale.setScalar(.94+f*.36+tilt*.47);
    liquid.scale.y=1-.47*rise(t,.92,1.52);liquid.position.y=-.25+.194*liquid.scale.y;
    right.pose(x+.264*cup.scale.x,y-.123,.24,.68,.82*cup.scale.x);
    right.root.position.z=.23;
  }
  function dose(t){
    if(t<1.98){
      const up=rise(t,0,.49)*(1-rise(t,1.42,1.97)),opening=rise(t,.69,1.09);
      const x=-.15,y=-.018-(H+.6)*(1-up);
      paper.visible=true;paper.position.set(x,y,.081);
      paper.rotation.z=.073-.41*rise(t,1.21,1.89);
      tear.position.set(.21*opening,.363+.144*opening,.01);tear.rotation.z=-.32*opening;
      tear.visible=t<1.29;
      left.pose(x-.383,y-.228,-.21,.68,.94);
      left.root.position.z=.065;
      const drop=rise(t,1.01,1.39);
      right.pose(x+.356+opening*.129-.15*drop,y+.198+.106*opening-.67*drop,.54,.64,.86);
      right.root.position.z=.091;
    }
    if(t>=1.42&&t<=2.17){
      const lift=rise(t,1.42,1.91),gone=rise(t,1.86,2.17);
      const x=.193-.17*lift,y=-.385+.229*lift-(H+.47)*gone;
      right.pose(x,y,.54+.33*lift,.64-.37*lift,.87+lift*.52);
      right.root.position.z=.19;
      pill.visible=true;
      pill.position.set(x-.042,y+.058,.51);pill.rotation.z=1.12;
      pill.scale.setScalar(.84+.37*lift);
    }
    if(t>2.17)swallow(t-2.17);
  }
  function draw(){
    if(!motion)return;
    all.forEach(o=>o.visible=false);
    const aspect=innerWidth/innerHeight;
    H=Math.max(1,.82/aspect);W=H*aspect;
    Object.assign(cam,{left:-W,right:W,top:H,bottom:-H});cam.updateProjectionMatrix();
    if(motion.kind==='dose')dose(motion.t);
    else if(motion.kind==='drink')swallow(motion.t);
    else symptom(motion.kind,motion.t);
    const auto=renderer.autoClear;
    renderer.autoClear=false;
    try{renderer.clearDepth();renderer.render(scene,cam);}finally{renderer.autoClear=auto;}
  }
  return {start,tick,finish,clear,view,draw,get active(){return !!motion;},get drinking(){return !!motion?.done;}};
}
