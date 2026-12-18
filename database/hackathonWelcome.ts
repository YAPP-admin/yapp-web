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
            end: '18:00',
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
            start: '18:00',
            title: '현장 이벤트 참여 마감',
            kind: 'eventDeadline',
          },
          {
            start: '18:30',
            end: '19:00',
            title: '1차 이벤트 추첨 · 본선 진출팀 발표',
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
export const HACKATHON_EVENT_CLOSE = '18:00';

/* ───────── 와이파이 ───────── */

export const HACKATHON_WIFI = [
  { name: 'Archisketch_member', password: 'movefast2025*' },
  { name: 'Archisketch_office', password: 'movefast' },
  { name: 'Archidraw_Guest', password: 'movefast' },
];

/* ───────── 조 배치 ───────── */

/**
 * 배치도의 줄. 위쪽(SCREEN 쪽)부터, 숫자는 조 번호.
 * 한 줄은 [통로 왼쪽, 통로 오른쪽]이고, 칸이 모자란 쪽은 그 구역 가운데에 놓인다.
 */
export const HACKATHON_SEAT_ROWS: [number[], number[]][] = [
  [
    [1, 2, 3],
    [4, 5],
  ],
  [
    [6, 7, 8],
    [9, 10],
  ],
  [
    [11, 12],
    [13, 14],
  ],
  [
    [15, 16],
    [17, 18],
  ],
  [
    [19, 20],
    [21, 22],
  ],
  [
    [23, 24],
    [25, 26],
  ],
  [
    [27, 28],
    [29, 30],
  ],
];

/** 실제 명단으로 바꾸면 false로 둔다(배치도 아래 '테스트 데이터' 안내가 사라진다) */
export const HACKATHON_IS_TEST_ROSTER = false;

/** 조 번호 → 팀원 이름 */
export const HACKATHON_TEAMS: Record<number, string[]> = {
  1: ['김형석', '노영래', '백승유', '임재영'],
  2: ['강현준', '윤여원', '이주승', '피승룡'],
  3: ['김성현', '사민경', '유소희', '정수현'],
  4: ['김해림', '류태웅', '이동규', '조서현'],
  5: ['김도연', '안성수', '안현진', '정연준'],
  6: ['박재원', '이연우', '이재혁', '정다운'],
  7: ['이나의', '장예나', '최혜원', '하동헌'],
  8: ['김대현', '이시우', '지성빈', '한예원'],
  9: ['권동현', '맹소현', '임성주', '장민석'],
  10: ['김민지', '안현식', '한준서'],
  11: ['양종태', '최민서', '최재원', '최호'],
  12: ['박서윤', '이은표', '정명기', '정지원'],
  13: ['김대희', '김주원', '정시빈', '하은현'],
  14: ['김동한', '김채린', '정동훈', '최보아'],
  15: ['김건희', '김민서', '나선아', '이승민'],
  16: ['김정원', '김진우', '윤민지', '정민수'],
  17: ['강규진', '박동현', '왕성민', '이주연'],
  18: ['이상용', '이진복', '최윤정', '한유나'],
  19: ['백종현', '심준식', '윤소연', '최유성'],
  20: ['강현주', '곽도윤', '김재원', '조한결'],
  21: ['김웅비', '전해성', '정현경', '현명화'],
  22: ['김동현', '신승민', '오승우', '정경훈'],
  23: ['김도영', '김동환', '이준석', '최해림'],
  24: ['김가은', '김용현', '김주연', '윤병현'],
  25: ['김지호', '신홍기', '조건형', '차민지'],
  26: ['박효정', '이유업', '최원준', '한유지'],
  27: ['고두범', '공진성', '곽도겸', '이용재'],
  28: ['김민우', '신은섭', '이현제', '정인화'],
  29: ['김진욱', '안준영', '유지혜', '한태영'],
  30: ['김기현', '이예빈', '전근혁', '한지수'],
};
