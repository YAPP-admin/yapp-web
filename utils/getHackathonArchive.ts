import {
  HACKATHON_PROJECTS,
  HackathonProjectWithMembers,
} from 'database/hackathonArchive';
import { HACKATHON_TEAMS } from 'database/hackathonWelcome';

/**
 * 아카이브 참가작에 팀원 이름을 붙인다. getStaticProps에서만 부른다.
 * 컴포넌트에서 명단을 직접 import 하면 공개하지 않은 조까지 명단 전체가 페이지 코드에 실리므로,
 * 빌드 때 아카이브에 있는 조의 이름만 골라 페이지 데이터로 넘긴다.
 */
export const getHackathonArchive = (): HackathonProjectWithMembers[] =>
  HACKATHON_PROJECTS.map((project) => ({
    ...project,
    members: project.members ?? HACKATHON_TEAMS[project.team] ?? [],
  }));
