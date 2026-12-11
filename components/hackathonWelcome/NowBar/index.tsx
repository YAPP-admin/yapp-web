import {
  HACKATHON_WELCOME_DATE,
  HACKATHON_WELCOME_DATE_TEXT,
  hackathonWelcomeAt as at,
} from 'constants/hackathon';
import {
  HACKATHON_DAY_END,
  HACKATHON_DAY_START,
  HACKATHON_EVENT_CLOSE,
  HACKATHON_EVENT_OPEN,
  HACKATHON_TIMELINE,
} from 'database/hackathonWelcome';
import { MouseEvent } from 'react';
import styled, { css, keyframes } from 'styled-components';
import {
  color,
  EVENT_COUNT,
  font,
  staticColor,
  useNow,
  useWelcome,
} from '../shared';

/*
 * 히어로 아래 '지금' 카드. 지금 진행 중인 일정, 다음 일정, 현장 이벤트 안내를 보여 준다.
 * 일정은 database/hackathonWelcome.ts의 타임라인에서 뽑는다. 15초마다 다시 계산한다.
 */

const ITEMS = HACKATHON_TIMELINE.flatMap((part) => part.items);

/** '다음 일정' 후보: 모든 일정과 세부 일정의 시작 시각. 같은 시각이면 마감이 먼저 */
const NEXT_CANDIDATES = ITEMS.flatMap((item) => [
  {
    start: item.start,
    title: item.nextTitle ?? item.title,
    milestone: !!item.deadline,
  },
  ...(item.subs ?? []).map((sub) => ({
    start: sub.start,
    title: sub.nextTitle ?? sub.title,
    milestone: sub.kind === 'eventDeadline',
  })),
]);

const CHECKIN_GUIDE = '엘리베이터 앞 체크인 데스크에서 체크인해 주세요';

const relative = (minutes: number) => {
  const m = Math.max(1, Math.ceil(minutes));
  if (m < 60) return `${m}분 후`;
  return `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''} 후`;
};

/** 행사일까지 남은 날짜(한국 날짜 기준) */
const daysUntilEvent = (now: number) => {
  const today = new Date(now + 9 * 3_600_000).toISOString().slice(0, 10);
  return Math.round(
    (Date.parse(`${HACKATHON_WELCOME_DATE}T00:00:00+09:00`) -
      Date.parse(`${today}T00:00:00+09:00`)) /
      86_400_000,
  );
};

function NowBar() {
  const now = useNow(15_000);
  const { eventsDone, showTab } = useWelcome();

  if (now === null) return null;

  const goEvents = (e: MouseEvent) => {
    e.preventDefault();
    showTab('events');
  };

  let head: { label: string; live?: boolean; range?: string };
  let title: { text: string; point?: boolean };
  let sub: string | null = null;
  let subList: JSX.Element | null = null;
  let showNext = true;

  if (now < at(HACKATHON_DAY_START)) {
    const days = daysUntilEvent(now);
    if (days > 0) {
      head = { label: `D-${days}` };
      title = { text: `${HACKATHON_WELCOME_DATE_TEXT} 09:00에 시작해요` };
      sub = '아키스케치 성수';
      showNext = false;
    } else {
      head = { label: '오늘' };
      title = { text: '09:00부터 참가자 등록이 시작돼요' };
      sub = CHECKIN_GUIDE;
    }
  } else if (now >= at(HACKATHON_DAY_END)) {
    head = { label: '종료' };
    title = { text: '행사가 모두 끝났어요' };
    sub = '함께해 주셔서 고마워요!';
    showNext = false;
  } else {
    const main = ITEMS.find(
      (item) => item.end && at(item.start) <= now && now < at(item.end),
    );
    head = {
      label: '지금',
      live: true,
      range: main ? `${main.start}~${main.end}` : undefined,
    };
    title = main
      ? { text: main.title, point: true }
      : { text: '잠시 쉬어가는 시간' };
    if (main?.title === '참가자 등록') sub = CHECKIN_GUIDE;

    const subs = (main?.subs ?? []).filter((s) => !s.kind && s.end);
    if (subs.length > 0)
      subList = (
        <SubList>
          {subs.map((s) => {
            const state =
              now >= at(s.end as string)
                ? 'past'
                : now >= at(s.start)
                ? 'on'
                : 'later';
            return (
              <SubRow key={s.title} $state={state}>
                <i>
                  {s.start}~{s.end}
                </i>
                <span>
                  {s.title}
                  {s.description && state === 'on' && (
                    <small>{s.description}</small>
                  )}
                </span>
              </SubRow>
            );
          })}
        </SubList>
      );
  }

  const next = showNext
    ? NEXT_CANDIDATES.filter((c) => at(c.start) > now).sort(
        (a, b) =>
          at(a.start) - at(b.start) ||
          Number(b.milestone) - Number(a.milestone),
      )[0]
    : undefined;
  const minutesToNext = next ? (at(next.start) - now) / 60_000 : 0;

  const eventOn =
    now >= at(HACKATHON_EVENT_OPEN) && now < at(HACKATHON_EVENT_CLOSE);
  const eventsLeft = EVENT_COUNT - eventsDone.filter(Boolean).length;

  return (
    <Card aria-live="polite">
      <Head>
        {head.live && <LiveDot />}
        <HeadLabel $live={head.live}>{head.label}</HeadLabel>
        {head.range && <Range>{head.range}</Range>}
      </Head>
      <Title $point={title.point}>{title.text}</Title>
      {sub && <Sub>{sub}</Sub>}
      {subList}
      {next && (
        <Next $milestone={next.milestone} $soon={minutesToNext <= 10}>
          <span>다음 일정</span>
          <span>
            <time>{next.start}</time> {next.title}
          </span>
          <span>{relative(minutesToNext)}</span>
        </Next>
      )}
      {eventOn && (
        <EventLink href="#events" onClick={goEvents}>
          <span>
            <span>
              <LiveDot $orange />
              현장 이벤트 진행 중 · {HACKATHON_EVENT_CLOSE}까지
            </span>
            <b>
              {eventsLeft > 0
                ? `아직 참여 안 한 이벤트 ${eventsLeft}개`
                : '이벤트 모두 참여 완료! 당첨 발표를 기다려 주세요'}
            </b>
          </span>
          <span aria-hidden="true">→</span>
        </EventLink>
      )}
    </Card>
  );
}

