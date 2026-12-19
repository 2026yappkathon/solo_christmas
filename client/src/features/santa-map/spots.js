// T50 산타가 번개를 배달할 커플 명소. region 은 그 명소가 있는 시군구 — game.js regionLabel() 이 만드는 이름과 똑같이 적는다
// (지도 데이터는 통계청 SGIS 2018 기준). test/santa-map.test.js 가 모든 region 이 지도에 있는지 본다.
export const SPOTS = [
  { name: 'N서울타워', region: '서울특별시 용산구' },
  { name: '롯데월드', region: '서울특별시 송파구' },
  { name: '여의도 한강공원', region: '서울특별시 영등포구' },
  { name: '경복궁', region: '서울특별시 종로구' },
  { name: '코엑스 별마당 도서관', region: '서울특별시 강남구' },
  { name: '홍대 걷고싶은거리', region: '서울특별시 마포구' },
  { name: '서울숲', region: '서울특별시 성동구' },
  { name: '명동성당', region: '서울특별시 중구' },
  { name: '에버랜드', region: '경기도 용인시 처인구' },
  { name: '아침고요수목원', region: '경기도 가평군' },
  { name: '헤이리 예술마을', region: '경기도 파주시' },
  { name: '수원 화성행궁', region: '경기도 수원시 팔달구' },
  { name: '두물머리', region: '경기도 양평군' },
  { name: '일산 호수공원', region: '경기도 고양시 일산동구' },
  { name: '송도 센트럴파크', region: '인천광역시 연수구' },
  { name: '월미도', region: '인천광역시 중구' },
  { name: '남이섬', region: '강원도 춘천시' },
  { name: '안목 커피거리', region: '강원도 강릉시' },
  { name: '대관령 양떼목장', region: '강원도 평창군' },
  { name: '속초 해수욕장', region: '강원도 속초시' },
  { name: '청남대', region: '충청북도 청주시 상당구' },
  { name: '도담삼봉', region: '충청북도 단양군' },
  { name: '꽃지 해수욕장', region: '충청남도 태안군' },
  { name: '공산성', region: '충청남도 공주시' },
  { name: '세종호수공원', region: '세종특별자치시' },
  { name: '엑스포 한빛탑', region: '대전광역시 유성구' },
  { name: '성심당 본점', region: '대전광역시 중구' },
  { name: '전주 한옥마을', region: '전라북도 전주시 완산구' },
  { name: '보성 녹차밭', region: '전라남도 보성군' },
  { name: '순천만 국가정원', region: '전라남도 순천시' },
  { name: '여수 밤바다', region: '전라남도 여수시' },
  { name: '메타세쿼이아 가로수길', region: '전라남도 담양군' },
  { name: '목포 해상케이블카', region: '전라남도 목포시' },
  { name: '양림동 펭귄마을', region: '광주광역시 남구' },
  { name: '해운대 해수욕장', region: '부산광역시 해운대구' },
  { name: '광안리 해수욕장', region: '부산광역시 수영구' },
  { name: '감천문화마을', region: '부산광역시 사하구' },
  { name: '태종대', region: '부산광역시 영도구' },
  { name: '이월드 83타워', region: '대구광역시 달서구' },
  { name: '수성못', region: '대구광역시 수성구' },
  { name: '김광석 다시그리기 길', region: '대구광역시 중구' },
  { name: '동궁과 월지', region: '경상북도 경주시' },
  { name: '하회마을', region: '경상북도 안동시' },
  { name: '호미곶', region: '경상북도 포항시 남구' },
  { name: '동피랑 벽화마을', region: '경상남도 통영시' },
  { name: '여좌천 벚꽃길', region: '경상남도 창원시 진해구' },
  { name: '독일마을', region: '경상남도 남해군' },
  { name: '바람의 언덕', region: '경상남도 거제시' },
  { name: '대왕암공원', region: '울산광역시 동구' },
  { name: '간절곶', region: '울산광역시 울주군' },
  { name: '성산일출봉', region: '제주특별자치도 서귀포시' },
  { name: '협재 해수욕장', region: '제주특별자치도 제주시' },
];

// 맞혔을 때 "커플 N쌍이 놀라서 뿔뿔이 흩어졌어요" 의 N. 점수와는 상관없는 연출이다.
export const MIN_COUPLES = 1;
export const MAX_COUPLES = 30;

// 명소 하나와 그 명소가 있는 시군구(regions 의 한 칸)를 고른다.
export function pickSpot(regions, rand = Math.random) {
  const spot = SPOTS[Math.floor(rand() * SPOTS.length)];
  return { spot, region: regions.find((r) => r.label === spot.region) };
}

export function pickCouples(rand = Math.random) {
  return MIN_COUPLES + Math.floor(rand() * (MAX_COUPLES - MIN_COUPLES + 1));
}

// 흩어진 커플 수에 따라 달라지는 한마디.
const REMARKS = [
  { upTo: 5, text: '마른하늘에 날벼락이었어요.' },
  { upTo: 15, text: '광장이 술렁였어요.' },
  { upTo: 25, text: '거리가 텅 비었어요.' },
  { upTo: MAX_COUPLES, text: '대박! 오늘 밤 최고 기록이에요.' },
];

export function coupleRemark(couples) {
  return REMARKS.find((remark) => couples <= remark.upTo).text;
}
