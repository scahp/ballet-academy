// 학원과 분리한 저녁 장면. 무대와 수업의 카메라, 학생 목록에는 손대지 않는다.
function createEvening({ renderer, director, gestures, makeDoctor, animate, keys, home, alleyCat, onRoom, onSleep, onFinish, onCommute, onAcademy, floorMap, tileMap }) {
  const street = new THREE.Scene(), room = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.045,100);
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const actor = director.g, awake = director.face.material.map;
  const motes = [], streetWindows = [], lanterns = [];
  const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
  const ease = v => { const k = clamp(v,0,1); return k*k*(3-2*k); };
  const ivory = 0xffe6c8, wood = 0xb76a58, gold = 0xe2a658, pink = 0xcf7794, rose = 0x9d516d, teal = 0x64948c;
  const mats = new Map(), shapes = new Map();
  const mat = c => {
    if (c.isMaterial) return c;
    if (!mats.has(c)) mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.83}));
    return mats.get(c);
  };
  const unlit = color => new THREE.MeshBasicMaterial({color});
  const warm = unlit(0xffe7a5), milk = unlit(0xfff2cf);
  function geo(key, create) { if (!shapes.has(key)) shapes.set(key,create()); return shapes.get(key); }
  function put(parent,geometry,color,x,y,z) {
    const obj = new THREE.Mesh(geometry,mat(color)); obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  function group(parent,x=0,y=0,z=0) {
    const g = new THREE.Group(); g.position.set(x,y,z); parent.add(g); return g;
  }
  function box(parent,x,y,z,w,h,d,c,r=0,detail=6) {
    const geometry = geo([w,h,d,r,detail].join('/'),()=>{
      if (!r) return new THREE.BoxGeometry(w,h,d);
      const g = new THREE.BoxGeometry(w,h,d,detail,6,detail);
      const a = g.attributes.position, n = g.attributes.normal, p = new THREE.Vector3(), core = p.clone();
      r = Math.min(w/2,h/2,d/2,r);
      const limits = new THREE.Vector3(w/2-r,h/2-r,d/2-r), min = limits.clone().negate();
      for(let i=0;i<a.count;i++) {
        p.fromBufferAttribute(a,i); core.copy(p).clamp(min,limits);
        p.sub(core).normalize(); n.setXYZ(i,p.x,p.y,p.z);
        core.addScaledVector(p,r); a.setXYZ(i,core.x,core.y,core.z);
      }
      return g;
    });
    return put(parent,geometry,c,x,y,z);
  }
  function ball(parent,x,y,z,w,h,d,c) {
    const b = put(parent,geo('sphere',()=>new THREE.SphereGeometry(1,18,12)),c,x,y,z);
    b.scale.set(w,h,d);return b;
  }
  function tube(parent,x,y,z,a,b,h,c,num=20) {
    return put(parent,geo('tube'+[a,b,h,num].join('/'),()=>new THREE.CylinderGeometry(a,b,h,num)),c,x,y,z);
  }
  function texture(w,h,fn) {
    const can = document.createElement('canvas');can.width=w;can.height=h;
    fn(can.getContext('2d'),w,h);return new THREE.CanvasTexture(can);
  }
  function print(parent,x,y,z,w,h,tex,lit=false) {
    const material = lit ? new THREE.MeshLambertMaterial({map:tex,transparent:true}) : new THREE.MeshBasicMaterial({map:tex,transparent:true});
    return put(parent,new THREE.PlaneGeometry(w,h),material,x,y,z);
  }
  const glowTex = texture(128,128,g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#ffffffff');grad.addColorStop(.22,'#ffffff88');grad.addColorStop(.54,'#ffffff2a');grad.addColorStop(1,'#ffffff00');
    g.fillStyle=grad;g.fillRect(0,0,128,128);
  });
  function glow(parent,x,y,z,size,opacity=.5,color=0xffc369) {
    const o = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));
    o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);return o;
  }
  function bulb(parent,x,y,z,power,radius) {
    const light = new THREE.PointLight(0xffc47f,power,radius,1.7);
    light.position.set(x,y,z); parent.add(light);return light;
  }
  function plant(parent,x,y,z,k,flowers=false) {
    const p=group(parent,x,y,z);p.scale.setScalar(k);
    tube(p,0,.17,0,.23,.16,.34,ivory);
    tube(p,0,.31,0,.246,.246,.07,gold);
    tube(p,0,.35,0,.21,.21,.035,0x623d41);
    for(let i=0;i<9;i++) {
      const a=i*2.4, h=.44+.089*(i%4);
      const branch=group(p,0,.34,0);branch.rotation.y=a;branch.rotation.z=.45+.2*(i%4);
      ball(branch,0,h/2,0,.095,h*.55,.048,[0x4e8873,0x74aa87,0x416e64][i%3]);
      if(flowers && i%2===0) ball(branch,0,h,0,.105,.115,.1,i%4?0xffb0bc:0xffede1);
    }
  }
  function skyArt(w,h,streetView=false) {
    return texture(w,h,(g,W,H)=>{
      const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#262555');bg.addColorStop(.54,'#615593');bg.addColorStop(1,'#f29ca6');
      g.fillStyle=bg;g.fillRect(0,0,W,H);
      for(let i=0;i<145;i++) {
        const x=(i*347.55)%W,y=(i*i*127.7)%(.84*H),s=i%7?1.3:3.1;
        g.fillStyle='#ffeec7';g.fillRect(x-s,y-s*.28,2*s,s*.56);g.fillRect(x-s*.28,y-s,s*.56,2*s);
      }
      g.fillStyle='#fff2bf';g.shadowBlur=30;g.shadowColor='#ffe39c';
      const [mx,my,r]=streetView ? [.59,.126,.058] : [.66,.28,.092];
      g.beginPath();g.arc(mx*W,my*H,r*H,0,Math.PI*2);g.fill();g.shadowBlur=0;
      for(let i=0;i<19;i++){
        const x=i*W/18,y=H*(.76+.095*Math.sin(i*7.68));
        g.fillStyle=i%2?'#494477':'#383762';g.fillRect(x,y,W/18+1,H);
        g.fillStyle='#ffd09c';
        for(let j=0;j<4;j++) if((i+j)%3)g.fillRect(x+W/66,y+H*(.03+.06*j),W/92,H*.019);
      }
    });
  }
  function lightsFor(s,sky,ground,k) {
    const ambient=new THREE.HemisphereLight(sky,ground,k);s.add(ambient);
    const key = new THREE.DirectionalLight(0xffeddc,.36);key.position.set(3,8,6);s.add(key);
    return [ambient,key];
  }
  street.background=skyArt(1536,920,true);room.background=new THREE.Color(0x30263f);
  const streetSky=street.background;
  const [skyLight,streetSun]=lightsFor(street,0xd9daff,0x956597,.62);
  const collar=group(director.body);
  for (const s of [-1,1]) {
    ball(collar,s*.047,.425,.078,.059,.032,.024,ivory).rotation.z=s*.39;
    ball(collar,s*.035,.389,.101,.042,.025,.018,rose).rotation.z=s*.42;
  }
  ball(collar,0,.392,.116,.02,.02,.02,gold);
  // 골목 양끝과 공원 너머도 눈높이에서 이어져 보이도록 한다.
  const lawn=box(street,0,-.22,1,64,.39,64,0x334e56);
  const distantWindows=unlit(0xffd999);
  for(let i=0;i<26;i++){
    const a=i*Math.PI/13,r=19+2*Math.sin(3*i),height=4.4+1.8*Math.cos(i*8.43);
    const block=group(street,r*Math.cos(a),0,1+r*Math.sin(a));
    block.rotation.y=-a-Math.PI/2;
    box(block,0,height/2,0,5,height,4,[0xadb5cd,0xd8b8bd,0x97b0be,0xd9c5b5][i%4]);
    box(block,0,height,0,5.14,.22,4.22,0x907c96);
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      if((i+j+k)%4===0)continue;
      box(block,(j-1.5)*1.1,height-.83-k*1.24,2.01,.55,.72,.06,distantWindows);
    }
    ball(street,13*Math.cos(a),.48,1+13*Math.sin(a),2.45,1.03+.27*Math.cos(i),2.3,0x568e83);
  }
  for(let i=-5;i<=5;i++){
    const x=2.42*i, z=6.35+1.28*Math.cos(i*4.73);
    const tree=group(street,x,0,z);
    tree.scale.setScalar(.92+.16*Math.sin(i*23));
    tube(tree,0,1.09,0,.12,.19,2.22,0x755260);
    for(let j=-1;j<=1;j++)ball(tree,.65*j,j?2.34:3,.24*j,1.03,j?.98:1.28,1.04,
      i%3===0?[0xd381a6,0xf6b2bf,0xe497ae][j+1]:[0x599888,0x96bd8e,0x72aa8d][j+1]);
  }
  for(const side of [-1,1]){
    const end=group(street,side*11,0,1.7);
    end.rotation.y=-side*Math.PI/2;
    box(end,0,.42,0,4.9,.82,.6,0x97727a,.08);
    for(let j=-2;j<=2;j++)ball(end,j,.98,0,.66,.6,.54,j%2?0x77a394:0x56897b);
    for(const x of [-1.95,1.95]){
      tube(end,x,1.32,0,.12,.19,2.64,0x634955);
      ball(end,x,2.76,0,1.48,1.67,1.43,0x65937b);
      ball(end,x*.83,3.53,0,1.13,1.07,1.34,0x96b685);
    }
  }
  for(const y of [.28,.67])box(street,0,y,4.3,24,.085,.086,ivory);
  for(let j=-12;j<=12;j++)box(street,j,.42,4.29,.13,.86,.13,ivory,.035);
  for(let i=0;i<170;i++){
    const x=10*Math.sin(i*17.47), z=4.05+4.7*(.5+.5*Math.cos(i*3.51));
    ball(street,x,0,z,.18,.052,.15,i%2?0x48636a:0x435a68);
    if(i%4===0)ball(street,x,.052,z,.055,.055,.055,i%8?0xc585a8:0xd1aba2);
  }
  box(street,0,-.075,1.7,30,.14,3.5,0xb18b94);
  for(let i=-13;i<=13;i++) for(let j=0;j<3;j++)
    box(street,i*1.04+(j%2)*.52,-.02,.72+j*1.01,1.025,.055,.993,(i+j)%2?0xd7abb0:0xc99fa7,.02);
  for(let i=-10;i<11;i++) {
    const x=i*1.45;
    ball(street,x,.7,-4.7,2,1.6+.7*Math.cos(i),1.4,0x393957);
    if(Math.abs(x)<2.3||Math.abs(x)>6.6) {
      tube(street,x,.97,-1,.105,.19,2,0x564058);
      for(let j=0;j<4;j++)ball(street,x+.56*Math.cos(j*1.8),2.36+j*.21,-1+.3*Math.sin(j),.93,.9,.79,[0x626498,0x916397,0xb676a6,0x8d75a4][j]);
    }
    for(const z of [-.18,3.68]) {
      if(z<0 && Math.abs(Math.abs(x)-4.35)<.9) continue;
      ball(street,x,.045,z,.8,.29,.36,i%2?0x52797a:0x3f6971);
      for(let j=0;j<4;j++)ball(street,x-.48+j*.3,.28+.054*Math.sin(i+j),z+.12,.073,.066,.074,j%2?0xf49eb2:0xf1c29b);
    }
  }
  function house(x,isHome) {
    const h=group(street,x,0,0);
    box(h,0,1.53,-1.62,4.3,3.06,3.2,isHome?0xedacac:0xc9b1c9,.08);
    box(h,0,.19,.005,4.4,.38,.13,0x945872);
    for(const sd of [-1,1]) {
      box(h,sd*1.15,3.72,-1.55,2.85,.23,3.85,isHome?0x9c496e:0x56537e,.055).rotation.z=-sd*.54;
      box(h,sd*1.15,3.72,.37,2.89,.13,.14,ivory,.035).rotation.z=-sd*.54;
      box(h,sd*1.39,1.52,.035,1.07,1.58,.17,ivory,.08);
      streetWindows.push(box(h,sd*1.39,1.52,.145,.88,1.38,.06,isHome?warm:unlit(0x897ea9)));
      box(h,sd*1.39,1.52,.19,.055,1.42,.05,ivory);
      box(h,sd*1.39,1.56,.19,.92,.06,.05,ivory);
      box(h,sd*1.39,.75,.22,1.22,.1,.4,ivory,.03);
      glow(h,sd*1.39,1.55,.24,2.2,isHome ? .38 : .12);
    }
    const gable=new THREE.Shape();gable.moveTo(-2.13,3);gable.lineTo(0,4.36);gable.lineTo(2.13,3);gable.closePath();
    put(h,new THREE.ShapeGeometry(gable),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:isHome?0xe89ca5:0xad9ebe}),0,0,-.02);
    tube(h,0,3.52,.023,.305,.305,.08,ivory,32).rotation.x=Math.PI/2;
    tube(h,0,3.52,.072,.235,.235,.034,isHome?warm:unlit(0x72628e),32).rotation.x=Math.PI/2;
    box(h,0,3.52,.101,.035,.5,.045,ivory);box(h,0,3.52,.101,.5,.035,.045,ivory);
    box(h,0,1.11,.1,1.3,2.24,.23,ivory,.08);
    box(h,0,1.06,.222,1.1,2.1,.02,isHome?warm:unlit(0x392d50));
    const door=group(h,-.55,0,.235);
    box(door,.55,1.06,0,1.1,2.1,.11,isHome?0x557e82:0x84496b,.04);
    box(door,.55,1.53,.08,.63,.68,.05,isHome?milk:unlit(0x8880a6),.025);
    ball(door,.91,1,.105,.075,.075,.06,gold);
    box(h,0,2.64,.09,2.98,.62,.19,0x61435e,.07);
    const label=texture(768,160,(g,W,H)=>{
      g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe6bc';g.font='bold 81px Malgun Gothic, sans-serif';
      g.fillText(isHome?BL(1022 /* ✦ 우리 집 ✦ */):BL(989 /* 발레학원 */),W/2,H/2);
    });
    print(h,0,2.65,.194,2.8,.56,label);
    if(isHome) lanterns.push(bulb(h,0,2,.87,.62,4));
    return door;
  }
  const academyDoor=house(-4.35,false), homeDoor=house(4.35,true);
  for (const x of [-1.7,1.7]){
    tube(street,x,1.32,.23,.044,.075,2.64,0x473855);
    tube(street,x,.2,.23,.115,.18,.4,0x473855);
    tube(street,x,2.84,.23,.235,.16,.5,warm,6);
    tube(street,x,3.18,.23,.035,.32,.23,0x554259,6);
    lanterns.push(glow(street,x,2.86,.31,2.7,.65),bulb(street,x,2.65,.7,.75,4.2));
  }
  for(let i=0;i<35;i++){
    const m=ball(street,Math.sin(i*37)*7,.3+(i%17)*.17,1+Math.cos(i)*1.5,.021,.021,.021,milk);
    motes.push([m,m.position.y]);glow(m,0,0,0,.22,.6);
  }
  // 학원과 같은 눈높이, 바닥재와 몰딩. 현관 복도에서 세 방으로 이어진다.
  const wallColor=0xfff1ec, trim=0xfffbf6, oak=0xbf8e6e, sage=0x99beb8, white=0xfffaf6;
  const obstacles=[], doors=[], windows=[];
  const roomSky=new THREE.HemisphereLight(0xfff7f0,0xd2b8b0,.61);
  const sun=new THREE.DirectionalLight(0xfff1e6,.28);sun.position.set(4,10,6);
  room.add(roomSky,sun);
  function block(x,z,w,d){
    obstacles.push([x-w/2-.22,x+w/2+.22,z-d/2-.22,z+d/2+.22]);
  }
  function furniture(x,z,w,h,d,c) {
    block(x,z,w,d);return box(room,x,h/2,z,w,h,d,c,.025);
  }
  function floor(x,z,w,d,map) {
    const tex=map.clone(); tex.repeat.set(w*.48,d*.48);tex.needsUpdate=true;
    const mesh=put(room,new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:tex}),x,0,z);
    mesh.rotation.x=-Math.PI/2;
  }
  floor(0,2.65,11.6,3.7,floorMap);
  floor(-4.05,-1.6,3.5,4.8,floorMap);
  floor(-1.025,-1.6,2.55,4.8,tileMap);
  floor(3.025,-1.6,5.55,4.8,floorMap);
  box(room,0,3.25,.25,11.7,.1,8.6,0xfffaf6);
  function wall(x,z,w,d,c=0xe9c7be){
    const across=w>d;
    block(x,z,w,d);
    box(room,x,1.6,z,w,3.2,d,wallColor);
    for(const [y,h,color,extra] of [[.47,.94,c,.025],[.96,.055,trim,.065],[.055,.11,trim,.065],[3.14,.12,trim,.065]]){
      box(room,x,y,z,w+(across?0:extra),h,d+(across?extra:0),color);
    }
  }
  wall(0,-4,11.7,.16);wall(0,4.5,11.7,.16);
  for(const x of [-5.8,5.8])wall(x,.25,.16,8.55);
  for(const x of [-2.3,.25])wall(x,-1.6,.16,4.8);
  function sign(x,y,z,title,back=false) {
    const tex=texture(384,100,(g,w,h)=>{
      g.fillStyle='#916454';g.fillRect(0,0,w,h);
      g.fillStyle='#fff6eb';g.font='bold 66px Malgun Gothic, sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(title,w/2,h/2);
    });
    const plaque=print(room,x,y,z,1.05,.275,tex);
    if(back)plaque.rotation.y=Math.PI;
  }
  const centers={kitchen:-4.05,bath:-1.025,bedroom:2.5};
  const openDoors=new Set();
  function toggleDoor(name) {
    if(openDoors.has(name)){
      if(Math.abs(position.z-.8)<.43&&Math.abs(position.x-centers[name])<.82)return;
      openDoors.delete(name);
    }else openDoors.add(name);
    route=[];goal='';turnTarget=null;
  }
  // 직접 걸을 때는 닫힌 문 앞에서 멈추고, 목적지 이동은 문 앞에서 열리기를 기다린다.
  function pass(x,z,auto){
    for(const d of doors){
      if(d.sd<0||Math.abs(x-d.x)>.76||Math.abs(z-d.z)>.34)continue;
      if(auto)openDoors.add(d.name);
      if(Math.abs(d.leaf.position.x-d.x)<.94)return false;
    }
    return true;
  }
  for(const [name,title,left,right,color] of [
    ['kitchen',BL(1014 /* 주방 */),-5.8,-2.3,0xbad1c4],['bath',BL(1023 /* 화장실 */),-2.3,.25,0xaccbd7],['bedroom',BL(1024 /* 침실 */),.25,5.8,0xe4b1b8]
  ]){
    const x=centers[name], z=.8, half=.76;
    wall((left+x-half)/2,z,x-half-left,.16);
    wall((right+x+half)/2,z,right-x-half,.16);
    box(room,x,2.79,z,2*half,.82,.16,wallColor);
    box(room,x,2.38,z,1.66,.092,.225,trim);
    sign(x,2.61,z+.086,title);sign(x,2.61,z-.086,title,true);
    for(const sd of [-1,1]){
      box(room,x+sd*half,1.19,z,.08,2.38,.22,trim);
      const leaf=group(room,x+sd*.38,0,z);
      box(leaf,0,1.17,0,.751,2.34,.055,color);
      box(leaf,0,1.57,0,.61,1.19,.065,white);
      box(leaf,0,1.57,0,.535,1.11,.076,name==='bath'?0xd1e5ed:0xf8e2d0);
      box(leaf,-sd*.29,1.04,0,.047,.28,.119,wood);
      for(const side of [-1,1])box(room,x+sd*.77,1.05,z+side*.124,.071,.38,.05,gold,.018);
      doors.push({leaf,sd,x,name,z});
    }
  }
  const exit=group(room,2.5,0,4.345);
  box(exit,0,1.17,0,1.55,2.34,.108,trim);
  box(exit,0,1.13,-.057,1.4,2.26,.055,unlit(0xffeed3));
  const front=group(exit,.7,0,-.12);
  box(front,-.7,1.13,0,1.4,2.26,.055,0x967566);
  for(const y of [.55,1.61])box(front,-.7,y,-.037,1.18,.86,.044,0xae8973);
  ball(front,-1.21,1.04,-.114,.058,.058,.058,gold);
  sign(2.5,2.6,4.35,BL(1025 /* 현관 */),true);
  box(room,2.5,.012,3.76,1.73,.024,.87,0xab9484,.01);
  for(const [x,z] of [[-4.05,-1.5],[-1.025,-1.5],[2.8,-1.35],[-2,2.65],[3,2.65]]){
    tube(room,x,3.14,z,.32,.32,.084,white);
    tube(room,x,3.089,z,.296,.296,.035,milk);
    const light=new THREE.PointLight(0xfff0de,.34,6.8);light.position.set(x,2.86,z);room.add(light);
  }
  function windowPane(x,w) {
    const shell=group(room,x,1.91,-3.89);
    box(shell,0,0,0,w+.1,1.57,.089,trim);
    const pane=print(shell,0,0,.05,w,1.46,skyArt(512,384));windows.push(pane);
    box(shell,0,0,.075,.052,1.48,.04,trim);
    box(shell,0,-.18,.075,w,.044,.04,trim);
    box(shell,0,-.785,.07,w+.27,.07,.25,trim);
  }
  // 현관 신발장, 옷걸이, 액자
  furniture(.1,4.08,1.95,.94,.61,oak);
  for(const s of [-1,1]){
    box(room,.1+s*.47,.47,3.763,.892,.83,.046,ivory);
    ball(room,.1+s*.088,.64,3.7,.035,.035,.035,wood);
  }
  plant(room,.62,.95,4.04,.68);
  furniture(5.17,3.56,.5,.42,.53,ivory);plant(room,5.17,.42,3.56,1.15);
  box(room,-3.05,1.84,4.32,1.65,.12,.11,oak);
  for(const x of [-3.58,-3.05,-2.52])ball(room,x,1.84,4.23,.056,.056,.096,gold);
  box(room,-3.58,1.39,4.22,.41,.75,.105,0x8497b1,.05);
  // 복도 끝 작은 거실. 통로와 주방 미닫이문 앞은 비워 둔다.
  const sofa=group(room,-5.02,0,2.81);
  block(-5.02,2.81,1.04,2.19);
  box(sofa,0,.245,0,1.04,.39,2.19,teal,.11);
  box(sofa,-.405,.703,0,.286,.94,2.19,sage,.104);
  for(const side of [-1,1]){
    box(sofa,.05,.465,.465*side,.862,.214,.91,0xb2d4c7,.093);
    box(sofa,.01,.56,.994*side,1,.33,.214,sage,.091);
    box(sofa,-.16,.787,.673*side,.229,.454,.468,side>0?ivory:0xeab1a7,.089).rotation.z=.26;
  }
  box(room,-3.545,.011,2.82,1.91,.018,2.027,0xe6cbb3,.01);
  for(const dx of [-.816,.816])box(room,-3.545+dx,.022,2.82,.049,.01,1.91,ivory);
  const table=group(room,-3.46,0,3.31);
  block(-3.46,3.31,.923,.923);
  tube(table,0,.268,0,.183,.262,.506,wood);
  tube(table,0,.551,0,.487,.487,.091,oak);
  const pot=group(table,0,.6,.143);
  plant(pot,0,0,0,.67);
  const flowers=Array.from({length:6},(_,i)=> {
    const a=2.4*i, stem=group(pot,.154*Math.sin(a),.542+.042*(i%3),.154*Math.cos(a));
    for(let j=0;j<5;j++)ball(stem,.047*Math.cos(j*1.256),.047*Math.sin(j*1.256),0,.042,.046,.046,i%2?0xe78997:ivory);
    ball(stem,0,0,0,.042,.042,.05,gold);
    return stem;
  });
  const mug=group(table,-.11,.606,-.212);
  tube(mug,0,.089,0,.09,.074,.178,white);
  tube(mug,0,.18,0,.077,.077,.006,wood);
  put(mug,new THREE.TorusGeometry(.047,.015,8,18),white,-.075,.09,0);
  const hand=group(mug,-.148,.084,.014);hand.visible=false;
  ball(hand,0,0,0,.079,.056,.078,0xffe3cc);
  for(let i=0;i<3;i++)ball(hand,.041,.026-i*.025,.042,.048,.018,.022,0xffe3cc);
  ball(hand,.01,.058,-.023,.059,.024,.032,0xffe3cc);
  const sleeve=group(hand,-.033,-.034,.023);
  tube(sleeve,0,-.39,0,.076,.122,.8,0x97b5c4);
  tube(sleeve,0,-.054,0,.081,.083,.083,ivory);
  let seat=0;
  function picture(x,y,z) {
    box(room,x,y,z,1.25,.9,.055,oak);
    print(room,x,y,z+.033,1.12,.77,texture(384,256,(g,w,h)=>{
      g.fillStyle='#efd4bd';g.fillRect(0,0,w,h);
      g.fillStyle='#fff0ce';g.beginPath();g.arc(275,73,36,0,7);g.fill();
      for(let j=0;j<3;j++){g.fillStyle=['#b3c9bc','#8bac9d','#678685'][j];g.beginPath();g.moveTo(0,h);
        for(let i=0;i<=w;i+=2)g.lineTo(i,125+42*j+28*Math.sin(i/52+2*j));g.lineTo(w,h);g.fill();}
    }));
  }
  picture(4.46,1.83,.921);
  // ㄱ자 조리대, 냉장고, 싱크대와 가스레인지
  windowPane(-3.66,1.73);
  furniture(-5.135,-3.34,.96,2.13,.96,0xe5e4db);
  box(room,-5.135,1.36,-2.84,.944,.035,.036,0x999c9e);
  for(const y of [1.04,1.65])box(room,-4.79,y,-2.817,.052,.41,.068,0x929896,.018);
  furniture(-3.525,-3.42,2.15,.88,.87,sage);
  furniture(-5.27,-1.84,.81,.88,1.82,sage);
  box(room,-3.525,.917,-3.42,2.22,.099,.91,white,.024);
  box(room,-5.27,.917,-1.84,.87,.099,1.87,white,.024);
  for(let i=0;i<3;i++){
    box(room,-4.24+.718*i,.445,-2.978,.683,.81,.033,0xbdd6c6);
    box(room,-4.24+.718*i,.714,-2.948,.22,.03,.049,0x766361);
  }
  box(room,-3.95,.967,-3.4,.92,.029,.59,0xa8b6bc,.012);
  box(room,-3.95,.987,-3.4,.796,.021,.488,0x718491);
  tube(room,-3.95,1.136,-3.74,.036,.036,.34,0xb6c1c9);
  box(room,-3.95,1.298,-3.6,.07,.065,.35,0xb6c1c9,.021);
  tube(room,-3.95,1.25,-3.45,.04,.04,.106,0xb6c1c9);
  box(room,-5.24,.981,-1.91,.69,.038,1.42,0x41464b,.012);
  for(const z of [-2.265,-1.545]){
    tube(room,-5.24,1.012,z,.249,.249,.027,0x919295);
    tube(room,-5.24,1.03,z,.207,.207,.023,0x34353c);
  }
  tube(room,-5.24,1.156,-2.265,.205,.196,.241,0xbb6b5a);
  tube(room,-5.24,1.284,-2.265,.213,.215,.033,ivory);
  ball(room,-5.24,1.33,-2.265,.057,.045,.057,0x544344);
  plant(room,-2.808,.97,-3.56,.57);
  // 욕실의 타일, 세면대와 거울, 변기, 수건
  for(let j=0;j<8;j++)for(let i=0;i<6;i++)box(room,-2.02+i*.396,.2+j*.394,-3.895,.388,.387,.032,0xd4e6e3);
  furniture(-1.625,-3.5,.845,.795,.66,0xabc8cd);
  box(room,-1.625,.844,-3.49,.94,.18,.706,white,.085);
  ball(room,-1.625,.925,-3.41,.336,.024,.233,0xb5cbd6);
  tube(room,-1.625,1.017,-3.745,.034,.034,.193,0x909c9e);
  box(room,-1.625,1.114,-3.656,.064,.057,.239,0x909c9e);
  box(room,-1.625,1.773,-3.836,.96,1.1,.085,trim,.04);
  box(room,-1.625,1.773,-3.785,.85,.98,.025,0xaecbd5);
  block(-.502,-3.285,.652,1.16);
  box(room,-.502,.573,-3.665,.602,.737,.302,white,.083);
  tube(room,-.502,.951,-3.67,.045,.045,.02,0x9b9b9b);
  tube(room,-.502,.201,-3.246,.243,.184,.402,white);
  ball(room,-.502,.393,-3.18,.32,.177,.423,white);
  ball(room,-.502,.536,-3.18,.338,.049,.43,0xdbebef);
  box(room,.033,1.52,-1.645,.09,.066,.95,0xb2b3b8);
  box(room,-.015,1.195,-1.68,.055,.71,.643,0xe6aab0);
  box(room,-1.612,.012,-2.397,.93,.019,.63,0x82b6b2);
  // 침실은 책상, 짧은 커튼, 협탁과 평범한 침대로 구성한다.
  windowPane(1.85,2.18);
  for(const x of [.818,2.87])for(let i=0;i<4;i++)box(room,x+(i-1.5)*.109,1.894,-3.703,.137,1.714,.11,i%2?0xc38d90:0xd6a2a1,.046);
  block(1.638,-3.321,2.07,.945);
  box(room,1.638,.813,-3.321,2.07,.114,.945,oak,.038);
  for(const x of [.721,2.555])for(const z of [-3.682,-2.968])box(room,x,.377,z,.085,.754,.085,wood);
  furniture(1.35,-2.33,.6,.47,.567,0xa5b6b6);
  box(room,1.35,.708,-2.07,.6,.558,.083,0xa5b6b6,.03);
  for(let i=0;i<5;i++)box(room,.946+i*.084,1.064,-3.42,.076,.388,.292,[rose,teal,ivory,oak,sage][i]);
  box(room,1.856,.894,-3.214,.51,.039,.384,0xfff9ec);
  plant(room,2.399,.876,-3.56,.52);
  furniture(5.311,-3.266,.571,.599,.625,oak);
  box(room,5.311,.37,-2.95,.481,.335,.044,ivory);
  ball(room,5.311,.38,-2.91,.036,.036,.036,gold);
  tube(room,5.311,.834,-3.266,.032,.032,.484,wood);
  const lamp=tube(room,5.311,1.096,-3.266,.141,.21,.277,warm);
  const reading=bulb(room,5.311,1.133,-3.061,.58,3);
  picture(4.149,2.079,-3.823);
  box(room,2.523,.01,-1.493,1.165,.02,2.337,0xddb9a5);
  for(const x of [2.05,3])box(room,x,.023,-1.493,.035,.008,2.195,ivory);
  const bed=group(room,4.108,0,-2.179);
  block(4.108,-2.179,1.694,2.88);
  box(bed,0,.226,0,1.698,.384,2.894,oak,.054);
  box(bed,0,.483,0,1.66,.235,2.863,white,.097);
  box(bed,0,.682,-1.451,1.747,1.279,.127,oak,.061);
  box(bed,0,.893,-1.382,1.565,.698,.089,0xd4a696,.043);
  box(bed,0,.688,-.997,1.154,.204,.646,ivory,.09).rotation.x=.12;
  const quilt=group(bed);
  const linen=texture(256,256,(g,w,h)=>{
    g.fillStyle='#d58f9d';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      g.fillStyle=i%2?'#f6d6c7':'#be7884';g.fillRect(0,185+i*13,w,4);
    }
  });
  box(quilt,0,.609,.406,1.742,.212,2.113,new THREE.MeshStandardMaterial({map:linen}),.102,32);
  box(quilt,0,.702,-.536,1.716,.096,.277,0xf8d5c6,.048,30);
  // 이불 가운데만 몸을 따라 올라오고 양쪽 끝은 매트리스에 닿는다.
  const fabric=quilt.children.map(mesh=>{
    mesh.geometry=mesh.geometry.clone();
    const p=mesh.geometry.attributes.position,base=p.array.slice(),lift=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i)+mesh.position.z;
      lift.push((1-ease((Math.abs(x)-.105)/.75))*(.319-.072*ease((z+.45)/1.1))*(1-ease((z-.875)/.52)));
    }
    return {mesh,p,base,lift};
  });
  let lastCover=-1;
  function drawQuilt(cover){
    if(cover===lastCover)return;
    lastCover=cover;
    for(const {mesh,p,base,lift} of fabric){
      for(let i=0;i<p.count;i++)p.setY(i,base[i*3+1]+cover*lift[i]);
      p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
    }
  }
  const position=actor.position, aim=new THREE.Vector3();
  const dayPane=unlit(0xc3e3f5), windowNight=windows.map(w=>w.material);
  const streetNight=streetWindows.map(w=>w.material);
  const morningSky=texture(1200,700,(g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h*.62);
    gradient.addColorStop(0,'#91cffa');gradient.addColorStop(1,'#fff1da');
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(255,255,255,.62)';
    for(let i=0;i<6;i++){
      g.beginPath();
      for(let j=-1;j<=1;j++)g.ellipse(i*223+30+j*39,99+69*Math.sin(17*i)+(j?8:0),55,j?16:31,0,0,Math.PI*2);
      g.fill();
    }
  });
  const angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
  const actions=document.getElementById('homeNav');
  let mode='off', timer=0, day=false, route=[], goal='', yaw=0, pitch=0, stride=0, turnTarget=null;
  const action=document.getElementById('homeAction'),lids=document.getElementById('eyelids');
  let doing='',progress=0;
  const laptop=group(room,1.744,.884,-3.2);
  box(laptop,0,0,0,.86,.041,.454,0x766775,.018);
  box(laptop,0,.319,-.196,.854,.582,.047,0x544c63,.024);
  const desktop=texture(512,320,(g,w,h)=>{
    g.fillStyle='#334e6d';g.fillRect(0,0,w,h);
    g.fillStyle='#f7d1d9';g.font='bold 40px Malgun Gothic';g.fillText(BL(1026 /* 발레 수업 노트 */),53,84);
    g.font='32px Malgun Gothic';g.fillStyle='#fff8ef';g.fillText(BL(1027 /* 01 수업 순서 */),56,173);g.fillText(BL(1028 /* 02 나의 일기 */),56,244);
  });
  print(laptop,0,.316,-.167,.778,.494,desktop);
  for(let i=0;i<4;i++)box(laptop,0,.027,-.102+i*.065,.755,.011,.042,0x484451);
  const plate=group(room,-5.215,.999,-.955);
  box(room,-5.247,.92,-.868,.833,.098,.617,white,.021);
  block(-5.247,-.868,.833,.617);
  tube(plate,0,0,0,.292,.221,.051,white);
  const food=group(plate);
  box(food,0,.06,0,.329,.05,.339,0xc38747,.025);
  ball(food,0,.091,0,.135,.026,.125,white);
  ball(food,0,.117,0,.069,.048,.07,0xffbb41);
  const soup=group(food), toastFood=food.children.slice(0,-1);
  tube(soup,0,.086,0,.235,.13,.15,white);
  tube(soup,0,.165,0,.22,.22,.01,0xe1a75a);
  for(let i=0;i<6;i++)ball(soup,.13*Math.sin(i*2.4),.179,.12*Math.cos(i*2.4),.036,.019,.029,i%2?sage:ivory);
  const cup=group(room,-3.065,.976,-3.158);
  tube(cup,0,.121,0,.109,.081,.24,0x94cabc);
  tube(cup,0,.244,0,.094,.094,.008,0xcef0ff);
  put(cup,new THREE.TorusGeometry(.067,.018,8,20),0x94cabc,.105,.13,0);
  const kit=group(room,2.385,.88,-3.087);
  box(kit,0,.094,0,.32,.19,.206,ivory,.028);
  box(kit,0,.189,0,.341,.046,.22,teal,.019);
  box(kit,0,.099,.106,.103,.033,.01,teal);
  box(kit,0,.099,.106,.034,.102,.01,teal);
  let returning=false;
  const water=tube(room,-1.625,1.009,-3.55,.012,.026,.194,0x85d7ff);
  water.visible=false;
  const splash=Array.from({length:12},()=>ball(room,0,0,0,.019,.029,.019,0xaae6ff));
  splash.forEach(s=>s.visible=false);
  const catMesh=alleyCat.model;
  street.add(catMesh);catMesh.position.set(-.71,0,2.67);catMesh.scale.setScalar(1.52);
  const toy=ball(street,-.46,.08,3.02,.079,.079,.079,0xff8d93);
  const restroom=document.getElementById('restroom');
  restroom.onclick=()=>navigate('toilet');
  function offer(){
    let k='';
    if(position.z>1.3&&position.x< -3.62)k='lounge';
    if(position.z<.55&&position.x<-2.3)k='eat';
    if(position.z<.55&&position.x> -2.3&&position.x<.24)k='wash';
    if(position.z< -1.05&&position.x<2.69&&position.x>.25)k='desk';
    if(position.z<-.72&&position.x>=2.69&&!home.covered()&&!day)k='bed';
    restroom.hidden=k!=='wash'||!!route.length;
    action.hidden=!k||!!route.length;
    if(!k)return;
    const done=home.done(k);
    const caption=k==='lounge'?BL(1029 /* 소파에서 쉬기 */):k==='desk'?BL(1030 /* 컴퓨터 열기 */):k==='bed'?(day?BL(1031 /* 침대에서 쉬기 */):BL(1032 /* 잠들기 */)):k==='eat'?(done?BL(1033 /* ✓ 식사 완료 */):[BL(1034 /* 아침 먹기 */),BL(1035 /* 점심 먹기 */),BL(1036 /* 저녁 먹기 */)][home.slot()]):(done?BL(1037 /* ✓ 세수 완료 */):BL(1038 /* 세수하기 */));
    if(action.textContent!==caption)action.textContent=caption;
    action.disabled=!!done;
    action.onclick=()=>navigate(k);
  }
  function activity(dt,t){
    progress+=dt;
    if(doing==='toilet'){
      if(progress>=2.15){
        doing='';release();actions.hidden=false;
        document.body.classList.remove('privacy');home.complete('toilet');
      }
      return;
    }
    if(doing==='tea'){
      const f=ease(progress/.91)*(1-ease((progress-1.72)/.91));
      mug.position.set(-.11-.49*f,.606+.363*f,-.212-.313*f);
      mug.rotation.z=.52*f;
      hand.visible=progress<2.64;
      sleeve.rotation.z=-.62-.52*f;
      if(progress>=2.7){doing='';release();home.complete('tea');}
      return;
    }
    const wash=doing==='wash';
    yaw=angle(yaw,wash?0:1.76,1-Math.exp(-dt*8));
    pitch=lerp(pitch,wash?-.44:-.39,1-Math.exp(-dt*8));
    water.visible=wash;
    splash.forEach((s,i)=>{
      s.visible=wash;const f=(progress*2+i*.23)%1;
      s.position.set(-1.625+Math.cos(i*4)*f*.25,.948+f*(1-f)*.48,-3.48+Math.sin(i*4)*f*.16);
    });
    if(!wash){
      const bite=ease((progress-.46)/1.1);
      food.position.set(.78*bite,.42*Math.sin(bite*2.1),-.143*bite);
      food.scale.setScalar(1-ease((progress-1.14)/.53));
    }
    if(progress>=1.88){
      water.visible=false;splash.forEach(s=>s.visible=false);
      if(!wash)food.visible=false;
      const completed=doing;doing='';release();home.complete(completed);
    }
  }
  const free=(x,z)=>x>=-5.47&&x<=5.47&&z>=-3.67&&z<=4.18&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
  function release(){for(const k in keys)keys[k]=false;}
  function setMode(next){
    mode=next;timer=0;route=[];goal='';turnTarget=null;release();
    restroom.hidden=true;actions.hidden=mode!=='home';
    document.getElementById('goHall').hidden=!day||home.covered();
    const nap=document.getElementById('napBtn');
    nap.hidden=!home.covered();nap.textContent=day?(home.slot()?BL(1039 /* 저녁까지 쉬기 */):BL(1040 /* 점심까지 쉬기 */)):BL(1041 /* 침대에서 잠들기 */);
    action.hidden=true; lids.style.opacity='0';
    document.body.classList.toggle('indoors',mode==='home');
    document.body.classList.toggle('sleeping',['sleep','finished','wake','nap'].includes(mode));
    document.getElementById('help').textContent=mode==='home'?BL(1042 /* 문을 눌러 열고 닫기 · 바닥을 눌러 걷기 */):BL(1043 /* ▲▼ 걷기 · ◀▶ 돌기 · 화면을 끌어 둘러보기 */);
  }
  function lighting(isDay){
    day=isDay;doing='';food.position.set(0,0,0);food.scale.setScalar(1);plate.visible=true;food.visible=!home.done('eat');
    soup.visible=home.slot()>0;toastFood.forEach(o=>o.visible=!soup.visible);
    roomSky.intensity=day ? .71:.61;
    sun.intensity=day ? .34:.245;
    reading.intensity=day?0:.58;lamp.material=day?mat(ivory):warm;
    windows.forEach((w,i)=>w.material=day?dayPane:windowNight[i]);
    street.background=day?morningSky:streetSky;
    lawn.material=mat(day?0x86b395:0x334e56);
    distantWindows.color.set(day?0xc9eaff:0xffd999);
    skyLight.color.set(day?0xffffff:0xd9daff);
    skyLight.intensity=day ? .78:.62;
    streetSun.intensity=day ? .44:.36;
    streetWindows.forEach((w,i)=>w.material=day?dayPane:streetNight[i]);
    lanterns.forEach(l=>l.visible=!day);
    motes.forEach(([m])=>m.visible=!day);
  }
  let doorTime=0;
  function outside(back=false){
    returning=back;openDoors.clear();doorTime=0;
    setMode('street');street.add(actor);actor.visible=false;front.rotation.y=0;
    homeDoor.rotation.y=academyDoor.rotation.y=0;
    const from=returning?-4.35:4.35;
    position.set(from,0,1.91);yaw=Math.sign(from)*Math.PI/2;pitch=-.115;stride=0;
    action.textContent=returning?BL(1044 /* 현관문 열고 집에 들어가기 */):BL(1045 /* 문 열고 학원에 들어가기 */);
    action.disabled=false;action.onclick=openStreetDoor;
    if(!returning)onCommute();
  }
  const nearStreetDoor=()=>Math.hypot(position.x-(returning?4.35:-4.35),position.z-.34)<2.13;
  function openStreetDoor(){
    if(mode!=='street'||doorTime)return;
    if(!nearStreetDoor()){
      document.getElementById('help').textContent=BL(1046 /* 조금 더 가까이 걸어가서 문을 눌러 주세요 */);
      return;
    }
    route=[];release();doorTime=.001;action.hidden=true;
  }
  function begin(light=false){lighting(light);quilt.position.set(0,0,0);outside(true);}
  function resume(light){lighting(light);enter();}
  function stay(){setMode('home');}
  function enter(){
    setMode('home');room.add(actor);actor.visible=false;drawQuilt(0);
    position.set(2.5,0,3.72);yaw=0;pitch=-.055;stride=0;
    onRoom(day);
  }
  function streetStep(dt,t){
    if(doorTime){
      doorTime+=dt;
      const door=returning?homeDoor:academyDoor;
      door.rotation.y=1.48*ease(doorTime/.42);
      yaw=angle(yaw,Math.atan2(position.x-door.parent.position.x,position.z-.2),1-Math.exp(-dt*12));
      pitch=lerp(pitch,-.12,1-Math.exp(-dt*9));
      if(doorTime>.49){doorTime=0;if(returning)enter();else onAcademy();}
      return;
    }
    const ox=position.x,oz=position.z;
    const turn=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight));
    const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
    const step=dt*2.38;
    if(turn||f){
      route=[];yaw+=turn*dt*2.1;
      position.x-=Math.sin(yaw)*step*f;position.z-=Math.cos(yaw)*step*f;
    }else if(route.length){
      const dx=route[0][0]-ox,dz=route[0][1]-oz,len=Math.hypot(dx,dz);
      const r=Math.min(step,len)/(len||1);
      position.x+=dx*r;position.z+=dz*r;
      if(len<=step+.005)route=[];
    }
    position.x=clamp(position.x,-5.85,5.85);position.z=clamp(position.z,.64,3.04);
    stride=lerp(stride,Math.hypot(position.x-ox,position.z-oz)>.001?1:0,1-Math.exp(-dt*9));
    action.hidden=!nearStreetDoor();
    const help=document.getElementById('help');
    if(turn||f||route.length||!action.hidden)help.textContent=action.hidden?BL(1047 /* ▲▼ 걷기 · ◀▶ 돌기 · 가까이 가서 문 누르기 */):BL(1048 /* 문을 눌러 들어가세요 */);
  }
  // 방끼리는 복도를 통해서만 이동한다. 직선 경로에 가구가 있으면 문과 통로를 경유한다.
  const points=Object.values(centers).flatMap(x=>[[x,1.61],[x,.03],[x,-1.24],[x,-2.01]]);
  points.push([4.22,.016],[5.32,.016],[5.32,-2.07],[2.84,-1.9],[.91,-1.01],[-3.27,-1.33],[-1.03,-2.24],[2.5,3.15]);
  function clearLine(a,b){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.07);
    for(let i=1;i<=n;i++)if(!free(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return false;
    return true;
  }
  function pathTo(to){
    const start=[position.x,position.z],queue=[[start]],seen=new Set();
    while(queue.length){
      const path=queue.shift(),last=path[path.length-1];
      if(clearLine(last,to))return [...path.slice(1),to];
      for(const next of points)if(!seen.has(next)&&clearLine(last,next)){
        seen.add(next);queue.push([...path,next]);
      }
    }
    return [];
  }
  const destinations={bedroom:[2.5,-.328],kitchen:[-4.05,-1.04],bath:[-1.025,-.92],bed:[2.874,-1.945],hall:[2.5,2.41],desk:[2.12,-2.26],toilet:[-.62,-2.24],wash:[-1.625,-2.32],eat:[-4.03,-1.18],work:[2.5,3.995]};
  destinations.lounge=[-4.21,2.666];
  function navigate(name,to=destinations[name]){
    if(doing||home.paused()||mode!=='home'||(name==='work'&&(!day||home.covered()))||!to||!free(...to))return;
    const path=pathTo(to);
    if(!path.length)return;
    release();turnTarget=null;route=path;goal=name;
  }
  for(const b of actions.querySelectorAll('button'))b.onclick=()=>navigate(b.dataset.at);
  function arrive(){
    const name=goal;goal='';
    if(name==='lounge'){turnTarget=[-1.97,-.31];yaw=-1.97;pitch=-.31;home.lounge();return;}
    if(name==='work'){home.before(1,()=>outside());return;}
    if(name==='bed'){
      if(day&&!home.covered())return home.requestRest();
      if(day)home.before(home.slot()+1,()=>setMode('nap'));
      else home.before(3,()=>{setMode('sleep');onSleep();});
      return;
    }
    if(name==='toilet'){
      openDoors.delete('bath');
      for(const d of doors)if(d.name==='bath')d.leaf.position.x=d.x+d.sd*.38;
      yaw=Math.PI;pitch=-.025;stride=0;
      action.hidden=restroom.hidden=actions.hidden=true;
      document.body.classList.add('privacy');
      doing=name;progress=0;release();home.start(name);return;
    }
    if(name==='hall')turnTarget=[Math.PI,-.09];
    if(name==='desk'){turnTarget=[.36,-.4];home.computer(day);return;}
    if((name==='eat'||name==='wash')&&!home.done(name)){
      doing=name;progress=0;action.hidden=true;home.start(name);return;
    }
    if(name in centers)turnTarget=name==='bedroom'?[-.62,-.275]:name==='kitchen'?[.13,-.21]:[0,-.29];
  }
  function lookAround(dx,dy){
    if(doing||doorTime||(mode!=='home'&&mode!=='street'))return;
    yaw+=dx*1.95/innerHeight;pitch=clamp(pitch+dy*1.95/innerHeight,-1.22,.72);
    turnTarget=null;route=[];goal='';
  }
  function walk(dt,t){
    const turn=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight));
    const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
    const speed=2.46,step=speed*dt,ox=position.x,oz=position.z;
    if(turn||f){
      route=[];goal='';turnTarget=null;yaw+=turn*dt*2;
      const nx=ox-Math.sin(yaw)*step*f,nz=oz-Math.cos(yaw)*step*f;
      if(free(nx,oz)&&pass(nx,oz,false))position.x=nx;
      if(free(position.x,nz)&&pass(position.x,nz,false))position.z=nz;
    }else if(route.length){
      const [x,z]=route[0],dx=x-ox,dz=z-oz,len=Math.hypot(dx,dz);
      if(len>.02)yaw=angle(yaw,Math.atan2(-dx,-dz),1-Math.exp(-dt*7));
      pitch=lerp(pitch,-.1,1-Math.exp(-dt*6));
      const r=Math.min(step,len)/(len||1);
      if(!pass(ox+dx*r,oz+dz*r,true))return;
      position.x+=dx*r;position.z+=dz*r;
      if(len<=step+.003){route.shift();if(!route.length)arrive();}
    }else if(turnTarget){
      yaw=angle(yaw,turnTarget[0],1-Math.exp(-dt*6));
      pitch=lerp(pitch,turnTarget[1],1-Math.exp(-dt*6));
    }
    stride=lerp(stride,Math.hypot(position.x-ox,position.z-oz)>.001?1:0,1-Math.exp(-dt*9));
  }
  function tap(x,y){
    if(doing||doorTime||(mode!=='home'&&mode!=='street'))return;
    pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pointer,camera);
    if(mode==='street'){
      if(ray.intersectObject(catMesh,true).length){alleyCat.pet();return;}
      if(doorTime)return;
      const door=returning?homeDoor:academyDoor;
      if(ray.intersectObject(door,true).length)return openStreetDoor();
      if(ray.ray.intersectPlane(ground,aim)){
        const dx=aim.x-position.x,dz=aim.z-position.z;
        const step=Math.min(1,1.8/(Math.hypot(dx,dz)||1));
        route=[[clamp(position.x+dx*step,-5.85,5.85),clamp(position.z+dz*step,.64,3.04)]];
      }
      return;
    }
    const hit=ray.intersectObjects(room.children,true).find(h=>{
      for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
      return true;
    });
    if(!hit)return;
    let o=hit.object;
    while(o.parent&&o.parent!==room)o=o.parent;
    if(o===laptop)return navigate('desk');
    if(o===sofa||o===table)return navigate('lounge');
    if(o===cup||o===kit)return home.care();
    if(o===lamp){reading.intensity=reading.intensity?0:.85;lamp.material=reading.intensity?warm:mat(ivory);return;}
    const p=hit.point;
    if(p.z<-2.7&&p.x>-.92&&p.x<-.12&&p.y<1.03)return navigate('toilet');
    if(p.z<-2.9&&p.x>-2.16&&p.x< -1.13&&p.y<2.39)return navigate('wash');
    if((o===plate||(p.x< -2.4&&p.z<-.7&&p.y<1.56)))return navigate('eat');
    if(o===bed)return navigate('bed');
    if(o===exit)return navigate('work');
    const door=doors.find(d=>d.leaf===o);
    if(door)return toggleDoor(door.name);
    if(Math.abs(p.z-.8)<.19&&p.y>.24&&p.y<2.81){
      for(const [name,cx] of Object.entries(centers))if(Math.abs(p.x-cx)<.87)return toggleDoor(name);
    }
    if(hit.point.y<.045)navigate('floor',[hit.point.x,hit.point.z]);
  }
  const ground=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  // 카메라는 베개로 내려가며 천장을 바라본다. 아침에는 눈을 뜬 뒤 천천히 일어난다.
  function bedside(k,t){
    actor.visible=false;
    const back=ease((k-.15)/.85);
    camera.position.set(lerp(2.874,4.108,ease(k*1.42)),1.59-.638*ease(k*1.3)+.006*Math.sin(t*2),lerp(-1.945,-3.149,back));
    camera.rotation.set(lerp(-.09,1.384,back),Math.PI,0,'YXZ');
    drawQuilt(ease((k-.46)/.42));
    const shut=mode==='wake'?1-ease(timer/.93):ease((timer-1.86)/1.13);
    lids.style.opacity=String(Math.min(1,shut*2.7));
    lids.style.maskImage=shut>.997?'none':'radial-gradient(ellipse 80% '+(79*(1-shut)+.05)+'% at center,transparent 66%,#000 99%)';
  }
  function wake(){
    openDoors.clear();lighting(true);room.add(actor);setMode('wake');bedside(1,0);
  }
  function rise(){
    setMode('home');actor.visible=false;quilt.scale.z=1;quilt.position.set(0,0,0);drawQuilt(0);
    position.set(2.874,0,-1.945);yaw=Math.PI;pitch=-.09;stride=0;
    onRoom(day);
  }
  function render(dt,t){
    timer+=dt;
    camera.aspect=innerWidth/innerHeight;
    if(mode==='street'&&!home.paused())streetStep(dt,t);
    else if(mode==='home'&&!home.paused()){
      if(doing)activity(dt,t);else walk(dt,t);
      if(mode==='home'&&!doing)offer();
    }
    else if(mode==='nap'&&timer>=3.12){
      lighting(home.rested());setMode('wake');
    }
    else if(mode==='wake'&&timer>=2.45)rise();
    if(mode==='off')return;
    let fov=doing==='toilet'?35:70;
    if(mode==='street'){
      const bob=matchMedia('(prefers-reduced-motion: reduce)').matches?0:stride;
      camera.position.set(position.x,1.59+.017*bob*Math.sin(timer*10),position.z);
      camera.rotation.set(pitch,yaw,.004*bob*Math.sin(timer*5),'YXZ');
      alleyCat.animate(dt,t);toy.position.x=-.445+.078*Math.sin(t*1.3);
      if(!day)motes.forEach(([m,y],i)=>{m.position.y=y+.11*Math.sin(t+i);m.scale.setScalar(.015+.009*Math.sin(2*t+i));});
    }else if(mode==='home'){
      const sitting=doing==='tea';
      seat=lerp(seat,Number(sitting),1-Math.exp(-dt*5));
      camera.position.set(position.x-seat*.49,1.59-.49*seat+.022*stride*Math.sin(t*10.7),position.z);
      if(doing==='toilet'){
        camera.position.set(-.79,1.19,-2.55);
        camera.rotation.set(-.025,Math.PI-.07,0,'YXZ');
      }
      flowers.forEach((o,i)=>o.visible=i<home.blooms());
      if(doing!=='toilet')camera.rotation.set(pitch,yaw,0,'YXZ');
    }else{
      const k=mode==='wake'?1-ease((timer-.2)/2.12):ease(timer/2.06);
      bedside(k,t);
      if(!day){
        const dim=ease((timer-1.76)/.78);
        roomSky.intensity=.61-.36*dim;sun.intensity=.245-.175*dim;reading.intensity=.58*(1-dim);
      }
    }
    if(mode!=='street'){
      front.rotation.y=goal==='work' ? -1.48*ease((position.z-2.66)/1.12):0;
      for(const d of doors){
        const open=openDoors.has(d.name);
        d.leaf.position.x=lerp(d.leaf.position.x,d.x+d.sd*(open?1.14:.38),1-Math.exp(-dt*10));
      }
    }
    camera.fov=fov;camera.updateProjectionMatrix();
    if(mode==='street'||mode==='home')home.view(camera);
    renderer.render(mode==='street'?street:room,camera);
    if(mode==='sleep'&&timer>=3.18){mode='finished';onFinish();}
  }
  // 진료 중에도 원래 공간과 카메라를 보존한다.
  let clinic,doctor;
  function buildClinic(){
    clinic=new THREE.Scene();clinic.background=new THREE.Color(0xeef5ec);
    lightsFor(clinic,0xfff9f7,0xf2d8cc,.82);
    box(clinic,0,1.6,-1.8,11,4.8,.1,0xf6f2e8);
    box(clinic,0,.58,-1.72,11,1.35,.05,0xafd5cf);
    box(clinic,0,1.26,-1.68,11,.055,.08,white);
    box(clinic,0,0,0,11,.1,9,oak);
    for(const side of [-1,1]){
      box(clinic,side*2.55,1.98,-1.67,1.76,1.93,.06,white);
      for(let k=0;k<2;k++)box(clinic,side*2.55-.41+k*.82,1.99,-1.63,.765,1.8,.041,unlit(0xd7edfa));
      for(let i=0;i<6;i++)box(clinic,side*2.55,2.93-i*.085,-1.56,1.86,.064,.076,0xdfcaac);
      box(clinic,side*2.2,.51,-1.3,2.5,1,.6,0xf1e8dd);
      plant(clinic,side*1.77,1.02,-1.25,.87,true);
    }
    const sign=texture(640,140,(g,w,h)=>{
      g.fillStyle='#387a75';g.fillRect(0,0,w,h);
      g.fillStyle='white';g.font='bold 73px Malgun Gothic';g.textAlign='center';g.fillText(BL(1049 /* ✚ 봄빛의원 */),320,96);
    });
    print(clinic,0,2.41,-1.61,1.84,.396,sign);
    box(clinic,0,1.8,4.52,10,3.6,.16,white);
    box(clinic,0,3.54,1,10,.1,7,white);
    for(const side of [-1,1])box(clinic,side*4.92,1.8,1,.18,3.6,7,0xe8f5ee);
    const desk=group(clinic,2.12,0,-.33);
    box(desk,0,.84,.44,2.98,.105,.84,oak,.042);
    box(desk,0,.4,.62,2.87,.84,.1,0xc1dcd4);
    box(desk,0,.916,.48,.78,.032,.42,teal,.01);
    box(desk,0,.936,.49,.71,.016,.365,white);
    for(let i=0;i<4;i++) box(desk,-.05,.949,.408+i*.053,.46,.007,.008,0x84b6b5);
    box(desk,-1.04,1.26,.36,.93,.635,.098,0x51646a,.045).rotation.y=.22;
    box(desk,-1.04,.983,.36,.09,.2,.08,0x647b81);
    for(let i=0;i<3;i++){
      tube(desk,.78+i*.179,1.012,.43,.071,.071,.238,white);
      tube(desk,.78+i*.179,1.139,.43,.075,.075,.055,[teal,pink,gold][i]);
    }
    doctor=makeDoctor();clinic.add(doctor.g);doctor.g.position.set(0,0,.14);doctor.g.userData.at="doctor";
    doctor.mats.shirt.color.set(0xf7ffff);doctor.mats.bottom.color.set(0x649a9e);
    doctor.casual.children.slice(1).forEach(m=>m.visible=false);
    box(doctor.body,0,.3,.106,.094,.21,.022,teal);
    box(doctor.body,.086,.278,.116,.101,.056,.02,0x98ccd8);
    for(const x of [-.09,.09])box(doctor.body,x,.334,.114,.057,.206,.038,white).rotation.z=-Math.sign(x)*.39;
  }
  // 청진기의 양쪽 이어팁과 손으로 움직이는 헤드를 부드러운 관으로 연결한다.
  let examProps;
  function prepareExam(){
    if(examProps)return examProps;
    buildClinic();
    const ink=0x325669,metal=0xbed0d7;
    const chest=group(doctor.armL.userData.tip,0,-.064,-.008);
    const disc=group(chest);
    tube(disc,.008,0,0,.068,.068,.035,metal,28);
    tube(disc,.008,-.021,0,.057,.057,.012,ink,28);
    const compress=box(chest,0,0,0,.27,.069,.133,0xc9efef,.032);
    for(const sd of [-1,1]){
      ball(doctor.head,sd*.197,-.028,.057,.028,.035,.028,ink);
      tube(doctor.body,sd*.153,.455,.095,.009,.009,.325,metal).rotation.z=-sd*.26;
      tube(doctor.body,sd*.062,.256,.102,.012,.012,.159,ink).rotation.z=-sd*.91;
    }
    const hose=Array.from({length:18},()=>tube(clinic,0,0,0,.012,.012,1,ink,9));
    const axis=new THREE.Vector3(0,1,0),a=axis.clone(),b=axis.clone(),v=axis.clone();
    const line=new THREE.CubicBezierCurve3(a,new THREE.Vector3(),new THREE.Vector3(),b);
    function examine(dt,t,elapsed){
      animate(doctor,dt,t);
      const listen=ease((elapsed-.38)/.71)*(1-ease((elapsed-1.91)/.47));
      const cool=ease((elapsed-2.39)/.54)*(1-ease((elapsed-3.36)/.5));
      const reach=listen+cool;
      doctor.body.rotation.x=.11*reach;
      doctor.head.rotation.x=.035*Math.sin(t*3)+.19*listen;
      doctor.armL.rotation.set(-.45-1.09*listen-1.76*cool,0,.12-.37*reach);
      doctor.armL.userData.joint.rotation.set(-1.51+1.39*listen+1.27*cool,0,-.09);
      disc.visible=elapsed<2.38||elapsed>3.85;compress.visible=!disc.visible;
      doctor.g.updateMatrixWorld(true);
      a.set(0,.202,.119).applyMatrix4(doctor.body.matrixWorld);
      chest.getWorldPosition(b);
      line.v1.set(-.14,.67,a.z+.19);line.v2.set(.13,.71,b.z-.02);
      let prev=a;
      for(let j=0;j<hose.length;j++){
        const piece=hose[j],next=line.getPoint((j+1)/hose.length);
        piece.position.lerpVectors(prev,next,.5);v.subVectors(next,prev);
        piece.scale.y=v.length()+.005;piece.quaternion.setFromUnitVectors(axis,v.normalize());
        piece.visible=disc.visible;prev=next;
      }
    }
    return examProps={scene:clinic,examine};
  }
  let trip;
  function outing(){
    return trip ||= createOuting({renderer,keys,animate,makeDoctor,paused:home.paused,prepareExam,gestures,
      group,box,ball,tube,print,texture,plant,lightsFor,unlit,skyArt});
  }
  return {begin,render,tap,lookAround,wake,stay,resume,outing,
    tea(){doing='tea';progress=0;action.hidden=true;release();},
    get busy(){return !!doing || mode==="nap" || mode==="wake";},bed(){navigate('bed');},
    stop(){setMode('off');},get active(){return mode!=='off';}};
}
