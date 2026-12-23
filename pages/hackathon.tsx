import {
  ApplyButton,
  Archive,
  Award,
  Benefits,
  BottomBanner,
  Faq,
  Footer,
  Header,
  Intro,
  Judges,
  Partners,
  Program,
  Recruit,
  Talent,
  Topic,
  TopBanner,
} from 'components/hackathon';
import { HackathonProjectWithMembers } from 'database/hackathonArchive';
import { MotionConfig } from 'framer-motion';
import styled from 'styled-components';
import { getHackathonArchive } from 'utils/getHackathonArchive';

/*
 * YAPP × goorm 해커톤 랜딩. 행사 뒤에는 프로젝트 아카이브(참가작 모음)로 계속 둔다.
 * 시안: YAPP 29기 웹사이트 / 29기 (해커톤) 페이지(node 8865:4018)
 */
interface HackathonPageProps {
  projects: HackathonProjectWithMembers[];
}

function HackathonPage({ projects }: HackathonPageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <Page>
        <Header />
        <Main>
          <TopBanner />
          <Archive projects={projects} />
          <Intro />
          <Talent />
          <Topic />
          <Program />
          <Recruit />
          <Award />
          <Judges />
          <Benefits />
          <Faq />
          <BottomBanner />
          <Partners />
        </Main>
        <Footer />
        <ApplyButton />
      </Page>
    </MotionConfig>
  );
}

/*
 * macOS 브라우저는 기본값으로 글자를 Figma보다 한 단계 두껍게 그린다(글자 잉크량 약 10% 많음).
 * 회색조 안티에일리어싱으로 그리면 Figma 렌더와 같은 두께가 된다. 다른 OS에는 영향이 없다.
 */
const Page = styled.div`
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
`;

/* 헤더 메뉴로 이동할 때 섹션 윗부분이 고정 헤더(높이 60px)에 가리지 않게 한다 */
const Main = styled.main`
  section[id] {
    scroll-margin-top: 60px;
  }
`;

/* 아카이브 참가작에 당일 명단의 팀원 이름을 붙여 넘긴다(명단 전체가 페이지 코드에 실리지 않게) */
export async function getStaticProps() {
  return { props: { projects: getHackathonArchive() } };
}

export default HackathonPage;
