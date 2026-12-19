// T23 꾸미기 화면 🎲 버튼이 넣어 주는 트리 이름. 서버 한도(GameStore TREE_NAME_MAX_LENGTH)와 같은 길이 안에서 쓴다.
export const TREE_NAME_MAX_LENGTH = 16;

export const TREE_NAMES = [
  '혼자서도 반짝이는 트리',
  '1인분 크리스마스 트리',
  '솔로 전용 트리',
  '산타만 기다리는 트리',
  '혼자 켜도 밝은 트리',
  '올해도 나랑 트리',
  '눈치 안 보는 트리',
  '루돌프보다 빛나는 트리',
  '선물은 셀프 트리',
  '캐롤 혼자 부르는 트리',
  '고요한 밤 혼자 트리',
  '눈사람이 친구인 트리',
  '오늘은 내가 산타 트리',
];

// 지금 이름과 다른 것을 고른다. rand 는 테스트에서 바꿔 끼운다.
export function randomTreeName(current, rand = Math.random) {
  const choices = TREE_NAMES.filter((name) => name !== current);
  return choices[Math.floor(rand() * choices.length)];
}
