import {
  CheckIn,
  Closing,
  Events,
  Guide,
  Hero,
  InstaCard,
  PreviewSlider,
  SeatFinder,
  Submit,
  Tabs,
  Timeline,
  Toast,
} from 'components/hackathonWelcome';
import { PREVIEW_DEFAULT } from 'components/hackathonWelcome/PreviewSlider';
import {
  color,
  defaultTab,
  EVENT_COUNT,
  isTabId,
  readStorage,
  SavedSeat,
  STORAGE_KEY,
  TabId,
  WelcomeContext,
  writeStorage,
} from 'components/hackathonWelcome/shared';
import {
  loadClarity,
  track,
  trackVisit,
} from 'components/hackathonWelcome/track';
import { hackathonWelcomeAt } from 'constants/hackathon';
import { HACKATHON_DAY_START } from 'database/hackathonWelcome';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';

/*
 * YAPP × goorm 해커톤 당일 참가자 안내. 참가자에게 링크(QR)로만 공유한다(검색엔진 제외, sitemap 미포함).
 * QR: /hackathon-welcome#seat(테이블), /hackathon-welcome#events(이벤트 부스)
 * 운영 확인: 행사 시작(당일 09:00) 전에 상단 캐릭터 그림을 2초 안에 5번 탭하면 시간 미리보기 슬라이더가 열린다.
 * 행사 뒤 /hackathon 페이지와 함께 지운다.
 */

type PanelId =
  | 'seat'
  | 'checkin'
  | 'timeline'
  | 'submit'
  | 'guide'
  | 'events'
  | 'insta';

/** 탭마다 보이는 영역 */
const PANELS_BY_TAB: Record<TabId, PanelId[]> = {
  seat: ['seat', 'checkin', 'insta'],
  timeline: ['timeline', 'insta'],
  submit: ['submit', 'guide'],
  events: ['events'],
};

/** 숨은 미리보기를 여는 탭 횟수와 시간 */
const SECRET_TAP_COUNT = 5;
const SECRET_TAP_WINDOW = 2000;

/** 토스트가 떠 있는 시간 */
const TOAST_DURATION = 2200;

