import {
  HACKATHON_WELCOME_DATE_TEXT,
  hackathonWelcomeAt,
} from 'constants/hackathon';
import { createContext, useContext, useEffect, useState } from 'react';
import styled, { css, DefaultTheme, keyframes } from 'styled-components';
import theme, { PaletteKeyTypes } from 'styles/theme';

/*
 * 해커톤 당일 참가자 안내(/hackathon-welcome) 공용 요소.
 * 모바일 한 화면(최대 폭 460px)용 페이지다. 데스크톱에서도 같은 폭으로 가운데에 둔다.
 */

/* ───────── 색 ───────── */

type StripPrefix<K> = K extends `hackathon_welcome_${infer Name}`
  ? Name
  : never;
export type WelcomeColor = StripPrefix<PaletteKeyTypes> | 'white';

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

const resolve = (palette: DefaultTheme['palette'], name: WelcomeColor) =>
  name === 'white'
    ? palette.white
    : palette[`hackathon_welcome_${name}` as PaletteKeyTypes];

/** 팔레트의 hackathon_welcome_* 색. alpha를 주면 같은 색의 투명도 버전 */
export const color =
  (name: WelcomeColor, alpha?: number) =>
  ({ theme: { palette } }: { theme: DefaultTheme }) => {
    const hex = resolve(palette, name);
    return alpha === undefined ? hex : `rgba(${hexToRgb(hex)}, ${alpha})`;
  };

/** keyframes처럼 theme을 받을 수 없는 곳에서 쓰는 같은 색 */
export const staticColor = (name: WelcomeColor, alpha?: number) =>
  color(name, alpha)({ theme });

/** 글자 크기·굵기·자간(em). 줄 높이는 주지 않으면 이어받는다 */
export const font = (
  size: number,
  weight: 400 | 500 | 600 | 700,
  letterSpacing = 0,
  lineHeight?: number,
) => css`
  font-size: ${size}px;
  font-weight: ${weight};
  letter-spacing: ${letterSpacing}em;
  ${lineHeight !== undefined && `line-height: ${lineHeight};`}
`;

/** 카드 그림자(원본 시안의 두 겹 그림자) */
export const softShadow = css`
  box-shadow: 0 1px 2px ${color('navy', 0.08)}, 0 2px 8px ${color('navy', 0.05)};
`;

/** '12월 19일 08:00에 열려요'. 아직 열리지 않은 기능의 안내 문구 */
export const opensAtText = (hhmm: string) =>
  `${HACKATHON_WELCOME_DATE_TEXT.replace(/ \(.\)$/, '')} ${hhmm}에 열려요`;

/* ───────── 탭 ───────── */

export const TAB_IDS = ['seat', 'timeline', 'submit', 'events'] as const;
export type TabId = (typeof TAB_IDS)[number];
export const isTabId = (value: string): value is TabId =>
  (TAB_IDS as readonly string[]).includes(value);

/** 지금 시각에 처음 열 탭: 10시 전 체크인, 17시 전 제출, 그 뒤 타임라인 */
export const defaultTab = (now: number): TabId => {
  if (now < hackathonWelcomeAt('10:00')) return 'seat';
  if (now < hackathonWelcomeAt('17:00')) return 'submit';
  return 'timeline';
};

/* ───────── 브라우저 저장소 (이 기기에만 저장) ───────── */

export const STORAGE_KEY = {
  visits: 'yk-visits',
  seat: 'yk-seat',
  events: 'yk-ev',
  checklist: 'yk-ck',
} as const;

export const readStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return (JSON.parse(raw) as T) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeStorage = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 사생활 보호 모드 등에서 저장이 막혀도 화면은 그대로 동작한다 */
  }
};

/* ───────── 페이지 상태 ───────── */

/** 마지막으로 찾은 내 자리. q: 이름, ph: 전화번호 뒷자리, t: 조 */
export interface SavedSeat {
  q: string;
  ph: string;
  t: number;
}

export const EVENT_COUNT = 3;

interface WelcomeState {
  /** 시간 미리보기의 행사 당일 분(0시 기준). 미리보기를 열지 않았으면 null */
  preview: number | null;
  /** 히어로 그림을 탭할 때마다 부른다. 행사 시작 전에 2초 안에 5번이면 미리보기를 연다 */
  onSecretTap: () => void;
  seat: SavedSeat | null;
  saveSeat: (seat: SavedSeat) => void;
  eventsDone: boolean[];
  toggleEvent: (index: number) => void;
  showTab: (id: TabId) => void;
  /** 제출 탭을 열고 심사 방식·기준으로 스크롤 */
  showGuide: () => void;
  /** 화면 아래에 잠깐 떴다 사라지는 안내 */
  showToast: (message: string) => void;
}

export const WelcomeContext = createContext<WelcomeState | null>(null);

export const useWelcome = () => {
  const state = useContext(WelcomeContext);
  if (!state) throw new Error('WelcomeContext가 없습니다');
  return state;
};

/**
 * 지금 시각. 서버에서 그린 HTML과 어긋나지 않게 처음에는 null이고, 브라우저에서 정해진다.
 * 시간 미리보기를 열었으면 미리보기 시각을 돌려준다.
 */
export const useNow = (interval: number) => {
  const { preview } = useWelcome();
  const [real, setReal] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setReal(Date.now());
    tick();
    const id = setInterval(tick, interval);
    return () => clearInterval(id);
  }, [interval]);

  if (real === null) return null;
  return preview === null
    ? real
    : hackathonWelcomeAt('00:00') + preview * 60_000;
};

/* ───────── 섹션 ───────── */

const panelIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

/** 탭에 따라 보이고 숨는 섹션. 다시 보일 때마다 살짝 올라오며 나타난다 */
export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 4px;
  animation: ${panelIn} 220ms ease-out;

  &[hidden] {
    display: none;
  }
`;

/** 위쪽에 구분선이 있는 섹션(체크인 안내, 심사 방식·기준) */
export const DividedSection = styled(Section)`
  margin-top: 16px;
  padding-top: 48px;
  background: linear-gradient(${color('line')}, ${color('line')}) top / 100% 1px
    no-repeat;
`;

export const SectionTitle = styled.h2`
  margin: 0;
  ${font(20, 700, -0.02, 1.4)};
  color: ${color('navy')};
`;

/** 병아리 그림 + 섹션 제목 */
export const SectionHead = styled.div<{ $gap?: number }>`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: ${({ $gap }) => $gap ?? 8}px;

  > img {
    flex: none;
    width: 38px;
    height: auto;
  }
`;

export const IMAGE_PATH = '/assets/images/hackathon/welcome';

/** 빨간 테두리 경고 상자 */
export const Warning = styled.p`
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 14px;
  border-radius: 14px;
  background: ${color('white')};
  box-shadow: inset 0 0 0 1px ${color('red_border')};
  ${font(14, 600, -0.005)};
  color: ${color('red_text_3')};

  > svg {
    flex: none;
    color: ${color('red')};
  }
`;

/** 흰 바탕 + 회색 테두리 버튼(링크) */
export const OutlineLink = styled.a`
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: 14px;
  background: ${color('white')};
  box-shadow: inset 0 0 0 1px ${color('border')};
  ${font(14, 600, -0.005)};
  color: ${color('navy')};
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;
