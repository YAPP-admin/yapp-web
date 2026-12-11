import { HACKATHON_CLARITY_ID } from 'constants/hackathon';
import { readStorage, STORAGE_KEY, writeStorage } from './shared';

/*
 * Microsoft Clarity 측정. constants/hackathon.ts의 HACKATHON_CLARITY_ID가 비어 있으면 아무것도 하지 않는다.
 * Clarity 대시보드 → Filters → Smart events / Custom tags에서 본다.
 *
 * | 보고 싶은 것 | 이벤트 / 태그 |
 * | 방문·재방문 | first_visit, revisit / 태그 visit_n(1~5+), open_hour(00~23), entry(#seat, #events, direct) |
 * | 자리 찾기 | seat_search → seat_found / seat_samename(동명이인) / seat_notfound, 자동 복원 seat_restored |
 * | 탭 | tab_start_<탭>(처음 열린 탭), tab_<탭>(눌러서 이동) |
 * | 제출 | form_click, checklist_tick, checklist_all |
 * | 이벤트 | event_check_phototree / _santa / _certshot, event_all3, upload_click |
 * | 기타 | wifi_copy, insta_click |
 *
 * 녹화에서 가리는 영역(data-clarity-mask): 이름 입력창, 자리 찾기 결과, 조 배치도, 와이파이 목록
 */

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: Clarity;
  }
}

/** Clarity 스크립트를 한 번만 불러온다. 불러오기 전에 남긴 기록은 줄을 세워 뒀다가 보낸다 */
export const loadClarity = () => {
  if (!HACKATHON_CLARITY_ID || window.clarity) return;
  const queue: Clarity = (...args: unknown[]) => {
    (queue.q = queue.q || []).push(args);
  };
  window.clarity = queue;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${HACKATHON_CLARITY_ID}`;
  document.head.appendChild(script);
};

export const track = (
  name: string | null,
  tags?: Record<string, string | number>,
) => {
  try {
    const clarity = window.clarity;
    if (typeof clarity !== 'function') return;
    if (name) clarity('event', name);
    if (tags)
      Object.entries(tags).forEach(([key, value]) =>
        clarity('set', key, String(value)),
      );
  } catch {
    /* 측정 실패는 화면에 영향을 주지 않는다 */
  }
};

/** 몇 번째 방문인지, 몇 시에 열었는지, 어디로 들어왔는지(QR #seat / #events) */
export const trackVisit = () => {
  const visits = (Number(readStorage(STORAGE_KEY.visits, 0)) || 0) + 1;
  writeStorage(STORAGE_KEY.visits, visits);
  const hour = new Date().getHours();
  track(visits > 1 ? 'revisit' : 'first_visit', {
    visit_n: visits >= 5 ? '5+' : visits,
    open_hour: String(hour).padStart(2, '0'),
    entry: location.hash.slice(1) || 'direct',
  });
};
