import { HACKATHON_SECTION_ID } from 'constants/hackathon';
import {
  HACKATHON_ARCHIVE_IMAGE_PATH,
  HackathonProject as Project,
} from 'database/hackathonArchive';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import media from 'styles/media';
import ProjectModal from '../ProjectModal';
import {
  hackathonFont,
  SectionInner,
  SectionTitle,
  sectionGutter,
} from '../shared';

/*
 * 프로젝트 아카이브. 공개에 동의한 참가작 목록(시안 없음, 기존 섹션 스타일을 따랐다).
 * - 카드를 누르면 같은 페이지에서 상세 모달이 열린다. 주소에 #project-<slug>가 붙어
 *   그 주소로 들어오면 바로 열리고, 뒤로 가기로 닫힌다.
 * - 모달 양옆(모바일은 아래) 버튼으로 이전·다음 참가작으로 넘어간다. 넘어가도 기록은 쌓지 않아서
 *   뒤로 가기 한 번이면 목록으로 돌아온다.
 * - 한 줄에 데스크톱 4개, 태블릿 3개, 모바일 2개.
 * - 처음에는 INITIAL_COUNT개만 보이고 '전체보기'로 그 자리에서 나머지를 펼친다.
 *   보이는 순서는 데이터 순서를 따르므로 본선 진출작을 배열 앞에 둔다.
 * - 참가작이 없으면 섹션을 그리지 않는다.
 */

/** 처음 보이는 개수(데스크톱 두 줄) */
const INITIAL_COUNT = 8;
const HASH_PREFIX = '#project-';

const findProject = (projects: Project[], hash: string) =>
  hash.startsWith(HASH_PREFIX)
    ? projects.find((p) => p.slug === hash.slice(HASH_PREFIX.length))
    : undefined;

interface ArchiveProps {
  /** 참가작(database/hackathonArchive.ts) */
  projects: Project[];
}

