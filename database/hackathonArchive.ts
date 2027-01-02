/*
 * 해커톤 프로젝트 아카이브(/hackathon의 '프로젝트 아카이브' 섹션).
 * 자료는 '얍커톤 프로젝트 아카이브 공개 동의 및 자료 제출' 구글폼으로 받았다.
 * 실제 참석 팀원 절반 이상이 공개에 동의한 조만 넣는다(미응답은 동의로 보지 않는다).
 *
 * - 목록에는 이 배열 순서대로 보인다(본선 진출 조를 앞에 둔다).
 * - 배열이 비어 있으면 섹션과 헤더 메뉴가 보이지 않는다.
 * - 이미지는 public/assets/images/hackathon/archive/에 <slug>_<n>.webp로 넣는다(첫 장이 썸네일).
 *   16:9 화면 캡처 기준(카드·상세 모두 16:9 칸), 폭 1920px 이하 WebP.
 * - 공개 전 확인: 이미지·보고서 속 실명은 memberNames에 있는 사람만 남기고 가린다(○○○).
 *   연락처·토큰도 가리고, 서비스 링크는 직접 열어 본 것만 넣는다.
 */

export const HACKATHON_ARCHIVE_IMAGE_PATH = '/assets/images/hackathon/archive';

export interface HackathonProject {
  /** 영문 소문자·숫자·하이픈. 상세 주소(#project-<slug>)와 이미지 파일 이름에 쓴다 */
  slug: string;
  /** 조 번호 */
  team: number;
  /** 행사 당일 실제로 참석한 팀원 수 */
  memberCount: number;
  /**
   * 이름을 공개하는 팀원(formatHackathonMembers 참고). 운영진이 정한 공개 동의자 명단만 넣는다.
   * 동의하지 않았거나 응답하지 않은 사람의 이름·응답 여부는 이 파일에 적지 않는다.
   */
  memberNames?: string[];
  /** 서비스 이름 */
  title: string;
  /** 서비스 소개 요약. 상세 맨 위에 보인다(목록 카드에는 보이지 않는다). 없으면 칸을 숨긴다 */
  summary?: string;
  /** 서비스 소개 본문. 줄바꿈은 그대로 보인다. 없으면 '서비스 소개' 칸이 보이지 않는다 */
  description?: string;
  /** 서비스 URL. 비우면 '서비스 보러가기' 버튼이 보이지 않는다 */
  url?: string;
  /**
   * 이미지 파일 이름(HACKATHON_ARCHIVE_IMAGE_PATH 기준). 첫 장이 썸네일.
   * 비우면 카드에는 서비스 이름을 적은 기본 썸네일이 보이고, 상세에는 이미지 칸이 없다.
   */
  images: string[];
  /** AI 활용 보고서 쪽 이미지(HACKATHON_ARCHIVE_IMAGE_PATH 기준). 위아래로 이어서 보인다 */
  aiReportPages?: string[];
  /** 행사 뒤에 이어서 발전시킨 서비스. 행사 당일 결과물과 섞지 않고 따로 보인다 */
  afterEvent?: {
    title: string;
    description: string;
    url?: string;
  };
  /** 본선 진출 여부. 수상과는 별개이고 화면에는 보이지 않는다 */
  finalist?: boolean;
  /**
   * 수상 명칭. 공식 시상 결과로 확인된 것만 넣는다(임의로 만들지 않는다).
   * 상세의 '수상 내역' 칸에만 보이고, 수상작은 목록 맨 앞에 awardRank 순으로 놓인다.
   */
  award?: string;
  /** 수상 순위(1이 가장 높다). award와 함께 넣는다 */
  awardRank?: number;
}

/**
 * 팀원 표기. 상세 모달의 '팀원' 칸에 쓴다(목록 카드에는 조 번호만 보인다).
 * - 기준 인원은 행사 당일 실제 참석한 팀원 수(memberCount, 결석자 제외)다.
 * - 이름 공개 대상(memberNames)만 이름을 보이고, 나머지는 '외 N명'으로 묶는다.
 *   비동의·미응답을 구분해 보이지 않는다.
 * 예: 4명 공개 '가, 나, 다, 라' / 2명 공개 '가, 나 외 2명' / 0명 공개 '4인 팀'
 */
