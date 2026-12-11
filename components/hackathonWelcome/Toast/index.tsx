import styled, { keyframes } from 'styled-components';
import { color, font } from '../shared';

interface ToastProps {
  /** 띄울 안내. id는 같은 문구를 다시 띄울 때도 등장 효과를 새로 주려고 쓴다 */
  toast: { id: number; message: string } | null;
  /** 시간 미리보기 슬라이더가 떠 있으면 그 위에 띄운다 */
  raised: boolean;
}

/**
 * 화면 아래에 잠깐 떴다 사라지는 안내. 띄우고 지우는 건 pages/hackathon-welcome.tsx의 showToast가 한다.
 * 화면 읽기 프로그램에도 읽히도록 aria-live 영역은 항상 두고 내용만 바꾼다.
 */
function Toast({ toast, raised }: ToastProps) {
  return (
    <Region role="status" aria-live="polite" $raised={raised}>
      {toast && <Bubble key={toast.id}>{toast.message}</Bubble>}
    </Region>
  );
}

const toastIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

const Region = styled.div<{ $raised: boolean }>`
  position: fixed;
  left: 50%;
  bottom: ${({ $raised }) => ($raised ? 120 : 24)}px;
  transform: translateX(-50%);
  z-index: 60;
  width: max-content;
  max-width: calc(100% - 32px);
  pointer-events: none;
`;

const Bubble = styled.div`
  padding: 12px 18px;
  border-radius: 99px;
  background: ${color('navy', 0.92)};
  box-shadow: 0 8px 24px ${color('navy', 0.2)};
  color: ${color('white')};
  ${font(14, 600, -0.005)};
  text-align: center;
  animation: ${toastIn} 200ms ease-out;
`;

export default Toast;
