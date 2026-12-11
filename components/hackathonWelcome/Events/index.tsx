import {
  HACKATHON_INSTAGRAM_LINK,
  HACKATHON_PHOTO_UPLOAD_LINK,
  HACKATHON_PHOTO_UPLOAD_OPEN_AT,
  hackathonWelcomeAt as at,
} from 'constants/hackathon';
import Image from 'next/image';
import { MouseEvent, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  HandIcon,
  InstagramIcon,
  MessageIcon,
  TrophyIcon,
  UploadIcon,
  UserIcon,
  UsersIcon,
} from '../icons';
import {
  color,
  font,
  IMAGE_PATH,
  opensAtText,
  OutlineLink,
  Section,
  useNow,
  useWelcome,
  Warning,
} from '../shared';
import { track } from '../track';

/*
 * 현장 이벤트. 참여 체크는 방문자가 직접 누르고 이 기기에만 저장한다(운영 집계와 무관).
 * 순서: 0 포토 트리, 1 산타 플러팅, 2 인증샷. 럭키드로우는 명찰로 자동 참여라 체크가 없다.
 */

const EVENT_SUMMARY = [
  { label: '포토 트리', image: 'tree.svg', width: 64, height: 64 },
  { label: '산타 플러팅', image: 'santa_face.webp', width: 206, height: 220 },
  { label: '인증샷', image: 'chick_b.webp', width: 153, height: 120 },
];

