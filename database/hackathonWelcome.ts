/*
 * 해커톤 당일 참가자 안내(/hackathon-welcome)의 일정·명단·와이파이.
 * 행사 날짜와 링크는 constants/hackathon.ts에 있다.
 *
 * ⚠️ 명단과 와이파이 비밀번호는 페이지 코드에 그대로 들어가 누구나 볼 수 있다.
 * 링크는 참가자에게만 공유하고, 행사가 끝나면 페이지와 함께 지운다.
 */

/* ───────── 타임라인 ───────── */

export interface TimelineSub {
  start: string;
  end?: string;
  title: string;
  /** 진행 중일 때 상단 '지금' 카드에 함께 보이는 설명 */
  description?: string;
  /**
   * event: 현장 이벤트 안내(주황, 이벤트 탭으로 가는 링크)
   * eventDeadline: 현장 이벤트 마감(주황 굵게)
   */
  kind?: 'event' | 'eventDeadline';
  /** '다음 일정'에 보이는 이름. 없으면 title */
  nextTitle?: string;
}

export interface TimelineItem {
  start: string;
  /** 없으면 마감 같은 한 시점 일정 */
  end?: string;
  title: string;
  note?: string;
  subs?: TimelineSub[];
  /** 마감 일정. 타임라인에 경고 배지가 붙고 '다음 일정'에서 먼저 보인다 */
  deadline?: boolean;
  nextTitle?: string;
}

export interface TimelinePart {
  label: string;
  items: TimelineItem[];
}

export const HACKATHON_TIMELINE: TimelinePart[] = [
  {
    label: 'PART 1 · 해커톤',
    items: [
      { start: '09:00', end: '09:30', title: '참가자 등록' },
      { start: '09:30', end: '10:00', title: '오프닝 및 주제 공개' },
      {
        start: '10:00',
        end: '17:00',
        title: '해커톤 진행',
        subs: [
          {
            start: '11:30',
            end: '18:30',
            title: '현장 이벤트 진행',
            kind: 'event',
            nextTitle: '현장 이벤트 오픈',
          },
          { start: '12:00', end: '12:15', title: '점심 식사 배부' },
          {
            start: '13:00',
            end: '17:00',
            title: '멘토링',
            description:
              '회의실 앞 테이블 · 자리가 비어 있으면 편하게 멘토링 받을 수 있어요',
            nextTitle: '멘토링 · 회의실 앞 테이블',
          },
        ],
      },
      {
        start: '17:00',
        title: '해커톤 종료 · 결과물 제출 마감',
        deadline: true,
        nextTitle: '결과물 제출 마감',
      },
    ],
  },
  {
    label: 'PART 2 · 본선 발표 및 시상',
    items: [
      { start: '17:00', end: '17:30', title: '쉬는 시간' },
      {
        start: '17:30',
        end: '19:00',
        title: '저녁 식사 및 네트워킹',
        subs: [
          {
            start: '18:30',
            end: '19:00',
            title: '1차 이벤트 추첨 · 본선 진출팀 발표',
          },
          {
            start: '18:30',
            title: '현장 이벤트 참여 마감',
            kind: 'eventDeadline',
          },
        ],
      },
      {
        start: '19:00',
        end: '20:00',
        title: '본선 발표',
        note: '5팀 · 팀당 5분',
      },
      { start: '20:00', end: '20:10', title: '2차 이벤트 추첨' },
      { start: '20:10', end: '20:30', title: '최종 결과 발표 및 시상식' },
      { start: '20:30', end: '21:00', title: '행사 마무리' },
    ],
  },
];

/** 행사 시작·종료(상단 '지금' 카드가 D-day, 종료 안내로 바뀌는 시각) */
export const HACKATHON_DAY_START = '09:00';
export const HACKATHON_DAY_END = '21:00';

/** 현장 이벤트 진행 시간(상단 '지금' 카드에 이벤트 안내가 보이는 시간) */
export const HACKATHON_EVENT_OPEN = '11:30';
export const HACKATHON_EVENT_CLOSE = '18:30';

/* ───────── 와이파이 ───────── */

export const HACKATHON_WIFI = [
  { name: 'Archisketch_member', password: 'movefast2025*' },
  { name: 'Archisketch_office', password: 'movefast' },
  { name: 'Archidraw_Guest', password: 'movefast' },
];

/* ───────── 조 배치 ───────── */

