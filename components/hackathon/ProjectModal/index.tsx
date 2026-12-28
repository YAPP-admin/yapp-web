import {
  HACKATHON_ARCHIVE_EVENT_NAME,
  formatHackathonMembers,
  HACKATHON_ARCHIVE_IMAGE_PATH,
  HackathonProject as Project,
} from 'database/hackathonArchive';
import Image from 'next/image';
import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import media from 'styles/media';
import { hackathonFont } from '../shared';

/*
 * 프로젝트 아카이브의 상세 모달(시안 없음).
 * - 데스크톱·태블릿: 왼쪽에 정보(서비스명, 요약, 바로가기, 수상 내역, 팀원), 오른쪽에 이미지와 본문.
 *   왼쪽은 모달 안에서 스크롤해도 따라온다.
 * - 모바일(833px 이하): 화면 전체를 덮고 위에서 아래로
 *   정보 → 이미지 → 서비스 소개 → AI 활용 보고서 → 수상 내역 → 팀원 순서로 쌓는다.
 * - 이전·다음 참가작 버튼: 데스크톱·태블릿은 모달 양옆, 모바일은 모달 맨 아래에 붙어 있다.
 *   목록 처음과 끝에서는 그쪽 버튼이 없다.
 * - Esc, 바깥 클릭, 닫기 버튼으로 닫는다. 열려 있는 동안 뒤 페이지는 스크롤되지 않고,
 *   Tab 키는 모달 안에서만 돈다.
 */