function Events({ hidden }: { hidden: boolean }) {
  const now = useNow(15_000);
  const { eventsDone, showToast } = useWelcome();
  const doneCount = eventsDone.filter(Boolean).length;

  /* 포토 트리 시작 전이거나 링크가 아직 없으면 토스트로 알려 준다 */
  const onUpload = (e: MouseEvent) => {
    track('upload_click');
    if (now !== null && now < at(HACKATHON_PHOTO_UPLOAD_OPEN_AT)) {
      e.preventDefault();
      showToast(opensAtText(HACKATHON_PHOTO_UPLOAD_OPEN_AT));
      return;
    }
    if (!HACKATHON_PHOTO_UPLOAD_LINK) {
      e.preventDefault();
      showToast('사진 업로드 링크를 준비하고 있어요');
    }
  };

  return (
    <Section
      id="events"
      role="tabpanel"
      aria-labelledby="tab-events"
      hidden={hidden}
    >
      <Progress>
        <ProgressHead>
          <b>
            {doneCount === EVENT_SUMMARY.length
              ? `이벤트 ${EVENT_SUMMARY.length}개 모두 참여했어요!`
              : `이벤트 ${EVENT_SUMMARY.length}개 중 ${doneCount}개 참여했어요`}
          </b>
          <span>이벤트에 참여했다면 각 이벤트의 체크 버튼을 눌러 주세요</span>
        </ProgressHead>
        <ProgressRow>
          {EVENT_SUMMARY.map((event, i) => (
            <ProgressItem key={event.label} $done={eventsDone[i]}>
              <span>
                <Image
                  src={`${IMAGE_PATH}/${event.image}`}
                  alt=""
                  width={event.width}
                  height={event.height}
                  unoptimized
                />
                <span aria-hidden="true">
                  <CheckIcon size={14} strokeWidth={3.2} />
                </span>
              </span>
              <span>{event.label}</span>
            </ProgressItem>
          ))}
        </ProgressRow>
        <p>럭키드로우는 명찰로 자동 참여예요</p>
      </Progress>

      <ListTitle>이벤트 목록</ListTitle>

      <Event id="ev-tree">
        <EventHead
          icon={
            <Image
              src={`${IMAGE_PATH}/tree.svg`}
              alt=""
              width={44}
              height={44}
              unoptimized
            />
          }
          iconTone="orange"
          tag="포토 트리"
          title="트리에 사진을 걸어보세요!"
          check={0}
        />
        <Description>
          행사장 크리스마스 트리에 오늘의 추억과 2027년 목표를 걸어 주세요.
          팀으로도, 혼자서도 참여할 수 있어요.
        </Description>
        <Info>
          <Facts $stack>
            <Fact icon={<UsersIcon />} label="오늘의 추억 · 팀">
              팀 단체 사진을 인화해 트리에 걸기
            </Fact>
            <Fact icon={<UserIcon />} label="2027년의 목표 · 개인">
              원하는 사진을 인화해 2027년 목표와 함께 트리에 걸기
            </Fact>
          </Facts>
        </Info>
        <Info>
          <Rows>
            <InfoRow icon={<HandIcon />} label="참여 방법">
              사진 업로드 후 인화본을 트리에 걸기
            </InfoRow>
            <InfoRow icon={<ClockIcon />} label="참여 시간">
              11:30 ~ 17:30
            </InfoRow>
          </Rows>
        </Info>
        <OutlineLink
          href={HACKATHON_PHOTO_UPLOAD_LINK || '#'}
          target={HACKATHON_PHOTO_UPLOAD_LINK ? '_blank' : undefined}
          rel={HACKATHON_PHOTO_UPLOAD_LINK ? 'noopener noreferrer' : undefined}
          onClick={onUpload}
        >
          <UploadIcon size={18} />
          인화할 사진 올리기
        </OutlineLink>
      </Event>

      <Event id="ev-santa">
        <EventHead
          icon={
            <Image
              src={`${IMAGE_PATH}/santa_face.webp`}
              alt=""
              width={206}
              height={220}
              unoptimized
              style={{ width: '84%', height: 'auto' }}
            />
          }
          tag="산타 플러팅"
          title="올해는 산타도 설레고 싶대요!"
          check={1}
        />
        <Bubble>
          허허허! 올해는 저도 크리스마스에 데이트를 해보고 싶군요. 제 마음을
          한번 흔들어 보시겠어요?
        </Bubble>
        <Description>
          철벽 모쏠 산타에게 플러팅해서 크리스마스 데이트 상대로 뽑혀 보세요!
          당첨자는 AI 산타가 직접 골라요.
        </Description>
        <Info>
          <Rows>
            <InfoRow icon={<HandIcon />} label="참여 방법">
              트리 옆 이벤트 부스 노트북에서 AI 산타와 채팅
            </InfoRow>
            <InfoRow icon={<MessageIcon />} label="메시지">
              1인 두 번까지, 한 번에 300자 이내
            </InfoRow>
          </Rows>
          <Facts>
            <Fact icon={<ClockIcon />} label="참여 시간">
              11:30~18:30
            </Fact>
            <Fact icon={<TrophyIcon />} label="당첨">
              남녀 각 1명
            </Fact>
          </Facts>
        </Info>
      </Event>

      <Event id="ev-insta">
        <EventHead
          icon={
            <Image
              src={`${IMAGE_PATH}/chick_b.webp`}
              alt=""
              width={153}
              height={120}
              unoptimized
              style={{ width: 46, height: 'auto' }}
            />
          }
          tag="인증샷"
          title="인증샷 찍고 @about.yapp 태그!"
          check={2}
        />
        <Description>
          얍커톤을 즐기는 모습을 인스타그램 스토리에 올리고 YAPP 공식 계정을
          태그해 주세요.
        </Description>
        <Info>
          <Rows>
            <InfoRow icon={<HandIcon />} label="참여 방법">
              스토리 업로드 + @about.yapp 태그
            </InfoRow>
          </Rows>
          <Facts>
            <Fact icon={<ClockIcon />} label="참여 시간">
              10:00~18:30
            </Fact>
            <Fact icon={<TrophyIcon />} label="당첨">
              10명 추첨
            </Fact>
          </Facts>
        </Info>
        <OutlineLink
          href={HACKATHON_INSTAGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('insta_click')}
          style={{ gap: 12 }}
        >
          <InstagramIcon size={18} />
          @about.yapp 바로가기
        </OutlineLink>
      </Event>

      <Event id="ev-lucky">
        <EventHead
          icon={
            <Image
              src={`${IMAGE_PATH}/chick_o.webp`}
              alt=""
              width={152}
              height={120}
              unoptimized
              style={{ width: 46, height: 'auto' }}
            />
          }
          iconTone="orange"
          tag="럭키드로우"
          title="명찰만 있으면 자동 참여!"
        />
        <Description>
          명찰 속 번호표로 추첨해요. 따로 신청하지 않아도 돼요.
        </Description>
        <Info>
          <Facts>
            <Fact icon={<HandIcon />} label="참여 방법">
              명찰 속 번호표로 자동 참여
            </Fact>
            <Fact icon={<TrophyIcon />} label="당첨">
              추첨 10명
            </Fact>
          </Facts>
        </Info>
        <Warning>
          <AlertIcon size={18} />
          번호표를 잃어버리면 추첨에 참여할 수 없어요. 꼭 챙겨 주세요!
        </Warning>
      </Event>
    </Section>
  );
}

