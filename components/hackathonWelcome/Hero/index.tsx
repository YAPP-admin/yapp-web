import { HACKATHON_WELCOME_DATE_TEXT } from 'constants/hackathon';
import Image from 'next/image';
import { forwardRef, MouseEvent } from 'react';
import styled from 'styled-components';
import NowBar from '../NowBar';
import { color, font, IMAGE_PATH, useWelcome } from '../shared';

/* 아래로 갈수록 흐려지는 캐릭터 그림. 같은 그림을 겹쳐 아래쪽만 점점 세게 흐린다 */
const BLUR_LAYERS = ['ht1', 'ht2', 'hb1', 'hb2', 'hb3', 'hb4'] as const;

const Hero = forwardRef<HTMLElement>(function Hero(_, ref) {
  const { seat, showTab, onSecretTap } = useWelcome();

  const goSeat = (e: MouseEvent) => {
    e.preventDefault();
    showTab('seat');
  };

  return (
    <Wrapper ref={ref}>
      {seat && (
        <SeatChip href="#seat" onClick={goSeat}>
          내 자리 <b>{seat.t}조</b>
        </SeatChip>
      )}
      <Logo
        src={`${IMAGE_PATH}/logo.webp`}
        alt="YAPP × goorm"
        width={372}
        height={41}
        unoptimized
        priority
      />
      {/* 운영진용 숨은 기능: 행사 시작 전에 그림을 5번 연속 탭하면 시간 미리보기가 열린다 */}
      <Stage onClick={onSecretTap}>
        <Image
          src={`${IMAGE_PATH}/stage.webp`}
          alt="썰매와 노트북을 든 얍커톤 캐릭터들"
          width={1200}
          height={861}
          unoptimized
          priority
        />
        {BLUR_LAYERS.map((layer) => (
          <Image
            key={layer}
            className={`blur ${layer}`}
            src={`${IMAGE_PATH}/stage.webp`}
            alt=""
            aria-hidden="true"
            width={1200}
            height={861}
            unoptimized
          />
        ))}
      </Stage>
      <Body>
        <h1>YAPP × goorm 2026 얍커톤</h1>
        <Meta>
          <span>{HACKATHON_WELCOME_DATE_TEXT}&nbsp; 09:00 ~ 21:00</span>
          <i aria-hidden="true" />
          <span>아키스케치 성수</span>
        </Meta>
        <NowBar />
      </Body>
    </Wrapper>
  );
});

const Wrapper = styled.header`
  position: relative;
  isolation: isolate;
  margin: -18px -16px 0;
  padding-top: 36px;
  overflow: hidden;
  background: linear-gradient(
    to bottom,
    ${color('sky')} 0,
    ${color('sky')} 30%,
    ${color('sky', 0)} 75%
  );
`;

const SeatChip = styled.a`
  position: absolute;
  top: 13px;
  right: 16px;
  z-index: 4;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 99px;
  background: ${color('white', 0.55)};
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  box-shadow: inset 0 1px 0 ${color('white', 0.8)};
  color: ${color('sub')};
  ${font(12, 500)};
  text-decoration: none;

  b {
    color: ${color('navy')};
    ${font(14, 700)};
  }
`;

const Logo = styled(Image)`
  position: absolute;
  top: 16px;
  left: 20px;
  z-index: 4;
  width: auto;
  height: 15px;
`;

const fadeMask = (mask: string) => `
  -webkit-mask-image: ${mask};
  mask-image: ${mask};
`;

const Stage = styled.div`
  position: relative;
  z-index: 2;
  ${fadeMask(
    'linear-gradient(to bottom, transparent 0, #000 5%, #000 80%, rgba(0, 0, 0, 0.55) 91%, transparent 100%)',
  )}

  img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 1040 / 861;
    object-fit: cover;
  }

  img.blur {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
  }

  /* 위쪽 가장자리 */
  img.ht1 {
    filter: blur(3px);
    ${fadeMask(
      'linear-gradient(to bottom, #000 0, rgba(0, 0, 0, 0.55) 9%, transparent 18%)',
    )}
  }
  img.ht2 {
    filter: blur(8px);
    ${fadeMask(
      'linear-gradient(to bottom, #000 0, rgba(0, 0, 0, 0.5) 5%, transparent 11%)',
    )}
  }

  /* 아래쪽 가장자리 */
  img.hb1 {
    filter: blur(2px);
    ${fadeMask('linear-gradient(to bottom, transparent 80%, #000 87%)')}
  }
  img.hb2 {
    filter: blur(5px);
    ${fadeMask('linear-gradient(to bottom, transparent 85%, #000 92%)')}
  }
  img.hb3 {
    filter: blur(10px);
    ${fadeMask('linear-gradient(to bottom, transparent 89%, #000 96%)')}
  }
  img.hb4 {
    filter: blur(18px);
    ${fadeMask('linear-gradient(to bottom, transparent 93%, #000 100%)')}
  }
`;

const Body = styled.div`
  position: relative;
  z-index: 3;
  margin-top: -28px;
  padding: 0 18px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;

  h1 {
    margin: 0;
    ${font(28, 700, -0.03, 1.3)};
    color: ${color('navy')};
    text-shadow: 0 1px 14px ${color('white', 0.7)};
  }
`;

const Meta = styled.p`
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  ${font(14, 600, -0.005)};
  color: ${color('sub')};

  span {
    white-space: nowrap;
  }

  i {
    width: 1px;
    height: 12px;
    background: ${color('navy', 0.25)};
  }
`;

export default Hero;
