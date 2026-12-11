import { ComponentType } from 'react';
import styled from 'styled-components';
import {
  ChevronRightIcon,
  CodeIcon,
  FileIcon,
  LightbulbIcon,
  MicIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
} from '../icons';
import { color, DividedSection, font, SectionTitle } from '../shared';

const CRITERIA: {
  icon: ComponentType<{ size?: number }>;
  title: string;
  description: string;
  finalOnly?: boolean;
}[] = [
  {
    icon: TargetIcon,
    title: '주제 적합성',
    description: '두 키워드가 서비스의 핵심에 반영되어 있는가',
  },
  {
    icon: LightbulbIcon,
    title: '아이디어 독창성',
    description: '기존 서비스와 차별점이 있고, 재미와 공감을 이끌어내는가',
  },
  {
    icon: CodeIcon,
    title: '구현 완성도',
    description: '서비스의 핵심 기능이 정상적으로 동작하는가',
  },
  {
    icon: SparklesIcon,
    title: 'AI 활용',
    description: 'AI를 어떤 과정과 방식으로 활용하여 결과물을 구현했는가',
  },
  {
    icon: TrendingUpIcon,
    title: '사업성',
    description: '실제 서비스로 운영하고 성장시킬 가능성이 있는가',
    finalOnly: true,
  },
];

/** 심사 방식·기준. 제출 탭에서 제출 안내 아래에 보인다 */
function Guide({ hidden }: { hidden: boolean }) {
  return (
    <Wrapper id="guide" hidden={hidden}>
      <SectionTitle>심사 방식 · 기준</SectionTitle>
      <Body>
        <h3>심사 방식</h3>
        <Flow>
          <FlowStep>
            <FileIcon />
            <span>예선</span>
            <b>제출 결과물 평가</b>
            <small>본선 진출 5팀 선정</small>
          </FlowStep>
          <FlowArrow>
            <ChevronRightIcon size={18} strokeWidth={2.4} />
          </FlowArrow>
          <FlowStep $on>
            <MicIcon />
            <span>본선</span>
            <b>시연 및 발표</b>
            <small>팀당 5분</small>
          </FlowStep>
        </Flow>
        <h3>심사 기준</h3>
        <Criteria>
          {CRITERIA.map(({ icon: Icon, title, description, finalOnly }) => (
            <div key={title}>
              <Icon />
              <div>
                <b>
                  {title}
                  {finalOnly && <em>본선</em>}
                </b>
                <span>{description}</span>
              </div>
            </div>
          ))}
        </Criteria>
      </Body>
    </Wrapper>
  );
}

const Wrapper = styled(DividedSection)`
  scroll-margin-top: 64px;
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;

  h3 {
    margin: 0;
    ${font(17, 600, -0.015, 1.4)};
    color: ${color('navy')};
  }

  h3:not(:first-child) {
    margin-top: 16px;
  }
`;

const Flow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: stretch;
  gap: 6px;
`;

const FlowArrow = styled.span`
  align-self: center;
  display: grid;
  color: ${color('faint')};
`;

const FlowStep = styled.div<{ $on?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 20px;
  border-radius: 16px;
  background: ${({ $on }) => ($on ? color('navy') : color('tile'))};

  svg {
    margin-bottom: 8px;
    color: ${({ $on }) => ($on ? color('white') : color('blue'))};
  }

  span {
    ${font(12, 600)};
    color: ${({ $on }) => ($on ? color('blue_pale') : color('blue'))};
  }

  b {
    ${font(15, 600, -0.01)};
    color: ${({ $on }) => ($on ? color('white') : color('navy'))};
  }

  small {
    ${font(13, 400)};
    color: ${({ $on }) => ($on ? color('faint') : color('muted'))};
  }
`;

const Criteria = styled.div`
  display: flex;
  flex-direction: column;
  gap: 26px;
  padding: 20px;
  border-radius: 16px;
  background: ${color('tile')};

  > div {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  svg {
    flex: none;
    margin-top: 1px;
    color: ${color('blue')};
  }

  > div > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  b {
    display: flex;
    align-items: center;
    gap: 6px;
    ${font(15, 600, -0.01)};
    color: ${color('navy')};
  }

  em {
    font-style: normal;
    ${font(11, 600)};
    letter-spacing: inherit;
    color: ${color('white')};
    background: ${color('navy')};
    border-radius: 99px;
    padding: 1px 8px;
  }

  span {
    ${font(14, 400, 0, 1.5)};
    color: ${color('sub')};
  }
`;

export default Guide;
