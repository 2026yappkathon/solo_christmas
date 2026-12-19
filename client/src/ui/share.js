// T31 공유: 폰의 공유 시트가 있으면 그것으로, 없으면(대부분의 PC) 글과 링크를 클립보드에 복사한다.
// 결과는 'shared' · 'copied' · 'cancelled'. 그 밖의 오류는 화면이 보여 주도록 그대로 던진다.
// nav·where 는 테스트에서 바꿔 끼운다.

export async function share({ title, text, url, file }, nav = globalThis.navigator) {
  if (nav?.share) {
    const data = { title, text, url };
    if (file && nav.canShare?.({ ...data, files: [file] })) data.files = [file];
    try {
      await nav.share(data);
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
      throw error;
    }
  }
  await nav.clipboard.writeText(`${text}\n${url}`);
  return 'copied';
}

// 해시 화면 주소. 예: shareUrl('trees?tree=p_1') → https://사이트/#/trees?tree=p_1
export function shareUrl(hashPath, where = globalThis.location) {
  return `${where.origin}${where.pathname}#/${hashPath}`;
}
