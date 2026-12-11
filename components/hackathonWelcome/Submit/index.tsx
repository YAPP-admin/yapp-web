import {
  HACKATHON_SUBMIT_DEADLINE,
  HACKATHON_SUBMIT_OPEN_AT,
  HACKATHON_SUBMIT_FORM_LINK,
  HACKATHON_WELCOME_DATE_TEXT,
  hackathonWelcomeAt as at,
} from 'constants/hackathon';
import Image from 'next/image';
import { MouseEvent, useEffect, useState } from 'react';
import styled from 'styled-components';
import { AlertIcon, UploadIcon } from '../icons';
import {
  color,
  font,
  IMAGE_PATH,
  opensAtText,
  readStorage,
  Section,
  SectionHead,
  SectionTitle,
  STORAGE_KEY,
  useNow,
  useWelcome,
  writeStorage,
} from '../shared';
import { track } from '../track';

const CHECKLIST = [
  '서비스명 및 팀원 정보',
  '웹 서비스 URL',
  'AI 활용 보고서',
  'AI 활용 History',
];

const remainText = (left: number) => {
  if (left <= 0) return '제출 마감';
  const s = Math.floor(left / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (s < 60) return `${sec}초 남음`;
  if (s <= 600) return `${m}분 ${sec}초 남음`;
  if (s < 3600) return `${m}분 남음`;
  if (h < 24) return `${h}시간 ${m}분 남음`;
  return `${Math.ceil(s / 86400)}일 남음`;
};

/** 결과물 제출. 마감까지 남은 시간을 1초마다 다시 센다 */
function Submit({ hidden }: { hidden: boolean }) {
  const now = useNow(1000);
  const { showGuide, showToast } = useWelcome();
  const [checked, setChecked] = useState<boolean[]>(() =>
    CHECKLIST.map(() => false),
  );

  useEffect(() => {
    const saved = readStorage<boolean[]>(STORAGE_KEY.checklist, []);
    setChecked(CHECKLIST.map((_, i) => !!saved[i]));
  }, []);

  const toggle = (index: number) => {
    const next = checked.map((v, i) => (i === index ? !v : v));
    setChecked(next);
    writeStorage(STORAGE_KEY.checklist, next);
    if (next[index]) track('checklist_tick');
    if (next.every(Boolean)) track('checklist_all');
  };

  const goGuide = (e: MouseEvent) => {
    e.preventDefault();
    showGuide();
  };

  const left = now === null ? null : at(HACKATHON_SUBMIT_DEADLINE) - now;
  const open = left === null || left > 0;
  /* 해커톤 시작 전에는 버튼은 그대로 두고, 누르면 열리는 시각을 알려 준다 */
  const notYet = now !== null && now < at(HACKATHON_SUBMIT_OPEN_AT);

  const onSubmitClick = (e: MouseEvent) => {
    if (notYet) {
      e.preventDefault();
      showToast(opensAtText(HACKATHON_SUBMIT_OPEN_AT));
      return;
    }
    track('form_click');
  };

  return (
    <Section
      id="submit"
      role="tabpanel"
      aria-labelledby="tab-submit"
      hidden={hidden}
    >
      <SectionHead>
        <Image
          src={`${IMAGE_PATH}/chick_b.webp`}
          alt=""
          width={153}
          height={120}
          unoptimized
        />
        <HeadText>
          <SectionTitle>결과물 제출</SectionTitle>
          <span>
            {HACKATHON_WELCOME_DATE_TEXT} {HACKATHON_SUBMIT_DEADLINE} 마감
          </span>
        </HeadText>
        <Remain
          aria-live="polite"
          $urgent={left !== null && left > 0 && left <= 600_000}
        >
          {left !== null && remainText(left)}
        </Remain>
      </SectionHead>

      {open ? (
        <FormLink
          href={HACKATHON_SUBMIT_FORM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onSubmitClick}
        >
          <UploadIcon size={18} />
          결과물 제출하기
        </FormLink>
      ) : (
        <Closed aria-disabled="true">제출이 마감되었어요</Closed>
      )}

      <GuideLink href="#guide" onClick={goGuide}>
        심사 방식 · 기준 보기 ↓
      </GuideLink>

      <Checklist>
        <b>제출 전에 준비됐는지 확인하세요</b>
        {CHECKLIST.map((item, i) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={checked[i]}
              onChange={() => toggle(i)}
            />
            <span>{item}</span>
          </label>
        ))}
      </Checklist>

      <UrlWarning>
        <AlertIcon size={20} />
        <p>
          제출한 URL에 접근할 수 없으면 즉시 탈락돼요. 제출 전에 다른 기기에서
          꼭 열어 보세요.
        </p>
      </UrlWarning>
    </Section>
  );
}

const HeadText = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;

  > span {
    ${font(13, 400)};
    color: ${color('sub')};
  }
`;

const Remain = styled.span<{ $urgent: boolean }>`
  flex: none;
  align-self: flex-start;
  margin-top: 4px;
  ${font(14, 600, -0.005)};
  color: ${({ $urgent }) => ($urgent ? color('red') : color('blue'))};
  font-variant-numeric: tabular-nums;
`;

const FormLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 56px;
  border-radius: 16px;
  background: ${color('navy')};
  color: ${color('white')};
  ${font(15, 600, -0.01)};
  text-decoration: none;

  &:hover {
    background: ${color('navy_hover')};
  }

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;

const Closed = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  border-radius: 16px;
  background: ${color('disabled')};
  color: ${color('disabled_text')};
  ${font(15, 600)};
`;

const GuideLink = styled.a`
  align-self: center;
  margin-top: 4px;
  ${font(14, 600, -0.005)};
  color: ${color('blue')};
`;

const Checklist = styled.div`
  position: relative;
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px 24px;
  border-radius: 20px;
  background: ${color('white', 0.55)};
  -webkit-backdrop-filter: blur(24px) saturate(1.8);
  backdrop-filter: blur(24px) saturate(1.8);
  box-shadow: inset 0 1px 0 ${color('white', 0.95)},
    inset 0 0 0 1px ${color('white', 0.6)}, 0 10px 30px ${color('navy', 0.07)};

  > b {
    margin-bottom: 10px;
    ${font(16, 600, -0.01)};
    color: ${color('navy')};
  }

  label {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 30px;
    ${font(15, 400, -0.01)};
    cursor: pointer;
  }

  input {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: ${color('navy')};
  }

  input:checked + span {
    color: ${color('muted')};
    text-decoration: line-through;
  }
`;

const UrlWarning = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px 20px;
  border-radius: 14px;
  background: ${color('white')};
  box-shadow: inset 0 0 0 1px ${color('red_border')};

  > svg {
    flex: none;
    margin-top: 2px;
    color: ${color('red')};
  }

  p {
    margin: 0;
    ${font(15, 600, -0.01, 1.55)};
    color: ${color('red_text')};
  }
`;

export default Submit;