export interface TeamMember {
  name: string;
  /** 참가자 번호. 같은 이름의 사람을 구분하는 데만 쓴다(럭키드로우 번호표와는 별개) */
  badge: number;
  /** 전화번호 뒷자리. 동명이인을 고를 때만 보인다 */
  phone: string;
}

/** 배치도의 줄. 위쪽(SCREEN 쪽)부터, 숫자는 조 번호 */
export const HACKATHON_SEAT_ROWS = [
  [1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11],
  [12, 13, 14, 15, 16],
  [17, 18, 19, 20, 21],
  [22, 23, 24, 25, 26],
  [27, 28, 29, 30],
];

/** 실제 명단으로 바꾸면 false로 둔다(배치도 아래 '테스트 데이터' 안내가 사라진다) */
export const HACKATHON_IS_TEST_ROSTER = true;

/** 조 번호 → 팀원. 지금은 테스트 명단(가짜 이름·번호)이다 */
export const HACKATHON_TEAMS: Record<number, TeamMember[]> = {
  1: [
    { name: '이은서', badge: 1, phone: '8646' },
    { name: '최재원', badge: 2, phone: '6290' },
    { name: '조하린', badge: 3, phone: '3492' },
    { name: '오은서', badge: 4, phone: '5967' },
  ],
  2: [
    { name: '임나연', badge: 5, phone: '8810' },
    { name: '정성민', badge: 6, phone: '1494' },
    { name: '장시우', badge: 7, phone: '4052' },
    { name: '장정우', badge: 8, phone: '9853' },
  ],
  3: [
    { name: '한다은', badge: 9, phone: '0147' },
    { name: '김민준', badge: 10, phone: '9419' },
    { name: '임서연', badge: 11, phone: '3948' },
    { name: '전예은', badge: 12, phone: '0882' },
  ],
  4: [
    { name: '조하준', badge: 13, phone: '9611' },
    { name: '조하은', badge: 14, phone: '4304' },
    { name: '송민서', badge: 15, phone: '3150' },
    { name: '서하준', badge: 16, phone: '2053' },
  ],
  5: [
    { name: '최정우', badge: 17, phone: '6530' },
    { name: '김시우', badge: 18, phone: '1711' },
    { name: '전수빈', badge: 19, phone: '6557' },
    { name: '서승현', badge: 20, phone: '5094' },
  ],
  6: [
    { name: '임동현', badge: 21, phone: '5866' },
    { name: '안준서', badge: 22, phone: '3716' },
    { name: '신현우', badge: 23, phone: '7253' },
    { name: '송동현', badge: 24, phone: '7363' },
  ],
  7: [
    { name: '최지유', badge: 25, phone: '7145' },
    { name: '서예준', badge: 26, phone: '5977' },
    { name: '정지호', badge: 27, phone: '0673' },
    { name: '황시우', badge: 28, phone: '4663' },
  ],
  8: [
    { name: '김민서', badge: 29, phone: '1923' },
    { name: '황성민', badge: 30, phone: '1692' },
    { name: '최은서', badge: 31, phone: '4188' },
    { name: '황재원', badge: 32, phone: '8921' },
  ],
  9: [
    { name: '황윤서', badge: 33, phone: '7743' },
    { name: '신태윤', badge: 34, phone: '0096' },
    { name: '강민준', badge: 35, phone: '9341' },
    { name: '윤서윤', badge: 36, phone: '6687' },
  ],
  10: [
    { name: '최건우', badge: 37, phone: '9272' },
    { name: '정지훈', badge: 38, phone: '0648' },
    { name: '임승현', badge: 39, phone: '3282' },
    { name: '서우진', badge: 40, phone: '4782' },
  ],
  11: [
    { name: '강민서', badge: 41, phone: '1975' },
    { name: '권예린', badge: 42, phone: '1667' },
    { name: '임도윤', badge: 43, phone: '1347' },
    { name: '박지유', badge: 44, phone: '6946' },
  ],
  12: [
    { name: '임정우', badge: 45, phone: '9369' },
    { name: '최민서', badge: 46, phone: '1927' },
    { name: '박민서', badge: 47, phone: '1601' },
    { name: '안승현', badge: 48, phone: '6533' },
  ],
  13: [
    { name: '김수아', badge: 49, phone: '0909' },
    { name: '신다은', badge: 50, phone: '2874' },
    { name: '박서윤', badge: 51, phone: '5205' },
    { name: '정준서', badge: 52, phone: '9394' },
  ],
  14: [
    { name: '신우진', badge: 53, phone: '5193' },
    { name: '권하은', badge: 54, phone: '3122' },
    { name: '조예은', badge: 55, phone: '6611' },
    { name: '황하준', badge: 56, phone: '2418' },
  ],
  15: [
    { name: '신지민', badge: 57, phone: '7596' },
    { name: '김연우', badge: 58, phone: '8226' },
    { name: '홍우진', badge: 59, phone: '9156' },
    { name: '이동현', badge: 60, phone: '5994' },
  ],
  16: [
    { name: '송나연', badge: 61, phone: '6978' },
    { name: '오건우', badge: 62, phone: '2125' },
    { name: '조건우', badge: 63, phone: '6216' },
    { name: '안선우', badge: 64, phone: '1863' },
  ],
  17: [
    { name: '이서연', badge: 65, phone: '7397' },
    { name: '장지유', badge: 66, phone: '0475' },
    { name: '박예준', badge: 67, phone: '1930' },
    { name: '임은서', badge: 68, phone: '6749' },
  ],
  18: [
    { name: '권재원', badge: 69, phone: '3958' },
    { name: '정선우', badge: 70, phone: '7443' },
    { name: '김민준', badge: 71, phone: '2363' },
    { name: '송예린', badge: 72, phone: '4458' },
  ],
  19: [
    { name: '안우진', badge: 73, phone: '6409' },
    { name: '안동현', badge: 74, phone: '2722' },
    { name: '신지훈', badge: 75, phone: '2373' },
    { name: '이현우', badge: 76, phone: '4126' },
  ],
  20: [
    { name: '정도윤', badge: 77, phone: '8127' },
    { name: '안나연', badge: 78, phone: '5223' },
    { name: '권연우', badge: 79, phone: '1499' },
    { name: '한소율', badge: 80, phone: '0559' },
  ],
  21: [
    { name: '오수아', badge: 81, phone: '3022' },
    { name: '권소율', badge: 82, phone: '0322' },
    { name: '권정우', badge: 83, phone: '9930' },
    { name: '홍도윤', badge: 84, phone: '0449' },
  ],
  22: [
    { name: '오서윤', badge: 85, phone: '8112' },
    { name: '한수빈', badge: 86, phone: '8491' },
    { name: '오민서', badge: 87, phone: '9961' },
    { name: '전윤서', badge: 88, phone: '7598' },
  ],
  23: [
    { name: '이우진', badge: 89, phone: '2474' },
    { name: '장다은', badge: 90, phone: '1492' },
    { name: '박현우', badge: 91, phone: '7388' },
    { name: '서도윤', badge: 92, phone: '0849' },
  ],
  24: [
    { name: '강준서', badge: 93, phone: '4011' },
    { name: '황가은', badge: 94, phone: '3165' },
    { name: '최성민', badge: 95, phone: '6019' },
    { name: '안서윤', badge: 96, phone: '8917' },
  ],
  25: [
    { name: '이나연', badge: 97, phone: '7134' },
    { name: '신도윤', badge: 98, phone: '9606' },
    { name: '정예은', badge: 99, phone: '7771' },
    { name: '한채원', badge: 100, phone: '5089' },
  ],
  26: [
    { name: '송태윤', badge: 101, phone: '8316' },
    { name: '이다은', badge: 102, phone: '1775' },
    { name: '조지민', badge: 103, phone: '8892' },
    { name: '윤우진', badge: 104, phone: '1496' },
  ],
  27: [
    { name: '최나연', badge: 105, phone: '0362' },
    { name: '권지호', badge: 106, phone: '6802' },
    { name: '박승현', badge: 107, phone: '7901' },
    { name: '임가은', badge: 108, phone: '2246' },
  ],
  28: [
    { name: '서나연', badge: 109, phone: '7363' },
    { name: '윤유준', badge: 110, phone: '2957' },
    { name: '최채원', badge: 111, phone: '1333' },
    { name: '장지호', badge: 112, phone: '3500' },
  ],
  29: [
    { name: '송현우', badge: 113, phone: '7888' },
    { name: '송승현', badge: 114, phone: '0510' },
    { name: '임지우', badge: 115, phone: '5965' },
    { name: '전승현', badge: 116, phone: '1310' },
  ],
  30: [
    { name: '최예준', badge: 117, phone: '8818' },
    { name: '홍하준', badge: 118, phone: '9785' },
    { name: '황지호', badge: 119, phone: '7591' },
    { name: '서은서', badge: 120, phone: '5986' },
  ],
};
