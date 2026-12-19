// 시군구 경계 TopoJSON → SVG path. React 없이 도는 순수 함수라 node --test 로도 검사한다.
// 울릉군(독도 포함)은 본토에서 멀어 같이 맞추면 본토가 절반 크기로 줄어든다. 그래서 오른쪽 아래 상자 안에 옮겨 그린다.
// 섬이 몇 px 밖에 안 돼 누르기 어려우므로 화면은 상자 전체를 울릉군 누름 영역으로 쓴다 (inset.code).
// 거리 계산은 옮긴 그림이 아니라 실제 경계(feature)로 하므로 위치를 옮겨도 km 는 그대로다.
import { feature, mesh } from 'topojson-client';
import { geoCentroid, geoMercator, geoPath } from 'd3-geo';
import { PROVINCE_ORDER, PROVINCE_SHORT, haversineKm, provinceCode, regionLabel } from './game.js';

export const OBJECT_NAME = 'skorea_municipalities_2018_geo';
const ULLEUNG_CODE = '37430';
const MAP_WIDTH = 400;
const MAP_PADDING = 8;
const INSET_WIDTH = 96;
const INSET_HEIGHT = 48;
// 소수 첫째 자리까지만 — 8배 확대해도 어긋나 보이지 않고, path 글자 수는 절반 아래로 준다.
const PATH_DIGITS = 1;

export function buildMap(topo) {
  const object = topo.objects[OBJECT_NAME];
  const features = feature(topo, object).features;
  const mainland = { type: 'FeatureCollection', features: features.filter((f) => f.properties.code !== ULLEUNG_CODE) };

  const projection = geoMercator().fitWidth(MAP_WIDTH - 2 * MAP_PADDING, mainland);
  const [tx, ty] = projection.translate();
  projection.translate([tx + MAP_PADDING, ty + MAP_PADDING]);
  const path = geoPath(projection).digits(PATH_DIGITS);
  const height = Math.ceil(path.bounds(mainland)[1][1] + MAP_PADDING);

  const inset = { code: ULLEUNG_CODE, x: MAP_WIDTH - MAP_PADDING - INSET_WIDTH, y: height - MAP_PADDING - INSET_HEIGHT, width: INSET_WIDTH, height: INSET_HEIGHT };
  const ulleung = features.find((f) => f.properties.code === ULLEUNG_CODE);
  const [[x0, y0], [x1, y1]] = path.bounds(ulleung);
  const dx = inset.x + (INSET_WIDTH - (x1 - x0)) / 2 - x0;
  const dy = inset.y + (INSET_HEIGHT - (y1 - y0)) / 2 - y0;
  const insetPath = geoPath(geoMercator().scale(projection.scale()).translate([tx + MAP_PADDING + dx, ty + MAP_PADDING + dy])).digits(PATH_DIGITS);

  const regions = features.map((f) => ({
    code: f.properties.code,
    label: regionLabel(f.properties),
    feature: f,
    d: (f.properties.code === ULLEUNG_CODE ? insetPath : path)(f),
  }));
  const provinceBorders = path(mesh(topo, object, (a, b) => provinceCode(a.properties.code) !== provinceCode(b.properties.code)));

  // 시도 바로 가기(T43)가 확대할 범위. 울릉군은 상자로 옮겨 그렸으므로 경북 범위에서 뺀다.
  const provinces = PROVINCE_ORDER.map((code) => ({
    code,
    name: PROVINCE_SHORT[code],
    bounds: path.bounds({ type: 'FeatureCollection', features: mainland.features.filter((f) => provinceCode(f.properties.code) === code) }),
  }));

  return { width: MAP_WIDTH, height, regions, provinceBorders, inset, provinces };
}

function centerOf(region) {
  const [lng, lat] = geoCentroid(region.feature);
  return { lat, lng };
}

// 두 지역 중심 사이 거리. 누를 때마다 계산한다 (250개라 미리 저장할 만큼 비싸지 않다).
export function distanceKm(a, b) {
  return haversineKm(centerOf(a), centerOf(b));
}
