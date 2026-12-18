import {
  HACKATHON_SEAT_OPEN_AT,
  hackathonWelcomeAt as at,
} from 'constants/hackathon';
import {
  HACKATHON_IS_TEST_ROSTER,
  HACKATHON_SEAT_ROWS,
  HACKATHON_TEAMS,
} from 'database/hackathonWelcome';
import Image from 'next/image';
import { FormEvent, useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import {
  color,
  font,
  IMAGE_PATH,
  opensAtText,
  Section,
  SectionHead,
  SectionTitle,
  softShadow,
  useNow,
  useWelcome,
} from '../shared';
import { track } from '../track';

/*
 * 내 자리 찾기. '찾기'를 눌렀을 때 이름이 정확히 같은 사람만 찾는다(일부만 입력하면 찾지 않는다).
 * 동명이인이면 조 번호로 고르게 한다. 찾은 결과는 이 기기에 저장해 다음에 열 때 다시 보여 준다.
 * HACKATHON_SEAT_OPEN_AT(당일 08:00) 전에는 검색 대신 안내 문구만 보인다.
 */

interface Hit {
  name: string;
  team: number;
}

type Result =
  | { type: 'found'; hit: Hit }
  | { type: 'sameName'; hits: Hit[] }
  | { type: 'notFound' };

const ALL_MEMBERS: Hit[] = Object.entries(HACKATHON_TEAMS).flatMap(
  ([team, names]) => names.map((name) => ({ name, team: Number(team) })),
);

const MAX_SAME_NAME = 8;

const LEFT_COLS = Math.max(...HACKATHON_SEAT_ROWS.map(([left]) => left.length));
const RIGHT_COLS = Math.max(
  ...HACKATHON_SEAT_ROWS.map(([, right]) => right.length),
);
const leftColumn = (group: number[], i: number) =>
  1 + (LEFT_COLS - group.length) + i * 2;
const rightColumn = (group: number[], i: number) =>
  LEFT_COLS * 2 + 2 + (RIGHT_COLS - group.length) + i * 2;

interface SeatFinderProps {
  hidden: boolean;
}

function SeatFinder({ hidden }: SeatFinderProps) {
  const now = useNow(15_000);
  const { seat: saved, saveSeat } = useWelcome();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [team, setTeam] = useState<number | null>(null);
  /** 배치도에서 강조할 나(이름 + 조). 다른 조를 누르면 지운다 */
  const [me, setMe] = useState<Hit | null>(null);
  const restoredRef = useRef(false);

  const locked = now !== null && now < at(HACKATHON_SEAT_OPEN_AT);

  const choose = (hit: Hit, restoring: boolean) => {
    if (!restoring) track('seat_found', { seat_found: 'yes' });
    setMe(hit);
    setTeam(hit.team);
    setResult({ type: 'found', hit });
    saveSeat({ q: hit.name, t: hit.team });
  };

  const search = (raw: string, restoring = false, savedTeam?: number) => {
    const q = raw.replace(/\s+/g, '');
    if (!q) {
      setResult(null);
      setTeam(null);
      setMe(null);
      return;
    }
    if (!restoring) track('seat_search');

    const hits = ALL_MEMBERS.filter((m) => m.name === q);
    if (hits.length === 0) {
      if (!restoring) track('seat_notfound');
      setResult({ type: 'notFound' });
      setTeam(null);
      setMe(null);
      return;
    }
    if (hits.length === 1) {
      choose(hits[0], restoring);
      return;
    }
    const restoredPick =
      savedTeam !== undefined && hits.find((h) => h.team === savedTeam);
    if (restoredPick) {
      choose(restoredPick, restoring);
      return;
    }
    if (!restoring) track('seat_samename');
    setResult({ type: 'sameName', hits: hits.slice(0, MAX_SAME_NAME) });
    setTeam(null);
    setMe(null);
  };

  /* 같은 기기에서 다시 열면 마지막으로 찾은 이름을 자동으로 보여 준다 */
  useEffect(() => {
    if (restoredRef.current || now === null || locked) return;
    restoredRef.current = true;
    if (!saved?.q) return;
    track('seat_restored');
    setQuery(saved.q);
    search(saved.q, true, saved.t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, locked, saved]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    search(query);
  };

  const showMap = result !== null && result.type !== 'notFound';

  return (
    <Section
      id="seat"
      role="tabpanel"
      aria-labelledby="tab-seat"
      hidden={hidden}
    >
      <SectionHead>
        <Image
          src={`${IMAGE_PATH}/chick_y.webp`}
          alt=""
          width={152}
          height={120}
          unoptimized
        />
        <HeadText>
          <SectionTitle>내 자리 찾기</SectionTitle>
          <span>이름을 검색하면 내 조와 팀원을 알려드려요</span>
        </HeadText>
      </SectionHead>

      {now !== null && locked && (
        <Locked>내 자리 찾기는 {opensAtText(HACKATHON_SEAT_OPEN_AT)}</Locked>
      )}

      {now !== null && !locked && (
        <>
          <Form role="search" onSubmit={onSubmit}>
            <label htmlFor="seatQ">이름</label>
            <input
              id="seatQ"
              data-clarity-mask="true"
              type="search"
              autoComplete="off"
              placeholder="이름을 입력하세요"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">찾기</button>
          </Form>

          <div aria-live="polite" data-clarity-mask="true">
            {result?.type === 'notFound' && (
              <NotFound>
                검색 결과가 없어요. 이름을 다시 확인하거나 운영진에게 문의해
                주세요.
              </NotFound>
            )}
            {result?.type === 'found' && (
              <Found>
                {result.hit.name} 님은 {result.hit.team}조예요. 배치도에
                파란색으로 표시했어요.
              </Found>
            )}
            {result?.type === 'sameName' && (
              <SameName>
                <p>
                  같은 이름이 {result.hits.length}명 있어요. 내 조를 골라
                  주세요.
                </p>
                {result.hits.map((hit) => (
                  <PickButton
                    key={hit.team}
                    type="button"
                    onClick={() => choose(hit, false)}
                  >
                    <span>{hit.name}</span>
                    <b>{hit.team}조</b>
                  </PickButton>
                ))}
              </SameName>
            )}
          </div>

          {showMap && (
            <MapBox data-clarity-mask="true">
              <Screen aria-hidden="true">SCREEN</Screen>
              <SeatMap>
                {HACKATHON_SEAT_ROWS.map(([left, right], rowIndex) =>
                  [
                    ...left.map((t, i) => ({ t, col: leftColumn(left, i) })),
                    ...right.map((t, i) => ({ t, col: rightColumn(right, i) })),
                  ].map(({ t, col }) => (
                    <TableButton
                      key={t}
                      type="button"
                      style={{
                        gridRow: rowIndex + 1,
                        gridColumn: `${col} / span 2`,
                      }}
                      aria-pressed={team === t}
                      aria-label={`${t}조`}
                      onClick={() => {
                        setMe(null);
                        setTeam(t);
                      }}
                    >
                      {t}
                      <small>조</small>
                    </TableButton>
                  )),
                )}
              </SeatMap>
              <div aria-live="polite">
                {team !== null && (
                  <>
                    <Divider />
                    <TeamBox>
                      <TeamHead>
                        <b>{team}조</b>
                        <span>팀원 {HACKATHON_TEAMS[team].length}명</span>
                      </TeamHead>
                      <Members>
                        {HACKATHON_TEAMS[team].map((name) => (
                          <Member
                            key={name}
                            $me={
                              me !== null &&
                              me.name === name &&
                              me.team === team
                            }
                          >
                            {name}
                          </Member>
                        ))}
                      </Members>
                    </TeamBox>
                  </>
                )}
              </div>
            </MapBox>
          )}
        </>
      )}

      {/* 잠겨 있을 때는 명단이 보이지 않으므로 안내도 숨긴다 */}
      {HACKATHON_IS_TEST_ROSTER && now !== null && !locked && (
        <TestNotice>지금 보이는 명단은 테스트 데이터예요.</TestNotice>
      )}
    </Section>
  );
}

const HeadText = styled.div`
  display: flex;
  flex-direction: column;

  > span {
    ${font(13, 400)};
    color: ${color('sub')};
  }
`;

const Locked = styled.p`
  margin: 0;
  padding: 14px;
  border-radius: 14px;
  background: ${color('blue_soft')};
  color: ${color('navy')};
  ${font(15, 700, -0.01)};
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  gap: 12px;
  margin: 2px 0 0;

  label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  input {
    flex: 1;
    min-width: 0;
    min-height: 46px;
    box-sizing: border-box;
    padding: 0 14px;
    border-radius: 14px;
    border: 0;
    background: ${color('white')};
    box-shadow: 0 1px 2px ${color('navy', 0.06)},
      0 4px 14px ${color('navy', 0.07)};
    font: inherit;
    /* 16px 미만이면 iOS가 입력할 때 화면을 확대한다 */
    ${font(16, 400, -0.01)};
    color: ${color('text')};
  }

  button {
    box-sizing: border-box;
    flex: none;
    display: flex;
    align-items: center;
    min-height: 46px;
    padding: 0 18px;
    border-radius: 14px;
    background: ${color('navy')};
    color: ${color('white')};
    ${font(14, 600, -0.005)};
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid ${color('blue_light')};
      outline-offset: 2px;
    }
  }
`;

const NotFound = styled.p`
  margin: 0;
  padding: 12px 14px;
  border-radius: 14px;
  background: ${color('red_soft')};
  ${font(15, 700, -0.01)};
  color: ${color('red_text')};
`;

const Found = styled.p`
  margin: 0;
  ${font(15, 400, -0.01)};
  color: ${color('text')};
`;

const SameName = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  > p {
    margin: 0 0 2px;
    ${font(14, 400, -0.005)};
    color: ${color('sub')};
  }
`;

const PickButton = styled.button`
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  background: ${color('white')};
  ${softShadow};
  ${font(15, 400, -0.01)};
  color: ${color('text')};
  text-align: left;
  cursor: pointer;

  > span {
    font-weight: 600;
  }

  > b {
    font-weight: 700;
    color: ${color('navy')};
  }

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;

const MapBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 12px;
  border-radius: 18px;
  background: ${color('panel', 0.8)};
`;

const Screen = styled.div`
  align-self: center;
  width: 56%;
  padding: 4px 0;
  margin-bottom: 12px;
  border-radius: 6px;
  background: ${color('navy')};
  color: ${color('white')};
  text-align: center;
  ${font(12, 500, 0.1)};
`;

const SeatMap = styled.div`
  display: grid;
  grid-template-columns:
    repeat(${LEFT_COLS * 2}, 1fr) 4px
    repeat(${RIGHT_COLS * 2}, 1fr);
  gap: 8px;
`;

const TableButton = styled.button`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 38px;
  padding: 0;
  border-radius: 10px;
  background: ${color('white')};
  ${softShadow};
  color: ${color('navy')};
  ${font(14, 600, -0.005, 1)};
  cursor: pointer;

  small {
    ${font(10, 500)};
    margin-left: 1px;
  }

  &[aria-pressed='true'] {
    background: ${color('blue')};
    color: ${color('white')};
    box-shadow: 0 4px 12px ${color('blue', 0.35)};
  }

  &:focus-visible {
    outline: 2px solid ${color('blue_light')};
    outline-offset: 2px;
  }
`;

const Divider = styled.div`
  height: 1px;
  margin: 12px 0 16px;
  background: ${color('navy', 0.1)};
`;

const TeamBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 8px 4px;
`;

const TeamHead = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px;

  b {
    ${font(20, 700, -0.02)};
    color: ${color('blue_dark')};
  }

  span {
    ${font(13, 400)};
    color: ${color('sub')};
  }
`;

const Members = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Member = styled.span<{ $me: boolean }>`
  padding: 4px 10px;
  border-radius: 99px;
  ${font(15, 400, -0.01)};

  ${({ $me }) =>
    $me
      ? css`
          background: ${color('navy')};
          color: ${color('white')};
          font-weight: 700;
        `
      : css`
          background: ${color('white')};
          color: ${color('text')};
          box-shadow: 0 1px 2px ${color('navy', 0.06)};
        `}
`;

const TestNotice = styled.p`
  margin: 0;
  ${font(12, 400)};
  color: ${color('muted')};
`;

export default SeatFinder;
