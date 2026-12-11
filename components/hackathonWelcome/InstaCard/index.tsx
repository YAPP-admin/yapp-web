import { HACKATHON_INSTAGRAM_LINK } from 'constants/hackathon';
import styled from 'styled-components';
import { ChevronRightIcon, InstagramIcon } from '../icons';
import { color, font } from '../shared';
import { track } from '../track';

/** YAPP 인스타그램 바로가기. 체크인·타임라인 탭 아래에 보인다 */
function InstaCard({ hidden }: { hidden: boolean }) {
  return (
    <Wrapper id="insta" hidden={hidden}>
      <a
        href={HACKATHON_INSTAGRAM_LINK}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('insta_click')}
      >
        <span aria-hidden="true">
          <InstagramIcon />
        </span>
        <span>
          <span>YAPP 공식 인스타그램</span>
          <b>@about.yapp</b>
        </span>
        <ChevronRightIcon size={20} />
      </a>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-top: 16px;
  padding-top: 48px;
  background: linear-gradient(${color('line')}, ${color('line')}) top / 100% 1px
    no-repeat;

  &[hidden] {
    display: none;
  }

  a {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 14px 16px;
    border-radius: 20px;
    background: ${color('tile')};
    color: ${color('text')};
    text-decoration: none;

    &:focus-visible {
      outline: 2px solid ${color('blue_light')};
      outline-offset: 2px;
    }
  }

  a > span:first-child {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: ${color('navy')};
    color: ${color('white')};
    display: grid;
    place-items: center;
  }

  a > span:nth-child(2) {
    display: flex;
    flex-direction: column;
    flex: 1;

    span {
      ${font(13, 600)};
      color: ${color('sub')};
    }

    b {
      ${font(16, 600, -0.01)};
      color: ${color('navy')};
    }
  }

  a > svg {
    color: ${color('navy')};
  }
`;

export default InstaCard;
