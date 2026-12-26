/* 발레학원 원장님 — 1인칭 3D 발레학원 운영 게임 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const iga = w => { const c = String(w).charCodeAt(String(w).length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '이' : '가'); }; // 받침에 맞는 조사 (서연이 / 서아가)

// ───────── 게임 데이터 ─────────
const SAVE_KEY = 'ballet-academy-save-v1';
const NAMES = ['서연','지우','하은','민서','수아','예린','채원','유나','소율','다인','지안','시우','도윤','하준','은우','아린','나은','서아','윤서','리아','가은','주아',
  '서윤','지유','하윤','지아','수빈','예은','채은','유진','소윤','다은','지호','시윤','도현','하람','은서','아윤','나연','서현','윤아','리나','가윤','주원',
  '민지','수현','예서','채윤','유빈','소은','다현','지민','시아','도하','하린','은채','아영','나윤','서진','윤지','연우','가람','주하','민아','수민','예나',
  '태리','보민','세아','루나','다온','이서','로아','해인','단비','새봄','한별','가온','라희','미소','봄이','솔이','하늘','보라','초롱','아라'];
// 이름이 다 쓰이면 겹치지 않는 새 이름을 만든다
const freshName = used => { const a = '가나다라마바사아자차하'.split(''), b = '은윤연린빈람솔별봄'.split(''); for (let k = 0; k < 400; k++) { const n = pick(a) + pick(b); if (!used.has(n)) return n; } return '새별' + (used.size + 1); };
const LEOTARDS = [0xf48fb1, 0xce93d8, 0x90caf9, 0x80cbc4, 0xffcc80, 0xef9a9a, 0xb39ddb, 0xfff59d];
const CLASSES = [{ name: 'A반(유아)', icon: '🩰' }, { name: 'B반(어린이)', icon: '🩰' }, { name: 'C반(전공)', icon: '🩰' }, { name: 'D반(어른)', icon: '🩰' }];
const AGES = {
  tot:   { label: '유아',   scale: 0.74, cls: 0, base: 0,  yrs: [5, 7] },
  kid:   { label: '어린이', scale: 0.9,  cls: 1, base: 3,  yrs: [8, 12] },
  teen:  { label: '청소년', scale: 1.08, cls: 2, base: 12, yrs: [13, 18] },
  adult: { label: '어른',   scale: 1.2,  cls: 3, base: 2,  yrs: [20, 45] },
};
const PROMOTE = { 0: 12, 1: 30 }; // A반 → B반, B반 → C반(전공)으로 올라가는 실력 기준
const all = (f) => S.students.forEach(f);
const EVENTS = [
  { t: '📺 지역 방송국 취재', d: '지역 방송에서 우리 학원을 촬영하고 싶대요.',
    a: ['촬영을 허락한다 (준비비 -20만원)', () => { S.money -= 20; S.rep = clamp(S.rep + 5, 0, 100); return '방송에 나왔어요! 평판 +5'; }],
    b: ['정중히 거절한다', () => '조용한 하루가 시작됩니다.'] },
  { t: '🍪 학부모 간식 선물', d: '학부모가 쿠키를 한가득 가져오셨어요.',
    a: ['수업 뒤에 나눠 준다', () => { all(x => { x.sat = clamp(x.sat + 4, 0, 100); }); return '아이들이 신났어요! 전원 만족도 +4'; }],
    b: ['과일도 함께 준비한다 (-5만원)', () => { S.money -= 5; all(x => { x.sat = clamp(x.sat + 2, 0, 100); }); S.rep = clamp(S.rep + 2, 0, 100); return '학부모들이 좋아해요. 만족도 +2, 평판 +2'; }] },
  { t: '🩰 토슈즈 할인 행사', d: '업체에서 토슈즈 공동구매를 제안했어요.',
    a: ['학원이 지원한다 (-30만원)', () => { S.money -= 30; all(x => { x.skill = Math.round((x.skill + 1) * 10) / 10; }); return '새 토슈즈 덕분에 전원 실력 +1'; }],
    b: ['이번엔 넘어간다', () => '다음 기회에!'] },
  { t: '🎭 동네 축제 공연 요청', d: '주말 축제에서 짧은 공연을 해 달래요.',
    a: ['참가한다', () => { const g = 10 + S.students.length * 5; S.money += g; S.rep = clamp(S.rep + 3, 0, 100); return '박수갈채! 공연비 +' + g + '만원, 평판 +3'; }],
    b: ['수업에 집중한다', () => { all(x => { x.skill = Math.round((x.skill + 0.5) * 10) / 10; }); return '차분히 연습해서 전원 실력 +0.5'; }] },
  { t: '🌧️ 비 오는 날', d: '비가 와서 다들 축 처져 있어요.',
    a: ['신나는 음악으로 분위기를 띄운다', () => { all(x => { x.sat = clamp(x.sat + 3, 0, 100); }); return '분위기 업! 전원 만족도 +3'; }],
    b: ['따뜻한 코코아를 준비한다 (-8만원)', () => { S.money -= 8; all(x => { x.sat = clamp(x.sat + 6, 0, 100); }); return '코코아 최고! 전원 만족도 +6'; }] },
  { t: '🌟 유명 발레리나의 방문', d: '세계적인 발레리나가 우리 학원에 들렀어요!',
    a: ['특강을 부탁한다 (-50만원)', () => { S.money -= 50; all(x => { x.skill = Math.round((x.skill + 1.5) * 10) / 10; }); S.rep = clamp(S.rep + 2, 0, 100); return '꿈같은 특강! 전원 실력 +1.5, 평판 +2'; }],
    b: ['사인회만 부탁한다', () => { all(x => { x.sat = clamp(x.sat + 3, 0, 100); }); return '아이들이 사인을 받고 신났어요. 전원 만족도 +3'; }] },
  { t: '🎂 오늘은 생일!', d: '오늘 생일인 학생이 있어요.',
    a: ['케이크를 준비한다 (-10만원)', () => { S.money -= 10; const b = pick(S.students); b.sat = clamp(b.sat + 15, 0, 100); all(x => { x.sat = clamp(x.sat + 2, 0, 100); }); return `🎂 ${b.name}의 생일 파티! ${b.name} 만족도 +15, 전원 +2`; }],
    b: ['수업 전에 다 같이 노래를 불러 준다', () => { const b = pick(S.students); b.sat = clamp(b.sat + 6, 0, 100); return `🎵 ${b.name}에게 생일 축하 노래를 불러 줬어요. 만족도 +6`; }] },
  { t: '💡 갑자기 정전!', d: '동네 전체에 전기가 나갔어요.',
    a: ['창문을 열고 스트레칭 수업으로 바꾼다', () => { all(x => { x.sat = clamp(x.sat + 4, 0, 100); }); return '색다른 수업에 다들 즐거워해요. 전원 만족도 +4'; }],
    b: ['발전기를 빌린다 (-30만원)', () => { S.money -= 30; all(x => { x.skill = Math.round((x.skill + 0.5) * 10) / 10; }); return '평소대로 수업했어요. 전원 실력 +0.5'; }] },
  { t: '🪞 거울에 금이 갔어요', d: '연습실 거울 한쪽에 금이 갔어요.',
    a: ['바로 교체한다 (-40만원)', () => { S.money -= 40; S.rep = clamp(S.rep + 1, 0, 100); return '안전이 최고! 학부모들이 안심해요. 평판 +1'; }],
    b: ['테이프로 임시 처치한다', () => { all(x => { x.sat = clamp(x.sat - 2, 0, 100); }); return '다들 조금 불안해해요. 전원 만족도 -2'; }] },
  { t: '📝 무용 잡지 인터뷰', d: '무용 잡지에서 원장님을 인터뷰하고 싶대요.',
    a: ['인터뷰에 응한다', () => { S.rep = clamp(S.rep + 3, 0, 100); return '잡지에 실렸어요! 평판 +3'; }],
    b: ['수업 준비가 먼저라고 한다', () => { all(x => { x.skill = Math.round((x.skill + 0.3) * 10) / 10; }); return '꼼꼼한 수업 준비로 전원 실력 +0.3'; }] },
];
const SHOP = [
  { id: 'mirror', name: '대형 전면 거울', cost: 150, desc: '실력 향상 +20%' },
  { id: 'floor', name: '스프링 플로어', cost: 200, desc: '매일 학생 만족도 +2' },
  { id: 'piano', name: '그랜드 피아노', cost: 250, desc: '실력 향상 +20%, 평판 +5' },
  { id: 'lobby', name: '로비 인테리어', cost: 120, desc: '상담 등록 성공률 +15%' },
  { id: 'teacher', name: '보조 강사 고용', cost: 100, desc: '수업 중 자세 교정을 도와줌 (일급 15만원)' },
];
const RENT = 8, TEACHER_PAY = 15, CHANGE_TIME = 30;
const P = o => Object.assign({ dy: 0, alx: 0, alz: 0.35, arx: 0, arz: 0.35, llx: 0, lrx: 0, llz: 0, lrz: 0, tilt: 0, lean: 0, lie: 0, kneeL: 0, kneeR: 0, toeL: 0, toeR: 0, turn: 0 }, o);
const POSES = {
  stand: P({}),
  chair: P({ dy: -0.32, llx: -1.45, lrx: -1.45, alx: -0.55, arx: -0.55, alz: 0.2, arz: 0.2 }), // 소파에 앉기
  // 매트
  sit: P({ dy: -0.58, llx: -1.5, lrx: -1.5, alz: 0.5, arz: 0.5 }),
  reach: P({ dy: -0.58, llx: -1.5, lrx: -1.5, tilt: 0.95, alx: -1.7, arx: -1.7, alz: 0.1, arz: 0.1 }),
  straddle: P({ dy: -0.58, llx: -1.5, lrx: -1.5, llz: 0.75, lrz: 0.75, alz: 2.8, arz: 2.8 }),
  hamstring: P({ dy: -0.58, llx: -1.52, lrx: -1.52, tilt: 0.72, alx: -1.57, arx: -1.57, alz: 0.05, arz: 0.05 }),
  point: P({ dy: -0.58, llx: -1.52, lrx: -1.52, toeL: 1.12, toeR: 1.12 }),
  side: P({ dy: -0.58, llx: -1.5, lrx: -1.5, llz: 0.9, lrz: 0.9, lean: -0.46, alz: 1.15, arz: 2.95 }),
  // 바 (오른손으로 바를 잡는다)
  b_plie: P({ dy: -0.13, kneeL: 1.22, kneeR: 1.22, arz: 1.25, alz: 0.83 }),
  b_tendu: P({ arz: 1.25, alz: 1.46, llz: 0.46, toeL: 1.1 }),
  b_degage: P({ arz: 1.25, alz: 1.46, llz: 0.78, toeL: 1.22 }),
  b_rond: P({ arz: 1.25, alz: 1.46, toeL: 1.14 }),
  b_fondu: P({ dy: -0.09, arz: 1.25, alz: 1.2, llz: 0.55, kneeL: 1.42, kneeR: 1, toeL: 1.12 }),
  b_frappe: P({ arz: 1.25, alz: 1.48, llz: 0.65, toeL: 1.03 }),
  b_releve: P({ dy: 0.06, arz: 1.25, alz: 2.85, toeL: 0.8, toeR: 0.8 }),
  b_battement: P({ arz: 1.25, alz: 1.45, llx: -1.35, toeL: 1.2 }),
  // 센터
  releve: P({ dy: 0.05, alz: 2.85, arz: 2.85, toeL: .7, toeR: .7 }),
  arabesque: P({ alx: -1.88, alz: 0.1, arz: 1.48, lrx: 1.25, tilt: 0.3, toeR: 1.18, turn: .72 }),
  pirouette: P({ dy: 0.055, alx: -1.32, alz: 0.36, arx: -1.32, arz: 0.36, lrz: 0.58, kneeR: 2.0, toeR: 1.1, toeL: 0.8 }),
  hand: P({ alz: 2.95, alx: -0.1 }),                                                        // "네!" 하고 손 들기
  help: P({ alx: -1.3, arx: -1.3, alz: 0.12, arz: 0.12, tilt: 0.28, dy: -0.04 }),             // 서 있는 학생 잡아 주기
  helpLow: P({ alx: -1.5, arx: -1.5, alz: 0.1, arz: 0.1, tilt: 0.75, dy: -0.3 }),             // 앉은 학생에게 허리 숙여 잡아 주기
  fall: P({ dy: -0.6, llx: -1.45, lrx: -1.0, lrz: 0.3, tilt: -0.45, alz: 1.0, arz: 1.25 }),   // 넘어져서 주저앉음
  saute: P({ alz: 0.55, arz: 0.55 }),                                                  // 제자리 점프
  wall_legs: P({ lie: 1, dy: -0.6, llx: -1.57, lrx: -1.57, alz: 1.2, arz: 1.2 }),                           // 벽에 엉덩이를 붙이고 누워 다리 올리기
  wall_split: P({ lie: 1, dy: -0.6, llx: -1.57, lrx: -1.57, llz: 1.05, lrz: 1.05, alz: 1.5, arz: 1.5 }),     // 벽에 다리를 대고 일자로 벌리기
  split: P({ dy: -0.62, llx: -1.57, lrx: 1.57, alz: 0.5, arz: 0.5 }),                                        // 앞뒤 스플릿
  oversplit: P({ dy: -0.6, llx: -1.8, lrx: 1.57, alz: 2.85, arz: 2.85 }),                                    // 앞발을 블록에 올린 오버스플릿
  jete: P({ alx: -1.3, alz: 0.2, arz: 1.4, llx: -0.9, lrx: 0.9 }),                     // 그랑 주테
  reverence: P({ dy: -0.12, lrx: 0.45, alz: 1.05, arz: 1.05, tilt: 0.28 }),            // 레베랑스(마무리 인사)
  butterfly:P({dy:-.58,llx:-1.56,lrx:-1.56,llz:.8,lrz:.8,kneeL:1.18,kneeR:1.18,alx:-.95,arx:-.95,alz:.25,arz:.25}),
  b_passe:P({arz:1.27,alz:1.54,llz:.88,kneeL:2.18,toeL:1.15}),
  crown:P({alz:2.84,arz:2.84,alx:-.27,arx:-.27}),
  balance:P({alz:1.45,arz:1.45,llz:.64,kneeL:1.94,toeL:1.1,turn:-.36}),
};
// 오차는 해당 동작의 기준 각도에 더한다. 교정 전에는 학생이나 부위를 표시하지 않는다.
const MISTAKES = {
  butterfly:[[{lean:.21},'허리를 가운데로 세웠어요'],[{alz:.49},'왼팔을 무릎 쪽으로 내렸어요']],
  b_passe:[[{kneeL:-.86},'발끝을 무릎 옆에 붙였어요'],[{lean:.21},'상체 중심을 잡았어요']],
  crown:[[{arz:-.59},'오른팔도 머리 위로 올렸어요'],[{lean:.19},'상체를 가운데로 세웠어요']],
  balance:[[{alz:-.55},'왼팔을 어깨 높이로 올렸어요'],[{kneeL:-.78},'무릎을 더 접었어요']],
  sit: [[{lean: 0.16}, '기울어진 등을 세웠어요'], [{kneeR: 0.76}, '오른쪽 무릎을 폈어요'], [{alz: 0.35}, '두 팔의 간격을 맞췄어요']],
  point: [[{toeL: -0.85}, '왼쪽 발끝을 길게 뻗었어요'], [{kneeR: 0.74}, '오른쪽 무릎을 폈어요'], [{lean: -0.15}, '상체를 가운데로 맞췄어요']],
  hamstring: [[{kneeL: 0.86}, '들린 왼쪽 무릎을 폈어요'], [{tilt: -0.24}, '골반부터 앞으로 숙였어요'], [{arx: 0.37}, '오른손도 같은 거리로 뻗었어요']],
  reach: [[{kneeR: 0.82}, '오른쪽 무릎을 폈어요'], [{alx: 0.4}, '왼팔을 더 길게 뻗었어요'], [{lean: 0.18}, '두 어깨를 나란히 맞췄어요']],
  side: [[{lean: 0.21}, '옆구리를 조금 더 늘였어요'], [{arz: -0.35}, '오른팔을 귀 옆으로 올렸어요'], [{llz: -0.28}, '왼쪽 다리 각도를 맞췄어요']],
  straddle: [[{llz: -0.31}, '두 다리의 각도를 맞췄어요'], [{lean: 0.16}, '몸을 가운데로 세웠어요'], [{arz: -0.38}, '오른팔을 귀 옆으로 올렸어요']],
  wall_legs: [[{llz: 0.25}, '벌어진 왼쪽 다리를 모았어요'], [{kneeR: 0.65}, '오른쪽 무릎을 폈어요'], [{lrx: 0.22}, '오른쪽 다리를 벽에 맞췄어요']],
  wall_split: [[{lrz: -0.3}, '오른쪽 다리 각도를 맞췄어요'], [{llz: -0.32}, '왼쪽 다리 각도를 맞췄어요'], [{alz: -0.38}, '왼팔을 옆으로 펼쳤어요']],
  split: [[{lean: 0.17}, '골반 위로 상체를 세웠어요'], [{tilt: 0.22}, '기울어진 등을 폈어요'], [{kneeL: 0.76}, '앞쪽 무릎을 폈어요']],
  oversplit: [[{lean: -0.17}, '기울어진 상체를 세웠어요'], [{alz: -0.4}, '왼팔을 위로 올렸어요'], [{tilt: 0.2}, '어깨를 골반 위로 맞췄어요']],
  b_plie: [[{tilt: 0.21}, '상체를 세웠어요'], [{dy: 0.08, kneeL: -0.5, kneeR: -0.5}, '무릎을 조금 더 굽혔어요'], [{alz: -0.4}, '왼팔 높이를 맞췄어요']],
  b_tendu: [[{llz: -0.24, toeL: -0.65}, '왼쪽 발끝을 바닥을 따라 뻗었어요'], [{lean: 0.15}, '지지하는 다리 위로 중심을 옮겼어요'], [{alz: 0.31}, '들린 팔을 어깨 높이에 맞췄어요']],
  b_degage: [[{llz: -0.28}, '발을 바닥에서 조금 더 띄웠어요'], [{kneeL: 0.66}, '뻗은 다리의 무릎을 폈어요'], [{alz: -0.34}, '왼팔 높이를 맞췄어요']],
  b_rond: [[{llz: 0.23}, '발끝이 그리는 원을 다듬었어요'], [{lean: -0.16}, '기울어진 몸을 세웠어요'], [{alz: -0.35}, '왼팔을 옆으로 뻗었어요']],
  b_fondu: [[{kneeL: -0.55}, '왼쪽 무릎을 조금 더 접었어요'], [{tilt: 0.2}, '상체를 세웠어요'], [{alz: 0.36}, '팔의 높이를 낮췄어요']],
  b_frappe: [[{llz: -0.26}, '다리를 옆으로 더 뻗었어요'], [{lean: -0.15}, '중심을 바로잡았어요'], [{alz: -0.34}, '왼팔 높이를 맞췄어요']],
  b_releve: [[{dy: -0.06, toeL: -0.8, toeR: -0.8}, '뒤꿈치를 올렸어요'], [{alz: -0.4}, '팔을 귀 옆으로 올렸어요'], [{lean: 0.16}, '몸의 중심을 바로잡았어요']],
  b_battement: [[{llx: 0.31}, '차는 다리의 높이를 맞췄어요'], [{tilt: -0.2}, '등을 세웠어요'], [{alz: -0.34}, '팔을 어깨 높이로 맞췄어요']],
  releve: [[{arz: -0.39}, '오른팔을 둥글게 올렸어요'], [{lean: 0.16}, '상체를 가운데로 맞췄어요'], [{alz: -0.34}, '왼팔 높이를 맞췄어요']],
  arabesque: [[{lrx: -0.35}, '뒷다리 높이를 맞췄어요'], [{tilt: 0.22}, '가슴을 조금 더 들었어요'], [{arz: -0.39}, '옆으로 뻗은 팔을 올렸어요']],
  pirouette: [[{lean: 0.13}, '회전축을 세웠어요'], [{arx: 0.38}, '양팔을 같은 높이로 모았어요'], [{kneeR: -0.49}, '오른쪽 무릎을 더 접었어요']],
  saute: [[{alz: 0.4}, '두 팔의 각도를 맞췄어요'], [{lean: -0.14}, '점프할 때 중심을 맞췄어요'], [{lrz: 0.23}, '오른쪽 다리를 모았어요']],
  jete: [[{llx: 0.31}, '앞다리를 길게 뻗었어요'], [{lrx: -0.31}, '뒷다리 높이를 맞췄어요'], [{arz: -0.36}, '오른팔을 올렸어요']],
};
const PARTS = [
  { key: 'mat', name: '매트', icon: '🧘', poses: [['sit', '바르게 앉기'], ['reach', '앞으로 숙이기'], ['straddle', '다리 벌려 스트레칭'], ['reach', '앞으로 숙이기']] },
  { key: 'wall', name: '벽 스트레칭', icon: '🧱', poses: [['wall_legs', '벽에 다리 올리기'], ['wall_split', '벽에 다리 대고 일자 스트레칭']] },
  { key: 'barre', name: '바', icon: '🩰', poses: [['b_plie', '플리에'], ['b_tendu', '탕뒤'], ['b_releve', '를르베'], ['b_battement', '그랑 바트망']] },
  { key: 'center', name: '센터', icon: '✨', poses: [['releve', '포르 드 브라'], ['arabesque', '아라베스크'], ['pirouette', '피루엣'], ['arabesque', '아라베스크']] },
];
// 반 수준별 수업 내용 (실제 발레 클래스 순서를 따름)
const SYLLABUS = [
  { // A반(유아): 놀이처럼 쉬운 동작
    mat: [['point', '발끝 포인·플렉스'], ['straddle', '나비 자세로 무릎 펴기'], ['reach', '거북이처럼 숙이기'], ['straddle', '다리 벌려 스트레칭']],
    wall: [['wall_legs', '매트 정리 · 벽에 다리 올리기'], ['wall_split', '벽에 다리 대고 일자 스트레칭 (잘하는 친구는 블록 오버스플릿)']],
    barre: [['b_plie', '드미 플리에'], ['b_releve', '를르베(까치발)'], ['b_tendu', '탕뒤'], ['b_releve', '를르베(까치발)']],
    center: [['releve', '포르 드 브라(팔 동작)'], ['saute', '소테(토끼 점프)'], ['releve', '까치발로 균형 잡기'], ['saute', '스킵 점프']] },
  { // B반(어린이): 기본기
    mat: [['sit', '발목 풀기'], ['reach', '앞으로 숙이기'], ['side', '사이드 스트레칭'], ['reach', '등 펴고 숙이기']],
    wall: [['wall_legs', '매트 정리 · 벽에 다리 올리기'], ['wall_split', '벽에 다리 대고 일자 스트레칭 (잘하는 친구는 블록 오버스플릿)']],
    barre: [['b_plie', '플리에'], ['b_tendu', '탕뒤'], ['b_degage', '데가제'], ['b_rond', '롱 드 장브'], ['b_battement', '그랑 바트망'], ['b_releve', '를르베']],
    center: [['releve', '포르 드 브라'], ['arabesque', '아라베스크'], ['saute', '소테 · 샹주망'], ['pirouette', '피루엣 연습']] },
  { // C반(전공): 콩쿠르 준비 수준
    mat: [['reach', '전굴 스트레칭'], ['straddle', '스플릿'], ['reach', '등 스트레칭']],
    wall: [['wall_legs', '매트 정리 · 벽에 다리 올리기'], ['wall_split', '벽에 다리 대고 일자 스트레칭 (잘하는 친구는 블록 오버스플릿)']],
    barre: [['b_plie', '플리에'], ['b_tendu', '탕뒤'], ['b_degage', '데가제'], ['b_rond', '롱 드 장브'], ['b_fondu', '퐁뒤'], ['b_frappe', '프라페'], ['b_battement', '그랑 바트망'], ['b_releve', '를르베 밸런스']],
    center: [['arabesque', '아다지오'], ['pirouette', '피루엣'], ['saute', '프티 알레그로'], ['jete', '그랑 주테'], ['pirouette', '푸에테']] },
  { // D반(성인): 취미반
    mat: [['sit', '호흡과 자세 정렬'], ['hamstring', '햄스트링 스트레칭']],
    wall: [['wall_legs', '매트 정리 · 벽에 다리 올리기'], ['wall_split', '벽에 다리 대고 일자 스트레칭 (잘하는 친구는 블록 오버스플릿)']],
    barre: [['b_plie', '플리에'], ['b_tendu', '탕뒤'], ['b_degage', '데가제'], ['b_rond', '롱 드 장브'], ['b_battement', '그랑 바트망'], ['b_releve', '를르베']],
    center: [['releve', '포르 드 브라'], ['arabesque', '아다지오'], ['saute', '소테'], ['pirouette', '피루엣']] },
];
// 수업 시간표: 오후에 시작해서 성인반은 저녁에 한다
const CLOCK = [
  { t: '오후 12:30', sky: 0xbfe6ff, pane: 0xd9f0ff, light: 0.68 },   // 수업 전
  { t: '오후 3:30', sky: 0xbfe6ff, pane: 0xd9f0ff, light: 0.68 },   // 첫 수업
  { t: '오후 4:40', sky: 0xd6e2f2, pane: 0xe6eefa, light: 0.66 },
  { t: '오후 6:00', sky: 0xffc7a3, pane: 0xffdcc4, light: 0.62 },   // 노을
  { t: '저녁 7:30', sky: 0x26304f, pane: 0x3a4670, light: 0.58 },   // 밤
];
// 자리 배치: 거울 앞(z < -3)은 선생님 자리라 비워 두고, 그 뒤로 연습실에 들어가는 만큼 채운다
const COLS = [-4.0, -2.6, -5.4, -1.2, -6.8, 0.2, -8.2]; // 가운데 줄부터 채운다 (옆 사람과 1.4m 간격)
const grid = rows => rows.flatMap(z => COLS.map(x => [x, z]));
const midOut = n => Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2)); // 가운데 자리부터
// 바 자리: [바 위의 지점 x, z, 바라보는 방향, 바에서 물러서는 방향 x, z] — 옆 사람과 1.15m 이상 떨어진다
const BARRE_W = midOut(10).map(i => [-9.5, -5.2 + i * 1.155, 0, 1, 0]);              // 서쪽 벽 바
const BARRE_S = midOut(8).map(i => [-8.2 + i * 1.2, 6.5, Math.PI / 2, 0, -1]);       // 남쪽 벽 바
const BARRE_E = midOut(3).map(i => [1.5, -1.65 + i * 1.15, Math.PI, -1, 0]);         // 동쪽 벽 바
const BARRE_P = [2.0, 4.4].map(z => midOut(6).map(i => [-6.6 + i * 1.15, z, Math.PI / 2, 0, -1])); // 이동식 바 2개 (학생이 많을 때만)
const WALL_BARRE = []; for (let i = 0; i < 10; i++) for (const L of [BARRE_W, BARRE_S, BARRE_E]) if (L[i]) WALL_BARRE.push(L[i]); // 세 벽의 바를 번갈아 골고루
const PORT_BARRE = []; for (let i = 0; i < 6; i++) for (const L of BARRE_P) PORT_BARRE.push(L[i]);
const SPOT = {
  mat: grid([-1.4, 0.8, 3.0, 5.2]),                       // 매트 28장 (7줄 × 4열)
  center: grid([-1.2, 0.6, 2.4, 4.2]),
  barre: WALL_BARRE.concat(PORT_BARRE),
};
const FACE = { mat: Math.PI, wall: Math.PI, barre: 0, center: Math.PI };
const VIEW = { mat: { x: -4, z: -4.55, face: Math.PI }, wall: { x: -4, z: -4.5, face: Math.PI }, barre: { x: -3.2, z: 0, face: Math.PI / 2 }, center: { x: -4, z: -4.72, face: Math.PI } };

let S = null; // 저장되는 상태
const newState = () => ({ day: 1, money: 300, rep: 10, tuition: 8, up: {}, flyers: 0, students: [], trophies: 0, won: false, stars: 0, tier: 0, alumni: [], deco: { wall: 'pink', uniform: '', owned: {} } });
const CLASS_CAP = [12, 20, 28, 40, 45]; // 학원 등급이 오를수록 한 반에 등록할 수 있는 학생 수가 늘어난다
const perClass = () => CLASS_CAP[Math.min(S.tier || 0, CLASS_CAP.length - 1)];
const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const DAYS = { MWF: [[0, 2, 4], '월·수·금'], TTS: [[1, 3, 5], '화·목·토'], WEEK: [[0, 1, 2, 3, 4], '월~금 매일'], WKND: [[5, 6], '토·일'] }; // 수업 요일
const dow = () => (S.day - 1) % 7;
const attendsToday = st => (DAYS[st.days] || DAYS.WEEK)[0].includes(dow());
const pickDays = (st, r) => st.age === 'teen' ? ['WEEK', 'MWF', 'TTS'][r % 3] : st.age === 'adult' ? ['MWF', 'TTS', 'WKND'][r % 3] : ['MWF', 'TTS'][r % 2];
const weekClosed = () => { const w = Math.floor((S.day - 1) / 7); if (S.wk !== w) { S.wk = w; S.wkClosed = 0; } return S.wkClosed || 0; }; // 이번 주에 문 닫은 날 수
const inClass = j => S.students.filter(s => s.cls === j);
let absent = new Set(); // 오늘 결석한 학생 이름
const presentIn = j => inClass(j).filter(s => !absent.has(s.name) && attendsToday(s)).slice(0, SPOT.mat.length); // 오늘 수업 요일인 학생 (연습실 매트 수까지)
// PC 전용 서버에서만 파일을 읽고 쓴다. 공개 웹에서는 기기별 브라우저 저장만 사용한다.
const localGame=['http://localhost:5173','http://127.0.0.1:5173'].includes(location.origin)&&location.pathname.replace(/index\.html$/,'')==='/';
async function writeFile(text){
  if(!localGame)return false;
  try{return (await fetch('save',{method:'POST',body:text})).ok;}catch{return false;}
}
const save = (state=S) => {
  const txt = JSON.stringify(state);
  try { localStorage.setItem(SAVE_KEY, txt); } catch (e) {}
  if(localGame)writeFile(txt);
};
const loadSave = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } };

// ───────── 렌더러 / 씬 ─────────
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const canvas = renderer.domElement;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe6ff);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 150);
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});
const hemi = new THREE.HemisphereLight(0xffffff, 0xd2b8b0, 0.68); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.3); sun.position.set(5, 10, 8); scene.add(sun);
[[-4, 0], [6, 3.5], [8, -3.5], [4, -3.5]].forEach(([x, z]) => { const p = new THREE.PointLight(0xfff1e0, 0.28, 16); p.position.set(x, 2.9, z); scene.add(p); });

const M = c => new THREE.MeshLambertMaterial({ color: c });
const B = c => new THREE.MeshBasicMaterial({ color: c });
const colliders = [], pickMeshes = [], extraCols = [];
let buildTo = null; // 값이 있으면 그 묶음 안에 짓는다 (등급에 따라 다시 짓는 연습실 서쪽 부분)
function box(w, h, d, x, y, z, mat, collide) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'number' ? M(mat) : mat);
  m.position.set(x, y, z); (buildTo || scene).add(m); if (!buildTo) pickMeshes.push(m);
  if (collide) (buildTo ? extraCols : colliders).push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  return m;
}
function plane(w, d, x, y, z, mat, up = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), typeof mat === 'number' ? M(mat) : mat);
  m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; m.position.set(x, y, z); (buildTo || scene).add(m); if (!buildTo) pickMeshes.push(m); return m;
}
function shape(geo, mat, x, y, z) { const m = new THREE.Mesh(geo, typeof mat === 'number' ? M(mat) : mat); m.position.set(x, y, z); (buildTo || scene).add(m); return m; }
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t;
}
const texMat = tex => new THREE.MeshLambertMaterial({ map: tex });

// ───────── 건물 ─────────
const PANE = new THREE.MeshBasicMaterial({ color: 0xd9f0ff }); // 창밖 색 (시간에 따라 바뀜)
let clockLabel = '오후 3:00';
function setClock(i) { const c = CLOCK[Math.min(i, CLOCK.length - 1)]; clockLabel = c.t; scene.background.set(c.sky); PANE.color.set(c.pane); hemi.intensity = c.light; }
const H = 3.2, T = 0.2, WALL = M(0xfff1ec), WAINS = M(0xf6bfd0), RAIL = M(0xffffff);
function wall(x1, z1, x2, z2) { // 축에 나란한 벽 + 아래 분홍 패널 + 몰딩
  const alongX = z1 === z2, len = alongX ? x2 - x1 : z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  const mk = (h, y, extra, mat, col) => alongX ? box(len, h, T + extra, cx, y, cz, mat, col) : box(T + extra, h, len, cx, y, cz, mat, col);
  mk(H, H / 2, 0, WALL, true); mk(1.0, 0.5, 0.04, WAINS); mk(0.07, 1.03, 0.08, RAIL); mk(0.12, H - 0.06, 0.08, RAIL); mk(0.12, 0.06, 0.07, RAIL);
}
const woodTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#cb986e'; g.fillRect(0,0,256,256);
  for (let r = 0; r < 8; r++) for (let i = -1; i < 3; i++) {
    const x = i*128 + (r%2)*64, y = r*32, sh = 228 + Math.floor(Math.random()*15);
    g.fillStyle = `rgb(${sh + 10},${sh - 21},${sh - 56})`; g.fillRect(x,y,127,31);
    g.fillStyle = '#fff6df8c'; g.fillRect(x,y,127,1);
    g.strokeStyle = '#b17c481a';
    for(let j=0;j<5;j++){
      const h = y+4+j*5;
      g.beginPath(); g.moveTo(x,h); g.bezierCurveTo(x+32,h-4,x+70,h+4,x+127,h); g.stroke();
    }
  }
}, 6, 7);
const tileTex = canvasTex(128, 128, (g) => { g.fillStyle = '#fff6f0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f9cfdc'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, 4, 5);
const mintTex = canvasTex(64, 64, (g) => { g.fillStyle = '#d8f3ea'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); }, 5, 9);
const carpetTex = canvasTex(64, 64, (g) => { g.fillStyle = '#b9c6e6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c9d4f0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 16 + 6, j * 16 + 6, 4, 4); }, 4, 7);
plane(240, 240, 0, -0.03, 0, 0x9fd68c);                      // 잔디
plane(5, 40, 6, -0.02, 27, 0xf1e3d3);                         // 진입로
const studioFloor = plane(12, 14, -4, 0, 0, texMat(woodTex));
plane(8, 10, 6, 0, 5, texMat(tileTex));                      // 로비
plane(4, 7, 4, 0, -3.5, texMat(mintTex));                     // 탈의실
plane(4, 7, 8, 0, -3.5, texMat(carpetTex));                   // 원장실
plane(20, 14, 0, H, 0, B(0xfffaf6), false); plane(8, 3, 6, H, 8.5, B(0xfffaf6), false);                   // 천장
wall(-10, -7, 10, -7); wall(10, -7, 10, 10); // 서쪽 벽은 buildWest()에서 등급에 맞춰 짓는다
wall(-10, 7, 2, 7); wall(2, 7, 2, 10); wall(2, 10, 5.2, 10); wall(6.8, 10, 10, 10); box(1.6, 0.9, T, 6, 2.75, 10, WALL);          // 현관
wall(2, -7, 2, 3); wall(2, 4.6, 2, 4.95); wall(2, 6.65, 2, 7);
box(T + 0.04, 1.0, 1.7, 2, 0.5, 5.8, WAINS, true); box(T + 0.08, 0.07, 1.7, 2, 1.03, 5.8, RAIL); box(T, 0.95, 1.7, 2, 2.725, 5.8, WALL); box(T + 0.08, 0.07, 1.7, 2, 2.25, 5.8, RAIL); // 참관 창문 아래·위 벽
shape(new THREE.BoxGeometry(0.03, 1.2, 1.7), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.22 }), 2, 1.64, 5.8); box(T, 0.9, 1.6, 2, 2.75, 3.8, WALL);            // 연습실 문
wall(2, 0, 2.4, 0); wall(3.6, 0, 4.4, 0); wall(5.6, 0, 8, 0); wall(9.2, 0, 10, 0);
box(1.2, 0.9, T, 3.0, 2.75, 0, WALL); box(1.2, 0.9, T, 5.0, 2.75, 0, WALL); box(1.2, 0.9, T, 8.6, 2.75, 0, WALL);             // 탈의실 · 원장실 문
wall(6, -7, 6, 0); wall(4, -7, 4, 0); // 원장실 벽 · 남녀 탈의실 사이 벽
// 탈의실 문: 학생이 지나갈 때만 열리고, 원장은 들어갈 수 없다
const chDoors = [[2.4, 0xf79ac0, 0xfbd3e1], [4.4, 0x7fb4e8, 0xcfe4f7]].map(([hx, c1, c2]) => { // 여자(분홍) · 남자(파랑) 탈의실 문
  const g = new THREE.Group(); g.position.set(hx, 0, 0); scene.add(g);
  const part = (w, h, dd, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), M(c)); m.position.set(x, y, z); g.add(m); };
  part(1.2, 2.3, 0.07, 0.6, 1.15, 0, c1); part(0.9, 0.9, 0.09, 0.6, 1.55, 0, c2); part(0.9, 0.7, 0.09, 0.6, 0.55, 0, c2);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0xe3b55a)); kn.position.set(1.08, 1.05, 0.07); g.add(kn);
  colliders.push({ minX: hx, maxX: hx + 1.2, minZ: -0.12, maxZ: 0.12 }); // 원장은 어느 탈의실에도 못 들어간다
  return { g, cx: hx + 0.6 };
});
// 원장실 입구 가림천: 평소엔 드리워져 있어 안이 보이지 않고, 원장이 다가가면 양옆으로 걷힌다
const officeCloth = [-1, 1].map(sd => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.15, 0.04), M(0xc9b6f2)); m.position.set(8.6 + sd * 0.3, 1.2, 0); m.userData.sd = sd;
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.15, 0.06), M(0xb49be8)); f.position.x = -0.26 + k * 0.13; m.add(f); } // 천 주름
  const hem = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.055), M(0xffffff)); hem.position.y = -1.03; m.add(hem);                                    // 흰 밑단
  scene.add(m); return m;
});
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 8), M(0xe3b55a)); rod.rotation.z = Math.PI / 2; rod.position.set(8.6, 2.29, 0); scene.add(rod); }
let clothOpen = 0;
function updateDoor(dt) {
  const near = Math.hypot(player.x - 8.6, player.z) < 1.9 || dancers.some(d => Math.hypot(d.g.position.x - 8.6, d.g.position.z) < 1.3);
  clothOpen += ((near ? 1 : 0) - clothOpen) * Math.min(1, dt * 6);
  officeCloth.forEach(m => { m.scale.x = 1 - clothOpen * 0.72; m.position.x = 8.6 + m.userData.sd * (0.3 + clothOpen * 0.22); m.rotation.z = Math.sin(performance.now() / 700 + m.userData.sd) * 0.012; }); // 살짝 하늘거린다
  for (const dr of chDoors) {
    const open = dancers.some(d => Math.hypot(d.g.position.x - dr.cx, d.g.position.z) < 1.4);
    dr.g.rotation.y += ((open ? 1.45 : 0) - dr.g.rotation.y) * Math.min(1, dt * 6);
  }
}
// 조명
const pendant = (x, z) => { shape(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), 0x999999, x, H - 0.25, z); shape(new THREE.SphereGeometry(0.17, 16, 12), B(0xfff2c2), x, H - 0.6, z); shape(new THREE.ConeGeometry(0.26, 0.2, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xf7a8c4, side: THREE.DoubleSide }), x, H - 0.48, z); };
for (const [x, z] of [[-7, -3.5], [-4, -3.5], [-1, -3.5], [-7, 3.5], [-4, 3.5], [-1, 3.5], [4.5, 3.5], [7.5, 3.5], [8, -3.5], [3, -3.5], [5, -3.5], [4.5, 8.2], [7.5, 8.2]]) pendant(x, z);
// 연습실: 2단 발레 바 (벽면) + 받침대
for (const y of [0.85, 1.12]) { // 남쪽 벽 바 · 동쪽 벽 바
  const b2 = shape(new THREE.CylinderGeometry(0.028, 0.028, 10, 10), 0xb9824f, -4.1, y, 6.5); b2.rotation.z = Math.PI / 2;
  const b3 = shape(new THREE.CylinderGeometry(0.028, 0.028, 3.4, 10), 0xb9824f, 1.5, y, -0.5); b3.rotation.x = Math.PI / 2;
}
const portable = new THREE.Group(); portable.visible = false; scene.add(portable); // 이동식 바 (학생이 많은 반의 바 시간에만 꺼낸다)
for (const z of [2.0, 4.4]) {
  const add = (geo, c, x, y, rz) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); if (rz) m.rotation.z = rz; portable.add(m); };
  for (const y of [0.85, 1.12]) add(new THREE.CylinderGeometry(0.028, 0.028, 7, 10), 0xb9824f, -3.7, y, Math.PI / 2);
  for (const x of [-7.1, -3.7, -0.3]) { add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), 0xd9b25a, x, 0.6); add(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12), 0xd9b25a, x, 0.025); }
}
for (let x = -8.9; x <= 0.8; x += 1.94) { shape(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), 0xd9b25a, x, 0.6, 6.5); shape(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 12), 0xd9b25a, x, 0.025, 6.5); }
for (const z of [-2.1, -0.5, 1.1]) { shape(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), 0xd9b25a, 1.5, 0.6, z); shape(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 12), 0xd9b25a, 1.5, 0.025, z); }
// 연습실: 매트
const MAT_COLORS = [0xf8a5c2, 0xa5d8f8, 0xc3b1f0, 0xa8e6c1, 0xffd59e];
let matMeshes = []; // buildWest()에서 자리 수만큼 만든다
const showMats = n => matMeshes.forEach((m, i) => { m.visible = i < n; const h = m.userData.home; if (h) { m.position.set(h[0], 0.015, h[1]); m.rotation.set(0, 0, 0); } m.userData.piled = false; }); // 학생 수만큼 제자리에 다시 깐다
// 연습실: 가랜드, 포스터, 화분
for (let i = 0; i < 25; i++) { const f = shape(new THREE.ConeGeometry(0.13, 0.24, 3), MAT_COLORS[i % 5], -9.4 + i * 0.45, 2.88, -6.84); f.rotation.x = Math.PI; f.scale.z = 0.15; }
function poster(emoji, caption, bg, x, y, z, ry) {
  const tex = canvasTex(256, 340, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, 256, 340);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(Math.random() * 256, Math.random() * 340, 2 + Math.random() * 3, 0, 7); g.fill(); }
    g.textAlign = 'center'; g.font = '150px "Segoe UI Emoji", sans-serif'; g.fillText(emoji, 128, 200);
    g.fillStyle = '#fff'; g.font = 'bold 30px "Malgun Gothic", sans-serif'; g.fillText(caption, 128, 300);
  });
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; scene.add(grp);
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.28, 0.04), M(0xe3b55a)));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.18), new THREE.MeshBasicMaterial({ map: tex })); p.position.z = 0.025; grp.add(p);
}
poster('🦢', '백조의 호수', ['#7fb4f0', '#c9a7f5'], -7, 2.05, 6.86, Math.PI);
poster('🎄', '호두까기 인형', ['#f08fb0', '#f7c59f'], -4, 2.05, 6.86, Math.PI);
poster('🌙', '지젤', ['#6a6fd0', '#f0a8d0'], -1, 2.05, 6.86, Math.PI);
poster('🩰', '꿈을 향해!', ['#f79ac0', '#ffd59e'], 9.86, 2.05, 5.2, -Math.PI / 2);
poster('👑', '잠자는 숲속의 미녀', ['#b78cf0', '#ffb3c8'], 9.86, 2.05, 2.2, -Math.PI / 2);
function plant(x, z, parent = scene) {
  const add = (geo, c, y, sy = 1) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.scale.y = sy; parent.add(m); };
  add(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 10), 0xffffff, 0.2); add(new THREE.SphereGeometry(0.4, 10, 8), 0x5fae6a, 0.85, 1.4); add(new THREE.SphereGeometry(0.1, 8, 6), 0xff8fb4, 1.25);
}
plant(1.3, 6.3);
// 오디오
box(0.7, 0.8, 0.5, 1.4, 0.4, -6.2, 0xb9824f, true); box(0.5, 0.25, 0.3, 1.4, 0.93, -6.2, 0x4a4560);
const speakerLight = box(0.08, 0.08, 0.02, 1.4, 0.93, -6.04, B(0x55ff99));
// 로비: 데스크, 소파, 러그, 매트
box(2.2, 1.0, 0.6, 6.85, 0.5, 0.8, 0xf6bfd0, true); box(2.3, 0.06, 0.7, 6.85, 1.03, 0.8, 0xffffff);
shape(new THREE.CylinderGeometry(0.07, 0.05, 0.16, 10), 0x9ad0f0, 6.1, 1.14, 0.8); shape(new THREE.SphereGeometry(0.1, 8, 6), 0xff7fa8, 6.1, 1.3, 0.8);
box(2.5, 0.42, 0.65, 3.85, 0.21, 6.4, 0xf79ac0, true); box(2.5, 0.55, 0.16, 3.85, 0.65, 6.72, 0xf79ac0); // 넓은 소파 (4인용)
for (const s of [-1, 1]) { box(0.16, 0.6, 0.65, 3.85 + s * 1.25, 0.3, 6.4, 0xf47fb0); }
{ const rug = shape(new THREE.CircleGeometry(1.5, 32), 0xfbd3e1, 6, 0.012, 4.2); rug.rotation.x = -Math.PI / 2; const r2 = shape(new THREE.RingGeometry(1.5, 1.62, 32), 0xffffff, 6, 0.013, 4.2); r2.rotation.x = -Math.PI / 2; }
box(1.4, 0.02, 0.6, 6, 0.012, 9.5, 0xc9896a);
// 로비: 보호자용 두 번째 소파
box(2.5, 0.42, 0.65, 8.1, 0.21, 6.4, 0xc9b6f2, true); box(2.5, 0.55, 0.16, 8.1, 0.65, 6.72, 0xc9b6f2);
for (const sd of [-1, 1]) box(0.16, 0.6, 0.65, 8.1 + sd * 1.25, 0.3, 6.4, 0xb79cf0);
// 로비: 동쪽 벽을 따라 놓은 긴 소파 (7인용)
const SEATS = [2.95, 3.55, 4.15, 4.75, 7.2, 7.8, 8.4, 9.0].map(x => [x, 6.32]); // 소파 자리: 가운데 소파 2개 (8자리)
// 로비: 수업 시간표
{ const tex = canvasTex(512, 330, (g) => {
    g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 512, 330); g.strokeStyle = '#e4699a'; g.lineWidth = 12; g.strokeRect(0, 0, 512, 330);
    g.fillStyle = '#c2457a'; g.font = 'bold 40px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('수업 시간표', 256, 62);
    g.font = 'bold 30px "Malgun Gothic", sans-serif';
    [['A반 (유아)', '오후 3:30'], ['B반 (어린이)', '오후 4:40'], ['C반 (전공)', '오후 6:00'], ['D반 (성인)', '저녁 7:30']].forEach(([a, b], i) => {
      const y = 122 + i * 52; g.fillStyle = i % 2 ? '#fde3ec' : '#fff0f5'; g.fillRect(30, y - 34, 452, 46);
      g.fillStyle = '#4a2c3a'; g.textAlign = 'left'; g.fillText(a, 50, y); g.textAlign = 'right'; g.fillText(b, 462, y);
    });
  });
  shape(new THREE.PlaneGeometry(1.7, 1.1), new THREE.MeshBasicMaterial({ map: tex }), 6.2, 2.05, 0.135); }
// 로비: 벽시계, 신발장, 정수기
{ const cl = shape(new THREE.CircleGeometry(0.22, 24), B(0xffffff), 7.6, 2.5, 0.135); shape(new THREE.RingGeometry(0.22, 0.25, 24), B(0xe4699a), 7.6, 2.5, 0.136);
  const h1 = shape(new THREE.PlaneGeometry(0.025, 0.15), B(0x4a2c3a), 7.6, 2.56, 0.138), h2 = shape(new THREE.PlaneGeometry(0.02, 0.19), B(0x4a2c3a), 7.66, 2.55, 0.138); h2.rotation.z = -0.9; }
box(0.36, 0.85, 1.0, 2.32, 0.425, 5.45, 0xffe1b0, true);
for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) box(0.2, 0.08, 0.14, 2.42, 0.3 + r * 0.38, 5.1 + k * 0.23, [0xff8fb4, 0xffffff, 0x8ecae6, 0xffd166][(r + k) % 4]);
box(0.34, 1.0, 0.34, 4.0, 0.5, 0.42, 0xffffff); shape(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 14), new THREE.MeshLambertMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.75 }), 4.0, 1.18, 0.42); box(0.1, 0.06, 0.04, 4.0, 0.72, 0.6, 0x4a90d9);
// 연습실: 송진 상자, 물병
box(0.5, 0.08, 0.4, 1.35, 0.04, 6.3, 0xb9824f); box(0.4, 0.02, 0.3, 1.35, 0.09, 6.3, 0xfff6d8);
for (let k = 0; k < 5; k++) shape(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), MAT_COLORS[k], 1.72, 0.1, 0.4 + k * 0.28);
// 탈의실: 사물함, 벤치
for (let i = 0; i < 9; i++) { box(0.42, 1.8, 0.6, 2.33, 0.9, -6.6 + i * 0.63, MAT_COLORS[i % 5]); box(0.02, 0.12, 0.04, 2.56, 1.0, -6.4 + i * 0.63, 0xffffff); }
box(1.2, 0.42, 0.4, 3.1, 0.21, -6.6, 0xffe1b0); { const r = shape(new THREE.CircleGeometry(0.75, 24), 0xfbd3e1, 3.15, 0.012, -3.5); r.rotation.x = -Math.PI / 2; }
// 남자 탈의실: 파란 바닥, 사물함, 벤치
plane(1.8, 6.8, 5, 0.006, -3.5, 0xd4e6f7);
for (let i = 0; i < 9; i++) { box(0.42, 1.8, 0.6, 5.67, 0.9, -6.6 + i * 0.63, [0x8ecae6, 0xa8c6f0, 0xb8d8f0][i % 3]); box(0.02, 0.12, 0.04, 5.44, 1.0, -6.4 + i * 0.63, 0xffffff); }
box(1.2, 0.42, 0.4, 4.8, 0.21, -6.6, 0xd9e6f2); { const r = shape(new THREE.CircleGeometry(0.75, 24), 0xbcd9f2, 4.85, 0.013, -3.5); r.rotation.x = -Math.PI / 2; }
// 원장실: 책상, 컴퓨터, 트로피 선반
box(1.8, 0.75, 0.8, 8, 0.375, -6.2, 0xb9824f, true);
box(0.7, 0.45, 0.05, 8, 1.15, -6.35, 0x333344); box(0.1, 0.2, 0.1, 8, 0.85, -6.35, 0x555555); box(0.62, 0.37, 0.01, 8, 1.15, -6.32, B(0x9fd8ff));
plant(9.4, -0.6);
// 원장실 꾸미기: 창문, 전화기, 스탠드, 의자, 책장, 게시판, 트로피 장식장, 소파, 러그
box(1.3, 1.0, 0.05, 8, 2.15, -6.88, PANE); box(1.4, 0.06, 0.08, 8, 2.15, -6.86, RAIL); box(0.06, 1.0, 0.08, 8, 2.15, -6.86, RAIL); box(1.5, 0.08, 0.1, 8, 2.72, -6.85, 0xffffff);
const officeCurtains = [-1, 1].map(sx => { const m = box(1, 1.3, 0.08, 8 + sx * 0.8, 2.08, -6.83, 0xc9b6f2); m.userData.sx = sx;
  for (let k = 0; k < 6; k++) { const fold = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.1), M(0xb49be8)); fold.position.x = -0.42 + k * 0.168; m.add(fold); } // 커튼 주름
  return m; }); // 원장실 커튼 (치거나 걷을 수 있음)
function setCurtain() { // 기본은 걷어 둔 상태
  const open = !(S && S.curtainClosed);
  officeCurtains.forEach(m => { m.scale.x = open ? 0.3 : 0.76; m.position.x = 8 + m.userData.sx * (open ? 0.8 : 0.37); });
}
setCurtain();
box(0.24, 0.08, 0.18, 8.65, 0.79, -6.1, 0xe0486e); box(0.22, 0.05, 0.07, 8.65, 0.86, -6.1, 0xff7fa8);                     // 전화기
shape(new THREE.CylinderGeometry(0.02, 0.06, 0.35, 8), 0xe3b55a, 7.3, 0.93, -6.3);
shape(new THREE.ConeGeometry(0.15, 0.17, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xfff2c2, side: THREE.DoubleSide }), 7.3, 1.17, -6.3); // 스탠드
box(0.5, 0.08, 0.5, 8, 0.45, -5.3, 0xf79ac0); box(0.5, 0.6, 0.08, 8, 0.8, -5.05, 0xf79ac0);                                   // 의자
box(0.4, 2.0, 1.8, 9.7, 1.0, -3.3, 0xb9824f, true);                                                                           // 책장
for (let row = 0; row < 4; row++) for (let k = 0; k < 9; k++) box(0.2, 0.26 + ((row * 3 + k) % 3) * 0.04, 0.15, 9.52, 0.3 + row * 0.47, -4.06 + k * 0.19, [0xf8a5c2, 0xa5d8f8, 0xc3b1f0, 0xa8e6c1, 0xffd59e, 0xff9f6b][(row * 2 + k) % 6]);
{ const tex = canvasTex(512, 330, (g) => {                                                                                    // 게시판
    g.fillStyle = '#d9a86c'; g.fillRect(0, 0, 512, 330); g.strokeStyle = '#8a5a3a'; g.lineWidth = 16; g.strokeRect(0, 0, 512, 330);
    g.font = 'bold 34px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5a3524'; g.fillText('📌 학원 게시판', 256, 56);
    [['학생 기록부', '#fff3a8', 40, 90], ['🎭 발표회', '#ffc9de', 270, 80], ['🏆 콩쿠르', '#bfe6ff', 60, 205], ['🎓 승급 심사', '#c9f2c9', 280, 200]].forEach(([t, c, x, y], i) => {
      g.save(); g.translate(x + 95, y + 50); g.rotate((i % 2 ? 1 : -1) * 0.05); g.fillStyle = c; g.fillRect(-95, -50, 190, 100);
      g.fillStyle = '#4a2c3a'; g.font = 'bold 28px "Malgun Gothic", sans-serif'; g.fillText(t, 0, 10); g.fillStyle = '#e0486e'; g.beginPath(); g.arc(0, -38, 7, 0, 7); g.fill(); g.restore();
    });
  });
  const bd = shape(new THREE.PlaneGeometry(1.7, 1.1), new THREE.MeshBasicMaterial({ map: tex }), 6.135, 1.8, -3.3); bd.rotation.y = Math.PI / 2; }
box(0.45, 1.4, 1.2, 9.68, 0.7, -5.75, 0xfff1ec, true); box(0.5, 0.05, 1.25, 9.68, 1.42, -5.75, 0xe3b55a); box(0.02, 1.0, 1.0, 9.45, 0.75, -5.75, B(0xeaf6ff)); // 트로피 장식장
box(0.65, 0.42, 1.6, 6.6, 0.21, -1.5, 0xc9b6f2, true); box(0.16, 0.6, 1.6, 6.27, 0.65, -1.5, 0xc9b6f2);                       // 소파
for (const sz of [-1, 1]) shape(new THREE.SphereGeometry(0.16, 10, 8), 0xfff3c2, 6.55, 0.5, -1.5 + sz * 0.45).scale.x = 0.6;
shape(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 20), 0xffffff, 7.55, 0.42, -1.5); shape(new THREE.CylinderGeometry(0.05, 0.12, 0.4, 10), 0xe3b55a, 7.55, 0.2, -1.5);
shape(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 10), 0xff7fa8, 7.5, 0.49, -1.45);                                           // 찻잔
{ const r = shape(new THREE.CircleGeometry(1.25, 28), 0xdcd0f7, 8, 0.012, -3.7); r.rotation.x = -Math.PI / 2; }
const trophyGroup = new THREE.Group(); scene.add(trophyGroup);
// 바깥: 차양, 화단, 나무, 구름
{ const aw = box(2.6, 0.08, 1.1, 6, 2.7, 10.6, 0xf47fb0); aw.rotation.x = 0.25;
  for (const sx of [4.7, 7.3]) { box(0.9, 0.4, 0.5, sx, 0.2, 10.6, 0xffffff); for (let i = 0; i < 4; i++) shape(new THREE.SphereGeometry(0.14, 8, 6), [0xff7fa8, 0xffd24a, 0xc79af0, 0xff9f6b][i], sx - 0.3 + i * 0.2, 0.48, 10.6); }
  for (const [x, z] of [[2.5, 12], [9.5, 12], [2.5, 19], [9.5, 19], [1, 27], [11, 27]]) { shape(new THREE.CylinderGeometry(0.15, 0.2, 1.6, 8), 0x9a6a45, x, 0.8, z); shape(new THREE.SphereGeometry(1.2, 12, 10), 0x6fc276, x, 2.4, z); shape(new THREE.SphereGeometry(0.8, 10, 8), 0xffb7cf, x + 0.5, 3.0, z); }
  for (const [x, y, z] of [[0, 14, 60], [14, 17, 70], [6, 12, 48], [-12, 16, 66]]) for (let i = 0; i < 4; i++) shape(new THREE.SphereGeometry(2.4 - Math.abs(i - 1.5) * 0.5, 10, 8), B(0xffffff), x + i * 2.6, y + (i % 2) * 0.6, z);
}
// 업그레이드로 나타나는 것들
const piano = new THREE.Group();
{ const add = (w, h, d, x, y, z, c) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); b.position.set(x, y, z); piano.add(b); };
  add(1.3, 0.35, 1.7, 0, 0.85, 0, 0x16161c); add(1.1, 0.05, 0.25, 0, 0.75, 0.95, 0xffffff);
  for (const [x, z] of [[-0.55, 0.7], [0.55, 0.7], [0, -0.7]]) add(0.08, 0.7, 0.08, x, 0.35, z, 0x16161c);
  piano.position.set(0.9, 0, -3.2); piano.rotation.y = -Math.PI / 2; scene.add(piano); }
const pianoCol = { minX: 0, maxX: 1.8, minZ: -3.9, maxZ: -2.5 };
const lobbyDecor = new THREE.Group(); scene.add(lobbyDecor);
plant(9.62, 0.55, lobbyDecor); plant(2.4, 7.5, lobbyDecor);
{ const ch = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 24), M(0xe3b55a)); ch.rotation.x = Math.PI / 2; ch.position.set(6, 2.5, 4.2); lobbyDecor.add(ch);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), B(0xfff2c2)); b.position.set(6 + Math.cos(a) * 0.5, 2.58, 4.2 + Math.sin(a) * 0.5); lobbyDecor.add(b); } }
let mirror = null;
function buildMirror() {
  if (mirror) scene.remove(mirror);
  const w = (S && S.up.mirror ? 11 : 6) + (-10 - Wx), geo = new THREE.PlaneGeometry(w, 2.3); // 연습실이 넓어지면 거울도 넓어진다
  mirror = new THREE.Group(); mirror.position.set((Wx + 2) / 2, 1.5, -6.85); scene.add(mirror);
  mirror.add(THREE.Reflector ? new THREE.Reflector(geo, { textureWidth: 1024, textureHeight: 512, color: 0xdde6ee, clipBias: 0.003 }) : new THREE.Mesh(geo, B(0xcfe4f2)));
  const gold = M(0xe3b55a), fr = (fw, fh, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.05), gold); m.position.set(x, y, 0); mirror.add(m); };
  fr(w + 0.2, 0.1, 0, 1.2); fr(w + 0.2, 0.1, 0, -1.2); fr(0.1, 2.5, -w / 2 - 0.05, 0); fr(0.1, 2.5, w / 2 + 0.05, 0);
}

// ───────── 학원 확장: 등급이 오르면 연습실이 서쪽으로 넓어진다 ─────────
const WEST_EXT = [0, 2.8, 5.6, 8.4, 11.2]; // 등급별로 늘어나는 폭(m) — 한 단계에 매트 두 줄씩
const westG = new THREE.Group(); scene.add(westG);
let Wx = -10, extFloor = null; // 서쪽 벽 위치
function buildWest(tier) {
  const ext = WEST_EXT[Math.min(tier || 0, WEST_EXT.length - 1)];
  while (westG.children.length) westG.remove(westG.children[0]);
  extraCols.length = 0; Wx = -10 - ext; extFloor = null; buildTo = westG;
  wall(Wx, -7, Wx, 7);                                                                    // 서쪽 벽
  if (ext) {
    wall(Wx, -7, -10, -7); wall(Wx, 7, -10, 7);                                           // 늘어난 북쪽 · 남쪽 벽
    const tx = woodTex.clone(); tx.needsUpdate = true; tx.repeat.set(ext / 2, 7);
    extFloor = plane(ext, 14, Wx + ext / 2, 0, 0, texMat(tx)); plane(ext, 14, Wx + ext / 2, H, 0, B(0xfffaf6), false); // 바닥 · 천장
    for (let x = -11.4; x > Wx + 0.5; x -= 2.8) { pendant(x, -3.5); pendant(x, 3.5); }
    const L = new THREE.PointLight(0xfff1e0, 0.3, 18); L.position.set(Wx + ext / 2, 2.9, 0); westG.add(L);
    let gi = 0; for (let x = -9.85; x > Wx + 0.3; x -= 0.45) { const f = shape(new THREE.ConeGeometry(0.13, 0.24, 3), MAT_COLORS[gi++ % 5], x, 2.88, -6.84); f.rotation.x = Math.PI; f.scale.z = 0.15; } // 가랜드
    for (const y of [0.85, 1.12]) { const b = shape(new THREE.CylinderGeometry(0.028, 0.028, ext, 10), 0xb9824f, Wx + 0.9 + ext / 2, y, 6.5); b.rotation.z = Math.PI / 2; } // 남쪽 벽 바 연장
    for (let x = -10.8; x > Wx + 0.8; x -= 1.94) { shape(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), 0xd9b25a, x, 0.6, 6.5); shape(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 12), 0xd9b25a, x, 0.025, 6.5); }
  }
  for (let z = -5; z <= 5; z += 2.5) {                                                    // 서쪽 벽 창문 + 커튼
    box(0.05, 1.5, 1.5, Wx + 0.12, 2.05, z, PANE); box(0.07, 0.05, 1.5, Wx + 0.13, 2.05, z, RAIL); box(0.07, 1.5, 0.05, Wx + 0.13, 2.05, z, RAIL);
    box(0.09, 0.1, 1.9, Wx + 0.14, 2.86, z, 0xffffff);
    for (const sd of [-1, 1]) box(0.08, 1.75, 0.34, Wx + 0.16, 2.0, z + sd * 0.9, 0xf9a9c6);
  }
  for (const y of [0.85, 1.12]) { const b = shape(new THREE.CylinderGeometry(0.028, 0.028, 11.6, 10), 0xb9824f, Wx + 0.5, y, 0); b.rotation.x = Math.PI / 2; } // 서쪽 벽 바
  for (let z = -5.4; z <= 5.5; z += 1.8) { shape(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), 0xd9b25a, Wx + 0.5, 0.6, z); shape(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 12), 0xd9b25a, Wx + 0.5, 0.025, z); for (const y of [0.85, 1.12]) shape(new THREE.SphereGeometry(0.045, 8, 8), 0xd9b25a, Wx + 0.5, y, z); }
  plant(Wx + 0.7, 6.3, westG);
  // 자리: 넓어진 만큼 매트 줄이 늘어난다 (가운데 줄부터 채움)
  const mid = (Wx + 2) / 2, cols = []; for (let x = 0.2; x > Wx + 1.7; x -= 1.4) cols.push(Math.round(x * 10) / 10);
  cols.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
  const g2 = rows => rows.flatMap(z => cols.map(x => [x, z]));
  SPOT.mat = g2([-1.4, 0.8, 3.0, 5.2]); SPOT.center = g2([-1.2, 0.6, 2.4, 4.2]);
  const bw = midOut(10).map(i => [Wx + 0.5, -5.2 + i * 1.155, 0, 1, 0]);
  const ns = Math.floor((0.2 - (Wx + 1.8)) / 1.2) + 1, bs = midOut(ns).map(i => [Wx + 1.8 + i * 1.2, 6.5, Math.PI / 2, 0, -1]);
  // 한 벽의 가운데부터 채워서 적은 인원도 나란히 비교할 수 있게 한다.
  WALL_BARRE.length = 0; WALL_BARRE.push(...bw, ...bs, ...BARRE_E);
  SPOT.barre = WALL_BARRE.concat(PORT_BARRE);
  matMeshes = SPOT.mat.map((p, i) => { const m = box(0.75, 0.03, 1.7, p[0], 0.015, p[1] - 0.35, MAT_COLORS[i % 5]); m.userData.home = [p[0], p[1] - 0.35]; return m; }); showMats(0);
  buildTo = null;
  VIEW.mat.x = VIEW.wall.x = VIEW.center.x = mid;
  VIEW.barre = { x: Wx + 4.95, z: 4.05, face: .89 };
}

// ───────── 극장: 발표회 · 콩쿠르 무대 (학원 뒤편 멀리 떨어진 곳) ─────────
const SX = 0, SZ = -60;
const theater = new THREE.Group(); theater.visible = false; scene.add(theater);
const judges = new THREE.Group(); theater.add(judges);
const stageSigns = {};
{ const add = (geo, mat, x, y, z, parent = theater) => { const m = new THREE.Mesh(geo, typeof mat === 'number' ? M(mat) : mat); m.position.set(SX + x, y, SZ + z); parent.add(m); return m; };
  add(new THREE.BoxGeometry(34, 0.1, 34), 0x3a1f2b, 0, 0.0, 6);                                   // 객석 바닥
  add(new THREE.BoxGeometry(13, 0.8, 7), texMat(woodTex), 0, 0.4, -2);                            // 무대
  add(new THREE.BoxGeometry(13, 0.14, 0.3), 0xe3b55a, 0, 0.8, 1.45);                              // 무대 앞 금테
  add(new THREE.BoxGeometry(16, 8, 0.3), 0x8a1f3a, 0, 4, -5.6);                                   // 뒷막
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(1.8, 8, 7.6), 0xa3243f, sx * 7.3, 4, -2);   // 옆 커튼
  add(new THREE.BoxGeometry(17, 1.3, 0.5), 0xa3243f, 0, 6.4, 1.4);                                // 윗막
  for (let i = 0; i < 10; i++) add(new THREE.SphereGeometry(0.8, 10, 8), 0xb52c4a, -7.2 + i * 1.6, 5.8, 1.45).scale.set(1, 0.7, 0.35); // 윗막 주름
  for (const [x, c] of [[-4, 0xfff0c2], [0, 0xffffff], [4, 0xffe0f0]]) {                           // 조명
    const cone = add(new THREE.ConeGeometry(0.3, 0.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }), x, 5.3, 1.1); cone.rotation.x = 0.5;
    const L = new THREE.PointLight(c, 0.45, 15); L.position.set(SX + x, 4.6, SZ + 0.6); theater.add(L);
  }
  for (let r = 0; r < 5; r++) for (let c = 0; c < 11; c++) {                                       // 객석과 관객
    const x = (c - 5) * 1.05, z = 4.6 + r * 1.25;
    add(new THREE.BoxGeometry(0.8, 0.5, 0.7), 0x7a1830, x, 0.3, z); add(new THREE.BoxGeometry(0.8, 0.6, 0.12), 0x7a1830, x, 0.75, z + 0.33);
    if ((r * 7 + c * 3) % 5 === 0 || (r === 1 && Math.abs(c - 5) < 2)) continue;                   // 빈자리 (가운데는 원장 자리)
    add(new THREE.SphereGeometry(0.17, 10, 8), 0xf2d2bd, x, 1.02, z);
    add(new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), [0x2b2230, 0x5a3524, 0x8a5a3c, 0x3a2a22][(r + c) % 4], x, 1.03, z + 0.02);
    add(new THREE.BoxGeometry(0.44, 0.42, 0.25), [0x4a5a8a, 0x8a4a6a, 0x4a7a6a, 0x777788][(r * 3 + c) % 4], x, 0.7, z);
  }
  add(new THREE.BoxGeometry(3.4, 0.75, 0.6), 0x2b2230, 0, 0.38, 2.9, judges); add(new THREE.BoxGeometry(3.5, 0.05, 0.7), 0xe3b55a, 0, 0.78, 2.9, judges); // 심사위원석
  for (const x of [-1.1, 0, 1.1]) { add(new THREE.SphereGeometry(0.17, 10, 8), 0xf2d2bd, x, 1.05, 3.45, judges); add(new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), 0x3a2a22, x, 1.06, 3.47, judges); add(new THREE.BoxGeometry(0.46, 0.5, 0.26), 0x222230, x, 0.7, 3.45, judges); add(new THREE.BoxGeometry(0.3, 0.02, 0.2), 0xffffff, x, 0.82, 2.9, judges); }
  for (const [k, text] of [['recital', '🎭 발레 아카데미 발표회'], ['contest', '🏆 전국 발레 콩쿠르'], ['audition', '🎓 국립발레단 입단 오디션']]) {
    const tex = canvasTex(1024, 128, (g) => { g.fillStyle = '#5a1024'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#ffe9a8'; g.font = 'bold 72px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 68); });
    stageSigns[k] = add(new THREE.PlaneGeometry(8, 1), new THREE.MeshBasicMaterial({ map: tex }), 0, 6.4, 1.67);
  }
}

// ───────── 표시 스프라이트 / 간판 ─────────
function makeLabel() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.userData.set = (text, bg = 'rgba(255,255,255,.9)', fg = '#4a2c3a') => {
    if (sp.userData.text === text + bg) return; sp.userData.text = text + bg;
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 64);
    g.font = 'bold 30px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = g.measureText(text).width; if (tw > 216) g.font = `bold ${Math.floor(30 * 216 / tw)}px "Malgun Gothic", sans-serif`; // 긴 말은 글씨를 줄인다
    const w = Math.min(248, g.measureText(text).width + 30);
    g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 8, w, 48, 24) : g.rect(128 - w / 2, 8, w, 48); g.fill();
    g.fillStyle = fg; g.fillText(text, 128, 34); tex.needsUpdate = true;
  };
  return sp;
}
function wallSign(text, x, y, z, ry, sx = 1) {
  const tex = canvasTex(512, 128, (g) => { g.fillStyle = '#c2457a'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = 'bold 60px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68); });
  const m = shape(new THREE.PlaneGeometry(2, 0.5), new THREE.MeshBasicMaterial({ map: tex }), x, y, z); m.rotation.y = ry; m.scale.x = sx;
}
box(2.1, 0.6, 0.1, 6, 3.3, 10.15, 0xc2457a);
wallSign('♪ 발레 아카데미', 6, 3.3, 10.21, 0);
wallSign('연습실 →', 2.13, 2.75, 3.8, Math.PI / 2);
wallSign('원장실', 8.6, 2.75, 0.13, 0);
wallSign('여자 탈의실', 3.0, 2.75, 0.13, 0, 0.56); wallSign('남자 탈의실', 5.0, 2.75, 0.13, 0, 0.56);

// ───────── 무용수(학생/방문객/강사) ─────────
const dancers = [];
const toonGrad = new THREE.DataTexture(new Uint8Array([128, 180, 216, 242, 255]), 5, 1, THREE.LuminanceFormat);
toonGrad.unpackAlignment = 1;
toonGrad.minFilter = toonGrad.magFilter = THREE.NearestFilter; toonGrad.needsUpdate = true;
// 여러 실내등이 겹쳐도 피부와 흰 옷의 명암이 사라지지 않게 셀 셰이딩의 밝기를 제한한다.
function TOON(color, map = null) {
  const mat = new THREE.MeshToonMaterial({ color, map, gradientMap: toonGrad });
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
      float key = dot(normal, normalize(vec3(-0.55, 0.72, 0.45)));
      float shade = smoothstep(-0.20, -0.08, key) * 0.095 + smoothstep(0.53, 0.62, key) * 0.055;
      float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
      vec3 painted = diffuseColor.rgb * (vec3(0.84, 0.785, 0.81) + shade);
      vec3 lit = mix(painted, min(outgoingLight, diffuseColor.rgb * 1.045), 0.32);
      gl_FragColor = vec4(lit + rim * vec3(0.085,0.052,0.046), diffuseColor.a);
    `);
  };
  return mat;
}
const INK = new THREE.MeshBasicMaterial({ color: 0x543449, side: THREE.BackSide });
const HAIRS = [0x683d41, 0x392c43, 0xa55b44, 0xefa968, 0xbd573e, 0xe582a1, 0x8763a8, 0x465780];
// 공유하는 입체 옷감과 부드러운 접지 그림자
const softBall = new THREE.SphereGeometry(1, 16, 12);
const contactTex = canvasTex(96, 96, g => {
  const f = g.createRadialGradient(48, 48, 1, 48, 48, 47);
  f.addColorStop(0, 'rgba(78,37,70,.26)'); f.addColorStop(.56, 'rgba(94,41,66,.12)'); f.addColorStop(1, 'rgba(94,41,66,0)');
  g.fillStyle = f; g.fillRect(0, 0, 96, 96);
});
const contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false });
const contactGeo = new THREE.PlaneGeometry(1.08, 0.68);
function ruffle(radius, drop, offset) {
  const verts = [], index = [], n = 80;
  for (let row = 0; row <= 4; row++) for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * i / n, t = row / 4, fold = Math.sin(a * 16 + offset);
    const r = 0.09 + t * (radius - 0.09) + 0.014 * t * fold;
    verts.push(Math.cos(a) * r, 0.1 - drop * t * t + 0.016 * t * fold, Math.sin(a) * r);
    const j = row * n + i, k = row * n + (i + 1) % n;
    if (row) index.push(j - n, k - n, j, k - n, k, j);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(index); geo.computeVertexNormals(); return geo;
}
const skirtLayers = [ruffle(.365, .20, 0), ruffle(.33, .138, .8), ruffle(.287, .088, 1.6)];
const bodiceGeo = new THREE.LatheGeometry([[.09, 0], [.105,.055], [.087,.15], [.103,.295], [.124,.38], [.118,.422], [.064,.45]].map(p => new THREE.Vector2(...p)), 24);
const EYES = ['#8a4a1c', '#2f7fd0', '#2fa870', '#9a55d0', '#e04f86', '#1fa0b5'];
const SHIRTS = [0xffd166, 0x8ecae6, 0xb5e48c, 0xffafcc, 0xcdb4db, 0xff9f6b];
const hashName = s => { // 이름 → 고정된 난수 (외모가 골고루 섞이도록 마지막에 한 번 더 섞는다)
  let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
  return h >>> 0;
};
const faceCache = {}, tagCache = {};
function faceTexture(eye, male, asleep = false, worried = '') {
  const fk = eye + (male ? 'm' : '') + (asleep ? 'sleep' : '')+worried; if (faceCache[fk]) return faceCache[fk];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'), cx = 128; g.scale(2, 2); // 구의 정면(+z)은 u=0.25
  const skin = g.createLinearGradient(0, 52, 0, 230);
  skin.addColorStop(0, '#ffc6b4'); skin.addColorStop(.48, '#ffe8d7'); skin.addColorStop(1, '#ffd5c5');
  g.fillStyle = skin; g.fillRect(0,0,512,256);
  const oval = (x,y,w,h,c) => { g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,0,0,Math.PI*2); g.fill(); };
  const arc = (x,y,m,n,u,v,w,c) => { g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(m,n,u,v); g.stroke(); };
  for (const s of [-1, 1]) {
    const x = cx + s * 35, y = 140, cheek = cx + s * 48;
    const pink = g.createRadialGradient(cheek,165,1,cheek,165,26);
    pink.addColorStop(0,'rgba(255,116,131,.54)'); pink.addColorStop(1,'rgba(255,131,131,0)');
    oval(cheek,165,26,15,pink);
    if (asleep) { arc(x-14,y,x,y+12,x+14,y,4,'#60394b'); continue; }
    oval(x, y, 18.5, 22, '#fffaf4');
    const iris = g.createLinearGradient(0,y-20,0,y+22);
    iris.addColorStop(0, '#281b31'); iris.addColorStop(.45,'#46304a'); iris.addColorStop(.8,eye); iris.addColorStop(1,'#ffdda6');
    oval(x-s*1.5,y,15,21,iris); oval(x-s*1.5,y-2,8.6,14,'#2e2036');
    arc(x-19,y-6,x,y-36,x+19,y-6,male?4:5,'#432738');
    if (!male) arc(x+s*12,y-13,x+s*19,y-12,x+s*23,y-18,3.3,'#432738');
    oval(x-6,y-9,5.8,6.4,'#ffffff'); oval(x+6,y+6,2.9,3,'#fffaf2');
    if(worried){
      arc(x-s*13,103,x,112,x+s*13,110,3.5,'#784449');
      if(worried==='cry'){
        oval(x+s*3,158,14,5,'#a3e2ff');
        oval(x+s*9,168,5,12,'#8bcff8');
        oval(x+s*10,175,6,7,'#91dbff');
        oval(x+s*9,174,2,3,'white');
      }
    }else arc(x-12,107,x,100,x+12,106,male?4:3,'#784449');
    for (let i=0;i<3;i++) arc(cheek-7+i*6,168,cheek-5+i*6,166,cheek-4+i*6,164,1.5,'#fff1dc');
  }
  oval(cx,158,2.1,1.4,'#ea9c89');
  if(worried)arc(cx-9,180,cx,168,cx+9,180,3.4,'#9e415d');
  else arc(cx-9,174,cx,183,cx+9,174,3.3,'#a04057');
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  return (faceCache[fk] = tex);
}
function tagTexture(name) { // 옷에 붙이는 이름표
  if (tagCache[name]) return tagCache[name];
  const c = document.createElement('canvas'); c.width = 256; c.height = 112; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.strokeStyle = '#e4699a'; g.lineWidth = 8;
  g.beginPath(); g.roundRect ? g.roundRect(6, 6, 244, 100, 22) : g.rect(6, 6, 244, 100); g.fill(); g.stroke();
  g.fillStyle = '#4a2c3a'; g.font = `bold ${name.length > 2 ? 54 : 66}px "Malgun Gothic", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 128, 60);
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return (tagCache[name] = tex);
}
function makeDancer(color, scale, seed, name, opt = {}) {
  if (opt.boy) opt = Object.assign({ male: true, hair: 'short', hairColor: [0x1c1a20, 0x3a2a22, 0x5a3a26][seed % 3] }, opt); // 발레리노: 짧은 머리 // opt: { hair: 'short'|'bob'|'long'|'pony', male } — 보호자용
  const g = new THREE.Group(), hip = new THREE.Group(), body = new THREE.Group();
  const hairC = opt.hairColor !== undefined ? opt.hairColor : HAIRS[seed % HAIRS.length], // 보호자는 자연스러운 머리색
    deco = (seed >>> 3) % 3, eye = EYES[(seed >>> 5) % EYES.length], pants = !!opt.male || (seed >>> 7) % 2 === 0;
  const mats = { skin: TOON(0xffe6d6), leo: TOON(color), tights: TOON(0xfff2f6), shoe: TOON(0xff8fb4),
    shirt: TOON(SHIRTS[(seed >>> 2) % SHIRTS.length]), bottom: TOON(pants ? 0x5b7db1 : 0x7a63c0), sneaker: TOON(0xffffff),
    boyTop: TOON(0xffffff), boyTights: TOON(0x2b3048), boyShoe: TOON(0xf4f4f4) }; // 발레리노: 흰 상의 · 검은 타이츠
  const hair = TOON(hairC), light = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.55);
  const add = (parent, geo, mat, x, y, z, ol) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m);
    if (ol) { const o = new THREE.Mesh(geo, INK); if (Array.isArray(ol)) o.scale.set(ol[0], ol[1], ol[2]); else o.scale.setScalar(ol); m.add(o); }
    return m;
  };
  hip.position.y = 0.72; g.add(hip); hip.add(body);
  const oval = (parent, mat, x, y, z, w, h, depth, angle = 0) => {
    const m = add(parent, softBall, mat, x, y, z);
    m.scale.set(w,h,depth); m.rotation.z = angle; return m;
  };
  const shadow = add(g, contactGeo, contactMat, 0, .009, 0); shadow.rotation.x = -Math.PI / 2;
  const torso = add(body, bodiceGeo, mats.leo, 0, 0, 0, [1.045, 1.008, 1.045]); torso.scale.z = .86;
  const shoulder = oval(body,mats.leo,0,.407,0,.145,.049,.098);
  add(body, new THREE.CylinderGeometry(.046,.053,.12,14), mats.skin,0,.479,0);
  const tutu = new THREE.Group(); hip.add(tutu);
  const pearl = TOON(0xfff8f3), satin = mats.satin = TOON(light);
  skirtLayers.forEach((geo,i) => {
    const mat = [pearl, satin, mats.leo][i];
    mat.side = THREE.DoubleSide;
    add(tutu,geo,mat,0,0,0);
  });
  add(tutu,new THREE.TorusGeometry(.097,.016,8,24),pearl,0,.105,0).rotation.x = Math.PI / 2;
  for (const side of [-1,1]) oval(tutu,satin,side*.042,.112,.105,.052,.033,.023,side*.35);
  oval(tutu,pearl,0,.113,.122,.021,.022,.014);
  // 평상복: 치마/바지 허리, 가방
  const casual = new THREE.Group(); body.add(casual);
  if (pants) add(casual, new THREE.CylinderGeometry(0.1, 0.11, 0.12, 14), mats.bottom, 0, 0.0, 0, [1.12, 1, 1.12]);
  else add(casual, new THREE.CylinderGeometry(0.1, 0.24, 0.2, 18), mats.bottom, 0, -0.04, 0, [1.08, 1, 1.08]);
  add(casual, new THREE.BoxGeometry(0.2, 0.26, 0.1), TOON(opt.boy ? 0x5aa0e0 : 0xff7fa8), 0, 0.25, -0.14, 1.08);
  add(casual, new THREE.BoxGeometry(0.12, 0.1, 0.03), TOON(0xffffff), 0, 0.2, -0.2);
  // 이름표 (옷에 붙임)
  if (name) { const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.066), new THREE.MeshBasicMaterial({ map: tagTexture(name), transparent: true })); tag.position.set(0, 0.3, 0.104); tag.rotation.x = -0.07; body.add(tag); }
  // 머리: 큰 만화 얼굴 + 올림머리
  const head = new THREE.Group(); head.position.y = .711; head.rotation.order = 'YXZ'; body.add(head);
  head.scale.set(1.11,1.06,1.08);
  const face = add(head, new THREE.SphereGeometry(.2, 36, 26), TOON(0xffffff,faceTexture(eye,opt.male)),0,0,0,1.024);
  face.scale.set(1.015,.985,.975);
  const shine = TOON(new THREE.Color(hairC).lerp(new THREE.Color(0xffd4b5),.27));
  add(head,new THREE.SphereGeometry(.218,32,14,0,Math.PI*2,0,1.103),hair,0,.004,0,1.022);
  add(head,new THREE.SphereGeometry(.215,28,20),hair,0,.011,-.051,1.025);
  // 비대칭 앞머리, 옆머리와 머릿결 하이라이트
  const part = seed & 1 ? 1 : -1;
  for (const side of [-1,1]) {
    oval(head,mats.skin,side*.195,-.025,.006,.031,.044,.032);
    oval(head,hair,side*.178,.06,.071,.042,opt.male ? .079 : .105,.055,side*.22);
    const big = side === part;
    oval(head,hair,side*(big ? .057 : .12),big ? .128 : .119,big ? .136 : .106,big ? .126 : .077,.055,.051,side*-.49);
    oval(head,shine,side*(big ? .061 : .117),big ? .15 : .139,big ? .182 : .15,big ? .042 : .023,.009,.007,side*-.45);
  }
  if (!opt.hair) {
    oval(head,pearl,-part*.152,.107,.132,.05,.012,.012,part*.72);
    oval(head,satin,-part*.172,.086,.136,.016,.016,.012);
  }
  if (!opt.hair) { // 올림머리(발레 번) + 장식
  add(head, new THREE.SphereGeometry(0.095, 18, 14), hair, 0, 0.215, -0.085, 1.035);
  add(head, new THREE.TorusGeometry(0.07, 0.016, 6, 18), mats.leo, 0, 0.165, -0.065).rotation.x = Math.PI / 2 - 0.38;
  const gold = TOON(0xffd24a), white = TOON(0xffffff);
  if (deco === 0) { for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(0.055, 10, 8), mats.leo, s * 0.055, 0.2, -0.185, 1.12).scale.set(1, 0.75, 0.45); add(head, new THREE.SphereGeometry(0.024, 8, 8), white, 0, 0.2, -0.19); }
  else if (deco === 1) { for (const [x, h] of [[-0.07, 0.05], [0, 0.085], [0.07, 0.05]]) add(head, new THREE.ConeGeometry(0.022, h, 6), gold, x, 0.19 + h / 2, 0.06 - Math.abs(x) * 0.25); add(head, new THREE.SphereGeometry(0.014, 6, 6), TOON(0xff6fa5), 0, 0.285, 0.06); }
  else { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; add(head, new THREE.SphereGeometry(0.028, 8, 6), white, 0.13 + Math.cos(a) * 0.032, 0.16 + Math.sin(a) * 0.032, 0.085).scale.z = 0.5; } add(head, new THREE.SphereGeometry(0.02, 8, 6), gold, 0.13, 0.16, 0.095); }
  } else if (opt.hair === 'bob') { // 단발
    for (const sd of [-1, 1]) add(head, new THREE.SphereGeometry(0.11, 12, 10), hair, sd * 0.13, -0.09, -0.03, 1.06).scale.set(0.8, 1.5, 1);
    add(head, new THREE.SphereGeometry(0.19, 16, 12), hair, 0, -0.07, -0.08, 1.04).scale.set(1, 0.9, 0.8);
  } else if (opt.hair === 'long') { // 긴 생머리
    add(head, new THREE.SphereGeometry(0.2, 16, 12), hair, 0, -0.2, -0.1, 1.04).scale.set(1.02, 1.9, 0.62);
    for (const sd of [-1, 1]) add(head, new THREE.SphereGeometry(0.07, 10, 8), hair, sd * 0.17, -0.22, 0.03, 1.08).scale.set(0.7, 3.0, 0.8); // 어깨 앞으로 내려온 머리
  } else if (opt.hair === 'pony') { // 하나로 묶은 머리
    add(head, new THREE.SphereGeometry(0.06, 12, 10), hair, 0, 0.08, -0.22);
    const tail = add(head, new THREE.SphereGeometry(0.07, 12, 10), hair, 0.19, -0.2, -0.02, 1.08); tail.scale.set(0.8, 2.8, 0.8); tail.rotation.z = 0.15; // 옆으로 묶어 어깨에 걸친 머리
    add(head, new THREE.SphereGeometry(0.035, 8, 8), TOON(0xff7fa8), 0.17, -0.02, -0.03);
  } else if (opt.hair === 'perm') { // 파마머리: 동글동글한 컬
    const rows = opt.male ? [[0.18, 0.1, 8], [0.12, 0.19, 6], [0, 0.24, 1]] : [[0.21, -0.1, 9], [0.21, 0.03, 9], [0.17, 0.15, 8], [0.09, 0.22, 5]];
    for (const [r, y, n] of rows) for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + y * 9; if (y < 0.08 && Math.sin(a) > 0.4) continue; // 얼굴 앞은 비운다
      add(head, new THREE.SphereGeometry(0.078, 8, 6), hair, Math.cos(a) * r, y, Math.sin(a) * r - 0.02);
    }
  } else if (opt.hair === 'part') { // 옆 가르마로 넘긴 머리
    add(head, new THREE.SphereGeometry(0.12, 12, 10), hair, 0.07, 0.17, 0.08).scale.set(1.5, 0.45, 0.9);
  } // 'short': 짧은 머리는 기본 머리만
  // 팔꿈치와 무릎을 두 마디로 나눠 굽혀도 팔과 다리 길이를 유지한다.
  const limb = (parent, x, y, len, r, mat, foot) => {
    const p = new THREE.Group(), joint = new THREE.Group();
    p.position.set(x,y,0); parent.add(p); joint.position.y = -len/2; p.add(joint);
    const segment = (node,a,b) => add(node,new THREE.CylinderGeometry(a,b,len/2,12),mat,0,-len/4,0,[1.105,1,1.105]);
    const main = segment(p,r*1.1,r*.84), lower = segment(joint,r*.86,r*.63);
    const cap = oval(joint,mat,0,0,0,r*.885,r*.885,r*.885);
    const top = oval(p,mat,0,0,0,r*1.1,r*1.1,r*1.1);
    const tip = new THREE.Group(); tip.position.y = -len/2; joint.add(tip);
    Object.assign(p.userData,{main,lower,cap,top,joint,tip});
    if (foot) {
      p.userData.foot = oval(tip,mats.shoe,0,0,.044,.046,.034,.094);
      p.userData.strap = oval(tip,pearl,0,.022,.042,.043,.013,.015);
    } else oval(tip,mats.skin,0,-.022,0,r*.91,r*1.51,r*.76);
    return p;
  };
  const d = {
    g, hip, body, head, face, eye, shadow, scale, mats, boy: !!opt.boy, torso, shoulder, tutu, casual, pants,
    armL: limb(body, 0.125, 0.4, 0.43, 0.034, mats.skin), armR: limb(body, -0.125, 0.4, 0.43, 0.034, mats.skin),
    legL: limb(hip, 0.06, 0, 0.69, 0.054, mats.tights, true), legR: limb(hip, -0.06, 0, 0.69, 0.054, mats.tights, true),
    label: makeLabel(), cur: Object.assign({}, POSES.stand), pose: 'stand', faceY: 0, spin: 0,
    path: [], speed: 1.7, walkT: Math.random() * 6, onArrive: null, trouble: 0, kind: 'student', data: null, st: '', timer: 0, slot: 0,
  };
  d.label.position.y = 2.0; d.label.scale.set(0.9, 0.225, 1); d.label.visible = false; g.add(d.label);
  g.scale.setScalar(scale); if (!opt.director) { scene.add(g); dancers.push(d); }
  return d;
}
function setOutfit(d, ballet) {
  const m = d.mats;
  d.tutu.visible = ballet && !d.boy; d.casual.visible = !ballet; // 발레리노는 튀튀를 입지 않는다
  d.torso.material = d.shoulder.material = ballet ? (d.boy ? m.boyTop : m.leo) : m.shirt;
  for (const limb of [d.armL,d.armR,d.legL,d.legR]) {
    const {main,lower,cap,top,foot,strap} = limb.userData;
    const fabric = foot ? (ballet ? (d.boy ? m.boyTights : m.tights) : d.pants ? m.bottom : m.skin) : ballet ? m.skin : m.shirt;
    main.material = lower.material = cap.material = top.material = fabric;
    if (foot) { foot.material = ballet ? (d.boy ? m.boyShoe : m.shoe) : m.sneaker; strap.visible = ballet && !d.boy; }
  }
}
function mark() {} // 머리 위 표시는 쓰지 않는다 (버튼으로만 안내)
function removeDancer(d) { if (d.greeted && typeof flags === 'object' && flags) flags.greetGone = (flags.greetGone || 0) + 1; // 인사한 사람이 떠나도 미션 기록은 남긴다
  scene.remove(d.g); const i = dancers.indexOf(d); if (i >= 0) dancers.splice(i, 1); }
const cycle = (t, seconds) => .5 - .5 * Math.cos(2 * Math.PI * t / seconds);
const smooth = v => { const u = clamp(v,0,1); return u*u*(3-2*u); };
const mix = (a,b,v) => a+(b-a)*v;
const turnTo = (a,b,v) => a + Math.atan2(Math.sin(b-a),Math.cos(b-a))*v;
// 기준 자세와 실수의 차이는 유지하면서, 준비·뻗기·버티기·회복을 한 호흡으로 잇는다.
function danceTarget(d, t) {
  const pose = d.pose, base = d.custom || POSES[pose] || POSES.stand;
  const p = {...base};
  const breath = Math.sin(t*2.1+d.walkT)*.012;
  const rise = cycle(t,2.45);
  p.tilt += breath;
  switch (pose) {
    case 'b_plie': case 'b_fondu': {
      const depth = .38+.62*rise;
      p.kneeL *= depth; p.kneeR *= depth;
      p.dy = -.69 * (1-Math.cos(p.kneeR/2));
      p.alz += .18*(1-rise); break;
    }
    case 'b_tendu': case 'b_degage': {
      const extension = .2+.8*smooth(cycle(t,pose === 'b_tendu' ? 2.1 : 1.55)*1.6);
      p.llz *= extension; p.toeL *= extension; break;
    }
    case 'b_rond': {
      const a = -1.53 + 3.06*cycle(t,3.6);
      p.llx += Math.sin(a)*.46; p.llz += Math.cos(a)*.46; break;
    }
    case 'b_battement': {
      const lift = smooth(cycle(t,1.85)*1.38);
      p.llx *= .15+.85*lift; p.toeL *= .5+.5*lift; p.tilt -= .035*lift; break;
    }
    case 'b_frappe': p.kneeL += 1.1*cycle(t,1.15); break;
    case 'b_releve': case 'releve': {
      const lift = .38+.62*rise;
      p.dy *= lift; p.toeL *= lift; p.toeR *= lift;
      p.alz -= (1-rise)*.26;
      if (pose === 'releve') p.arz -= (1-rise)*.26;
      break;
    }
    case 'arabesque': p.lrx -= .16*(1-rise); p.tilt -= .05*(1-rise); p.alx += .09*(1-rise); break;
    case 'point': p.toeL -= .92*rise; p.toeR -= .92*rise; break;
    case 'reach': case 'hamstring': p.tilt -= .125*(1-rise); p.alx -= .06*(1-rise); p.arx -= .06*(1-rise); break;
    case 'straddle': case 'side': p.lean += .045*Math.sin(t*2); break;
    case 'wall_split': p.llz -= .12*(1-rise); p.lrz -= .12*(1-rise); break;
    case 'saute': case 'jete': {
      const leap = pose === 'jete', u = (t/(leap?1.72:1.34))%1;
      const air = clamp((u-.24)/.5,0,1), height = 4*air*(1-air);
      const bend = u<.24 ? Math.sin(Math.PI*u/.24) : u>.74 ? Math.sin(Math.PI*(u-.74)/.26) : 0;
      p.kneeL = p.kneeR = .92*bend;
      p.dy = height*(leap ? .36 : .235) - .69*(1-Math.cos(.46*bend));
      p.toeL = p.toeR = 1.12*height;
      if (leap) { p.llx *= height; p.lrx *= height; p.turn = .67; p.alx *= height; }
      else { p.alz += .45*height; p.arz += .45*height; }
      break;
    }
    case 'crown':p.alz-=.97*(1-rise);p.arz-=.97*(1-rise);break;
    case 'balance':case 'b_passe':p.kneeL*=.76+.24*rise;p.llz*=.81+.19*rise;break;
    case 'butterfly':p.tilt+=.23*rise;break;
  }
  if(d.prank>0){
    const {kind,side}=d.mischief, wave=Math.sin(t*8+d.walkT);
    if(kind==='talk'){
      p.lean+=.115*side;p.tilt*=.45;
      if(p.lie<.3){p.arx=-.84;p.arz=.57+.17*wave;}
    }else if(kind==='feet'){
      p.toeL=.54+.56*wave;p.toeR=.54-.56*wave;
      p.llz+=.08*wave;p.lrz-=.08*wave;
    }else if(kind==='drum'){
      p.alx=-1.26+.25*wave;p.arx=-1.26-.25*wave;
      p.alz=.29;p.arz=.29;
    }else if(kind==='bird'){
      p.alz=p.arz=1.44+.46*wave;p.lean=.17*wave;p.alx=p.arx=0;
    }else if(kind==='mirror'){
      p.arz=2.23+.45*wave;p.alz=.32;p.lean=.19;
    }
  }
  return p;
}
function updateDancer(d, dt, t) {
  let walking = !!d.striding;
  if (d.path.length) {
    const p = d.path[0], dx = p[0] - d.g.position.x, dz = p[1] - d.g.position.z, dist = Math.hypot(dx, dz);
    const step = d.speed * dt;
    if (dist <= step) { d.g.position.x = p[0]; d.g.position.z = p[1]; d.path.shift(); if (!d.path.length && d.onArrive) { const f = d.onArrive; d.onArrive = null; f(d); } }
    else { d.g.position.x += dx / dist * step; d.g.position.z += dz / dist * step; d.g.rotation.y = turnTo(d.g.rotation.y, Math.atan2(dx,dz),1-Math.exp(-15*dt)); }
    walking = true;
  }
  const c = d.cur, target = walking ? POSES.stand : danceTarget(d,t);
  const k = 1 - Math.exp(-dt * (d.fixing ? 5 : d.pose === 'saute' || d.pose === 'jete' ? 19 : 8));
  for (const key in c) c[key] += (target[key] - c[key]) * k;
  d.stride = mix(d.stride || 0,walking ? 1 : 0,1-Math.exp(-14*dt));
  if (walking) d.walkT += dt * clamp(d.speed * 3.05 / d.scale,3.7,7.2);
  const stride = d.stride, step = Math.sin(d.walkT)*stride, sw = step*.39;
  const bob = .041*stride*step*step;
  d.hip.rotation.x = -c.lie * Math.PI / 2;
  d.hip.position.y = .72+c.dy-bob;
  d.body.rotation.x = c.tilt + .035*stride;
  d.body.rotation.z = c.lean + .025*step;
  const talking=d.prank>0&&d.mischief.kind==='talk';
  d.glance=mix(d.glance||0,talking?d.mischief.side:0,1-Math.exp(-dt*7));
  d.body.rotation.y = step*.085+d.glance*.42;
  d.tutu.rotation.x = .035*step - .07*Math.max(0,c.dy);
  d.tutu.rotation.z = -.04*step + c.lean*.22;
  d.armL.rotation.set(c.alx - sw*.7,0,c.alz); d.armR.rotation.set(c.arx + sw*.7,0,-c.arz);
  const round = .1+.48*smooth((c.alz-1.62)/1.1);
  d.armL.userData.joint.rotation.z = round;
  d.armR.userData.joint.rotation.z = -.1-.48*smooth((c.arz-1.62)/1.1);
  d.armL.userData.joint.rotation.x = d.armR.userData.joint.rotation.x = -.22*stride;
  const kl = c.kneeL + .48*stride*Math.max(0,-Math.cos(d.walkT));
  const kr = c.kneeR + .48*stride*Math.max(0, Math.cos(d.walkT));
  d.legL.rotation.set(c.llx + sw - kl/2,0,c.llz);
  d.legR.rotation.set(c.lrx - sw - kr/2,0,-c.lrz);
  d.legL.userData.joint.rotation.x = kl; d.legR.userData.joint.rotation.x = kr;
  d.legL.userData.tip.rotation.x = c.toeL - sw*.55;
  d.legR.userData.tip.rotation.x = c.toeR + sw*.55;
  d.shadow.scale.x = 1 + .42*c.lie - .52*Math.max(0,c.dy);
  d.shadow.position.y = d.st === 'class' && d.partAt === 0 ? .033 : .009;
  if (!(d.greetT > 0)) {
    d.head.rotation.x = -c.tilt*.44 + .012*Math.sin(t*2.1+d.walkT);
    d.head.rotation.y = -.19*c.turn+d.glance*.62;
    if(talking)d.head.rotation.x+=.079*Math.sin(t*9);
  }
  if (d.sayT > 0) { d.sayT -= dt; d.label.position.y = d.hip.position.y + 1.22; if (d.sayT <= 0) d.label.visible = false; }
  if(d.worry){
    const crying=d.worry.cry;
    d.head.rotation.x=.11+.05*Math.sin(t*5);
    d.body.rotation.z+=.045*Math.sin(t*4);
    d.armL.rotation.set(crying?-1.33:-1.97,0,.15);
    d.armL.userData.joint.rotation.set(crying?-1.82+.12*Math.cos(t*8):-.36,0,-.26);
    if(crying)d.body.rotation.x+=.04*Math.sin(t*11);
  }
  if (d.striding) {
    d.g.rotation.y = turnTo(d.g.rotation.y,d.faceY,1-Math.exp(-14*dt));
  } else if (!walking) {
    if (d.pose === 'pirouette') {
      const u = (t%1.68)/1.68;
      d.spin = 2*Math.PI*smooth((u-.08)/.8);
      d.head.rotation.y = clamp(d.spin < Math.PI ? -d.spin : 2*Math.PI-d.spin,-.72,.72);
    } else d.spin = 0;
    d.g.rotation.y = turnTo(d.g.rotation.y,d.faceY+d.spin+c.turn,1-Math.exp(-dt*(d.spin ? 25 : 10)));
  }
  if (d.greetT > 0) { // 인사: 원장(카메라) 쪽을 보고 고개를 숙인다
    d.greetT -= dt;
    const k = Math.sin(clamp((1.8 - d.greetT) / 1.8, 0, 1) * Math.PI); // 0 → 1 → 0
    const ang = Math.atan2(player.x - d.g.position.x, player.z - d.g.position.z);
    if (!walking && d.pose === 'stand') { d.g.rotation.y = ang; d.head.rotation.y = 0; }           // 서 있으면 몸을 돌려서
    else { let rel = ang - d.g.rotation.y; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); d.head.rotation.y = clamp(rel, -0.5, 0.5) * Math.min(1, k * 4); } // 앉아 있거나 동작 중이면 고개만 살짝 돌린다
    d.head.rotation.x = k * 0.4; d.body.rotation.x += k * 0.38; // 허리를 숙여 공손하게 인사
    if (d.greetT <= 0) d.head.rotation.set(0, 0, 0);
  }
}

// ───────── 플레이어 (버튼 조작) ─────────
const player = { x: 6, z: 2.6, yaw: Math.PI, pitch: -0.08, dest: null, stuck: 0, queue: [] };
const keys = {};
let uiOpen = true;
addEventListener('keydown', e => {
  if(e.isComposing || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  keys[e.code] = true;
  if (uiOpen && /^Digit[1-9]$/.test(e.code)) { const b = document.querySelectorAll('#panel .btns button')[+e.code.slice(5) - 1]; if (b && !b.disabled) b.click(); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const mouse = { x: -1, y: -1 };
canvas.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
// 사람을 클릭하면 존댓말로 인사한다
const HELLO = {
  tot: ['안녕하세요, 원장님!', '원장님 안녕하세요~!', '안녕하세요! 반가워요!'],
  kid: ['안녕하세요, 원장님!', '원장님, 안녕하세요!', '안녕하세요! 오늘도 열심히 할게요!'],
  teen: ['안녕하세요, 원장님.', '원장님, 안녕하세요!', '안녕하세요. 오늘도 잘 부탁드려요.'],
  adult: ['안녕하세요, 원장님.', '안녕하세요! 오늘도 잘 부탁드립니다.', '원장님, 안녕하세요.'],
  guardian: ['안녕하세요, 원장님.', '안녕하세요. 잘 부탁드립니다.', '원장님, 늘 감사합니다.'],
  teacher: ['안녕하세요, 원장님!', '원장님, 안녕하세요.'],
};
function say() {} // 머리 위 말풍선은 쓰지 않는다 (말은 화면 글자로 보여 준다)
// 두 번째부터는 인사 대신 수다를 떤다
const CHAT = {
  tot: ['선생님, 저 오늘 토끼 점프 제일 높이 뛸 거예요!', '어제 꿈에서 공주님 발레 했어요!', '선생님, 제 튀튀 예쁘죠?', '저 이제 까치발 오래 서요!', '끝나고 엄마가 아이스크림 사 준댔어요!'],
  kid: ['선생님, 저 집에서 스트레칭 매일 했어요!', '오늘 급식에 떡볶이 나왔어요!', '피루엣 두 바퀴 돌고 싶어요!', '발표회 때 주인공 하고 싶어요.', '토슈즈는 언제 신어요, 선생님?', '어제 발레 영상 열 번 봤어요!'],
  teen: ['콩쿠르 작품, 조금만 더 봐 주실 수 있을까요?', '요즘 턴이 잘 안 돼서 고민이에요.', '예고 입시 준비를 시작하려고요.', '어제 발레단 공연 보고 왔는데 정말 멋졌어요.', '발등 힘을 기르려고 밴드 운동을 하고 있어요.'],
  adult: ['퇴근하고 오는 발레가 요즘 제일 큰 낙이에요.', '어깨가 많이 펴졌다는 말을 들었어요!', '다리 찢기는 언제쯤 될까요, 하하.', '어릴 때 꿈이 발레리나였거든요.', '회사 동료한테도 여기 추천했어요.'],
  guardian: ['우리 아이가 집에서도 발레 얘기만 해요.', '요즘 아이 자세가 정말 좋아졌어요.', '선생님들이 꼼꼼히 봐 주셔서 감사해요.', '발표회가 벌써 기대돼요.', '학원이 예뻐서 기다리는 시간도 좋아요.'],
  teacher: ['오늘 아이들 컨디션이 좋아 보여요.', '제가 뒷줄을 더 꼼꼼히 볼게요.', '원장님, 오늘도 잘 부탁드립니다!'],
};
const speakerOf = d => d.kind === 'guardian' ? (d.child ? d.child.name + ' ' + parentOf(d.child) : '보호자') : d.kind === 'teacher' ? '보조 강사' : d.data ? d.data.name : '';
// 머리, 몸통, 팔과 다리의 실제 위치로 판정한다. 옷이나 머리에 닿은 경우를 우선한다.
function pickDancer(cx, cy) {
  ndc.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2);
  camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
  const wall = ray.intersectObjects(pickMeshes.filter(m => m.visible), false)[0];
  const limit = wall ? wall.distance + .08 : 30;
  let exact = null, near = null, exactT = limit, nearest = Infinity;
  const point = new THREE.Vector3(), meshes = [];
  function segment(d, start, end, radius) {
    start.getWorldPosition(tmpV); end.getWorldPosition(tmpW);
    const dist = Math.sqrt(ray.ray.distanceSqToSegment(tmpV, tmpW, point));
    const depth = point.distanceTo(ray.ray.origin);
    if (depth > limit || depth < .1) return;
    const padding = clamp(depth * 14 / innerHeight, .045, .155);
    const score = (dist - radius * d.scale) / padding;
    if (score < 1 && score < nearest) { near = d; nearest = score; }
  }
  for (const d of dancers) {
    if (!d.g.visible) continue;
    meshes.length = 0;
    d.g.traverseVisible(o => { if (o.isMesh && o !== d.shadow && o.material !== INK) meshes.push(o); });
    const hit = ray.intersectObjects(meshes, false)[0];
    if (hit && hit.distance < exactT) { exactT = hit.distance; exact = d; }
    if (exact) continue;
    segment(d, d.hip, d.head, .14);
    segment(d, d.head, d.head, .235);
    for (const part of [d.legL, d.legR, d.armL, d.armR]) {
      const {joint,tip} = part.userData;
      segment(d, part, joint, .05); segment(d, joint, tip, .055);
    }
  }
  return exact || near;
}
let drag=null,dragged=false;
function classView(on){
  drag=null;dragged=false;
  $('help').textContent=on?'화면을 끌어 둘러보기 · 다른 자세를 찾아 학생을 터치하세요':'왼쪽 버튼으로 자동 이동  ·  ▲ 앞으로  ▼ 뒤로  ◀▶ 돌기';
  $('volumeBox').hidden=!on;
  $('lessonControls').hidden=!on;
  if(!on)$('hintRings').replaceChildren();
}
addEventListener('keydown',e=>{
  if(care.visiting){
    if(!uiOpen&&!e.repeat&&['KeyE','Space','Enter'].includes(e.code)){
      e.preventDefault();evening.outing().interact();
    }
    return;
  }
  if (!uiOpen && phase==='home' && !e.repeat && (e.code==='KeyE'||e.code==='Space')){
    e.preventDefault();evening.bed();
  }
});
canvas.addEventListener('pointerdown', e => {
  if (e.isPrimary) dragged = false;
  if(care.visiting){
    if(!uiOpen&&e.isPrimary){drag={id:e.pointerId,x:e.clientX,y:e.clientY,trip:true};canvas.setPointerCapture(e.pointerId);}
    return;
  }
  if (!uiOpen && ['home','morning','commute','street'].includes(phase) && e.isPrimary) {
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,home:true};
    canvas.setPointerCapture(e.pointerId);return;
  }
  if (uiOpen || phase !== 'class') return;
  if(!e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);
  drag = { id:e.pointerId, x:e.clientX, y:e.clientY, yaw:player.yaw, pitch:player.pitch };
});
canvas.addEventListener('pointermove', e => {
  if ((drag?.home||drag?.trip) && drag.id===e.pointerId) {
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!dragged && Math.hypot(dx,dy)<7) return;
    dragged=true;
    if(drag.trip)evening.outing().lookAround(dx,dy);else evening.lookAround(dx,dy);
    drag.x=e.clientX;drag.y=e.clientY;return;
  }
  if(uiOpen||phase!=='class')return;
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
  if (!dragged && Math.hypot(dx,dy) < 7) return;
  dragged = true; player.dest = null; player.queue = [];
  const speed = 1.65 / innerHeight;
  player.yaw = drag.yaw + dx * speed; player.pitch = clamp(drag.pitch + dy * speed, -1.28, .65);
});
function releaseFinger(e) {
  if (drag && drag.id === e.pointerId) drag = null;
}
for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,releaseFinger);
canvas.addEventListener('click', e => {
  if (dragged) { dragged = false; return; }
  if (uiOpen || phase === 'title') return;
  if(care.visiting)return evening.outing().tap(e.clientX,e.clientY);
  if (evening?.active) return evening.tap(e.clientX,e.clientY);
  const hint=[...$('hintRings').children].find(r=>{
    const b=r.getBoundingClientRect();
    return Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)<24;
  });
  const d = hint?.student?.trouble>0 ? hint.student : pickDancer(e.clientX,e.clientY);
  if (phase === 'class' && d && d.kind === 'student' && d.data.cls === cur.idx && d.st === 'class') {
    if (cur.roll || cur.step < 0 || cur.ending || cur.rev !== undefined || d.out || d.path.length) return;
    if(d.worry)return comfort(d);
    if (d.fall > 0 || d.prank > 0) {
      const task = interactList().find(item => item.d === d);
      if (task) goItem(task);
    } else if (d.trouble > 0 && d.mistake && !d.fixShow) {
      if (teacherNpc && teacherNpc.job === d) helperHome();
      fixStudent(d, false);
    } else showFeedback(d, '지금 자세가 좋아요', false);
    return;
  }
  if (petCat(e.clientX, e.clientY)) return;
  { const it = pickAt(e.clientX, e.clientY); if (it && it.icon === '🚪') return goItem(it); }
  if (!d) return;
  const who = d.kind === 'guardian' ? 'guardian' : d.kind === 'teacher' ? 'teacher' : (d.data && d.data.age) || 'kid';
  const child = who === 'tot' || who === 'kid' || who === 'teen', first = !d.greeted; d.greeted = true;
  if (first) toast(child ? '원장님: "안녕~ 👋"' : '원장님: "안녕하세요 🙂"'); // 아이에게는 "안녕", 어른에게는 "안녕하세요"
  d.greetT = 1.8; tone(660, 0.18, 0.05, 'sine');
  const line = first ? pick(HELLO[who]) : pick(CHAT[who]);
  setTimeout(() => toast(`${speakerOf(d)}: "${line}"`), first ? 900 : 0); // 원장이 먼저 말하고, 조금 뒤에 대답한다
});
// ───────── 현관문: 낮에는 열려 있고, 하루를 마칠 때 잠근다 ─────────
let doorOpen = true, doorAng = 1;
const frontDoor = [-1, 1].map(sd => {
  const g = new THREE.Group(); g.position.set(6 + sd * 0.8, 0, 10); scene.add(g);
  const put = (w, h, dd, x, y, c, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat || M(c)); m.position.set(-sd * x, y, 0); g.add(m); };
  put(0.8, 0.1, 0.07, 0.4, 2.25, 0xffffff); put(0.8, 0.5, 0.07, 0.4, 0.25, 0xffffff); put(0.08, 2.3, 0.07, 0.04, 1.15, 0xffffff); put(0.08, 2.3, 0.07, 0.76, 1.15, 0xffffff); put(0.8, 0.06, 0.07, 0.4, 1.25, 0xffffff); // 흰 문틀
  put(0.66, 1.7, 0.02, 0.4, 1.35, 0, new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 }));                                                  // 유리
  put(0.05, 0.4, 0.12, 0.68, 1.1, 0xe3b55a);                                                                                                                            // 금색 손잡이
  return { g, sd };
});
function updateFrontDoor(dt) { doorAng += ((doorOpen ? 1 : 0) - doorAng) * Math.min(1, dt * 4); frontDoor.forEach(d => { d.g.rotation.y = d.sd * 1.5 * doorAng; }); } // 바깥쪽으로 활짝 열린다
// 모카는 현관 밖에서만 논다. 두 장면은 같은 고양이 모형을 사용한다.
const cat={g:new THREE.Group(),paws:[],hips:[],petTime:0,rest:7,direction:-1,gait:0,pace:0};
{ const cm = c => new THREE.MeshLambertMaterial({ color: c }), bm = c => new THREE.MeshBasicMaterial({ color: c });
  const put = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const OR = cm(0xf6a857), WH = cm(0xffffff), PK = cm(0xff9db5), DK = cm(0xd9853a);
  put(cat.g, new THREE.SphereGeometry(0.13, 14, 12), OR, 0, 0.19, -0.02, 0.95, 0.85, 1.35);                 // 통통한 몸
  put(cat.g, new THREE.SphereGeometry(0.1, 12, 10), WH, 0, 0.15, 0.06, 0.8, 0.6, 1.0);                      // 흰 배
  for (const z of [-0.12, -0.04, 0.04]) put(cat.g, new THREE.BoxGeometry(0.16, 0.012, 0.03), DK, 0, 0.3, z); // 등 줄무늬
  for(const sx of [-1,1]){
    const rear=new THREE.Group();rear.position.set(.078*sx,.163,-.087);cat.g.add(rear);cat.hips.push(rear);
    put(rear,new THREE.SphereGeometry(.104,14,10),OR,0,-.059,0,1,.94,1.28);
    put(rear,new THREE.SphereGeometry(.042,10,8),WH,0,-.132,.075,1,.79,1.35);
    const paw=new THREE.Group();cat.g.add(paw);paw.position.set(.073*sx,.208,.092);cat.paws.push(paw);
    put(paw,new THREE.CylinderGeometry(.037,.031,.176,10),OR,0,-.086,.008);
    put(paw,new THREE.SphereGeometry(.04,10,8),WH,0,-.17,.031,1,.82,1.4);
  }
  const head = cat.head = new THREE.Group(); head.position.set(0, 0.36, 0.14); cat.g.add(head);
  put(head, new THREE.SphereGeometry(0.135, 16, 14), OR, 0, 0, 0, 1.08, 0.95, 0.95);                        // 큰 머리
  put(head, new THREE.SphereGeometry(0.06, 10, 8), WH, 0, -0.045, 0.1, 1.25, 0.8, 0.7);                     // 흰 주둥이
  for (const sx of [-1, 1]) {
    put(head, new THREE.ConeGeometry(0.05, 0.09, 4), OR, sx * 0.08, 0.125, 0); put(head, new THREE.ConeGeometry(0.028, 0.055, 4), PK, sx * 0.08, 0.118, 0.014); // 귀 (안쪽 분홍)
    put(head, new THREE.SphereGeometry(0.03, 10, 8), bm(0x2a1c24), sx * 0.052, 0.012, 0.112, 1, 1.15, 0.6);                                                    // 큰 눈
    put(head, new THREE.SphereGeometry(0.011, 6, 6), bm(0xffffff), sx * 0.052 - 0.01, 0.026, 0.132);                                                           // 눈 반짝이
    put(head, new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff9db5, transparent: true, opacity: 0.6 }), sx * 0.09, -0.035, 0.098, 1, 0.6, 0.4); // 볼터치
    for (const dy of [-0.012, 0.012]) { const w = put(head, new THREE.BoxGeometry(0.09, 0.004, 0.004), bm(0xffffff), sx * 0.115, -0.04 + dy, 0.09); w.rotation.z = sx * dy * 12; } // 수염
  }
  put(head, new THREE.SphereGeometry(0.013, 6, 6), PK, 0, -0.03, 0.142);                                    // 분홍 코
  cat.tail = new THREE.Group(); cat.tail.position.set(0, 0.24, -0.17); cat.g.add(cat.tail);
  put(cat.tail, new THREE.CylinderGeometry(0.02, 0.026, 0.24, 8), OR, 0, 0.12, 0); put(cat.tail, new THREE.SphereGeometry(0.03, 8, 6), WH, 0, 0.25, 0); // 꼬리와 흰 꼬리 끝
  cat.g.scale.setScalar(1.15); cat.g.position.set(4.6, 0, 12.2); scene.add(cat.g); }
cat.g.position.set(4.53,0,11.94);
cat.g.rotation.y=2.35;
const alleyModel=cat.g.clone();
alleyModel.rotation.set(0,.46,0);
function petMoka(){
  cat.petTime=2.15;
  if(phase==='prep'&&!flags.cat){
    flags.cat=1; all(x=>x.sat=clamp(x.sat+1,0,100));
    toast('🐾 모카가 손에 볼을 비벼요. 전원 만족도 +1');
  }
}
function updateCat(dt,t) {
  cat.petTime=Math.max(0,cat.petTime-dt);
  const root=evening?.active?alleyModel:cat.g;
  const twin=part=>root.children[cat.g.children.indexOf(part)];
  let stride=0;
  if(root===cat.g){
    cat.rest=Math.max(0,cat.rest-dt);
    const walking=!cat.petTime&&!cat.rest;
    cat.pace=mix(cat.pace,walking?1:0,1-Math.exp(-dt*5));
    stride=cat.pace;
    root.rotation.y=turnTo(root.rotation.y,walking?cat.direction*Math.PI/2:2.35,1-Math.exp(-dt*4));
    const step=.34*dt*stride*Math.max(0,cat.direction*Math.sin(root.rotation.y));
    root.position.x+=step*cat.direction;
    cat.gait+=step*17;
    if(walking&&(root.position.x<=3.32||root.position.x>=4.76)){
      cat.direction*=-1;cat.rest=rand(7,15);
    }
  }
  const play=smooth((Math.sin(t*1.34)-.42)/.58);
  twin(cat.head).rotation.set(.23*play,.27*Math.sin(.68*t),cat.petTime ? .26*Math.sin(t*4):.09*Math.sin(.94*t));
  twin(cat.tail).rotation.set(-1.58+.13*Math.cos(1.4*t),0,.72+.43*Math.sin(t*1.56));
  for(let i=0;i<2;i++){
    const phase=cat.gait+i*Math.PI;
    twin(cat.paws[i]).rotation.x=.46*Math.sin(phase)*stride-(i?play*1.04*(1-stride):0);
    twin(cat.hips[i]).rotation.x=.39*Math.sin(phase+Math.PI*.72)*stride;
  }
}
const alleyCat={model:alleyModel,animate:updateCat,pet:petMoka};
function petCat(cx, cy) { // 고양이를 클릭했으면 쓰다듬는다
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
  tmpV.set(cat.g.position.x, 0.3, cat.g.position.z);
  const tt = tmpW.copy(tmpV).sub(ray.ray.origin).dot(ray.ray.direction);
  if (tt < 0.2 || tt > 16 || ray.ray.distanceToPoint(tmpV) > 0.36) return false;
  if (player.z<9.55 || player.z<10 && Math.abs(player.x-6)>.9)return false;
  petMoka();
  return true;
}
const canCover = () => !!S.up.teacher && !S.cover && (phase==='morning' ||
  phase==='class' || (phase==='prep' && nextClass()>=0));
const gestures=createGestures(renderer);
const care=createCare({gestures,
  state:()=>S,phase:()=>phase,paused:()=>uiOpen||!!evening?.busy,show:showPanel,close:closePanel,
  save:()=>save(),canCover,cover:offerCover,sound:()=>chime(),
  visit(options){ensureEvening();drag=null;dragged=false;evening.outing().begin(options);}
});
function homeStatus(message=''){
  const items=[homeActions.done('wash')?'✓ 세수':'세수',homeActions.done('eat')?'✓ 식사':'식사'];
  const hint=phase==='home'?'침대를 눌러 잠들기':S.cover?'강사 수업 중 · 침대에서 쉬기':'현관문을 눌러 출근';
  setObjective(message || care.now()+'  ·  '+items.join(' · ')+'  |  '+hint);
}
const routineKey=k=>k+(care.data().slot||'');
const homeActions={
  view:cam=>gestures.view(cam),
  paused:()=>uiOpen,
  done:k=>!!S.routine?.[routineKey(k)],
  start:k=>homeStatus(k==='toilet'?'화장실 이용 중…':k==='wash'?'세수하는 중…':care.now()+' 식사 중…'),
  blooms:()=>S.garden?.flowers||0,
  garden(){
    const pot=S.garden ||= {flowers:0};
    if(pot.watered===S.day)return homeStatus('오늘은 이미 물을 줬어요. 잎이 싱싱해요!');
    pot.watered=S.day;pot.flowers=Math.min(6,pot.flowers+1);save();
    homeStatus('화분에 물을 줬어요. 꽃이 '+pot.flowers+'송이 피었어요.');
  },
  lounge(){
    const report=S.cover?.report || '오늘의 수업을 떠올리며 잠깐 쉬어 가요.';
    const notes=['처음 발레화를 신은 날, 나는 신발 끈만 한참 바라봤다. 오늘은 아이들이 내 손을 잡고 첫발을 뗀다.',
      '창가에 비친 내 모습이 음악보다 반 박자 늦었다. 웃음이 났다. 내일도 한 번 더 춰 봐야지.',
      '연습실 문을 닫는데 복도 끝에서 작은 발소리가 들렸다. “선생님, 내일 또 올게요!”'];
    showPanel('<h2>거실에서 한숨 돌리기</h2><p>'+report+'</p>',[
      {label:'따뜻한 차 마시기',small:'소파에 앉아 잠시 쉬어요',fn:()=>{closePanel();evening.tea();}},
      {label:'책 한 쪽 읽기',fn:()=>showPanel('<h2>연습실 창가에서</h2><p>'+notes[S.day%notes.length]+'</p>',[{label:'책 덮기',fn:closePanel}])},
      {label:'탁자 위 화분에 물 주기',disabled:S.garden?.watered===S.day,fn:()=>{closePanel();homeActions.garden();}},
      {label:'다시 일어나기',sub:true,fn:closePanel}
    ]);
  },
  complete(k){ (S.routine ||= {})[routineKey(k)]=true;save();homeStatus(k==='tea'?'따뜻한 차를 마시고 잠깐 쉬었어요.':''); },
  computer:day=>openDesktop(day&&!S.cover),
  requestRest:()=>canCover()?offerCover():homeStatus('강사를 고용하면 수업을 맡기고 낮잠을 잘 수 있어요.'),
  care:()=>care.open(),slot:()=>care.data().slot,covered:()=>!!S.cover,
  before: (slot,fn)=>care.confirmAdvance(slot,fn),
  rested(){
    care.rest();
    const night=care.data().slot===2;
    phase=night?'home':'morning';
    S.cover.report=night?'“수업을 모두 마치고 문까지 잠갔어요. 푹 쉬세요!”':'“오늘 순서표 잘 받았어요. 출석부터 제가 챙길게요.”';
    save();return !night;
  }
};
// 집에서 다시 열더라도 같은 수업의 출석이나 수강료를 중복으로 계산하지 않는다.
function rememberHome(){
  S.atHome={stats,today,flags};delete S.morning;save();
}
function offerCover(){
  if(!canCover())return;
  showPanel('<h2>강사에게 맡기기</h2><p>“원장님, 제가 오늘 남은 수업을 순서표대로 진행하고 문까지 잠글게요.”</p><p>출석과 수강료는 그대로 정산하고 강사 일급은 한 번만 나가요. 오늘 남은 방문 상담은 다음으로 미뤄져요.</p>',[
    {label:'수업을 맡기고 집에서 쉬기',fn:delegateDay},
    {label:'직접 수업하기',sub:true,fn:closePanel}
  ]);
}
function delegateDay(){
  if(!canCover())return;
  const atHome=phase==='morning';
  if(atHome){
    cur=null;today={};stats={classes:0,helper:0,fixed:0,missed:0};flags={};done=new Set();rollAbsent();
  }else{
    S.consultQueue=(S.consultQueue||0)+visitors.length;
    player.dest=null;player.queue=[];
    stopMusic();classView(false);$('classbar').style.display='none';helperHome();hideBlocks();portable.visible=false;
  }
  let count=0, groups=0;
  for(let j=0;j<CLASSES.length;j++){
    if(done.has(j))continue;
    const group=presentIn(j);if(!group.length)continue;
    if(cur?.idx!==j)stats.classes++;
    const plan=lessonFor(j,S.day);
    const moves=PARTS.reduce((n,p)=>n+plan[p.key].length,0);
    const corrections=Math.min(group.length,Math.ceil(moves/4));
    group.forEach(s=>rec(s.name).attended=true);
    for(let k=0;k<corrections;k++){
      const r=rec(group[(k+S.day)%group.length].name);
      r.fixed++;stats.helper++;
    }
    groups++;count+=group.length;done.add(j);
  }
  cur=null;clearDay();doorOpen=false;
  S.cover={groups,count,report:'“오늘 '+groups+'개 반, '+count+'명 수업은 제가 맡을게요.”'};
  rememberHome();closePanel();
  if(atHome){evening.stay();homeStatus();}
  else walkHome();
}
// 하루 마무리: 현관문을 잠그고 불을 끈다
function closeToday() { // 휴무일에도 집에서 잠들면 정산한다.
  const c = weekClosed();
  showPanel(`<h2>🛌 오늘은 문 닫기</h2><p>오늘(${DOW[dow()]}요일) 수업을 쉬고 집으로 돌아갑니다.</p><ul><li>오늘 수업 요일인 학생 ${S.students.filter(attendsToday).length}명은 쉬어요 (수강료 수입 없음)</li><li>임대료와 급여는 그대로 나가요</li><li>푹 쉬어서 전원 만족도 +1</li></ul><p>이번 주에 쉰 날: <b>${c} / 2일</b></p>`, [
    { label: '네, 오늘은 쉴래요', fn: () => { care.confirmAdvance(2,()=>{closePanel(); S.wkClosed=c+1; flags.closed=true; lockUp();}); } },
    { label: '아니요, 문을 열게요', sub: true, fn: closePanel }]);
}
let evening = null;
function lockUp() {
  if (phase !== 'prep' || !doorOpen) return;
  doorOpen = false;
  for (const k in keys) keys[k] = false;
  player.dest = null; player.queue = []; phase = 'leaving';
  tone(180,.18,.08,'sine'); setTimeout(() => tone(140,.2,.08,'sine'),170);
  clearDay(); $('todo').replaceChildren(); todoSig = '';
  ensureEvening();
  if (S.day % 5 === 0 && S.students.length && !flags.contestDone) {
    flags.contestDone = true;
    startStage('contest',hits => { flags.contestBonus = hits * 1.5; walkHome(); });
  } else walkHome();
}
function ensureEvening() {
  if (!evening) {
    const director = makeDancer(0x99557c,1.08,256,null,{director:true,hairColor:0x593642});
    setOutfit(director,false);
    director.mats.shirt.color.set(0xa0bfca);
    director.mats.bottom.color.set(0x8f4b74);
    director.casual.children.slice(1).forEach(m => m.visible=false);
    evening = createEvening({
      renderer, director, animate:updateDancer, keys, alleyCat, home:homeActions, gestures,
      makeDoctor:(seed=314,hairColor=0x433744,scale=1.15)=>{
        const d=makeDancer(0xffffff,scale,seed,null,{director:true,hairColor});
        setOutfit(d,false);return d;
      },
      floorMap:woodTex, tileMap:mintTex,
      onRoom(day) {
        phase = day ? 'morning' : 'home';
        homeStatus();
      },
      onSleep() { phase = 'sleep'; document.body.classList.add('sleeping'); },
      onFinish() { endDay(); },
      onCommute(){phase='commute';setObjective('출근길 · 발레학원으로');},
      onAcademy(){delete S.morning;startDay();}
    });
  }
}
function wakeUp(){
  care.begin();
  ensureEvening();closePanel();phase='wake';
  document.body.classList.add('evening');evening.wake();
}
function walkHome() {
  if(!S.cover)care.advance(2);
  rememberHome();
  stopMusic(); closePanel(); phase = 'street';
  $('toasts').replaceChildren(); $('feedback').className = '';
  document.body.classList.add('evening');
  setObjective(S.cover?'강사에게 맡기고 집에 가는 길':'퇴근길  ·  불이 켜진 우리 집으로');
  $('help').textContent = '방향키 또는 WASD로 이동  ·  바닥을 눌러 걷기';
  evening.begin(!!S.cover && care.data().slot<2);
}
function collide() {
  const R = 0.35, cols = (S.up.piano ? colliders.concat(pianoCol) : colliders).concat(extraCols);
  for (let pass = 0; pass < 2; pass++) for (const c of cols) {
    const cx = clamp(player.x, c.minX, c.maxX), cz = clamp(player.z, c.minZ, c.maxZ);
    const dx = player.x - cx, dz = player.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < R * R) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2); player.x = cx + dx / d * R; player.z = cz + dz / d * R; }
      else {
        const o = [player.x - c.minX, c.maxX - player.x, player.z - c.minZ, c.maxZ - player.z], m = Math.min(...o);
        if (m === o[0]) player.x = c.minX - R; else if (m === o[1]) player.x = c.maxX + R; else if (m === o[2]) player.z = c.minZ - R; else player.z = c.maxZ + R;
      }
    }
  }
  player.x = clamp(player.x, -30, 30); player.z = clamp(player.z, -30, 40);
}
// 방 바로가기: 문을 거쳐 자동으로 걸어간다
const ROOMS = {
  lobby:  { x: 5.6, z: 3.0, face: -2.3, door: null },
  studio: { x: -4, z: -5.3, face: Math.PI, door: [[1, 3.8], [3, 3.8]] },
  office: { x: 8.3, z: -4.2, face: 0.15, door: [[8.6, -0.9], [8.6, 0.9]] },
  changing: { x: 4.4, z: -1.6, face: 0.5, door: [[3.5, -0.9], [3.5, 0.9]] },
};
const roomAt = (x, z) => x < 2 && z < 7 ? 'studio' : z < 0 && x >= 6 ? 'office' : z < 0 && x >= 2 ? 'changing' : 'lobby';
function routeTo(name) {
  const from = roomAt(player.x, player.z), q = [];
  if (from !== name) {
    if (ROOMS[from].door) ROOMS[from].door.forEach(p => q.push({ x: p[0], z: p[1], via: true }));
    if (ROOMS[name].door) ROOMS[name].door.slice().reverse().forEach(p => q.push({ x: p[0], z: p[1], via: true }));
  }
  return q;
}
function startRoute(q) { player.stuck = 0; player.queue = q; player.dest = q.shift(); }
function goPoint(room, x, z, face) { const q = routeTo(room); q.push({ x, z, face, via: true }); startRoute(q); }
function goRoom(name) {
  if (evening?.active || uiOpen || phase === 'title' || phase.startsWith('stage')) return;
  const r = ROOMS[name]; goPoint(name, r.x, r.z, r.face);
}
function goItem(it) {
  if (uiOpen || phase === 'title' || it.disabled) return;
  if (it.direct) return it.fn();
  const q = routeTo(roomAt(it.x, it.z)); q.push({ x: it.x, z: it.z, it }); startRoute(q);
}
const busyWithItem = () => !!(player.dest && (player.dest.it || player.queue.some(q => q.it)));
document.querySelectorAll('#nav button').forEach(b => { b.onclick = () => b.dataset.room ? goRoom(b.dataset.room) : openMissions(); });
document.querySelectorAll('#pad button').forEach(b => {
  const on = v => e => { e.preventDefault(); keys[b.dataset.key] = v; };
  b.addEventListener('pointerdown', on(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, on(false));
});
function movePlayer(dt) {
  if (uiOpen || phase.startsWith('stage')) return;
  const turn = (keys.ArrowLeft || keys.KeyA ? 1 : 0) - (keys.ArrowRight || keys.KeyD ? 1 : 0);
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  if (turn || f) {
    player.dest = null; player.queue = [];
    player.yaw += turn * dt * 1.9;
    if (phase !== 'class') player.pitch += (-0.08 - player.pitch) * Math.min(1, dt * 3);
    const sp = 3.4 * dt * f; player.x += -Math.sin(player.yaw) * sp; player.z += -Math.cos(player.yaw) * sp; collide();
  }
  const d = player.dest;
  if (!d) return;
  if (d.it && d.it.d) { d.x = d.it.d.g.position.x; d.z = d.it.d.g.position.z; }
  const dx = d.x - player.x, dz = d.z - player.z, dist = Math.hypot(dx, dz), stop = d.it ? (d.it.stop || 1.8) : 0.25;
  const arrive = () => {
    player.dest = null;
    if (d.via && player.queue.length) { player.dest = player.queue.shift(); return; }
    if (d.face !== undefined) player.yaw = d.face;
    if (d.pitch !== undefined) player.pitch = d.pitch;
    if (d.it && (!d.it.ok || d.it.ok())) { player.yaw = Math.atan2(-dx, -dz); player.pitch = -0.12; d.it.fn(); }
  };
  if (dist <= stop) return arrive();
  const step = Math.min(4.6 * dt, dist - stop + 0.01), ox = player.x, oz = player.z;
  player.x += dx / dist * step; player.z += dz / dist * step; collide();
  let a = Math.atan2(-dx, -dz) - player.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
  player.yaw += a * Math.min(1, dt * 4); player.pitch += ((d.it ? -0.12 : -0.08) - player.pitch) * Math.min(1, dt * 2);
  if (Math.hypot(player.x - ox, player.z - oz) < step * 0.3) {
    player.stuck += dt;
    if (player.stuck > 0.4) { if (d.it && dist < 3.2) arrive(); else { player.dest = null; player.queue = []; } }
  } else player.stuck = 0;
}

// ───────── UI ─────────
const toast = msg => {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; $('toasts').appendChild(el);
  setTimeout(() => { el.style.opacity = 0; }, 2600); setTimeout(() => el.remove(), 3200);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
};
function showPanel(html, buttons) {
  uiOpen = true; for (const k in keys) keys[k] = false;
  $('panel').innerHTML = html + '<div class="btns"></div>';
  const wrap = $('panel').querySelector('.btns');
  buttons.forEach((b, i) => {
    const el = document.createElement('button'); if (b.sub) el.className = 'sub';
    el.innerHTML = `${i + 1}. ${b.label}` + (b.small ? `<small>${b.small}</small>` : ''); el.disabled = !!b.disabled;
    el.onclick = () => b.fn(); wrap.appendChild(el);
  });
  $('overlay').style.display = 'flex';
  $('panel').scrollTop=0;
}
function closePanel() { $('overlay').style.display = 'none'; uiOpen = false; }
function updateHud() {
  $('hud').innerHTML = `<small>🏫 ${TIERS[S.tier || 0]}</small><br>📅 <b>${S.day}일차 (${DOW[dow()]})</b> · 🕒 ${clockLabel}<br>💰 자금 <b>${Math.round(S.money)}만원</b><br>⭐ 평판 <b>${Math.round(S.rep)}</b> / 100<br>🩰 학생 <b>${S.students.length}</b>명 · 오늘 <b>${S.students.filter(attendsToday).length}</b>명<br>${CLASSES.map((c, j) => c.name[0] + '반 ' + inClass(j).length).join(' · ')}<br>🏆 <b>${S.trophies}</b> · ⭐ <b>${S.stars || 0}</b> · 🎯 ${missions.filter(m => m.done).length}/3`;
}
const setObjective = t => { $('objective').textContent = t; };

// ───────── 하루 흐름: 4개 반(A·B·C 어린이, D 어른) × (매트 → 바 → 센터 → 집에 가기) ─────────
let phase = 'title', cur = null, done = new Set(), arrived = new Set(), today = {}, stats = null;
let visitors = [], teacherNpc = null;
const VSPOTS = [[6.5, 4.7], [7.4, 4.7], [6.5, 3.6], [7.4, 3.6]]; // 소파에 앉은 보호자 다리에 걸리지 않게 가운데 쪽에 선다
const doorX = d => d.data.boy ? 5.0 : 3.0; // 남학생은 남자 탈의실, 여학생은 여자 탈의실
const chSpot = d => { const k = (d.slot + d.data.cls * 7) % 27; return [(d.data.boy ? 4.3 : 2.8) + (k % 3) * 0.4, -1.5 - Math.floor(k / 3) * 0.6]; }; // 탈의실 자리: 반마다 한 줄씩, 서로 겹치지 않게
const studentDancers = () => dancers.filter(d => d.kind === 'student');
const nextClass = () => { // 다음에 수업할 반. 이미 연습실에 모인 반이 있으면 그 반이 먼저 (두 반이 같은 매트에 겹치지 않게)
  const w = dancers.find(d => d.kind === 'student' && (d.st === 'toStudio' || d.st === 'ready')); if (w) return w.data.cls;
  for (let j = 0; j < CLASSES.length; j++) if (!done.has(j) && presentIn(j).length) return j;
  return -1;
};
const studioClear = () => !dancers.some(d => d.st === 'leave' && d.g.position.x < 2);
const rec = name => today[name] || (today[name] = { fixed: 0, missed: 0, attended: false, prank: 0, called: false, hurt: false, toldHurt: false });
const naughtyOf = st => st.age === 'adult' ? 0 : (st.naughty === undefined ? 0.2 : st.naughty); // 장난기 (어른은 장난치지 않는다)
const parentOf = st => hashName(st.name + '보호자') % 5 < 2 ? '아버지' : '어머니';
const prankList = () => S.students.filter(x => today[x.name] && today[x.name].prank > 0 && !today[x.name].called); // 오늘 장난쳤는데 아직 연락 안 한 학생
let prankTimer = 0, fallTimer = 0;
// 이름표 대신 말하는 학생의 머리 위에만 짧은 대사를 띄운다.
function startMischief(d,key,list){
  const near=list.filter(o=>o!==d&&!o.out&&!o.path.length&&!o.fall&&d.g.position.distanceTo(o.g.position)<3.5)
    .sort((a,b)=>a.g.position.distanceToSquared(d.g.position)-b.g.position.distanceToSquared(d.g.position))[0];
  const part=PARTS[cur.part].name, little=d.data.age==='tot';
  const chatter={
    mat:little?'너도 발에 리본 있어?':'끝나고 뭐 먹으러 갈래?',
    wall:'저기 봐, 내 그림자 진짜 길어!',
    barre:'너 어제 그 영상 봤어?',
    center:little?'나랑 같이 빙글빙글 돌자!':'끝나고 우리 둘이 영상 찍자!'
  };
  const moves={
    mat:['feet','발장난','발끝으로 인형 놀이를 했어요','내 발이 서로 인사한다!','발끝부터 다시 해 볼게요.'],
    wall:['feet','다리 흔들기','스트레칭 중에 다리를 번갈아 흔들었어요','하나, 둘! 자전거다!','다리 가만히 둘게요.'],
    barre:['drum','바 두드리기','바를 손으로 두드리며 소리를 냈어요','두두두, 딱!','이제 바를 살짝 잡을게요.'],
    center:['bird','동작 바꾸기','동작을 따라 하지 않고 양팔로 날갯짓을 했어요','이렇게 하면 날아갈 것 같아!','다시 순서대로 할게요.']
  };
  const options=[moves[key]];
  if(near)options.push(['talk','수다','옆 친구에게 자꾸 말을 걸었어요',chatter[key],'네, 쉬는 시간에 얘기할게요.']);
  if(key!=='wall')options.push(['mirror','딴짓','거울을 보며 계속 손을 흔들었어요','거울 속 나한테 안녕!','선생님 볼게요!']);
  if(d.data.age==='teen'){
    const lines={feet:'어제 연습한 스텝이 이거였나?',mirror:'잠깐, 머리가 풀렸나 봐.',bird:'아까 그 안무 팔이 이렇게였나?',drum:'이 리듬 어디서 들어봤는데…'};
    for(const opt of options){
      if(lines[opt[0]])opt[3]=lines[opt[0]];
      if(opt[0]==='feet')opt[2]='다른 스텝을 연습하느라 다리를 계속 움직였어요';
      if(opt[0]==='mirror')opt[2]='거울을 보며 머리를 만지느라 수업에 집중하지 못했어요';
      if(opt[0]==='bird')opt[2]='다른 안무를 하느라 순서를 놓쳤어요';
    }
  }
  const fresh=options.filter(o=>o[0]!==cur.lastIncident);
  const [kind,title,action,words,reply]=pick(fresh.length?fresh:options);
  const delta=near&&near.g.position.clone().sub(d.g.position);
  const side=near&&delta.x*Math.cos(d.faceY)-delta.z*Math.sin(d.faceY)<0?-1:1;
  cur.lastIncident=kind;cur.incident=true;
  d.mischief={kind,title,words,reply,side};d.prank=10;
  const entry=rec(d.data.name);entry.prank++;entry.called=false;
  entry.behavior=part+' 시간에 '+action;
  toast('💬 '+d.data.name+' · '+title+' 중이에요. 학생을 눌러 주세요.');
}
const littleMoments=[
  {cry:true,title:'눈물이 뚝뚝',words:'엄마 보고 싶어요…',options:[
    ['창문 너머에서 보호자랑 손 흔들기','저기 있다! 저 이제 할 수 있어요.'],
    ['옆에 앉아 같이 숨을 고르기','선생님, 조금만 더 옆에 있어 주세요.']]},
  {title:'풀린 발레화 끈',words:'선생님, 발레화가 자꾸 벗겨져요.',options:[
    ['끈을 다시 묶고 끝을 넣어 주기','발에 딱 붙었어요!'],
    ['옆에서 혼자 묶는 걸 도와주기','토끼 귀 두 개… 제가 묶었어요!']]},
  {cry:true,title:'따라 하기 어려워요',words:'저만 자꾸 반대로 해요…',options:[
    ['옆에 앉아 같은 방향으로 보여 주기','아, 이쪽이구나!'],
    ['한 동작씩 나눠서 같이 해 보기','천천히 하니까 돼요!']]},
  {title:'목마른 꼬마',words:'선생님, 물 마셔도 돼요?',options:[
    ['물병을 건네고 잠깐 쉬기','꿀꺽! 이제 괜찮아요.'],
    ['친구들도 다 같이 물 마시기','우리 다 같이 마시니까 소풍 같아요!']]},
  {cry:true,title:'친구와 속상한 일',words:'친구가 제 자리에 앉았어요…',options:[
    ['둘이 함께 매트 자리를 다시 찾아보기','여기 제 매트네요!'],
    ['서로 하고 싶은 말을 들어 주기','몰랐구나… 같이 앉자.']]}
];
function startLittleMoment(list){
  if(flags.littleMoment||cur.part!==0||cur.step!==1||cur.incident)return;
  const kids=list.filter(d=>['tot','kid'].includes(d.data.age)&&!d.path.length&&!d.trouble&&!d.fall&&!d.prank&&!d.out);
  if(!kids.length)return;
  const d=pick(kids);
  const choices=littleMoments.filter((m,i)=>i!==S.lastMoment&&(i!==4||list.length>1)&&(i!==0||d.data.age==='tot'));
  d.worry=S.day===1?littleMoments[2]:pick(choices);
  S.lastMoment=littleMoments.indexOf(d.worry);
  flags.littleMoment=cur.incident=true;
  d.face.material.map=faceTexture(d.eye,d.boy,false,d.worry.cry?'cry':'ask');
  d.pose='sit';
}
let listeningChild=null;
function comfort(d){
  if(!d.worry||uiOpen)return;
  const m=d.worry;
  listeningChild=d;document.body.classList.add('trial');
  const leave=()=>{listeningChild=null;document.body.classList.remove('trial');closePanel();};
  showPanel('<b>'+d.data.name+' · '+m.title+'</b><p>“'+m.words+'”</p>',[
    ...m.options.map(([label,response])=>({label,fn:()=>{
      if(!d.worry)return;
      d.worry=null;d.face.material.map=faceTexture(d.eye,d.boy);
      d.data.sat=clamp(d.data.sat+2,0,100);flags.cared=1;
      leave();chime();toast(d.data.name+' “'+response+'”');updateLessonControls();
    }})),{label:'잠깐 뒤에 이야기하기',sub:true,fn:leave}
  ]);
}
function drawChatter(){
  const bubble=$('chatBubble');
  const d=phase==='class'&&!uiOpen&&dancers.find(d=>d.worry||d.prank>0);
  if(!d){bubble.hidden=true;return;}
  bubble.style.pointerEvents=d.worry?'auto':'none';
  bubble.style.cursor=d.worry?'pointer':'default';
  bubble.onclick=d.worry?()=>comfort(d):null;
  d.head.getWorldPosition(tmpV);tmpV.y+=.35*d.scale;tmpV.project(camera);
  const msg=d.worry?d.worry.words:d.prank>5?d.mischief.words:d.mischief.kind==='talk'?'잠깐만, 그래서 어떻게 됐어?':'히히… 한 번만 더!';
  if(bubble.dataset.msg!==msg||bubble.dataset.name!==d.data.name){
    const who=document.createElement('b');who.textContent=d.data.name;
    bubble.replaceChildren(who,msg);bubble.dataset.msg=msg;bubble.dataset.name=d.data.name;
  }
  bubble.hidden=false;
  const visible=Math.abs(tmpV.x)<1&&Math.abs(tmpV.z)<1;
  bubble.style.left=clamp(visible?(tmpV.x+1)*innerWidth/2:innerWidth/2,109,innerWidth-109)+'px';
  bubble.style.top=clamp(visible?(1-tmpV.y)*innerHeight/2:innerHeight*.42,135,innerHeight-44)+'px';
}
const hurtList = () => S.students.filter(x => today[x.name] && today[x.name].hurt && !today[x.name].toldHurt); // 넘어져 다쳤는데 아직 연락 안 한 청소년

function applyUpgrades() {
  piano.visible = !!S.up.piano; lobbyDecor.visible = !!S.up.lobby;
  studioFloor.material.color.set(S.up.floor ? 0xffffff : 0xd9c2a8);
  buildWest(S.tier); ROOMS.studio.x = (Wx + 2) / 2; if (extFloor) extFloor.material.color.copy(studioFloor.material.color);
  buildMirror(); setCurtain(); applyDeco();
  if (!S.up.teacher && teacherNpc) {
    helperHome(); removeDancer(teacherNpc); teacherNpc = null;
  }
  if (S.up.teacher && !teacherNpc) {
    teacherNpc = makeDancer(0x7986cb, 1.22, 21, '선생님'); teacherNpc.kind = 'teacher'; setOutfit(teacherNpc, true);
    teacherNpc.g.position.set(HELP_HOME[0], 0, HELP_HOME[1]); teacherNpc.faceY = 0; // 거울 앞 옆자리에서 학생 쪽을 본다
  }
  while (trophyGroup.children.length) trophyGroup.remove(trophyGroup.children[0]);
  for (let i = 0; i < Math.min(S.trophies, 8); i++) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 0.2, 10), M(0xffd24a)); tr.position.set(9.68, 1.55, -6.2 + i * 0.13); trophyGroup.add(tr);
  }
}
// 보호자: 유아·어린이와 함께 와서 로비 소파에 앉아 기다린다 (이름표 없음)
let seatUsed = [];
const needsGuardian = st => st.age === 'tot' || (st.age === 'kid' && hashName(st.name + '동행') % 3 === 0); // 유아는 항상, 어린이는 3명 중 1명만 보호자와 온다
const MAX_GUARDIANS = 6; // 로비에 한꺼번에 있는 보호자 수 제한
function spawnGuardian(st, x, z, childDancer) {
  const h = hashName(st.name + '보호자'), male = h % 5 < 2; // 아빠가 올 때도 있다 (아이마다 정해져 있음)
  const g = makeDancer(pick(LEOTARDS), male ? 1.28 : 1.2, h, null, { male, hairColor: [0x1c1a20, 0x3a2a22, 0x5a3a26, 0x7a5236, 0x9a6a3e][(h >>> 8) % 5], // 검정 ~ 갈색
    hair: male ? ['short', 'perm', 'part', 'short', 'part'][(h >>> 4) % 5] : ['bob', 'long', 'pony', 'perm', 'short'][(h >>> 4) % 5] });
  g.kind = 'guardian'; g.child = st; g.male = male; setOutfit(g, false);
  g.casual.children[1].visible = g.casual.children[2].visible = false; // 책가방은 메지 않는다
  g.g.position.set(x, 0, z);
  let i = SEATS.findIndex((p, k) => !seatUsed[k]); if (i < 0) { i = SEATS.length; while (seatUsed[i]) i++; } // 소파가 꽉 차면 옆에 서서 기다림
  seatUsed[i] = true; g.seat = i;
  const sp = SEATS[i] || [4.0 + ((i - SEATS.length) % 5) * 0.6, 5.4 - (Math.floor((i - SEATS.length) / 5) % 3) * 0.6];
  const sit = () => { g.faceY = sp[2] !== undefined ? sp[2] : Math.PI; if (SEATS[i]) g.pose = 'chair'; };
  g.path = [[6, 6.2], sp]; g.onArrive = sit;
  const canHelp = childDancer && (st.boy ? male && (st.age === 'tot' || st.age === 'kid') : !male && st.age === 'tot'); // 남자 탈의실엔 아빠만, 여자 탈의실엔 엄마만
  if (canHelp && Math.random() < 0.45) {
    const c = chSpot(childDancer);
    g.helping = childDancer; const dx = doorX(childDancer); g.path = [[6, 6.2], [dx, 1.4], [dx, -1.2], [c[0] + (st.boy ? 0.3 : 0.35), c[1] + 0.55]]; g.onArrive = () => { g.faceY = Math.PI * 1.25; };
    g.afterHelp = () => { g.helping = null; g.speed = 1.9; g.path = [[dx, -1.2], [dx, 1.4], sp]; g.onArrive = sit; };
    toast(`${st.name} ${male ? '아버지가' : '어머니가'} 옷 갈아입는 걸 도와주러 ${st.boy ? '남자' : '여자'} 탈의실에 같이 들어가요.`);
  }
}
function goHomeNow(d, pre) { // 보호자가 있으면 소파로 가서 만난 뒤, 나란히 걸어 나간다
  d.st = 'home'; d.speed = 1.9; d.pose = 'stand';
  const g = dancers.find(x => x.kind === 'guardian' && x.child === d.data);
  const leave = () => {
    d.path = [[5.7, 6.2], [5.7, 17]]; d.onArrive = removeDancer;
    if (g) { seatUsed[g.seat] = false; g.child = null; g.pose = 'stand'; g.speed = 1.9; g.path = [[6.5, 6.2], [6.5, 17.3]]; g.onArrive = removeDancer; }
  };
  const exit = () => { // 가끔 보호자가 "원장님, 잠깐만요!" 하고 면담을 청한다
    if (g && phase !== 'summary' && today[d.data.name] && today[d.data.name].attended && !dancers.some(x => x.talk) && Math.random() < 0.3) {
      g.pose = 'stand'; g.faceY = Math.PI; g.talk = { t: 90, leave, child: d.data, cd: d }; say(g, '원장님, 잠깐만요!');
      toast(`💬 ${d.data.name} ${parentOf(d.data)}가 면담을 원하세요. 왼쪽 아래 버튼을 눌러 주세요.`); return;
    }
    leave();
  };
  if (!g) { d.path = pre; d.path.length ? (d.onArrive = exit) : exit(); return; }
  d.path = pre.concat([[g.g.position.x + Math.sin(g.faceY) * 0.9, g.g.position.z + Math.cos(g.faceY) * 0.9]]); d.onArrive = exit; // 앉아 있는 보호자 바로 앞까지
}
function guardianLeave(st) {
  const g = dancers.find(d => d.kind === 'guardian' && d.child === st); if (!g) return;
  seatUsed[g.seat] = false; g.child = null; g.pose = 'stand'; g.speed = 2.0; g.path = [[6, 6.2], [6.6, 17.5]]; g.onArrive = removeDancer;
}
function toChanging(d, prefix) { // 탈의실로 가서 발레복으로 갈아입기
  d.st = 'arrive'; d.slot = Math.max(0, presentIn(d.data.cls).indexOf(d.data)); mark(d, null);
  d.path = prefix.concat([[doorX(d), 1.4], [doorX(d), -1.2], chSpot(d)]);
  d.onArrive = () => { d.st = 'changing'; d.timer = CHANGE_TIME; d.faceY = 0; };
}
function spawnStudent(s, order) {
  const d = makeDancer(uniformColor(s), AGES[s.age].scale, hashName(s.name), s.name, s.boy ? { boy: true } : {});
  d.data = s; setOutfit(d, false);
  d.g.position.set(5.6 + (order % 2) * 0.8, 0, 11 + Math.floor(order / 2) * 1.2); // 두 줄로 등원
  toChanging(d, [[6, 6.2]]);
  if (needsGuardian(s) && dancers.filter(x => x.kind === 'guardian').length < MAX_GUARDIANS) spawnGuardian(s, d.g.position.x + 0.6, d.g.position.z + 0.9, d);
}
function arriveClass(j) {
  arrived.add(j); let n = 0;
  presentIn(j).forEach(s => { if (!dancers.some(d => d.data === s && d.kind !== 'stage')) spawnStudent(s, n++); });
  if (n) toast(`${CLASSES[j].icon} ${CLASSES[j].name} 친구들이 등원해요. 탈의실에서 옷을 갈아입어요.`);
}
function goStudio(d) {
  d.st = 'toStudio'; d.speed = 2.2;
  d.path = [[doorX(d), -1.2], [doorX(d), 1.4], [3.2, 3.8], [1, 3.8], SPOT.mat[d.slot % SPOT.mat.length]];
  d.onArrive = () => { d.st = 'ready'; d.faceY = FACE.mat; d.pose = 'stand'; refreshObjective(); };
}
function goHome(d) {
  d.st = 'leave'; clearCorrection(d); d.pose = 'stand'; d.speed = 2.0;
  d.path = [[1, 3.8], [3.2, 3.8], [doorX(d), 1.4], [doorX(d), -1.2], chSpot(d)];
  d.onArrive = () => { d.st = 'changeOut'; d.timer = 6; };
}
function updateFlow(dt) {
  if (phase === 'prep') { const n = nextClass(); if (n >= 0 && !arrived.has(n)) arriveClass(n); }
  updateMeeting();
  for (const g of dancers) if (g.talk) { g.talk.t -= dt; if (g.talk.t <= 0) { const tk = g.talk; g.talk = null; toast(`${tk.child.name} ${parentOf(tk.child)}가 기다리다 그냥 가셨어요.`); tk.leave(); } } // 면담을 너무 오래 기다리게 하면 그냥 간다
  for (const g of dancers) if (g.helping && !g.path.length && g.helping.st !== 'arrive' && g.helping.st !== 'changing') g.afterHelp(); // 아이가 다 갈아입으면 엄마는 소파로
  for (const d of studentDancers()) {
    if (d.st === 'changing') { d.timer -= dt; if (d.timer <= 0) { setOutfit(d, true); d.st = 'changed'; } }
    else if (d.st === 'changed') {
      if (done.has(d.data.cls)) { d.st = 'changeOut'; d.timer = 3; } // 수업을 놓쳤으면 그냥 집으로
      else if ((phase === 'prep' && d.data.cls === nextClass() && studioClear()) || (phase === 'class' && d.data.cls === cur.idx)) goStudio(d);
    } else if (d.st === 'changeOut') {
      d.timer -= dt;
      if (d.timer <= 0) { setOutfit(d, false); goHomeNow(d, [[doorX(d), -1.2], [doorX(d), 1.4]]); }
    }
  }
}
function rollAbsent() { // 가끔 결석 연락이 온다
  absent = new Set();
  if (S.day > 1) S.students.forEach(st => { if (attendsToday(st) && Math.random() < 0.07) absent.add(st.name); });
  if (absent.size) setTimeout(() => toast(`📞 결석 연락: ${[...absent].join(', ')} (${pick(['감기', '가족 여행', '학교 행사', '배탈'])})`), 1200);
}
function clearDay() { dancers.filter(d => d.kind !== 'teacher').forEach(removeDancer); visitors = []; }
function startDay() {
  care.begin();care.advance(1);
  evening?.stop(); document.body.classList.remove('evening','sleeping');
  classView(false);
  clearDay(); doorOpen = true; showMats(0); setClock(0); rollAbsent(); phase = 'prep'; cur = null; done = new Set(); arrived = new Set(); today = {}; flags = {}; seatUsed = []; stats = { fixed: 0, missed: 0, helper: 0, classes: 0 };
  closePanel();
  // 평소에는 한 팀만 상담한다. 광고로 잡힌 추가 예약은 다음 빈 날로 나눈다.
  const openAges = Object.keys(AGES).filter(age=>inClass(AGES[age].cls).length<perClass());
  const ads=(S.consultQueue||0)+(S.flyers?2:0)+(S.promo?1:0);
  const regular=S.day===1 ? 2 : Number(S.students.length<4 || S.day%(S.students.length>=12?3:2)===1);
  const extra=Math.min(ads,2-regular);
  const trialDay=S.day===1||S.day%3===0;
  const n=Math.max(Number(trialDay),openAges.length?regular+extra:0);
  S.consultQueue=ads-(openAges.length?extra:0);S.flyers=0;S.promo=0;
  rollMissions(n);
  const used = new Set(S.students.map(s => s.name));
  for (let i = 0; i < n; i++) {
    const name = pick(NAMES.filter(x => !used.has(x))) || freshName(used); used.add(name);
    const data = { name, color: pick(LEOTARDS), talent: Math.round(rand(0.8, 1.5) * 10) / 10, skill: 0, sat: 60, age: S.day === 1 ? openAges[i%openAges.length] : pick(openAges) };
    const trial=trialDay&&i===0;
    if(trial)data.age='tot';
    const ag = AGES[data.age]; data.skill = ag.base; data.naughty = data.age === 'adult' ? 0 : Math.round(rand(0.05, data.age === 'teen' ? 0.25 : 0.45) * 100) / 100; data.years = trial?pick([5,6]):Math.floor(rand(ag.yrs[0], ag.yrs[1] + 1));
    data.boy = S.day === 1 ? i === 1 : Math.random() < 0.25; // 발레리노(남학생)
    data.days = S.day === 1 ? (data.age === 'teen' ? 'WEEK' : 'MWF') : pickDays(data, Math.floor(Math.random() * 6));
    const d = makeDancer(data.color, ag.scale, hashName(name), name, data.boy ? { boy: true } : {}); d.kind = 'visitor'; d.data = data; setOutfit(d, false);
    d.trial=trial;
    if(trial){d.head.scale.setScalar(1.09);d.speed=2.18;}
    d.g.position.set(6 + rand(-0.4, 0.4), 0, 20 + i * 1.8);
    d.path = [[6, 6.4], VSPOTS[i]];
    d.onArrive = () => {
      d.faceY = -Math.PI / 2; d.waiting = true;
      if(trial){d.pose='hand';toast('🩰 '+name+' “선생님, 저 발레 체험하러 왔어요!”');}
      refreshObjective();
    };
    visitors.push(d);
    if (needsGuardian(data)) spawnGuardian(data, d.g.position.x + 0.6, d.g.position.z + 0.9);
  }
  player.x = 5.6; player.z = 2.4; player.yaw = -2.3; player.pitch = -0.08; player.dest = null; player.queue = [];
  updateHud(); refreshObjective(); save();
  toast(`${S.day}일차 ${DOW[dow()]}요일입니다. 오늘 수업 학생 ${S.students.filter(attendsToday).length}명 · 방문객 ${n}명` + (dow() === 2 ? ' · 🍪 간식 데이!' : dow() === 4 ? ' · 🏅 주간 우수 학생 시상하는 날!' : dow() === 5 ? ' · 👨‍👩‍👧 토요 공개 수업!' : ''));
  if (S.day > 1 && S.students.length && Math.random() < 0.6) { // 아침 깜짝 이벤트
    const e = pick(EVENTS), run = o => () => { closePanel(); toast(o[1]()); updateHud(); save(); };
    showPanel(`<h2>${e.t}</h2><p>${e.d}</p>`, [{ label: e.a[0], fn: run(e.a) }, { label: e.b[0], fn: run(e.b) }]);
  }
}
function refreshObjective() {
  if (phase === 'prep') {
    const n = nextClass();
    if (visitors.some(d=>d.trial))setObjective('🩰 첫 발레 체험 · 로비에서 꼬마 손님을 맞아 주세요');
    else if (visitors.length) setObjective(`방문객 ${visitors.length}명이 상담을 기다려요 · 왼쪽 아래 버튼을 눌러 보세요`);
    else if (n >= 0) setObjective(`${CLASSES[n].icon} ${CLASSES[n].name} 차례 · 학생들이 매트에 모이면 수업을 시작하세요`);
    else setObjective('오늘 수업이 모두 끝났어요 · 하루를 마무리하세요');
  } else if (phase === 'class') {
    const guide = cur.roll ? '출석을 확인하고 있어요' : cur.step < 0 ? '오른쪽 위에서 첫 동작을 눌러 주세요' :
      cur.rev !== undefined ? '감사합니다, 선생님!' : cur.ending ? '사진을 찍고 마무리 인사를 해 보세요' :
      cur.settle > 0 ? '학생들이 동작을 준비하고 있어요' :
      lessonStudents().some(d => d.trouble) ? '자세가 다른 학생을 터치하세요' :
      lessonStudents().some(d => d.fall || d.prank || d.worry) ? '도움이 필요한 학생이 있어요' : '모두 잘했어요! 다음 순서를 진행하세요';
    setObjective(CLASSES[cur.idx].name + ' · ' + guide);
  }
}
// 학부모 면담: [질문, [대답, 만족도, 평판, 보호자 반응, 추가 효과]...]
const TALKS = [
  st => [`우리 ${st.name}, 요즘 수업은 잘 따라가고 있나요?`,
    ['네, 요즘 자세가 눈에 띄게 좋아졌어요.', 6, 0.5, '정말요? 감사합니다, 원장님!'],
    ['솔직히 집중이 조금 부족해요. 집에서 스트레칭을 도와주세요.', 2, 1, '솔직하게 말씀해 주셔서 믿음이 가요.'],
    ['글쎄요, 잘 모르겠네요.', -6, -1, '…네, 알겠습니다.']],
  st => ['집에서는 뭘 연습시키면 좋을까요?',
    ['매일 10분씩 스트레칭만 꾸준히 해 주세요.', 4, 0.5, '그 정도면 할 수 있겠어요!', x => { x.skill = Math.round((x.skill + 0.6) * 10) / 10; }],
    [st.age === 'tot' ? '토슈즈를 사서 매일 신겨 보세요.' : '하루 세 시간씩 연습시키세요.', -4, -0.5, '…그건 좀 무리 아닐까요?'],
    ['집에서는 푹 쉬게 해 주세요.', 2, 0, '네, 그렇게 할게요.']],
  st => ['아이가 가끔 발레 가기 싫다고 해요.',
    ['수업에서 칭찬을 더 많이 해 줄게요. 작은 성공부터 느끼게 해 볼게요.', 7, 0.5, '신경 써 주셔서 감사해요.'],
    ['억지로라도 보내셔야 해요.', -5, -0.5, '음… 생각해 볼게요.'],
    ['잠깐 쉬어 가는 것도 방법이에요. 아이 마음이 먼저니까요.', 2, 1.5, '아이를 먼저 생각해 주시네요.']],
  st => ['수강료가 조금 부담이 되네요…',
    ['이번 한 번은 무료로 해 드릴게요.', 8, 0.5, '정말요? 너무 감사합니다!', () => { S.money -= S.tuition; }],
    ['수업에서 무엇을 배우는지 자세히 설명해 드릴게요.', 3, 0.5, '그렇게 들으니 이해가 되네요.'],
    ['어쩔 수 없죠.', -7, -1, '…알겠습니다.']],
  st => ['콩쿠르에 한번 내보내 볼까 하는데, 어떨까요?',
    st.skill >= 15 ? ['충분히 도전해 볼 만해요. 같이 준비해 봐요!', 6, 1, '원장님만 믿을게요!'] : ['아직은 기본기를 더 다지는 게 좋아요. 때가 되면 꼭 말씀드릴게요.', 4, 1, '정확히 봐 주셔서 감사해요.'],
    st.skill >= 15 ? ['아직 멀었어요.', -5, -0.5, '그런가요… 아쉽네요.'] : ['지금 당장 나가도 1등이에요!', -3, -1, '정말요? …조금 과장이신 것 같은데요.'],
    ['아이가 원하는지 먼저 물어봐 주세요.', 3, 0.5, '맞아요, 아이한테 물어볼게요.']],
  st => ['다른 학원으로 옮길까 고민하고 있어요.',
    [`${st.name}의 성장 기록을 보여 드릴게요. 처음보다 이만큼 늘었어요.`, 8, 1, '이렇게 꼼꼼히 봐 주시는 줄 몰랐어요. 계속 다닐게요!'],
    ['붙잡지는 않겠습니다.', -9, -1, '…그러시군요.'],
    ['수강료를 조금 깎아 드릴게요. (-10만원)', 5, 0, '그럼 조금 더 다녀 볼게요.', () => { S.money -= 10; }]],
];
const MEET = { seat: [6.68, -1.5], me: [8.35, -1.5] }; // 원장실 소파 자리 · 맞은편 원장 자리 (가운데에 찻상)
function startMeeting(g) { // "원장실에서 이야기하시죠" → 보호자는 원장실 소파에 앉고, 원장은 테이블 맞은편에 선다
  const tk = g.talk; if (!tk || tk.meeting) return;
  tk.meeting = true; tk.t = 999; seatUsed[g.seat] = false;
  toast(`원장님: "${parentOf(tk.child)}, 원장실에서 편하게 이야기하시죠." ${tk.child.name}는 로비에서 기다려요.`);
  g.pose = 'stand'; g.speed = 2.3; g.path = [[8.6, 0.9], [8.6, -0.9], [7.4, -1.1], MEET.seat]; g.onArrive = () => { g.faceY = Math.PI / 2; g.pose = 'chair'; };
  goPoint('office', MEET.me[0], MEET.me[1], Math.PI / 2);
}
function updateMeeting() { // 둘 다 자리에 오면 면담을 시작한다
  for (const g of dancers) {
    const tk = g.talk; if (!tk || !tk.meeting || tk.asked || uiOpen) continue;
    if (g.pose === 'chair' && !g.path.length && !player.dest && Math.hypot(player.x - MEET.me[0], player.z - MEET.me[1]) < 0.7) { player.yaw = Math.PI / 2; player.pitch = -0.12; parentTalk(g); }
  }
}
function parentTalk(g) {
  const tk = g.talk, st = tk.child, who = parentOf(st), [q, ...ans] = pick(TALKS)(st);
  tk.t = 999; tk.asked = true; // 이야기하는 동안은 기다린다
  const order = ans.map((a, i) => i).sort(() => Math.random() - 0.5);
  showPanel(`<h2>💬 ${st.name} ${who} 면담</h2><p>${who}: "${q}"</p><p>어떻게 대답할까요?</p>`, order.map(i => ({ label: ans[i][0], fn: () => {
    const a = ans[i]; flags.talked = 1; st.sat = clamp(st.sat + a[1], 0, 100); S.rep = clamp(S.rep + a[2], 0, 100); if (a[4]) a[4](st);
    updateHud(); save();
    showPanel(`<h2>💬 ${st.name} ${who} 면담</h2><p>${who}: "${a[3]}"</p><p>${st.name} 만족도 ${a[1] >= 0 ? '+' : ''}${a[1]}${a[2] ? ' · 평판 ' + (a[2] > 0 ? '+' : '') + a[2] : ''}</p>`, [{ label: '안녕히 가세요', fn: () => { closePanel(); toast(`${who}가 로비에서 기다리는 ${st.name}에게 돌아가요.`); // 면담을 마치고 아이에게 돌아간 뒤 함께 집으로
      const c = tk.cd.g.position; g.pose = 'stand'; g.speed = 2.3; g.path = [[7.4, -1.1], [8.6, -0.9], [8.6, 0.9], [c.x + 0.7, c.z]]; g.onArrive = () => { g.talk = null; tk.leave(); }; } }]);
  } })));
}
// ───────── 오늘의 미션 (매일 3개, 달성하면 ⭐별) ─────────
const TIERS = ['동네 발레학원', '구립 발레학원', '시립 발레 아카데미', '국립 발레 학교', '세계적인 발레 명문'];
const TIER_COST = [500, 1500, 4000, 9000];
const tierMult = () => 1 + 0.3 * (S.tier || 0);
const MISSION_POOL = [
  { text: '자세 교정을 직접 4번 해 주기', goal: 4, get: () => stats.fixed },
  { text: '한 파트의 동작을 모두 지도하기', goal: 1, get: () => flags.partsLed || 0 },
  { text: '학생이 3명 이상 담긴 사진 찍기', goal: 1, get: () => flags.photo3 ? 1 : 0 },
  { text: '학부모 면담 1번 하기', goal: 1, get: () => flags.talked || 0 },
  { text: '학생과 함께 마지막 포즈 완성하기', goal: 1, get: () => flags.finale || 0 },
  { text: '순서 설명을 3번 해 주기', goal: 3, get: () => flags.explains || 0 },
  { text: '새 학생 1명 등록시키기', enrollment:true, goal: 1, get: () => flags.enrolled || 0 },
  { text: '넘어지거나 장난치는 학생 1명 돌봐 주기', goal: 1, get: () => flags.cared || 0 },
  { text: '학원 밖 길고양이 모카 쓰다듬기', goal: 1, get: () => flags.cat || 0 },
  { text: '학생이나 보호자 5명과 인사 나누기', goal: 5, get: () => dancers.filter(d => d.greeted).length + (flags.greetGone || 0) },
];
let missions = [], missionBonus = false;
function rollMissions(n) { missions = MISSION_POOL.filter(m=>n||!m.enrollment).sort(() => Math.random() - 0.5).slice(0, 3).map(m => Object.assign({ done: false }, m)); missionBonus = false; }
function checkMissions() {
  if (!S || phase === 'title' || !stats) return;
  for (const m of missions) if (!m.done && m.get() >= m.goal) { m.done = true; S.stars = (S.stars || 0) + 1; toast(`🎯 미션 달성! "${m.text}" ⭐+1`); chime(); updateHud(); save(); }
  if (!missionBonus && missions.length && missions.every(m => m.done)) { missionBonus = true; S.stars += 2; toast('🎉 오늘의 미션 3개 모두 달성! 보너스 ⭐+2'); updateHud(); save(); }
}
function openMissions() { if (evening?.active || uiOpen || phase === 'title' || phase.startsWith('stage')) return; showMissions(); } // 오른쪽 아래 미션 버튼
function showMissions() { // 다른 창(꾸미기 상점)에서 돌아올 때도 쓴다
  const rows = missions.map(m => `<tr><td>${m.done ? '✅' : '⬜'} ${m.text}</td><td>${Math.min(m.get(), m.goal)} / ${m.goal}</td></tr>`).join('');
  showPanel(`<h2>🎯 오늘의 미션</h2><table>${rows}</table><p>미션 하나에 ⭐1개, 세 개를 모두 하면 ⭐2개를 더 받아요.<br>가진 별: <b>⭐ ${S.stars || 0}개</b> · 학원 등급: <b>🏫 ${TIERS[S.tier || 0]}</b></p>`, [
    { label: '🎨 꾸미기 상점 (별로 사기)', fn: openDeco }, { label: '닫기', sub: true, fn: closePanel }]);
}
// ───────── 꾸미기 상점 ─────────
const WALL_THEMES = { pink: ['분홍 (기본)', 0xfff1ec, 0xf6bfd0, 0], sky: ['하늘색', 0xf0f6ff, 0xb7d3f2, 2], mint: ['민트', 0xf0fbf5, 0xb5e6cf, 2], lavender: ['라벤더', 0xf6f0ff, 0xcdb9f0, 2], peach: ['살구색', 0xfff4e6, 0xf7c9a3, 2] };
const UNIFORMS = { '': ['자유 복장 (기본)', null, 0], pink: ['분홍 유니폼', 0xf7a8c4, 3], sky: ['하늘색 유니폼', 0x9fd0f5, 3], white: ['흰색 유니폼', 0xffffff, 3], black: ['검정 유니폼 (전공 느낌)', 0x3a3a46, 3] };
const EXTRAS = { balloons: ['로비 풍선 장식', 3], chandelier: ['연습실 샹들리에', 4], flowers: ['거울 앞 꽃바구니', 2] };
const decoG = { balloons: new THREE.Group(), chandelier: new THREE.Group(), flowers: new THREE.Group() };
{ for (const k in decoG) { decoG[k].visible = false; scene.add(decoG[k]); }
  const put = (grp, geo, c, x, y, z, basic) => { const m = new THREE.Mesh(geo, basic ? B(c) : M(c)); m.position.set(x, y, z); grp.add(m); return m; };
  for (const [bx, bz] of [[4.6, 9.0], [7.4, 9.0], [2.5, 2.2]]) [0xff7fa8, 0xffd24a, 0x8ecae6, 0xc79af0, 0xa8e6c1].forEach((c, i) => { // 풍선 다발
    const x = bx + Math.cos(i * 1.26) * 0.22, z = bz + Math.sin(i * 1.26) * 0.22, y = 2.1 + (i % 3) * 0.22;
    put(decoG.balloons, new THREE.SphereGeometry(0.2, 12, 10), c, x, y, z).scale.y = 1.2; put(decoG.balloons, new THREE.CylinderGeometry(0.004, 0.004, y - 0.2, 4), 0xffffff, x, (y - 0.2) / 2, z); });
  const ring = put(decoG.chandelier, new THREE.TorusGeometry(0.9, 0.05, 8, 28), 0xe3b55a, -4, 2.55, 1.5); ring.rotation.x = Math.PI / 2;
  const ring2 = put(decoG.chandelier, new THREE.TorusGeometry(0.5, 0.04, 8, 24), 0xe3b55a, -4, 2.8, 1.5); ring2.rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; put(decoG.chandelier, new THREE.SphereGeometry(0.09, 8, 6), 0xfff2c2, -4 + Math.cos(a) * 0.9, 2.64, 1.5 + Math.sin(a) * 0.9, true); put(decoG.chandelier, new THREE.ConeGeometry(0.04, 0.16, 6), 0xdff3ff, -4 + Math.cos(a) * 0.9, 2.4, 1.5 + Math.sin(a) * 0.9).rotation.x = Math.PI; }
  put(decoG.chandelier, new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), 0xe3b55a, -4, 3.0, 1.5);
  for (const fx of [-9.0, 1.0]) { put(decoG.flowers, new THREE.CylinderGeometry(0.22, 0.16, 0.3, 12), 0xd9b25a, fx, 0.15, -6.5); [0xff7fa8, 0xffffff, 0xffd24a, 0xc79af0, 0xff9f6b, 0xff7fa8].forEach((c, i) => put(decoG.flowers, new THREE.SphereGeometry(0.1, 8, 6), c, fx + Math.cos(i) * 0.13, 0.4 + (i % 2) * 0.08, -6.5 + Math.sin(i) * 0.13)); }
}
function applyDeco() {
  const dc = S.deco || (S.deco = { wall: 'pink', uniform: '', owned: {} }); dc.owned = dc.owned || {};
  const th = WALL_THEMES[dc.wall] || WALL_THEMES.pink; WALL.color.set(th[1]); WAINS.color.set(th[2]);
  for (const k in decoG) decoG[k].visible = !!dc.owned[k] && !dc.stored?.[k];
  for (const d of studentDancers()) {
    d.mats.leo.color.set(uniformColor(d.data));
    d.mats.satin.color.copy(d.mats.leo.color).lerp(new THREE.Color(0xffffff), .55);
  }
}
const uniformColor = st => { const u = UNIFORMS[(S.deco && S.deco.uniform) || '']; return u && u[1] !== null ? u[1] : st.color; };
function openDeco() {
  const dc = S.deco, btns = [];
  const item = (key, label, cost, active, toggle) => {
    const own = !cost || dc.owned[key], remove = active && cost > 0;
    btns.push({
      label: label + (remove ? ' · 빼기' : active ? ' ✓' : own ? ' · 다시 적용' : ''),
      small: remove ? '사용 중 · 보관하기' : active ? '사용 중' : own ? '무료로 적용' : '⭐ ' + cost + '개로 사기',
      sub: remove, disabled: (active && !remove) || (!own && (S.stars || 0) < cost),
      fn: () => {
        if (!own) { S.stars -= cost; dc.owned[key] = true; chime(); }
        toggle(!remove); applyDeco(); updateHud(); save(); openDeco();
      }
    });
  };
  for (const [k,[name,,,cost]] of Object.entries(WALL_THEMES))
    item('wall_' + k, '벽 색 · ' + name, cost, dc.wall === k, on => dc.wall = on ? k : 'pink');
  for (const [k,[name,,cost]] of Object.entries(UNIFORMS))
    item('uni_' + k, '발레복 · ' + name, cost, (dc.uniform || '') === k, on => dc.uniform = on ? k : '');
  for (const [k,[name,cost]] of Object.entries(EXTRAS))
    item(k, name, cost, dc.owned[k] && !dc.stored?.[k], on => { (dc.stored ||= {})[k] = !on; });
  btns.unshift({ label: '← 미션으로 돌아가기', sub: true, fn: showMissions }); // 목록이 길어서 맨 위에도 둔다
  btns.push({ label: '← 미션으로 돌아가기', sub: true, fn: showMissions });
  showPanel(`<h2>🎨 꾸미기 상점</h2><p>가진 별: <b>⭐ ${S.stars || 0}개</b> · 빼도 별은 돌아오지 않아요. 보관한 물건은 무료로 다시 쓸 수 있어요.</p>`, btns);
}
// ───────── 학원 승격 · 발레단 입단 오디션 ─────────
function promoteAcademy() {
  const t = S.tier || 0, cost = TIER_COST[t];
  S.money -= cost; S.tier = t + 1; S.rep = 50; applyUpgrades(); updateHud(); save(); chime(); applause(); // 건물도 바로 넓어진다
  showPanel(`<h2>🎊 학원 승격!</h2><p>우리 학원이 <b>🏫 ${TIERS[S.tier]}</b>(으)로 승격했어요!</p><ul><li>🏗️ 연습실이 서쪽으로 넓어졌어요! 매트 ${SPOT.mat.length}장 · 한 반 등록 정원 ${perClass()}명</li><li>수강료 수입 ${Math.round(tierMult() * 100)}%</li><li>평판은 50에서 다시 쌓아 올립니다. 더 높은 곳을 향해!</li></ul>`, [{ label: '좋아요!', fn: openOffice }]);
}
function audition() { // C반 최고 실력 학생을 발레단 입단 오디션에 보낸다 (무대에서 독무)
  const c = inClass(2).filter(x => x.skill >= 60).sort((a, b) => b.skill - a.skill)[0]; if (!c) return;
  startStage('audition', hits => {
    const score = Math.round((c.skill + hits * 2 + rand(-3, 3)) * 10) / 10, pass = score >= 65;
    if (pass) { S.students = S.students.filter(x => x !== c); (S.alumni = S.alumni || []).push({ name: c.name, day: S.day }); S.money += 300; S.rep = clamp(S.rep + 5, 0, 100); S.stars = (S.stars || 0) + 3; }
    else c.sat = clamp(c.sat + 3, 0, 100);
    updateHud(); save();
    showPanel(pass ? `<h2>🎓 합격!</h2><p><b>${iga(c.name)}</b> 국립발레단에 입단했어요! (오디션 점수 ${score} / 합격선 65)</p><p>명예의 전당에 이름이 올라갑니다. 축하금 +300만원 · 평판 +5 · ⭐+3</p>`
      : `<h2>🎀 아쉽게 불합격</h2><p>${c.name}의 오디션 점수는 ${score}점이었어요. (합격선 65)</p><p>"다음엔 꼭 해낼게요, 원장님!" 조금 더 연습해서 다시 도전해 봐요.</p>`, [{ label: '확인', fn: closePanel }]);
  }, [c]);
}
let trialChild=null;
function firstBallet(d,finish,full){
  const v=d.data;
  const steps=[
    ['crown','왕관 팔 가르치기','머리 위에 동그란 왕관이 생겼어요!'],
    ['releve','까치발 보여 주기','키가 엄청 커졌죠?'],
    ['saute','토끼 점프 같이 하기','깡충! 저 진짜 토끼 같아요?']
  ];
  const restore=()=>{
    document.body.classList.remove('trial');
    trialChild=null;d.pose='stand';setOutfit(d,false);
  };
  const play=(line)=>{
    const buttons=steps.map(([pose,label,words],index)=>({label,fn:()=>{
      d.pose=pose;steps.splice(index,1);chime();play(words);
    }}));
    if(!steps.length){
      buttons.push({label:full?'체험 마치고 배웅하기':'A반 등록하기',fn:()=>{
        restore();d.trial=false;v.sat=75;v.skill+=1;
        finish(!full,true);
      }});
      if(!full)buttons.push({label:'오늘은 체험만 마치기',sub:true,fn:()=>{restore();finish(false,true);}});
    }
    showPanel('<b>🩰 '+v.name+' · 첫 발레 체험</b><p>“'+line+'”</p>'+
      (steps.length?'':full?'<small>정원이 가득 차서 오늘은 체험만 해요.</small>':'<small>보호자　“아이가 정말 좋아하네요. 등록할 수 있을까요?”</small>'),buttons);
  };
  showPanel('<h2>🩰 첫 발레 체험</h2><p><b>'+v.name+' · '+v.years+'살</b>　“선생님, 저도 발레 해 볼래요!”</p><p>보호자　“오늘 발레화를 처음 신어 봐요. 쉬운 동작부터 같이 해 주실래요?”</p>',[
    {label:'체험 수업 시작하기',small:'왕관 팔 · 까치발 · 토끼 점프',fn:()=>{
      trialChild=d;d.pose='stand';d.faceY=-Math.PI/2+.54;setOutfit(d,true);
      document.body.classList.add('trial');play('뭐부터 해요, 선생님?');
    }},
    {label:'조금 있다 시작하기',sub:true,fn:closePanel},
    {label:'오늘은 배웅하기',sub:true,fn:()=>finish(false)}
  ]);
}
function consult(d) {
  const v = d.data;
  const cls = AGES[v.age].cls, full = inClass(cls).length >= perClass();
  const base = clamp(0.45 + S.rep / 200 + (S.up.lobby ? 0.15 : 0) - (S.tuition - 8) * 0.04 + (S.day === 1 ? 0.5 : 0), 0.05, 0.95);
  const stars = '★'.repeat(Math.round((v.talent - 0.7) * 5)).padEnd(4, '☆');
  const finish = (ok,experienced=false) => {
    visitors.splice(visitors.indexOf(d), 1); d.waiting = false; closePanel();
    if (ok) {
      flags.enrolled = 1; v.cls = cls;v.enrolledDay=S.day; S.students.push(v); d.kind = 'student'; S.rep = clamp(S.rep + 1, 0, 100);
      const joins = attendsToday(v) && !done.has(cls) && !(phase === 'class' && cur.idx === cls);
      if (joins) { toChanging(d, []); toast(`🎉 ${v.name} 학생이 ${CLASSES[cls].name}에 등록! 바로 옷 갈아입으러 가요.`); }
      else { goHomeNow(d, []); toast(`🎉 ${v.name} 학생이 ${CLASSES[cls].name}에 등록! 내일부터 나와요.`); }
    } else {
      goHomeNow(d, []);
      toast(experienced?v.name+' “오늘 재밌었어요. 또 올게요!”':`${v.name} 학생은 등록하지 않았어요.`);
    }
    updateHud(); refreshObjective(); save();
  };
  if(d.trial)return firstBallet(d,finish,full);
  const tryIt = (bonus, cost) => () => { S.money -= cost; finish(Math.random() < base + bonus); };
  showPanel(`<h2>💬 입학 상담</h2><p><b>${v.name}</b> (${AGES[v.age].label}, ${v.years}살${v.boy ? ', 발레리노' : ''}) ${v.age === 'adult' ? '님이 취미 발레를 배우러' : v.age === 'teen' ? '학생이 전공을 준비하러' : '학생과 보호자가'} 찾아왔습니다.<br>현재 실력: <b>${v.skill}</b> · 재능: <b>${stars}</b> · 배정 반: <b>${CLASSES[cls].icon} ${CLASSES[cls].name}</b> · 수업 요일: <b>${DAYS[v.days][1]}</b> · 수강료: 1회 ${S.tuition}만원</p>` +
    (full ? '<p>⚠️ 배정할 반의 정원이 가득 찼습니다. 원장실에서 반 정원을 늘려야 등록할 수 있어요.</p>' : ''), [
    { label: '친절하게 학원을 안내한다', small: `등록 확률 ${Math.round(base * 100)}%`, fn: tryIt(0, 0), disabled: full },
    { label: '무료 체험 수업을 제안한다 (-5만원)', small: `등록 확률 ${Math.round(Math.min(0.98, base + 0.3) * 100)}%`, fn: tryIt(0.3, 5), disabled: full || S.money < 5 },
    { label: '정중히 돌려보낸다', sub: true, fn: () => finish(false) },
    { label: '나중에 다시 이야기한다', sub: true, fn: closePanel },
  ]);
}
function autoView(part) {
  if (busyWithItem() || roomAt(player.x, player.z) !== 'studio') return;
  const atWall = part === 'wall' && presentIn(cur.idx).every(s => s.age === 'tot' || s.skill < 20);
  const v = atWall ? {x: Wx + 4.65, z: 0, face: Math.PI/2} : VIEW[part];
  goPoint('studio', v.x, v.z, v.face);
  player.dest.pitch = part === 'wall' ? -.29 : part === 'mat' ? -.31 : -.19;
}
function setPart(i) {
  cur.part = i; cur.step = -1; const p = PARTS[i];
  if (i === 0) showMats(presentIn(cur.idx).length); // 매트 시간에 다시 깔고, 벽 스트레칭 시간에 학생들이 직접 치운다
  if (p.key !== 'wall') hideBlocks();
  portable.visible = p.key === 'barre' && presentIn(cur.idx).length > WALL_BARRE.length;
  toast(`${p.icon} ${p.name} 시간이에요!` + (i === 0 ? ' 매트를 깔았어요.' : p.key === 'wall' ? ' 각자 매트를 들고 가서 쌓아요.' : ''));
  autoView(p.key);
  if (i === PARTS.length - 1) { for (let j = 0; j < CLASSES.length; j++) if (j !== cur.idx && !done.has(j) && inClass(j).length) { if (!arrived.has(j)) arriveClass(j); break; } } // 다음 반 미리 등원
}
function startClass() {
  const j = nextClass(); if (j < 0) return;
  classView(true);
  if(done.size>=2){care.advance(2);save();}
  phase = 'class'; cur = { idx: j, part: -1, step: -1, settle: 0, explained: {}, chain: 0, plan: lessonFor(j, S.day), pileN: 0, wallN: 0 }; prankTimer = rand(10, 20); fallTimer = rand(22, 40); stats.classes++; setClock(done.size + 1); updateHud();
  $('classbar').style.display = 'block'; $('classfill').style.width = '0%';
  $('musictxt').textContent = '';
  playMusic(CLASS_MUSIC[j].mat);
  toast(`🎵 ${clockLabel} · ${CLASSES[j].name} 수업 시작! 학생들: "안녕하세요, 선생님!"`);
  setPart(0);
  cur.roll = { i: -1, t: 0, list: studentDancers().filter(d => d.data.cls === j && (d.st === 'ready' || d.st === 'class')) };
  cur.roll.gap = clamp(16 / Math.max(1, cur.roll.list.length), 0.9, 1.5); // 한 명씩 여유 있게 부른다
  updateLessonControls();
}
// 컴퓨터에서 만든 순서를 저장한다. 반마다 다른 구성을 유지할 수 있다.
const bonusMoves={
  mat:[['butterfly','나비 스트레칭'],['hamstring','햄스트링 스트레칭'],['side','옆구리 늘이기'],['point','발끝 포인·플렉스']],
  wall:[],
  barre:[['b_passe','파세 연습'],['b_tendu','탕뒤'],['b_plie','드미 플리에'],['b_releve','를르베']],
  center:[['crown','왕관 팔 만들기'],['balance','파세 밸런스'],['saute','소테'],['releve','를르베']]
};
function moveBank(idx,key){
  const moves=[...SYLLABUS[idx][key],...bonusMoves[key]];
  return moves.filter(([id],i)=>moves.findIndex(x=>x[0]===id)===i);
}
const clonePlan=p=>Object.fromEntries(PARTS.map(({key})=>[key,p[key].slice()]));
function lessonFor(idx,day){
  if(S.plans?.[idx])return clonePlan(S.plans[idx]);
  const p=clonePlan(SYLLABUS[idx]);
  if(day>1&&(day+idx)%3===0){
    const key=['mat','barre','center'][Math.floor((day+idx)/3)%3];
    p[key].splice(1,0,bonusMoves[key][0]);
  }
  return p;
}
function openDesktop(day,message=''){
  const date=day?S.day:S.day+1;
  showPanel('<h2>💻 원장님의 컴퓨터</h2><p>'+(message||('오늘은 '+S.day+'일차 '+DOW[dow()]+'요일이에요.'))+'</p>',[
    {label:(day?'오늘':'내일')+' 수업 순서 짜기',small:date+'일차 · 반별로 구성해요',fn:()=>planEditor(day)},
    {label:'나의 일기장',small:'직접 쓰거나 지난 기록을 다시 읽어요',fn:()=>diary(day)},
    {label:'컴퓨터 끄기',sub:true,fn:closePanel}
  ]);
}
function diary(day,date=S.day){
  const entries=S.diary ||= {}, current=date===S.day;
  const dates=[...new Set([S.day,...Object.keys(entries).map(Number)])].sort((a,b)=>b-a);
  const options=dates.map(d=>'<option value="'+d+'">'+d+'일차 · '+DOW[(d-1)%7]+'요일</option>').join('');
  const buttons=current?[{label:'일기 저장',fn:()=>{
    const value=$('journal').value;
    if(value.trim())entries[date]=value;else delete entries[date];
    save();openDesktop(day,'오늘 일기를 저장했어요.');
  }}]:[{label:'오늘 일기 쓰기',fn:()=>diary(day)}];
  buttons.push({label:'돌아가기',sub:true,fn:()=>openDesktop(day)});
  showPanel('<h2>📖 나의 일기장</h2><select id="dates" aria-label="일기 날짜">'+options+'</select><textarea id="journal" aria-label="일기 내용" maxlength="1200" placeholder="오늘 기억하고 싶은 순간은…"></textarea><small id="letters"></small>',buttons);
  const field=$('journal');field.value=entries[date]||'';field.readOnly=!current;
  field.oninput=()=>{$('letters').textContent=field.value.length+' / 1200';};field.oninput();
  $('dates').value=date;
  $('dates').onchange=()=>{
    if(current&&field.value!==(entries[date]||'')){entries[date]=field.value;save();}
    diary(day,+$('dates').value);
  };
  if(current)field.focus();
}
function planEditor(day){
  const date=day?S.day:S.day+1;
  let idx=0,key='mat';
  const drafts=CLASSES.map((_,i)=>lessonFor(i,date)),dirty=new Set();
  function apply(keep){
    S.plans ||= {};
    if(keep){
      for(let i=0;i<4;i++)S.plans[i]=lessonFor(i,S.day);
    } else for(const i of dirty)S.plans[i]=drafts[i];
    save();openDesktop(day,keep?'네 반 모두 오늘 순서를 그대로 유지해요.':date+'일차부터 바꾼 순서로 수업해요.');
  }
  function render(){
    const seq=drafts[idx][key],max=key==='wall'?2:SYLLABUS[idx][key].length+2;
    showPanel('<h2>🩰 '+date+'일차 수업 순서</h2><div class="tabs" id="levels"></div><div class="tabs" id="parts"></div><div class="steps" id="sequence"></div><small>동작을 눌러 추가하세요 · '+seq.length+' / '+max+'</small><div class="tabs" id="moves"></div><div class="tabs" id="presets"></div>',[
      {label:'바꾼 반 저장하기',disabled:!dirty.size,fn:()=>apply(false)},
      {label:'오늘 순서 유지하기',small:'수정 중인 내용 대신 네 반 모두 오늘 순서로 고정해요',sub:true,fn:()=>apply(true)},
      {label:'취소',sub:true,fn:()=>openDesktop(day)}
    ]);
    const add=(parent,txt,fn,selected=false,disabled=false)=>{
      const el=document.createElement('button');el.textContent=txt;el.className=selected?'':'sub';el.disabled=disabled;
      el.onclick=()=>{fn();render()};parent.append(el);
    };
    const edit=f=>()=>{f();dirty.add(idx)};
    CLASSES.forEach((c,i)=>add($('levels'),c.name+(dirty.has(i)?' •':''),()=>{idx=i},i===idx));
    PARTS.forEach(p=>add($('parts'),p.name,()=>{key=p.key},key===p.key));
    seq.forEach((m,i)=>{
      const row=document.createElement('div'),name=document.createElement('span');
      name.textContent=(i+1)+'  '+m[1];row.append(name);
      add(row,'↑',edit(()=>seq.splice(i-1,0,seq.splice(i,1)[0])),false,!i);
      add(row,'↓',edit(()=>seq.splice(i+1,0,seq.splice(i,1)[0])),false,i===seq.length-1);
      add(row,'빼기',edit(()=>seq.splice(i,1)),false,seq.length<3);
      $('sequence').append(row);
    });
    const bank=moveBank(idx,key);
    bank.forEach(move=>add($('moves'),'+ '+move[1],edit(()=>seq.push(move)),false,seq.length>=max));
    if(key!=='wall')add($('presets'),'✦ 새 조합 추천',edit(()=>{
      const next=bank.slice().sort(()=>Math.random()-.5).slice(0,Math.min(bank.length,max,5));
      if(!next.some(x=>x[0]===bonusMoves[key][0][0]))next[1]=bonusMoves[key][0];
      drafts[idx][key]=next;
    }),true);
    add($('presets'),'기본 순서',edit(()=>drafts[idx][key]=SYLLABUS[idx][key].slice()));
  }
  render();
}
// 넘어진 학생 살펴보기
function sitOut(d) { // 연습실 한쪽에 앉아서 쉰다
  d.out = true; d.fall = 0; clearCorrection(d); d.prank = 0; d.fixing = false; d.helper = false; d.speed = 1.3; d.path = [[0.7 + (d.slot % 3) * 0.4, 5.9]];
  d.onArrive = () => { d.faceY = Math.PI; d.pose = 'sit'; };
}
function checkFall(d) {
  flags.cared = 1;
  const st = d.data, r = rec(st.name), hurt = Math.random() < 0.5; d.fall = 0;
  if (!hurt) { st.sat = clamp(st.sat + 2, 0, 100); return showPanel(`<h2>🩹 ${st.name} 살펴보기</h2><p>${st.name}: "${st.age === 'adult' ? '괜찮아요, 원장님. 조금 미끄러졌어요.' : '괜찮아요, 선생님! 안 아파요.'}"</p><p>다행히 다치지 않았어요. 툭툭 털고 일어납니다.</p>`, [{ label: '다행이다! 다시 수업하자', fn: closePanel }]); }
  if (st.age === 'adult') { sitOut(d); return showPanel(`<h2>🩹 ${st.name} 님 살펴보기</h2><p>${st.name}: "발목이 조금 시큰하네요. 오늘은 옆에서 쉬면서 볼게요."</p><p>어른이라 보호자 연락은 필요 없어요.</p>`, [{ label: '네, 무리하지 마세요', fn: closePanel }]); }
  if (st.age === 'teen') { sitOut(d); r.hurt = true; return showPanel(`<h2>🩹 ${st.name} 살펴보기</h2><p>${st.name}: "발목을 삐끗한 것 같아요…"</p><p>오늘은 옆에서 쉬게 하고, <b>수업이 끝나면 원장실 전화기로 ${parentOf(st)}께 알려 주세요.</b></p>`, [{ label: '옆에서 쉬고 있으렴', fn: closePanel }]); }
  // 유아 · 어린이: 수업 중에 바로 로비의 보호자께 알리고, 보호자와 함께 집에 간다
  const g = dancers.find(x => x.kind === 'guardian' && x.child === st);
  d.out = true; d.pose = 'fall';
  if (!g) { sitOut(d); r.hurt = true; return showPanel(`<h2>🩹 ${st.name} 살펴보기</h2><p>${iga(st.name)} 무릎을 다쳤어요. 보호자가 안 계셔서 옆에서 쉬게 합니다. 수업 뒤 전화로 알려 주세요.</p>`, [{ label: '알겠어요', fn: closePanel }]); }
  showPanel(`<h2>🩹 ${st.name} 살펴보기</h2><p>${st.name}: "선생님… 무릎이 아파요… 😢"</p><p>무릎을 다쳤어요. <b>지금 바로 로비에 계신 ${parentOf(st)}께 알려야 해요.</b></p>`, [{ label: `로비로 나가서 ${parentOf(st)}께 알리기`, fn: () => {
    closePanel();
    goItem({ d: g, x: g.g.position.x, z: g.g.position.z, fn: () => showPanel(`<h2>🛋️ ${st.name} ${parentOf(st)}</h2><p>원장님: "${iga(st.name)} 수업 중에 넘어져서 무릎을 다쳤어요."</p><p>${parentOf(st)}: "${parentOf(st) === '아버지' ? '아이고' : '어머'}, 바로 알려 주셔서 감사합니다. 오늘은 데리고 집에 가서 쉬게 할게요."</p>`, [{ label: '네, 조심히 들어가세요', fn: () => {
      closePanel(); st.sat = clamp(st.sat + 3, 0, 100); S.rep = clamp(S.rep + 0.3, 0, 100); updateHud();
      if (d.st === 'class') goHome(d); // 옷 갈아입고 보호자와 함께 조퇴
      toast(`${iga(st.name)} ${parentOf(st)}와 함께 먼저 집에 가요. 얼른 나으렴!`);
    } }]) });
  } }]);
}
// 누른 자리에서 바로 교정한다. 설명은 성공한 뒤에만 짧게 보여 준다.
let feedbackTimer;
function showFeedback(d, detail, fixed) {
  const el = $('feedback');
  el.textContent = (fixed ? '✦ ' : '') + d.data.name + ' · ' + detail;
  el.className = fixed ? 'corrected' : 'steady';
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { el.className = ''; }, fixed ? 2000 : 950);
}
function clearCorrection(d) {
  d.trouble = 0; d.custom = null; d.mistakeBase = null; d.mistake = null;
  d.assist = d.helper = d.fixing = d.fixShow = false;
}
function applyCorrectionPose(d, bp, name) {
  if (d.mistakeBase !== name || d.basePose !== bp) {
    d.mistakeBase = name; d.basePose = bp;
    d.mistake = pick(MISTAKES[bp]);
    d.custom = { ...POSES[bp] };
    for (const [key, delta] of Object.entries(d.mistake[0])) d.custom[key] += delta * (/^toe|^knee/.test(key)?1.29:1.63);
  }
  if (d.fixShow) d.custom = null;
}
function chooseStudent(list) {
  const candidates = list.filter(d => !d.trouble && !d.path.length && !d.out && !d.fall && !d.prank && MISTAKES[d.pose]);
  // 화면 안에서 실제로 관찰할 수 있는 학생을 우선하고 같은 학생의 연속 실수를 줄인다.
  const visible = candidates.filter(d => {
    d.torso.getWorldPosition(tmpV).project(camera);
    return tmpV.z < 1 && tmpV.z > -1 && Math.abs(tmpV.x) < .79 && Math.abs(tmpV.y) < .7;
  });
  // 앞줄에 가려지지 않은 학생, 가까운 학생을 먼저 고른다.
  const distance=d=>camera.position.distanceToSquared(d.g.position);
  visible.sort((a,b)=>distance(a)-distance(b));
  const pool=visible.slice(0,6).sort(()=>Math.random()-.5);
  pool.sort((a,b)=>Number(a===cur.lastStudent)-Number(b===cur.lastStudent));
  // 학생이 많은 날에는 겹친 뒷줄 대신 실제로 터치할 수 있는 학생에게만 실수를 배정한다.
  for(const d of pool){
    d.head.getWorldPosition(tmpV).project(camera);
    if(pickDancer((tmpV.x+1)*innerWidth/2,(1-tmpV.y)*innerHeight/2)===d)return d;
  }
  // 시선을 돌려 둔 경우에도 학생 찾기로 해당 자리까지 갈 수 있다.
  return pool[0] || candidates.sort((a,b)=>distance(a)-distance(b))[0];
}
const HELP_HOME = [-1.3, -5.5];
function helperHome() {
  const T = teacherNpc; if (!T) return;
  if (T.job) { T.job.helper = T.job.fixing = T.job.fixShow = false; }
  T.job = null; T.helpT = 0; T.pose = 'stand'; T.speed = 2.3; T.path = [HELP_HOME]; T.onArrive = () => { T.faceY = 0; };
}
function updateHelper(dt, list) { // 보조 강사: 자세가 흐트러진 학생에게 걸어가 직접 잡아 준다 (원장과 똑같이)
  const T = teacherNpc, d = T.job;
  if (d) {
    if (d.st !== 'class' || !d.trouble || d.out || !d.helper) return helperHome();
    if (T.path.length) return;                                            // 가는 중
    T.helpT += dt; T.pose = d.cur.dy < -0.3 ? 'helpLow' : 'help';         // 앉아 있으면 허리를 숙인다
    T.faceY = Math.atan2(d.g.position.x - T.g.position.x, d.g.position.z - T.g.position.z);
    d.fixing = true; d.fixShow = T.helpT > 0.35;
    if (T.helpT >= 1.6) { d.fixing = false; d.fixShow = false; d.helper = false; T.job = null; fixStudent(d, true); toast(`🤝 보조 강사가 ${d.data.name}의 자세를 잡아 줬어요.`); helperHome(); T.wait = 5; } // 다음 학생까지는 조금 쉰다 (그동안은 원장이 맡는다)
    return;
  }
  T.wait = (T.wait === undefined ? 3 : T.wait) - dt;
  if (T.wait > 0 || T.path.length) return;
  const tr = list.filter(x => x.assist && x.trouble >= 6 && !x.fixing && !x.out && !x.path.length); // 먼저 원장이 관찰할 시간을 둔다
  if (!tr.length) return;
  const x = tr[0];
  T.job = x; x.helper = true; T.helpT = 0; T.speed = 2.6; T.pose = 'stand';
  const dx = T.g.position.x - x.g.position.x, dz = T.g.position.z - x.g.position.z, l = Math.hypot(dx, dz) || 1;
  T.path = [[x.g.position.x + dx / l * 0.62, x.g.position.z + dz / l * 0.62]]; T.onArrive = null;
}
function fixStudent(d, byHelper) {
  if (!d.trouble || !d.mistake) return;
  const detail = d.mistake[1];
  clearCorrection(d);
  rec(d.data.name).fixed++;
  if (byHelper) stats.helper++;
  else { stats.fixed++;
    if(++cur.chain===3){ S.stars++;updateHud();toast('⭐ 연속 세 번 교정했어요!');cur.chain=0; } showFeedback(d, detail, true); chime(); }
  startLittleMoment(lessonStudents());
  updateLessonControls();
}
// 먼저 육안으로 찾을 시간을 주고, 시간이 지나면 해당 관절을 강조한다.
const needsHint = d => d.trouble >= (flags.quickHint ? 1.4 : 3.4) && !d.fixShow && !d.path.length && !d.out;
function correctionHints(){
  const layer=$('hintRings');
  let n=0;
  if(phase==='class'&&!uiOpen)for(const d of dancers){
    if(!d.mistake || !needsHint(d))continue;
    const key=Object.keys(d.mistake[0])[0];
    let point=d.body;
    if(/^a[lr]/.test(key))point=(key[1]==='l'?d.armL:d.armR).userData.tip;
    else if(/^l[lr]|^toe|^knee/.test(key)){
      const leg=key.startsWith('ll')||key.endsWith('L')?d.legL:d.legR;
      point=key.startsWith('knee')?leg.userData.joint:leg.userData.tip;
    }else if(key!=='dy')point=d.shoulder;
    point.getWorldPosition(tmpV).project(camera);
    if(Math.abs(tmpV.x)>1||Math.abs(tmpV.y)>1||Math.abs(tmpV.z)>1)continue;
    const ring=layer.children[n++]||layer.appendChild(document.createElement('i'));
    ring.student=d;
    ring.style.left=(1+tmpV.x)*50+'%';ring.style.top=(1-tmpV.y)*50+'%';
  }
  while(layer.children.length>n)layer.lastChild.remove();
}
// 버튼을 한 번 누를 때마다 계획표를 한 칸만 진행한다.
function lessonStudents() {
  return studentDancers().filter(d => d.data.cls === cur.idx && !d.out && (d.st === 'ready' || d.st === 'class'));
}
function lessonBlock(list) {
  if (cur.roll) return '출석 확인 중';
  if (cur.rev !== undefined) return '마무리 인사 중';
  if (cur.settle > 0) return list.some(d => d.path.length) ? '자리로 이동 중' : '동작 준비 중';
  const n = list.filter(d => d.trouble > 0).length;
  if (n) return '남은 교정 ' + n + '명';
  if (list.some(d => d.fall > 0 || d.prank > 0 || d.worry)) return '학생을 살펴주세요';
  return '';
}
function updateLessonControls(list = lessonStudents()) {
  const btn = $('nextMove'), blocked = lessonBlock(list);
  const poses = cur.plan[PARTS[cur.part].key], nextPart = PARTS[cur.part+1];
  const next = poses[cur.step+1] || (nextPart && cur.plan[nextPart.key][0]);
  const label = blocked || (cur.ending ? '마무리 인사' : next ?
    (cur.step < 0 ? '첫 동작' : '다음 동작') + ' ▸ ' + next[1] : '마지막 포즈 정하기');
  if (btn.textContent !== label || cur.controlLabel !== label) {
    btn.textContent = cur.controlLabel = label;
    btn.disabled = !!blocked;
    refreshObjective();
  }
  const hideFind = !list.some(needsHint);
  if ($('findStudent').hidden !== hideFind) $('findStudent').hidden = hideFind;
  const count = part => cur.plan[part.key].length;
  const before = PARTS.slice(0,cur.part).reduce((n,p) => n+count(p),0);
  const complete = before + Math.max(0, cur.step + (blocked && !cur.ending ? 0 : 1));
  $('classfill').style.width = 100 * complete / PARTS.reduce((n,p) => n+count(p),0) + '%';
}
$('findStudent').onclick = () => {
  if (uiOpen || phase !== 'class') return;
  const d = lessonStudents().find(needsHint);
  if (!d) return;
  const {x,z} = d.g.position;
  // 매트와 센터는 학생 정면, 벽과 바는 연습실 안쪽에서 바라본다.
  const byWall = PARTS[cur.part].key === 'barre' || d.wallMode === 'wall';
  const angle = byWall ? Math.atan2(-4 - x, -z) : Math.PI + (x < -4 ? -.21 : .21);
  goPoint('studio', x + Math.sin(angle)*2.6, z + Math.cos(angle)*2.6, angle);
  const dest = player.queue.at(-1) || player.dest;
  dest.pitch = cur.part < 2 ? -.43 : -.28;
};
$('nextMove').onclick = () => {
  if (uiOpen || phase !== 'class' || lessonBlock(lessonStudents())) return;
  if (cur.ending) {
    cur.rev = 4.5;
    $('classtxt').textContent = '레베랑스 · 마무리 인사';
    lessonStudents().forEach(d => { d.pose = 'reverence'; d.faceY = Math.PI; });
    playMusic('lullaby'); $('musictxt').textContent = '♪ ' + TRACKS.lullaby.title;
    toast('🙇 학생들: "감사합니다, 선생님!"');
  } else {
    if (cur.step + 1 >= cur.plan[PARTS[cur.part].key].length) {
      flags.partsLed = (flags.partsLed || 0) + 1;
      if (cur.part === PARTS.length - 1) return finishPose();
      setPart(cur.part + 1);
    }
    cur.step++;
    cur.settle = .65;
    cur.incident = false;
  }
  updateLessonControls();
};
function finishPose(){
  const moves=[['crown','왕관 팔로 인사'],['arabesque','아라베스크로 균형 잡기'],['balance','파세로 멈추기']];
  showPanel('<h2>✨ 마지막 포즈 정하기</h2><p>오늘 배운 순서를 마쳤어요. 인사 전에 다 같이 어떤 포즈로 마무리할까요?</p>',moves.map(([id,name])=>({label:name,fn:()=>{
    closePanel();flags.finale=1;cur.ending=true;updateLessonControls();
    studentDancers().filter(d=>d.st==='class'&&d.data.cls===cur.idx&&!d.out).forEach(d=>{
      clearCorrection(d);d.pose=id;d.faceY=Math.PI;
    });
    $('classtxt').textContent='✨ '+name+' · 사진을 남겨 보세요';
  }})));
}
// 사진 찍기: 지금 보이는 장면을 찍어 앨범에 넣는다 (게시판에서 볼 수 있음)
const album = [];
function takePhoto() {
  camera.updateMatrixWorld(true); renderer.render(scene, camera);
  let url = ''; try { const c = document.createElement('canvas'); c.width = 480; c.height = Math.round(480 * innerHeight / innerWidth); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', 0.82); } catch (e) {}
  // 화면 안에 들어온 학생 수
  const ds = studentDancers().filter(d => d.data.cls === cur.idx && d.st === 'class');
  const fv = new THREE.Vector3(); let seen = 0;
  for (const d of ds) { fv.set(d.g.position.x, 0.9 * d.scale, d.g.position.z).project(camera); if (fv.z < 1 && Math.abs(fv.x) < 0.95 && Math.abs(fv.y) < 0.95) seen++; }
  const cap = `${S.day}일차 · ${CLASSES[cur.idx].name} · ${PARTS[cur.part].name} 시간`;
  tone(1200, 0.05, 0.08, 'square'); setTimeout(() => tone(800, 0.08, 0.06, 'square'), 70);
  const first = !flags.photo && seen >= 1; let note = seen ? `학생 ${seen}명이 사진에 담겼어요.` : '학생이 한 명도 안 찍혔어요. 학생 쪽을 보고 찍어 보세요.';
  if (seen >= 3) flags.photo3 = true;
  if (first) { flags.photo = true; const r = seen >= ds.length && ds.length >= 2 ? 1.5 : 1; S.rep = clamp(S.rep + r, 0, 100); note += ` 오늘의 첫 수업 사진이라 학원 소식에 올렸어요. 평판 +${r}`; updateHud(); }
  if (url && seen) { album.unshift({ url, cap }); if (album.length > 8) album.pop(); }
  showPanel(`<h2>📸 찰칵!</h2>${url ? `<div style="background:#fff;padding:10px 10px 6px;border-radius:6px;box-shadow:0 3px 12px rgba(0,0,0,.25);transform:rotate(-1.5deg);margin:6px 8px 14px"><img src="${url}" style="width:100%;display:block;border-radius:2px"><p style="text-align:center;margin:6px 0 0;font-size:14px">${cap}</p></div>` : ''}<p>${note}</p>`, [{ label: '수업 계속하기', fn: closePanel }]);
}
// 벽 스트레칭: 잘하는 학생은 가운데에서 블록 오버스플릿, 나머지는 벽(바 아래)에 엉덩이를 붙이고 다리를 올린다
const blockMeshes = [];
function hideBlocks() { blockMeshes.forEach(b => { b.visible = false; }); }
function wallPlan(d) {
  const st = d.data, c = SPOT.center[d.slot % SPOT.center.length];
  if (st.age !== 'tot' && st.skill >= 20) { // 블록 오버스플릿
    d.wallMode = 'block';
    let b = blockMeshes.find(x => !x.visible);
    if (!b) { b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.15), M(0x9b7fe0)); scene.add(b); blockMeshes.push(b); }
    b.visible = true; b.position.set(c[0] - 0.06 * d.scale, 0.06, c[1] - 0.72 * d.scale); // 앞발이 닿는 자리
    return [c[0], c[1], Math.PI];
  }
  const i = cur.wallN++;
  if (i < WALL_BARRE.length) { d.wallMode = 'wall'; const w = WALL_BARRE[i]; return [w[0] - w[3] * 0.24, w[1] - w[4] * 0.24, Math.atan2(-w[3], -w[4])]; } // 벽을 보고 눕는다
  d.wallMode = 'floor'; return [c[0], c[1], Math.PI]; // 벽 자리가 모자라면 바닥에서 다리 벌리기
}
function explainOrder() {
  const part = PARTS[cur.part], ps = cur.plan[part.key];
  const sequence = ps.map((p,i) => i === cur.step ? '<b>' + p[1] + '</b>' : p[1]).join(' → ');
  showPanel('<h2>📋 ' + part.name + ' 순서 설명</h2><p>' + sequence + '</p>', [
    { label: '학생들과 순서 확인하기', fn: () => {
      closePanel();
      if (cur.explained[cur.part]) return;
      flags.explains = (flags.explains || 0) + 1; cur.explained[cur.part] = true;
      lessonStudents().forEach(d => { d.data.skill = Math.round((d.data.skill + 0.4 * d.data.talent) * 10) / 10; });
      toast('✨ 순서를 함께 확인했어요. 학생들의 실력이 조금 늘었어요.'); chime(); updateHud();
    } }
  ]);
}
function updateClass(dt) {
  if (cur.roll) { // 출석 부르는 동안은 수업 시간이 흐르지 않는다
    const r = cur.roll; r.t -= dt;
    if (r.t <= 0) {
      r.i++; r.t = r.gap;
      if (r.i >= r.list.length) {
        r.list.forEach(d => { d.pose = 'stand'; }); cur.roll = null;
        const ab = inClass(cur.idx).filter(x => absent.has(x.name)).map(x => x.name);
        toast(`📋 출석 ${r.list.length}명${ab.length ? ' · 결석 ' + ab.join(', ') : ' · 전원 출석!'}`);
        updateLessonControls();
      } else { const d = r.list[r.i]; r.list.forEach(x => { x.pose = x === d ? 'hand' : 'stand'; }); tone(520 + (r.i % 5) * 40, 0.12, 0.05, 'sine'); $('classtxt').textContent = `📋 출석 · "${d.data.name}!" — "네!"`; }
    }
    return;
  }
  if (cur.rev !== undefined) { cur.rev -= dt; if (cur.rev <= 0) endClass(); return; }
  if (cur.ending) return;
  const part = PARTS[cur.part], key = part.key, ps = cur.plan[key];
  if (cur.step < 0) {
    $('classtxt').textContent = part.icon + ' ' + part.name + ' · 수업 준비';
    updateLessonControls();
    return;
  }
  const pose = ps[cur.step];
  const list = studentDancers().filter(d => d.data.cls === cur.idx && (d.st === 'ready' || d.st === 'class'));
  const header = part.icon + ' ' + part.name + '  ·  ' + (cur.step+1) + ' / ' + ps.length;
  const label = $('classtxt');
  if (!label.firstElementChild || label.firstElementChild.textContent !== header || label.lastElementChild.textContent !== pose[1]) {
    const meta = document.createElement('small'), move = document.createElement('strong');
    meta.textContent = header; move.textContent = pose[1]; label.replaceChildren(meta, move);
  }
  const mk = CLASS_MUSIC[cur.idx][key === 'wall' ? 'mat' : key];
  if(music.key!==mk)playMusic(mk);
  $('musictxt').textContent = '♪ ' + TRACKS[mk].title;
  for (const d of list) {
    if (d.st === 'ready') { d.st = 'class'; d.partAt = -1; rec(d.data.name).attended = true; }
    if (d.out) continue; // 다쳐서 쉬는 중
    if (d.partAt !== cur.part) { // 다음 자리로 이동
      d.partAt = cur.part; d.speed = 2.8; const off = 0.36 * d.scale + 0.04; // 바에서는 손이 닿을 만큼만 떨어져 선다
      let sp;
      if (key === 'wall') sp = wallPlan(d);
      else { d.wallMode = ''; const sp0 = SPOT[key][d.slot % SPOT[key].length]; sp = key === 'barre' ? [sp0[0] + sp0[3] * off, sp0[1] + sp0[4] * off, sp0[2]] : sp0; }
      const mm = key === 'wall' ? matMeshes[d.slot] : null;
      if (mm && mm.visible && !mm.userData.piled) { // 자기 매트를 들고 가서 더미에 쌓고, 그다음 스트레칭 자리로 간다
        const k = cur.pileN++, px = -0.3 - Math.floor(k / 6) * 1.9, lvl = k % 6; d.carry = mm; // 더미 하나에 6장까지만 (너무 높지 않게)
        d.path = [[px, -5.4]];
        d.onArrive = () => { mm.position.set(px, 0.02 + lvl * 0.036, -6.4); mm.rotation.set(0, Math.PI / 2, 0); mm.userData.piled = true; d.carry = null; d.path = [sp]; };
      } else if (Math.hypot(sp[0] - d.g.position.x, sp[1] - d.g.position.z) > 0.1) d.path = [sp];
      d.faceY = sp[2] !== undefined ? sp[2] : FACE[key]; clearCorrection(d);
    }
    if (d.carry) { const a = d.g.rotation.y; d.carry.position.set(d.g.position.x + Math.cos(a) * 0.28, 0.72 * d.scale, d.g.position.z - Math.sin(a) * 0.28); d.carry.rotation.set(0, a, Math.PI / 2); } // 매트를 옆구리에 끼고 걷는다
    if (d.path.length) continue;
    const bp = key !== 'wall' ? pose[0] : d.wallMode === 'block' ? (pose[0] === 'wall_legs' ? 'split' : 'oversplit') : d.wallMode === 'floor' ? (pose[0] === 'wall_legs' ? 'sit' : 'straddle') : pose[0]; // 학생마다 다른 스트레칭
    if(d.worry){d.pose='sit';continue;}
    if (d.fall > 0) { // 넘어져 있음: 살펴보지 않으면 혼자 일어난다
      d.fall -= dt; d.pose = 'fall';
      if (d.fall <= 0) { d.fall = 0; d.data.sat = clamp(d.data.sat - 5, 0, 100); toast(`😢 ${iga(d.data.name)} 혼자 일어났어요. 선생님이 봐 주지 않아 서운해해요.`); }
      continue;
    }
    if (d.prank > 0) { // 장난치는 중: 말리지 않으면 친구들이 방해받는다
      d.prank -= dt;
      d.pose = key==='mat'?'sit':key==='wall'?bp:key==='barre'?'b_plie':'stand';
      if (d.prank <= 0) { d.prank = 0; list.forEach(o => { if (o !== d) o.data.sat = clamp(o.data.sat - 1, 0, 100); }); toast(`😮‍💨 ${d.data.name}의 장난 때문에 친구들이 집중을 못 했어요.`); }
      continue;
    }
    d.pose = bp; // 실수 중에도 점프·회전은 같은 박자로 이어간다.
    if (d.trouble > 0) {
      // 경과 시간은 힌트와 보조 강사에만 쓰고, 교정 전에는 자세를 유지한다.
      d.trouble += dt;
      applyCorrectionPose(d, bp, pose[1]);
    }
  }
  const active = list.filter(d => !d.out);
  if (cur.settle > 0 && !active.some(d => d.path.length)) {
    cur.settle = Math.max(0, cur.settle - dt);
    if (!cur.settle) {
      // 한 동작에서 실수를 한 번만 배정한다. 보조 강사는 두 번째 학생만 맡는다.
      const count = active.length >= 5 && (teacherNpc || Math.random() < .4) ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const student = chooseStudent(active);
        if (!student) break;
        cur.lastStudent = student;
        student.assist = i > 0;
        student.trouble = dt;
        applyCorrectionPose(student, student.pose, pose[1]);
      }
      startLittleMoment(active);
    }
  }
  if (teacherNpc) updateHelper(dt, active);
  updateLessonControls(active);
  if (cur.incident || !active.some(d => d.trouble > 0)) return;
  fallTimer -= dt;
  if (fallTimer <= 0) {
    fallTimer = rand(26, 45);
    const cand = key === 'mat' || key === 'wall' ? [] : list.filter(d => !d.out && !d.fall && !d.prank && !d.trouble && !d.path.length); // 앉아 있는 매트 시간엔 넘어지지 않는다
    if (cand.length && Math.random() < 0.6) { const d = pick(cand); cur.incident = true; d.fall = 12; toast(`😵 쿵! ${d.data.age === 'adult' ? d.data.name + ' 님이' : iga(d.data.name)} 넘어졌어요! 빨리 살펴봐 주세요.`); tone(140, 0.25, 0.12, 'sine'); }
  }
  prankTimer -= dt;
  if (!cur.incident && prankTimer <= 0) {
    prankTimer = rand(14, 24);
    const cand = list.filter(d => d.data.age !== 'adult' && !d.fall && !d.prank && !d.trouble && !d.path.length && !d.out);
    if(cand.length){
      const d=pick(cand);
      if(Math.random()<naughtyOf(d.data)*2.4)startMischief(d,key,list);
    }
  }
}
function endClass() {
  stopMusic(); $('classbar').style.display = 'none'; portable.visible = false; helperHome(); hideBlocks();
  classView(false); $('feedback').className = '';
  const j = cur.idx; done.add(j); phase = 'prep';
  studentDancers().filter(d => d.data.cls === j && (d.st === 'class' || d.st === 'ready' || d.st === 'toStudio')).forEach(goHome);
  cur = null; toast(`👋 ${CLASSES[j].name} 수업 끝! 옷 갈아입고 집에 가요.`);
  if(nextClass()<0 && care.data().slot<2 && (!care.data().rx||care.data().taken.includes(1))){
    care.advance(2);setClock(3);updateHud();save();
  }
  refreshObjective();
  const att = inClass(j).filter(x => today[x.name] && today[x.name].attended);
  if (att.length >= 2) showPanel(`<h2>⭐ 오늘의 스타</h2><p>${CLASSES[j].name}에서 오늘 가장 열심히 한 학생에게 칭찬 스티커를 줄까요?</p>`, att.map(x => ({
    label: `${x.name}에게 스티커 주기`, small: `교정 ${today[x.name].fixed}회 · 실력 ${x.skill}`,
    fn: () => { closePanel(); x.sat = clamp(x.sat + 8, 0, 100); x.skill = Math.round((x.skill + 0.5) * 10) / 10; toast(`⭐ ${iga(x.name)} 스티커를 받고 활짝 웃어요! 만족도 +8`); chime(); },
  })));
}
function endDay() {
  if (phase !== 'sleep') return;
  stopMusic(); $('classbar').style.display = 'none'; phase = 'summary';
  const healthReport=care.finish(), covered=S.cover;
  delete S.cover;delete S.atHome;delete S.routine;
  const rows = [], quit = [], mult = 1 + (S.up.mirror ? 0.2 : 0) + (S.up.piano ? 0.2 : 0);
  let attended = 0; const toldOn = [], ignored = [], untold = [];
  for (const s of S.students) {
    const r = today[s.name]; if (!r || !r.attended) continue; attended++;
    if (r.hurt && !r.toldHurt) { untold.push(s.name); s.sat = clamp(s.sat - 4, 0, 100); }
    if (r.prank) { if (r.called) toldOn.push(s.name); else { ignored.push(s.name); s.naughty = Math.min(0.6, Math.round((naughtyOf(s) + 0.1) * 100) / 100); } }
    s.skill = Math.round((s.skill + (1.5 + r.fixed * (flags.fixBoost ? 3 : 1.5)) * s.talent * mult) * 10) / 10;
    s.sat = clamp(s.sat + 1 + r.fixed * 4 + (S.up.floor ? 2 : 0) + (8 - S.tuition), 0, 100);
  }
  const promo = [];
  for (const st of S.students) { const up = st.cls + 1; if (PROMOTE[st.cls] !== undefined && st.skill >= PROMOTE[st.cls] && inClass(up).length < perClass()) { st.cls = up; promo.push(`${st.name} → ${CLASSES[up].name}`); } }
  const income = Math.round(attended * S.tuition * tierMult()), expense = RENT + (S.up.teacher ? TEACHER_PAY : 0);
  const departures=[],anniversaries=[];
  for(const s of S.students){
    const n=S.day-(s.enrolledDay??S.day)+1;
    if(n%365===0)anniversaries.push(s.name+' '+n/365+'주년');
  }
  // 자신에게 맞는 기간만큼 다닌 뒤 개인 사정으로 그만두기도 한다.
  // 장기 등록 학생은 만족도가 유지되는 동안 1~2년까지 안정적으로 다닌다.
  if(!flags.closed&&S.students.length>4&&S.day%7===0){
    const movable=S.students.filter(s=>{
      const tenure=S.day-(s.enrolledDay??S.day)+1;
      const group=hashName(s.name+'등록')%6;
      const minimum=group===0?731:group===1?366:7+hashName(s.name)%24;
      return tenure>=minimum&&s.sat>=15;
    });
    if(movable.length&&Math.random()<(S.students.length>20 ? .81:.38)){
      const leaving=pick(movable);
      const reason=pick(leaving.age==='adult'?['근무 시간이 바뀌어','이사를 가게 돼','일정이 맞지 않아']:['이사를 가게 돼','다른 활동과 시간이 겹쳐','가족 일정이 바뀌어']);
      departures.push(iga(leaving.name)+' '+reason+' 이번 주까지만 다니기로 했어요. · '+tenureText(leaving));
      S.students.splice(S.students.indexOf(leaving),1);
    }
  }
  S.students = S.students.filter(s => { if (s.sat < 15) { quit.push(s.name); return false; } return true; });
  const n = S.students.length, avgSat = n ? S.students.reduce((a, s) => a + s.sat, 0) / n : 50, avgSkill = n ? S.students.reduce((a, s) => a + s.skill, 0) / n : 0;
  let dRep = attended ? (avgSat - 55) / 8 + avgSkill / 40 : flags.closed ? 0 : -1; dRep -= quit.length * 3;
  // 요일 행사
  const today7 = dow(), weekly = [], came = S.students.filter(x => today[x.name] && today[x.name].attended);
  departures.forEach(msg=>weekly.push('💌 '+msg));
  if(anniversaries.length){S.stars+=anniversaries.length*3;weekly.push('🌷 함께한 날을 축하해요! '+anniversaries.join(' · ')+' · ⭐ +'+anniversaries.length*3);}
  if (flags.closed) { all(x => { x.sat = clamp(x.sat + 1, 0, 100); }); weekly.push('🛌 <b>휴무일</b>: 모두 푹 쉬었어요. 전원 만족도 +1'); }
  else if (came.length) {
    if (today7 === 2) { came.forEach(x => { x.sat = clamp(x.sat + 2, 0, 100); }); weekly.push('🍪 <b>수요일 간식 데이</b>: 오늘 온 학생들의 만족도 +2'); }
    if (today7 === 4) { const b = came.reduce((a, x) => (today[x.name].fixed - today[x.name].missed) + x.sat / 100 > (today[a.name].fixed - today[a.name].missed) + a.sat / 100 ? x : a); b.sat = clamp(b.sat + 6, 0, 100); S.stars = (S.stars || 0) + 1; weekly.push(`🏅 <b>주간 우수 학생</b>: ${b.name}! 상장을 받고 활짝 웃어요. 만족도 +6 · ⭐+1`); }
    if (today7 === 5) { const good = stats.missed === 0; dRep += good ? 1.5 : -0.5; weekly.push(good ? '👨‍👩‍👧 <b>토요 공개 수업</b> · 학부모들이 감탄했어요. 평판 +1.5' : '👨‍👩‍👧 <b>토요 공개 수업</b> · 평판 -0.5'); }
  }
  let contest = '';
  if (S.day % 5 === 0 && n) {
    const best = S.students.reduce((a, s) => s.skill > a.skill ? s : a), need = 15 + S.trophies * 14;
    if (best.skill + (flags.contestBonus || 0) >= need) { const prize = 100 + S.trophies * 50; S.trophies++; S.money += prize; dRep += 8; contest = `<p>🏆 <b>콩쿠르 결과</b>: ${best.name} 학생이 입상했습니다! 상금 +${prize}만원, 평판 +8</p>`; }
    else contest = `<p>🎀 <b>콩쿠르 결과</b>: ${best.name} 학생이 출전했지만 입상하지 못했어요. (무대 점수 ${Math.round((best.skill + (flags.contestBonus || 0)) * 10) / 10} / 필요 ${need})</p>`;
  }
  S.money += income - expense; S.rep = clamp(S.rep + dRep, 0, 100);
  rows.push(['운영한 반', `${stats.classes}개 반 · 출석 ${attended}명`], ['수강료 수입', `+${income}만원`], ['임대료' + (S.up.teacher ? ' · 강사 급여' : ''), `-${expense}만원`]);
  if (stats.classes) rows.push(['내가 교정한 자세', `${stats.fixed}회`], ...(S.up.teacher ? [['보조 강사가 교정', `${stats.helper}회`]] : []));
  rows.push(['평균 만족도', Math.round(avgSat)], ['평균 실력', avgSkill.toFixed(1)], ['평판 변화', (dRep >= 0 ? '+' : '') + dRep.toFixed(1)]);
  if (untold.length) S.rep = clamp(S.rep - 0.5 * untold.length, 0, 100);
  let extra = weekly.map(w => `<p>${w}</p>`).join('') + (untold.length ? `<p>🩹 넘어져 다친 <b>${untold.join(', ')}</b> 학생의 보호자께 연락하지 않았어요. 만족도와 평판이 떨어졌어요.</p>` : '') + (toldOn.length ? `<p>📞 장난친 <b>${toldOn.join(', ')}</b> 학생은 보호자께 연락했어요. 앞으로 장난이 줄 거예요.</p>` : '') + (ignored.length ? `<p>😜 <b>${ignored.join(', ')}</b> 학생이 장난을 쳤는데 연락하지 않았어요. 장난이 더 늘 수 있어요.</p>` : '') + (promo.length ? `<p>🎓 <b>승급!</b> 실력이 올라 반을 옮겨요: ${promo.join(', ')}</p>` : '') + contest + (quit.length ? `<p>😢 만족도가 낮아 <b>${quit.join(', ')}</b> 학생이 그만뒀어요.</p>` : '');
  if(covered)extra='<p>🩰 강사가 '+covered.groups+'개 반, '+covered.count+'명의 수업을 맡았어요.</p>'+extra;
  if(healthReport)extra='<p>🌿 '+healthReport+'</p>'+extra;
  if (S.day % 5 === 4 && n) extra += '<p>📣 내일은 <b>콩쿠르</b>가 열립니다!</p>';
  const next = () => {
    S.day++; S.morning=true;
    if (updatePending) { location.reload();return; }
    wakeUp();
  };
  if (S.money < -100) {
    showPanel(`<h2>💸 파산…</h2><p>빚이 100만원을 넘어 학원 문을 닫게 되었습니다. ${S.day}일 동안 수고하셨어요.</p>`, [{ label: '처음부터 다시 시작', fn: () => begin(newState()) }]);
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    return;
  }
  if (S.rep >= 100 && !S.won) { S.won = true; extra += '<p>🌟 <b>축하합니다! 평판 100을 달성해 명문 발레학원이 되었습니다!</b> 계속 운영할 수 있어요.</p>'; }
  // 마감 창에서 게임을 꺼도 이미 정산한 하루가 다시 시작되지 않는다.
  updateHud(); save({...S,day:S.day+1,morning:true});
  showPanel(`<h2>🌙 ${S.day}일차 (${DOW[dow()]}요일) 마감</h2><table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>${extra}<p>현재 자금 <b>${Math.round(S.money)}만원</b></p>`,
    [{ label: '다음 날 아침으로', fn: next }]);
}
// ───────── 원장실 업무: 컴퓨터 · 전화기 · 책장 · 게시판 · 트로피 장식장 ─────────
let flags = {}; // 오늘 이미 한 일 (하루 1번짜리)
const officeGo = (x, z, fn) => () => { closePanel(); goItem({ x, z, fn }); };
const bestStudent = () => S.students.length ? S.students.reduce((a, x) => x.skill > a.skill ? x : a) : null;
function openOffice() {
  showPanel('<h2>🏢 원장실</h2><p>무슨 일을 할까요? 고르면 그 자리로 걸어가요.</p>', [
    { label: '🖥️ 컴퓨터', small: '시설 투자 · 광고 · 수강료', fn: officeGo(8, -6.2, openPC) },
    { label: '📞 전화기', small: hurtList().length ? `🩹 넘어져 다친 학생 ${hurtList().length}명 — 보호자께 연락하기` : prankList().length ? `😜 오늘 장난친 학생 ${prankList().length}명 — 보호자께 연락하기` : flags.phone ? '오늘은 이미 통화했어요' : '학부모 상담 전화 · 홍보 전화 (하루 1번)', disabled: !!flags.phone && !prankList().length && !hurtList().length, fn: officeGo(8.65, -6.2, openPhone) },
    { label: '📚 책장', small: flags.book ? '오늘은 이미 읽었어요' : '책을 읽고 오늘 수업 효과 올리기 (하루 1번)', disabled: !!flags.book, fn: officeGo(9.7, -3.3, openBooks) },
    { label: '📌 게시판', small: '학생 기록부 · 발표회 열기', fn: officeGo(6.2, -3.3, openBoard) },
    { label: '🏆 트로피 장식장', small: '콩쿠르 정보 · 특훈', fn: officeGo(9.68, -5.75, openCabinet) },
    { label: S.curtainClosed ? '🪟 창문 커튼 걷기' : '🪟 창문 커튼 치기', small: S.curtainClosed ? '지금은 쳐져 있어요' : '지금은 걷혀 있어요', fn: officeGo(8, -5.6, () => { S.curtainClosed = !S.curtainClosed; setCurtain(); save(); toast(S.curtainClosed ? '커튼을 쳤어요.' : '커튼을 걷었어요. 창밖이 보여요.'); }) },
    { label: '원장실 나가기', sub: true, fn: closePanel },
  ]);
}
// 통화는 상대와 상황에 맞는 말풍선으로만 진행한다.
function phoneScene(s,kind){
  const ad=kind==='ad',adult=s?.age==='adult',name=s?.name||'',r=today[name]||{};
  const who=ad?'학교 담당자':adult?name+' 님':name+' '+parentOf(s);
  const father=!ad&&!adult&&parentOf(s)==='아버지';
  const voice=(hashName(name+'통화')+S.day)%3;
  const intro=ad?'안녕하세요. 학교 행정실입니다.':adult?'네, 원장님. 전화 주셨네요.':
    [ '네, 원장님. 안녕하세요.', '여보세요? 네, 통화 괜찮습니다.', '네, 안녕하세요. 무슨 일이세요?' ][voice];
  const greet=ad?'안녕하세요, 동네 발레학원입니다.':adult?name+' 님, 안녕하세요. 발레학원 원장입니다.':
    (father?'아버님':'어머님')+', 안녕하세요. 발레학원 원장입니다.';
  const bubbles=[[true,greet],[false,intro]];
  const title='<h2>📞 '+who+'</h2>';
  function display(buttons){
    showPanel(title+'<div class="talk"></div>',buttons);
    const list=$('panel').querySelector('.talk');
    for(const [mine,words] of bubbles){
      const el=document.createElement('section'), label=document.createElement('b'),p=document.createElement('p');
      if(mine)el.className='mine';
      label.textContent=mine?'원장님':who;p.textContent=words;el.append(label,p);list.append(el);
    }
    if(bubbles.length>2)$('panel').scrollTop=$('panel').scrollHeight;
  }
  let options;
  if(kind==='prank'){
    const action=r.behavior||'친구에게 자꾸 장난을 걸었어요';
    const repeat=r.prank>1?' 비슷한 일이 오늘만 '+r.prank+'번 있었어요.':'';
    const reply=father?[
      '아, 그랬군요. 죄송합니다. 저녁에 제가 따로 이야기해 볼게요.',
      '수업에 방해가 됐겠네요. 집에서도 차례를 지키기로 약속하겠습니다.',
      '말씀해 주셔서 감사합니다. 어떤 상황이었는지 아이 얘기도 들어 보겠습니다.'
    ]:[
      '아, 네. 죄송해요, 선생님. 오늘 집에 오면 꼭 얘기해 볼게요.',
      '친구가 불편했겠어요. 다음 시간에는 그러지 않도록 같이 약속할게요.',
      '알려 주셔서 감사해요. 집에서도 수업 시간에 지킬 약속을 한번 짚어 볼게요.'
    ];
    options=[
      ['차분히 상황 설명하기','오늘 '+iga(name)+' '+action+'.'+repeat+' 수업 중에는 지금 하는 동작에 집중하자고 집에서도 이야기해 주실 수 있을까요?',reply[voice],'감사합니다. 저도 다음 시간에 시작 전에 한 번 더 이야기할게요.'],
      ['함께 방법 찾기','오늘 '+iga(name)+' '+action+'.'+repeat+' 다음엔 앞줄에서 같이 해 볼까 하는데, 집에서는 어떻게 하면 집중을 잘하나요?',
        ['할 일을 하나씩 알려 주면 잘 따라가요. 앞줄에 서 보는 것도 좋겠습니다.','먼저 시범을 보여 주시면 금방 집중하더라고요. 집에서도 얘기해 둘게요.','역할을 맡겨 주시면 꽤 열심히 해요. 수업 준비를 조금 도와보면 어떨까요?'][voice],
        ['그럼 한 동작씩 나눠서 해 볼게요. 감사합니다.','좋아요. 다음엔 제가 먼저 보여 줄게요.','좋은 생각이에요. 매트 정리부터 부탁해 볼게요.'][voice]]
    ];
  }else if(kind==='hurt'){
    const part=s.age==='teen'?'발목을 삐끗해서':'무릎을 다쳐서';
    options=[['넘어진 상황 전하기','오늘 '+iga(name)+' 연습하다 넘어졌어요. '+part+' 수업은 멈추고 옆에서 쉬게 했어요. 상태를 같이 확인해 주시겠어요?',
      ['네, 지금 데리러 가겠습니다. 도착하면 다시 연락드릴게요.','많이 놀랐겠네요. 제가 가서 확인할게요. 곁에 계셔 주셔서 감사합니다.','네, 알려 주셔서 감사합니다. 아이 상태부터 살펴볼게요.'][voice],'네. 오시면 오늘 있었던 일을 자세히 말씀드릴게요.']];
  }else if(ad){
    options=[['체험 수업 안내하기','발레 체험 수업 안내문을 보내 드려도 될까요?','일정과 대상 연령을 적어서 보내 주세요. 확인해 보겠습니다.','네, 이번 주 일정과 함께 보내 드릴게요. 감사합니다.']];
  }else if(adult){
    options=[['요즘 수업은 어떤지 묻기','요즘 수업 속도는 어떠세요? 더 연습해 보고 싶은 동작이 있으신가요?',
      ['회전할 때 시선 두는 게 어려워요. 한 번 더 해 보고 싶어요.','속도는 괜찮아요. 마무리 스트레칭 시간이 조금 더 길었으면 좋겠어요.','바에서 균형 잡는 걸 더 연습해 보고 싶어요.'][voice],'좋아요. 다음 수업 준비할 때 참고할게요. 감사합니다.']];
  }else{
    options=[['학원 생활 이야기하기','요즘 '+iga(name)+' 집에서 발레 수업 얘기를 좀 하나요?',
      ['거실에서 연습하느라 바빠요. 요즘은 턴이 제일 재미있답니다.','집에서도 음악만 나오면 팔부터 둥글게 만들어요.','친구들이랑 같이 연습하는 시간이 좋대요. 신경 써 주셔서 감사합니다.'][voice],
      '그렇군요. 다음 시간에도 즐겁게 연습할 수 있게 도와줄게요.']];
  }
  display([...options.map(([label,request,answer,last])=>({label,fn:()=>{
    bubbles.push([true,request],[false,answer],[true,last]);
    if(kind==='prank'){r.called=true;s.naughty=Math.round(naughtyOf(s)*40)/100;}
    else if(kind==='hurt'){r.toldHurt=true;s.sat=clamp(s.sat+3,0,100);}
    else{flags.phone=true;if(ad)S.promo=1;else s.sat=clamp(s.sat+6,0,100);}
    save();updateHud();
    display([{label:'통화 마치기',fn:openPhone},{label:'전화 내려놓기',sub:true,fn:closePanel}]);
  }})),{label:'나중에 다시 전화하기',sub:true,fn:openPhone}]);
}
function openPhone(){
  const btns=[];
  const contact=(x,kind,label,small)=>({label,small,fn:()=>phoneScene(x,kind)});
  for(const x of hurtList())btns.push(contact(x,'hurt','🩹 '+x.name+' '+parentOf(x)+'께 넘어진 일 알리기','당일 연락'));
  for(const x of prankList())btns.push(contact(x,'prank','💬 '+x.name+' '+parentOf(x)+'께 장난친 일 알리기','수업 중 장난 '+today[x.name].prank+'번'));
  btns.push({label:'전화 내려놓기',sub:true,fn:openOffice});
  if(!flags.phone){
    btns.push(contact(null,'ad','📣 학교에 홍보 전화','상담 한 팀 추가'));
    for(const x of S.students)btns.push(contact(x,'check',x.name+(x.age==='adult'?' 님': ' '+parentOf(x))+'께 안부 전화',CLASSES[x.cls].name+' · 만족도 '+Math.round(x.sat)));
  }
  showPanel('<h2>📞 전화기</h2><p>장난과 부상 연락은 언제든 할 수 있어요. 안부와 홍보 전화는 하루 한 통이에요.</p>',btns);
  $('panel').scrollTop=0;
}
function openBooks() {
  const read = (msg, f) => () => { flags.book = true; f(); closePanel(); toast(msg); updateHud(); save(); chime(); };
  showPanel('<h2>📚 책장</h2><p>하루에 한 권만 읽을 수 있어요. 어떤 책을 읽을까요?</p>', [
    { label: '『발레 교수법』', small: '오늘 자세 교정 효과 2배', fn: read('📖 교수법을 공부했어요. 오늘 자세 교정 효과 2배!', () => { flags.fixBoost = true; }) },
    { label: '『아이들의 마음』', small: '오늘은 교정이 필요한 곳을 더 빨리 표시해 줘요', fn: read('📖 오늘은 학생들의 자세가 더 빨리 눈에 들어와요.', () => { flags.quickHint = true; }) },
    { label: '『발레의 역사』', small: '평판 +1', fn: read('📖 교양이 쌓였어요. 평판 +1', () => { S.rep = clamp(S.rep + 1, 0, 100); }) },
    { label: '돌아가기', sub: true, fn: openOffice },
  ]);
}
function openAlbum() {
  showPanel(`<h2>📸 수업 사진 앨범</h2>${album.length ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + album.map(p => `<div style="background:#fff;padding:6px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.2)"><img src="${p.url}" style="width:100%;display:block"><small>${p.cap}</small></div>`).join('') + '</div>' : '<p>아직 찍은 사진이 없어요. 수업 중에 📸 사진 찍기를 눌러 보세요.</p>'}<p><small>앨범은 게임을 켜 둔 동안만 보관돼요.</small></p>`, [{ label: '돌아가기', sub: true, fn: openBoard }]);
}
function tenureText(s){
  const n=Math.max(1,S.day-(s.enrolledDay??S.day)+1);
  return (s.sinceMigration?'기록 시작 후 ':'등록 ')+(n>=365?Math.floor(n/365)+'년 '+n%365+'일':n+'일째');
}
function openBoard() {
  const rows = S.students.map(x => { const need = PROMOTE[x.cls]; return `<tr><td>${CLASSES[x.cls].name[0]}반 · ${x.name} (${AGES[x.age].label})<br><small>${tenureText(x)}</small></td><td>실력 ${x.skill}${need !== undefined ? ' / 승급 ' + need : ''} · 만족 ${Math.round(x.sat)}</td></tr>`; }).join('');
  const wait = 4 - (S.day - (S.lastRecital === undefined ? -99 : S.lastRecital));
  showPanel(`<h2>📌 게시판</h2><p><b>학생 기록부</b></p>${rows ? `<table>${rows}</table>` : '<p>아직 학생이 없어요.</p>'}`, [
    { label: '🎭 발표회 열기 (준비비 40만원)', small: S.students.length < 3 ? '학생이 3명 이상 필요해요' : wait > 0 ? `다음 발표회까지 ${wait}일 남았어요` : '입장권 수입과 평판을 얻어요', disabled: S.students.length < 3 || wait > 0 || S.money < 40, fn: recital },
    { label: '🎓 발레단 입단 오디션 보내기', small: inClass(2).some(x => x.skill >= 60) ? 'C반에서 실력이 가장 높은 학생이 무대에서 독무를 춰요' : 'C반(전공)에 실력 60 이상인 학생이 있어야 해요', disabled: !inClass(2).some(x => x.skill >= 60), fn: audition },
    { label: `📸 수업 사진 앨범 (${album.length}장)`, fn: openAlbum },
    { label: '돌아가기', sub: true, fn: openOffice },
  ]);
}
// ───────── 무대 공연: 객석에서 지켜보며 알맞은 때에 큐 사인을 준다 ─────────
const STAGE_SEQ = [['stand', 2.5, '입장 · 인사'], ['releve', 3, '포르 드 브라'], ['arabesque', 3.2, '아라베스크'], ['saute', 3, '소테'], ['pirouette', 3.2, '피루엣'], ['jete', 2.6, '그랑 주테'], ['reverence', 3.5, '레베랑스']];
const CHOREO_MOVES = [['releve', '포르 드 브라', 1], ['b_plie', '플리에', 1], ['saute', '소테 점프', 1], ['arabesque', '아라베스크', 2], ['pirouette', '피루엣', 3], ['jete', '그랑 주테', 3]]; // [자세, 이름, 난이도]
let stage = null;
function applause() { // 박수 소리
  if (!ensureAudio()) return;
  const len = Math.floor(actx.sampleRate * 3), buf = actx.createBuffer(1, len, actx.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) { const t = i / len; ch[i] = (Math.random() * 2 - 1) * (Math.random() < 0.2 ? 1 : 0.2) * Math.min(1, t * 10) * (1 - t); }
  const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = 0.3; src.buffer = buf; src.connect(g).connect(actx.destination); src.start();
}
function startStage(kind, cb, solo, seq) {
  closePanel(); stopMusic();
  classView(false);
  const perf = solo ? solo : kind === 'contest' ? [bestStudent()] : S.students.slice().sort((a, b) => b.skill - a.skill).slice(0, 15); // 발표회는 실력순 15명까지 무대에
  const sq = seq || STAGE_SEQ, len = sq.reduce((a, x) => a + x[1], 0);
  stage = { kind, cb, seq: sq, len, cues: [len * 0.21, len * 0.5, len * 0.76], t: -2.2, hits: 0, cue: -1, cueOpen: false, cueDone: {}, ds: [],
    back: { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch, phase, sky: scene.background.getHex(), obj: $('objective').textContent } };
  perf.forEach((st, i) => {
    const d = makeDancer(st.color, AGES[st.age].scale, hashName(st.name), st.name, st.boy ? { boy: true } : {}); d.kind = 'stage'; d.data = st; setOutfit(d, true);
    const row = Math.floor(i / 5), n = Math.min(5, perf.length - row * 5);
    d.home = [SX + ((i % 5) - (n - 1) / 2) * 2.1, SZ - 0.4 - row * 1.7];
    d.g.position.set(d.home[0] + (i % 2 ? 9 : -9), 0.8, d.home[1]); d.path = [d.home]; d.speed = 4; d.faceY = 0; // 양쪽 커튼 뒤에서 입장
    stage.ds.push(d);
  });
  theater.visible = true; judges.visible = kind !== 'recital'; for (const k in stageSigns) stageSigns[k].visible = k === kind;
  scene.background.set(0x140a12);
  phase = 'stage'; player.dest = null; player.queue = []; player.x = SX; player.z = SZ + 5.85; player.yaw = 0; player.pitch = 0.0;
  $('classbar').style.display = 'block'; $('classfill').style.width = '0%';
  setObjective(kind === 'audition' ? `🎓 발레단 입단 오디션 · ${perf[0].name}의 독무 · ✨ 버튼이 뜨면 눌러서 큐 사인을 주세요` : kind === 'contest' ? `🏆 콩쿠르 무대 · ${perf[0].name}의 독무 · ✨ 버튼이 뜨면 눌러서 큐 사인을 주세요` : '🎭 발표회 공연 중 · ✨ 버튼이 뜨면 눌러서 큐 사인을 주세요');
  playMusic(kind === 'recital' ? 'swanlake' : 'sugarplum');
}
function updateStage(dt) {
  const st = stage; st.t += dt;
  let acc = 0, cur = st.seq[st.seq.length - 1];
  for (const q of st.seq) { if (st.t < acc + q[1]) { cur = q; break; } acc += q[1]; }
  for (const d of st.ds) {
    if (d.path.length) continue;
    d.pose = st.t < 0 ? 'stand' : cur[0];
    if (st.kind !== 'recital' && cur[0] === 'jete') d.g.position.x = SX + Math.sin(clamp((st.t - acc) / cur[1], 0, 1) * Math.PI * 2) * 2.4; // 독무는 무대를 넓게 쓴다
  }
  $('classtxt').textContent = st.t < 0 ? '막이 오릅니다…' : `${st.kind === 'audition' ? '🎓 오디션' : st.kind === 'contest' ? '🏆 콩쿠르' : '🎭 발표회'} · ${cur[2]}`;
  $('classfill').style.width = clamp(st.t / st.len * 100, 0, 100) + '%';
  $('musictxt').textContent = music.key ? '♪ ' + TRACKS[music.key].title : '';
  st.cueOpen = false; st.cues.forEach((c, i) => { if (st.t >= c && st.t < c + 1.8 && !st.cueDone[i]) { st.cueOpen = true; st.cue = i; } });
  if (st.t >= st.len) endStage();
}
function stageCue() {
  const st = stage; if (!st || !st.cueOpen) return;
  st.cueDone[st.cue] = true; st.hits++; st.cueOpen = false; chime();
  toast(pick(['✨ 딱 맞는 큐 사인! 동작이 더 커졌어요.', '✨ 좋아요! 표정이 환해졌어요.', '✨ 타이밍 최고! 객석이 술렁여요.']));
}
function endStage() {
  const st = stage; phase = 'stageEnd'; applause(); st.ds.forEach(d => { d.pose = 'reverence'; });
  const done = () => { // 학원으로 돌아간다
    st.ds.forEach(removeDancer); theater.visible = false; scene.background.set(st.back.sky); $('classbar').style.display = 'none'; stopMusic();
    player.x = st.back.x; player.z = st.back.z; player.yaw = st.back.yaw; player.pitch = st.back.pitch; phase = st.back.phase; stage = null; setObjective(st.back.obj);
    if(phase==='class'){ $('classbar').style.display='block';classView(true); }
    st.cb(st.hits);
  };
  if (st.kind === 'audition') return showPanel(`<h2>🎓 오디션 독무가 끝났어요</h2><p>심사위원들이 고개를 끄덕이며 점수를 적고 있어요. 큐 사인 <b>${st.hits} / 3</b>번 성공 (점수 +${st.hits * 2})</p>`, [{ label: '합격 발표 들으러 가기', fn: () => { closePanel(); done(); } }]);
  if (st.kind === 'recital') return showPanel(`<h2>👏 박수갈채!</h2><p>공연이 끝나고 객석에서 큰 박수가 쏟아졌어요.</p><p>큐 사인 <b>${st.hits} / 3</b>번 성공${st.hits ? ` → 입장권 수입 +${st.hits * 10}%` : ''}</p>`, [{ label: '무대 인사를 하고 돌아가기', fn: () => { closePanel(); done(); } }]);
  const best = st.ds[0].data, need = 15 + S.trophies * 14, bonus = st.hits * 1.5;
  showPanel(`<h2>🏆 독무가 끝났어요</h2><p>${iga(best.name)} 무대를 마치고 인사합니다. 심사위원들이 점수를 적고 있어요.</p><table><tr><td>실력</td><td>${best.skill}점</td></tr><tr><td>큐 사인 보너스 (${st.hits}/3)</td><td>+${bonus}점</td></tr><tr><td><b>무대 점수</b></td><td><b>${Math.round((best.skill + bonus) * 10) / 10}점</b></td></tr><tr><td>입상 기준</td><td>${need}점</td></tr></table>`, [{ label: '결과 발표 들으러 가기', fn: () => { closePanel(); done(); } }]);
}
let choreo = [];
function recital() { choreo = []; openChoreo(); } // 발표회: 먼저 안무를 짜고, 극장 무대에서 직접 공연한다
function openChoreo() {
  const avg = S.students.slice().sort((a, b) => b.skill - a.skill).slice(0, 15).reduce((a, x, _, arr) => a + x.skill / arr.length, 0);
  const need = [0, 0, 15, 30], stars = d => '★'.repeat(d) + '☆'.repeat(3 - d);
  const list = choreo.length ? choreo.map((m, i) => `${i + 1}. ${m[1]}`).join(' → ') : '(아직 없음)';
  const btns = choreo.length < 5 ? CHOREO_MOVES.map(m => ({ label: `${m[1]} ${stars(m[2])}`, small: avg >= need[m[2]] ? '우리 학생들이 잘할 수 있어요' : `조금 어려워요 (무대 평균 실력 ${need[m[2]]} 이상 필요)`, fn: () => { choreo.push(m); openChoreo(); } })) : [];
  if (choreo.length) btns.push({ label: '↩ 마지막 동작 지우기', sub: true, fn: () => { choreo.pop(); openChoreo(); } });
  if (choreo.length >= 5) btns.unshift({ label: '🎭 이 안무로 공연 시작!', fn: () => {
    const uniq = new Set(choreo.map(m => m[0])).size, ok = choreo.filter(m => avg >= need[m[2]]), hard = choreo.filter(m => avg < need[m[2]]).length;
    flags.choreo = { score: uniq + ok.reduce((a, m) => a + m[2], 0) - hard * 2, uniq, hard };
    startStage('recital', recitalResult, null, [['stand', 2.5, '입장 · 인사'], ...choreo.map(m => [m[0], 3, m[1]]), ['reverence', 3.5, '레베랑스']]);
  } });
  btns.push({ label: '취소', sub: true, fn: openOffice });
  showPanel(`<h2>🎼 발표회 안무 짜기</h2><p>동작을 <b>5개</b> 골라 순서를 정하세요. 여러 가지 동작을 섞을수록, 그리고 학생들 실력에 맞는 어려운 동작일수록 관객이 좋아해요.</p><p>무대에 서는 학생들의 평균 실력: <b>${avg.toFixed(1)}</b></p><p><b>안무</b> (${choreo.length}/5): ${list}</p>`, btns);
}
function recitalResult(hits) {
  const n = S.students.length, avg = S.students.reduce((a, x) => a + x.skill, 0) / n, star = bestStudent();
  const ch = flags.choreo || { score: 6, uniq: 0, hard: 0 }, chMul = clamp(1 + (ch.score - 6) * 0.04, 0.7, 1.5);
  const income = Math.round(Math.min(n, 15) * (8 + avg * 0.8) * (1 + hits * 0.1) * chMul), rp = Math.round((2 + avg / 8) * 10) / 10;
  S.money += income - 40; S.rep = clamp(S.rep + rp, 0, 100); all(x => { x.sat = clamp(x.sat + 5, 0, 100); }); S.lastRecital = S.day;
  updateHud(); save(); chime();
  showPanel(`<h2>🎭 발표회 대성공!</h2><p>오늘의 주인공은 <b>${star.name}</b>! 객석에서 박수가 쏟아졌어요.</p><p>🎼 안무 점수 <b>${ch.score}점</b> · 서로 다른 동작 ${ch.uniq}가지${ch.hard ? ` · 너무 어려워 흔들린 동작 ${ch.hard}개` : ''} → 수입 ${Math.round(chMul * 100)}%</p><table><tr><td>입장권 수입</td><td>+${income}만원</td></tr><tr><td>준비비</td><td>-40만원</td></tr><tr><td>평판</td><td>+${rp}</td></tr><tr><td>전원 만족도</td><td>+5</td></tr></table>`, [{ label: '좋아요!', fn: openOffice }]);
}
function openCabinet() {
  const best = bestStudent(), need = 15 + S.trophies * 14, dday = (5 - S.day % 5) % 5;
  const tr = S.tier || 0, canUp = tr < TIERS.length - 1, upCost = TIER_COST[tr], upTro = (tr + 1) * 2;
  showPanel(`<h2>🏆 트로피 장식장</h2><p>학원 등급: <b>🏫 ${TIERS[tr]}</b>${(S.alumni || []).length ? `<br>🎓 명예의 전당: ${S.alumni.map(x => x.name).join(', ')}` : ''}</p><p>모은 트로피: <b>${S.trophies}개</b><br>다음 콩쿠르: <b>${dday ? dday + '일 뒤' : '오늘 저녁!'}</b> · 입상에 필요한 실력 <b>${need}</b><br>${best ? `출전 예정: <b>${best.name}</b> (실력 ${best.skill})` : '출전할 학생이 아직 없어요.'}</p>`, [
    ...(canUp ? [{ label: `🏫 학원 승격 신청 → ${TIERS[tr + 1]}`, small: `조건: 평판 100 · 트로피 ${upTro}개 · ${upCost}만원 (지금: 평판 ${Math.round(S.rep)} · 트로피 ${S.trophies}개 · ${Math.round(S.money)}만원)`, disabled: S.rep < 100 || S.trophies < upTro || S.money < upCost, fn: promoteAcademy }] : []),
    { label: '🏅 콩쿠르 특훈 시키기 (20만원)', small: flags.train ? '오늘은 이미 특훈했어요' : best ? `${best.name}의 실력 +2` : '학생이 필요해요', disabled: !best || !!flags.train || S.money < 20,
      fn: () => { flags.train = true; S.money -= 20; best.skill = Math.round((best.skill + 2) * 10) / 10; updateHud(); save(); toast(`🏅 ${iga(best.name)} 특훈을 받았어요. 실력 +2`); chime(); openCabinet(); } },
    { label: '돌아가기', sub: true, fn: openOffice },
  ]);
}
function openPC() {
  const btns = SHOP.map(it => {
    const active = !!S.up[it.id], stored = !!S.stored?.[it.id];
    const name = it.id === 'teacher' && (active || stored) ? '보조 강사' : it.name;
    return {
      label: name + (active ? ' · 빼기' : stored ? ' · 다시 배치' : ' — ' + it.cost + '만원'),
      small: active ? '사용 중 · ' + it.desc : stored ? '무료로 다시 배치' + (it.id === 'teacher' ? ' · 일급 15만원' : '') : it.desc,
      sub: active, disabled: !active && !stored && S.money < it.cost,
      fn: () => {
        if (active) {
          (S.stored ||= {})[it.id] = true;
          delete S.up[it.id];
        } else {
          if (stored) delete S.stored[it.id];
          else {
            S.money -= it.cost;
            if (it.id === 'piano') S.rep = clamp(S.rep + 5, 0, 100);
            chime();
          }
          S.up[it.id] = true;
        }
        applyUpgrades(); updateHud(); save(); openPC();
      }
    };
  });
  btns.push({ label: `전단지 광고 — 40만원`, small: S.flyers ? '이미 내일 광고가 예약되어 있어요' : '상담 2팀 추가 · 하루 최대 2팀으로 분산', disabled: S.money < 40 || !!S.flyers,
    fn: () => { S.money -= 40; S.flyers = 1; updateHud(); save(); toast('내일 전단지를 돌립니다!'); openPC(); } });
  btns.push({ label: '컴퓨터 끄기', sub: true, fn: openOffice });
  const roster = S.students.length ? '<table>' + S.students.map(s => `<tr><td>${CLASSES[s.cls].name} · ${s.name}</td><td>실력 ${s.skill} · 만족도 ${Math.round(s.sat)}</td></tr>`).join('') + '</table>' : '<p>아직 등록한 학생이 없습니다.</p>';
  showPanel(`<h2>🖥️ 학원 관리</h2><p>자금 <b>${Math.round(S.money)}만원</b> · 하루 고정 지출 ${RENT + (S.up.teacher ? TEACHER_PAY : 0)}만원</p><p>빼도 구매 비용은 돌아오지 않아요. 무료로 다시 배치할 수 있어요.</p>
    <div class="row">수강료(1회): <button id="tm" class="sub">−</button><b>${S.tuition}만원</b><button id="tp" class="sub">＋</button><small>비쌀수록 등록률·만족도 ↓</small></div>`, btns);
  $('tm').onclick = () => { S.tuition = clamp(S.tuition - 1, 4, 16); save(); openPC(); };
  $('tp').onclick = () => { S.tuition = clamp(S.tuition + 1, 4, 16); save(); openPC(); };
}

// ───────── 상호작용: 할 일 버튼 (+ 사람·물건 직접 클릭) ─────────
let current = null;
function interactList() {
  const list = [];
  if (phase === 'class') {
    for(const d of lessonStudents())if(d.worry)list.push({d,direct:true,urgent:true,x:d.g.position.x,z:d.g.position.z,ys:[.5,.9],pr:.4,icon:d.worry.cry?'😢':'💗',text:d.data.name+' 이야기 듣기',fn:()=>comfort(d)});
    studentDancers().forEach(d => { if (d.fall > 0) list.push({ d, x: d.g.position.x, z: d.g.position.z, ys: [0.2, 0.6, 1.0], pr: 0.45, icon: '🩹', urgent: true, text: `넘어진 ${d.data.name} 살펴보기`, ok: () => d.fall > 0, fn: () => checkFall(d) }); });
    studentDancers().forEach(d => { if (d.prank > 0) list.push({ d, x: d.g.position.x, z: d.g.position.z, ys: [0.3, 0.8, 1.3], pr: 0.45, icon: '💬', urgent: true, text: `${d.data.name} ${d.mischief.title} 말리기`, ok: () => d.prank > 0,
      fn: () => { flags.cared = 1; d.prank = 0; toast(`${d.data.name}: "${d.mischief.reply}"`); chime(); if (phase === 'class') autoView(PARTS[cur.part].key); } }); });
  }
  if (phase === 'prep' || (phase === 'class' && teacherNpc)) { // 보조 강사가 있으면 수업을 맡기고 다른 일을 볼 수 있다
    if (phase === 'prep' && nextClass() < 0 && doorOpen) list.push({ x: 6, z: 9.9, ys: [0.8, 1.3, 1.8], pr: 0.7, stop: 1.7, icon: '🚪', text: '현관문 잠그고 퇴근하기', ok: () => doorOpen, fn: () => care.confirmAdvance(2,lockUp) });
    dancers.forEach(g => { if (g.talk && !g.talk.meeting) list.push({ d: g, x: g.g.position.x, z: g.g.position.z, ys: [0.6, 1.1, 1.6], pr: 0.45, icon: '💬', urgent: true, text: `${g.talk.child.name} ${parentOf(g.talk.child)} 면담`, ok: () => !!g.talk && !g.talk.meeting, fn: () => startMeeting(g) }); });
    visitors.forEach(d => { if (d.waiting&&(!d.trial||phase==='prep')) list.push({ d, x: d.g.position.x, z: d.g.position.z, ys: [0.5, 1.0, 1.4], pr: 0.4, icon: d.trial?'🩰':'💬', text: d.data.name+(d.trial?' 첫 발레 체험':' 상담하기'), ok: () => d.waiting, fn: () => consult(d) }); });
    const n = nextClass();
    if (phase === 'prep' && n >= 0 && studentDancers().some(d => d.data.cls === n && d.st === 'ready'))
      list.push({ x: 1.4, z: -6.2, ys: [0.6, 0.95], pr: 0.5, icon: '🎵', text: `${CLASSES[n].name} 수업 시작하기`, fn: () => care.confirmAdvance(done.size>=2?2:1,startClass) });
    list.push({ x: 8, z: -5.0, ys: [0.6, 1.15], pr: 0.6, icon: '🏢', text: '원장실 업무 보기', fn: openOffice });
  }
  return list;
}
function todoList() {
  if (uiOpen || phase === 'title') return [];
  if (phase.startsWith('stage')) return stage && stage.cueOpen ? [{ direct: true, urgent: true, icon: '✨', text: '지금! 큐 사인 주기', fn: stageCue }] : [];
  const list = interactList();
  if (phase === 'class' && cur.rev === undefined && !cur.roll) {
    if (cur.ending===undefined && !cur.explained[cur.part]) list.push({ direct: true, icon: '📋', text: '순서 설명해주기', fn: explainOrder });
    list.push({ direct: true, icon: '📸', text: '사진 찍기', fn: takePhoto });
  }
  if (phase === 'prep') {
    const n = nextClass();

    if (stats.classes === 0 && !flags.closed) { const c = weekClosed(); list.push({ direct: true, icon: '🛌', text: `오늘은 문 닫기 (이번 주 ${c}/2일)`, disabled: c >= 2, fn: closeToday }); }
    if (n >= 0 && !list.some(i => i.icon === '🎵')) list.splice(visitors.filter(d => d.waiting).length, 0, { disabled: true, icon: '⏳', text: `${CLASSES[n].name} 등원·옷 갈아입는 중…` });
  }
  return list;
}
let todoSig = '';
function updateTodo() {
  const list = todoList(), sig = phase + '|' + list.map(i => i.text).join('|');
  if (sig === todoSig) return; todoSig = sig;
  const boxEl = $('todo'); boxEl.innerHTML = '';
  list.forEach(it => {
    const b = document.createElement('button'); b.textContent = it.icon + ' ' + it.text;
    if (it.urgent) b.className = 'urgent'; b.disabled = !!it.disabled;
    b.onclick = () => goItem(it); boxEl.appendChild(b);
  });
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmpV = new THREE.Vector3(), tmpW = new THREE.Vector3();
function pickAt(cx, cy) {
  if (cx < 0) return null;
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
  camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickMeshes, false)[0], wallD = hit ? hit.distance : 60;
  let best = null, bestT = Infinity;
  for (const it of interactList()) for (const y of it.ys) {
    tmpV.set(it.x, y, it.z);
    const t = tmpW.copy(tmpV).sub(ray.ray.origin).dot(ray.ray.direction);
    if (t < 0.2 || t > wallD + 0.7 || t > 30) continue;
    if (ray.ray.distanceToPoint(tmpV) < it.pr && t < bestT) { bestT = t; best = it; }
  }
  return best;
}

// ───────── 음악: 동작마다 다른 곡 (저작권이 끝난 클래식 선율을 직접 연주) ─────────
// music 폴더에 <곡 이름>.mp3 / .ogg 등이 있으면 그 음원을 틀고, 없으면 직접 연주한다. (출처: CREDITS.txt)
let actx = null;
function ensureAudio() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return true; } catch (e) { return false; }
}
function tone(freq, dur, vol, type = 'triangle') {
  if (!actx || !freq) return;
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
}
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freqOf = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return m ? 440 * Math.pow(2, (SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12) : 0; }; // 'R'은 쉼표
const seq = str => str.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [freqOf(n), +d]; });
const times = (str, n) => Array(n).fill(str).join(' ');
const TRACKS = {
  canon: { title: '파헬벨 — 캐논', bpm: 84,
    mel: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:1 F#5:1 A5:1 G5:1 F#5:1 D5:1 F#5:1 E5:1 D5:1 B4:1 D5:1 A4:1 G4:1 B4:1 A4:1 G4:1',
    bass: 'D3:2 A2:2 B2:2 F#2:2 G2:2 D2:2 G2:2 A2:2' },
  gymnopedie: { title: '사티 — 짐노페디 1번', bpm: 76,
    mel: 'R:3 R:3 R:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 R:3 R:1 F#5:1 A5:1 G5:1 F#5:1 C#5:1 B4:1 C#5:1 D5:1 A4:3 R:3',
    bass: 'G2:1 B3:2 D2:1 A3:2' },
  minuet: { title: '바흐 — 미뉴에트 G장조', bpm: 116,
    mel: 'D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 A4:3',
    bass: 'G2:3 B2:3 C3:3 B2:3 A2:3 G2:3 D3:3 D2:3' },
  danube: { title: '요한 슈트라우스 2세 — 아름답고 푸른 도나우', bpm: 156,
    mel: 'D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 F#5:1 F#5:2 D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 G5:1 G5:2 C#4:1 C#4:1 E4:1 B4:1 B4:2 B5:1 B5:2 G5:1 G5:2 C#4:1 C#4:1 E4:1 B4:1 B4:2 B5:1 B5:2 F#5:1 F#5:2',
    bass: times('D2:1 A3:1 A3:1', 8) + ' ' + times('A2:1 G3:1 G3:1', 8) },
  nachtmusik: { title: '모차르트 — 아이네 클라이네 나흐트무지크', bpm: 132,
    mel: 'G4:1 R:.5 D4:.5 G4:1 R:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5:1 R:1 C5:1 R:.5 A4:.5 C5:1 R:.5 A4:.5 C5:.5 A4:.5 F#4:.5 A4:.5 D4:1 R:1',
    bass: times('G2:1', 8) + ' ' + times('D2:1', 8) },
  sugarplum: { title: '차이콥스키 — 사탕 요정의 춤', bpm: 108, bell: true,
    mel: 'G5:.5 E5:.5 G5:.5 F#5:.5 D#5:.5 E5:.5 R:1 D5:.5 D5:.5 D5:.5 C#5:.5 C#5:.5 C#5:.5 R:1 C5:.5 C5:.5 C5:.5 B4:.5 E5:.5 C5:.5 E5:.5 B4:.5 R:2 R:2',
    bass: 'E2:1 B2:1' },
  turkish: { title: '모차르트 — 터키 행진곡', bpm: 126,
    mel: 'B4:.25 A4:.25 G#4:.25 A4:.25 C5:1 R:.5 D5:.25 C5:.25 B4:.25 C5:.25 E5:1 R:.5 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:1 R:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:1 R:2.5',
    bass: 'A2:1 E3:1' },
  swanlake: { title: '차이콥스키 — 백조의 호수', bpm: 84,
    mel: 'F#5:2 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:1.5 D5:.5 F#5:1.5 D5:.5 F#5:1.5 B4:.5 D5:.5 B4:.5 G4:.5 D5:.5 B4:2 R:2',
    bass: 'B2:2 F#2:2 B2:2 F#2:2 G2:2 D2:2 B2:2 F#2:2' },
  lullaby: { title: '슈만 — 트로이메라이 (피아노)', bpm: 88, oct: 2,
    mel: 'E4:.5 E4:.5 G4:1.5 E4:.5 E4:1 G4:2 E4:.5 G4:.5 C5:1 B4:1.5 A4:.5 A4:1 G4:1 D4:.5 E4:.5 F4:1 D4:1 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4:1 B4:1 C5:3',
    bass: 'R:1 C3:3 C3:3 C3:3 G2:3 G2:3 G2:3 G2:3 C3:3' },
};
for (const k in TRACKS) { TRACKS[k].melSeq = seq(TRACKS[k].mel); TRACKS[k].bassSeq = seq(TRACKS[k].bass); }
function musicFor(name, key) { // 동작 이름 → 어울리는 곡
  if (key === 'mat') return 'canon';
  if (name.includes('롱 드 장브')) return 'danube';
  if (name.includes('플리에') || name.includes('퐁뒤')) return 'gymnopedie';
  if (name.includes('바트망')) return 'nachtmusik';
  if (name.includes('탕뒤') || name.includes('데가제') || name.includes('프라페')) return 'minuet';
  if (name.includes('를르베') || name.includes('까치발') || name.includes('피루엣') || name.includes('푸에테')) return 'sugarplum';
  if (name.includes('소테') || name.includes('점프') || name.includes('알레그로') || name.includes('주테')) return 'turkish';
  return 'swanlake';
}
// 한 수업에 세 곡만: 매트 · 바 · 센터마다 한 곡씩 (동작이 바뀌어도 곡은 그대로)
const CLASS_MUSIC = [
  { mat: 'canon', barre: 'minuet', center: 'sugarplum' },      // A반(유아)
  { mat: 'canon', barre: 'minuet', center: 'swanlake' },       // B반(어린이)
  { mat: 'canon', barre: 'gymnopedie', center: 'swanlake' },   // C반(전공)
  { mat: 'canon', barre: 'gymnopedie', center: 'swanlake' },   // D반(어른)
];
const music = { key: null, stops: [], audio: null }, musicFile = {};
let musicVolume=.28;
try { const v=localStorage.getItem('ballet-volume'); if(v!==null&&Number.isFinite(+v))musicVolume=clamp(+v,0,1); }catch{}
$('volume').value=Math.round(musicVolume*100);
$('volume').oninput=()=>{
  musicVolume=Number($('volume').value)/100;
  if(music.audio){clearInterval(music.audio._fade);music.audio.volume=musicVolume;}
  try{localStorage.setItem('ballet-volume',musicVolume)}catch{}
};
function audioGesture(){
  ensureAudio();
  if(music.audio?.paused)music.audio.play().catch(()=>{});
}
addEventListener('pointerdown',audioGesture);
addEventListener('keydown',e=>{if(!uiOpen)audioGesture();});
function runSeq(notes, beat, play) {
  let i = 0, dead = false, timer = 0;
  const step = () => { if (dead) return; const [f, d] = notes[i % notes.length]; i++; if (f) play(f, d * beat); timer = setTimeout(step, d * beat * 1000); };
  step();
  return () => { dead = true; clearTimeout(timer); };
}
function stopSynth() { music.stops.forEach(f => f()); music.stops = []; }
function fade(a, to, ms, done) { // 소리를 서서히 키우거나 줄인다
  clearInterval(a._fade); const from = a.volume, t0 = performance.now();
  a._fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k >= 1) { clearInterval(a._fade); if (done) done(); } }, 50);
}
function startFile(a) {
  music.audio=a; a.volume=0;
  a.play().catch(()=>{ if(music.audio===a)toast('화면을 한 번 누르면 음악이 재생돼요.'); });
  fade(a,musicVolume,850);
}
function startSynth(key) { // 음원 파일이 없을 때만 직접 연주
  const tr = TRACKS[key], beat = 60 / tr.bpm, o = tr.oct || 1;
  music.stops = [
    runSeq(tr.melSeq, beat, (f, d) => { tone(f * o, Math.min(1.8, d + 0.3), tr.bell ? 0.06 : 0.085, tr.bell ? 'sine' : 'triangle'); tone(f * o * 2, Math.min(0.9, d + 0.1), tr.bell ? 0.035 : 0.018, 'sine'); }),
    runSeq(tr.bassSeq, beat, (f, d) => tone(f, Math.min(1.5, d + 0.25), 0.06, 'sine')),
  ];
}
function probeMusic(key) { // music 폴더에 음원이 있는지 미리 확인해 둔다
  if (musicFile[key] !== undefined) return;
  musicFile[key] = 'pending';
  const a = new Audio(); a.loop = true; a.preload = 'auto';
  const exts = key==='canon'?['mp3','ogg']:['ogg','mp3','oga','wav','flac']; let ei = 0;
  a.oncanplay = () => { if (musicFile[key] !== 'pending') return; musicFile[key] = a; if (music.key === key && !music.audio && !music.stops.length) startFile(a); };
  a.onerror = () => { ei++; if (ei < exts.length) a.src = '' + key + '.' + exts[ei]; else { musicFile[key] = 'none'; if (music.key === key && !music.stops.length) startSynth(key); } };
  a.src = '' + key + '.' + exts[0];
}
['canon', 'minuet', 'gymnopedie', 'sugarplum', 'swanlake', 'lullaby'].forEach(probeMusic); // 수업에 쓰는 곡만 미리 준비
function playMusic(key) {
  if (music.key === key) return;
  stopMusic(true); if (!ensureAudio()) return;
  music.key = key; probeMusic(key);
  const f = musicFile[key];
  if (f === 'none') startSynth(key); else if (f !== 'pending') startFile(f); // 'pending'이면 준비되는 대로 시작한다
}
function startMusic() { playMusic('canon'); }
function stopMusic(soft) { // soft: 다음 곡으로 넘어갈 때는 천천히 줄인다
  stopSynth();
  const a = music.audio; music.audio = null; music.key = null;
  if (a) fade(a, 0, soft ? 1500 : 700, () => a.pause());
}
function chime() { tone(880, 0.3, 0.08, 'sine'); setTimeout(() => tone(1318, 0.4, 0.08, 'sine'), 90); }

// ───────── 메인 루프 ─────────
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if(phase!=='class'||uiOpen)$('chatBubble').hidden=true;
  care.tick(dt);
  if(care.visiting){evening.outing().render(dt,t);return;}
  if (evening?.active) { evening.render(dt,t); gestures.draw();return; }
  if (phase !== 'title') {
    movePlayer(dt);
    if (!uiOpen && phase !== 'summary') { updateFlow(dt); if (phase === 'class') updateClass(dt); if (phase === 'stage') updateStage(dt); }
    for (const d of dancers.slice()) updateDancer(d, dt, t);
    updateDoor(dt);
    speakerLight.visible = phase === 'prep' ? Math.sin(t * 5) > -0.3 : true;
  }
  updateTodo(); checkMissions();
  camera.position.set(player.x, 1.6, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
  if(trialChild){
    const p=trialChild.g.position;
    camera.position.set(p.x-1.84,1.19,p.z+1.11);
    camera.lookAt(p.x,.36,p.z);
  }else if(listeningChild){
    const p=listeningChild.g.position,k=listeningChild.scale;
    camera.position.set(p.x,.99*k,p.z-1.24*k);
    camera.lookAt(p.x,.53*k,p.z);
  }
  gestures.view(camera);
  if (phase !== 'title') updateCat(dt, t);
  renderer.render(scene, camera);
  gestures.draw();
  correctionHints();
  drawChatter();
}

// ───────── 시작 화면 ─────────
function begin(state) {
  S = state;
  { const seen = new Set(); S.students.forEach(st => { if (seen.has(st.name)) st.name = freshName(new Set([...seen, ...S.students.map(x => x.name)])); seen.add(st.name); }); } // 같은 이름이 있으면 새 이름으로
  S.students.forEach((s, i) => { if (!s.days) s.days = pickDays(s, hashName(s.name + '요일'));
    if (s.cls === undefined) s.cls = i % 3; if (!s.age) s.age = s.adult ? 'adult' : ['tot', 'kid', 'teen', 'adult'][s.cls]; });
  for(const s of S.students)if(s.enrolledDay==null){s.enrolledDay=S.day;s.sinceMigration=true;}
  if (teacherNpc) { removeDancer(teacherNpc); teacherNpc = null; }
  applyUpgrades();care.begin();
  if(S.atHome){
    ({stats,today,flags}=S.atHome);cur=null;clearDay();ensureEvening();closePanel();
    document.body.classList.add('evening');evening.resume(care.data().slot<2);
  }else if(S.morning)wakeUp();else startDay();
}
const records=createRecords({key:SAVE_KEY,load:loadSave,show:showPanel,title,writeFile,localGame,ages:AGES,days:DAYS,parts:PARTS,moves:moveBank});
function title() {
  const saved = loadSave();
  S = newState(); buildWest(0); buildMirror(); piano.visible = false; lobbyDecor.visible = false; studioFloor.material.color.set(0xd9c2a8);
  const btns = [];
  if (saved && saved.day) btns.push({ label: `이어하기 (${saved.day}일차 · ${Math.round(saved.money)}만원)`, fn: () => begin(Object.assign(newState(), saved)) });
  btns.push({ label: '새 게임 시작', fn: () => begin(newState()) });
  showPanel(`<h1>🩰 발레학원 원장님</h1><div class="creator">Created by <strong>Celine Choi</strong></div><p>작은 발레학원의 원장이 되어 학원을 키워 보세요.</p>
  <ul><li><b>상담</b>: 로비에 온 방문객을 상담해 학생으로 등록</li>
  <li><b>4개 반</b>: A반(유아) · B반(어린이) · C반(청소년 전공) · D반(어른). 실력이 오르면 A→B→C로 <b>승급</b></li>
  <li>출석 후 <b>첫 동작</b>을 누르면 학생들이 따라 해요. 자세를 모두 고쳐 준 뒤 <b>다음 동작</b>을 눌러 직접 수업을 진행하세요. 마지막 포즈를 정하고 사진도 찍어 보세요.</li>
  <li>학생은 평상복으로 와서 <b>탈의실</b>에서 발레복으로 갈아입어요 (약 30초)</li>
  <li><b>수업</b>은 매트 → 벽 스트레칭 → 바 → 센터 순서로 진행돼요. 위에 뜨는 동작 이름을 보고 <b>자세가 조금 다른 학생을 터치</b>하면 바로 교정돼요. 화면을 드래그해서 옆줄도 살펴보세요.</li>
  <li><b>장난꾸러기</b>: 수업 중 장난치는 어린이·청소년은 말리고, 원장실 전화기로 보호자께 연락 · 발표회는 <b>안무를 직접 짜서</b> 무대에 올리고, 학원 밖 길고양이 <b>모카</b>도 쓰다듬어 보세요 · 학생마다 <b>수업 요일</b>(월·수·금 / 화·목·토 등)이 다르고, 일주일에 2일까지 <b>🛌 문 닫기</b>로 쉴 수 있어요 · <b>🎯 오늘의 미션</b>을 달성해 ⭐별을 모으고 <b>꾸미기 상점</b>에서 벽 색·발레복·장식을 바꿔요 · 평판 100이 되면 <b>학원 승격</b>, C반 실력자는 <b>발레단 오디션</b> · <b>원장실</b>: 컴퓨터(투자·광고) · 전화 · 책장 · 게시판(발표회) · 트로피 장식장(특훈) · 5일마다 <b>콩쿠르</b></li></ul>
  <p>출퇴근길에는 방향키나 화면의 화살표로 걸어요. 화면을 끌어서 둘러보고 도착하면 <b>문을 눌러 들어가세요.</b> 집 화장실에서는 세수와 볼일 보기를 할 수 있어요.</p>
  <p>로비에 꼬마 손님이 찾아오면 <b>첫 발레 체험</b>을 열어 주세요. 수업 중 속상한 아이는 말풍선을 눌러 이야기를 들어 줄 수 있어요.</p>
  <p>🌿 몸이 아프면 왼쪽 위에서 <b>내 컨디션</b>을 확인하세요. 병원에서 진료를 받고 약국에서 받은 약 봉투를 열어 물과 함께 먹을 수 있어요. 보조 강사가 있다면 <b>강사에게 맡기기</b>로 집에서 쉬어도 돼요.</p>`, btns);
  const foot=document.createElement('div');
  foot.className='titleFoot';
  foot.innerHTML='<button type="button">⚙ 설정</button><a href="CREDITS.txt" target="_blank" rel="noopener">음악 출처</a>';
  foot.firstElementChild.onclick=records.settings;
  $('panel').appendChild(foot);
}
title(); frame();
// ───────── 새 버전 알림: 게임 파일이 바뀌면 화면 오른쪽 위에 "새 버전 적용하기" 버튼이 뜬다 ─────────
let buildSig = null, updatePending = false;
function showUpdateBtn() {
  updatePending = true; if ($('updateBtn')) return;
  const b = document.createElement('button'); b.id = 'updateBtn'; b.textContent = '🔄 새 버전 적용하기';
  b.title = '누르면 화면을 새로 고쳐요. 오늘 하루는 아침부터 다시 시작됩니다. (그냥 두면 다음 날 아침에 자동으로 적용돼요)';
  b.style.cssText = 'position:fixed;top:12px;right:12px;z-index:6;background:#2f9e6b;color:#fff;font-weight:bold;padding:9px 14px;border-radius:18px;box-shadow:0 3px 10px rgba(0,0,0,.3)';
  b.onclick = () => location.reload(); document.body.appendChild(b);
}
async function checkUpdate() {
  try { const t = await fetch('game.js', { cache: 'no-store' }).then(r => r.text()), sig = t.length + ':' + hashName(t);
    if (buildSig === null) buildSig = sig; else if (sig !== buildSig) showUpdateBtn(); } catch (e) {}
}
if (localGame) { checkUpdate(); setInterval(checkUpdate, 15000); }
if (localGame && !loadSave())
  fetch('save.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.day && phase === 'title'&&!loadSave()) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(j)); } catch (e) {} title(); } }).catch(() => {});
window.game = { get S() { return S; }, player, dancers, get phase() { return phase; }, get cur() { return cur; }, goRoom, goItem, pickAt };
})();