interface EventHeadProps {
  icon: ReactNode;
  iconTone?: 'orange';
  tag: string;
  title: string;
  /** 참여 체크 버튼의 이벤트 번호. 없으면 '자동 참여' 표시 */
  check?: number;
}

function EventHead({ icon, iconTone, tag, title, check }: EventHeadProps) {
  const { eventsDone, toggleEvent } = useWelcome();
  const done = check !== undefined && eventsDone[check];

  return (
    <Head>
      <IconCircle $orange={iconTone === 'orange'}>{icon}</IconCircle>
      <div>
        <Tag>{tag}</Tag>
        <h3>{title}</h3>
      </div>
      {check === undefined ? (
        <Auto>자동 참여</Auto>
      ) : (
        <CheckButton
          type="button"
          aria-pressed={done}
          aria-label={done ? '참여 완료, 눌러서 취소' : '참여 체크'}
          onClick={() => toggleEvent(check)}
        >
          <CheckIcon size={18} />
        </CheckButton>
      )}
    </Head>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      {icon}
      <div>
        <span>{label}</span>
        <b>{children}</b>
      </div>
    </div>
  );
}

function Fact({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <FactBox>
      {icon}
      <span>{label}</span>
      <b>{children}</b>
    </FactBox>
  );
}

const Progress = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 16px;
  border-radius: 24px;
  background: ${color('white', 0.82)};
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  box-shadow: inset 0 1px 0 ${color('white', 0.85)},
    0 8px 28px ${color('navy', 0.06)};

  > p {
    margin: 0;
    ${font(12, 400)};
    color: ${color('muted')};
    text-align: center;
  }
`;

const ProgressHead = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 4px;

  b {
    ${font(17, 600, -0.015)};
    color: ${color('navy')};
  }

  span {
    ${font(13, 400)};
    color: ${color('muted')};
  }
`;

const ProgressRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
`;

const ProgressItem = styled.div<{ $done: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  /* 동그라미 */
  > span:first-child {
    position: relative;
    width: 76px;
    height: 76px;
    box-sizing: border-box;
    border-radius: 50%;
    border: 3px solid transparent;
    background: linear-gradient(${color('tile')}, ${color('tile')}) padding-box,
      linear-gradient(${color('line')}, ${color('line')}) border-box;
    display: grid;
    place-items: center;
    transition: background 0.2s;
  }

  img {
    width: auto;
    height: auto;
    max-width: 50px;
    max-height: 46px;
    object-fit: contain;
    filter: grayscale(1);
    opacity: 0.4;
    transition: filter 0.2s, opacity 0.2s;
  }

  /* 체크 표시 */
  > span:first-child > span {
    position: absolute;
    right: -4px;
    bottom: -2px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: ${color('orange')};
    color: ${color('white')};
    display: grid;
    place-items: center;
    box-shadow: 0 0 0 3px ${color('white')};
    transform: scale(0);
    transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
  }

  > span:last-child {
    ${font(13, 600)};
    color: ${color('muted')};
    transition: color 0.2s;
  }

  ${({ $done }) =>
    $done &&
    css`
      > span:first-child {
        background: linear-gradient(${color('white')}, ${color('white')})
            padding-box,
          linear-gradient(135deg, ${color('orange')}, ${color('orange_light')})
            border-box;
      }

      img {
        filter: none;
        opacity: 1;
      }

      > span:first-child > span {
        transform: scale(1);
      }

      > span:last-child {
        color: ${color('navy')};
      }
    `}
`;

