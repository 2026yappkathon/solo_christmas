// 닉네임 + 같은 닉네임끼리 구분하는 4자리 번호. 번호는 작고 흐리게 붙인다 (닉네임 중복 허용, decisions.md).
export default function Name({ nickname, tag }) {
  return (
    <>
      {nickname}
      {tag && <small className="name-tag">#{tag}</small>}
    </>
  );
}
