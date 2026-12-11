import { hackathonWelcomeAt as at } from 'constants/hackathon';
import {
  HACKATHON_TIMELINE,
  TimelineItem,
  TimelineSub,
} from 'database/hackathonWelcome';
import Image from 'next/image';
import { MouseEvent } from 'react';
import styled, { css } from 'styled-components';
import { AlertIcon } from '../icons';
import {
  color,
  font,
  IMAGE_PATH,
  Section,
  SectionHead,
  SectionTitle,
  useNow,
  useWelcome,
} from '../shared';

/** 지난 일정은 흐리게, 진행 중인 일정은 파란 배경과 '지금' 배지로 보여 준다 */
function Timeline({ hidden }: { hidden: boolean }) {
  const now = useNow(15_000);

  const stateOf = (item: TimelineItem) => {
    if (now === null) return 'later';
    const start = at(item.start);
    const end = item.end ? at(item.end) : start;
    if (end <= now) return 'past';
    if (item.end && start <= now && now < end) return 'now';
    return 'later';
  };

  return (
    <Wrapper
      id="timeline"
      role="tabpanel"
      aria-labelledby="tab-timeline"
      hidden={hidden}
    >
      <SectionHead $gap={32}>
        <Image
          src={`${IMAGE_PATH}/chick_o.webp`}
          alt=""
          width={152}
          height={120}
          unoptimized
        />
        <SectionTitle>오늘의 타임라인</SectionTitle>
      </SectionHead>

      {HACKATHON_TIMELINE.map((part) => (
        <Part key={part.label}>
          <PartLabel>{part.label}</PartLabel>
          <Rows>
            {part.items.map((item) => {
              const state = stateOf(item);
              return (
                <Row key={`${item.start}-${item.title}`} $state={state}>
                  <Time $single={!item.end}>
                    <span>{item.start}</span>
                    {item.end && <span>~{item.end}</span>}
                  </Time>
                  <Dot $now={state === 'now'} />
                  <Content>
                    <Title>
                      {item.title}
                      {state === 'now' && <Badge>지금</Badge>}
                    </Title>
                    {item.note && <Note>{item.note}</Note>}
                    {item.subs && (
                      <Subs>
                        {item.subs.map((sub) => (
                          <Sub key={sub.title} sub={sub} />
                        ))}
                      </Subs>
                    )}
                    {item.deadline && (
                      <Deadline>
                        <AlertIcon size={14} strokeWidth={2.4} />
                        마감 후에는 제출할 수 없어요
                      </Deadline>
                    )}
                  </Content>
                </Row>
              );
            })}
          </Rows>
        </Part>
      ))}

      <Footnote>세부 일정은 현장 상황에 따라 변경될 수 있습니다.</Footnote>
    </Wrapper>
  );
}

function Sub({ sub }: { sub: TimelineSub }) {
  const { showTab } = useWelcome();
  const time = sub.end ? `${sub.start}~${sub.end}` : sub.start;
  const orange = !!sub.kind;

  const goEvents = (e: MouseEvent) => {
    e.preventDefault();
    showTab('events');
  };

  return (
    <SubRow $orange={orange}>
      <span>{time}</span>
      {sub.kind === 'event' && (
        <a href="#events" onClick={goEvents}>
          {sub.title} →
        </a>
      )}
      {sub.kind === 'eventDeadline' && <strong>{sub.title}</strong>}
      {!sub.kind && (
        <span>
          <span>{sub.title}</span>
          {sub.description && <small>{sub.description}</small>}
        </span>
      )}
    </SubRow>
  );
}

const Wrapper = styled(Section)`
  gap: 0;
`;

const Part = styled.div`
  display: flex;
  flex-direction: column;

  & + & {
    margin-top: 24px;
  }
`;

const PartLabel = styled.span`
  align-self: flex-start;
  margin-bottom: 8px;
  padding: 3px 12px;
  border-radius: 99px;
  background: ${color('blue_soft')};
  ${font(13, 600)};
  color: ${color('navy')};
`;

const Rows = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;

  /* 점을 잇는 세로선 */
  &::before {
    content: '';
    position: absolute;
    left: 69px;
    top: 18px;
    bottom: 18px;
    width: 2px;
    background: ${color('line')};
  }
`;

const Row = styled.div<{ $state: 'past' | 'now' | 'later' }>`
  position: relative;
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 12px 0;
  transition: opacity 0.2s, background 0.2s;

  ${({ $state }) =>
    $state === 'past' &&
    css`
      opacity: 0.42;
    `}

  ${({ $state }) =>
    $state === 'now' &&
    css`
      margin: 2px -8px;
      padding: 10px 8px;
      border-radius: 14px;
      background: ${color('blue_soft')};
    `}
`;

const Time = styled.span<{ $single: boolean }>`
  width: 48px;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-variant-numeric: tabular-nums;
  line-height: 1.35;

  span:first-child {
    ${({ $single }) =>
      $single ? font(15, 600, -0.01) : font(14, 600, -0.005)};
    color: ${color('navy')};
  }

  span + span {
    ${font(12, 500)};
    color: ${color('muted')};
  }
`;

const Dot = styled.span<{ $now: boolean }>`
  position: relative;
  flex: none;
  width: 12px;
  height: 12px;
  margin-top: 6px;
  border-radius: 50%;
  background: ${color('navy')};

  ${({ $now }) =>
    $now &&
    css`
      background: ${color('blue_light')};
      box-shadow: 0 0 0 4px ${color('blue_light', 0.22)};
    `}
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const Title = styled.span`
  ${font(16, 600, -0.01, 1.5)};
`;

const Badge = styled.span`
  display: inline-block;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 99px;
  background: ${color('blue')};
  ${font(11, 500)};
  /* 원본처럼 제목의 자간을 이어받는다 */
  letter-spacing: inherit;
  color: ${color('white')};
  vertical-align: 2px;
`;

const Note = styled.span`
  ${font(13, 400)};
  color: ${color('sub')};
`;

const Subs = styled.div`
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SubRow = styled.div<{ $orange: boolean }>`
  display: flex;
  gap: 12px;
  align-items: baseline;

  > span:first-child {
    flex: none;
    ${font(12, 500)};
    color: ${({ $orange }) =>
      $orange ? color('orange_text') : color('muted')};
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  a {
    ${font(14, 600, -0.005)};
    color: ${color('orange_text')};
    text-decoration: none;
  }

  strong {
    ${font(14, 700, -0.005)};
    color: ${color('orange_text')};
  }

  > span:last-child:not(:first-child) {
    display: flex;
    flex-direction: column;
    gap: 4px;
    ${font(14, 400, -0.005)};
    color: ${color('sub')};
  }

  small {
    ${font(12, 400, 0, 1.45)};
    color: ${color('sub')};
  }
`;

const Deadline = styled.span`
  align-self: flex-start;
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: ${color('white')};
  box-shadow: inset 0 0 0 1px ${color('red_border')};
  ${font(13, 600)};
  color: ${color('red_text_2')};

  svg {
    color: ${color('red')};
  }
`;

const Footnote = styled.p`
  margin: 20px 0 0;
  ${font(13, 400)};
  color: ${color('muted')};
`;

export default Timeline;
