import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { color, font, TAB_IDS, TabId } from '../shared';

const TAB_LABEL: Record<TabId, string> = {
  seat: '체크인',
  timeline: '타임라인',
  submit: '제출',
  events: '이벤트',
};

interface TabsProps {
  current: TabId | null;
  onSelect: (id: TabId) => void;
}

/*
 * 상단 탭. 스크롤하면 화면 위에 붙고, 붙은 동안에는 반투명 흐림 배경이 깔린다.
 * 이 사이트는 창이 아니라 #__next 안에서 스크롤된다(styles/global-styles.ts).
 */
function Tabs({ current, onSelect }: TabsProps) {
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Partial<Record<TabId, HTMLButtonElement>>>({});

  useEffect(() => {
    const scroller = document.getElementById('__next');
    if (!scroller) return;
    const check = () => {
      const nav = navRef.current;
      if (!nav) return;
      setStuck(
        nav.getBoundingClientRect().top <= 0.5 && scroller.scrollTop > 0,
      );
    };
    check();
    scroller.addEventListener('scroll', check, { passive: true });
    return () => scroller.removeEventListener('scroll', check);
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    const index = TAB_IDS.findIndex((id) => id === current);
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1) % TAB_IDS.length;
    else if (e.key === 'ArrowLeft')
      next = (index - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TAB_IDS.length - 1;
    if (next === null) return;
    e.preventDefault();
    const id = TAB_IDS[next];
    onSelect(id);
    buttonRefs.current[id]?.focus();
  };

  return (
    <Nav
      ref={navRef}
      role="tablist"
      aria-label="행사 안내"
      $stuck={stuck}
      onKeyDown={onKeyDown}
    >
      {TAB_IDS.map((id) => {
        const selected = id === current;
        return (
          <Tab
            key={id}
            ref={(node: HTMLButtonElement | null) => {
              if (node) buttonRefs.current[id] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={id}
            aria-selected={selected}
            tabIndex={selected || (current === null && id === 'seat') ? 0 : -1}
            onClick={() => onSelect(id)}
          >
            {TAB_LABEL[id]}
          </Tab>
        );
      })}
    </Nav>
  );
}

const Nav = styled.nav<{ $stuck: boolean }>`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
  margin: 0 -16px;
  padding: 4px 16px 0;
  background: transparent;
  box-shadow: inset 0 -1px 0 ${color('line')};
  transition: background 0.2s;

  &::-webkit-scrollbar {
    display: none;
  }

  ${({ $stuck }) =>
    $stuck &&
    css`
      background: ${color('white', 0.6)};
      -webkit-backdrop-filter: blur(14px) saturate(1.4);
      backdrop-filter: blur(14px) saturate(1.4);
    `}
`;

const Tab = styled.button`
  position: relative;
  box-sizing: border-box;
  flex: 1 1 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 2px;
  ${font(14, 600, -0.005)};
  color: ${color('muted')};
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: ${color('navy')};
    transform: scaleX(0);
    transition: transform 0.2s ease;
  }

  &:hover {
    color: ${color('navy')};
  }

  &[aria-selected='true'] {
    color: ${color('navy')};
    font-weight: 700;

    &::after {
      transform: scaleX(1);
    }
  }

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: -2px;
    border-radius: 6px;
  }
`;

export default Tabs;