interface ProjectModalProps {
  project: Project;
  /** 목록에서 바로 앞·뒤 참가작. 없으면 그쪽 버튼이 없다 */
  prev?: Project;
  next?: Project;
  onMove: (project: Project) => void;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function ProjectModal({
  project,
  prev,
  next,
  onMove,
  onClose,
}: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const { images } = project;
  const titleId = `project-title-${project.slug}`;

  /* 다른 참가작으로 바뀌면 첫 이미지부터, 모달 맨 위부터 */
  useEffect(() => {
    setIndex(0);
    panelRef.current?.scrollTo({ top: 0 });
  }, [project.slug]);

  /* 페이지는 #__next 안에서 스크롤된다. 열려 있는 동안 막는다 */
  useEffect(() => {
    const scroller = document.getElementById('__next');
    const prev = scroller?.style.overflow ?? '';
    if (scroller) scroller.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (scroller) scroller.style.overflow = prev;
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key === 'ArrowLeft' && images.length > 1) {
      setIndex((i) => (i - 1 + images.length) % images.length);
      return;
    }
    if (e.key === 'ArrowRight' && images.length > 1) {
      setIndex((i) => (i + 1) % images.length);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const go = (step: number) =>
    setIndex((i) => (i + step + images.length) % images.length);

  return (
    <Backdrop
      onMouseDown={(e: MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Frame onKeyDown={onKeyDown}>
        {prev && (
          <SideNav
            type="button"
            $side="left"
            aria-label={`이전 프로젝트: ${prev.title}`}
            onClick={() => onMove(prev)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </SideNav>
        )}
        <Panel
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <TopBar>
            <CloseButton
              ref={closeRef}
              type="button"
              aria-label="닫기"
              onClick={onClose}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </CloseButton>
          </TopBar>

          <Layout>
            <Side>
              <Info>
                <TeamLabel>{project.team}조</TeamLabel>
                <Title id={titleId}>{project.title}</Title>
                {project.summary && <Summary>{project.summary}</Summary>}
                {project.url && (
                  <VisitLink
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    서비스 보러가기
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </VisitLink>
                )}
              </Info>
              {project.award && (
                <AwardBox>
                  <BoxLabel>수상 내역</BoxLabel>
                  <AwardText>
                    <TrophyIcon viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
                    </TrophyIcon>
                    {HACKATHON_ARCHIVE_EVENT_NAME} · {project.award}
                  </AwardText>
                </AwardBox>
              )}
              <MembersBox>
                <BoxLabel>팀원</BoxLabel>
                <MemberCount>{formatHackathonMembers(project)}</MemberCount>
              </MembersBox>
            </Side>

            <Main>
              {images.length > 0 && (
                <Gallery
                  aria-roledescription="carousel"
                  aria-label={`${project.title} 이미지`}
                >
                  <Viewer>
                    <Image
                      key={images[index]}
                      src={`${HACKATHON_ARCHIVE_IMAGE_PATH}/${images[index]}`}
                      alt={`${project.title} 이미지 ${index + 1}/${
                        images.length
                      }`}
                      fill
                      quality={90}
                      sizes="(max-width: 833px) 100vw, (max-width: 1200px) calc(100vw - 520px), 600px"
                    />
                    {images.length > 1 && (
                      <>
                        <Arrow
                          type="button"
                          $side="left"
                          aria-label="이전 이미지"
                          onClick={() => go(-1)}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m15 18-6-6 6-6" />
                          </svg>
                        </Arrow>
                        <Arrow
                          type="button"
                          $side="right"
                          aria-label="다음 이미지"
                          onClick={() => go(1)}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </Arrow>
                        <Counter aria-hidden="true">
                          {index + 1} / {images.length}
                        </Counter>
                      </>
                    )}
                  </Viewer>
                  {images.length > 1 && (
                    <Thumbs>
                      {images.map((file, i) => (
                        <ThumbButton
                          key={file}
                          type="button"
                          aria-label={`이미지 ${i + 1}`}
                          aria-current={i === index ? 'true' : undefined}
                          onClick={() => setIndex(i)}
                        >
                          <Image
                            src={`${HACKATHON_ARCHIVE_IMAGE_PATH}/${file}`}
                            alt=""
                            fill
                            sizes="96px"
                          />
                        </ThumbButton>
                      ))}
                    </Thumbs>
                  )}
                </Gallery>
              )}

              {project.description && (
                <Block>
                  <BlockTitle>서비스 소개</BlockTitle>
                  <Text>{project.description}</Text>
                </Block>
              )}

              {project.afterEvent && (
                <Block>
                  <BlockTitle>얍커톤 이후</BlockTitle>
                  <AfterEventCard>
                    <AfterEventTitle>
                      {project.afterEvent.title}
                    </AfterEventTitle>
                    <Text>{project.afterEvent.description}</Text>
                    {project.afterEvent.url && (
                      <AfterEventLink
                        href={project.afterEvent.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.afterEvent.title} 보러가기
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 17 17 7M8 7h9v9" />
                        </svg>
                      </AfterEventLink>
                    )}
                  </AfterEventCard>
                </Block>
              )}

              {project.aiReportPages && project.aiReportPages.length > 0 && (
                <Block>
                  <BlockTitle>AI 활용 보고서</BlockTitle>
                  <ReportPages>
                    {project.aiReportPages.map((file, i) => (
                      // 쪽마다 비율이 달라 next/image 대신 원본 그대로 그린다(프로젝트 본문 이미지와 같은 방식)
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={file}
                        src={`${HACKATHON_ARCHIVE_IMAGE_PATH}/${file}`}
                        alt={`${project.title} AI 활용 보고서 ${i + 1}쪽`}
                        loading="lazy"
                      />
                    ))}
                  </ReportPages>
                </Block>
              )}
            </Main>
          </Layout>
          {(prev || next) && (
            <BottomNav>
              {prev ? (
                <BottomNavButton type="button" onClick={() => onMove(prev)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                  이전
                </BottomNavButton>
              ) : (
                <span />
              )}
              {next && (
                <BottomNavButton type="button" onClick={() => onMove(next)}>
                  다음
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </BottomNavButton>
              )}
            </BottomNav>
          )}
        </Panel>
        {next && (
          <SideNav
            type="button"
            $side="right"
            aria-label={`다음 프로젝트: ${next.title}`}
            onClick={() => onMove(next)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </SideNav>
        )}
      </Frame>
    </Backdrop>
  );
}

const backdropIn = keyframes`
  from {
    opacity: 0;
  }
`;

const panelIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 6000; /* 해커톤 헤더(5000) 위 */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 96px;
  box-sizing: border-box;
  background-color: ${({ theme }) => theme.palette.black_60};
  animation: ${backdropIn} 0.2s ease-out;

  ${media.tablet} {
    padding: 24px 72px;
  }

  ${media.mobile} {
    padding: 0;
  }
`;

/* 모달과 양옆 이동 버튼을 묶는다. 버튼은 모달 바깥 여백(Backdrop 좌우 padding)에 놓인다 */
const Frame = styled.div`
  position: relative;
  display: flex;
  width: 100%;
  max-width: 1120px;
  max-height: 100%;

  ${media.mobile} {
    height: 100%;
    max-width: none;
  }
`;

const SideNav = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${({ $side }) => $side}: -68px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.palette.white_20};
  color: ${({ theme }) => theme.palette.white};
  transform: translateY(-50%);
  cursor: pointer;
  transition: background-color 0.2s ease;

  svg {
    width: 28px;
    height: 28px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${({ theme }) => theme.palette.white_50};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.white};
    outline-offset: 2px;
  }

  ${media.tablet} {
    ${({ $side }) => $side}: -56px;
    width: 44px;
    height: 44px;
  }

  ${media.mobile} {
    display: none;
  }
`;

/* 모바일 전용: 모달 맨 아래에 붙는 이전·다음 */
const BottomNav = styled.nav`
  display: none;

  ${media.mobile} {
    position: sticky;
    bottom: 0;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
    border-top: 1px solid ${({ theme }) => theme.palette.black_5};
    background-color: ${({ theme }) => theme.palette.white};
  }
`;

const BottomNavButton = styled.button`
  display: flex;
  align-items: center;
  gap: 2px;
  height: 40px;
  padding: 0 12px;
  border-radius: 10px;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(15, 600, '1.5')};
  cursor: pointer;

  svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 2px;
  }
`;

const Panel = styled.div`
  position: relative;
  width: 100%;
  max-width: 1120px;
  max-height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 24px;
  background-color: ${({ theme }) => theme.palette.white};
  outline: none;
  animation: ${panelIn} 0.25s ease-out;

  ${media.mobile} {
    height: 100%;
    max-width: none;
    border-radius: 0;
  }
`;

/* 닫기 버튼이 스크롤해도 오른쪽 위에 남는다 */
const TopBar = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  justify-content: flex-end;
  height: 0;
  padding: 0 20px;

  ${media.mobile} {
    height: auto;
    padding: 8px 12px;
    background-color: ${({ theme }) => theme.palette.white};
  }
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-top: 16px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.palette.grey_100};
  color: ${({ theme }) => theme.palette.black_100};
  cursor: pointer;

  svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 2px;
  }

  ${media.mobile} {
    margin-top: 0;
    width: 40px;
    height: 40px;
    background-color: transparent;
  }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 48px;
  padding: 56px 56px 56px;

  ${media.tablet} {
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 32px;
    padding: 72px 32px 40px;
  }

  ${media.mobile} {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 4px 20px 48px;
  }
`;

/* 모바일에서는 칸을 풀어 정보 → 이미지 → 본문 → 수상 내역 순서로 다시 놓는다 */
const Side = styled.div`
  position: sticky;
  top: 56px;
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${media.mobile} {
    display: contents;
  }
`;

const Main = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;
  min-width: 0;

  ${media.mobile} {
    display: contents;
  }
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  word-break: keep-all;

  ${media.mobile} {
    order: 1;
  }
`;

const TeamLabel = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.hackathon_top_subtitle};
  ${hackathonFont(15, 600, '1.5')};
`;

const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(28, 700, '1.4', -0.56)};

  ${media.mobile} {
    ${hackathonFont(24, 700, '1.4', -0.48)};
  }
`;

const Summary = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.grey_700};
  ${hackathonFont(17, 500, '1.6', -0.34)};

  ${media.mobile} {
    ${hackathonFont(16, 500, '1.6', -0.32)};
  }
`;

const VisitLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  height: 52px;
  border-radius: 14px;
  background-color: ${({ theme }) => theme.palette.hackathon_banner_button};
  color: ${({ theme }) => theme.palette.white};
  ${hackathonFont(17, 600, '1.5')};

  svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 2px;
  }

  ${media.mobile} {
    margin-top: 8px;
    height: 48px;
    ${hackathonFont(16, 600, '1.5')};
  }
`;

const AwardBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  border-radius: 16px;
  background-color: ${({ theme }) => theme.palette.grey_100};

  ${media.mobile} {
    order: 5;
  }
`;

const MembersBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border-radius: 16px;
  background-color: ${({ theme }) => theme.palette.grey_100};

  ${media.mobile} {
    order: 6;
  }
`;

const MemberCount = styled.p`
  margin: 0;
  word-break: keep-all;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(16, 600, '1.5', -0.32)};
`;

const BoxLabel = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.grey_500};
  ${hackathonFont(14, 600, '1.5')};
`;

const AwardText = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(16, 600, '1.5', -0.32)};
  word-break: keep-all;
`;

const TrophyIcon = styled.svg`
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  fill: none;
  stroke: ${({ theme }) => theme.palette.hackathon_point_blue};
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const Gallery = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  ${media.mobile} {
    order: 2;
    margin: 0 -20px;
  }
`;

const Viewer = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 16px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.palette.grey_50};

  img {
    object-fit: contain;
  }

  ${media.mobile} {
    border-radius: 0;
  }
`;

const Arrow = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${({ $side }) => $side}: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.palette.white_80};
  color: ${({ theme }) => theme.palette.black_100};
  box-shadow: 0 2px 8px
    ${({ theme }) => theme.palette.hackathon_top_pill_shadow};
  transform: translateY(-50%);
  cursor: pointer;

  svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 2px;
  }

  ${media.mobile} {
    width: 36px;
    height: 36px;
  }
`;

const Counter = styled.span`
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: ${({ theme }) => theme.palette.black_60};
  color: ${({ theme }) => theme.palette.white};
  ${hackathonFont(13, 600, '1.5')};
`;

const Thumbs = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  ${media.mobile} {
    padding: 0 20px;
  }
`;

const ThumbButton = styled.button`
  position: relative;
  flex-shrink: 0;
  width: 96px;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.palette.grey_50};
  opacity: 0.5;
  cursor: pointer;
  transition: opacity 0.2s ease;

