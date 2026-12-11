import { HACKATHON_WIFI } from 'database/hackathonWelcome';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { CopyIcon, TicketIcon, WifiIcon } from '../icons';
import { color, DividedSection, font, SectionTitle } from '../shared';
import { track } from '../track';

const STEPS = [
  { title: '체크인 데스크', description: '엘리베이터 앞' },
  { title: '이름 확인', description: '운영진에게 이름 말하기' },
  { title: '명찰 받기', description: '끝까지 착용' },
];

/** 체크인 순서와 와이파이. 체크인 탭에서 자리 찾기 아래에 보인다 */
function CheckIn({ hidden }: { hidden: boolean }) {
  return (
    <DividedSection id="info" hidden={hidden}>
      <Head>
        <SectionTitle>체크인</SectionTitle>
        <span>09:00 ~ 09:30</span>
      </Head>

      <StepsBox>
        <Steps>
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span>{i + 1}</span>
              <b>{step.title}</b>
              <span>{step.description}</span>
            </li>
          ))}
        </Steps>
        <Note>
          <span aria-hidden="true">
            <TicketIcon size={20} />
          </span>
          <span>
            명찰 속 번호표가 <b>럭키드로우 추첨권</b>이에요. 잃어버리지 않게
            챙겨 주세요!
          </span>
        </Note>
      </StepsBox>

      <Wifi>
        <WifiHead>
          <span aria-hidden="true">
            <WifiIcon size={28} strokeWidth={2.2} />
          </span>
          <span>와이파이</span>
          <span>비밀번호를 누르면 복사돼요</span>
        </WifiHead>
        <div data-clarity-mask="true">
          {HACKATHON_WIFI.map((wifi) => (
            <WifiRow key={wifi.name}>
              <b>{wifi.name}</b>
              <CopyButton {...wifi} />
            </WifiRow>
          ))}
        </div>
      </Wifi>
    </DividedSection>
  );
}

function CopyButton({ name, password }: { name: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = () => {
    track('wifi_copy');
    navigator.clipboard?.writeText(password).then(
      () => {
        setCopied(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), 1400);
      },
      () => undefined,
    );
  };

  return (
    <PasswordButton
      type="button"
      $copied={copied}
      aria-label={`${name} 비밀번호 ${password} 복사`}
      onClick={copy}
    >
      <span>{copied ? '복사됐어요' : password}</span>
      <CopyIcon size={14} />
    </PasswordButton>
  );
}

const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;

  > span {
    ${font(13, 600)};
    color: ${color('blue_dark')};
    background: ${color('blue_soft')};
    padding: 4px 10px;
    border-radius: 99px;
    font-variant-numeric: tabular-nums;
  }
`;

const StepsBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Steps = styled.ol`
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

  /* 번호 사이를 잇는 선 */
  &::before {
    content: '';
    position: absolute;
    top: 12px;
    left: 16.6%;
    right: 16.6%;
    height: 2px;
    background: ${color('steps_line')};
  }

  li {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
  }

  li > span:first-child {
    width: 24px;
    height: 24px;
    margin-bottom: 4px;
    border-radius: 50%;
    background: ${color('navy')};
    color: ${color('white')};
    ${font(12, 600)};
    display: grid;
    place-items: center;
  }

  b {
    ${font(14, 600)};
    color: ${color('navy')};
  }

  li > span:last-child {
    ${font(12, 400, 0, 1.4)};
    color: ${color('sub')};
  }
`;

const Note = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 14px;
  background: ${color('orange_soft')};
  ${font(14, 400, 0, 1.5)};
  color: ${color('text')};

  > span:first-child {
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    background: ${color('white')};
    color: ${color('orange_text')};
  }

  b {
    color: ${color('orange_text')};
    font-weight: 600;
  }
`;

const Wifi = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 16px;
  background: ${color('tile')};
`;

const WifiHead = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  > span:first-child {
    display: grid;
    color: ${color('blue')};
  }

  > span:nth-child(2) {
    ${font(13, 600)};
    color: ${color('sub')};
  }

  > span:last-child {
    margin-left: auto;
    ${font(12, 400)};
    color: ${color('muted')};
  }
`;

const WifiRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  box-shadow: inset 0 -1px 0 ${color('line')};

  &:last-child {
    box-shadow: none;
  }

  b {
    ${font(15, 600, -0.01)};
    color: ${color('navy')};
    word-break: break-all;
  }
`;

const PasswordButton = styled.button<{ $copied: boolean }>`
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: ${color('white')};
  color: ${({ $copied }) => ($copied ? color('navy') : color('blue'))};
  ${font(14, 600)};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;

export default CheckIn;