const ListTitle = styled.h2`
  margin: 32px 0 0;
  padding: 48px 4px 0;
  background: linear-gradient(${color('line')}, ${color('line')}) top / 100% 1px
    no-repeat;
  ${font(20, 700, -0.02, 1.4)};
  color: ${color('navy')};
`;

const Event = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 40px 0;
  box-shadow: inset 0 1px 0 ${color('line')};
  scroll-margin-top: 60px;

  ${ListTitle} + & {
    box-shadow: none;
    padding-top: 8px;
  }
`;

const Head = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;

  > div:nth-child(2) {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  h3 {
    margin: 2px 0 0;
    padding-left: 4px;
    ${font(17, 600, -0.015, 1.4)};
    color: ${color('navy')};
  }
`;

const IconCircle = styled.div<{ $orange: boolean }>`
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${({ $orange }) =>
    $orange ? color('orange_soft') : color('tile')};
  display: grid;
  place-items: center;
  overflow: hidden;
`;

const Tag = styled.span`
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 99px;
  background: ${color('orange_soft')};
  ${font(12, 500)};
  color: ${color('orange_text')};
`;

const Auto = styled.span`
  flex: none;
  padding: 6px 10px;
  border-radius: 99px;
  background: ${color('tile')};
  ${font(12, 600)};
  color: ${color('sub')};
`;

const CheckButton = styled.button`
  box-sizing: border-box;
  flex: none;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
  background: ${color('white')};
  box-shadow: inset 0 0 0 2px ${color('border')};
  color: ${color('faint')};
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;

  &[aria-pressed='true'] {
    background: ${color('orange')};
    color: ${color('white')};
    box-shadow: none;
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;

const Description = styled.p`
  margin: 0;
  ${font(15, 400, -0.01, 1.6)};
`;

const Bubble = styled.p`
  position: relative;
  margin: 2px 0 0;
  align-self: flex-start;
  max-width: 92%;
  padding: 20px;
  border-radius: 18px;
  background: ${color('white')};
  filter: drop-shadow(0 2px 10px ${color('navy', 0.1)});
  ${font(15, 400, -0.01, 1.55)};

  /* 말풍선 꼬리 */
  &::before {
    content: '';
    position: absolute;
    top: -8px;
    left: 20px;
    width: 14px;
    height: 14px;
    background: ${color('white')};
    transform: rotate(45deg);
  }
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;

  & + & {
    margin-top: -8px;
  }

  span {
    ${font(12, 500)};
    color: ${color('muted')};
  }

  b {
    ${font(15, 600, -0.01, 1.45)};
    color: ${color('navy')};
    white-space: normal;
  }

  svg {
    flex: none;
    color: ${color('blue')};
  }
`;

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: 16px;
  background: ${color('tile')};

  > div {
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }

  > div > svg {
    margin-top: 2px;
  }

  > div > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
`;

const FactBox = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 16px;
  row-gap: 0;
  align-items: center;
  padding: 20px;
  border-radius: 16px;
  background: ${color('tile')};

  svg {
    grid-row: span 3;
  }
`;

const Facts = styled.div<{ $stack?: boolean }>`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  /* 홀수 개면 마지막 칸을 한 줄 전체로 */
  > ${FactBox}:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  ${({ $stack }) =>
    $stack &&
    css`
      > ${FactBox} {
        grid-template-columns: 1fr;
        align-content: start;
        row-gap: 4px;
      }

      > ${FactBox} svg {
        grid-row: auto;
        margin-bottom: 6px;
      }
    `}
`;

export default Events;
