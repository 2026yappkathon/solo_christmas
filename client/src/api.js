// 모든 서버 호출은 여기를 거친다. 실패는 삼키지 않고 Error 로 올린다.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error ?? `${method} ${path} 실패 (${res.status})`);
    error.status = res.status; // 화면이 404(없는 플레이어) 같은 경우를 가려 처리할 수 있게
    throw error;
  }
  return data;
}