export const formatHackathonMembers = ({
  memberCount,
  memberNames = [],
}: Pick<HackathonProject, 'memberCount' | 'memberNames'>): string => {
  const names = memberNames.slice(0, memberCount);
  const others = memberCount - names.length;
  if (names.length === 0) return `${memberCount}인 팀`;
  if (others === 0) return names.join(', ');
  return `${names.join(', ')} 외 ${others}명`;
};

/** 수상 내역 앞에 붙는 대회 이름 */
export const HACKATHON_ARCHIVE_EVENT_NAME = 'YAPPKATHON 2026';

/*
 * 2026-12-28 21:51 기준 동의 집계(마감 뒤 동의 포함)로 공개 기준을 넘은 9개 조에,
 * 2027-01-02까지 받은 추가 동의로 기준을 넘은 9조를 더한 10개 조.
 * - 화면 순서는 아래 HACKATHON_PROJECTS가 정한다: 수상작(수상 순위순) → 나머지(조 번호순).
 * - 수상(운영진 확인): 대상 3조, 최우수상 13조, 우수상 2조.
 * - 1·7·8·9·11·13조는 아카이브 자료를 내지 않아 행사 당일 서비스명·URL·AI 활용 보고서만 넣은 최소 카드다.
 *   1·7·8·11조 썸네일은 운영진이 서비스 첫 화면을 캡처해 넣었다(2026-12-28). 9·13조는 서비스가 종료돼 기본 썸네일.
 *   요약·소개를 받으면 그 조만 채운다.
 * - 글은 참가자가 제출한 그대로 두되, 요약의 줄바꿈만 한 줄로 이었다.
 */
