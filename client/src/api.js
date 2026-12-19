// 모든 서버 호출은 여기를 거친다. 실패는 삼키지 않고 Error 로 올린다.
// 입장·이어 하기 때 받은 쓰기 토큰(T45)이 있으면 모든 요청에 붙인다. 서버는 쓰기 요청에서만 본다.
export const TOKEN_KEY = 'playerToken';
const TOKEN_HEADER = 'X-Player-Token';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { [TOKEN_HEADER]: token } : {}),
  };
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await readJson(res, method, path);
  if (!res.ok) {
    const error = new Error(data.error ?? `${method} ${path} 실패 (${res.status})`);
    error.status = res.status; // 화면이 404(없는 플레이어) 같은 경우를 가려 처리할 수 있게
    throw error;
  }
  return data;
}

// 본문이 비었으면(204 등) {} 로 본다. 성공 응답인데 JSON 이 아니면 조용히 {} 로 넘기지 않고 실패로 올린다.
// 실패 응답의 본문이 JSON 이 아니면(프록시 502 HTML 등) 상태 코드만으로 에러를 만든다.
async function readJson(res, method, path) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    if (!res.ok) return {};
    const error = new Error(`${method} ${path} 응답을 읽지 못했어요`);
    error.status = res.status;
    throw error;
  }
}
