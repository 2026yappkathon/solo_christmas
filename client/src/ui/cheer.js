// 판 끝 연출용 효과음·진동 (T38). 소리 파일 없이 WebAudio 로 8비트 느낌 음을 만든다.
// 브라우저 자동재생 정책: 소리는 사용자가 누른 뒤에만 난다. 게임의 "결과 보기" 클릭 안에서 primeSound() 로
// AudioContext 를 깨워 두고, 결과 화면이 playCheer() 를 부른다. 깨워 두지 못했으면 소리 없이 지나간다.

const SOUND_KEY = 'sound';
const VOLUME = 0.05;
const NOTE_SEC = 0.09;
// 맞히면 도·미·솔 올라가고, 아쉬우면 솔·미 내려간다 (Hz)
const SUCCESS_NOTES = [523.25, 659.25, 783.99];
const CONSOLE_NOTES = [392.0, 329.63];
const SUCCESS_VIBRATION = [30, 40, 30];
const CONSOLE_VIBRATION = [60];

let context = null;

export function soundOn() {
  return localStorage.getItem(SOUND_KEY) !== 'off';
}

export function setSoundOn(on) {
  localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
}

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

// 사용자 클릭 처리 안에서(첫 await 전에) 부른다.
export function primeSound() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume().catch(() => {});
}

function play(notes) {
  if (!context || context.state !== 'running' || !soundOn()) return;
  const start = context.currentTime;
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = start + index * NOTE_SEC;
    oscillator.type = 'square';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(VOLUME, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + NOTE_SEC);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + NOTE_SEC);
  });
}

function vibrate(pattern) {
  // 지원하지 않거나 사용자 동작이 없었으면 브라우저가 무시한다.
  if (typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
}

export function playCheer(success) {
  play(success ? SUCCESS_NOTES : CONSOLE_NOTES);
  vibrate(success ? SUCCESS_VIBRATION : CONSOLE_VIBRATION);
}
