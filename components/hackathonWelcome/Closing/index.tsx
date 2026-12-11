import Image from 'next/image';
import styled from 'styled-components';
import { color, font, IMAGE_PATH } from '../shared';

/** 페이지 맨 아래. 모든 탭에서 보인다 */
function Closing() {
  return (
    <Wrapper>
      <Chicks>
        <Image
          src={`${IMAGE_PATH}/chick_y.webp`}
          alt=""
          width={152}
          height={120}
          unoptimized
          style={{ width: 40, height: 'auto' }}
        />
        <Image
          src={`${IMAGE_PATH}/chick_o.webp`}
          alt=""
          width={152}
          height={120}
          unoptimized
          style={{ width: 46, height: 'auto' }}
        />
        <Image
          src={`${IMAGE_PATH}/chick_b.webp`}
          alt=""
          width={153}
          height={120}
          unoptimized
          style={{ width: 40, height: 'auto' }}
        />
      </Chicks>
      <p>궁금한 점은 언제든 운영진에게 물어보세요</p>
      <Image
        src={`${IMAGE_PATH}/logo.webp`}
        alt="YAPP × goorm"
        width={372}
        height={41}
        unoptimized
        style={{ width: 'auto', height: 16, opacity: 0.75 }}
      />
    </Wrapper>
  );
}

const Wrapper = styled.footer`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 48px 0 0;
  text-align: center;

  p {
    margin: 0;
    ${font(14, 600, -0.005)};
    color: ${color('navy')};
  }
`;

const Chicks = styled.div`
  display: flex;
  gap: 6px;
  align-items: flex-end;
`;

export default Closing;
