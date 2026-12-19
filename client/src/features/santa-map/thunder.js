// T50 번개 효과음·진동. 소리 파일 없이 WebAudio 로 "찌직" 뒤에 "우르릉"을 만든다.
// 사용자가 지도를 누른 처리 안에서 부르므로 자동재생 정책에 걸리지 않는다. 효과음 켜기·끄기는 공용 설정(ui/cheer.js)을 따른다.
import { soundOn } from '../../ui/cheer.js';

const VOLUME = 0.08;
const CRACK = { type: 'sawtooth', from: 1800, to: 180, seconds: 0.12 }; // 찌직: 높은 음이 빠르게 떨어진다
const RUMBLE = { type: 'triangle', from: 90, to: 38, seconds: 0.5 }; // 우르릉: 낮은 음이 길게 깔린다
const VIBRATION = [40, 60, 180]; // 번쩍 · 쉼 · 우르릉

let context = null;

function tone({ type, from, to, seconds }, at) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + seconds);
  gain.gain.setValueAtTime(VOLUME, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(at);
  oscillator.stop(at + seconds);
}

export function playThunder() {
  // 지원하지 않거나 사용자 동작이 없었으면 브라우저가 무시한다.
  if (typeof navigator.vibrate === 'function') navigator.vibrate(VIBRATION);
  if (!soundOn()) return;
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});
  const now = context.currentTime;
  tone(CRACK, now);
  tone(RUMBLE, now + CRACK.seconds);
}

// 번개 줄기 모양. 지도 위쪽 끝(top)에서 (x, y) 까지 좌우로 번갈아 꺾이며 내려오는 점들 [x, y].
export const BOLT_SEGMENTS = 7;
export const BOLT_SWAY = 14; // 마디가 좌우로 벌어지는 폭 (지도 좌표)

export function boltPoints(x, y, top) {
  return Array.from({ length: BOLT_SEGMENTS + 1 }, (_, i) => {
    const sway = i === BOLT_SEGMENTS ? 0 : (i % 2 === 0 ? 1 : -1) * BOLT_SWAY;
    return [x + sway, top + ((y - top) * i) / BOLT_SEGMENTS];
  });
}
