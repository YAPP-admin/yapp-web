import styled from 'styled-components';
import { color, font } from '../shared';

/* 07:00부터라 08:00 자리 찾기 잠금 전 화면도 볼 수 있다 */
export const PREVIEW_MIN = 7 * 60;
export const PREVIEW_MAX = 21 * 60 + 30;
/** 미리보기를 열었을 때 처음 보여 줄 시각(14:00) */
export const PREVIEW_DEFAULT = 14 * 60;

interface PreviewSliderProps {
  minutes: number;
  onChange: (minutes: number) => void;
  onClose: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * 운영 확인용 시간 미리보기. 행사 당일 시간대별 화면(지금 카드, 타임라인, 제출 마감, 자리 찾기 잠금)을 미리 본다.
 * 화면에 여는 버튼은 없다. 행사 시작 전에 히어로 그림을 2초 안에 5번 탭하면 열린다(pages/hackathon-welcome.tsx).
 */
function PreviewSlider({ minutes, onChange, onClose }: PreviewSliderProps) {
  return (
    <Panel>
      <div>
        <b>시간 미리보기 · 운영 확인용</b>
        <span>
          {pad(Math.floor(minutes / 60))}:{pad(minutes % 60)}
        </span>
      </div>
      <input
        type="range"
        min={PREVIEW_MIN}
        max={PREVIEW_MAX}
        step={5}
        value={minutes}
        aria-label="미리보기 시각"
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div>
        <small>행사 시작 전까지만 열 수 있어요</small>
        <button type="button" onClick={onClose}>
          닫기
        </button>
      </div>
    </Panel>
  );
}

const Panel = styled.div`
  position: fixed;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  z-index: 50;
  width: min(440px, calc(100% - 24px));
  box-sizing: border-box;
  padding: 10px 14px;
  border-radius: 14px;
  background: ${color('preview', 0.94)};
  color: ${color('white')};
  ${font(12, 400)};
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 8px 24px ${color('navy', 0.3)};

  > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  > div > span {
    ${font(15, 600, -0.01)};
    font-variant-numeric: tabular-nums;
  }

  input {
    width: 100%;
    accent-color: ${color('orange')};
  }

  small {
    opacity: 0.7;
  }

  button {
    padding: 4px 10px;
    border-radius: 8px;
    background: ${color('white', 0.15)};
    ${font(12, 600)};
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid ${color('blue_light')};
      outline-offset: 2px;
    }
  }
`;

export default PreviewSlider;