const pulseBlue = keyframes`
  0% { box-shadow: 0 0 0 0 ${staticColor('blue_light', 0.5)}; }
  70% { box-shadow: 0 0 0 8px ${staticColor('blue_light', 0)}; }
  100% { box-shadow: 0 0 0 0 ${staticColor('blue_light', 0)}; }
`;

const pulseOrange = keyframes`
  0% { box-shadow: 0 0 0 0 ${staticColor('orange', 0.5)}; }
  70% { box-shadow: 0 0 0 7px ${staticColor('orange', 0)}; }
  100% { box-shadow: 0 0 0 0 ${staticColor('orange', 0)}; }
`;

const Card = styled.div`
  align-self: stretch;
  margin-top: 16px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 20px;
  background: ${color('white', 0.62)};
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
  backdrop-filter: blur(20px) saturate(1.5);
  box-shadow: 0 1px 2px ${color('navy', 0.04)},
    0 8px 24px ${color('navy', 0.06)};
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const LiveDot = styled.span<{ $orange?: boolean }>`
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${color('blue_light')};
  animation: ${pulseBlue} 1.8s infinite;

  ${({ $orange }) =>
    $orange &&
    css`
      width: 6px;
      height: 6px;
      background: ${color('orange')};
      animation-name: ${pulseOrange};
    `}
`;

const HeadLabel = styled.span<{ $live?: boolean }>`
  ${font(12, 500, 0.04)};
  color: ${({ $live }) => ($live ? color('blue') : color('sub'))};
`;

const Range = styled.span`
  margin-left: auto;
  ${font(13, 400)};
  color: ${color('sub')};
  font-variant-numeric: tabular-nums;
`;

const Title = styled.div<{ $point?: boolean }>`
  margin-top: -2px;
  ${font(20, 700, -0.02, 1.35)};
  color: ${({ $point }) => ($point ? color('blue') : color('navy'))};
`;

const Sub = styled.div`
  margin-top: -4px;
  ${font(14, 400, -0.005, 1.5)};
  color: ${color('text')};
`;

const SubList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: -2px;
`;

const SubRow = styled.div<{ $state: 'past' | 'on' | 'later' }>`
  display: flex;
  gap: 10px;
  align-items: baseline;
  ${font(14, 400, 0, 1.45)};
  color: ${color('sub')};

  i {
    font-style: normal;
    flex: none;
    width: 84px;
    ${font(12, 500)};
    color: ${color('muted')};
    font-variant-numeric: tabular-nums;
  }

  > span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  small {
    ${font(12, 400, 0, 1.45)};
    color: ${color('sub')};
  }

  ${({ $state }) =>
    $state === 'on' &&
    css`
      color: ${color('navy')};
      font-weight: 600;

      i {
        color: ${color('blue')};
        font-weight: 600;
      }
    `}

  ${({ $state }) =>
    $state === 'past' &&
    css`
      color: ${color('faint')};

      i {
        color: ${color('faint_2')};
      }
    `}
`;

const Next = styled.div<{ $milestone: boolean; $soon: boolean }>`
  display: flex;
  gap: 12px;
  align-items: baseline;
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid ${color('navy', 0.08)};

  > span:first-child {
    flex: none;
    ${font(12, 500)};
    color: ${color('muted')};
  }

  > span:nth-child(2) {
    flex: 1;
    min-width: 0;
    ${({ $milestone }) => font(14, $milestone ? 600 : 400, -0.005)};
    color: ${({ $milestone }) => ($milestone ? color('sub') : color('muted'))};

    time {
      font-variant-numeric: tabular-nums;
    }
  }

  > span:last-child {
    flex: none;
    ${font(13, 500)};
    color: ${({ $soon }) => ($soon ? color('red') : color('muted'))};
  }
`;

const EventLink = styled.a`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  padding: 12px 14px;
  border-radius: 14px;
  background: ${color('orange_soft')};
  color: ${color('orange_text')};
  text-decoration: none;

  > span:first-child {
    display: flex;
    flex-direction: column;
    gap: 2px;

    > span {
      display: flex;
      align-items: center;
      gap: 6px;
      ${font(12, 600)};
    }

    b {
      ${font(14, 600, -0.005)};
      color: ${color('text')};
    }
  }
`;

export default NowBar;