function Archive({ projects }: ArchiveProps) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  /** 카드를 눌러 연 경우 기록이 하나 쌓여 있어서, 닫을 때 뒤로 가기로 지운다 */
  const pushedRef = useRef(false);

  /* 주소의 #project-<slug>가 열린 상세를 정한다(직접 들어온 경우, 뒤로·앞으로 가기) */
  useEffect(() => {
    const sync = () => {
      const project = findProject(projects, window.location.hash);
      if (!project) pushedRef.current = false;
      setOpenSlug(project?.slug ?? null);
      /* 전체보기 안쪽 참가작으로 바로 들어오면 목록도 펼쳐 둔다 */
      if (project && projects.indexOf(project) >= INITIAL_COUNT) {
        setExpanded(true);
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [projects]);

  const open = (project: Project) => {
    pushedRef.current = true;
    window.location.hash = `${HASH_PREFIX}${project.slug}`;
  };

  /* 이전·다음 참가작. 주소만 바꾸고 기록은 쌓지 않는다 */
  const move = useCallback(
    (project: Project) => {
      const { pathname, search } = window.location;
      window.history.replaceState(
        window.history.state,
        '',
        `${pathname}${search}${HASH_PREFIX}${project.slug}`,
      );
      setOpenSlug(project.slug);
      if (projects.indexOf(project) >= INITIAL_COUNT) setExpanded(true);
    },
    [projects],
  );

  const close = useCallback(() => {
    /* 닫은 뒤 마지막으로 본 참가작의 카드로 포커스를 돌려준다 */
    const slug = findProject(projects, window.location.hash)?.slug;
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
    } else {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search);
      setOpenSlug(null);
    }
    if (slug) {
      document
        .querySelector<HTMLButtonElement>(`[data-project="${slug}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [projects]);

  if (projects.length === 0) return null;

  const visible = expanded ? projects : projects.slice(0, INITIAL_COUNT);
  const openIndex = projects.findIndex((p) => p.slug === openSlug);
  const openProject = projects[openIndex];

  return (
    <SectionBlock id={HACKATHON_SECTION_ID.archive}>
      <SectionInner>
        <Content>
          <SectionTitle
            title="프로젝트 아카이브"
            description="얍커톤에서 하루 만에 완성한 서비스를 만나 보세요."
          />
          <CardList>
            {visible.map((project) => (
              <li key={project.slug}>
                <Card
                  type="button"
                  aria-haspopup="dialog"
                  data-project={project.slug}
                  onClick={() => open(project)}
                >
                  <Thumb>
                    {project.images[0] ? (
                      <Image
                        src={`${HACKATHON_ARCHIVE_IMAGE_PATH}/${project.images[0]}`}
                        alt=""
                        fill
                        quality={90}
                        sizes="(max-width: 833px) calc((100vw - 52px) / 2), (max-width: 1200px) calc((100vw - 192px) / 3), 260px"
                      />
                    ) : (
                      /* 썸네일을 받지 못한 조: 서비스 이름을 적은 기본 썸네일 */
                      <ThumbPlaceholder aria-hidden="true">
                        {project.title}
                      </ThumbPlaceholder>
                    )}
                  </Thumb>
                  <CardBody>
                    <CardTitle>{project.title}</CardTitle>
                    <CardTeam>{project.team}조</CardTeam>
                  </CardBody>
                </Card>
              </li>
            ))}
          </CardList>
          {!expanded && projects.length > INITIAL_COUNT && (
            <MoreButton type="button" onClick={() => setExpanded(true)}>
              전체보기
            </MoreButton>
          )}
        </Content>
      </SectionInner>
      {openProject && (
        <ProjectModal
          project={openProject}
          prev={projects[openIndex - 1]}
          next={projects[openIndex + 1]}
          onMove={move}
          onClose={close}
        />
      )}
    </SectionBlock>
  );
}

/* 바로 아래 행사 소개(어두운 배경)와 구분되게 회색 배경, 흰 카드(심사위원·혜택 섹션과 같은 조합) */
const SectionBlock = styled.section`
  background-color: ${({ theme }) => theme.palette.grey_100};
  padding-top: 160px;
  padding-bottom: 160px;
  ${sectionGutter};

  ${media.tablet} {
    padding-top: 120px;
    padding-bottom: 120px;
  }

  ${media.mobile} {
    padding-top: 80px;
    padding-bottom: 80px;
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 40px;

  ${media.mobile} {
    gap: 32px;
  }
`;

const CardList = styled.ul`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 16px;
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.tablet} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${media.mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 12px;
  }
`;

const Card = styled.button`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  background-color: ${({ theme }) => theme.palette.white};
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  @media (hover: hover) {
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 28px
        ${({ theme }) => theme.palette.hackathon_topic_card_shadow};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 3px;
  }

  ${media.mobile} {
    border-radius: 12px;
  }
`;

const Thumb = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: ${({ theme }) => theme.palette.grey_50};

  img {
    object-fit: cover;
  }
`;

const ThumbPlaceholder = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.palette.hackathon_banner_sky_top} 0%,
    ${({ theme }) => theme.palette.hackathon_banner_sky_bottom} 100%
  );
  color: ${({ theme }) => theme.palette.hackathon_top_subtitle};
  ${hackathonFont(20, 700, '1.3', -0.4)};
  text-align: center;
  word-break: keep-all;

  ${media.mobile} {
    ${hackathonFont(16, 700, '1.3', -0.32)};
  }
`;

const CardBody = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px 16px;
  text-align: left;
  word-break: keep-all;

  ${media.mobile} {
    padding: 12px 12px 14px;
  }
`;

const CardTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(16, 700, '1.45', -0.32)};
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;

  ${media.mobile} {
    ${hackathonFont(15, 700, '1.45', -0.3)};
  }
`;

const CardTeam = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.palette.grey_500};
  ${hackathonFont(13, 600, '1.5')};

  ${media.mobile} {
    ${hackathonFont(12, 600, '1.5')};
  }
`;

const MoreButton = styled.button`
  align-self: center;
  padding: 14px 28px;
  border-radius: 999px;
  background-color: ${({ theme }) => theme.palette.white};
  color: ${({ theme }) => theme.palette.black_100};
  ${hackathonFont(18, 600, '1.5')};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.hackathon_point_blue};
    outline-offset: 3px;
  }

  ${media.mobile} {
    padding: 12px 24px;
    ${hackathonFont(16, 600, '1.5')};
  }
`;

export default Archive;