const PROJECTS: HackathonProject[] = [
  {
    slug: 'snow-cafe-village',
    team: 2,
    finalist: true,
    award: '우수상',
    awardRank: 3,
    memberCount: 4,
    memberNames: ['강현준', '윤여원', '이주승', '피승룡'],
    title: '스노우 카페 빌리지',
    summary:
      '혼자 보내는 크리스마스에 모르는 사람과도 태그로 통하고 양질의 대화를 나눌 수 있게 돕는 2D 픽셀 메타버스',
    description:
      '[기획 배경] 크리스마스때 혼자 지내는 경우 우울해지는 경향이 있어 낯선 사람들과도 만날 수 있는 메타버스로 양질의 대화를 나누며 서로 교류하는 경험을 제공하여 새로운 인연을 만들고, 특별한 날을 의미있게 보내고자 하였습니다.\n[주요 기능 및 특징]\n1. 대화의 집: AI가 부여한 태그가 겹치는 대상과 개인적인 대화를 할 수 있는 공간\n2. 마을 광장: 마을에 세워진 크리스마스 트리에서 메세지 작성과 크리스마스 장식으로 트리를 꾸미는 공간\n3. 카페: 밸런스 게임으로 나오는 질문으로 대화 주제를 제공하여 자연스럽게 대화할 수 있는 공간\n4. 음악 라운지: 다양한 장르의 캐롤 음악을 제공하여 추천곡 선정하여 재밌게 노는 공간\n5. 눈사람 만들기 & 눈싸움: 눈을 굴리며 눈덩이를 모으거나 눈사람을 만들어 서로 놀이를 하는 기능\n6. 아이스링크장: 다양한 사람들이 스케이팅을 타는 곳으로, 역동적인 플레이를 즐길 수 있는 공간',
    // 당일 제출 URL은 404라 넣지 않았다
    images: [
      'snow-cafe-village_1.webp',
      'snow-cafe-village_2.webp',
      'snow-cafe-village_3.webp',
      'snow-cafe-village_4.webp',
      'snow-cafe-village_5.webp',
      'snow-cafe-village_6.webp',
      'snow-cafe-village_7.webp',
      'snow-cafe-village_8.webp',
    ],
    aiReportPages: ['snow-cafe-village_report_1.webp'],
  },
  {
    slug: 'x-mas',
    team: 3,
    finalist: true,
    award: '대상',
    awardRank: 1,
    memberCount: 4,
    memberNames: ['김성현', '사민경', '유소희', '정수현'],
    title: 'X-MAS',
    summary:
      '기념일만 되면 보내고 싶은 “잘 지내…?”, 이제 X-MAS 마을에 편지로 남기세요. 둘만의 기억이 일치하고 서로 동의할 때만 익명 대화가 열려요.',
    description:
      '“첫눈이 오면, 너도 내 생각을 할까?”\n헤어진 사람에게 안부를 묻고 싶어도 그 연락이 반가울지 몰라 망설이는 마음에서 X-MAS를 시작했어요.\nX-MAS는 크리스마스 마을을 거닐며 전 연인과의 재회를 게임처럼 경험하는 서비스예요.\n두 사람은 X우체국에서 처음 만난 곳, 연인이 된 날 등 여섯 가지 기억을 각자 편지에 적어요.\n두 편지의 기억이 닮으면 서로에게 대화를 제안하고, 둘 다 수락해야 익명 채팅방이 열려요.\n매칭을 기다리며 마을에 흐르는 ‘재회하는 주파수’를 듣거나 ‘X를 찾습니다’ 게시판에 못다 한 말을 남길 수 있어요.',
    // 당일 URL은 지금 후속 서비스(주파수 싸우나)로 바뀌어 있어 당일 결과물 링크로 넣지 않았다
    images: [
      'x-mas_1.webp',
      'x-mas_2.webp',
      'x-mas_3.webp',
      'x-mas_4.webp',
      'x-mas_5.webp',
      'x-mas_6.webp',
      'x-mas_7.webp',
      'x-mas_8.webp',
    ],
    aiReportPages: ['x-mas_report_1.webp'],
    afterEvent: {
      title: '주파수 싸우나',
      description:
        '얍커톤 이후에는 짝사랑 중인 분들도 편하게 마음을 나눌 수 있도록 X-MAS를 ‘주파수 싸우나’로 발전시켰어요.\n사주로 연애 고민을 풀어 보고, 지금 내 마음에 맞는 사우나에 들어가 주파수를 들으며 쉬어 갈 수 있어요.\n다시 만나고 싶은 사람이 있다면 재회방에서 639Hz를, 몰래 좋아하는 사람이 있다면 짝사랑방에서 528Hz를 들어 보세요.',
      url: 'https://xauna.app',
    },
  },
  {
    slug: 'daeta-claus',
    team: 13,
    finalist: true,
    award: '최우수상',
    awardRank: 2,
    memberCount: 4,
    memberNames: ['김대희', '김주원', '정시빈'],
    title: '대타클로스',
    // 당일 제출 URL은 도메인이 조회되지 않아(서비스 종료로 보임) 넣지 않았다
    images: [],
    aiReportPages: ['daeta-claus_report_1.webp'],
  },
  {
    slug: 'solo-santa',
    team: 15,
    memberCount: 4,
    memberNames: ['김민서', '나선아', '이승민'],
    title: '솔로 산타 긴급 채용',
    summary:
      '솔로라서 합격!🎅 크리스마스를 혼자 보내는 솔로를 산타로 채용합니다. 면접과 미니게임, 산타에게 위로 편지를 받고, 여러분도 누군가의 산타가 되어 따뜻한 편지를 전해보세요 💌',
    description:
      '크리스마스를 혼자 보내는 사람들도 즐거운 시간을 보낼 수 있도록 ‘솔로 산타 긴급 채용’을 기획했습니다.\n산타가 부족한 북극 주식회사에 지원해 눈사람 캐릭터로 산타 마을을 누비며 신입 산타의 하루를 경험합니다.\n1. 산타 면접 – 유쾌한 질문으로 시작해 한 해를 돌아보는 6가지 질문에 답합니다.\n2. AI 합격 결과 - 면접 답변을 바탕으로 AI 산타가 부서와 특수 능력을 부여하고 맞춤형 위로 편지를 전합니다.\n3. 산타 업무 - 식당 서빙, 커플 청소하기, 커플 피해 집에 가기 등 3가지 미니게임을 즐깁니다.\n4. 나만의 트리 - 크리스마스 트리를 직접 꾸미고 기념사진을 카드로 저장합니다.\n5. 편지 공유 - 기념사진과 마음을 담은 크리스마스 편지를 작성해 친구에게 링크로 전달합니다.\n회원가입 없이 링크 하나로 참여할 수 있으며, 혼자서도 즐겁게 놀고 소중한 사람들과 따뜻한 마음을 나눌 수 있도록 기획했습니다.',
    url: 'https://ssibomeokjo.vercel.app/',
    images: [
      'solo-santa_1.webp',
      'solo-santa_2.webp',
      'solo-santa_3.webp',
      'solo-santa_4.webp',
      'solo-santa_5.webp',
      'solo-santa_6.webp',
      'solo-santa_7.webp',
      'solo-santa_8.webp',
      'solo-santa_9.webp',
    ],
    aiReportPages: ['solo-santa_report_1.webp'],
  },
  {
    slug: 'ai-light-show',
    team: 22,
    memberCount: 4,
    memberNames: ['신승민', '정경훈'],
    title: 'AI 공연 연출가',
    summary:
      '객석 휴대폰 불빛을 좌석별로 맞춰, 관리자가 말로 연출하는 크리스마스 공연을 만든다.',
    url: 'https://lights.solhun.com',
    images: ['ai-light-show_1.webp'],
    aiReportPages: ['ai-light-show_report_1.webp'],
  },
  {
    slug: 'solo-shelter',
    team: 1,
    memberCount: 4,
    memberNames: ['백승유', '임재영'],
    title: '솔로 대피소',
    url: 'https://team1-mvp.vercel.app/',
    images: ['solo-shelter_1.webp'],
    aiReportPages: ['solo-shelter_report_1.webp'],
  },
  {
    slug: 'merry-darry',
    team: 7,
    memberCount: 4,
    memberNames: ['이나의', '장예나'],
    title: '메리대리',
    url: 'https://merrydarry.vercel.app',
    images: ['merry-darry_1.webp'],
    aiReportPages: ['merry-darry_report_1.webp'],
  },
  {
    slug: 'sullo-jiok',
    team: 8,
    memberCount: 4,
    memberNames: ['이시우', '한예원'],
    title: '술로지옥',
    url: 'https://yapp8.suitestudy.com/',
    images: ['sullo-jiok_1.webp'],
    aiReportPages: ['sullo-jiok_report_1.webp'],
  },
  {
    slug: 'solomas',
    team: 9,
    finalist: true,
    memberCount: 4,
    memberNames: ['맹소현', '임성주'],
    title: '솔로마스',
    // 서비스가 종료돼 URL이 없고, 아카이브 자료·보고서도 아직 받지 않았다
    images: [],
  },
  {
    slug: 'ansan-jalbu',
    team: 11,
    memberCount: 4,
    memberNames: ['최민서', '최재원'],
    title: '안산잘부',
    url: 'https://yappthon.vercel.app/',
    images: ['ansan-jalbu_1.webp'],
    aiReportPages: ['ansan-jalbu_report_1.webp'],
  },
];

/** 화면에 보이는 순서: 수상작을 수상 순위순으로 맨 앞에, 나머지는 조 번호순 */
export const HACKATHON_PROJECTS: HackathonProject[] = [...PROJECTS].sort(
  (a, b) =>
    (a.awardRank ?? Infinity) - (b.awardRank ?? Infinity) || a.team - b.team,
);