  img {
    object-fit: cover;
  }

  &[aria-current='true'] {
    opacity: 1;
    box-shadow: inset 0 0 0 2px
      ${({ theme }) => theme.palette.hackathon_point_blue};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 2px;
  }

  ${media.mobile} {
    width: 72px;
  }
`;

const Block = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;

  ${media.mobile} {
    order: 3;
  }
`;

const BlockTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(20, 700, '1.5', -0.4)};

  ${media.mobile} {
    ${hackathonFont(18, 700, '1.5', -0.36)};
  }
`;

const Text = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.grey_850};
  ${hackathonFont(16, 500, '1.75', -0.32)};
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

/* 행사 뒤 후속 서비스. 당일 결과물과 구분되게 회색 칸에 따로 둔다 */
const AfterEventCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px;
  border-radius: 16px;
  background-color: ${({ theme }) => theme.palette.grey_100};
`;

const AfterEventTitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(17, 700, '1.5', -0.34)};
`;

const AfterEventLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  color: ${({ theme }) => theme.palette.hackathon_point_blue};
  ${hackathonFont(15, 600, '1.5', -0.3)};
  text-decoration: underline;
  text-underline-offset: 3px;

  svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 3px;
    border-radius: 4px;
  }
`;

/* 보고서 쪽 이미지를 위아래로 잇는다 */
const ReportPages = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 12px;
    border: 1px solid ${({ theme }) => theme.palette.black_5};
    background-color: ${({ theme }) => theme.palette.white};
  }

  ${media.mobile} {
    gap: 8px;

    img {
      border-radius: 8px;
    }
  }
`;

export default ProjectModal;