const EVENT_TRACK_NAME = ['phototree', 'santa', 'certshot'];

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function HackathonWelcomePage() {
  /* 처음 열 탭은 시각과 주소(#seat 등)로 정하므로 브라우저에서 정한다. 정해지기 전에는 본문을 그리지 않는다 */
  const [tab, setTab] = useState<TabId | null>(null);
  const [seat, setSeat] = useState<SavedSeat | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const secretTapsRef = useRef<number[]>([]);
  const [toast, setToast] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const [eventsDone, setEventsDone] = useState<boolean[]>(() =>
    Array(EVENT_COUNT).fill(false),
  );
  const heroRef = useRef<HTMLElement>(null);
  const tabRef = useRef<TabId | null>(null);
  const scrollToGuideRef = useRef(false);

  useEffect(() => {
    setSeat(readStorage<SavedSeat | null>(STORAGE_KEY.seat, null));
    const savedEvents = readStorage<unknown>(STORAGE_KEY.events, null);
    if (Array.isArray(savedEvents))
      setEventsDone(
        Array.from({ length: EVENT_COUNT }, (_, i) => !!savedEvents[i]),
      );

    loadClarity();
    trackVisit();

    const hash = window.location.hash.slice(1);
    const start = isTabId(hash) ? hash : defaultTab(Date.now());
    tabRef.current = start;
    setTab(start);
    track(`tab_start_${start}`, { start_tab: start });
  }, []);

  const showTab = useCallback((id: TabId) => {
    if (tabRef.current === id) return;
    tabRef.current = id;
    setTab(id);
    track(`tab_${id}`);
    /* Next 라우터가 쓰는 history.state는 그대로 두고 주소의 # 만 바꾼다 */
    window.history.replaceState(window.history.state, '', `#${id}`);

    /* 탭이 화면 위에 붙어 있을 만큼 내려와 있으면, 새 탭의 처음이 보이게 탭 위치로 올린다 */
    const scroller = document.getElementById('__next');
    const hero = heroRef.current;
    if (!scroller || !hero) return;
    const top = hero.getBoundingClientRect().bottom + scroller.scrollTop + 14;
    if (scroller.scrollTop > top) scroller.scrollTop = top;
  }, []);

  /* 페이지를 연 채로 QR(#seat, #events)을 다시 찍어 주소의 # 만 바뀌어도 그 탭을 연다 */
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (isTabId(hash)) showTab(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [showTab]);

  const showGuide = useCallback(() => {
    scrollToGuideRef.current = true;
    if (tabRef.current === 'submit') {
      document.getElementById('guide')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      scrollToGuideRef.current = false;
      return;
    }
    showTab('submit');
  }, [showTab]);

  /* 다른 탭에서 '심사 방식 · 기준'으로 갈 때는 제출 탭이 그려진 뒤에 스크롤한다 */
  useEffect(() => {
    if (tab !== 'submit' || !scrollToGuideRef.current) return;
    scrollToGuideRef.current = false;
    document.getElementById('guide')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [tab]);

  const onSecretTap = useCallback(() => {
    const now = Date.now();
    if (now >= hackathonWelcomeAt(HACKATHON_DAY_START)) return;
    const taps = [
      ...secretTapsRef.current.filter((t) => now - t < SECRET_TAP_WINDOW),
      now,
    ];
    secretTapsRef.current = taps;
    if (taps.length < SECRET_TAP_COUNT) return;
    secretTapsRef.current = [];
    setPreview((prev) => prev ?? PREVIEW_DEFAULT);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), TOAST_DURATION);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const saveSeat = useCallback((value: SavedSeat) => {
    setSeat(value);
    writeStorage(STORAGE_KEY.seat, value);
  }, []);

  const toggleEvent = useCallback((index: number) => {
    setEventsDone((prev) => {
      const next = prev.map((v, i) => (i === index ? !v : v));
      writeStorage(STORAGE_KEY.events, next);
      if (next[index]) {
        track(`event_check_${EVENT_TRACK_NAME[index]}`);
        if (next.every(Boolean)) track('event_all3', { events_all: 'yes' });
      }
      return next;
    });
  }, []);

  const context = useMemo(
    () => ({
      preview,
      onSecretTap,
      seat,
      saveSeat,
      eventsDone,
      toggleEvent,
      showTab,
      showGuide,
      showToast,
    }),
    [
      preview,
      onSecretTap,
      seat,
      saveSeat,
      eventsDone,
      toggleEvent,
      showTab,
      showGuide,
      showToast,
    ],
  );

  const hidden = (panel: PanelId) =>
    tab === null || !PANELS_BY_TAB[tab].includes(panel);

  return (
    <WelcomeContext.Provider value={context}>
      <Page $withPreview={preview !== null}>
        <Inner>
          <Hero ref={heroRef} />
          <Tabs current={tab} onSelect={showTab} />
          {tab !== null && (
            <>
              <SeatFinder hidden={hidden('seat')} />
              <CheckIn hidden={hidden('checkin')} />
              <Submit hidden={hidden('submit')} />
              <Timeline hidden={hidden('timeline')} />
              <Guide hidden={hidden('guide')} />
              <Events hidden={hidden('events')} />
              <InstaCard hidden={hidden('insta')} />
            </>
          )}
          <Closing />
        </Inner>
      </Page>
      <Toast toast={toast} raised={preview !== null} />
      {preview !== null && (
        <PreviewSlider
          minutes={preview}
          onChange={setPreview}
          onClose={() => setPreview(null)}
        />
      )}
    </WelcomeContext.Provider>
  );
}

/* 눈 내리는 배경: 흰 점 + 옅은 파랑·주황 빛 번짐, 아래로 갈수록 흰색 */
const Page = styled.div<{ $withPreview: boolean }>`
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  /* 미리보기 슬라이더가 떠 있으면 맨 아래 내용이 가리지 않게 */
  padding: 18px 16px ${({ $withPreview }) => ($withPreview ? 100 : 44)}px;
  overflow-x: clip;
  background-color: ${color('bg')};
  background-image: radial-gradient(
      3px 3px at 12% 4%,
      ${color('white', 0.8)},
      transparent
    ),
    radial-gradient(2px 2px at 78% 3%, ${color('white', 0.8)}, transparent),
    radial-gradient(3px 3px at 46% 12%, ${color('white', 0.67)}, transparent),
    radial-gradient(2px 2px at 90% 20%, ${color('white', 0.8)}, transparent),
    radial-gradient(3px 3px at 8% 30%, ${color('white', 0.67)}, transparent),
    radial-gradient(2px 2px at 64% 42%, ${color('white', 0.8)}, transparent),
    radial-gradient(3px 3px at 26% 55%, ${color('white', 0.67)}, transparent);
  background-size: 420px 900px;
  color: ${color('text')};
  line-height: 1.5;
  word-break: keep-all;
  overflow-wrap: anywhere;

  &::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background: radial-gradient(
        520px 460px at 8% 18%,
        ${color('blue_light', 0.22)},
        transparent 70%
      ),
      radial-gradient(
        460px 420px at 96% 48%,
        ${color('orange', 0.12)},
        transparent 70%
      ),
      radial-gradient(
        560px 520px at 18% 92%,
        ${color('blue_light', 0.18)},
        transparent 70%
      );
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background: linear-gradient(
      to bottom,
      ${color('white', 0)} 0,
      ${color('white', 0.55)} 900px,
      ${color('white')} 1600px
    );
  }
`;

const Inner = styled.div`
  position: relative;
  z-index: 1;
  max-width: 460px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;

  /* 굵게 표시의 기본 굵기. :where로 감싸 각 컴포넌트가 정한 굵기가 이긴다 */
  :where(b, strong) {
    font-weight: 600;
  }
`;

export default HackathonWelcomePage;
