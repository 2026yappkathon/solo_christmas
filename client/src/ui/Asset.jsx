// 디자인 에셋 연결 틀. 개발자는 그림 파일을 직접 import 하지 않고 이름으로 부른다.
//   <Asset name="couple-catch/couple" fallback="💑" size={96} alt="커플" />
// client/src/assets/couple-catch/couple.png 가 있으면 그 그림을, 없으면 이모지 자리표시를 보여준다.
// 디자이너가 파일을 넣으면 코드 수정 없이 바로 바뀐다. 파일명 목록은 client/src/assets/README.md.
const files = import.meta.glob('../assets/**/*.{png,jpg,jpeg,webp,svg,gif}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const urls = Object.fromEntries(
  Object.entries(files).map(([file, url]) => [file.replace('../assets/', '').replace(/\.[^.]+$/, ''), url]),
);

// canvas·CSS 배경처럼 <img> 가 아닌 곳에서 쓴다. 없으면 null.
export function assetUrl(name) {
  return urls[name] ?? null;
}

export default function Asset({ name, fallback = '❔', size = 64, alt = '', className, style }) {
  const url = urls[name];
  if (url) {
    return <img src={url} alt={alt} width={size} height={size} className={className} style={{ objectFit: 'contain', ...style }} draggable={false} />;
  }
  return (
    <span
      role="img"
      aria-label={alt}
      title={`에셋 없음: assets/${name}.png`}
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, fontSize: size * 0.7, lineHeight: 1, ...style }}
    >
      {fallback}
    </span>
  );
}
