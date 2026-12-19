// 5명을 다 찾은 뒤의 결투 연출 — 시간표(순수 함수)와 연사 소리(Web Audio 합성, 음원 파일 없음).
// 순서: 장면이 베이지로 물들고 모래바람 속 "3 · 2 · 1"(CALL_MS) → 총소리와 함께 커플 자리에 왼쪽부터 한 발씩 총알 구멍 → 잠깐 멈춤(TAIL_MS) → 끝 화면.
import { soundOn } from '../../ui/cheer.js';

export const COUNTDOWN = ['3', '2', '1'];
export const COUNT_MS = 500; // 숫자 하나가 떠 있는 시간
const CALL_MS = COUNTDOWN.length * COUNT_MS;
const SHOT_SPAN_MS = 1100; // 모든 발이 이 시간 안에 끝난다
const MAX_SHOT_GAP_MS = 90; // 커플이 적어도 한 발 간격은 이보다 길지 않다
const TAIL_MS = 300;

// decoys = 커플 자리 [{ x, y }]. reduced 면 모든 구멍이 한 번에 뚫린다.
// 반환: callMs(카운트다운 길이) · delays(커플 인덱스별 발사 시각, 정적 끝 기준 ms) · totalMs(끝 화면까지)
export function duelPlan(decoys, reduced) {
  const count = decoys.length;
  const gap = reduced || count < 2 ? 0 : Math.min(MAX_SHOT_GAP_MS, SHOT_SPAN_MS / (count - 1));
  const order = decoys.map((_, i) => i).sort((a, b) => decoys[a].x - decoys[b].x);
  const delays = new Array(count);
  order.forEach((index, rank) => { delays[index] = Math.round(rank * gap); });
  const lastShot = count > 0 ? Math.max(...delays) : 0;
  return { callMs: CALL_MS, delays, totalMs: CALL_MS + lastShot + TAIL_MS };
}

// 마지막 정답 클릭 안에서 부른다(자동재생 정책). 실패하면 경고만 남기고 소리 없이 간다.
export function primeGunfire() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext || !soundOn()) return null;
  try {
    const context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch((e) => console.warn('[solo-find] 소리 재생 실패', e));
    return context;
  } catch (e) {
    console.warn('[solo-find] 소리 준비 실패', e);
    return null;
  }
}

const SHOT_SEC = 0.12;
const LAST_SHOT_SEC = 0.35; // 마지막 "탕" 은 길게 울린다
const SHOT_VOLUME = 0.25;
const LAST_SHOT_VOLUME = 0.4;
const SHOT_FILTER_HZ = 1800;
const LAST_SHOT_FILTER_HZ = 900;
const SILENT = 0.001;
const MS_PER_SECOND = 1000;

// 짧은 노이즈 버스트를 delays(ms) 시각마다 하나씩. 같은 시각 여러 발은 한 발로 친다.
export function playGunfire(context, delays) {
  if (!context) return;
  const times = [...new Set(delays)].sort((a, b) => a - b);
  if (times.length === 0) return;
  try {
    const length = Math.ceil(context.sampleRate * LAST_SHOT_SEC);
    const noise = context.createBuffer(1, length, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

    const start = context.currentTime;
    times.forEach((ms, index) => {
      const last = index === times.length - 1;
      const at = start + ms / MS_PER_SECOND;
      const seconds = last ? LAST_SHOT_SEC : SHOT_SEC;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = noise;
      filter.type = 'lowpass';
      filter.frequency.value = last ? LAST_SHOT_FILTER_HZ : SHOT_FILTER_HZ;
      gain.gain.setValueAtTime(last ? LAST_SHOT_VOLUME : SHOT_VOLUME, at);
      gain.gain.exponentialRampToValueAtTime(SILENT, at + seconds);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(at);
      source.stop(at + seconds);
    });
    // 판마다 새 AudioContext 를 만들므로 다 울리고 나면 닫는다.
    const doneMs = times[times.length - 1] + LAST_SHOT_SEC * MS_PER_SECOND + TAIL_MS;
    setTimeout(() => context.close().catch((e) => console.warn('[solo-find] 소리 닫기 실패', e)), doneMs);
  } catch (e) {
    console.warn('[solo-find] 연사 소리 실패', e);
  }
}
