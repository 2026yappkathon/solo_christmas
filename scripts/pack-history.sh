#!/bin/sh
# 조원별 AI 대화 기록 폴더를 제출용 zip 하나로 묶는다.
#   sh scripts/pack-history.sh <모은-폴더>
#   <모은-폴더>/<조원이름>/*.md|*.txt ... 구조여야 한다 → 9조_History.zip
# 대화 기록은 레포에 커밋하지 않는다. 레포 밖 폴더에 모아서 돌린다.
set -eu

SRC="${1:?사용법: sh scripts/pack-history.sh <조원별 폴더가 든 폴더>}"
OUT="${2:-9조_History.zip}"
MAX_BYTES=$((10 * 1024 * 1024))

[ -d "$SRC" ] || { echo "폴더가 없다: $SRC"; exit 1; }

empty=0
for member in "$SRC"/*/; do
  [ -d "$member" ] || continue
  count=$(find "$member" -type f ! -name '.DS_Store' | wc -l | tr -d ' ')
  echo "$(basename "$member"): 파일 ${count}개"
  [ "$count" -gt 0 ] || empty=1
done
[ "$empty" -eq 0 ] || { echo "빈 조원 폴더가 있다. 전원 기록을 받은 뒤 다시 돌린다."; exit 1; }

# 키가 섞였는지 본다. 걸리면 해당 줄을 가리고 다시 돌린다.
if grep -rIlE 'sk-ant-[A-Za-z0-9_-]{20,}|sk-(proj-)?[A-Za-z0-9]{32,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36,}|AIza[0-9A-Za-z_-]{35}|api\.render\.com/deploy/srv-[A-Za-z0-9]+\?key=' "$SRC"; then
  echo "위 파일에 API 키로 보이는 값이 있다. 가린 뒤 다시 돌린다."
  exit 1
fi

rm -f "$OUT"
(cd "$SRC" && zip -qr - . -x '*.DS_Store') > "$OUT"
size=$(wc -c < "$OUT" | tr -d ' ')
echo "$OUT — $((size / 1024))KB"
[ "$size" -le "$MAX_BYTES" ] || { echo "10MB 를 넘는다. 큰 첨부(이미지 등)를 빼고 다시 묶는다."; exit 1; }
