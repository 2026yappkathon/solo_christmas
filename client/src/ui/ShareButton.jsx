// T31 공유 버튼. makeData 는 { title, text, url, file? } 를 (필요하면 비동기로) 만든다.
// 폰은 공유 시트가 뜨고, PC 는 글과 링크가 복사됐다고 알려 준다.
import { useState } from 'react';
import Button from '../components/Button/Button.jsx';
import { share } from './share.js';

const MESSAGES = {
  shared: '공유했어요.',
  copied: '링크를 복사했어요. 메신저에 붙여 넣어 보내 주세요.',
  cancelled: null,
};

export default function ShareButton({ makeData, variant = 'secondary', block = false, children = '공유하기' }) {
  const [status, setStatus] = useState(null);

  async function click() {
    setStatus(null);
    try {
      setStatus(MESSAGES[await share(await makeData())]);
    } catch (error) {
      setStatus(`공유하지 못했어요. ${error.message}`);
    }
  }

  return (
    <>
      <Button variant={variant} block={block} onClick={click}>{children}</Button>
      {status && <p role="status">{status}</p>}
    </>
  );
}
