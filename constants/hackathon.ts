/*
 * 해커톤 랜딩(/hackathon) 링크와 섹션 앵커.
 * 링크는 아직 확정 전이다. 확정되면 여기만 바꾼다.
 */

/** 행사 장소(아키스케치 성수) 네이버 지도 */
export const HACKATHON_VENUE_LINK = 'https://naver.me/GsjpGnlb';

/** 참가 신청 구글폼 */
export const HACKATHON_APPLY_LINK = 'https://forms.gle/4nZzxhpWoCk18PZ8A';

/** FAQ의 특정 질문을 펼치고 FAQ로 이동시키는 이벤트. detail: { topic } */
export const HACKATHON_FAQ_OPEN_EVENT = 'hackathon:faq-open';
export type HackathonFaqTopic = 'deposit';

/** 전용 헤더 메뉴가 스크롤해 가는 섹션의 id */
export const HACKATHON_SECTION_ID = {
  archive: 'archive', // 프로젝트 아카이브 — 헤더 "프로젝트" (참가작이 있을 때만)
  intro: 'intro', // 01_행사소개 — 헤더 "행사 안내"
  recruit: 'recruit', // 05_모집안내 — 헤더 "모집 안내"
  award: 'award', // 06_시상안내 — 헤더 "시상 안내"
  faq: 'faq', // 09_FAQ — 헤더 "FAQ"
} as const;

/*
 * 해커톤 당일 참가자 안내(/hackathon-welcome).
 * 시각은 모두 행사 당일 한국 시간이다. 일정·명단·와이파이는 database/hackathonWelcome.ts에 있다.
 */

/** 행사 날짜(YYYY-MM-DD) */
export const HACKATHON_WELCOME_DATE = '2026-12-19';

/** 행사 당일 HH:MM(한국 시간)의 타임스탬프 */
export const hackathonWelcomeAt = (hhmm: string) =>
  Date.parse(`${HACKATHON_WELCOME_DATE}T${hhmm}:00+09:00`);

/** 결과물 제출 구글폼 */
export const HACKATHON_SUBMIT_FORM_LINK =
  'https://docs.google.com/forms/d/e/1FAIpQLSe5W87Lq6_EzurzIdhkvQ1jK_eHmMEayHHHjj0fsYfI7eTsSQ/viewform?usp=dialog';

/** 결과물 제출 버튼이 열리는 시각(해커톤 시작). 전에 누르면 토스트로 안내한다 */
export const HACKATHON_SUBMIT_OPEN_AT = '10:00';

/** 결과물 제출 마감 */
export const HACKATHON_SUBMIT_DEADLINE = '17:00';

/** 포토 트리 사진 업로드 페이지. 비워 두면 '인화할 사진 올리기' 버튼이 비활성으로 보인다. */
export const HACKATHON_PHOTO_UPLOAD_LINK =
  'https://christmas-photo-post.vercel.app/';

/** '인화할 사진 올리기' 버튼이 열리는 시각(포토 트리 시작). 전에 누르면 토스트로 안내한다 */
export const HACKATHON_PHOTO_UPLOAD_OPEN_AT = '11:30';

/** YAPP 공식 인스타그램 */
export const HACKATHON_INSTAGRAM_LINK = 'https://www.instagram.com/about.yapp/';

/** '내 자리 찾기'를 여는 시각. 이 전에는 검색 대신 안내 문구만 보인다. */
export const HACKATHON_SEAT_OPEN_AT = '08:00';

/**
 * Microsoft Clarity 프로젝트 ID. 비워 두면 측정 코드를 불러오지 않는다.
 * 이벤트 목록은 components/hackathonWelcome/track.ts에 있다.
 */
export const HACKATHON_CLARITY_ID = 'zus3sfnexu';

/** 화면에 보이는 행사 날짜 */
export const HACKATHON_WELCOME_DATE_TEXT = '12월 19일 (토)';
