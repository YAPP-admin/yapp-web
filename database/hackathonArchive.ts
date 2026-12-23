/*
 * 해커톤 프로젝트 아카이브(/hackathon의 '프로젝트 아카이브' 섹션).
 * 자료는 '얍커톤 프로젝트 아카이브 공개 동의 및 자료 제출' 구글폼으로 받는다.
 * 팀원 절반 이상이 공개에 동의한 팀만 넣는다.
 *
 * - 목록에는 이 배열 순서대로 보인다.
 * - 배열이 비어 있으면 섹션과 헤더 메뉴가 보이지 않는다.
 * - 이미지는 public/assets/images/hackathon/archive/에 <slug>_<n>.webp로 넣는다(첫 장이 썸네일).
 *   16:9 화면 캡처 기준(카드·상세 모두 16:9 칸), 폭 2080px 이하 WebP. 소개 장표가 PDF면 장마다 이미지로 바꿔 넣는다.
 */

export const HACKATHON_ARCHIVE_IMAGE_PATH = '/assets/images/hackathon/archive';

export interface HackathonProject {
  /** 영문 소문자·숫자·하이픈. 상세 주소(#project-<slug>)와 이미지 파일 이름에 쓴다 */
  slug: string;
  /** 조 번호. 팀원 이름은 이 번호로 당일 명단에서 찾는다 */
  team: number;
  /** 팀원 이름. 당일 명단에 없는 조(예시 항목 등)일 때만 직접 넣는다 */
  members?: string[];
  /** 서비스 이름 */
  title: string;
  /** 서비스 소개 요약. 상세 맨 위에 보인다(목록 카드에는 보이지 않는다) */
  summary: string;
  /** 서비스 소개 본문. 줄바꿈은 그대로 보인다 */
  description: string;
  /** 서비스 URL. 비우면 '서비스 보러가기' 버튼이 보이지 않는다 */
  url?: string;
  /** 이미지 파일 이름(HACKATHON_ARCHIVE_IMAGE_PATH 기준). 첫 장이 썸네일 */
  images: string[];
  /**
   * AI 활용 보고서 쪽 이미지(HACKATHON_ARCHIVE_IMAGE_PATH 기준). 위아래로 이어서 보인다.
   * 폼으로 받은 PDF를 scripts/hackathon-report-to-webp.sh로 바꾸면 이 배열을 출력해 준다.
   */
  aiReportPages?: string[];
  /** 수상 내역. 수상 팀만 넣는다(예: '대상'). 상세의 '수상 내역'에만 보인다 */
  award?: string;
}

/**
 * 화면에 넘기는 참가작. 팀원 이름은 폼으로 받지 않고, 당일 명단(database/hackathonWelcome.ts의
 * HACKATHON_TEAMS)에서 조 번호로 찾아 빌드 때 붙인다(utils/getHackathonArchive.ts).
 */
export interface HackathonProjectWithMembers extends HackathonProject {
  members: string[];
}

/** 수상 내역 앞에 붙는 대회 이름 */
export const HACKATHON_ARCHIVE_EVENT_NAME = 'YAPPKATHON 2026';

/*
 * 지금은 화면 확인용 예시만 있다(제목에 '(예시)', 0조, 가짜 팀원).
 * 실제 참가작을 넣을 때 EXAMPLE_PROJECT와 EXAMPLE_AWARDS까지 함께 지운다.
 */
const EXAMPLE_PROJECT: HackathonProject = {
  slug: 'example-santa',
  team: 0,
  members: ['김야뿌', '이야뿌', '박야뿌', '최야뿌'],
  title: '(예시) 산타의 모쏠 탈출',
  summary:
    '300년째 모태솔로인 산타에게 플러팅 메시지를 보내면, AI가 채점해 크리스마스 데이트 상대를 뽑는 얍커톤 현장 이벤트',
  description:
    '「산타의 모쏠 탈출」은 YAPP × goorm 2026 얍커톤 현장에서 운영한 AI 플러팅 이벤트예요.\n참가자는 부스에서 명찰 번호, 이름, 성별을 입력하고 산타에게 300자 이내의 메시지를 최대 2번 보낼 수 있어요.\nAI가 창의성, 유머, 설렘, 연관성을 공개하지 않은 기준으로 엄격하게 채점하고, 산타의 답장까지 실시간으로 만들어 줘요.\n점수를 조작하려는 메시지는 자동으로 걸러져서 누구에게나 공정한 승부가 돼요.\n행사가 끝나면 산타의 마음을 사로잡은 남녀 각 1명을 무대에서 공개합니다.',
  url: 'https://www.yapp.co.kr',
  images: ['santa-mosol_1.webp', 'santa-mosol_2.webp', 'santa-mosol_3.webp'],
  aiReportPages: ['santa-mosol_report_1.webp'],
};

/** 앞 다섯 개가 본선 진출작, 그중 셋이 수상작인 모습을 보여 주기 위한 예시 */
const EXAMPLE_AWARDS = ['대상 (예시)', '최우수상 (예시)', '우수상 (예시)'];

export const HACKATHON_PROJECTS: HackathonProject[] = Array.from(
  { length: 12 },
  (_, index) => ({
    ...EXAMPLE_PROJECT,
    slug: `example-santa-${index + 1}`,
    title: `${EXAMPLE_PROJECT.title} ${index + 1}`,
    /* getStaticProps는 undefined를 못 넘기므로 상이 없으면 키를 뺀다 */
    ...(EXAMPLE_AWARDS[index] && { award: EXAMPLE_AWARDS[index] }),
  }),
);
