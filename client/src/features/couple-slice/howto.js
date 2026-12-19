export const HOWTO = {
  gameId: 'couple-slice',
  title: '커플템 부수기',
  // 시작 전 화면 — 한 줄 안내와 HUD 처음 시간 (ui/HowToPlay.jsx)
  tagline: '커플템만 자르고, 트리·산타는 피하세요.',
  ready: { seconds: 60, timeKind: 'left' },
  steps: [
    '아래에서 튀어 오르는 커플템 💍 💌 💝 💐 💑 을 화면을 문질러 자르세요. 마우스는 누르지 않고 지나가기만 해도 잘려요.',
    '가끔 섞여 나오는 트리 🎄 와 산타 🎅 는 자르면 감점이고, 남은 시간도 1초 줄어요.',
    '제한 시간은 1분이에요. 뒤로 갈수록 더 빨리 나와요.',
  ],
  scoring: '커플템 하나에 +1, 트리·산타는 −1 (0점 밑으로는 안 내려가요)',
};
