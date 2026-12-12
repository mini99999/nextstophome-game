import * as THREE from 'three';
import { CHARACTER_KEYS, getActiveModelLibrary } from './models.js?v=20261212r22';

// 13纵 × 13横海滨大都会路网（772m × 772m 主城区，144 个街坊）+ 180m 可驾驶跨海大桥 + 海湾星月岛（总东西跨度 1,048m）
export const GRID_STEP = 60;
export const ROAD_WIDTH = 14;
export const MAINLAND_HALF = 374;
export const MAP_HALF = 386;
export const ROAD_COORDS = [-360, -300, -240, -180, -120, -60, 0, 60, 120, 180, 240, 300, 360];
export const INTERSECTION_COORDS = [-300, -180, -60, 0, 60, 180, 300];
export const BLOCK_CENTERS = [-330, -270, -210, -150, -90, -30, 30, 90, 150, 210, 270, 330];

export const BRIDGE_CONFIG = {
  startX: 360,
  endX: 540,
  z: 0,
  halfWidth: 7.0,
};

export const ISLAND_BOUNDS = {
  minX: 526,
  maxX: 674,
  minZ: -134,
  maxZ: 134,
};

export const ISLAND_X_COORDS = [540, 600, 660];
export const ISLAND_Z_COORDS = [-120, -60, 0, 60, 120];

// 外环自然风景带（西环红枫花海 · 北环云杉星空 · 南环翡翠大湖露营带）
export const OUTER_RING_COORD = 540;
export const SCENIC_X_COORDS = [-540, ...ROAD_COORDS];
export const SCENIC_Z_COORDS = [-540, ...ROAD_COORDS, 540];
export const OUTER_LAKE_BOUNDS = { minX: -145, maxX: 195, minZ: 400, maxZ: 515 };

// 判断坐标是否位于可驾驶陆地/海滨沙滩/亲海栈桥/跨海大桥/星月岛/外环自然风景带内
export function isPointInPlayableArea(x, z, margin = 4) {
  const m = Math.max(0, margin);
  // 1. 主城区陆地 [-374..374]
  if (Math.abs(x) <= MAINLAND_HALF - m && Math.abs(z) <= MAINLAND_HALF - m) {
    return true;
  }
  // 1.5 东岸 748m 黄金海滩全域开放（可驾车巡游或下车踩沙漫步，x: 358..407, z: -374..374）
  if (x >= MAINLAND_HALF - 16 && x <= 407 - m * 0.6 && Math.abs(z) <= MAINLAND_HALF - m) {
    return true;
  }
  // 2. 晴空跨海大桥主桥面走廊 (x: 356..544, z: -6.1..6.1)
  if (x >= BRIDGE_CONFIG.startX - 6 && x <= BRIDGE_CONFIG.endX + 6 && Math.abs(z) <= BRIDGE_CONFIG.halfWidth - 0.9) {
    return true;
  }
  // 2.5 黄金海岸落日爱心打卡栈桥通道 (x: 358..412, z: -192..-168)
  if (x >= MAINLAND_HALF - 16 && x <= 412 - m * 0.4 && Math.abs(z + 180) <= 12 - m * 0.35) {
    return true;
  }
  // 2.6 东岸亲海游艇观景栈道 (x: 370..428, z: 116.4..123.6)
  if (x >= 370 && x <= 428 - m * 0.4 && Math.abs(z - 120) <= 3.6 - m * 0.25) {
    return true;
  }
  // 3. 海湾星月岛陆地及环岛金色沙滩岸线 [513..687, -147..147]
  if (
    x >= 513 + m * 0.5 &&
    x <= 687 - m * 0.5 &&
    z >= -147 + m * 0.5 &&
    z <= 147 - m * 0.5
  ) {
    return true;
  }
  // 4. 外环自然风景带全域开放（x: -600..374, z: -580..580），仅避开深水水域（保留栈桥与石桥通行）
  if (x >= -600 + m && x <= MAINLAND_HALF - m && Math.abs(z) <= 580 - m) {
    // 4.1 南环镜面翡翠大湖深水区（允许沿湖心木栈桥 x: 24..36 行驶/步行）
    const inSouthLake =
      x > OUTER_LAKE_BOUNDS.minX + 2 &&
      x < OUTER_LAKE_BOUNDS.maxX - 2 &&
      z > OUTER_LAKE_BOUNDS.minZ + 2 &&
      z < OUTER_LAKE_BOUNDS.maxZ - 2;
    const onLakePier = x >= 24 && x <= 36 && z >= 452 && z <= 536;
    if (inSouthLake && !onLakePier) return false;

    // 4.2 北环云杉溪谷水面（允许沿石桥 x: -188..-172 通行）
    const inNorthCreek = x > -370 && x < 10 && z > -470 && z < -454;
    const onCreekBridge = Math.abs(x + 180) <= 8.5;
    if (inNorthCreek && !onCreekBridge) return false;

    return true;
  }
  return false;
}

export const LANDMARKS = [
  // 核心商业与金融区
  { id: 'cafe', name: '阳光街角咖啡馆', zone: '阳光大道', x: -60, z: -28 },
  { id: 'cbd', name: '海风国际金融中心', zone: '金融核心区', x: 60, z: -32 },
  { id: 'park', name: '中央喷泉生态公园', zone: '中央公园', x: 0, z: 28 },
  { id: 'mall', name: '晴空万象商业天街', zone: '中央商圈', x: -60, z: 32 },
  // 北部枢纽与空港科创外环
  { id: 'station', name: '城际高铁总站南广场', zone: '北部枢纽', x: 32, z: -240 },
  { id: 'airport_exp', name: '空港快线城市航站楼', zone: '空港新区', x: -148, z: -360 },
  { id: 'tech', name: '未来人工智能科创园', zone: '北湾科创区', x: -60, z: -152 },
  { id: 'cyber_plaza', name: '星火数媒总部大厦', zone: '北湾科创区', x: 150, z: -180 },
  { id: 'north_botanic', name: '北湾云杉植物园', zone: '北湾生态区', x: -120, z: -300 },
  { id: 'cloud_datacenter', name: '晴空超算云谷', zone: '北部科创环', x: 240, z: -300 },
  // 东湾海岸与黄金海滨大道
  { id: 'apt', name: '星悦湾海景公寓', zone: '东湾社区', x: 240, z: -88 },
  { id: 'beach', name: '椰风黄金海岸栈道', zone: '海滨大道', x: 360, z: -152 },
  { id: 'ferris', name: '海湾摩天轮游乐园', zone: '海滨度假区', x: 360, z: -90 },
  { id: 'bridge_west', name: '晴空跨海大桥西桥头', zone: '海滨大道', x: 360, z: 28 },
  { id: 'yacht', name: '蔚蓝国际游艇码头', zone: '南湾海岸', x: 360, z: 120 },
  { id: 'resort', name: '白帆海景度假酒店', zone: '南湾海岸', x: 360, z: 240 },
  // 西城老街、早点夜市与文创外环
  { id: 'old_street', name: '骑楼烟火美食夜市', zone: '西城老街', x: -180, z: -28 },
  { id: 'village', name: '榕树头城中村牌坊', zone: '西城老街', x: -300, z: 32 },
  { id: 'breakfast_alley', name: '晨光老字号早点街', zone: '西城老街', x: -360, z: -90 },
  { id: 'factory_art', name: '红砖1980文创工坊', zone: '西城文创区', x: -240, z: -148 },
  { id: 'west_logistics', name: '西环鲜蔬农贸中心', zone: '西城生活圈', x: -360, z: 180 },
  // 南山大学城、文体区与半山别墅环
  { id: 'hospital', name: '第一中心人民医院', zone: '康健大道', x: 60, z: 148 },
  { id: 'university', name: '晴空海洋大学正门', zone: '南山大学城', x: -92, z: 180 },
  { id: 'stadium', name: '奥林匹克体育中心', zone: '南山文体区', x: -180, z: 152 },
  { id: 'south_lake', name: '南山翡翠湖湿地公园', zone: '南山生态区', x: 60, z: 300 },
  { id: 'villa_gate', name: '云顶半山庄园会所', zone: '南山别墅区', x: 240, z: 360 },
  // 跨海星月岛新片区
  { id: 'island_gate', name: '星月岛跨海桥头驿站', zone: '海湾星月岛', x: 540, z: 24 },
  { id: 'island_plaza', name: '星月海湾度假广场', zone: '海湾星月岛', x: 600, z: -28 },
  { id: 'island_lighthouse', name: '星月岛悬崖灯塔观景台', zone: '海湾星月岛', x: 660, z: -120 },
  { id: 'island_cliff', name: '星月悬崖无边海景湾', zone: '海湾星月岛', x: 660, z: 92 },
  // 环城外环自然风景带（西环红枫花海 · 北环云杉星空 · 南环翡翠大湖）
  { id: 'maple_valley', name: '西岭红枫林谷驿站', zone: '西环自然带', x: -540, z: -180 },
  { id: 'lavender_windmill', name: '薰衣草风车花海', zone: '西环自然带', x: -540, z: 180 },
  { id: 'spruce_creek', name: '云杉溪谷石桥', zone: '北环森林带', x: -180, z: -540 },
  { id: 'star_overlook', name: '北岭星空观景台', zone: '北环森林带', x: 120, z: -540 },
  { id: 'mirror_lake', name: '南山镜面大湖栈桥', zone: '南环湖畔带', x: 30, z: 540 },
  { id: 'lakeside_camp', name: '翡翠湖畔露营营地', zone: '南环湖畔带', x: 240, z: 540 },
];

export const CHARGING_STATIONS = [
  { id: 'charge_center', name: '中心大道超充站', x: -30, z: -50.2, rotY: Math.PI },
  { id: 'charge_north', name: '北湾科创快充站', x: 30, z: -170.2, rotY: Math.PI },
  { id: 'charge_north_ring', name: '空港快线超充港', x: -150, z: -350.2, rotY: Math.PI },
  { id: 'charge_south', name: '南山大学城超充站', x: 30, z: 110.2, rotY: 0 },
  { id: 'charge_south_ring', name: '南山别墅绿电超充', x: 210, z: 290.2, rotY: 0 },
  { id: 'charge_west', name: '西城老街便民电桩', x: -150, z: 50.2, rotY: 0 },
  { id: 'charge_west_ring', name: '西城农贸极速电桩', x: -330, z: -50.2, rotY: Math.PI },
  { id: 'charge_east', name: '海滨大桥桥头超充', x: 330, z: -50.2, rotY: Math.PI },
  { id: 'charge_island', name: '星月岛海风超充站', x: 570, z: -9.8, rotY: 0 },
  { id: 'charge_west_scenic', name: '西岭花海绿电驿站', x: -530.2, z: -90, rotY: -Math.PI / 2 },
  { id: 'charge_north_scenic', name: '北岭云杉森林超充', x: -90, z: -530.2, rotY: Math.PI },
  { id: 'charge_south_scenic', name: '南山翡翠湖畔超充', x: 270, z: 530.2, rotY: 0 },
];

// 6 套阶梯式房产在开放世界中的真实落点（供 3D 门牌落点、小地图显示与后续“进屋系统”联动）
export const HOUSE_LOCATIONS = [
  {
    id: 'shared_room',
    name: '城中村握手楼单间',
    tier: '起步落脚',
    zone: '西城老街',
    x: -300,
    z: 30,
    curbX: -295.65,
    curbZ: 30,
    color: '#94a3b8',
  },
  {
    id: 'cozy_studio',
    name: '阳光原木青年 Loft',
    tier: '品质整租',
    zone: '西城文创区',
    x: -240,
    z: -150,
    curbX: -235.65,
    curbZ: -150,
    color: '#38bdf8',
  },
  {
    id: 'metro_apt',
    name: '地铁口南北通透两居',
    tier: '首套上车',
    zone: '中央商圈',
    x: -60,
    z: 90,
    curbX: -55.65,
    curbZ: 90,
    color: '#34d399',
  },
  {
    id: 'garden_villa',
    name: '滨海花语叠拼洋房',
    tier: '改善洋房',
    zone: '南山别墅区',
    x: 240,
    z: 270,
    curbX: 244.35,
    curbZ: 270,
    color: '#a78bfa',
  },
  {
    id: 'river_penthouse',
    name: '270° 云端天际江景大平层',
    tier: '三十日终极目标',
    zone: '海滨大道',
    x: 360,
    z: -30,
    curbX: 355.65,
    curbZ: -30,
    color: '#f59e0b',
  },
  {
    id: 'cliff_mansion',
    name: '半山悬崖无边泳池庄园',
    tier: '传世神豪庄园',
    zone: '海湾星月岛',
    x: 660,
    z: 90,
    curbX: 655.65,
    curbZ: 90,
    color: '#fb7185',
  },
];

// 全城 12 大特色风景打卡点（含自然生态景观与亲海沙滩，均可驾车或步行抵达，支持全城地图自由导航）
export const SCENIC_SPOTS = [
  {
    id: 'scenic_sakura',
    name: '樱花湖心公园 · 九曲红桥',
    zone: '北湾生态区',
    x: -120,
    z: -270,
    spawnX: -120,
    spawnZ: -270,
    spawnYaw: -Math.PI / 2,
    color: '#f472b6',
    desc: '漫步粉白樱花大道，打卡湖心九曲红桥与日式石灯笼。',
  },
  {
    id: 'scenic_nightmarket',
    name: '骑楼烟火美食夜市街',
    zone: '西城老街',
    x: -270,
    z: 0,
    spawnX: -270,
    spawnZ: -2,
    spawnYaw: 0,
    color: '#fb923c',
    desc: '可驾车或步行直接穿过红金牌坊与霓虹红灯笼中轴美食街。',
  },
  {
    id: 'scenic_skytower',
    name: '晴空地标观光塔 · 云端之环',
    zone: '金融核心区',
    x: 60,
    z: -30,
    spawnX: 60,
    spawnZ: -30,
    spawnYaw: -Math.PI / 2,
    color: '#38bdf8',
    desc: '98米晴空市天际线核心，镜面水景广场配旋转云端观景环。',
  },
  {
    id: 'scenic_lake',
    name: '南山翡翠湖湿地公园',
    zone: '南山生态区',
    x: 60,
    z: 270,
    spawnX: 60,
    spawnZ: 270,
    spawnYaw: -Math.PI / 2,
    color: '#34d399',
    desc: '亲水木栈道与纯白现代帆翼凉亭，环湖漫步放松好去处。',
  },
  {
    id: 'scenic_beach_heart',
    name: '黄金海岸落日爱心打卡栈桥',
    zone: '海滨大道',
    x: 360,
    z: -180,
    spawnX: 376,
    spawnZ: -180,
    spawnYaw: -Math.PI / 2,
    color: '#fb7185',
    desc: '东岸护栏已开口，可直接开车或下车走上木栈桥与发光爱心框合影。',
  },
  {
    id: 'scenic_ferris',
    name: '海湾浪漫摩天轮',
    zone: '海滨度假区',
    x: 360,
    z: -90,
    spawnX: 360,
    spawnZ: -90,
    spawnYaw: -Math.PI / 2,
    color: '#c084fc',
    desc: '海岸线地标摩天轮与沙滩阳伞派对，傍晚暮色最出片。',
  },
  {
    id: 'scenic_santorini',
    name: '星月岛 · 圣托里尼蓝白教堂',
    zone: '海湾星月岛',
    x: 540,
    z: -30,
    spawnX: 540,
    spawnZ: -30,
    spawnYaw: -Math.PI / 2,
    color: '#60a5fa',
    desc: '跨海大桥直达离岸度假岛，钴蓝圆顶教堂配浪漫海景阶梯。',
  },
  {
    id: 'scenic_lighthouse',
    name: '星月岛 · 悬崖旋转灯塔',
    zone: '海湾星月岛',
    x: 660,
    z: -90,
    spawnX: 660,
    spawnZ: -90,
    spawnYaw: Math.PI / 2,
    color: '#facc15',
    desc: '星月岛东北角红白条纹灯塔，夜晚旋转暖光光束照亮海湾。',
  },
  {
    id: 'scenic_sunflower',
    name: '向日葵风车花海 · 薰衣草田',
    zone: '北湾生态区',
    x: -300,
    z: -270,
    spawnX: -300,
    spawnZ: -270,
    spawnYaw: -Math.PI / 2,
    color: '#facc15',
    desc: '漫山遍野的金色向日葵与紫色薰衣草花田，搭配缓缓转动的荷兰风车。',
  },
  {
    id: 'scenic_waterfall',
    name: '翠竹飞瀑溪谷 · 观瀑栈台',
    zone: '北部生态环',
    x: 240,
    z: -270,
    spawnX: 240,
    spawnZ: -270,
    spawnYaw: -Math.PI / 2,
    color: '#2dd4bf',
    desc: '苍翠竹林环抱青苔岩壁，银白瀑布倾泻入碧蓝潭水，可步行上栈台观瀑。',
  },
  {
    id: 'scenic_maple',
    name: '金秋红枫山谷 · 枫叶溪桥',
    zone: '西城生态谷',
    x: -240,
    z: 270,
    spawnX: -240,
    spawnZ: 270,
    spawnYaw: Math.PI / 2,
    color: '#f97316',
    desc: '红枫与金黄银杏掩映潺潺溪流，漫步原木拱桥与满地落叶花径。',
  },
  {
    id: 'scenic_golden_beach',
    name: '椰风黄金沙滩 · 亲海游艇栈道',
    zone: '海滨大道',
    x: 360,
    z: 120,
    spawnX: 386,
    spawnZ: 120,
    spawnYaw: -Math.PI / 2,
    color: '#fde047',
    desc: '全线开放 748m 东岸金色海滩与伸入海面的游艇栈道，可驾车沿浪线巡游或下车踩沙听海。',
  },
  {
    id: 'scenic_outer_lake',
    name: '南山镜面大湖 · 湖畔露营地',
    zone: '南环湖畔带',
    x: 240,
    z: 540,
    spawnX: 240,
    spawnZ: 540,
    spawnYaw: 0,
    color: '#38bdf8',
    desc: '340m 宽阔镜面翡翠大湖与湖心木栈桥，东岸草坪可露营小憩、看水上日落。',
  },
  {
    id: 'scenic_outer_maple',
    name: '西岭红枫林谷 · 薰衣草风车',
    zone: '西环自然带',
    x: -540,
    z: 180,
    spawnX: -540,
    spawnZ: 180,
    spawnYaw: -Math.PI / 2,
    color: '#c084fc',
    desc: '红枫银杏林荫大道衔接漫野薰衣草与油菜花田，两座大风车在微风中缓缓转动。',
  },
  {
    id: 'scenic_outer_stars',
    name: '北岭云杉森林 · 星空观景台',
    zone: '北环森林带',
    x: 120,
    z: -540,
    spawnX: 120,
    spawnZ: -540,
    spawnYaw: Math.PI,
    color: '#818cf8',
    desc: '苍翠云杉林环抱山涧溪谷与星空木质观景平台，夜间开启极光与飘雪氛围绝佳。',
  },
];

function nearestFromList(val, list) {
  let best = list[0];
  let bestDist = Infinity;
  for (const c of list) {
    const d = Math.abs(val - c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

function nearestCoord(val) {
  return nearestFromList(val, ROAD_COORDS);
}

// 计算紧贴右侧人行道乘客的「靠边停车湾」坐标（兼容主城路网与星月岛路网）
export function computeCurbStopPos(x, z) {
  if (x >= ISLAND_BOUNDS.minX - 6) {
    if (ISLAND_X_COORDS.includes(x)) {
      return { x: x >= 660 ? x - 4.35 : x + 4.35, z };
    }
    const offsetZ = z >= 0 ? -4.35 : 4.35;
    return { x, z: z + offsetZ };
  }
  if (SCENIC_X_COORDS.includes(x)) {
    return { x: x >= 360 ? x - 4.35 : x + 4.35, z };
  }
  const offsetZ = z >= 0 ? -4.35 : 4.35;
  return { x, z: z + offsetZ };
}

function _routeOnGrid(px, pz, tx, tz, xList, zList) {
  const sx = nearestFromList(px, xList);
  const sz = nearestFromList(pz, zList);
  const onVert = Math.abs(px - sx) <= Math.abs(pz - sz);
  const targetOnVert = xList.includes(tx);
  const targetOnHoriz = zList.includes(tz);

  const raw = [{ x: px, z: pz }];

  if (targetOnVert) {
    if (onVert && sx === tx) {
      raw.push({ x: tx, z: tz });
    } else if (!onVert) {
      raw.push({ x: px, z: sz }, { x: tx, z: sz }, { x: tx, z: tz });
    } else {
      let bestMidZ = zList[0];
      let bestCost = Infinity;
      for (const rz of zList) {
        const cost = Math.abs(pz - rz) + Math.abs(tz - rz);
        if (cost < bestCost) {
          bestCost = cost;
          bestMidZ = rz;
        }
      }
      raw.push({ x: sx, z: bestMidZ }, { x: tx, z: bestMidZ }, { x: tx, z: tz });
    }
  } else if (targetOnHoriz) {
    if (!onVert && sz === tz) {
      raw.push({ x: tx, z: tz });
    } else if (onVert) {
      raw.push({ x: sx, z: pz }, { x: sx, z: tz }, { x: tx, z: tz });
    } else {
      let bestMidX = xList[0];
      let bestCost = Infinity;
      for (const rx of xList) {
        const cost = Math.abs(px - rx) + Math.abs(tx - rx);
        if (cost < bestCost) {
          bestCost = cost;
          bestMidX = rx;
        }
      }
      raw.push({ x: bestMidX, z: sz }, { x: bestMidX, z: tz }, { x: tx, z: tz });
    }
  } else {
    const endX = nearestFromList(tx, xList);
    raw.push({ x: endX, z: sz }, { x: endX, z: tz }, { x: tx, z: tz });
  }
  return raw;
}

// 严格沿城市真实棋盘路网规划最优行驶折线（自动支持主城 ↔ 晴空跨海大桥 ↔ 海湾星月岛无缝跨海导航）
export function computeRoadRoute(px, pz, tx, tz) {
  const startOnIsland = px >= BRIDGE_CONFIG.endX - 18;
  const startOnBridge = px > BRIDGE_CONFIG.startX + 10 && px < BRIDGE_CONFIG.endX - 18;
  const targetOnIsland = tx >= BRIDGE_CONFIG.endX - 18;

  let raw = [];
  if (startOnBridge) {
    if (targetOnIsland) {
      raw = [
        { x: px, z: 0 },
        ..._routeOnGrid(BRIDGE_CONFIG.endX, 0, tx, tz, ISLAND_X_COORDS, ISLAND_Z_COORDS),
      ];
    } else {
      raw = [
        { x: px, z: 0 },
        ..._routeOnGrid(BRIDGE_CONFIG.startX, 0, tx, tz, ROAD_COORDS, ROAD_COORDS),
      ];
    }
  } else if (!startOnIsland && !targetOnIsland) {
    const useOuter = Math.abs(px) > MAINLAND_HALF || Math.abs(pz) > MAINLAND_HALF || Math.abs(tx) > MAINLAND_HALF || Math.abs(tz) > MAINLAND_HALF;
    raw = _routeOnGrid(px, pz, tx, tz, useOuter ? SCENIC_X_COORDS : ROAD_COORDS, useOuter ? SCENIC_Z_COORDS : ROAD_COORDS);
  } else if (startOnIsland && targetOnIsland) {
    raw = _routeOnGrid(px, pz, tx, tz, ISLAND_X_COORDS, ISLAND_Z_COORDS);
  } else if (!startOnIsland && targetOnIsland) {
    const useOuter = Math.abs(px) > MAINLAND_HALF || Math.abs(pz) > MAINLAND_HALF;
    const leg1 = _routeOnGrid(px, pz, BRIDGE_CONFIG.startX, 0, useOuter ? SCENIC_X_COORDS : ROAD_COORDS, useOuter ? SCENIC_Z_COORDS : ROAD_COORDS);
    const leg2 = _routeOnGrid(BRIDGE_CONFIG.endX, 0, tx, tz, ISLAND_X_COORDS, ISLAND_Z_COORDS);
    raw = [...leg1, ...leg2];
  } else {
    const useOuter = Math.abs(tx) > MAINLAND_HALF || Math.abs(tz) > MAINLAND_HALF;
    const leg1 = _routeOnGrid(px, pz, BRIDGE_CONFIG.endX, 0, ISLAND_X_COORDS, ISLAND_Z_COORDS);
    const leg2 = _routeOnGrid(BRIDGE_CONFIG.startX, 0, tx, tz, useOuter ? SCENIC_X_COORDS : ROAD_COORDS, useOuter ? SCENIC_Z_COORDS : ROAD_COORDS);
    raw = [...leg1, ...leg2];
  }

  const cleaned = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const prev = cleaned[cleaned.length - 1];
    if (Math.hypot(raw[i].x - prev.x, raw[i].z - prev.z) > 1.2) {
      cleaned.push(raw[i]);
    }
  }
  return cleaned;
}

export const JAIL_CENTER = { x: 900, z: 900 };
export const JAIL_BOUNDS = { minX: 896.75, maxX: 903.25, minZ: 897.45, maxZ: 902.55 };
export const HOME_CENTER = { x: -900, z: 900 };

export class CityWorld {
  constructor(scene, texLib, isMobile = false, modelLib = null) {
    this.scene = scene;
    this.texLib = texLib;
    this.modelLib = modelLib || getActiveModelLibrary();
    this.isMobile = isMobile;
    this.colliders = [];
    this.traffic = [];
    this.pedestrians = [];
    this.bobbingBoats = [];
    this.cruiseShip = null;
    this.trafficLights = [];
    this.lightTimer = 0;
    this.dayProgress = 0;

    // 空间分块裁剪系统（120m × 120m 区块按距玩家平方距离动态显隐，大地图仍保持移动端稳帧）
    this.chunkSize = 120;
    this.chunks = new Map();
    this._lastChunkX = Infinity;
    this._lastChunkZ = Infinity;
    this.chunkCullDist = isMobile ? 195 : 255;
    this.lampBulbMatrices = [];
    this.lampHaloMatrices = [];
    this.lighthouseBeam = null;

    this.beaconGroup = new THREE.Group();
    this.beaconRing = null;
    this.beaconBeam = null;
    this.beaconMat = null;

    this.ferrisWheelRing = null;
    this.passengerPool = [];
    this.activePassengerRig = null;
    this.passengerAnchor = new THREE.Group();
    this.passengerPin = null;
    this.passengerBasePos = new THREE.Vector3();
    this.passengerAlightStart = new THREE.Vector3();
    this.passengerAlightEnd = new THREE.Vector3();
    this.passengerAlightElapsed = 0;
    this.passengerDropoffTimer = 0;
    this.chargingStationRings = [];

    this.sunLight = null;
    this.sunOffset = new THREE.Vector3(95, 130, 75);
    this.hemiLight = null;
    this.waterNorTex = null;
    this.rainRoadMats = [];
    this._instStaticBuckets = new Map();
    this._instStaticFinalized = false;
    this._colliderGrid = new Map();
    this._colliderCellSize = 60;
    this._lastSunSnapX = Infinity;
    this._lastSunSnapZ = Infinity;
    this._shadowDirty = true;
    this._lastEwLight = '';
    this._lastNsLight = '';
    this._tlColorMap = { green: 0x22c55e, yellow: 0xfacc15, red: 0xef4444 };

    this.rainPoints = null;
    this.isRaining = false;
    this.snowPoints = null;
    this.isSnowing = false;
    this.nightSkyGroup = new THREE.Group();
    this.auroraTex = null;
    this.shops = [];
    this.houseMarkers = [];
    this.activeHomeGroup = new THREE.Group();
    this.scene.add(this.activeHomeGroup);
    this._activeHomeId = null;
    this._activeHomeRing = null;
    this._activeHomeBeam = null;
    this._activeHomeSprite = null;
    this._activeHomeBaseY = 17.5;
    this.streetLampGlowGroup = new THREE.Group();
    this.cityWindowGlowInst = null;
    this.windowGlowMat = null;
    this.shopSignMats = [];
    this.crosswalkPeds = [];
    this.navRouteGroup = new THREE.Group();
    this.navRouteMat = null;
    this.jailGroup = new THREE.Group();
    this.jailInteractables = [];
    this.jailSirenLight = null;
    this.jailCamDotMat = null;
    this._jailClock = 0;
    this.homeGroup = new THREE.Group();
    this.homeGroup.visible = false;
    this.scene.add(this.homeGroup);
    this.homeInteractables = [];
    this.homeBounds = { minX: -902, maxX: -898, minZ: 898, maxZ: 902 };
    this.homeFloorY = 0;
    this.homeHasLiveOutside = false;
    this.homeSpawn = { x: HOME_CENTER.x, y: 1.65, z: HOME_CENTER.z + 1.25, yaw: 0, pitch: -0.02 };
    this._homeFillLights = [];
    this._savedChunkCullDist = null;
    this._homeScreenMesh = null;
    this._homeScreenMat = null;
    this._homeScreenMode = 0;
    this._homeScreenHouseName = '';
    this._homeVinylPlatter = null;
    this._homeSpeakerLedMat = null;
    this._homeMusicPlaying = true;
    this._homeCoffeeSteam = null;
    this._homeCoffeeTimer = 0;
    this._homePoolBoost = 0;
    this._homeInteractMarkers = [];
    this._homeFanBlades = null;
    this._homeFanOn = true;
    this._homeFireplaceFlames = [];
    this.homePoolMat = null;
    this._homeClock = 0;
    this._builtHomeKey = '';

    this._initSharedMaterials();
    this._initSkyAndLights();
    this._buildGroundAndRoads();
    this.hotAirBalloons = [];
    this.skyTowerRing = null;
    this.windmillBlades = [];
    this.waterfallRibbons = [];
    this.driftingClouds = [];
    this.glidingSeagulls = [];
    this._buildCityBlocks();
    this._buildDistrictLandmarks();
    this._buildOuterScenicRing();
    this._buildCrossSeaBridgeAndIsland();
    this._buildBeachResortScene();
    this._buildHouseMarkers();
    this._buildStreetFurnitureAndSigns();
    this._buildChineseStreetProps();
    this._buildCoastalLandmarks();
    this._buildLivingNatureAtmosphere();
    this._buildChargingStations();
    this._buildTrafficLights();
    this._buildTraffic();
    this._buildPedestrians();
    this._buildDynamicRoadworks();
    this._buildCrosswalkPeds();
    this._finalizeStreetLampGlows();
    this._finalizeChunkStaticInstances();
    this._buildColliderGrid();
    this._initNavRoute();
    this._initBeacon();
    this._initPassengerPool();
    this._initRain();
    this._initSnow();
    this._initNightSky();
    this._buildJailCell();
    this.streetLampGlowGroup.visible = false;
    this.scene.add(this.streetLampGlowGroup);
    this._updateChunkVisibility({ x: 0, z: 0 }, true);
  }

  _queueInstancedStatic(chunk, key, {
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    targetWidth = null,
    targetHeight = null,
    targetDepth = null,
    uniformScale = null,
    castShadow = true,
    receiveShadow = true,
    tintHex = null,
  } = {}) {
    if (this._instStaticFinalized || !this.modelLib) return false;
    const rawTpl = this.modelLib.getStaticMeshTemplates
      ? this.modelLib.getStaticMeshTemplates(key)
      : this.modelLib.getSingleMeshTemplate?.(key);
    if (!rawTpl) return false;
    const parts = rawTpl.parts || (rawTpl.geometry && rawTpl.material ? [{ geometry: rawTpl.geometry, material: rawTpl.material }] : null);
    if (!parts || !parts.length) return false;
    const tpl = { parts, size: rawTpl.size };

    let sx = 1;
    let sy = 1;
    let sz = 1;
    if (uniformScale !== null) {
      sx = sy = sz = uniformScale;
    } else {
      if (targetWidth !== null) sx = targetWidth / Math.max(0.05, tpl.size.x);
      if (targetHeight !== null) sy = targetHeight / Math.max(0.05, tpl.size.y);
      if (targetDepth !== null) sz = targetDepth / Math.max(0.05, tpl.size.z);
      if (targetWidth !== null && targetDepth === null && targetHeight === null) {
        sy = sz = sx;
      } else if (targetHeight !== null && targetWidth === null && targetDepth === null) {
        sx = sz = sy;
      } else if (targetDepth !== null && targetWidth === null && targetHeight === null) {
        sx = sy = sz;
      }
    }

    const parentGroup = chunk || this.scene;
    const bucketKey = `${parentGroup.name || 'scene'}|${key}|${castShadow ? 1 : 0}|${receiveShadow ? 1 : 0}`;
    let bucket = this._instStaticBuckets.get(bucketKey);
    if (!bucket) {
      bucket = { chunk: parentGroup, key, tpl, castShadow, receiveShadow, items: [] };
      this._instStaticBuckets.set(bucketKey, bucket);
    }
    bucket.items.push({ x, y, z, rotY, sx, sy, sz, tintHex });
    return true;
  }

  _finalizeChunkStaticInstances() {
    this._instStaticFinalized = true;
    if (!this._instStaticBuckets.size) return;
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    const tintCol = new THREE.Color();

    for (const b of this._instStaticBuckets.values()) {
      const count = b.items.length;
      const hasAnyTint = b.items.some((it) => it.tintHex !== null);
      const mats = new Array(count);
      const cols = hasAnyTint ? new Array(count) : null;

      for (let i = 0; i < count; i++) {
        const it = b.items[i];
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(0, it.rotY, 0);
        dummy.scale.set(it.sx, it.sy, it.sz);
        dummy.updateMatrix();
        mats[i] = dummy.matrix.clone();
        if (cols) {
          tmpCol.setHex(0xffffff);
          if (it.tintHex !== null) {
            tintCol.setHex(it.tintHex);
            tmpCol.lerp(tintCol, 0.25);
          }
          cols[i] = tmpCol.clone();
        }
      }

      for (const part of b.tpl.parts) {
        const inst = new THREE.InstancedMesh(part.geometry, part.material, count);
        inst.castShadow = b.castShadow;
        inst.receiveShadow = b.receiveShadow;
        for (let i = 0; i < count; i++) {
          inst.setMatrixAt(i, mats[i]);
          if (cols) inst.setColorAt(i, cols[i]);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (cols && inst.instanceColor) inst.instanceColor.needsUpdate = true;
        inst.computeBoundingSphere?.();
        this._freezeStatic(inst);
        b.chunk.add(inst);
      }
    }
    this._instStaticBuckets.clear();
  }

  _buildColliderGrid() {
    this._colliderGrid.clear();
    const cs = this._colliderCellSize;
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      const minX = c.type === 'circle' ? c.cx - c.radius : c.minX;
      const maxX = c.type === 'circle' ? c.cx + c.radius : c.maxX;
      const minZ = c.type === 'circle' ? c.cz - c.radius : c.minZ;
      const maxZ = c.type === 'circle' ? c.cz + c.radius : c.maxZ;
      const cMinX = Math.floor(minX / cs);
      const cMaxX = Math.floor(maxX / cs);
      const cMinZ = Math.floor(minZ / cs);
      const cMaxZ = Math.floor(maxZ / cs);
      for (let gx = cMinX; gx <= cMaxX; gx++) {
        for (let gz = cMinZ; gz <= cMaxZ; gz++) {
          const k = `${gx},${gz}`;
          let cell = this._colliderGrid.get(k);
          if (!cell) {
            cell = [];
            this._colliderGrid.set(k, cell);
          }
          cell.push(c);
        }
      }
    }
  }

  hasStaticCollision(x, z, r = 0.92) {
    if (!this._colliderGrid.size) {
      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (c.type === 'circle') {
          const dx = x - c.cx;
          const dz = z - c.cz;
          const lim = c.radius + r;
          if (dx * dx + dz * dz < lim * lim) return true;
        } else if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
          return true;
        }
      }
      return false;
    }
    const cs = this._colliderCellSize;
    const cMinX = Math.floor((x - r) / cs);
    const cMaxX = Math.floor((x + r) / cs);
    const cMinZ = Math.floor((z - r) / cs);
    const cMaxZ = Math.floor((z + r) / cs);
    for (let gx = cMinX; gx <= cMaxX; gx++) {
      for (let gz = cMinZ; gz <= cMaxZ; gz++) {
        const cell = this._colliderGrid.get(`${gx},${gz}`);
        if (!cell) continue;
        for (let i = 0; i < cell.length; i++) {
          const c = cell[i];
          if (c.type === 'circle') {
            const dx = x - c.cx;
            const dz = z - c.cz;
            const lim = c.radius + r;
            if (dx * dx + dz * dz < lim * lim) return true;
          } else if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  _getChunkGroup(x, z) {
    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);
    const key = `${cx},${cz}`;
    let entry = this.chunks.get(key);
    if (!entry) {
      const group = new THREE.Group();
      group.name = `chunk_${key}`;
      this.scene.add(group);
      entry = {
        key,
        cx: (cx + 0.5) * this.chunkSize,
        cz: (cz + 0.5) * this.chunkSize,
        group,
      };
      this.chunks.set(key, entry);
    }
    return entry.group;
  }

  _updateChunkVisibility(playerPos, force = false) {
    if (!force) {
      const movedX = playerPos.x - this._lastChunkX;
      const movedZ = playerPos.z - this._lastChunkZ;
      if (movedX * movedX + movedZ * movedZ < 144) return;
    }
    this._lastChunkX = playerPos.x;
    this._lastChunkZ = playerPos.z;
    const maxDistSq = this.chunkCullDist * this.chunkCullDist;
    for (const entry of this.chunks.values()) {
      const dx = entry.cx - playerPos.x;
      const dz = entry.cz - playerPos.z;
      entry.group.visible = dx * dx + dz * dz <= maxDistSq;
    }
  }

  _finalizeStreetLampGlows() {
    if (this.lampBulbMatrices.length > 0) {
      const bulbInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.22, 8, 6),
        this.lampGlowMat,
        this.lampBulbMatrices.length
      );
      this.lampBulbMatrices.forEach((m, i) => bulbInst.setMatrixAt(i, m));
      bulbInst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(bulbInst);
      this.streetLampGlowGroup.add(bulbInst);
    }
    if (this.lampHaloMatrices.length > 0) {
      const haloInst = new THREE.InstancedMesh(
        new THREE.CircleGeometry(1.15, 12),
        this.lampHaloMat,
        this.lampHaloMatrices.length
      );
      this.lampHaloMatrices.forEach((m, i) => haloInst.setMatrixAt(i, m));
      haloInst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(haloInst);
      this.streetLampGlowGroup.add(haloInst);
    }
  }

  _freezeStatic(obj) {
    if (!obj) return;
    obj.updateMatrixWorld(true);
    obj.traverse((n) => {
      n.matrixAutoUpdate = false;
      n.updateMatrix();
    });
  }

  _initSharedMaterials() {
    this.lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 });
    this.lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    this.lampHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  _makeSignTexture(bgHex, borderHex, textLines, width = 256, height = 96) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, width - 10, height - 10);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (textLines.length === 1) {
      ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(textLines[0], width / 2, height / 2);
    } else {
      ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(textLines[0], width / 2, height * 0.34);
      ctx.font = 'bold 19px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(textLines[1], width / 2, height * 0.7);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _makeShopSignTexture(spec) {
    const w = 512;
    const h = 152;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, spec.bg1);
    grad.addColorStop(1, spec.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 0, w, h * 0.34);

    const pad = 10;
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(w - pad - r, pad);
    ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
    ctx.lineTo(w - pad, h - pad - r);
    ctx.quadraticCurveTo(w - pad, h - pad, w - pad - r, h - pad);
    ctx.lineTo(pad + r, h - pad);
    ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4.5;
    ctx.stroke();

    const bx = 66;
    const by = h / 2;
    ctx.beginPath();
    ctx.arc(bx, by, 38, 0, Math.PI * 2);
    ctx.fillStyle = spec.accent;
    ctx.fill();
    ctx.fillStyle = spec.badgeText || '#1e293b';
    ctx.font = 'bold 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.badge, bx, by + 1);

    ctx.textAlign = 'left';
    ctx.fillStyle = spec.titleColor || '#ffffff';
    ctx.font = 'bold 44px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(spec.name, 124, h * 0.43);

    ctx.fillStyle = spec.subColor || spec.accent;
    ctx.font = '600 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(spec.sub, 126, h * 0.77);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  _makeVerticalBladeSignTexture(spec) {
    const w = 128;
    const h = 320;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, spec.bg1);
    grad.addColorStop(1, spec.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    const chars = Array.from(spec.blade || spec.name.slice(0, 3));
    ctx.fillStyle = spec.titleColor || '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 46px "PingFang SC", "Microsoft YaHei", sans-serif';
    const step = (h - 76) / Math.max(1, chars.length);
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, 44 + step * (idx + 0.5));
    });

    ctx.beginPath();
    ctx.arc(w / 2, h - 26, 7, 0, Math.PI * 2);
    ctx.fillStyle = spec.accent;
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  _initSkyAndLights() {
    if (this.texLib.hdrSky) {
      this.scene.background = this.texLib.hdrSky;
      this.scene.environment = this.texLib.hdrSky;
      this.scene.backgroundIntensity = 1.06;
      this.scene.environmentIntensity = 1.15;
    } else {
      this.scene.background = new THREE.Color(0x7dd3fc);
    }

    this.scene.fog = new THREE.Fog(0xd8eefb, 195, 620);

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xe7e5e4, 0.62);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    this.sunLight.position.copy(this.sunOffset);
    this.sunLight.castShadow = true;
    const shadowRes = this.isMobile ? 768 : 1024;
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 320;
    const d = 72;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.04;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  _buildGroundAndRoads() {
    // 主城区草坪基底严格止于东海岸线 x=384，避免草皮渗入跨海大桥下方的海面
    const groundMat = this.texLib.createPBRMaterial('Grass001', 210, 240, {
      color: 0xd9f99d,
      normalScale: new THREE.Vector2(0.6, 0.6),
      envMapIntensity: 0.5,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1320, 1680), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(-276, 0, 0);
    ground.receiveShadow = true;
    this._freezeStatic(ground);
    this.scene.add(ground);

    const roadLen = 748;
    const roadMatH = this.texLib.createPBRMaterial('clean_asphalt', 155, 3.2, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const roadMatV = this.texLib.createPBRMaterial('clean_asphalt', 3.2, 155, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.roadMatH = roadMatH;
    this.roadMatV = roadMatV;
    this.rainRoadMats.push(roadMatH, roadMatV);

    const swMatH = this.texLib.createPBRMaterial('square_concrete_pavers', 185, 5, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
    });
    const swMatV = this.texLib.createPBRMaterial('square_concrete_pavers', 5, 185, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.swMatH = swMatH;
    this.swMatV = swMatV;

    const yellowMatrices = [];
    const whiteMatrices = [];
    const dummy = new THREE.Object3D();

    ROAD_COORDS.forEach((c) => {
      const swH = new THREE.Mesh(new THREE.BoxGeometry(roadLen, 0.10, ROAD_WIDTH + 5.2), swMatH);
      swH.position.set(0, 0.05, c);
      swH.receiveShadow = true;
      this._freezeStatic(swH);
      this.scene.add(swH);

      const rdH = new THREE.Mesh(new THREE.PlaneGeometry(roadLen, ROAD_WIDTH), roadMatH);
      rdH.rotation.x = -Math.PI / 2;
      rdH.position.set(0, 0.130, c);
      rdH.receiveShadow = true;
      this._freezeStatic(rdH);
      this.scene.add(rdH);

      const swV = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 5.2, 0.11, roadLen), swMatV);
      swV.position.set(c, 0.058, 0);
      swV.receiveShadow = true;
      this._freezeStatic(swV);
      this.scene.add(swV);

      const rdV = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, roadLen), roadMatV);
      rdV.rotation.x = -Math.PI / 2;
      rdV.position.set(c, 0.140, 0);
      rdV.receiveShadow = true;
      this._freezeStatic(rdV);
      this.scene.add(rdV);

      for (let pos = -368; pos <= 368; pos += 12) {
        if (ROAD_COORDS.some((cross) => Math.abs(pos - cross) < 9.5)) continue;

        dummy.position.set(pos, 0.155, c);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(4.6, 0.25, 1);
        dummy.updateMatrix();
        yellowMatrices.push(dummy.matrix.clone());

        dummy.position.set(c, 0.155, pos);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(0.25, 4.6, 1);
        dummy.updateMatrix();
        yellowMatrices.push(dummy.matrix.clone());
      }
    });

    // 全部路口斑马线使用单次 InstancedMesh 合批渲染
    ROAD_COORDS.forEach((ix) => {
      ROAD_COORDS.forEach((iz) => {
        for (let s = -4.5; s <= 4.5; s += 3) {
          [iz - 8.5, iz + 8.5].forEach((zz) => {
            dummy.position.set(ix + s, 0.162, zz);
            dummy.rotation.set(-Math.PI / 2, 0, 0);
            dummy.scale.set(0.95, 2.8, 1);
            dummy.updateMatrix();
            whiteMatrices.push(dummy.matrix.clone());
          });
          [ix - 8.5, ix + 8.5].forEach((xx) => {
            dummy.position.set(xx, 0.162, iz + s);
            dummy.rotation.set(-Math.PI / 2, 0, 0);
            dummy.scale.set(2.8, 0.95, 1);
            dummy.updateMatrix();
            whiteMatrices.push(dummy.matrix.clone());
          });
        }
      });
    });

    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const yellowInst = new THREE.InstancedMesh(
      unitPlane,
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
      yellowMatrices.length
    );
    yellowMatrices.forEach((m, i) => yellowInst.setMatrixAt(i, m));
    yellowInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(yellowInst);
    this.scene.add(yellowInst);

    const whiteInst = new THREE.InstancedMesh(
      unitPlane,
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      }),
      whiteMatrices.length
    );
    whiteMatrices.forEach((m, i) => whiteInst.setMatrixAt(i, m));
    whiteInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(whiteInst);
    this.scene.add(whiteInst);

    // 东岸 900m 金色阳光沙滩 + 分段白色海岸观景栏杆（预留 7 处亲海沙滩宽口与跨海大桥通道）+ 白色浪花带
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const beachSand = new THREE.Mesh(new THREE.BoxGeometry(34, 0.10, 900), sandMat);
    beachSand.position.set(391, 0.04, 0);
    this._freezeStatic(beachSand);
    this.scene.add(beachSand);

    // 浅岸白色浪花条带（贴合海岸线，避免与沙体/海面共面闪烁）
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      roughness: 0.45,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const shoreFoam = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 880), foamMat);
    shoreFoam.rotation.x = -Math.PI / 2;
    shoreFoam.position.set(409.1, 0.045, 0);
    this._freezeStatic(shoreFoam);
    this.scene.add(shoreFoam);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.3 });
    // 东岸护栏在 z = -240, -180, -90, 0, 60, 120, 240 留出 7 处宽口，可直接驾车或步行下海滩与栈道
    const railSegments = [
      [-374, -250],
      [-230, -190],
      [-170, -100],
      [-80, -11],
      [11, 50],
      [70, 110],
      [130, 230],
      [250, 374],
    ];
    for (const [zStart, zEnd] of railSegments) {
      const segLen = zEnd - zStart;
      const railSeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, segLen), railMat);
      railSeg.position.set(374.5, 0.9, (zStart + zEnd) * 0.5);
      this._freezeStatic(railSeg);
      this.scene.add(railSeg);
    }

    // 沙滩入口原木踏板垫（引导车辆与行人平稳驶入沙滩）
    const beachEntryMat = new THREE.MeshStandardMaterial({ color: 0xc2956b, roughness: 0.82 });
    const beachEntryGeo = new THREE.BoxGeometry(6.8, 0.11, 14);
    for (const ez of [-240, -90, 60, 120, 240]) {
      const entryPad = new THREE.Mesh(beachEntryGeo, beachEntryMat);
      entryPad.position.set(376.8, 0.06, ez);
      this._freezeStatic(entryPad);
      this.scene.add(entryPad);
    }

    const beachOpenings = [-240, -180, -90, 0, 60, 120, 240];
    const postCoords = [];
    for (let rz = -372; rz <= 372; rz += 12) {
      if (beachOpenings.some((oz) => Math.abs(rz - oz) < (oz === 0 ? 11 : 10))) continue;
      postCoords.push(rz);
    }
    const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 1.0, 0.24), railMat, postCoords.length);
    postCoords.forEach((rz, idx) => {
      dummy.position.set(374.5, 0.5, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(idx, dummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(postInst);
    this.scene.add(postInst);

    const waterObj = this.texLib.createWaterMaterial();
    this.waterNorTex = waterObj.normalMap;
    this.waterMat = waterObj.material;

    const sea = new THREE.Mesh(new THREE.PlaneGeometry(920, 1680), this.waterMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(835, 0.02, 0);
    this._freezeStatic(sea);
    this.scene.add(sea);
  }

  _makeCityWindowTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    const palette = ['#fde68a', '#fef3c7', '#fed7aa', '#e0f2fe', '#fcd34d'];
    let s = 17;
    const nextR = () => {
      s = (s * 48271) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const cols = 4;
    const rows = 5;
    const cw = 128 / cols;
    const rh = 128 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        if (nextR() < 0.42) continue;
        ctx.fillStyle = palette[Math.floor(nextR() * palette.length)];
        ctx.fillRect(col * cw + 6, r * rh + 5, cw - 12, rh - 10);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  _buildCityBlocks() {
    const lib = this.modelLib;
    const winMatrices = [];
    const winDummy = new THREE.Object3D();
    const blockPaverMat = this.texLib.createPBRMaterial('concrete_floor_01', 6, 6, {
      color: 0xe6edf5,
      envMapIntensity: 0.65,
    });

    const shopDefs = [
      { bg1: '#0f3d66', bg2: '#0369a1', accent: '#7dd3fc', badge: '24H', badgeText: '#0c4a6e', name: '晴空便利店', sub: 'FRESH MART · 24小时营业', blade: '便利店', kind: 'mart', actionLabel: '买功能饮+车漆补护', energyGain: 28, healthGain: 12, repairGain: 35, cost: 24 },
      { bg1: '#451a03', bg2: '#78350f', accent: '#fde68a', badge: '咖', badgeText: '#451a03', name: '街角手冲咖啡', sub: 'ROASTERY · 现磨拿铁', blade: '咖啡馆', kind: 'coffee', actionLabel: '喝杯冰美式提神', energyGain: 48, healthGain: 14, repairGain: 0, cost: 15 },
      { bg1: '#991b1b', bg2: '#dc2626', accent: '#fde047', badge: '彩', badgeText: '#7f1d1d', name: '晴空福彩·刮刮乐', sub: 'LUCKY LOTTO · 即开即兑', blade: '彩票店', kind: 'lottery', actionLabel: '买张刮刮乐碰运气', energyGain: 0, healthGain: 0, repairGain: 0, cost: 15 },
      { bg1: '#9a3412', bg2: '#ea580c', accent: '#fef08a', badge: '早', badgeText: '#7c2d12', name: '晨光早点铺', sub: 'BREAKFAST · 豆浆油条小笼包', blade: '早点铺', kind: 'breakfast', actionLabel: '吃份豆浆油条早餐', energyGain: 32, healthGain: 12, repairGain: 0, cost: 10 },
      { bg1: '#064e3b', bg2: '#047857', accent: '#a7f3d0', badge: '鲜', badgeText: '#064e3b', name: '鲜果生活超市', sub: 'DAILY MARKET · 产地直供', blade: '鲜果市', kind: 'fruit', actionLabel: '买鲜果切补充能量', energyGain: 36, healthGain: 16, repairGain: 0, cost: 12 },
      { bg1: '#7f1d1d', bg2: '#b91c1c', accent: '#fef08a', badge: '味', badgeText: '#7f1d1d', name: '老广烧腊茶室', sub: '老字号 · 港式茶餐厅', blade: '茶餐厅', kind: 'food', actionLabel: '吃份双拼烧腊饭', energyGain: 68, healthGain: 26, repairGain: 0, cost: 24 },
      { bg1: '#1e3a5f', bg2: '#0284c7', accent: '#fde047', badge: '修', badgeText: '#0f172a', name: '晴空汽修厂', sub: 'AUTO CARE · 快修钣喷保养', blade: '汽修厂', kind: 'repair', actionLabel: '全车精修+钣喷整备', energyGain: 10, healthGain: 0, repairGain: 100, cost: 35 },
      { bg1: '#134e4a', bg2: '#0f766e', accent: '#fef3c7', badge: '书', badgeText: '#134e4a', name: '海风独立书屋', sub: 'BOOKSTORE · 城市阅览', blade: '独立书', kind: 'rest', actionLabel: '静坐小憩片刻', energyGain: 24, healthGain: 10, repairGain: 0, cost: 8 },
      { bg1: '#7c2d12', bg2: '#c2410c', accent: '#fed7aa', badge: '鲜', badgeText: '#7c2d12', name: '阿强海鲜排档', sub: 'SEAFOOD · 夜市生猛海味', blade: '海鲜档', kind: 'food', actionLabel: '吃碗海鲜砂锅粥', energyGain: 82, healthGain: 42, repairGain: 0, cost: 34 },
      { bg1: '#3b0764', bg2: '#6b21a8', accent: '#f5d0fe', badge: '酒', badgeText: '#3b0764', name: '落日精酿酒馆', sub: 'CRAFT BEER · 夜间小酌', blade: '精酿馆', kind: 'drink', actionLabel: '喝杯无醇苏打放松', energyGain: 50, healthGain: 16, repairGain: 0, cost: 16 },
      { bg1: '#713f12', bg2: '#a16207', accent: '#fef9c3', badge: '面', badgeText: '#713f12', name: '阿婆手作面馆', sub: 'NOODLES · 现熬高汤', blade: '手作面', kind: 'food', actionLabel: '吃碗热腾腾手工面', energyGain: 56, healthGain: 20, repairGain: 0, cost: 18 },
      { bg1: '#831843', bg2: '#be185d', accent: '#fbcfe8', badge: '甜', badgeText: '#831843', name: '云朵手作烘焙', sub: 'BAKERY · 每日现烤甜品', blade: '烘焙屋', kind: 'bakery', actionLabel: '买个海盐牛角包', energyGain: 42, healthGain: 16, repairGain: 0, cost: 14 },
    ];
    this.shopDefs = shopDefs;
    const shopSignMats = shopDefs.map((s) => {
      const tex = this._makeShopSignTexture(s);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.16,
        roughness: 0.34,
        metalness: 0.08,
      });
      this.shopSignMats.push(mat);
      return mat;
    });
    const shopBladeMats = shopDefs.map((s) => {
      const tex = this._makeVerticalBladeSignTexture(s);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.16,
        roughness: 0.34,
        metalness: 0.08,
      });
      this.shopSignMats.push(mat);
      return mat;
    });
    const signCaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65 });
    const signTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.72 });
    const signCaseMatrices = [];
    const signTrimMatrices = [];
    const shopFaceMatrices = shopDefs.map(() => []);
    const shopBladeMatrices = shopDefs.map(() => []);
    const signDummy = new THREE.Object3D();
    const pushBoxMatrix = (arr, x, y, z, ry, sx, sy, sz) => {
      signDummy.position.set(x, y, z);
      signDummy.rotation.set(0, ry, 0);
      signDummy.scale.set(sx, sy, sz);
      signDummy.updateMatrix();
      arr.push(signDummy.matrix.clone());
    };

    const skyKeys = ['kk_bldg_h', 'sky_a', 'kk_bldg_c', 'sky_b', 'kk_bldg_d', 'sky_d'];
    const commKeys = ['kk_bldg_e', 'kk_bldg_f', 'kk_bldg_g', 'kk_bldg_h', 'kk_bldg_d', 'kk_bldg_c'];
    const oldTownKeys = ['kk_bldg_a', 'kk_bldg_b', 'shop_balcony', 'shop_sign'];
    const resKeys = ['kk_bldg_d', 'kk_bldg_e', 'kk_bldg_f', 'kk_bldg_g', 'kk_bldg_a', 'kk_bldg_b'];
    const tints = [null, 0xe0f2fe, 0xfef3c7, 0xffedd5, 0xf1f5f9, 0xdbeafe];

    const blockCenters = BLOCK_CENTERS;
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let bldgIdx = 0;
    blockCenters.forEach((bx) => {
      blockCenters.forEach((bz) => {
        if (bx === -90 && bz === -270) {
          this._buildSakuraParkBlock(bx, bz);
          return;
        }
        if (bx === -270 && bz === -270) {
          this._buildSunflowerMeadowBlock(bx, bz);
          return;
        }
        if (bx === 270 && bz === -270) {
          this._buildWaterfallBambooBlock(bx, bz);
          return;
        }
        if (bx === -270 && bz === 270) {
          this._buildAutumnMapleValleyBlock(bx, bz);
          return;
        }
        if (bx === 90 && bz === 270) {
          this._buildEmeraldLakeBlock(bx, bz);
          return;
        }
        if (bx === 90 && bz === -30) {
          this._buildSkylineTowerBlock(bx, bz);
          return;
        }
        if ((bx === -270 && bz === -30) || (bx === -210 && bz === -30)) {
          this._buildNightMarketBlock(bx, bz);
          return;
        }
        if (
          (bx === 30 && bz === 30) ||
          (bx === -30 && bz === 30) ||
          (bx === -150 && bz === -30) ||
          (bx === 90 && bz === -90)
        ) {
          this._buildParkBlock(bx, bz);
          return;
        }
        if (bx === -150 && bz === 150) {
          this._buildStadiumBlock(bx, bz);
          return;
        }
        if (bx === 30 && bz === -210) {
          this._buildStationTerminalBlock(bx, bz);
          return;
        }
        if (bx >= 210 && bz >= 210) {
          this._buildVillaBlock(bx, bz);
          return;
        }

        const chunk = this._getChunkGroup(bx, bz);

        // 城市街坊石材内院基座（挂载至对应空间分块，远距自动裁剪）
        const pad = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.16, 40.5), blockPaverMat);
        pad.position.set(bx, 0.08, bz);
        pad.receiveShadow = true;
        this._freezeStatic(pad);
        chunk.add(pad);

        const isCBD = Math.abs(bx) <= 45 && Math.abs(bz) <= 45;
        const isTechNorth = bz <= -140;
        const isOldWest = bx <= -140 && Math.abs(bz) <= 160;
        const isCoastalResort = bx >= 200 && bz < 210;
        const isOuterLowDensity = Math.abs(bx) >= 150 || Math.abs(bz) >= 150;

        const subOffsets = isOuterLowDensity
          ? [
              [-9.5, -8.5],
              [9.5, 8.5],
            ]
          : [
              [-9.5, -9.5],
              [9.5, -9.5],
              [-9.5, 9.5],
              [9.5, 9.5],
            ];

        subOffsets.forEach(([ox, oz]) => {
          bldgIdx++;
          const px = bx + ox;
          const pz = bz + oz;
          const faceSouth = oz >= 0;

          let modelKey = commKeys[bldgIdx % commKeys.length];
          let w = 13.5 + rand() * 3.2;
          let d = 13.5 + rand() * 3.2;
          let h = 18 + rand() * 14;

          if (isCBD) {
            modelKey = skyKeys[bldgIdx % skyKeys.length];
            w = 14.5 + rand() * 2.5;
            d = 14.5 + rand() * 2.5;
            h = 40 + rand() * 32;
          } else if (isTechNorth) {
            modelKey = bldgIdx % 2 === 0 ? skyKeys[bldgIdx % skyKeys.length] : commKeys[(bldgIdx + 2) % commKeys.length];
            w = 14 + rand() * 3.0;
            d = 14 + rand() * 3.0;
            h = 25 + rand() * 20;
          } else if (isOldWest) {
            modelKey = oldTownKeys[bldgIdx % oldTownKeys.length];
            w = 11.5 + rand() * 3.0;
            d = 11.5 + rand() * 3.0;
            h = 10.5 + rand() * 7.5;
          } else if (isCoastalResort) {
            const coastalKeys = ['kk_bldg_h', 'kk_bldg_c', 'kk_bldg_g', 'sky_c'];
            modelKey = coastalKeys[bldgIdx % coastalKeys.length];
            w = 14 + rand() * 3.5;
            d = 13 + rand() * 3.0;
            h = 20 + rand() * 18;
          } else {
            modelKey = resKeys[bldgIdx % resKeys.length];
            w = 12.5 + rand() * 3.2;
            d = 12.5 + rand() * 3.2;
            h = 15 + rand() * 14;
          }

          if (lib && lib.has(modelKey)) {
            const rotY = faceSouth ? 0 : Math.PI;
            const queuedBldg = this._queueInstancedStatic(chunk, modelKey, {
              x: px,
              y: 0.15,
              z: pz,
              rotY,
              targetWidth: w,
              targetHeight: h,
              targetDepth: d,
              tintHex: tints[bldgIdx % tints.length],
            });
            if (!queuedBldg) {
              const bldg = lib.instantiateStatic(modelKey, {
                targetWidth: w,
                targetHeight: h,
                targetDepth: d,
                tintHex: tints[bldgIdx % tints.length],
              });
              bldg.position.set(px, 0.15, pz);
              bldg.rotation.y = rotY;
              this._freezeStatic(bldg);
              chunk.add(bldg);
            }

            // 收集傍晚/夜晚「万家灯火」暖光窗户贴片矩阵（合批为 1 次 DrawCall）
            if (h >= 12) {
              const winH = Math.max(6, h * 0.62);
              const winY = 4.5 + winH * 0.5;
              const winW = w * 0.72;
              const frontZ = faceSouth ? pz + d * 0.5 + 0.08 : pz - d * 0.5 - 0.08;
              winDummy.position.set(px, winY, frontZ);
              winDummy.rotation.set(0, faceSouth ? 0 : Math.PI, 0);
              winDummy.scale.set(winW, winH, 1);
              winDummy.updateMatrix();
              winMatrices.push(winDummy.matrix.clone());

              if (isCBD || isTechNorth || isCoastalResort) {
                const sideSign = ox >= 0 ? 1 : -1;
                winDummy.position.set(px + sideSign * (w * 0.5 + 0.08), winY, pz);
                winDummy.rotation.set(0, sideSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
                winDummy.scale.set(d * 0.68, winH, 1);
                winDummy.updateMatrix();
                winMatrices.push(winDummy.matrix.clone());
              }
            }
          }

          // 骑楼老街与商业街坊挂载 3D 立体灯箱门头招牌（全城 InstancedMesh 合批，零独立碎片 Mesh 开销）
          if ((isOldWest || rand() > 0.42) && !isCBD) {
            const sIdx = bldgIdx % shopSignMats.length;
            const signW = Math.min(5.8, w * 0.44);
            const signH = 1.24;
            const signZ = faceSouth ? pz + d / 2 + 0.18 : pz - d / 2 - 0.18;
            const dir = faceSouth ? 1 : -1;
            const ry = faceSouth ? 0 : Math.PI;
            const baseY = 3.25;

            // 主灯箱外壳 + 雨檐 + 左右支架 + 正面发光招牌面
            pushBoxMatrix(signCaseMatrices, px, baseY, signZ, ry, signW + 0.24, signH + 0.18, 0.24);
            pushBoxMatrix(shopFaceMatrices[sIdx], px, baseY, signZ + dir * 0.13, ry, signW, signH, 1);
            pushBoxMatrix(signTrimMatrices, px, baseY + signH * 0.5 + 0.12, signZ + dir * 0.08, ry, signW + 0.36, 0.08, 0.44);
            pushBoxMatrix(signCaseMatrices, px - dir * signW * 0.34, baseY, signZ - dir * 0.36, ry, 0.12, 0.12, 0.72);
            pushBoxMatrix(signCaseMatrices, px + dir * signW * 0.34, baseY, signZ - dir * 0.36, ry, 0.12, 0.12, 0.72);

            if (isOldWest || bldgIdx % 3 === 0) {
              const sideDir = ox >= 0 ? 1 : -1;
              const localBladeX = sideDir * (signW * 0.5 + 0.52);
              const bxWorld = px + dir * localBladeX;
              const byWorld = baseY + 1.45;
              const bzWorld = signZ + dir * 0.12;

              pushBoxMatrix(signCaseMatrices, bxWorld, byWorld, bzWorld, ry, 0.18, 1.95, 0.78);
              pushBoxMatrix(shopBladeMatrices[sIdx], bxWorld + dir * 0.1, byWorld, bzWorld, ry + Math.PI / 2, 0.7, 1.82, 1);
              pushBoxMatrix(shopBladeMatrices[sIdx], bxWorld - dir * 0.1, byWorld, bzWorld, ry - Math.PI / 2, 0.7, 1.82, 1);

              const armX = bxWorld - dir * sideDir * 0.34;
              const armZ = bzWorld - dir * 0.22;
              pushBoxMatrix(signTrimMatrices, armX, byWorld + 0.65, armZ, ry, 0.65, 0.08, 0.08);
              pushBoxMatrix(signTrimMatrices, armX, byWorld - 0.65, armZ, ry, 0.65, 0.08, 0.08);
            }

            const shopSpec = shopDefs[sIdx];
            const district = isOldWest
              ? '西城老街'
              : isTechNorth
                ? '北湾科创区'
                : isCoastalResort
                  ? '海滨大道'
                  : '中心城区';
            this.shops.push({
              id: `shop_${this.shops.length + 1}`,
              name: shopSpec.name,
              sub: shopSpec.sub,
              badge: shopSpec.badge,
              kind: shopSpec.kind,
              district,
              actionLabel: shopSpec.actionLabel,
              energyGain: shopSpec.energyGain,
              healthGain: shopSpec.healthGain || 0,
              repairGain: shopSpec.repairGain,
              cost: shopSpec.cost,
              x: px,
              z: signZ,
              curbX: px,
              curbZ: faceSouth ? signZ + 2.3 : signZ - 2.3,
            });

            if (lib && bldgIdx % 3 === 0) {
              const pxP = px + (ox > 0 ? 4.2 : -4.2);
              const pzP = faceSouth ? pz + d / 2 + 1.5 : pz - d / 2 - 1.5;
              if (!this._queueInstancedStatic(chunk, 'parasol', { x: pxP, y: 0.16, z: pzP, targetHeight: 2.6, castShadow: false })) {
                const parasol = lib.instantiateStatic('parasol', { targetHeight: 2.6, castShadow: false });
                if (parasol) {
                  parasol.position.set(pxP, 0.16, pzP);
                  this._freezeStatic(parasol);
                  chunk.add(parasol);
                }
              }
            }
          }

          // 碰撞盒紧贴建筑底层实墙（扣除屋檐/阳台外挑余量，避免楼间空隙出现空气墙）
          const colHalfW = Math.max(2.5, w * 0.44);
          const colHalfD = Math.max(2.5, d * 0.44);
          this.colliders.push({
            minX: px - colHalfW,
            maxX: px + colHalfW,
            minZ: pz - colHalfD,
            maxZ: pz + colHalfD,
          });
        });

        // 街坊四角 KayKit 风格化行道树 + 多形态灌木、休闲木椅与消防栓/垃圾桶细节
        this._addLayeredTree(bx - 18.2, bz - 18.2);
        this._addLayeredTree(bx + 18.2, bz + 18.2);
        if (lib) {
          const bushPool = ['kk_nat_bush_1', 'kk_nat_bush_2', 'kk_nat_bush_3', 'kk_bush'];
          const pickBush = bushPool[bldgIdx % bushPool.length];
          const bushKey = lib.has(pickBush) ? pickBush : (lib.has('kk_bush') ? 'kk_bush' : null);
          if (bushKey) {
            const bushH = 1.05 + (bldgIdx % 3) * 0.14;
            const bushRot = (bldgIdx * 1.1) % (Math.PI * 2);
            if (!this._queueInstancedStatic(chunk, bushKey, { x: bx - 17.4, y: 0.16, z: bz + 17.8, rotY: bushRot, targetHeight: bushH, castShadow: false })) {
              const bush = lib.instantiateStatic(bushKey, {
                targetHeight: bushH,
                castShadow: false,
              });
              if (bush) {
                bush.position.set(bx - 17.4, 0.16, bz + 17.8);
                bush.rotation.y = bushRot;
                this._freezeStatic(bush);
                chunk.add(bush);
              }
            }
          }
        }
        if (!isOuterLowDensity && bldgIdx % 2 === 0 && lib) {
          const benchKey = lib.has('kk_bench') ? 'kk_bench' : 'bench';
          if (!this._queueInstancedStatic(chunk, benchKey, { x: bx, y: 0.16, z: bz + 19.2, targetWidth: 1.9, castShadow: false })) {
            const bench = lib.instantiateStatic(benchKey, { targetWidth: 1.9, castShadow: false });
            if (bench) {
              bench.position.set(bx, 0.16, bz + 19.2);
              this._freezeStatic(bench);
              chunk.add(bench);
            }
          }
          const propKey = bldgIdx % 4 === 0 ? 'kk_hydrant' : 'kk_trash_a';
          if (lib.has(propKey)) {
            const propH = propKey === 'kk_hydrant' ? 0.92 : 1.05;
            if (!this._queueInstancedStatic(chunk, propKey, { x: bx + 4.8, y: 0.16, z: bz + 19.3, targetHeight: propH, castShadow: false })) {
              const prop = lib.instantiateStatic(propKey, { targetHeight: propH, castShadow: false });
              if (prop) {
                prop.position.set(bx + 4.8, 0.16, bz + 19.3);
                this._freezeStatic(prop);
                chunk.add(prop);
              }
            }
          }
        }
      });
    });

    // 合并全城傍晚暖光窗户为单次 InstancedMesh（白天隐藏 0 开销，傍晚自动亮起万家灯火）
    if (winMatrices.length > 0) {
      this.windowGlowMat = new THREE.MeshBasicMaterial({
        map: this._makeCityWindowTexture(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      this.cityWindowGlowInst = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1, 1),
        this.windowGlowMat,
        winMatrices.length
      );
      winMatrices.forEach((m, i) => this.cityWindowGlowInst.setMatrixAt(i, m));
      this.cityWindowGlowInst.instanceMatrix.needsUpdate = true;
      this.cityWindowGlowInst.visible = false;
      this._freezeStatic(this.cityWindowGlowInst);
      this.scene.add(this.cityWindowGlowInst);
    }

    // 合批提交全城商铺门头外壳、金属雨檐与 12 类发光门头/挑出灯箱（~2,000 个独立 Mesh 压至 ≤26 次合批绘制）
    const signUnitBox = new THREE.BoxGeometry(1, 1, 1);
    const signUnitPlane = new THREE.PlaneGeometry(1, 1);
    const addSignBatch = (geo, mat, matrices) => {
      if (!matrices.length) return;
      const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
      matrices.forEach((m, idx) => inst.setMatrixAt(idx, m));
      inst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(inst);
      this.scene.add(inst);
    };
    addSignBatch(signUnitBox, signCaseMat, signCaseMatrices);
    addSignBatch(signUnitBox, signTrimMat, signTrimMatrices);
    shopFaceMatrices.forEach((mats, idx) => addSignBatch(signUnitPlane, shopSignMats[idx], mats));
    shopBladeMatrices.forEach((mats, idx) => addSignBatch(signUnitPlane, shopBladeMats[idx], mats));

    // 外环生态林带与 760m 热带椰风海岸大道（严格避让所有外环联络道、主干道路口与海滩坡道入口）
    const beachOpenings = [-240, -180, -90, 0, 60, 120, 240];
    for (let p = -372; p <= 372; p += 24) {
      if (![-180, 0, 180, 360].some((cx) => Math.abs(p - cx) < 13)) {
        this._addLayeredTree(p, -380);
        this._addLayeredTree(p, 380);
      }
      if (![-180, 0, 180].some((cz) => Math.abs(p - cz) < 13)) {
        this._addLayeredTree(-380, p);
      }
      if (
        !ROAD_COORDS.some((rc) => Math.abs(p - rc) < 12) &&
        !beachOpenings.some((oz) => Math.abs(p - oz) < 13)
      ) {
        this._addPalmTree(377.5, p);
      }
      if (
        Math.abs(p) % 48 === 0 &&
        !ROAD_COORDS.some((rc) => Math.abs(p + 8 - rc) < 12)
      ) {
        this._addPalmTree(349.5, p + 8);
      }
    }
  }

  _buildDistrictLandmarks() {
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.42, roughness: 0.2 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.28 });
    const glassHall = this.texLib.createPBRMaterial('Facade005', 3.5, 1.2, {
      color: 0xbfe6ff,
      metalness: 0.65,
      roughness: 0.14,
      envMapIntensity: 1.3,
    });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const airGroup = new THREE.Group();
    airGroup.position.set(-150, 0, -384);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(46, 0.6, 24), darkSteel);
    plinth.position.set(0, 0.3, 1);
    airGroup.add(plinth);

    const hall = new THREE.Mesh(new THREE.BoxGeometry(36, 10.6, 15.5), glassHall);
    hall.position.y = 5.6;
    hall.castShadow = true;
    airGroup.add(hall);

    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(48, 0.85, 24), wingMat);
    mainWing.position.set(0, 11.7, 2.5);
    mainWing.rotation.x = -0.09;
    airGroup.add(mainWing);

    const upperWing = new THREE.Mesh(new THREE.BoxGeometry(34, 0.55, 14), wingMat);
    upperWing.position.set(0, 13.0, 0.5);
    upperWing.rotation.x = -0.05;
    airGroup.add(upperWing);

    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(46.5, 0.22, 0.24), cyanGlow);
    ledStrip.position.set(0, 10.65, 14.1);
    airGroup.add(ledStrip);

    [-16, -8, 0, 8, 16].forEach((px) => {
      const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 10.6, 8), wingMat);
      strutL.position.set(px - 0.6, 5.4, 10.4);
      strutL.rotation.z = 0.14;
      airGroup.add(strutL);
      const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 10.6, 8), wingMat);
      strutR.position.set(px + 0.6, 5.4, 10.4);
      strutR.rotation.z = -0.14;
      airGroup.add(strutR);
    });

    const airSign = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 2.9),
      new THREE.MeshBasicMaterial({
        map: this._makeSignTexture('#0369a1', '#e0f2fe', ['空港快线城市航站楼', 'AIRPORT EXPRESS TERMINAL'], 512, 112),
      })
    );
    airSign.position.set(0, 14.3, 10.8);
    airGroup.add(airSign);
    this._freezeStatic(airGroup);
    this._getChunkGroup(-150, -384).add(airGroup);
  }

  // 环城外环自然风景带（西环红枫花海 · 北环云杉星空 · 南环翡翠大湖露营带）
  _buildOuterScenicRing() {
    const dummy = new THREE.Object3D();
    const outerRoadMatV = this.texLib.createPBRMaterial('clean_asphalt', 3.2, 226, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const outerRoadMatH = this.texLib.createPBRMaterial('clean_asphalt', 190, 3.2, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const connRoadMatH = this.texLib.createPBRMaterial('clean_asphalt', 40, 3.2, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const connRoadMatV = this.texLib.createPBRMaterial('clean_asphalt', 3.2, 40, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.rainRoadMats.push(outerRoadMatV, outerRoadMatH, connRoadMatH, connRoadMatV);

    const outerSwMatV = this.texLib.createPBRMaterial('square_concrete_pavers', 5, 270, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const outerSwMatH = this.texLib.createPBRMaterial('square_concrete_pavers', 226, 5, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
    });
    const connSwMatH = this.texLib.createPBRMaterial('square_concrete_pavers', 48, 5, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
    });
    const connSwMatV = this.texLib.createPBRMaterial('square_concrete_pavers', 5, 48, {
      color: 0xe2eef8,
      normalScale: new THREE.Vector2(0.75, 0.75),
      envMapIntensity: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const addRoadSeg = (cx, cz, len, isHoriz) => {
      const swMat = isHoriz
        ? (len > 400 ? outerSwMatH : connSwMatH)
        : (len > 400 ? outerSwMatV : connSwMatV);
      const rdMat = isHoriz
        ? (len > 400 ? outerRoadMatH : connRoadMatH)
        : (len > 400 ? outerRoadMatV : connRoadMatV);

      const sw = new THREE.Mesh(
        new THREE.BoxGeometry(isHoriz ? len : ROAD_WIDTH + 4.4, isHoriz ? 0.10 : 0.11, isHoriz ? ROAD_WIDTH + 4.4 : len),
        swMat
      );
      sw.position.set(cx, isHoriz ? 0.05 : 0.058, cz);
      sw.receiveShadow = true;
      this._freezeStatic(sw);
      this.scene.add(sw);

      const rd = new THREE.Mesh(
        new THREE.PlaneGeometry(isHoriz ? len : ROAD_WIDTH, isHoriz ? ROAD_WIDTH : len),
        rdMat
      );
      rd.rotation.x = -Math.PI / 2;
      rd.position.set(cx, isHoriz ? 0.13 : 0.14, cz);
      rd.receiveShadow = true;
      this._freezeStatic(rd);
      this.scene.add(rd);
    };

    // 1. 外环主干公路 + 11 条主城联络道
    addRoadSeg(-540, 0, 1094, false);
    addRoadSeg(-90, -540, 914, true);
    addRoadSeg(-90, 540, 914, true);
    [-180, 0, 180].forEach((cz) => addRoadSeg(-450, cz, 194, true));
    [-180, 0, 180, 360].forEach((cx) => {
      addRoadSeg(cx, -450, 194, false);
      addRoadSeg(cx, 450, 194, false);
    });

    // 外环黄色虚线中线（InstancedMesh 合批）
    const dashMatrices = [];
    const pushDash = (x, z, horiz) => {
      dummy.position.set(x, 0.155, z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(horiz ? 4.6 : 0.24, horiz ? 0.24 : 4.6, 1);
      dummy.updateMatrix();
      dashMatrices.push(dummy.matrix.clone());
    };
    for (let z = -530; z <= 530; z += 14) {
      if (Math.abs(z + 180) < 10 || Math.abs(z) < 10 || Math.abs(z - 180) < 10) continue;
      pushDash(-540, z, false);
    }
    for (let x = -530; x <= 350; x += 14) {
      if ([-180, 0, 180, 360].some((cx) => Math.abs(x - cx) < 10)) continue;
      pushDash(x, -540, true);
      pushDash(x, 540, true);
    }
    const dashInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      }),
      dashMatrices.length
    );
    dashMatrices.forEach((m, i) => dashInst.setMatrixAt(i, m));
    dashInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(dashInst);
    this.scene.add(dashInst);

    // 2. 南环：镜面翡翠大湖 + 湖心木栈桥 + 露营营地
    const lakeShore = new THREE.Mesh(
      new THREE.PlaneGeometry(356, 130),
      new THREE.MeshStandardMaterial({ color: 0xd6c7a1, roughness: 0.9 })
    );
    lakeShore.rotation.x = -Math.PI / 2;
    lakeShore.position.set(25, 0.04, 458);
    this._freezeStatic(lakeShore);
    this._getChunkGroup(25, 458).add(lakeShore);

    const bigLake = new THREE.Mesh(new THREE.PlaneGeometry(340, 115), this.waterMat);
    bigLake.rotation.x = -Math.PI / 2;
    bigLake.position.set(25, 0.09, 458);
    this._freezeStatic(bigLake);
    this._getChunkGroup(25, 458).add(bigLake);

    const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 78), woodDeckMat);
    pier.position.set(30, 0.22, 493.5);
    this._freezeStatic(pier);
    this._getChunkGroup(30, 493.5).add(pier);

    const pavilionGrp = new THREE.Group();
    pavilionGrp.position.set(30, 0.34, 456);
    const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 }));
    pavRoof.position.y = 3.4;
    pavilionGrp.add(pavRoof);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 8), woodDeckMat);
      pillar.position.set(Math.cos(a) * 2.5, 1.3, Math.sin(a) * 2.5);
      pavilionGrp.add(pillar);
    }
    const pavLight = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    pavLight.position.y = 2.45;
    pavilionGrp.add(pavLight);
    this._freezeStatic(pavilionGrp);
    this._getChunkGroup(30, 456).add(pavilionGrp);

    const tentColors = [0xf59e0b, 0x38bdf8, 0x34d399, 0xfb7185];
    const campChunk = this._getChunkGroup(245, 500);
    [[-16, -8], [-4, -12], [12, -6], [18, 8]].forEach(([ox, oz], idx) => {
      const tent = new THREE.Mesh(
        new THREE.ConeGeometry(2.4, 2.1, 4),
        new THREE.MeshStandardMaterial({ color: tentColors[idx % tentColors.length], roughness: 0.68 })
      );
      tent.position.set(245 + ox, 1.05, 498 + oz);
      tent.rotation.y = Math.PI / 4 + idx * 0.4;
      this._freezeStatic(tent);
      campChunk.add(tent);
    });
    const campfire = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    campfire.position.set(245, 0.32, 502);
    campChunk.add(campfire);

    // 3. 西环：红枫林谷 + 薰衣草油菜花海 + 双大风车
    const maplePad = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 76),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.92 })
    );
    maplePad.rotation.x = -Math.PI / 2;
    maplePad.position.set(-502, 0.04, -180);
    this._freezeStatic(maplePad);
    this._getChunkGroup(-502, -180).add(maplePad);

    const flowerPad = new THREE.Mesh(
      new THREE.PlaneGeometry(66, 82),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.9 })
    );
    flowerPad.rotation.x = -Math.PI / 2;
    flowerPad.position.set(-500, 0.04, 180);
    this._freezeStatic(flowerPad);
    this._getChunkGroup(-500, 180).add(flowerPad);

    const spawnWindmill = (wx, wz, rotY) => {
      const wg = new THREE.Group();
      wg.position.set(wx, 0, wz);
      wg.rotation.y = rotY;
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 2.5, 13.5, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
      );
      tower.position.y = 6.75;
      wg.add(tower);
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(1.65, 2.2, 10),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
      );
      cap.position.y = 14.5;
      wg.add(cap);
      const hub = new THREE.Group();
      hub.position.set(0, 12.2, 1.5);
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 5.8, 0.14), bladeMat);
        arm.position.set(Math.cos((i * Math.PI) / 2) * 2.9, Math.sin((i * Math.PI) / 2) * 2.9, 0);
        arm.rotation.z = (i * Math.PI) / 2 + Math.PI / 2;
        hub.add(arm);
      }
      this.windmillBlades.push({ mesh: hub, speed: 0.52 });
      wg.add(hub);
      this._getChunkGroup(wx, wz).add(wg);
    };
    spawnWindmill(-472, 150, 0.4);
    spawnWindmill(-582, 215, 0.9);

    // 4. 北环：溪谷石桥 + 星空观景木平台
    const creek = new THREE.Mesh(new THREE.PlaneGeometry(380, 16), this.waterMat);
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(-180, 0.08, -462);
    this._freezeStatic(creek);
    this._getChunkGroup(-180, -462).add(creek);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    [-8.5, 8.5].forEach((ox) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.15, 22), stoneMat);
      rail.position.set(-180 + ox, 0.6, -462);
      this._freezeStatic(rail);
      this._getChunkGroup(-180, -462).add(rail);
    });

    const starDeck = new THREE.Mesh(new THREE.BoxGeometry(44, 0.28, 30), woodDeckMat);
    starDeck.position.set(122, 0.16, -504);
    this._freezeStatic(starDeck);
    const starChunk = this._getChunkGroup(122, -504);
    starChunk.add(starDeck);
    const scopeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 1.5, 8), stoneMat);
    scopeBase.position.set(122, 1.0, -496);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 }));
    scopeTube.position.set(122, 1.85, -496);
    scopeTube.rotation.x = -0.58;
    starChunk.add(scopeBase, scopeTube);

    // 5. 批量合批自然植被（树干 + 三色树冠 + 花丛 + 远山剪影），极低 Draw Call
    const trunkMats = [];
    const pineCanopies = [];
    const mapleCanopies = [];
    const ginkgoCanopies = [];
    const flowerSpots = [];
    let seed = 4219;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const pushTree = (tx, tz, type, sc = 1) => {
      trunkMats.push({ x: tx, z: tz, s: sc });
      const item = { x: tx, z: tz, s: sc };
      if (type === 'maple') mapleCanopies.push(item);
      else if (type === 'ginkgo') ginkgoCanopies.push(item);
      else pineCanopies.push(item);
    };

    for (let i = 0; i < 165; i++) {
      const tx = -640 + rnd() * 240;
      const tz = -520 + rnd() * 1040;
      if (Math.abs(tx + 540) < 16 || Math.abs(tz + 360) < 16 || Math.abs(tz + 180) < 26 || Math.abs(tz) < 16 || Math.abs(tz - 180) < 26 || Math.abs(tz - 360) < 16) continue;
      if (tx > -525 && tx < -455 && tz > 130 && tz < 230) continue;
      pushTree(tx, tz, i % 3 === 0 ? 'ginkgo' : 'maple', 0.85 + rnd() * 0.6);
    }
    for (let i = 0; i < 190; i++) {
      const tx = -550 + rnd() * 900;
      const tz = -635 + rnd() * 240;
      if (Math.abs(tz + 540) < 16 || Math.abs(tx + 540) < 16 || [-360, -180, 0, 180, 360].some((cx) => Math.abs(tx - cx) < 16)) continue;
      if (Math.abs(tz + 462) < 14 && tx > -370 && tx < 10) continue;
      if (tx > 88 && tx < 158 && tz > -530 && tz < -480) continue;
      pushTree(tx, tz, 'pine', 0.95 + rnd() * 0.7);
    }
    for (let i = 0; i < 110; i++) {
      const tx = -520 + rnd() * 870;
      const tz = 395 + rnd() * 225;
      if (Math.abs(tz - 540) < 16 || Math.abs(tx + 540) < 16 || [-360, -180, 0, 180, 360].some((cx) => Math.abs(tx - cx) < 16)) continue;
      if (tx > -155 && tx < 205 && tz > 392 && tz < 524) continue;
      if (tx > 205 && tx < 285 && tz > 470 && tz < 530) continue;
      pushTree(tx, tz, i % 4 === 0 ? 'ginkgo' : 'pine', 0.85 + rnd() * 0.55);
    }
    for (let i = 0; i < 140; i++) {
      const fx = -526 + (i % 10) * 6.2;
      const fz = 142 + Math.floor(i / 10) * 5.6;
      if (Math.abs(fz - 180) < 11) continue;
      flowerSpots.push({ x: fx, z: fz, s: 0.8 + rnd() * 0.5 });
    }

    const buildBatch = (items, geo, mat, yBase, yScale = 1) => {
      if (!items.length) return;
      const inst = new THREE.InstancedMesh(geo, mat, items.length);
      items.forEach((it, idx) => {
        dummy.position.set(it.x, yBase * it.s, it.z);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.scale.set(it.s, it.s * yScale, it.s);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(inst);
      this.scene.add(inst);
    };

    buildBatch(trunkMats, new THREE.CylinderGeometry(0.24, 0.36, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }), 1.6);
    buildBatch(pineCanopies, new THREE.ConeGeometry(2.3, 6.2, 7), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }), 5.4);
    buildBatch(mapleCanopies, new THREE.DodecahedronGeometry(2.3, 0), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.82 }), 4.6);
    buildBatch(ginkgoCanopies, new THREE.DodecahedronGeometry(2.2, 0), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 }), 4.5);
    buildBatch(flowerSpots, new THREE.BoxGeometry(2.6, 0.55, 2.6), new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.88 }), 0.28);

    const peakSpots = [];
    for (let i = 0; i < 16; i++) peakSpots.push({ x: -760 - (i % 3) * 28, z: -640 + i * 86, s: 1 + (i % 4) * 0.35 });
    for (let i = 0; i < 14; i++) peakSpots.push({ x: -620 + i * 80, z: -760 - (i % 2) * 30, s: 1.05 + (i % 3) * 0.35 });
    for (let i = 0; i < 14; i++) peakSpots.push({ x: -620 + i * 80, z: 760 + (i % 2) * 30, s: 0.95 + (i % 3) * 0.35 });
    buildBatch(
      peakSpots,
      new THREE.ConeGeometry(46, 54, 6),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.96 }),
      24
    );
  }

  // 可驾驶 180m 双塔斜拉「晴空跨海大桥」+ 离岸度假新片区「海湾星月岛」
  _buildCrossSeaBridgeAndIsland() {
    const bridgeChunk = this._getChunkGroup(450, 0);
    const whiteConcrete = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.12 });
    const bridgeRailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.45 });
    const cableMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const cyanLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const dummy = new THREE.Object3D();

    const bridgeSpan = BRIDGE_CONFIG.endX - BRIDGE_CONFIG.startX + 16; // 196m 覆盖两岸引桥
    const bridgeMidX = (BRIDGE_CONFIG.startX + BRIDGE_CONFIG.endX) * 0.5;

    // 1. 跨海大桥主梁与双向沥青行车道（与主城、星月岛路面拉开垂直间距防 Z-fighting）
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(bridgeSpan, 0.36, ROAD_WIDTH + 3.6), whiteConcrete);
    deckBase.position.set(bridgeMidX, -0.06, 0);
    deckBase.receiveShadow = true;
    this._freezeStatic(deckBase);
    bridgeChunk.add(deckBase);

    const bridgeRoadMat = this.texLib.createPBRMaterial('clean_asphalt', 42, 3.2, {
      color: 0xdbe4ee,
      normalScale: new THREE.Vector2(0.9, 0.9),
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.rainRoadMats.push(bridgeRoadMat);
    const bridgeRoad = new THREE.Mesh(new THREE.PlaneGeometry(bridgeSpan, ROAD_WIDTH), bridgeRoadMat);
    bridgeRoad.rotation.x = -Math.PI / 2;
    bridgeRoad.position.set(bridgeMidX, 0.146, 0);
    bridgeRoad.receiveShadow = true;
    this._freezeStatic(bridgeRoad);
    bridgeChunk.add(bridgeRoad);

    // 两侧防撞混凝土护栏 + 霓虹轮廓灯带 + 物理空气墙（精准止于两岸滨海路外缘 x=368..532，绝不横穿南北向公路）
    const curbLen = BRIDGE_CONFIG.endX - BRIDGE_CONFIG.startX - 16;
    [-1, 1].forEach((side) => {
      const rz = side * (BRIDGE_CONFIG.halfWidth + 0.55);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(curbLen, 0.95, 0.72), bridgeRailMat);
      curb.position.set(bridgeMidX, 0.52, rz);
      this._freezeStatic(curb);
      bridgeChunk.add(curb);

      const led = new THREE.Mesh(new THREE.BoxGeometry(curbLen - 2, 0.12, 0.12), cyanLedMat);
      led.position.set(bridgeMidX, 0.98, side * (BRIDGE_CONFIG.halfWidth + 0.16));
      this._freezeStatic(led);
      bridgeChunk.add(led);

      this.colliders.push({
        minX: BRIDGE_CONFIG.startX + 8,
        maxX: BRIDGE_CONFIG.endX - 8,
        minZ: rz - 0.55,
        maxZ: rz + 0.55,
      });
    });

    // 桥面黄色虚线
    const bridgeDashMatrices = [];
    for (let bx = BRIDGE_CONFIG.startX + 10; bx <= BRIDGE_CONFIG.endX - 10; bx += 12) {
      dummy.position.set(bx, 0.159, 0);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(4.8, 0.25, 1);
      dummy.updateMatrix();
      bridgeDashMatrices.push(dummy.matrix.clone());
    }
    const bridgeDashInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      }),
      bridgeDashMatrices.length
    );
    bridgeDashMatrices.forEach((m, i) => bridgeDashInst.setMatrixAt(i, m));
    bridgeDashInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(bridgeDashInst);
    bridgeChunk.add(bridgeDashInst);

    // 双主塔斜拉索结构（x=415 与 x=485）
    [415, 485].forEach((tx) => {
      const pylonGroup = new THREE.Group();
      pylonGroup.position.set(tx, 0, 0);
      [-8.4, 8.4].forEach((tz) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 56, 2.2), whiteConcrete);
        tower.position.set(0, 26, tz);
        pylonGroup.add(tower);
      });
      const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 18.8), whiteConcrete);
      upperBeam.position.set(0, 44, 0);
      pylonGroup.add(upperBeam);
      const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 18.4), whiteConcrete);
      lowerBeam.position.set(0, 14, 0);
      pylonGroup.add(lowerBeam);

      // 斜拉钢缆（前后对称 4 对）
      [-1, 1].forEach((dirX) => {
        for (let s = 1; s <= 4; s++) {
          [-8.0, 8.0].forEach((tz) => {
            const spanX = s * 11.5;
            const topY = 46 - s * 2.2;
            const len = Math.hypot(spanX, topY - 1.0);
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 6), cableMat);
            cable.position.set(dirX * spanX * 0.5, (topY + 1.0) * 0.5, tz);
            cable.rotation.z = dirX * Math.atan2(spanX, topY - 1.0);
            pylonGroup.add(cable);
          });
        }
      });

      this._freezeStatic(pylonGroup);
      this.scene.add(pylonGroup); // 主塔常驻远景可见，提升跨海视觉地标感
    });

    // 桥头龙门标识牌
    const bridgeSignTex = this._makeSignTexture('#0369a1', '#e0f2fe', ['晴空跨海大桥 · 海湾星月岛 →', 'QINGKONG SEA-CROSSING BRIDGE'], 512, 128);
    const bridgeSignMat = new THREE.MeshBasicMaterial({ map: bridgeSignTex });
    const bGate = new THREE.Group();
    bGate.position.set(374, 0, 0);
    bGate.rotation.y = -Math.PI / 2;
    const bBoard = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 2.5), bridgeSignMat);
    bBoard.position.set(0, 6.4, 0);
    bGate.add(bBoard);
    const bBoardBack = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 2.5), bridgeSignMat);
    bBoardBack.position.set(0, 6.4, -0.12);
    bBoardBack.rotation.y = Math.PI;
    bGate.add(bBoardBack);
    [-8.2, 8.2].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 6.8, 8), bridgeRailMat);
      col.position.set(px, 3.4, 0);
      bGate.add(col);
    });
    this._freezeStatic(bGate);
    bridgeChunk.add(bGate);

    // 2. 离岸新片区「海湾星月岛」（x: 526..674, z: -134..134，分层错开高度消除共面闪烁）
    const islandSand = new THREE.Mesh(
      new THREE.BoxGeometry(176, 0.10, 296),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
    );
    islandSand.position.set(600, 0.03, 0);
    this._freezeStatic(islandSand);
    this.scene.add(islandSand);

    const islandGrassMat = this.texLib.createPBRMaterial('Grass001', 26, 44, {
      color: 0xbef264,
      envMapIntensity: 0.55,
    });
    const islandLand = new THREE.Mesh(new THREE.BoxGeometry(148, 0.10, 268), islandGrassMat);
    islandLand.position.set(600, 0.045, 0);
    islandLand.receiveShadow = true;
    this._freezeStatic(islandLand);
    this.scene.add(islandLand);

    // 星月岛 3纵 × 5横 环岛滨海路网
    const islRoadMatH = this.texLib.createPBRMaterial('clean_asphalt', 32, 3.2, {
      color: 0xdbe4ee,
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const islRoadMatV = this.texLib.createPBRMaterial('clean_asphalt', 3.2, 54, {
      color: 0xdbe4ee,
      envMapIntensity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.rainRoadMats.push(islRoadMatH, islRoadMatV);
    const islSwMatH = this.texLib.createPBRMaterial('square_concrete_pavers', 36, 5, {
      color: 0xe2eef8,
      envMapIntensity: 0.6,
    });
    const islSwMatV = this.texLib.createPBRMaterial('square_concrete_pavers', 5, 62, {
      color: 0xe2eef8,
      envMapIntensity: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    ISLAND_Z_COORDS.forEach((iz) => {
      const swH = new THREE.Mesh(new THREE.BoxGeometry(144, 0.11, ROAD_WIDTH + 4.8), islSwMatH);
      swH.position.set(600, 0.055, iz);
      this._freezeStatic(swH);
      this.scene.add(swH);

      const rdH = new THREE.Mesh(new THREE.PlaneGeometry(144, ROAD_WIDTH), islRoadMatH);
      rdH.rotation.x = -Math.PI / 2;
      rdH.position.set(600, 0.132, iz);
      rdH.receiveShadow = true;
      this._freezeStatic(rdH);
      this.scene.add(rdH);
    });

    ISLAND_X_COORDS.forEach((ix) => {
      const swV = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 4.8, 0.11, 260), islSwMatV);
      swV.position.set(ix, 0.064, 0);
      this._freezeStatic(swV);
      this.scene.add(swV);

      const rdV = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 260), islRoadMatV);
      rdV.rotation.x = -Math.PI / 2;
      rdV.position.set(ix, 0.141, 0);
      rdV.receiveShadow = true;
      this._freezeStatic(rdV);
      this.scene.add(rdV);
    });

    // 星月岛 8 大度假街坊：圣托里尼蓝白圆顶教堂、悬崖灯塔、半山无边泳池庄园、海景广场
    this._buildSantoriniPlazaBlock(570, -30);
    this._buildParkBlock(570, 30);
    this._buildVillaBlock(630, 30);
    this._buildVillaBlock(630, 90);
    this._buildVillaBlock(570, 90);
    this._buildVillaBlock(570, -90);
    this._buildVillaBlock(630, -30);

    // 星月岛标志性悬崖灯塔 (630, -90)
    const lhChunk = this._getChunkGroup(630, -90);
    const lhGroup = new THREE.Group();
    lhGroup.position.set(630, 0.14, -90);
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.5, 1.4, 16), whiteConcrete);
    lhBase.position.y = 0.7;
    lhGroup.add(lhBase);
    const lhRed = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4 - s * 0.32, 3.7 - s * 0.32, 4.6, 14),
        s % 2 === 0 ? whiteConcrete : lhRed
      );
      seg.position.y = 3.6 + s * 4.5;
      lhGroup.add(seg);
    }
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.1, 3.2, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lantern.position.y = 25.4;
    lhGroup.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 12), lhRed);
    cap.position.y = 28.0;
    lhGroup.add(cap);
    this._freezeStatic(lhGroup);
    lhChunk.add(lhGroup);

    // 灯塔旋转暖光光束
    const beamPivot = new THREE.Group();
    beamPivot.position.set(630, 25.5, -90);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamCone = new THREE.Mesh(new THREE.ConeGeometry(5.5, 42, 12, 1, true), beamMat);
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 21;
    beamPivot.add(beamCone);
    this.scene.add(beamPivot);
    this.lighthouseBeam = beamPivot;

    this.colliders.push({ type: 'circle', cx: 630, cz: -90, radius: 9.2 });

    // 环岛椰林点缀（严格避让星月岛纵横公路端口）
    for (let iz = -126; iz <= 126; iz += 28) {
      if (ISLAND_Z_COORDS.some((rz) => Math.abs(iz - rz) < 11.5)) continue;
      this._addPalmTree(675, iz);
      if (Math.abs(iz) > 16) this._addPalmTree(525, iz);
    }
    for (let ix = 540; ix <= 660; ix += 24) {
      if (ISLAND_X_COORDS.some((rx) => Math.abs(ix - rx) < 11.5)) continue;
      this._addPalmTree(ix, -135);
      this._addPalmTree(ix, 135);
    }

    // 星月岛特色商业落点（海岛手冲咖啡 + 星月海鲜排档）
    this.shops.push(
      {
        id: `shop_${this.shops.length + 1}`,
        name: '星月海风手冲咖啡',
        sub: 'ISLAND ROASTERY · 海景特调',
        badge: '咖',
        kind: 'coffee',
        district: '海湾星月岛',
        actionLabel: '喝杯海盐冰拿铁提神',
        energyGain: 54,
        healthGain: 18,
        repairGain: 0,
        cost: 18,
        x: 590,
        z: -48,
        curbX: 595.65,
        curbZ: -48,
      },
      {
        id: `shop_${this.shops.length + 2}`,
        name: '星月福彩海景驿站',
        sub: 'ISLAND LOTTO · 幸运刮刮乐',
        badge: '彩',
        kind: 'lottery',
        district: '海湾星月岛',
        actionLabel: '买张海岛幸运刮刮乐',
        energyGain: 0,
        healthGain: 0,
        repairGain: 0,
        cost: 15,
        x: 590,
        z: 48,
        curbX: 595.65,
        curbZ: 48,
      }
    );
  }

  // 自然场景 A：向日葵风车花海 & 薰衣草田（InstancedMesh 批处理花海 + 动态旋转风车）
  _buildSunflowerMeadowBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const staticG = new THREE.Group();
    staticG.position.set(bx, 0, bz);

    const meadowMat = this.texLib.createPBRMaterial('Grass001', 9, 9, { color: 0xbef264, envMapIntensity: 0.55 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.22, 40.5), meadowMat);
    base.position.y = 0.11;
    base.receiveShadow = true;
    staticG.add(base);

    // 柔和草丘与田间土路
    const moundMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.9 });
    const mound = new THREE.Mesh(new THREE.SphereGeometry(13.5, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), moundMat);
    mound.scale.set(1.05, 0.28, 1.05);
    mound.position.set(-7.5, -0.3, -7.5);
    staticG.add(mound);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6b588, roughness: 0.92 });
    const pathA = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 36), pathMat);
    pathA.position.set(2.5, 0.23, 0);
    staticG.add(pathA);
    const pathB = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 3.0), pathMat);
    pathB.position.set(-7.5, 0.23, 6.5);
    staticG.add(pathB);

    // 田园原木围栏（InstancedMesh 合批）
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const fencePostCoords = [];
    for (let p = -18; p <= 18; p += 4.5) {
      if (Math.abs(p - 2.5) > 3.2) {
        fencePostCoords.push([p, 18.4], [p, -18.4]);
      }
      if (Math.abs(p - 6.5) > 3.0) {
        fencePostCoords.push([-18.4, p], [18.4, p]);
      }
    }
    const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), woodMat, fencePostCoords.length);
    const dummy = new THREE.Object3D();
    fencePostCoords.forEach(([px, pz], i) => {
      dummy.position.set(px, 0.72, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    staticG.add(postInst);

    // 荷兰风车塔身（静态冻结）
    const millX = -7.5;
    const millZ = -7.5;
    const millWallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
    const millRoofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
    const millBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.3, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }));
    millBase.position.set(millX, 2.2, millZ);
    staticG.add(millBase);
    const millTower = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.5, 9.2, 12), millWallMat);
    millTower.position.set(millX, 7.2, millZ);
    staticG.add(millTower);
    const millCap = new THREE.Mesh(new THREE.ConeGeometry(2.7, 3.1, 12), millRoofMat);
    millCap.position.set(millX, 13.3, millZ);
    staticG.add(millCap);
    const millDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.25), woodMat);
    millDoor.position.set(millX, 3.2, millZ + 3.6);
    staticG.add(millDoor);

    // 向日葵花海（InstancedMesh：花茎 + 棕色花盘 + 金黄花瓣）
    const sunCoords = [];
    let sd = 131;
    const rNext = () => {
      sd = (sd * 16807) % 2147483647;
      return (sd - 1) / 2147483646;
    };
    const sunZones = [
      { minX: 5.2, maxX: 17.2, minZ: -17.0, maxZ: 17.0 },
      { minX: -17.0, maxX: -0.2, minZ: 9.0, maxZ: 17.0 },
    ];
    for (const z of sunZones) {
      for (let sx = z.minX; sx <= z.maxX; sx += 1.65) {
        for (let sz = z.minZ; sz <= z.maxZ; sz += 1.65) {
          sunCoords.push({
            x: sx + (rNext() - 0.5) * 0.75,
            z: sz + (rNext() - 0.5) * 0.75,
            h: 1.05 + rNext() * 0.55,
            ry: rNext() * Math.PI * 2,
          });
        }
      }
    }
    const stemInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.05, 0.06, 1.0, 5),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }),
      sunCoords.length
    );
    const petalInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 }),
      sunCoords.length
    );
    const centerInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.1, 7),
      new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.85 }),
      sunCoords.length
    );
    sunCoords.forEach((f, i) => {
      dummy.position.set(f.x, 0.22 + f.h * 0.5, f.z);
      dummy.rotation.set(0, f.ry, 0);
      dummy.scale.set(1, f.h, 1);
      dummy.updateMatrix();
      stemInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(f.x, 0.24 + f.h, f.z);
      dummy.rotation.set(Math.PI * 0.38, f.ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      petalInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(f.x, 0.26 + f.h, f.z);
      dummy.updateMatrix();
      centerInst.setMatrixAt(i, dummy.matrix);
    });
    stemInst.instanceMatrix.needsUpdate = true;
    petalInst.instanceMatrix.needsUpdate = true;
    centerInst.instanceMatrix.needsUpdate = true;
    staticG.add(stemInst, petalInst, centerInst);

    // 紫色薰衣草条带（InstancedMesh）
    const lavCoords = [];
    for (let lx = -16.8; lx <= -0.5; lx += 1.25) {
      for (let lz = 0.8; lz <= 4.2; lz += 0.95) {
        lavCoords.push([lx + (rNext() - 0.5) * 0.35, lz + (rNext() - 0.5) * 0.3, 0.65 + rNext() * 0.4]);
      }
    }
    const lavInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.24, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.7 }),
      lavCoords.length
    );
    lavCoords.forEach(([lx, lz, sc], i) => {
      dummy.position.set(lx, 0.22 + sc * 0.4, lz);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      lavInst.setMatrixAt(i, dummy.matrix);
    });
    lavInst.instanceMatrix.needsUpdate = true;
    staticG.add(lavInst);

    this._freezeStatic(staticG);
    chunk.add(staticG);

    // 动态风车四叶转子（独立挂载，不冻结矩阵）
    const rotor = new THREE.Group();
    rotor.position.set(bx + millX, 11.4, bz + millZ + 2.55);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.65, 10), woodMat);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.14), woodMat);
      spar.position.y = 3.1;
      arm.add(spar);
      const sail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.9, 0.05), sailMat);
      sail.position.set(0.62, 3.55, 0.04);
      arm.add(sail);
      rotor.add(arm);
    }
    chunk.add(rotor);
    this.windmillBlades.push({ mesh: rotor, speed: 0.55 });

    this.colliders.push({ type: 'circle', cx: bx + millX, cz: bz + millZ, radius: 5.0 });
  }

  // 自然场景 B：翠竹飞瀑溪谷 & 观瀑木栈台（青苔岩壁 + 动态飞瀑水幕 + InstancedMesh 翠竹林）
  _buildWaterfallBambooBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const staticG = new THREE.Group();
    staticG.position.set(bx, 0, bz);

    const mossMat = this.texLib.createPBRMaterial('Grass001', 8, 8, { color: 0x86efac, envMapIntensity: 0.5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.22, 40.5), mossMat);
    base.position.y = 0.11;
    base.receiveShadow = true;
    staticG.add(base);

    // 碧蓝瀑布深潭
    const poolRim = new THREE.Mesh(
      new THREE.CylinderGeometry(12.2, 12.8, 0.34, 24),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
    );
    poolRim.position.set(0, 0.19, 2.5);
    staticG.add(poolRim);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(11.3, 11.3, 0.38, 24), this.waterMat);
    pool.position.set(0, 0.21, 2.5);
    staticG.add(pool);

    // 层叠青苔岩壁山体（背靠北侧 z = -10）
    const rockMatDark = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, flatShading: true });
    const rockMatMoss = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.9, flatShading: true });
    const cliffSpecs = [
      [0, 6.2, -11.2, 7.6, 7.2, 5.4, 0],
      [-7.2, 4.4, -10.4, 5.5, 5.2, 4.6, 0],
      [7.4, 4.8, -10.2, 5.8, 5.6, 4.8, 0],
      [-11.8, 2.4, -6.2, 4.2, 3.0, 4.0, 1],
      [11.6, 2.6, -5.8, 4.4, 3.2, 4.2, 1],
      [0, 11.4, -12.0, 6.2, 2.2, 4.2, 1],
      [-5.8, 8.6, -11.4, 4.5, 1.8, 3.6, 1],
      [6.0, 9.0, -11.2, 4.8, 1.9, 3.8, 1],
      [-9.2, 0.85, 6.4, 2.1, 1.1, 1.8, 0],
      [9.4, 0.95, 5.8, 2.3, 1.2, 1.9, 0],
    ];
    cliffSpecs.forEach(([rx, ry, rz, sx, sy, sz, mi], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), mi === 0 ? rockMatDark : rockMatMoss);
      rock.position.set(rx, ry, rz);
      rock.scale.set(sx, sy, sz);
      rock.rotation.set(idx * 0.4, idx * 0.9, 0);
      staticG.add(rock);
    });

    // 临水木栈观瀑台
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.28, 5.4), deckMat);
    deck.position.set(0, 0.56, 14.2);
    staticG.add(deck);
    [-4.8, -1.6, 1.6, 4.8].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), deckMat);
      post.position.set(px, 1.12, 11.7);
      staticG.add(post);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.12, 0.14), deckMat);
    rail.position.set(0, 1.56, 11.7);
    staticG.add(rail);

    // 翠竹林（InstancedMesh 批处理：竹竿 + 顶层翠绿竹叶）
    const bambooSpots = [];
    let bd = 277;
    const bRand = () => {
      bd = (bd * 16807) % 2147483647;
      return (bd - 1) / 2147483646;
    };
    const bambooClusters = [
      { cx: -14.8, cz: 3.5, count: 24, r: 4.5 },
      { cx: 14.8, cz: 3.5, count: 24, r: 4.5 },
      { cx: -14.2, cz: 13.5, count: 16, r: 3.8 },
      { cx: 14.2, cz: 13.5, count: 16, r: 3.8 },
      { cx: -14.5, cz: -13.5, count: 14, r: 3.6 },
      { cx: 14.5, cz: -13.5, count: 14, r: 3.6 },
    ];
    bambooClusters.forEach((cl) => {
      for (let i = 0; i < cl.count; i++) {
        const ang = bRand() * Math.PI * 2;
        const rad = Math.sqrt(bRand()) * cl.r;
        bambooSpots.push({
          x: cl.cx + Math.cos(ang) * rad,
          z: cl.cz + Math.sin(ang) * rad,
          h: 6.2 + bRand() * 4.8,
          tiltX: (bRand() - 0.5) * 0.1,
          tiltZ: (bRand() - 0.5) * 0.1,
        });
      }
    });
    const stalkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.1, 0.13, 1.0, 6),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 }),
      bambooSpots.length
    );
    const leafInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.95, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 }),
      bambooSpots.length
    );
    const dummy = new THREE.Object3D();
    bambooSpots.forEach((b, i) => {
      dummy.position.set(b.x, 0.2 + b.h * 0.5, b.z);
      dummy.rotation.set(b.tiltX, i * 0.9, b.tiltZ);
      dummy.scale.set(1, b.h, 1);
      dummy.updateMatrix();
      stalkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, 0.2 + b.h, b.z);
      dummy.scale.set(0.9 + (i % 3) * 0.18, 0.9 + (i % 2) * 0.25, 0.9 + (i % 3) * 0.18);
      dummy.updateMatrix();
      leafInst.setMatrixAt(i, dummy.matrix);
    });
    stalkInst.instanceMatrix.needsUpdate = true;
    leafInst.instanceMatrix.needsUpdate = true;
    staticG.add(stalkInst, leafInst);

    this._freezeStatic(staticG);
    chunk.add(staticG);

    // 动态飞瀑水帘 + 潭底白色水花雾环（独立挂载，不冻结矩阵）
    const fallGroup = new THREE.Group();
    fallGroup.position.set(bx, 0, bz);
    const mainFallMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
    });
    const foamFallMat = new THREE.MeshBasicMaterial({
      color: 0xf0fdfa,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
    });
    const mainFall = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 10.6), mainFallMat);
    mainFall.position.set(0, 5.5, -6.1);
    mainFall.rotation.x = -0.14;
    fallGroup.add(mainFall);

    const subFall = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 7.6), foamFallMat);
    subFall.position.set(3.2, 4.0, -6.2);
    subFall.rotation.x = -0.16;
    fallGroup.add(subFall);

    const mistRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mistRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 3.8, 22), mistRingMat);
    mistRing.rotation.x = -Math.PI / 2;
    mistRing.position.set(0.6, 0.44, -5.2);
    fallGroup.add(mistRing);
    chunk.add(fallGroup);

    this.waterfallRibbons.push({
      mainFall,
      subFall,
      mistRing,
      mistRingMat,
      mainFallMat,
      phase: (bx + bz) * 0.01,
    });

    this.colliders.push({ minX: bx - 12.2, maxX: bx + 12.2, minZ: bz - 15.8, maxZ: bz - 5.2 });
  }

  // 自然场景 C：金秋红枫山谷 & 枫叶溪桥（蜿蜒溪流 + 原木拱桥 + 红枫银杏林 + 落叶毯）
  _buildAutumnMapleValleyBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const groundMat = this.texLib.createPBRMaterial('Grass001', 8, 8, { color: 0xd9c27e, envMapIntensity: 0.5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.22, 40.5), groundMat);
    base.position.y = 0.11;
    base.receiveShadow = true;
    g.add(base);

    // 蜿蜒山谷清溪（分段贴合水体）
    const streamSegs = [
      [-13.5, -13.5, 11.5, 4.6, -0.52],
      [-4.8, -5.2, 12.5, 5.2, -0.68],
      [3.8, 3.6, 12.5, 5.0, -0.58],
      [12.8, 12.6, 11.8, 4.6, -0.45],
    ];
    streamSegs.forEach(([sx, sz, len, wid, rotY]) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.26, wid), this.waterMat);
      seg.position.set(sx, 0.16, sz);
      seg.rotation.y = rotY;
      g.add(seg);
    });

    // 溪畔青苔鹅卵石
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88, flatShading: true });
    [[-9.5, -14.2, 1.4], [-1.2, -9.2, 1.2], [7.8, -1.6, 1.5], [14.6, 7.8, 1.3], [-6.8, 1.2, 1.35], [1.8, 9.6, 1.45]].forEach(([rx, rz, sc], i) => {
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(sc, 0), stoneMat);
      boulder.scale.set(1.2, 0.62, 0.95);
      boulder.position.set(rx, 0.42, rz);
      boulder.rotation.y = i * 1.1;
      g.add(boulder);
      this.colliders.push({ type: 'circle', cx: bx + rx, cz: bz + rz, radius: sc * 0.95 });
    });

    // 原木溪谷拱桥（横跨中心溪流）
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    const bridgeG = new THREE.Group();
    bridgeG.rotation.y = Math.PI * 0.25;
    for (let i = -3; i <= 3; i++) {
      const t = i / 3;
      const yArc = 0.48 + Math.cos(t * Math.PI * 0.5) * 0.92;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 3.1), timberMat);
      plank.position.set(i * 1.35, yArc, 0);
      plank.rotation.z = -Math.sin(t * Math.PI * 0.5) * 0.2;
      bridgeG.add(plank);
      [-1.4, 1.4].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), timberMat);
        post.position.set(i * 1.35, yArc + 0.48, rz);
        bridgeG.add(post);
      });
    }
    [-1.4, 1.4].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.12, 0.14), timberMat);
      rail.position.set(0, 1.52, rz);
      bridgeG.add(rail);
    });
    g.add(bridgeG);

    // 红枫与金黄银杏林（InstancedMesh 批处理树干 + 4 色秋叶冠层）
    const treeSpecs = [
      [-14.5, 4.0, 1.2, 0], [-15.2, 13.8, 1.15, 1], [-8.4, 14.6, 1.05, 2], [-2.0, 15.2, 1.1, 3],
      [14.2, -4.5, 1.22, 0], [15.0, -13.6, 1.12, 3], [7.8, -14.8, 1.18, 1], [1.2, -15.4, 1.08, 2],
      [-14.8, -4.2, 1.05, 3], [-8.8, 8.6, 0.96, 0], [9.2, -8.4, 1.02, 2], [15.2, 3.2, 1.08, 1],
      [-3.5, -14.6, 1.0, 0], [5.4, 15.0, 1.12, 3],
    ];
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.36, 3.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }),
      treeSpecs.length
    );
    const foliageColors = [0xdc2626, 0xf97316, 0xf59e0b, 0xfacc15];
    const crownBuckets = [[], [], [], []];
    const dummy = new THREE.Object3D();
    treeSpecs.forEach(([tx, tz, sc, ci], idx) => {
      dummy.position.set(tx, 0.22 + 1.6 * sc, tz);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      [
        [0, 3.9, 0, 2.25, ci],
        [-1.35, 3.3, 0.85, 1.55, (ci + 1) % 4],
        [1.25, 3.45, -0.75, 1.6, (ci + 2) % 4],
        [0.35, 4.85, 0.4, 1.3, ci],
      ].forEach(([cx, cy, cz, r, cIdx]) => {
        dummy.position.set(tx + cx * sc, 0.22 + cy * sc, tz + cz * sc);
        dummy.rotation.set(idx * 0.3, idx * 0.7, 0);
        dummy.scale.set(r * sc, r * sc * 0.88, r * sc);
        dummy.updateMatrix();
        crownBuckets[cIdx].push(dummy.matrix.clone());
      });
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    g.add(trunkInst);

    const crownGeo = new THREE.DodecahedronGeometry(1.0, 1);
    crownBuckets.forEach((mats, cIdx) => {
      if (mats.length === 0) return;
      const inst = new THREE.InstancedMesh(
        crownGeo,
        new THREE.MeshStandardMaterial({ color: foliageColors[cIdx], roughness: 0.68 }),
        mats.length
      );
      mats.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      g.add(inst);
    });

    // 地面缤纷落叶毯（单次 InstancedMesh）
    const leafCount = 90;
    const leafInst = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.42, 6),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.85 }),
      leafCount
    );
    let ld = 389;
    const lRand = () => {
      ld = (ld * 16807) % 2147483647;
      return (ld - 1) / 2147483646;
    };
    for (let i = 0; i < leafCount; i++) {
      dummy.position.set((lRand() - 0.5) * 35, 0.245, (lRand() - 0.5) * 35);
      dummy.rotation.set(-Math.PI / 2, 0, lRand() * Math.PI * 2);
      const sc = 0.6 + lRand() * 0.9;
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      leafInst.setMatrixAt(i, dummy.matrix);
    }
    leafInst.instanceMatrix.needsUpdate = true;
    g.add(leafInst);

    this._freezeStatic(g);
    chunk.add(g);
    this.colliders.push(
      { type: 'circle', cx: bx - 14.5, cz: bz + 12.5, radius: 3.4 },
      { type: 'circle', cx: bx + 14.5, cz: bz - 12.5, radius: 3.4 }
    );
  }

  // 场景 1：樱花湖心公园 & 浪漫樱花大道（九曲红桥 + 粉白樱花林 + 睡莲池塘 + 日式石灯笼）
  _buildSakuraParkBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const lawnMat = this.texLib.createPBRMaterial('Grass001', 8, 8, { color: 0xd9f99d, envMapIntensity: 0.55 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(40, 0.22, 40), lawnMat);
    base.position.y = 0.11;
    base.receiveShadow = true;
    g.add(base);

    // 湖心碧水 + 白石护岸
    const pondRim = new THREE.Mesh(
      new THREE.CylinderGeometry(12.2, 12.6, 0.36, 28),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 })
    );
    pondRim.position.y = 0.2;
    g.add(pondRim);
    const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 0.4, 28), this.waterMat);
    pondWater.position.y = 0.21;
    g.add(pondWater);
    this.colliders.push({ type: 'circle', cx: bx, cz: bz, radius: 11.8 });

    // 朱红拱形木桥（九曲红桥）
    const redWood = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const deckWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
    for (let i = -5; i <= 5; i++) {
      const t = i / 5;
      const yArc = 0.55 + Math.cos(t * Math.PI * 0.5) * 1.45;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 3.2), deckWood);
      plank.position.set(i * 1.95, yArc, 0);
      plank.rotation.z = -Math.sin(t * Math.PI * 0.5) * 0.22;
      g.add(plank);
      [-1.5, 1.5].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), redWood);
        post.position.set(i * 1.95, yArc + 0.52, rz);
        g.add(post);
      });
    }
    [-1.5, 1.5].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.14, 0.16), redWood);
      rail.position.set(0, 2.08, rz);
      g.add(rail);
    });

    // 粉白樱花树群（圆润多层次花冠）+ 沿街樱花大道延展
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
    const sakuraMats = [
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.62 }),
    ];
    const addSakuraTree = (tx, tz, scale = 1.0, parent = g) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0.22, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.38 * scale, 3.2 * scale, 7), trunkMat);
      trunk.position.y = 1.6 * scale;
      tg.add(trunk);
      [
        [0, 3.9, 0, 2.15, 0],
        [-1.3, 3.3, 0.8, 1.45, 1],
        [1.25, 3.45, -0.7, 1.55, 2],
        [0.4, 4.7, 0.5, 1.25, 1],
      ].forEach(([cx, cy, cz, r, mi]) => {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), sakuraMats[mi]);
        crown.position.set(cx * scale, cy * scale, cz * scale);
        tg.add(crown);
      });
      parent.add(tg);
    };

    [
      [-15, -15, 1.15], [15, -15, 1.05], [-15, 15, 1.1], [15, 15, 1.2],
      [-15, 0, 0.95], [15, 0, 0.98], [0, -15.5, 1.1], [0, 15.5, 1.08],
    ].forEach(([tx, tz, sc]) => addSakuraTree(tx, tz, sc));

    // 石灯笼 + 落樱花瓣地面点缀
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
    const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [[-11.5, -3.2], [11.5, 3.2], [-3.2, 12.2], [3.2, -12.2]].forEach(([lx, lz]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.4, 6), stoneMat);
      st.position.set(lx, 0.9, lz);
      g.add(st);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), lanternGlow);
      box.position.set(lx, 1.85, lz);
      g.add(box);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.42, 6), stoneMat);
      roof.position.set(lx, 2.32, lz);
      g.add(roof);
    });

    this._freezeStatic(g);
    chunk.add(g);

    // 沿西侧樱花大道 (x=-120) 街坊中段绿化带排布樱花行道树（避开 z=-360/-300/-240/-180 横向公路与斑马线）
    [-344, -316, -284, -256, -224, -196].forEach((sz) => {
      const aveChunk = this._getChunkGroup(-120, sz);
      const holder = new THREE.Group();
      addSakuraTree(-120 - 10.6, sz, 0.92, holder);
      addSakuraTree(-120 + 10.6, sz, 0.92, holder);
      this._freezeStatic(holder);
      aveChunk.add(holder);
    });
  }

  // 场景 2：广式骑楼烟火夜市街（大红牌坊 + 满街霓虹红灯笼 + 条纹美食排档）
  _buildNightMarketBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const paverMat = this.texLib.createPBRMaterial('square_concrete_pavers', 9, 9, { color: 0xe2d9cf, envMapIntensity: 0.6 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.18, 40.5), paverMat);
    pad.position.y = 0.09;
    pad.receiveShadow = true;
    g.add(pad);

    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.55 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xff4d4f });
    const warmMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    // 中式红金牌坊（面向南侧大街）
    const arch = new THREE.Group();
    arch.position.set(0, 0.18, 17.6);
    [-4.6, 4.6].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.6, 10), redMat);
      col.position.set(px, 3.8, 0);
      arch.add(col);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.35, 0.72), redMat);
    beam.position.y = 7.4;
    arch.add(beam);
    const eave = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.42, 1.65), goldMat);
    eave.position.y = 8.25;
    arch.add(eave);
    const plaqueTex = this._makeSignTexture('#7f1d1d', '#fde047', ['骑楼烟火美食夜市', 'NIGHT MARKET · 炭烤糖水宵夜'], 512, 112);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.45), new THREE.MeshBasicMaterial({ map: plaqueTex }));
    plaque.position.set(0, 7.4, 0.42);
    arch.add(plaque);
    g.add(arch);

    // 两排热气腾腾的特色条纹雨棚美食摊位
    const awningColors = [0xef4444, 0xf97316, 0xeab308, 0x0ea5e9];
    const stallBodyMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    [-11.5, 11.5].forEach((sx, sideIdx) => {
      [-10.5, 0, 10.5].forEach((sz, idx) => {
        const st = new THREE.Group();
        st.position.set(sx, 0.18, sz);
        const body = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.9, 6.8), stallBodyMat);
        body.position.y = 1.45;
        st.add(body);
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(6.8, 0.28, 7.4),
          new THREE.MeshStandardMaterial({ color: awningColors[(idx + sideIdx) % awningColors.length], roughness: 0.5 })
        );
        awning.position.set(sideIdx === 0 ? 0.6 : -0.6, 3.15, 0);
        awning.rotation.z = sideIdx === 0 ? -0.18 : 0.18;
        st.add(awning);
        const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 6.2), warmMat);
        lightStrip.position.set(sideIdx === 0 ? 2.85 : -2.85, 2.75, 0);
        st.add(lightStrip);
        g.add(st);
      });
    });

    // 广场上空 3 排悬挂发光红灯笼串
    const lanternGeo = new THREE.SphereGeometry(0.46, 8, 8);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    [-11, 0, 11].forEach((lz) => {
      const wire = new THREE.Mesh(new THREE.BoxGeometry(22, 0.05, 0.05), wireMat);
      wire.position.set(0, 6.2, lz);
      g.add(wire);
      for (let lx = -9; lx <= 9; lx += 3) {
        const lMesh = new THREE.Mesh(lanternGeo, lanternMat);
        lMesh.scale.set(1.0, 0.84, 1.0);
        lMesh.position.set(lx, 5.75 - Math.cos((lx / 9) * 1.1) * 0.45, lz);
        g.add(lMesh);
      }
    });

    this._freezeStatic(g);
    chunk.add(g);
    // 仅给两侧摊位加碰撞体，开放 16.8m 宽的灯笼牌坊中轴主街，支持驾车或步行直接穿过打卡
    this.colliders.push(
      { minX: bx - 14.6, maxX: bx - 8.4, minZ: bz - 14.5, maxZ: bz + 14.5 },
      { minX: bx + 8.4, maxX: bx + 14.6, minZ: bz - 14.5, maxZ: bz + 14.5 }
    );
  }

  // 场景 3：晴空地标观光塔 · 云端之环（98m 城市天际线视觉核心，全城可远眺）
  _buildSkylineTowerBlock(bx, bz) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const plazaMat = this.texLib.createPBRMaterial('square_concrete_pavers', 10, 10, { color: 0xe2eef8 });
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(40.5, 0.24, 40.5), plazaMat);
    plaza.position.y = 0.12;
    plaza.receiveShadow = true;
    g.add(plaza);

    // 镜面水景基座
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 15.2, 0.34, 32), this.waterMat);
    pool.position.y = 0.24;
    g.add(pool);

    const towerGlass = this.texLib.createPBRMaterial('Facade005', 4, 8, {
      color: 0xcbeeff,
      metalness: 0.72,
      roughness: 0.14,
      envMapIntensity: 1.4,
    });
    const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.55, roughness: 0.22 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // 流线型渐收玻璃主塔身
    const lowerShaft = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 9.8, 38, 16), towerGlass);
    lowerShaft.position.y = 19.2;
    g.add(lowerShaft);
    const upperShaft = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 6.8, 36, 16), towerGlass);
    upperShaft.position.y = 56;
    g.add(upperShaft);

    // 4 道白色外骨骼结构肋柱
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.95, 74, 1.35), whiteSteel);
      rib.position.set(Math.cos(ang) * 7.2, 37, Math.sin(ang) * 7.2);
      rib.rotation.y = -ang;
      g.add(rib);
    }

    // 72m 高空「云端观景环」+ 发光灯带
    const skyRing = new THREE.Group();
    skyRing.position.y = 70;
    const deckOuter = new THREE.Mesh(new THREE.TorusGeometry(11.2, 1.55, 12, 36), whiteSteel);
    deckOuter.rotation.x = Math.PI / 2;
    skyRing.add(deckOuter);
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(12.6, 0.28, 8, 36), cyanGlow);
    ledRing.rotation.x = Math.PI / 2;
    skyRing.add(ledRing);
    g.add(skyRing);
    this.skyTowerRing = skyRing;

    // 26m 塔尖天线与航空警示灯
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1.45, 26, 10), whiteSteel);
    spire.position.y = 85;
    g.add(spire);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    beacon.position.y = 98.2;
    g.add(beacon);

    this.scene.add(g); // 城市天际线主地标常驻远景可见
    this.colliders.push({ type: 'circle', cx: bx, cz: bz, radius: 13.5 });
    [[-16, -16], [16, -16], [-16, 16], [16, 16]].forEach(([px, pz]) => this._addPalmTree(bx + px, bz + pz));
  }

  // 场景 4：南山翡翠湖湿地公园 + 白色帆船观湖凉亭
  _buildEmeraldLakeBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const grassMat = this.texLib.createPBRMaterial('Grass001', 8, 8, { color: 0xbef264, envMapIntensity: 0.5 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(40, 0.2, 40), grassMat);
    pad.position.y = 0.1;
    g.add(pad);

    const lake = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 15.6, 0.28, 32), this.waterMat);
    lake.position.y = 0.18;
    this.colliders.push({ type: 'circle', cx: bx, cz: bz, radius: 14.8 });
    g.add(lake);

    // 亲水木栈道 + 纯白现代帆翼凉亭
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.2 });
    const pier = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 3.6), woodMat);
    pier.position.set(-7, 0.42, 0);
    g.add(pier);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.3, 18), woodMat);
    deck.position.set(2.5, 0.45, 0);
    g.add(deck);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), whiteMat);
      col.position.set(2.5 + Math.cos(a) * 3.6, 2.55, Math.sin(a) * 3.6);
      g.add(col);
    }
    const sailRoof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.2, 4), whiteMat);
    sailRoof.position.set(2.5, 5.4, 0);
    sailRoof.rotation.y = Math.PI / 4;
    g.add(sailRoof);

    this._freezeStatic(g);
    chunk.add(g);
    [[-16, -15], [16, -15], [-16, 15], [16, 15]].forEach(([tx, tz]) => this._addLayeredTree(bx + tx, bz + tz));
  }

  // 场景 5：星月岛 · 圣托里尼蓝白圆顶海景教堂广场
  _buildSantoriniPlazaBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const whiteWall = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
    const cobaltBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.18 });
    const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.65 });

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(39, 0.36, 39), whiteWall);
    terrace.position.y = 0.18;
    terrace.receiveShadow = true;
    g.add(terrace);

    // 主教堂纯白方体 + 标志性钴蓝圆顶
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(14, 8.2, 12), whiteWall);
    mainHall.position.set(0, 4.4, -2);
    g.add(mainHall);
    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      cobaltBlue
    );
    mainDome.position.set(0, 8.4, -2);
    g.add(mainDome);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), goldTrim);
    crossV.position.set(0, 14.4, -2);
    g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.26, 0.26), goldTrim);
    crossH.position.set(0, 14.8, -2);
    g.add(crossH);

    // 两侧对称小蓝顶钟楼与拱门
    [-9.5, 9.5].forEach((sx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.4, 6.2), whiteWall);
      wing.position.set(sx, 3.0, 2.5);
      g.add(wing);
      const subDome = new THREE.Mesh(
        new THREE.SphereGeometry(2.45, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        cobaltBlue
      );
      subDome.position.set(sx, 5.65, 2.5);
      g.add(subDome);
    });

    // 蓝白阶梯与浪漫花圃
    const steps = new THREE.Mesh(new THREE.BoxGeometry(10, 0.65, 4.5), whiteWall);
    steps.position.set(0, 0.65, 8.5);
    g.add(steps);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 4.2), this.waterMat);
    pool.position.set(0, 0.44, 13.8);
    g.add(pool);

    this._freezeStatic(g);
    chunk.add(g);
    this.colliders.push({ minX: bx - 13.2, maxX: bx + 13.2, minZ: bz - 9.2, maxZ: bz + 6.5 });
    [[-15, -14], [15, -14], [-15, 14], [15, 14]].forEach(([px, pz]) => this._addPalmTree(bx + px, bz + pz));
  }

  // 场景 6：黄金海岸落日沙滩派对 + 浪漫心形观海打卡框 + 3 只海湾升空热气球
  _buildBeachResortScene() {
    const lib = this.modelLib;
    const chairMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const boardColors = [0x0ea5e9, 0xf43f5e, 0xfacc15, 0x10b981];
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });

    // 东岸金色沙滩阳伞、躺椅与冲浪板阵列（避开 z=0 跨海大桥引桥口）
    for (let bz = -280; bz <= 280; bz += 36) {
      if (Math.abs(bz) < 28 || Math.abs(bz + 90) < 28 || Math.abs(bz - 120) < 28) continue;
      const chunk = this._getChunkGroup(390, bz);
      const g = new THREE.Group();
      g.position.set(390, 0.1, bz);

      if (lib && lib.has('parasol')) {
        if (!this._queueInstancedStatic(chunk, 'parasol', { x: 390, y: 0.1, z: bz, targetHeight: 2.9, castShadow: false })) {
          const p = lib.instantiateStatic('parasol', { targetHeight: 2.9, castShadow: false });
          if (p) {
            p.position.set(0, 0, 0);
            g.add(p);
          }
        }
      }
      [-1.7, 1.7].forEach((cz) => {
        const lounger = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 0.78), chairMat);
        lounger.position.set(1.8, 0.25, cz);
        g.add(lounger);
      });
      const surf = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 2.35, 0.62),
        new THREE.MeshStandardMaterial({ color: boardColors[Math.abs(bz) % boardColors.length], roughness: 0.3 })
      );
      surf.position.set(-2.2, 1.1, 2.4);
      surf.rotation.z = 0.16;
      g.add(surf);

      this._freezeStatic(g);
      chunk.add(g);
    }

    // 落日海景网红打卡栈桥与发光爱心框 (x=392, z=-180)
    const spotChunk = this._getChunkGroup(392, -180);
    const spotG = new THREE.Group();
    spotG.position.set(392, 0.1, -180);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 0.32, 7.2), woodMat);
    deck.position.set(6, 0.55, 0);
    spotG.add(deck);
    const heartMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.24, 10, 28), heartMat);
    ring.position.set(17.5, 3.6, 0);
    ring.rotation.y = Math.PI / 2;
    spotG.add(ring);
    this._freezeStatic(spotG);
    spotChunk.add(spotG);

    // 3 只色彩明快的海湾热气球（在海面与星月岛上空缓缓起伏，营造度假大都会氛围）
    const balloonSpecs = [
      { x: 455, y: 46, z: -135, c1: 0xf43f5e, c2: 0xfde047, phase: 0.4 },
      { x: 510, y: 56, z: 115, c1: 0x0ea5e9, c2: 0xf8fafc, phase: 2.1 },
      { x: 645, y: 52, z: -30, c1: 0xa855f7, c2: 0xfb923c, phase: 4.0 },
    ];
    const basketMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    balloonSpecs.forEach((bs) => {
      const bg = new THREE.Group();
      bg.position.set(bs.x, bs.y, bs.z);
      const envTop = new THREE.Mesh(
        new THREE.SphereGeometry(6.8, 16, 12),
        new THREE.MeshStandardMaterial({ color: bs.c1, roughness: 0.55 })
      );
      envTop.scale.set(1, 1.18, 1);
      bg.add(envTop);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(6.75, 0.65, 8, 20),
        new THREE.MeshStandardMaterial({ color: bs.c2, roughness: 0.45 })
      );
      band.rotation.x = Math.PI / 2;
      bg.add(band);
      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 1.8, 3.6, 12),
        new THREE.MeshStandardMaterial({ color: bs.c2, roughness: 0.5 })
      );
      skirt.position.y = -7.2;
      bg.add(skirt);
      const basket = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), basketMat);
      basket.position.y = -11.4;
      bg.add(basket);
      [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([rx, rz]) => {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 4), ropeMat);
        rope.position.set(rx, -9.6, rz);
        bg.add(rope);
      });
      this.scene.add(bg);
      this.hotAirBalloons.push({ group: bg, baseY: bs.y, phase: bs.phase });
    });
  }

  // 6 套阶梯式梦想房产在地图上的 3D 归家门牌地标（便于认路与后续“进屋系统”交互）
  _buildHouseMarkers() {
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.45 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.55 });

    HOUSE_LOCATIONS.forEach((h) => {
      const chunk = this._getChunkGroup(h.x, h.z);
      const isEastEdge = h.x >= 360;
      const signX = isEastEdge ? h.x - 10.2 : h.x + 10.2;
      const g = new THREE.Group();
      g.position.set(signX, 0.14, h.z);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.4), baseMat);
      plinth.position.y = 0.22;
      g.add(plinth);

      [-0.85, 0.85].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.8, 8), postMat);
        col.position.set(px, 2.0, 0);
        g.add(col);
      });

      const tex = this._makeSignTexture('#0f172a', h.color, [`${h.name}`, `${h.tier} · ${h.zone}`], 384, 112);
      const boardMat = new THREE.MeshBasicMaterial({ map: tex });
      const boardFront = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.05), boardMat);
      boardFront.position.set(0, 3.25, 0.12);
      g.add(boardFront);
      const boardBack = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.05), boardMat);
      boardBack.position.set(0, 3.25, -0.12);
      boardBack.rotation.y = Math.PI;
      g.add(boardBack);

      const beaconRing = new THREE.Mesh(
        new THREE.RingGeometry(1.5, 1.9, 24),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(h.color),
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        })
      );
      beaconRing.rotation.x = -Math.PI / 2;
      beaconRing.position.set(h.curbX - signX, 0.04, 0);
      g.add(beaconRing);

      this._freezeStatic(g);
      chunk.add(g);
      this.houseMarkers.push({ ...h, group: g });
    });
  }

  // 为玩家当前居住的「我的家」立起醒目高空悬浮标牌 + 暖金归家光柱 + 路边光圈
  setActiveHome(houseId) {
    const h = HOUSE_LOCATIONS.find((item) => item.id === houseId) || HOUSE_LOCATIONS[0];
    if (!h) return;
    if (this._activeHomeId === h.id && this.activeHomeGroup.children.length > 0) return;
    this._activeHomeId = h.id;

    while (this.activeHomeGroup.children.length > 0) {
      const ch = this.activeHomeGroup.children[this.activeHomeGroup.children.length - 1];
      this.activeHomeGroup.remove(ch);
      ch.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (m && m.map) m.map.dispose();
            if (m && m.dispose) m.dispose();
          });
        }
      });
    }

    const hx = typeof h.curbX === 'number' ? h.curbX : h.x;
    const hz = typeof h.curbZ === 'number' ? h.curbZ : h.z;
    this.activeHomeGroup.position.set(hx, 0, hz);

    // 1. 远距离可见的暖金色半透明归家光柱
    const beamGeo = new THREE.CylinderGeometry(0.95, 2.0, 38, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 19;
    this.activeHomeGroup.add(beam);
    this._activeHomeBeam = beam;

    // 2. 路边脉冲金色停靠光圈
    const ringGeo = new THREE.RingGeometry(2.0, 2.8, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.16;
    this.activeHomeGroup.add(ring);
    this._activeHomeRing = ring;

    // 3. 始终面向镜头的高空「我的家」悬浮牌
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 176;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 176);
    const drawPill = (x, y, w, h2, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h2 - r);
      ctx.quadraticCurveTo(x + w, y + h2, x + w - r, y + h2);
      ctx.lineTo(x + r, y + h2);
      ctx.quadraticCurveTo(x, y + h2, x, y + h2 - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };
    drawPill(14, 14, 484, 128, 30);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    // 底部小三角指向光柱
    ctx.beginPath();
    ctx.moveTo(234, 142);
    ctx.lineTo(278, 142);
    ctx.lineTo(256, 170);
    ctx.closePath();
    ctx.fillStyle = '#fbbf24';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '900 44px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('我的家', 256, 72);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(h.name, 256, 118);

    const spriteTex = new THREE.CanvasTexture(canvas);
    spriteTex.colorSpace = THREE.SRGBColorSpace;
    const spriteMat = new THREE.SpriteMaterial({
      map: spriteTex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    this._activeHomeBaseY = 17.5;
    sprite.position.set(0, this._activeHomeBaseY, 0);
    sprite.scale.set(16.5, 5.7, 1);
    this.activeHomeGroup.add(sprite);
    this._activeHomeSprite = sprite;
  }

  _buildStationTerminalBlock(bx, bz) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const plazaMat = this.texLib.createPBRMaterial('square_concrete_pavers', 9, 9, { color: 0xe2eef8 });
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(40, 0.24, 40), plazaMat);
    plaza.position.y = 0.12;
    plaza.receiveShadow = true;
    g.add(plaza);

    const glassFacade = this.texLib.createPBRMaterial('Facade001', 4, 1.4, {
      color: 0xd0ecff,
      roughness: 0.14,
      metalness: 0.68,
      envMapIntensity: 1.35,
    });
    const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.45 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.65 });
    const goldTrim = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const body = new THREE.Mesh(new THREE.BoxGeometry(31, 12.2, 18.5), glassFacade);
    body.position.y = 6.3;
    body.castShadow = true;
    g.add(body);

    // 拱形钢构屋盖 + 7 道立体钢肋拱
    const archRoof = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, 35.5, 24, 1, false, 0, Math.PI), whiteSteel);
    archRoof.rotation.z = Math.PI / 2;
    archRoof.scale.set(0.42, 1, 0.68);
    archRoof.position.y = 12.2;
    g.add(archRoof);

    for (let rx = -15; rx <= 15; rx += 5) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.28, 8, 22, Math.PI), darkFrame);
      rib.rotation.y = Math.PI / 2;
      rib.scale.set(1.06, 0.68, 1);
      rib.position.set(rx, 12.1, 0);
      g.add(rib);
    }

    // 南北双侧落客大雨棚 + 门廊立柱
    [-1, 1].forEach((side) => {
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(28, 0.45, 5.4), whiteSteel);
      canopy.position.set(0, 5.2, side * 11.4);
      g.add(canopy);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.18, 0.2), goldTrim);
      trim.position.set(0, 5.0, side * 14.05);
      g.add(trim);
      [-11, -5.5, 0, 5.5, 11].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.1, 8), whiteSteel);
        col.position.set(cx, 2.6, side * 13.4);
        g.add(col);
      });
    });

    const signMat = new THREE.MeshBasicMaterial({
      map: this._makeSignTexture('#b91c1c', '#fef08a', ['晴空城际高铁站', 'QINGKONG RAILWAY STATION'], 512, 112),
    });
    const stSign = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.8), signMat);
    stSign.position.set(0, 15.3, -10.8);
    stSign.rotation.y = Math.PI;
    g.add(stSign);

    const stSignSouth = stSign.clone();
    stSignSouth.position.set(0, 15.3, 10.8);
    stSignSouth.rotation.y = 0;
    g.add(stSignSouth);

    this._freezeStatic(g);
    this._getChunkGroup(bx, bz).add(g);

    this.colliders.push({
      minX: bx - 15.8,
      maxX: bx + 15.8,
      minZ: bz - 9.8,
      maxZ: bz + 9.8,
    });
  }

  _buildStadiumBlock(bx, bz) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);

    const baseMat = this.texLib.createPBRMaterial('square_concrete_pavers', 8, 8, { color: 0xe2e8f0 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(40, 0.22, 40), baseMat);
    base.position.y = 0.11;
    base.receiveShadow = true;
    g.add(base);

    const track = new THREE.Mesh(
      new THREE.CylinderGeometry(16.2, 16.2, 0.28, 36),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.72 })
    );
    track.position.y = 0.16;
    g.add(track);

    const pitch = new THREE.Mesh(
      new THREE.CylinderGeometry(11.4, 11.4, 0.32, 36),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
    );
    pitch.position.y = 0.18;
    g.add(pitch);

    const shellMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.35 });
    const glassRingMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.15,
      metalness: 0.55,
      transparent: true,
      opacity: 0.72,
    });
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.3 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    // 分层看台外环 + 飘逸膜结构屋顶环
    const lowerBowl = new THREE.Mesh(new THREE.CylinderGeometry(17.8, 16.4, 4.2, 36, 1, true), shellMat);
    lowerBowl.material.side = THREE.DoubleSide;
    lowerBowl.position.y = 2.2;
    g.add(lowerBowl);

    const roofRing = new THREE.Mesh(new THREE.TorusGeometry(15.6, 2.2, 10, 40), shellMat);
    roofRing.rotation.x = Math.PI / 2;
    roofRing.scale.set(1, 1, 0.45);
    roofRing.position.y = 5.4;
    g.add(roofRing);

    const innerCanopy = new THREE.Mesh(new THREE.TorusGeometry(13.6, 0.9, 8, 36), glassRingMat);
    innerCanopy.rotation.x = Math.PI / 2;
    innerCanopy.scale.set(1, 1, 0.32);
    innerCanopy.position.y = 5.6;
    g.add(innerCanopy);

    // 18 道环形立面斜撑（合批为 1 次 InstancedMesh）
    const ribInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 5.4, 0.85), shellMat, 18);
    const ribDummy = new THREE.Object3D();
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      ribDummy.position.set(Math.cos(ang) * 17.5, 2.8, Math.sin(ang) * 17.5);
      ribDummy.rotation.set(0, -ang + Math.PI / 2, 0.16);
      ribDummy.updateMatrix();
      ribInst.setMatrixAt(i, ribDummy.matrix);
    }
    ribInst.instanceMatrix.needsUpdate = true;
    g.add(ribInst);

    // 四角高杆球场泛光灯塔
    [[-15.2, -15.2], [15.2, -15.2], [-15.2, 15.2], [15.2, 15.2]].forEach(([mx, mz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 13.5, 8), mastMat);
      mast.position.set(mx, 6.75, mz);
      g.add(mast);
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.5), lampMat);
      head.position.set(mx * 0.93, 13.3, mz * 0.93);
      head.lookAt(0, 1.5, 0);
      g.add(head);
    });

    this._freezeStatic(g);
    this._getChunkGroup(bx, bz).add(g);

    this.colliders.push({
      type: 'circle',
      cx: bx,
      cz: bz,
      radius: 17.6,
    });
  }

  // 南山半山别墅群：采用真实 3D 坡屋顶洋房别墅模型 + 泳池 + 椰子树与花丛
  _buildVillaBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(39, 0.2, 39),
      new THREE.MeshStandardMaterial({ color: 0xbbf7d0, roughness: 0.85 })
    );
    lawn.position.set(bx, 0.1, bz);
    lawn.receiveShadow = true;
    this._freezeStatic(lawn);
    chunk.add(lawn);

    const poolMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.35 });
    const villaKeys = ['villa_a', 'villa_d', 'villa_h', 'villa_m'];

    [
      [-8.5, -7.5, 0],
      [9.0, 8.0, 1],
    ].forEach(([ox, oz, idx]) => {
      const vx = bx + ox;
      const vz = bz + oz;
      const vKey = villaKeys[Math.abs(Math.round(bx + bz + idx)) % villaKeys.length];

      const rotY = idx === 0 ? 0 : Math.PI;
      if (this.modelLib && this.modelLib.has(vKey)) {
        if (!this._queueInstancedStatic(chunk, vKey, {
          x: vx,
          y: 0.18,
          z: vz,
          rotY,
          targetWidth: 12.2,
          targetHeight: 8.6,
          targetDepth: 10.2,
        })) {
          const villa = this.modelLib.instantiateStatic(vKey, {
            targetWidth: 12.2,
            targetHeight: 8.6,
            targetDepth: 10.2,
          });
          villa.position.set(vx, 0.18, vz);
          villa.rotation.y = rotY;
          this._freezeStatic(villa);
          chunk.add(villa);
        }
      }

      const pool = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 3.6), poolMat);
      pool.position.set(vx, 0.22, vz + (idx === 0 ? 6.6 : -6.6));
      this._freezeStatic(pool);
      chunk.add(pool);

      this._addPalmTree(vx + 6.8, vz - 3);
      if (this.modelLib) {
        if (!this._queueInstancedStatic(chunk, 'flowers', { x: vx - 5.2, y: 0.2, z: vz + 4.2, targetHeight: 1.05, castShadow: false })) {
          const fl = this.modelLib.instantiateStatic('flowers', { targetHeight: 1.05, castShadow: false });
          if (fl) {
            fl.position.set(vx - 5.2, 0.2, vz + 4.2);
            this._freezeStatic(fl);
            chunk.add(fl);
          }
        }
      }

      this.colliders.push({
        minX: vx - 5.2,
        maxX: vx + 5.2,
        minZ: vz - 4.5,
        maxZ: vz + 4.5,
      });
    });
  }

  _buildStreetFurnitureAndSigns() {
    const gantrySpecs = [
      { x: 0, z: -30, rotY: 0, lines: ['↑ 北湾科创园 · 城际高铁总站', '← 西城骑楼夜市    海风金融中心 →'] },
      { x: 60, z: 30, rotY: 0, lines: ['↑ 海风国际金融中心', '← 中央生态公园    跨海大桥·星月岛 →'] },
      { x: 210, z: 0, rotY: Math.PI / 2, lines: ['↑ 晴空跨海大桥 · 海湾星月岛', '← 摩天轮游乐园    蔚蓝游艇码头 →'] },
      { x: -142, z: 0, rotY: Math.PI / 2, lines: ['↑ 骑楼烟火夜市 · 晨光早点街', '← 空港航站楼    奥林匹克体育场 →'] },
      { x: 0, z: 96, rotY: 0, lines: ['↑ 晴空海洋大学 · 翡翠湖湿地公园', '← 第一人民医院    云顶半山庄园 →'] },
      { x: -60, z: -96, rotY: 0, lines: ['↑ 未来人工智能科创园 · 空港快线', '← 红砖文创工坊    城际高铁站 →'] },
      { x: 324, z: 0, rotY: Math.PI / 2, lines: ['↑ 前方直行上晴空跨海大桥', '← 椰风黄金海岸    星月岛悬崖灯塔 →'] },
    ];

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.28 });

    gantrySpecs.forEach((gs) => {
      const g = new THREE.Group();
      g.position.set(gs.x, 0, gs.z);
      g.rotation.y = gs.rotY;

      [-8.2, 8.2].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.8, 10), steelMat);
        col.position.set(px, 3.4, 0);
        g.add(col);
        this.colliders.push({
          type: 'circle',
          cx: gs.x + px * Math.cos(gs.rotY),
          cz: gs.z - px * Math.sin(gs.rotY),
          radius: 0.36,
        });
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.26, 0.26), steelMat);
      beam.position.set(0, 6.5, 0);
      g.add(beam);

      const signTex = this._makeSignTexture('#047857', '#ffffff', gs.lines, 512, 128);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const boardFront = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.35), signMat);
      boardFront.position.set(0, 6.3, 0.18);
      g.add(boardFront);

      const boardBack = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.35), signMat);
      boardBack.position.set(0, 6.3, -0.18);
      boardBack.rotation.y = Math.PI;
      g.add(boardBack);

      this._freezeStatic(g);
      this._getChunkGroup(gs.x, gs.z).add(g);
    });

    [-300, -180, -60, 0, 60, 180, 300].forEach((rc) => {
      for (let pos = -330; pos <= 330; pos += 60) {
        this._addStreetLamp(rc + 8.4, pos, -Math.PI / 2, false);
        this._addStreetLamp(pos, rc - 8.4, 0, true);
      }
    });
  }

  // P3：中式街头低模道具合批（白色隔离护栏、斑马线警示柱、晴空公交站亭与发光灯箱）
  _buildChineseStreetProps() {
    const dummy = new THREE.Object3D();

    const railBeamMatrices = [];
    const railPostMatrices = [];
    const mainAvenues = [-240, -120, -60, 0, 60, 120, 240];
    mainAvenues.forEach((rc) => {
      for (let seg = -330; seg <= 330; seg += 60) {
        [-7.35, 7.35].forEach((side) => {
          this.colliders.push({
            minX: rc + side - 0.14,
            maxX: rc + side + 0.14,
            minZ: seg - 4.8,
            maxZ: seg + 4.8,
          });
          dummy.position.set(rc + side, 0.72, seg);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.08, 0.14, 9.6);
          dummy.updateMatrix();
          railBeamMatrices.push(dummy.matrix.clone());

          dummy.position.set(rc + side, 0.36, seg);
          dummy.scale.set(0.06, 0.08, 9.6);
          dummy.updateMatrix();
          railBeamMatrices.push(dummy.matrix.clone());

          [-4.6, -1.5, 1.5, 4.6].forEach((pz) => {
            dummy.position.set(rc + side, 0.44, seg + pz);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(0.11, 0.76, 0.11);
            dummy.updateMatrix();
            railPostMatrices.push(dummy.matrix.clone());
          });
        });
      }
    });

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const whiteRailMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 });
    const postBaseMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.45 });

    if (railBeamMatrices.length > 0) {
      const beamInst = new THREE.InstancedMesh(unitBox, whiteRailMat, railBeamMatrices.length);
      railBeamMatrices.forEach((m, i) => beamInst.setMatrixAt(i, m));
      beamInst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(beamInst);
      this.scene.add(beamInst);
    }
    if (railPostMatrices.length > 0) {
      const postInst = new THREE.InstancedMesh(unitBox, postBaseMat, railPostMatrices.length);
      railPostMatrices.forEach((m, i) => postInst.setMatrixAt(i, m));
      postInst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(postInst);
      this.scene.add(postInst);
    }

    const bollardMatrices = [];
    const bandMatrices = [];
    INTERSECTION_COORDS.forEach((ix) => {
      INTERSECTION_COORDS.forEach((iz) => {
        [[-8.0, -8.0], [8.0, -8.0], [-8.0, 8.0], [8.0, 8.0]].forEach(([ox, oz]) => {
          this.colliders.push({ type: 'circle', cx: ix + ox, cz: iz + oz, radius: 0.24 });
          dummy.position.set(ix + ox, 0.45, iz + oz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          bollardMatrices.push(dummy.matrix.clone());

          dummy.position.set(ix + ox, 0.66, iz + oz);
          dummy.updateMatrix();
          bandMatrices.push(dummy.matrix.clone());
        });
      });
    });
    const bollardGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.78, 8);
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const bollardInst = new THREE.InstancedMesh(bollardGeo, bollardMat, bollardMatrices.length);
    bollardMatrices.forEach((m, i) => bollardInst.setMatrixAt(i, m));
    bollardInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(bollardInst);
    this.scene.add(bollardInst);

    const bandGeo = new THREE.CylinderGeometry(0.118, 0.118, 0.14, 8);
    const bandMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const bandInst = new THREE.InstancedMesh(bandGeo, bandMat, bandMatrices.length);
    bandMatrices.forEach((m, i) => bandInst.setMatrixAt(i, m));
    bandInst.instanceMatrix.needsUpdate = true;
    this._freezeStatic(bandInst);
    this.scene.add(bandInst);

    const shelterMetal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const shelterGlass = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.38,
      roughness: 0.1,
    });
    const busSignTex = this._makeSignTexture('#0284c7', '#e0f2fe', ['晴空公交 · 候车亭', 'K1 / 88路 滨海快线'], 256, 128);
    const busAdMat = new THREE.MeshBasicMaterial({ map: busSignTex });
    const busSpots = [
      { x: -69.5, z: -16, rotY: Math.PI / 2 },
      { x: 69.5, z: -18, rotY: -Math.PI / 2 },
      { x: -9.5, z: 16, rotY: Math.PI / 2 },
      { x: 9.5, z: -78, rotY: -Math.PI / 2 },
      { x: -69.5, z: 46, rotY: Math.PI / 2 },
      { x: 189.5, z: -72, rotY: -Math.PI / 2 },
      { x: -189.5, z: -14, rotY: Math.PI / 2 },
      { x: 69.5, z: 132, rotY: -Math.PI / 2 },
    ];
    busSpots.forEach((bs) => {
      const g = new THREE.Group();
      g.position.set(bs.x, 0.14, bs.z);
      g.rotation.y = bs.rotY;

      const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 1.85), shelterMetal);
      roof.position.set(0, 2.75, 0);
      g.add(roof);

      [-2.35, 2.35].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), shelterMetal);
        col.position.set(px, 1.35, -0.68);
        g.add(col);
      });

      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 0.06), shelterGlass);
      backGlass.position.set(-0.7, 1.35, -0.72);
      g.add(backGlass);

      const lightBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.15, 0.22), shelterMetal);
      lightBox.position.set(1.65, 1.32, -0.65);
      g.add(lightBox);

      const adFace = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.95), busAdMat);
      adFace.position.set(1.65, 1.32, -0.53);
      g.add(adFace);

      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.42), shelterMetal);
      seat.position.set(-0.7, 0.52, -0.45);
      g.add(seat);

      const cosR = Math.cos(bs.rotY);
      const sinR = Math.sin(bs.rotY);
      const bCx = bs.x - 0.62 * sinR;
      const bCz = bs.z - 0.62 * cosR;
      const bHx = Math.abs(2.55 * cosR) + Math.abs(0.38 * sinR);
      const bHz = Math.abs(2.55 * sinR) + Math.abs(0.38 * cosR);
      this.colliders.push({ minX: bCx - bHx, maxX: bCx + bHx, minZ: bCz - bHz, maxZ: bCz + bHz });

      this._freezeStatic(g);
      this.scene.add(g);
    });
  }

  _addStreetLamp(x, z, rotY, isDouble = false) {
    this.colliders.push({ type: 'circle', cx: x, cz: z, radius: 0.36 });
    const dummy = this._lampDummy || (this._lampDummy = new THREE.Object3D());
    dummy.position.set(x, 5.45, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    this.lampBulbMatrices.push(dummy.matrix.clone());

    dummy.position.set(x, 0.18, z);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    this.lampHaloMatrices.push(dummy.matrix.clone());

    const chunk = this._getChunkGroup(x, z);
    const key = isDouble ? 'streetlight_double' : 'streetlight_single';
    if (this.modelLib && this.modelLib.has(key)) {
      if (!this._queueInstancedStatic(chunk, key, {
        x,
        y: 0.12,
        z,
        rotY,
        targetHeight: 5.8,
        castShadow: false,
        receiveShadow: false,
      })) {
        const lamp = this.modelLib.instantiateStatic(key, {
          targetHeight: 5.8,
          castShadow: false,
          receiveShadow: false,
        });
        lamp.position.set(x, 0.12, z);
        lamp.rotation.y = rotY;
        this._freezeStatic(lamp);
        chunk.add(lamp);
      }
      return;
    }

    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.6, 8), this.lampPoleMat);
    pole.position.y = 2.8;
    g.add(pole);
    this._freezeStatic(g);
    chunk.add(g);
  }

  _buildDynamicRoadworks() {
    const coneGeo = new THREE.ConeGeometry(0.28, 0.72, 10);
    const ringGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.14, 10);
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const barrierGeo = new THREE.BoxGeometry(2.1, 0.75, 0.24);
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });

    const sites = [
      { x: 63.4, z: -90, rotY: 0 },
      { x: -63.4, z: 30, rotY: 0 },
      { x: 30, z: -123.4, rotY: Math.PI / 2 },
      { x: -30, z: 123.4, rotY: Math.PI / 2 },
    ];

    sites.forEach((s) => {
      const g = new THREE.Group();
      g.position.set(s.x, 0.08, s.z);
      g.rotation.y = s.rotY;

      const barrier = new THREE.Mesh(barrierGeo, barrierMat);
      barrier.position.set(0, 0.45, 0);
      g.add(barrier);

      [-1.1, 0, 1.1].forEach((cz) => {
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.set(0, 0.36, cz * 1.45);
        g.add(cone);
        const ring = new THREE.Mesh(ringGeo, stripeMat);
        ring.position.set(0, 0.42, cz * 1.45);
        g.add(ring);
      });
      this._freezeStatic(g);
      this._getChunkGroup(s.x, s.z).add(g);

      const isZ = Math.abs(s.rotY) < 0.2;
      this.colliders.push({
        minX: s.x - (isZ ? 1.1 : 2.1),
        maxX: s.x + (isZ ? 1.1 : 2.1),
        minZ: s.z - (isZ ? 2.1 : 1.1),
        maxZ: s.z + (isZ ? 2.1 : 1.1),
      });
    });
  }

  _buildCrosswalkPeds() {
    if (!this.modelLib) return;
    const spots = [
      { cx: 0, cz: -51.5, axis: 'x', span: 8.2, speed: 1.55, phase: 0.2 },
      { cx: 51.5, cz: 0, axis: 'z', span: 8.2, speed: 1.45, phase: 1.9 },
      { cx: -51.5, cz: 0, axis: 'z', span: 8.2, speed: 1.6, phase: 3.4 },
      { cx: 0, cz: 51.5, axis: 'x', span: 8.2, speed: 1.5, phase: 4.8 },
    ];
    spots.forEach((sp, i) => {
      const rig = this.modelLib.instantiateCharacter(CHARACTER_KEYS[i % CHARACTER_KEYS.length], {
        castShadow: false,
      });
      if (!rig) return;
      rig.group.position.set(sp.cx, 0.08, sp.cz);
      this.scene.add(rig.group);
      this.crosswalkPeds.push({
        ...sp,
        rig,
        offset: -sp.span,
        dir: 1,
        yieldedCooldown: 0,
      });
    });
  }

  checkCrosswalkYield(playerPos, speed) {
    if (Math.abs(speed) > 3.6 || Math.abs(speed) < 0.1) return false;
    for (const cp of this.crosswalkPeds) {
      if (cp.yieldedCooldown > 0) continue;
      if (Math.abs(cp.offset) < 6.4) {
        const d = Math.hypot(cp.rig.group.position.x - playerPos.x, cp.rig.group.position.z - playerPos.z);
        if (d < 11.5) {
          cp.yieldedCooldown = 18;
          return true;
        }
      }
    }
    return false;
  }

  _initNavRoute() {
    this.navRouteMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.scene.add(this.navRouteGroup);
  }

  updateNavRoute(points, isPickup = true) {
    while (this.navRouteGroup.children.length > 0) {
      const child = this.navRouteGroup.children.pop();
      if (child.geometry) child.geometry.dispose();
    }
    if (!points || points.length < 2) {
      this.navRouteGroup.visible = false;
      return;
    }
    this.navRouteGroup.visible = true;
    this.navRouteMat.color.setHex(isPickup ? 0x38bdf8 : 0x10b981);

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 1.2) continue;
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(1.15, len + 0.6), this.navRouteMat);
      seg.rotation.x = -Math.PI / 2;
      seg.rotation.z = -Math.atan2(dx, dz);
      seg.position.set((a.x + b.x) / 2, 0.135, (a.z + b.z) / 2);
      this.navRouteGroup.add(seg);
    }
  }

  _buildCoastalLandmarks() {
    // 1. 海湾浪漫摩天轮 (x=386, z=-90)
    const fwBase = new THREE.Group();
    fwBase.position.set(386, 0, -90);
    fwBase.rotation.y = Math.PI / 2;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.25 });
    [-2.4, 2.4].forEach((lz) => {
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 28, 8), frameMat);
      leg1.position.set(-6.5, 13.2, lz);
      leg1.rotation.z = -0.24;
      fwBase.add(leg1);

      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 28, 8), frameMat);
      leg2.position.set(6.5, 13.2, lz);
      leg2.rotation.z = 0.24;
      fwBase.add(leg2);
    });

    this.ferrisWheelRing = new THREE.Group();
    this.ferrisWheelRing.position.set(0, 26, 0);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(18.5, 0.36, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.5 })
    );
    this.ferrisWheelRing.add(rim);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.18, 8, 36), frameMat);
    this.ferrisWheelRing.add(innerRim);

    const podColors = [0xf87171, 0xfbbf24, 0x34d399, 0x60a5fa, 0xc084fc, 0xfb923c];
    const cabinGlassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.1,
      metalness: 0.45,
      transparent: true,
      opacity: 0.82,
    });
    const cabinRoofGeo = new THREE.CylinderGeometry(0.72, 1.02, 0.35, 10);
    const cabinGlassGeo = new THREE.CylinderGeometry(0.98, 0.98, 0.72, 10);
    const cabinBaseGeo = new THREE.CylinderGeometry(0.96, 0.76, 0.68, 10);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (i < 6) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 37, 6), frameMat);
        spoke.rotation.z = ang;
        this.ferrisWheelRing.add(spoke);
      }
      const podGroup = new THREE.Group();
      podGroup.position.set(Math.cos(ang) * 18.5, Math.sin(ang) * 18.5, 0);
      const bodyMat = new THREE.MeshStandardMaterial({ color: podColors[i % podColors.length], roughness: 0.25, metalness: 0.2 });
      const roof = new THREE.Mesh(cabinRoofGeo, bodyMat);
      roof.position.y = 0.68;
      const glass = new THREE.Mesh(cabinGlassGeo, cabinGlassMat);
      glass.position.y = 0.16;
      const base = new THREE.Mesh(cabinBaseGeo, bodyMat);
      base.position.y = -0.52;
      podGroup.add(roof, glass, base);
      this.ferrisWheelRing.add(podGroup);
    }

    fwBase.add(this.ferrisWheelRing);
    this.scene.add(fwBase);

    // 2. 蔚蓝游艇帆船码头：采用真实 3D 帆船、快艇与外海豪华邮轮模型
    const pierGroup = new THREE.Group();
    pierGroup.position.set(402, 0, 120);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
    const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(54, 0.35, 5.8), woodMat);
    boardwalk.position.y = 0.85;
    pierGroup.add(boardwalk);

    [-15, -1, 13, 24].forEach((bx, idx) => {
      const sideSign = idx % 2 === 0 ? 1 : -1;
      const boatKey = idx % 2 === 0 ? 'boat_sail' : 'boat_speed';
      if (this.modelLib && this.modelLib.has(boatKey)) {
        const boat = this.modelLib.instantiateStatic(boatKey, {
          targetDepth: idx % 2 === 0 ? 9.6 : 7.8,
          castShadow: true,
        });
        boat.position.set(bx, 0.06, sideSign * 7.8);
        boat.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        pierGroup.add(boat);
        this.bobbingBoats.push({ mesh: boat, baseY: 0.06, phase: idx * 1.4 });
      }
    });
    this.scene.add(pierGroup);

    if (this.modelLib && this.modelLib.has('cruise_ship')) {
      this.cruiseShip = this.modelLib.instantiateStatic('cruise_ship', {
        targetDepth: 48,
        castShadow: false,
      });
      // 巡航于星月岛外侧深海航道，避免与跨海大桥穿模
      this.cruiseShip.position.set(745, 0.05, -220);
      this.scene.add(this.cruiseShip);
    }

    // 3. 远景层峦叠翠山脉轮廓（外扩环抱 772m 大都会）
    const hillMats = [
      new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.94, flatShading: false }),
      new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.95, flatShading: false }),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.96, flatShading: false }),
    ];
    const makeRidgeHill = (radius, height, seedOffset) => {
      const geo = new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const ang = Math.atan2(vz, vx);
        const radial = Math.hypot(vx, vz) / radius;
        const ridge = 1 + 0.22 * Math.sin(ang * 3 + seedOffset) + 0.14 * Math.cos(ang * 5 - seedOffset * 1.3);
        const yScale = (height / radius) * (0.85 + 0.25 * Math.sin(ang * 2 + seedOffset) * (1 - radial * 0.4));
        pos.setXYZ(i, vx * ridge, vy * yScale, vz * ridge);
      }
      geo.computeVertexNormals();
      return geo;
    };
    [
      [-885, -340, 175, 86, 0.4, 0],
      [-925, -100, 195, 104, 1.7, 1],
      [-915, 120, 190, 96, 2.8, 0],
      [-880, 350, 170, 82, 4.1, 2],
      [-210, -885, 180, 84, 0.9, 1],
      [110, -880, 175, 76, 2.3, 2],
      [-130, 885, 180, 82, 3.6, 0],
      [145, 880, 170, 74, 5.0, 1],
    ].forEach(([hx, hz, hr, hh, sd, mi]) => {
      const hill = new THREE.Mesh(makeRidgeHill(hr, hh, sd), hillMats[mi]);
      hill.position.set(hx, -2.5, hz);
      this._freezeStatic(hill);
      this.scene.add(hill);
    });
  }

  // 天海生机自然氛围：远山雪顶 + 东湾海蚀松林礁岛 + 蓝天飘浮云朵 + 海岸盘旋海鸥
  _buildLivingNatureAtmosphere() {
    // 1. 西侧最高远景山峰的微雪顶（静态冻结）
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    [
      [-925, 86, -100, 66, 24],
      [-915, 78, 120, 60, 22],
    ].forEach(([sx, sy, sz, rad, h]) => {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 14), snowCapMat);
      cap.position.set(sx, sy, sz);
      this._freezeStatic(cap);
      this.scene.add(cap);
    });

    // 2. 东湾离岸 4 座海蚀松林礁岛（丰富跨海大桥与海滨大道天际线）
    const isletRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, flatShading: true });
    const isletSandMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    [
      { x: 455, z: -245, r: 16, h: 14 },
      { x: 495, z: 225, r: 19, h: 16 },
      { x: 715, z: -45, r: 15, h: 13 },
      { x: 705, z: 145, r: 18, h: 15 },
    ].forEach((isl, idx) => {
      const ig = new THREE.Group();
      ig.position.set(isl.x, 0, isl.z);
      const beach = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.95, isl.r * 1.18, 0.8, 14), isletSandMat);
      beach.position.y = 0.25;
      ig.add(beach);
      const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(isl.r * 0.72, 1), isletRockMat);
      crag.scale.set(1.0, isl.h / (isl.r * 0.75), 0.92);
      crag.position.y = isl.h * 0.36;
      crag.rotation.y = idx * 1.2;
      ig.add(crag);
      // 岛顶 3 棵青松
      [[-3.2, -2.0], [3.0, 1.8], [0.2, 3.6]].forEach(([px, pz], pi) => {
        const py = isl.h * 0.62 - pi * 1.1;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.6, 6), trunkMat);
        tr.position.set(px, py, pz);
        ig.add(tr);
        const cn = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5.2, 7), pineMat);
        cn.position.set(px, py + 3.2, pz);
        ig.add(cn);
      });
      this._freezeStatic(ig);
      this.scene.add(ig);
    });

    // 3. 10 朵高空蓬松白云（缓慢向东飘移，零光源开销）
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      fog: false,
    });
    const cloudPuffGeo = new THREE.SphereGeometry(1.0, 9, 7);
    const cloudSpecs = [
      [-410, 108, -280, 1.15, 2.2],
      [-220, 118, -140, 1.35, 1.7],
      [-30, 102, -310, 1.05, 2.5],
      [160, 122, -190, 1.4, 1.5],
      [380, 112, -240, 1.25, 2.1],
      [-360, 116, 150, 1.3, 1.9],
      [-120, 104, 260, 1.1, 2.4],
      [110, 124, 190, 1.45, 1.6],
      [340, 106, 140, 1.2, 2.0],
      [580, 114, 30, 1.3, 1.8],
    ];
    cloudSpecs.forEach(([cx, cy, cz, sc, speed]) => {
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      [
        [0, 0, 0, 12, 6.2, 8.5],
        [-9.5, -1.2, 1.5, 8.2, 4.8, 6.8],
        [10.2, -1.0, -1.2, 8.8, 5.0, 7.0],
        [2.5, 2.6, 0.8, 7.6, 5.2, 6.4],
      ].forEach(([px, py, pz, rx, ry, rz]) => {
        const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
        puff.position.set(px * sc, py * sc, pz * sc);
        puff.scale.set(rx * sc, ry * sc, rz * sc);
        cg.add(puff);
      });
      this.scene.add(cg);
      this.driftingClouds.push({ group: cg, speed });
    });

    // 4. 6 只在黄金海岸、跨海大桥与翡翠湖上空盘旋滑翔的海鸥
    const gullMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
    const wingGeo = new THREE.BoxGeometry(1.15, 0.06, 0.34);
    wingGeo.translate(0.575, 0, 0);
    const bodyGeo = new THREE.BoxGeometry(0.24, 0.16, 0.85);
    const gullSpecs = [
      { cx: 430, cz: -75, y: 24, r: 34, omega: 0.32, phase: 0.2 },
      { cx: 450, cz: 15, y: 29, r: 42, omega: -0.26, phase: 1.8 },
      { cx: 405, cz: -185, y: 21, r: 28, omega: 0.36, phase: 3.1 },
      { cx: 560, cz: -35, y: 27, r: 38, omega: 0.28, phase: 4.5 },
      { cx: 90, cz: 270, y: 22, r: 24, omega: -0.34, phase: 2.4 },
      { cx: -270, cz: -270, y: 25, r: 26, omega: 0.3, phase: 5.2 },
    ];
    gullSpecs.forEach((gs) => {
      const gg = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, gullMat);
      gg.add(body);
      const leftWing = new THREE.Mesh(wingGeo, gullMat);
      leftWing.rotation.y = Math.PI;
      gg.add(leftWing);
      const rightWing = new THREE.Mesh(wingGeo, gullMat);
      gg.add(rightWing);
      this.scene.add(gg);
      this.glidingSeagulls.push({ ...gs, group: gg, leftWing, rightWing });
    });
  }

  _buildParkBlock(bx, bz) {
    const chunk = this._getChunkGroup(bx, bz);
    const plazaMat = this.texLib.createPBRMaterial('square_concrete_pavers', 9, 9, {
      color: 0xe6f0fa,
      envMapIntensity: 0.65,
    });
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(39, 0.22, 39), plazaMat);
    plaza.position.set(bx, 0.11, bz);
    plaza.receiveShadow = true;
    this._freezeStatic(plaza);
    chunk.add(plaza);

    const lawnMat = this.texLib.createPBRMaterial('Grass001', 7, 7, {
      color: 0xd9f99d,
      envMapIntensity: 0.5,
    });
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(31, 0.26, 31), lawnMat);
    lawn.position.set(bx, 0.13, bz);
    lawn.receiveShadow = true;
    this._freezeStatic(lawn);
    chunk.add(lawn);

    const poolRim = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.8, 0.8, 28),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    poolRim.position.set(bx, 0.4, bz);
    this._freezeStatic(poolRim);
    chunk.add(poolRim);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.85, 28), this.waterMat);
    water.position.set(bx, 0.42, bz);
    this._freezeStatic(water);
    chunk.add(water);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.24, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.4, roughness: 0.2 })
    );
    arch.position.set(bx, 2.4, bz);
    this._freezeStatic(arch);
    chunk.add(arch);

    this.colliders.push({ type: 'circle', cx: bx, cz: bz, radius: 5.75 });

    const parkBushKeys = ['kk_nat_bush_1', 'kk_nat_bush_2', 'kk_nat_bush_3'];
    const parkRockKeys = ['kk_rock_1', 'kk_rock_2'];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      this._addLayeredTree(bx + Math.cos(ang) * 14.5, bz + Math.sin(ang) * 14.5);
      if (this.modelLib && i % 2 === 0) {
        const bKey = parkBushKeys[(i / 2) % parkBushKeys.length];
        if (this.modelLib.has(bKey)) {
          const bushX = bx + Math.cos(ang + 0.38) * 11.8;
          const bushZ = bz + Math.sin(ang + 0.38) * 11.8;
          const bushH = 1.15 + ((i / 2) % 2) * 0.22;
          if (this._queueInstancedStatic(chunk, bKey, { x: bushX, y: 0.24, z: bushZ, rotY: ang, targetHeight: bushH, castShadow: false })) {
            this.colliders.push({ type: 'circle', cx: bushX, cz: bushZ, radius: 0.8 });
          } else {
            const bush = this.modelLib.instantiateStatic(bKey, { targetHeight: bushH, castShadow: false });
            if (bush) {
              bush.position.set(bushX, 0.24, bushZ);
              bush.rotation.y = ang;
              this._freezeStatic(bush);
              chunk.add(bush);
              this.colliders.push({ type: 'circle', cx: bushX, cz: bushZ, radius: 0.8 });
            }
          }
        } else {
          const flX = bx + Math.cos(ang + 0.35) * 9.2;
          const flZ = bz + Math.sin(ang + 0.35) * 9.2;
          if (!this._queueInstancedStatic(chunk, 'flowers', { x: flX, y: 0.25, z: flZ, targetHeight: 1.0, castShadow: false })) {
            const fl = this.modelLib.instantiateStatic('flowers', { targetHeight: 1.0, castShadow: false });
            if (fl) {
              fl.position.set(flX, 0.25, flZ);
              this._freezeStatic(fl);
              chunk.add(fl);
            }
          }
        }
        const benchKey = this.modelLib.has('kk_bench') ? 'kk_bench' : 'bench';
        const benchX = bx + Math.cos(ang) * 8.2;
        const benchZ = bz + Math.sin(ang) * 8.2;
        const benchRot = -ang + Math.PI / 2;
        if (this._queueInstancedStatic(chunk, benchKey, { x: benchX, y: 0.25, z: benchZ, rotY: benchRot, targetWidth: 1.85, castShadow: false })) {
          this.colliders.push({ type: 'circle', cx: benchX, cz: benchZ, radius: 0.85 });
        } else {
          const bench = this.modelLib.instantiateStatic(benchKey, { targetWidth: 1.85, castShadow: false });
          if (bench) {
            bench.position.set(benchX, 0.25, benchZ);
            bench.rotation.y = benchRot;
            this._freezeStatic(bench);
            chunk.add(bench);
            this.colliders.push({ type: 'circle', cx: benchX, cz: benchZ, radius: 0.85 });
          }
        }
      } else if (this.modelLib && i % 2 === 1) {
        const rKey = parkRockKeys[Math.floor(i / 2) % parkRockKeys.length];
        if (this.modelLib.has(rKey)) {
          const rockX = bx + Math.cos(ang + 0.22) * 10.6;
          const rockZ = bz + Math.sin(ang + 0.22) * 10.6;
          const rockH = 0.95 + (i % 3) * 0.18;
          const rockRot = ang * 1.7;
          if (this._queueInstancedStatic(chunk, rKey, { x: rockX, y: 0.22, z: rockZ, rotY: rockRot, targetHeight: rockH, castShadow: false })) {
            this.colliders.push({ type: 'circle', cx: rockX, cz: rockZ, radius: 0.95 });
          } else {
            const rock = this.modelLib.instantiateStatic(rKey, { targetHeight: rockH, castShadow: false });
            if (rock) {
              rock.position.set(rockX, 0.22, rockZ);
              rock.rotation.y = rockRot;
              this._freezeStatic(rock);
              chunk.add(rock);
              this.colliders.push({ type: 'circle', cx: rockX, cz: rockZ, radius: 0.95 });
            }
          }
        }
      }
    }
  }

  _buildChargingStations() {
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.38,
      envMapIntensity: 1.25,
    });
    const solarRoofMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.18,
      metalness: 0.72,
      envMapIntensity: 1.4,
    });
    const postMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.24,
      metalness: 0.35,
      envMapIntensity: 1.2,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.55,
    });
    const greenGlowMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const cyanScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const padMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const signMat = new THREE.MeshBasicMaterial({
      map: this._makeSignTexture('#065f46', '#6ee7b7', ['晴空极速超充站'], 256, 64),
    });

    const ringGeo = new THREE.RingGeometry(2.15, 2.55, 32);
    const haloGeo = new THREE.CylinderGeometry(2.45, 2.45, 2.1, 24, 1, true);

    CHARGING_STATIONS.forEach((st) => {
      const rotY = st.rotY || 0;
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      const g = new THREE.Group();
      g.position.set(st.x, 0, st.z);
      g.rotation.y = rotY;

      const pad = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.6), padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.18;
      g.add(pad);

      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pulseRing = new THREE.Mesh(ringGeo, pulseRingMat);
      pulseRing.rotation.x = -Math.PI / 2;
      pulseRing.position.y = 0.21;
      g.add(pulseRing);

      const chargeHaloMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const chargeHalo = new THREE.Mesh(haloGeo, chargeHaloMat);
      chargeHalo.position.y = 1.15;
      chargeHalo.visible = false;
      g.add(chargeHalo);

      this.chargingStationRings.push({ x: st.x, z: st.z, ring: pulseRing, ringMat: pulseRingMat, halo: chargeHalo, haloMat: chargeHaloMat });

      // 静态结构组：双枪快充桩 + 车轮限位器 + 光伏遮雨棚 + 发光门头
      const staticHub = new THREE.Group();
      [-2.85, -1.35].forEach((px) => {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.62), darkTrimMat);
        plinth.position.set(px, 0.22, -1.65);
        staticHub.add(plinth);

        const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.95, 0.42), postMat);
        body.position.set(px, 1.25, -1.65);
        body.castShadow = true;
        staticHub.add(body);

        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.45), cyanScreenMat);
        screen.position.set(px, 1.56, -1.65);
        staticHub.add(screen);

        const topBand = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.44), greenGlowMat);
        topBand.position.set(px, 2.22, -1.65);
        staticHub.add(topBand);
      });

      // 车位限位防撞条
      const wheelStop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.22), darkTrimMat);
      wheelStop.position.set(0.5, 0.22, -1.45);
      staticHub.add(wheelStop);

      // 光伏双柱悬挑遮雨棚 + 翡翠绿灯带门头
      const roofBase = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 4.6), canopyMat);
      roofBase.position.set(0, 3.65, 0);
      roofBase.castShadow = true;
      staticHub.add(roofBase);

      const solarTop = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.08, 4.1), solarRoofMat);
      solarTop.position.set(0, 3.82, 0);
      staticHub.add(solarTop);

      const glowFascia = new THREE.Mesh(new THREE.BoxGeometry(8.24, 0.1, 4.64), greenGlowMat);
      glowFascia.position.set(0, 3.52, 0);
      staticHub.add(glowFascia);

      const signFront = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.72), signMat);
      signFront.position.set(0, 3.88, 2.34);
      staticHub.add(signFront);

      const signBack = signFront.clone();
      signBack.position.set(0, 3.88, -2.34);
      signBack.rotation.y = Math.PI;
      staticHub.add(signBack);

      [-2.85, -1.35].forEach((px) => {
        const lz = -1.65;
        this.colliders.push({
          type: 'circle',
          cx: st.x + px * cosR + lz * sinR,
          cz: st.z - px * sinR + lz * cosR,
          radius: 0.42,
        });
      });
      [-3.3, 3.3].forEach((cx) => {
        const lz = -1.75;
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.55, 0.36), darkTrimMat);
        col.position.set(cx, 1.82, lz);
        staticHub.add(col);
        this.colliders.push({
          type: 'circle',
          cx: st.x + cx * cosR + lz * sinR,
          cz: st.z - cx * sinR + lz * cosR,
          radius: 0.3,
        });
      });

      this._freezeStatic(staticHub);
      g.add(staticHub);
      this._getChunkGroup(st.x, st.z).add(g);
    });
  }

  _buildTrafficLights() {
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.75,
      roughness: 0.25,
    });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    this.tlEwMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    this.tlNsMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const headMatrices = [];
    const ewMatrices = [];
    const nsMatrices = [];
    const dummy = new THREE.Object3D();

    INTERSECTION_COORDS.forEach((ix) => {
      INTERSECTION_COORDS.forEach((iz) => {
        const corners = [
          { x: ix - 8.3, z: iz - 8.3, ry: 0 },
          { x: ix + 8.3, z: iz + 8.3, ry: Math.PI },
        ];
        corners.forEach((c) => {
          this.colliders.push({ type: 'circle', cx: c.x, cz: c.z, radius: 0.38 });
          const chunk = this._getChunkGroup(c.x, c.z);
          if (this.modelLib && this.modelLib.has('traffic_light')) {
            if (!this._queueInstancedStatic(chunk, 'traffic_light', {
              x: c.x,
              y: 0.12,
              z: c.z,
              rotY: c.ry,
              targetHeight: 4.9,
              castShadow: false,
            })) {
              const tlMesh = this.modelLib.instantiateStatic('traffic_light', {
                targetHeight: 4.9,
                castShadow: false,
              });
              tlMesh.position.set(c.x, 0.12, c.z);
              tlMesh.rotation.y = c.ry;
              this._freezeStatic(tlMesh);
              chunk.add(tlMesh);
            }
          } else {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.0, 10), poleMat);
            pole.position.set(c.x, 2.5, c.z);
            this._freezeStatic(pole);
            chunk.add(pole);
          }

          dummy.position.set(c.x, 5.05, c.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          const m = dummy.matrix.clone();
          headMatrices.push(m);
          ewMatrices.push(m);
          nsMatrices.push(m);
        });

        this.trafficLights.push({ x: ix, z: iz, ewMat: this.tlEwMat, nsMat: this.tlNsMat });
      });
    });

    const addTlBatch = (geo, mat, matrices) => {
      if (!matrices.length) return;
      const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
      matrices.forEach((m, idx) => inst.setMatrixAt(idx, m));
      inst.instanceMatrix.needsUpdate = true;
      this._freezeStatic(inst);
      this.scene.add(inst);
    };
    addTlBatch(new THREE.BoxGeometry(0.68, 0.68, 0.68), boxMat, headMatrices);
    addTlBatch(new THREE.BoxGeometry(0.76, 0.36, 0.36), this.tlEwMat, ewMatrices);
    addTlBatch(new THREE.BoxGeometry(0.36, 0.36, 0.76), this.tlNsMat, nsMatrices);
  }

  getAxisLight(axis) {
    const t = this.lightTimer % 22;
    if (axis === 'ew') {
      if (t < 9) return 'green';
      if (t < 11) return 'yellow';
      return 'red';
    } else {
      if (t < 11) return 'red';
      if (t < 20) return 'green';
      return 'yellow';
    }
  }

  // 全图公路路面安全保护检测（防止任何乔木/椰树误种到主城、外环、跨海大桥或星月岛公路上）
  _isPointOnAnyRoad(x, z, margin = 1.6) {
    const hw = ROAD_WIDTH * 0.5 + margin;
    if (Math.abs(x) <= MAINLAND_HALF + margin && Math.abs(z) <= MAINLAND_HALF + margin) {
      if (ROAD_COORDS.some((rc) => Math.abs(x - rc) < hw || Math.abs(z - rc) < hw)) return true;
    }
    if (Math.abs(x + 540) < hw && Math.abs(z) <= 550) return true;
    if ((Math.abs(z + 540) < hw || Math.abs(z - 540) < hw) && x >= -550 && x <= 374) return true;
    if (x >= -550 && x <= -350 && [-180, 0, 180].some((cz) => Math.abs(z - cz) < hw)) return true;
    if ((z >= -550 && z <= -350) || (z >= 350 && z <= 550)) {
      if ([-180, 0, 180, 360].some((cx) => Math.abs(x - cx) < hw)) return true;
    }
    if (x >= BRIDGE_CONFIG.startX - 8 && x <= BRIDGE_CONFIG.endX + 8 && Math.abs(z) < BRIDGE_CONFIG.halfWidth + margin) {
      return true;
    }
    if (x >= 524 && x <= 676 && Math.abs(z) <= 134) {
      if (ISLAND_X_COORDS.some((ix) => Math.abs(x - ix) < hw)) return true;
      if (ISLAND_Z_COORDS.some((iz) => Math.abs(z - iz) < hw)) return true;
    }
    return false;
  }

  // 优先采用 KayKit 森林自然包风格化行道树（6 款形态轮换，单图集低开销 + 静态矩阵冻结）
  _addLayeredTree(x, z) {
    if (!this.modelLib || this._isPointOnAnyRoad(x, z, 1.8)) return;
    const kkTrees = ['kk_tree_1', 'kk_tree_2', 'kk_tree_3', 'kk_tree_4', 'kk_tree_5', 'kk_tree_6'];
    const fallbackTrees = ['tree_1', 'tree_2', 'birch_1'];
    const useKK = this.modelLib.has('kk_tree_1');
    const pool = useKK ? kkTrees : fallbackTrees;
    const idx = Math.abs(Math.round(x * 0.37 + z * 0.71)) % pool.length;
    const key = this.modelLib.has(pool[idx]) ? pool[idx] : fallbackTrees[idx % fallbackTrees.length];

    if (this.modelLib.has(key)) {
      const h = 5.6 + ((Math.abs(Math.round(x + z)) % 5) * 0.52);
      const rotY = ((x * 13 + z * 7) % 360) * (Math.PI / 180);
      const chunk = this._getChunkGroup(x, z);
      if (this._queueInstancedStatic(chunk, key, { x, y: 0.1, z, rotY, targetHeight: h, castShadow: false, receiveShadow: true })) {
        this.colliders.push({ type: 'circle', cx: x, cz: z, radius: 0.62 });
      } else {
        const tree = this.modelLib.instantiateStatic(key, {
          targetHeight: h,
          castShadow: false,
          receiveShadow: true,
        });
        tree.position.set(x, 0.1, z);
        tree.rotation.y = rotY;
        this._freezeStatic(tree);
        chunk.add(tree);
        this.colliders.push({ type: 'circle', cx: x, cz: z, radius: 0.62 });
      }
    }
  }

  // 真实 3D 热带椰子树模型
  _addPalmTree(x, z) {
    if (this._isPointOnAnyRoad(x, z, 1.8)) return;
    const key = Math.abs(Math.round(x + z)) % 2 === 0 ? 'palm_1' : 'palm_2';
    if (this.modelLib && this.modelLib.has(key)) {
      const h = 6.8 + ((Math.abs(Math.round(x - z)) % 4) * 0.55);
      const rotY = ((x * 19 + z * 11) % 360) * (Math.PI / 180);
      const chunk = this._getChunkGroup(x, z);
      if (!this._queueInstancedStatic(chunk, key, {
        x,
        y: 0.1,
        z,
        rotY,
        targetHeight: h,
        castShadow: false,
        receiveShadow: true,
      })) {
        const palm = this.modelLib.instantiateStatic(key, {
          targetHeight: h,
          castShadow: false,
          receiveShadow: true,
        });
        palm.position.set(x, 0.1, z);
        palm.rotation.y = rotY;
        this._freezeStatic(palm);
        chunk.add(palm);
      }
      this.colliders.push({ type: 'circle', cx: x, cz: z, radius: 0.55 });
    }
  }

  // 全城真 3D 流线型 AI 社会车辆（含跨海大桥穿梭车，四轮真实滚动 + 防叠车车距控制）
  _buildTraffic() {
    const paintPalette = [0xf8fafc, 0x0ea5e9, 0x10b981, 0xef4444, 0x6366f1, 0xf59e0b, 0x334155, 0xec4899];
    const fleetTemplates = [
      { key: 'car_sedan', len: 4.18, customPaint: true },
      { key: 'car_suv', len: 4.25, customPaint: true },
      { key: 'car_hatchback', len: 3.65, customPaint: false },
      { key: 'car_sedan_sports', len: 4.22, customPaint: true },
      { key: 'car_taxi', len: 4.15, customPaint: false },
      { key: 'car_suv_luxury', len: 4.55, customPaint: true },
      { key: 'car_delivery', len: 4.95, customPaint: false },
    ];

    const totalCars = this.isMobile ? 34 : 46;
    for (let i = 0; i < totalCars; i++) {
      const isBridgeShuttle = i >= totalCars - 2;
      const axis = isBridgeShuttle ? 'x' : i % 2 === 0 ? 'x' : 'z';
      const roadLine = isBridgeShuttle ? 0 : ROAD_COORDS[i % ROAD_COORDS.length];
      const dir = isBridgeShuttle ? (i % 2 === 0 ? 1 : -1) : i % 4 < 2 ? 1 : -1;
      const laneOffset = 3.0;

      let tpl = fleetTemplates[i % fleetTemplates.length];
      if (i === 11) tpl = { key: 'car_ambulance', len: 4.85, customPaint: false };
      if (i === 23) tpl = { key: 'car_police', len: 4.3, customPaint: false };

      const paintHex = tpl.customPaint ? paintPalette[i % paintPalette.length] : null;
      const built = this.modelLib
        ? this.modelLib.instantiateVehicle(tpl.key, {
            targetLength: tpl.len,
            paintHex,
            castShadow: false,
            addBrakeStrip: false,
            useClearcoat: false,
            addContactShadow: true,
          })
        : null;

      const car = built ? built.group : new THREE.Group();
      const wheelRollers = built ? built.wheelRollers : [];

      const posAlong = isBridgeShuttle ? 410 + (i % 2) * 80 : -358 + ((i * 47) % 716);
      if (axis === 'x') {
        car.position.set(posAlong, 0.13, roadLine + dir * laneOffset);
        car.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        car.position.set(roadLine - dir * laneOffset, 0.13, posAlong);
        car.rotation.y = dir > 0 ? 0 : Math.PI;
      }

      this.scene.add(car);
      const laneKey = `${axis}_${roadLine}_${dir}`;
      const item = {
        mesh: car,
        wheelRollers,
        axis,
        roadLine,
        dir,
        laneKey,
        isBridgeShuttle,
        speed: tpl.key === 'car_delivery' ? 9.0 : 10.8 + (i % 4) * 2.1,
        boostTimer: 0,
      };
      this.traffic.push(item);
      if (!this._trafficByLane) this._trafficByLane = new Map();
      let laneList = this._trafficByLane.get(laneKey);
      if (!laneList) {
        laneList = [];
        this._trafficByLane.set(laneKey, laneList);
      }
      laneList.push(item);
    }
  }

  // 全城人行道漫步的真 3D 骨骼动画市民行人（覆盖内外环主干道）
  _buildPedestrians() {
    if (!this.modelLib) return;
    const count = this.isMobile ? 20 : 32;
    const walkAvenues = [-300, -180, -120, -60, 0, 60, 120, 180, 300];

    for (let i = 0; i < count; i++) {
      const charKey = CHARACTER_KEYS[i % CHARACTER_KEYS.length];
      const rig = this.modelLib.instantiateCharacter(charKey, {
        height: 1.68 + (i % 3) * 0.04,
        castShadow: false,
      });
      if (!rig) continue;

      const axis = i % 2 === 0 ? 'z' : 'x';
      const road = walkAvenues[i % walkAvenues.length];
      const side = i % 3 === 0 ? -1 : 1;
      const curbOffset = side * 8.45;
      const minBound = -220 + (i % 4) * 35;
      const maxBound = minBound + 95;
      const startPos = minBound + ((i * 23) % 85);
      const dir = i % 2 === 0 ? 1 : -1;

      if (axis === 'z') {
        rig.group.position.set(road + curbOffset, 0.14, startPos);
        rig.group.rotation.y = dir > 0 ? 0 : Math.PI;
      } else {
        rig.group.position.set(startPos, 0.14, road + curbOffset);
        rig.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      this.scene.add(rig.group);
      this.pedestrians.push({
        rig,
        axis,
        roadOffset: road + curbOffset,
        minBound,
        maxBound,
        dir,
        speed: 1.25 + (i % 4) * 0.14,
        phaseOffset: i * 0.85,
      });
    }
  }

  _initBeacon() {
    this.beaconMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.beaconBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 18, 24, 1, true), this.beaconMat);
    this.beaconBeam.position.y = 9;

    this.beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 3.25, 32),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide })
    );
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.y = 0.2;

    this.beaconGroup.add(this.beaconBeam);
    this.beaconGroup.add(this.beaconRing);
    this.beaconGroup.visible = false;
    this.scene.add(this.beaconGroup);
  }

  // 多角色真 3D 候车乘客池（每单根据地点切换不同穿搭男女乘客，招手迎车）
  _initPassengerPool() {
    this.scene.add(this.passengerAnchor);
    this.passengerAnchor.visible = false;

    if (this.modelLib) {
      CHARACTER_KEYS.forEach((key) => {
        const rig = this.modelLib.instantiateCharacter(key, { height: 1.75, castShadow: true });
        if (rig) {
          rig.group.visible = false;
          this.passengerAnchor.add(rig.group);
          this.passengerPool.push(rig);
        }
      });
    }

    this.passengerPin = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.19, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    this.passengerPin.position.y = 2.15;
    this.passengerAnchor.add(this.passengerPin);
  }

  _selectPassengerVariant(seedNum) {
    if (this.passengerPool.length === 0) return;
    const idx = Math.abs(Math.round(seedNum)) % this.passengerPool.length;
    this.passengerPool.forEach((rig, i) => {
      rig.group.visible = i === idx;
    });
    this.activePassengerRig = this.passengerPool[idx];
  }

  _makeParticleTex(kind) {
    const c = document.createElement('canvas');
    if (kind === 'rain') {
      c.width = 16;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(8, 0, 8, 64);
      g.addColorStop(0, 'rgba(219,234,254,0)');
      g.addColorStop(0.25, 'rgba(219,234,254,0.85)');
      g.addColorStop(0.85, 'rgba(255,255,255,0.95)');
      g.addColorStop(1, 'rgba(219,234,254,0)');
      ctx.fillStyle = g;
      ctx.fillRect(6, 2, 4, 60);
    } else {
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // 计算车辆/行人所在位置的地面抬高（马路=0，路沿人行道=0.12，街坊草坪/公园台面=0.22）
  getGroundHeight(x, z) {
    if (Math.abs(x) <= MAINLAND_HALF && Math.abs(z) <= MAINLAND_HALF) {
      let minDx = Infinity;
      let minDz = Infinity;
      for (let i = 0; i < ROAD_COORDS.length; i++) {
        const dx = Math.abs(x - ROAD_COORDS[i]);
        const dz = Math.abs(z - ROAD_COORDS[i]);
        if (dx < minDx) minDx = dx;
        if (dz < minDz) minDz = dz;
      }
      if (minDx > 9.5 && minDz > 9.5) return 0.26;
      if (minDx > 7.2 && minDz > 7.2) return 0.12;
    } else if (x >= ISLAND_BOUNDS.minX && x <= ISLAND_BOUNDS.maxX && z >= ISLAND_BOUNDS.minZ && z <= ISLAND_BOUNDS.maxZ) {
      let minDx = Infinity;
      let minDz = Infinity;
      for (let i = 0; i < ISLAND_X_COORDS.length; i++) {
        const dx = Math.abs(x - ISLAND_X_COORDS[i]);
        if (dx < minDx) minDx = dx;
      }
      for (let i = 0; i < ISLAND_Z_COORDS.length; i++) {
        const dz = Math.abs(z - ISLAND_Z_COORDS[i]);
        if (dz < minDz) minDz = dz;
      }
      if (minDx > 9.5 && minDz > 9.5) return 0.22;
      if (minDx > 7.2 && minDz > 7.2) return 0.12;
    }
    return 0;
  }

  _initRain() {
    const count = this.isMobile ? 420 : 850;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 0.72,
      map: this._makeParticleTex('rain'),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      alphaTest: 0.02,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  _initSnow() {
    const count = this.isMobile ? 240 : 460;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 68;
      positions[i * 3 + 1] = Math.random() * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 68;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.38,
      map: this._makeParticleTex('snow'),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      alphaTest: 0.02,
    });
    this.snowPoints = new THREE.Points(geo, mat);
    this.snowPoints.visible = false;
    this.scene.add(this.snowPoints);
  }

  _initNightSky() {
    // 轻量星空点阵（约 220 颗，单次 Points DrawCall，仅深夜可见）
    const starCount = this.isMobile ? 160 : 240;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.18 + Math.random() * 0.82);
      const r = 310 + Math.random() * 35;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf0f9ff,
      size: 2.6,
      map: this._makeParticleTex('star'),
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      alphaTest: 0.02,
      fog: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    this.nightSkyGroup.add(stars);

    // 极光柔和光幕弧带（单张程序化 Canvas 渐变贴图，AdditiveBlending 零光源开销）
    const ac = document.createElement('canvas');
    ac.width = 512;
    ac.height = 128;
    const actx = ac.getContext('2d');
    actx.clearRect(0, 0, 512, 128);
    for (let x = 0; x < 512; x += 2) {
      const t = x / 512;
      const env = Math.sin(t * Math.PI);
      const wave = 0.55 + 0.45 * Math.sin(t * Math.PI * 6 + 0.8) * Math.cos(t * Math.PI * 3.5);
      const alpha = Math.max(0, env * env * wave * 0.48);
      const g = actx.createLinearGradient(x, 128, x, 8);
      g.addColorStop(0, 'rgba(16, 185, 129, 0)');
      g.addColorStop(0.28, `rgba(52, 211, 153, ${alpha.toFixed(3)})`);
      g.addColorStop(0.62, `rgba(56, 189, 248, ${(alpha * 0.72).toFixed(3)})`);
      g.addColorStop(1, 'rgba(139, 92, 246, 0)');
      actx.fillStyle = g;
      actx.fillRect(x, 0, 3, 128);
    }
    this.auroraTex = new THREE.CanvasTexture(ac);
    this.auroraTex.wrapS = THREE.RepeatWrapping;
    this.auroraTex.colorSpace = THREE.SRGBColorSpace;
    const auroraMat = new THREE.MeshBasicMaterial({
      map: this.auroraTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    });
    const auroraMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(285, 295, 76, 32, 1, true, -Math.PI * 0.58, Math.PI * 1.16),
      auroraMat
    );
    auroraMesh.position.y = 82;
    this.nightSkyGroup.add(auroraMesh);

    this.nightSkyGroup.visible = false;
    this.scene.add(this.nightSkyGroup);
  }

  setWeather(raining) {
    this.isRaining = raining;
    this.rainPoints.visible = raining;
    if (raining && this.isSnowing) {
      this.isSnowing = false;
      if (this.snowPoints) this.snowPoints.visible = false;
    }
    this._applySkyAtmosphere();
  }

  setSnow(snowing) {
    this.isSnowing = Boolean(snowing);
    if (this.snowPoints) this.snowPoints.visible = this.isSnowing;
    if (this.isSnowing && this.isRaining) {
      this.isRaining = false;
      if (this.rainPoints) this.rainPoints.visible = false;
    }
    this._applySkyAtmosphere();
  }

  _makeJailCanvasTex(title, lines, bg = '#1e293b', accent = '#ef4444') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = accent;
    ctx.fillRect(10, 10, 492, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 38);
    ctx.fillStyle = bg === '#f8fafc' ? '#0f172a' : '#e2e8f0';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, 256, 100 + idx * 42);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _getInteriorTextures() {
    if (this._interiorTexCache) return this._interiorTexCache;
    const aniso = this.isMobile ? 2 : 4;
    const makeTex = (w, h, drawFn, rx = 1, ry = 1) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      tex.anisotropy = aniso;
      tex.userData = { shared: true };
      return tex;
    };

    // 1. 实木拼接地板
    const woodFloor = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b98856';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const offset = (r % 2) * (w * 0.5);
        for (let p = -1; p <= 2; p++) {
          const x = p * (w * 0.5) + offset;
          const shade = ((r * 7 + p * 13) % 5 - 2) * 7;
          ctx.fillStyle = `rgb(${184 + shade}, ${134 + shade}, ${86 + shade})`;
          ctx.fillRect(x + 2, y + 2, w * 0.5 - 4, rh - 4);
          ctx.strokeStyle = 'rgba(92,56,28,0.18)';
          ctx.lineWidth = 1.5;
          for (let g = 0; g < 6; g++) {
            const gy = y + 8 + g * ((rh - 14) / 6);
            ctx.beginPath();
            ctx.moveTo(x + 3, gy);
            ctx.bezierCurveTo(x + w * 0.16, gy + 2, x + w * 0.34, gy - 2, x + w * 0.5 - 3, gy);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(62,36,16,0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, w * 0.5 - 2, rh - 2);
        }
      }
    }, 2.5, 2.5);

    // 2. 抛光大理石瓷砖
    const marbleFloor = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, w, h);
      const half = w * 0.5;
      for (let gy = 0; gy < 2; gy++) {
        for (let gx = 0; gx < 2; gx++) {
          const ox = gx * half;
          const oy = gy * half;
          const grad = ctx.createLinearGradient(ox, oy, ox + half, oy + half);
          grad.addColorStop(0, '#f8fafc');
          grad.addColorStop(0.5, '#eef2f6');
          grad.addColorStop(1, '#e2e8f0');
          ctx.fillStyle = grad;
          ctx.fillRect(ox + 2, oy + 2, half - 4, half - 4);
          ctx.strokeStyle = 'rgba(148,163,184,0.34)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(ox + 18, oy + 26 + gx * 30);
          ctx.bezierCurveTo(ox + 95, oy + 85, ox + 150, oy + 115, ox + half - 18, oy + half - 28);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(148,163,184,0.2)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ox + 42, oy + half - 35);
          ctx.quadraticCurveTo(ox + 128, oy + 140, ox + half - 24, oy + 48);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(half, 0); ctx.lineTo(half, h);
      ctx.moveTo(0, half); ctx.lineTo(w, half);
      ctx.stroke();
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }, 3, 3);

    // 3. 家具橡木/胡桃木纹（浅底便于材质着色）
    const furnitureWood = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e5d4be';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        const y = (i / 48) * h;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(92,58,30,0.22)' : 'rgba(130,88,48,0.14)';
        ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + Math.sin(i * 0.7) * 5, w * 0.66, y - Math.cos(i * 0.5) * 5, w, y);
        ctx.stroke();
      }
      // 柔和木节
      ctx.strokeStyle = 'rgba(92,58,30,0.18)';
      ctx.lineWidth = 1.5;
      for (let r = 6; r <= 18; r += 4) {
        ctx.beginPath();
        ctx.ellipse(w * 0.68, h * 0.42, r * 1.6, r * 0.65, 0.12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }, 1, 1);

    // 4. 菱形绗缝被褥纹理（白底便于材质着色）
    const quiltFabric = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      const step = 32;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const g = ctx.createRadialGradient(x + step * 0.5, y + step * 0.5, 2, x + step * 0.5, y + step * 0.5, step * 0.7);
          g.addColorStop(0, 'rgba(255,255,255,0.28)');
          g.addColorStop(1, 'rgba(100,116,139,0.12)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, step, step);
        }
      }
      ctx.strokeStyle = 'rgba(71,85,105,0.26)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      for (let i = -h; i < w + h; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
      }
      ctx.setLineDash([]);
    }, 2, 2);

    // 5. 编织粗花呢沙发面料（白底便于材质着色）
    const sofaFabric = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = (y / 4) % 2 === 0 ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.18)';
        ctx.fillRect(0, y, w, 2);
      }
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = (x / 4) % 2 === 0 ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.12)';
        ctx.fillRect(x, 0, 2, h);
      }
      ctx.strokeStyle = 'rgba(30,41,59,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
    }, 2, 2);

    // 6. 亚麻棉布枕头纹理
    const pillowLinen = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = 'rgba(100,116,139,0.06)';
        ctx.fillRect(0, y, w, 1);
      }
      for (let x = 0; x < w; x += 3) {
        ctx.fillStyle = 'rgba(100,116,139,0.05)';
        ctx.fillRect(x, 0, 1, h);
      }
      ctx.strokeStyle = 'rgba(100,116,139,0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.setLineDash([]);
    }, 1, 1);

    // 7. 哑光乳胶漆/灰泥墙面微肌理（纯平铺无横向暗带，避免高平铺重复时在墙腰产生接缝条纹）
    const wallPlaster = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % w;
        const y = (i * 137) % h;
        const r = 1 + (i % 3);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.08)' : 'rgba(255,255,255,0.16)';
        ctx.fillRect(x, y, r, r);
      }
    }, 3, 2);

    // 8. 实木雕花入户门板
    const doorPanel = makeTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#d4b494';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = 'rgba(92,52,24,0.14)';
        ctx.lineWidth = 1.5;
        const x = (i / 40) * w;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(i) * 4, h); ctx.stroke();
      }
      const drawRecess = (rx, ry, rw, rh) => {
        ctx.fillStyle = 'rgba(72,40,18,0.16)';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = 'rgba(54,28,12,0.45)';
        ctx.lineWidth = 4;
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.strokeStyle = 'rgba(255,244,228,0.38)';
        ctx.lineWidth = 2;
        ctx.strokeRect(rx + 6, ry + 6, rw - 12, rh - 12);
      };
      drawRecess(30, 36, w - 60, 195);
      drawRecess(30, 268, w - 60, 206);
      ctx.strokeStyle = 'rgba(54,28,12,0.5)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }, 1, 1);

    // 9. 北欧几何编织地毯
    const rugPattern = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e7e2d8';
      ctx.fillRect(0, 0, w, h);
      // 细微编织纹理
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = 'rgba(120,113,108,0.08)';
        ctx.fillRect(0, y, w, 2);
      }
      // 外边框
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.strokeRect(26, 26, w - 52, h - 52);
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, w - 84, h - 84);
      // 居中菱形几何线条
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const cx = 112 + col * 144;
          const cy = 112 + row * 144;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 52);
          ctx.lineTo(cx + 52, cy);
          ctx.lineTo(cx, cy + 52);
          ctx.lineTo(cx - 52, cy);
          ctx.closePath();
          ctx.stroke();
        }
      }
    }, 1, 1);

    // 10. 极简海岸夕阳装饰画
    const wallArt = makeTex(256, 256, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      sky.addColorStop(0, '#1e3a5f');
      sky.addColorStop(0.55, '#f97316');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.65);
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.45, 34, 0, Math.PI * 2);
      ctx.fill();
      const sea = ctx.createLinearGradient(0, h * 0.62, 0, h);
      sea.addColorStop(0, '#0f766e');
      sea.addColorStop(1, '#0f172a');
      ctx.fillStyle = sea;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      ctx.fillStyle = 'rgba(253,224,71,0.45)';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(w * 0.52 - 28 + i * 3, h * 0.66 + i * 11, 56 - i * 6, 4);
      }
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    }, 1, 1);

    // 11. 咖啡馆/书房实木满格书架贴图
    const bookshelfFront = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, w, h);
      const bookPalette = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#f8fafc', '#ec4899', '#14b8a6'];
      const shelves = 4;
      const sh = h / shelves;
      for (let s = 0; s < shelves; s++) {
        const sy = s * sh;
        ctx.fillStyle = '#3b2414';
        ctx.fillRect(8, sy + 6, w - 16, sh - 12);
        let bx = 12;
        let idx = s * 5;
        while (bx < w - 22) {
          const bw = 11 + (idx % 4) * 4;
          const bh = sh - 18 - (idx % 3) * 6;
          ctx.fillStyle = bookPalette[idx % bookPalette.length];
          ctx.fillRect(bx, sy + sh - 6 - bh, bw - 1, bh);
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(bx + 2, sy + sh - 6 - bh + 5, bw - 5, 3);
          bx += bw + 1;
          idx++;
        }
        ctx.fillStyle = '#7c4a2d';
        ctx.fillRect(0, sy + sh - 7, w, 7);
      }
    }, 1, 1);

    // 12. 暖色复古文化砖墙（咖啡馆 / 深夜食肆）
    const warmBrickWall = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e7dfd3';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 4;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = 236 + ((r * 7 + c * 13) % 14) - 7;
          ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 18})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          ctx.fillStyle = 'rgba(120,80,50,0.08)';
          ctx.fillRect(c * bw + off + 2, r * bh + bh - 6, bw - 4, 4);
        }
      }
    }, 4, 2);

    // 13. 复古港风/中式陶土地砖（深夜食肆 / 面馆）
    const dinerTileFloor = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#5c2d1e';
      ctx.fillRect(0, 0, w, h);
      const step = w / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const warm = (r + c) % 2 === 0;
          ctx.fillStyle = warm ? '#b45334' : '#d6a276';
          ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
          ctx.strokeStyle = 'rgba(255,245,230,0.16)';
          ctx.lineWidth = 2;
          ctx.strokeRect(c * step + 6, r * step + 6, step - 12, step - 12);
        }
      }
    }, 4, 4);

    // 14. 24H 便利店发光冷饮冰柜陈列贴图
    const martFridgeDrinks = makeTex(256, 512, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#e0f2fe');
      bg.addColorStop(1, '#bae6fd');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const colors = ['#ef4444', '#38bdf8', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#0ea5e9'];
      const rows = 5;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const sy = r * rh;
        ctx.fillStyle = '#334155';
        ctx.fillRect(6, sy + rh - 12, w - 12, 10);
        for (let c = 0; c < 6; c++) {
          const bx = 14 + c * 39;
          const col = colors[(r * 3 + c) % colors.length];
          ctx.fillStyle = col;
          ctx.fillRect(bx, sy + 24, 28, rh - 38);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(bx + 7, sy + 14, 14, 10);
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.fillRect(bx + 3, sy + 42, 22, 14);
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(bx + 4, sy + 26, 5, rh - 44);
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }, 1, 1);

    // 15. 便利店零食货架满载陈列贴图
    const martShelfGoods = makeTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, w, h);
      const packCols = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#fb923c', '#c084fc', '#f472b6'];
      const rows = 3;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const sy = r * rh;
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, sy + rh - 10, w, 10);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(0, sy + rh - 14, w, 4);
        for (let c = 0; c < 11; c++) {
          const px = 8 + c * 46;
          const col = packCols[(r * 4 + c) % packCols.length];
          ctx.fillStyle = col;
          ctx.fillRect(px, sy + 12, 38, rh - 28);
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillRect(px + 5, sy + 24, 28, 12);
          ctx.fillStyle = 'rgba(15,23,42,0.22)';
          ctx.fillRect(px + 8, sy + 42, 22, 5);
        }
      }
    }, 1, 1);

    // 16. 深夜面馆书法立轴挂画
    const dinerScrollArt = makeTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(18, 28, w - 36, h - 56);
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 34, w - 48, h - 68);
      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 54px serif';
      ctx.textAlign = 'center';
      ['烟', '火', '人', '间'].forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.5, 118 + idx * 84);
      });
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(w * 0.5 + 34, h - 122, 34, 34);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 18px serif';
      ctx.fillText('味', w * 0.5 + 51, h - 98);
    }, 1, 1);

    // 17. 福彩站喜庆海报 + 刮刮乐票面贴图
    const lotteryPoster = makeTex(256, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#991b1b');
      g.addColorStop(1, '#dc2626');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('好运连连', w * 0.5, 108);
      ctx.fillStyle = '#fffbeb';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('即开刮刮乐', w * 0.5, 170);
      ctx.beginPath();
      ctx.arc(w * 0.5, 290, 68, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('◈5000', w * 0.5, 302);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('祝师傅一路发财', w * 0.5, 430);
    }, 1, 1);

    const scratchTicketTex = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(10, 10, w - 20, 26);
      ctx.fillStyle = '#94a3b8';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.arc(28 + c * 36, 62 + r * 36, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, 1, 1);

    // 18. 极客工坊碳纤维科技墙 + OBD 诊断屏幕贴图
    const geekTechWall = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56,189,248,0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(56,189,248,0.28)';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillRect(c * 64 + 6, r * 64 + 6, 6, 6);
        }
      }
    }, 4, 2);

    const geekMonitorTex = makeTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('EV OBD-II TELEMETRY', 16, 28);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 94);
      ctx.lineTo(68, 72);
      ctx.lineTo(116, 82);
      ctx.lineTo(176, 46);
      ctx.lineTo(238, 52);
      ctx.stroke();
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(16, 102, 165, 10);
    }, 1, 1);

    // 19. 工业复古红砖墙（青年 Loft 挑高主题墙）
    const brickWall = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d6cfc7';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 4;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = ((r * 11 + c * 17) % 7) - 3;
          ctx.fillStyle = `rgb(${156 + v * 6}, ${76 + v * 4}, ${58 + v * 3})`;
          ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          ctx.fillStyle = 'rgba(40,18,12,0.14)';
          ctx.fillRect(c * bw + off + 2, r * bh + bh - 6, bw - 4, 4);
        }
      }
    }, 3, 2);

    // 20. 南法地中海暖陶土方砖（滨海花语叠拼洋房）
    const terracottaFloor = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e7d7c5';
      ctx.fillRect(0, 0, w, h);
      const step = w / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const delta = ((r * 7 + c * 13) % 5) * 4 - 8;
          ctx.fillStyle = `rgb(${201 + delta}, ${126 + Math.round(delta * 0.7)}, ${94 + Math.round(delta * 0.5)})`;
          ctx.fillRect(c * step + 3, r * step + 3, step - 6, step - 6);
          ctx.strokeStyle = 'rgba(255,244,230,0.22)';
          ctx.lineWidth = 2;
          ctx.strokeRect(c * step + 7, r * step + 7, step - 14, step - 14);
        }
      }
    }, 4, 4);

    // 21. 黑曜石金纹大理石地砖（270° 云端天际大平层暗黑轻奢风）
    const darkMarbleFloor = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#141820';
      ctx.fillRect(0, 0, w, h);
      const half = w * 0.5;
      for (let gy = 0; gy < 2; gy++) {
        for (let gx = 0; gx < 2; gx++) {
          const ox = gx * half;
          const oy = gy * half;
          const grad = ctx.createLinearGradient(ox, oy, ox + half, oy + half);
          grad.addColorStop(0, '#1e2430');
          grad.addColorStop(0.5, '#181c24');
          grad.addColorStop(1, '#232936');
          ctx.fillStyle = grad;
          ctx.fillRect(ox + 2, oy + 2, half - 4, half - 4);
          ctx.strokeStyle = 'rgba(212,175,55,0.26)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ox + 16, oy + 30 + gx * 28);
          ctx.bezierCurveTo(ox + 92, oy + 88, ox + 154, oy + 116, ox + half - 20, oy + half - 26);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(226,232,240,0.14)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ox + 38, oy + half - 30);
          ctx.quadraticCurveTo(ox + 124, oy + 136, ox + half - 28, oy + 44);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(212,175,55,0.24)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(half, 0); ctx.lineTo(half, h);
      ctx.moveTo(0, half); ctx.lineTo(w, half);
      ctx.stroke();
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }, 3.5, 3.5);

    // 22. 深炭香槟金轻奢地毯（云端大平层会客厅）
    const darkLuxRug = makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#272c36';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        ctx.fillStyle = y % 10 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(10,14,20,0.12)';
        ctx.fillRect(0, y, w, 2);
      }
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 8;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.strokeStyle = 'rgba(212,175,55,0.48)';
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 38, w - 76, h - 76);
    }, 1, 1);

    // 23. 极简水墨云山挂画（两居茶室 / 庄园艺术画廊）
    const inkArt = makeTex(256, 256, (ctx, w, h) => {
      const paper = ctx.createLinearGradient(0, 0, 0, h);
      paper.addColorStop(0, '#f5efe6');
      paper.addColorStop(1, '#e7dfd3');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(148,163,184,0.38)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w * 0.34, h * 0.42);
      ctx.lineTo(w * 0.68, h * 0.62);
      ctx.lineTo(w, h * 0.38);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(30,41,59,0.72)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.85);
      ctx.lineTo(w * 0.28, h * 0.54);
      ctx.lineTo(w * 0.56, h * 0.74);
      ctx.lineTo(w * 0.82, h * 0.48);
      ctx.lineTo(w, h * 0.68);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(w * 0.78, h * 0.2, 16, 16);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    }, 1, 1);

    this._interiorTexCache = {
      woodFloor,
      marbleFloor,
      furnitureWood,
      quiltFabric,
      sofaFabric,
      pillowLinen,
      wallPlaster,
      doorPanel,
      rugPattern,
      wallArt,
      bookshelfFront,
      warmBrickWall,
      dinerTileFloor,
      martFridgeDrinks,
      martShelfGoods,
      dinerScrollArt,
      lotteryPoster,
      scratchTicketTex,
      geekTechWall,
      geekMonitorTex,
      brickWall,
      terracottaFloor,
      darkMarbleFloor,
      darkLuxRug,
      inkArt,
    };
    return this._interiorTexCache;
  }

  _buildJailCell() {
    const g = this.jailGroup;
    const cx = JAIL_CENTER.x;
    const cz = JAIL_CENTER.z;
    g.position.set(cx, 0, cz);
    g.visible = false;

    const itex = this._getInteriorTextures();
    const floorMat = this.texLib
      ? this.texLib.createPBRMaterial('concrete_floor_01', 3.0, 3.8, { color: 0x64748b, roughness: 0.88 })
      : new THREE.MeshLambertMaterial({ color: 0x475569, map: itex.wallPlaster });
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x8b97a4, map: itex.wallPlaster });
    const wainscotMat = new THREE.MeshLambertMaterial({ color: 0x334155, map: itex.wallPlaster });
    const ceilMat = new THREE.MeshLambertMaterial({ color: 0x2b3544 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.78 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6d48, map: itex.furnitureWood, roughness: 0.65 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, map: itex.quiltFabric, roughness: 0.88 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, map: itex.pillowLinen, roughness: 0.9 });
    const sinkMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.75 });

    // 地面（含门外走廊）与顶棚
    const floor = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.2, 10.6), floorMat);
    floor.position.set(0, -0.1, -1.6);
    g.add(floor);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.2, 10.6), ceilMat);
    ceil.position.set(0, 3.4, -1.6);
    g.add(ceil);

    // 左、右、后三面实体监室墙 + 门外走廊尽头墙
    const addWall = (w, h, d, x, y, z, mat = wallMat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
    };
    addWall(0.3, 3.4, 10.6, -4.0, 1.7, -1.6);
    addWall(0.3, 3.4, 10.6, 4.0, 1.7, -1.6);
    addWall(8.2, 3.4, 0.3, 0, 1.7, 3.2);
    addWall(8.2, 3.4, 0.3, 0, 1.7, -6.6, wainscotMat);
    // 深色墙裙
    addWall(0.06, 1.15, 6.4, -3.83, 0.58, 0.0, wainscotMat);
    addWall(0.06, 1.15, 6.4, 3.83, 0.58, 0.0, wainscotMat);
    addWall(7.7, 1.15, 0.06, 0, 0.58, 3.03, wainscotMat);

    // 正前方整排监狱铁栏杆（z = -3.0）
    const barGeo = new THREE.CylinderGeometry(0.036, 0.036, 3.3, 8);
    for (let i = -10; i <= 10; i++) {
      const bar = new THREE.Mesh(barGeo, steelMat);
      bar.position.set(i * 0.36, 1.65, -3.0);
      g.add(bar);
    }
    const hBeamGeo = new THREE.BoxGeometry(7.8, 0.09, 0.09);
    [0.18, 1.55, 3.15].forEach((y) => {
      const beam = new THREE.Mesh(hBeamGeo, steelMat);
      beam.position.set(0, y, -3.0);
      g.add(beam);
    });
    // 铁门大挂锁牌
    const lockBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.7 }));
    lockBox.position.set(0.36, 1.4, -2.96);
    g.add(lockBox);

    // 走廊对面醒目标牌：晴空市看守所 · 拘留三室
    const hallSignTex = this._makeJailCanvasTex(
      '晴空市公安交警 · 行政拘留所',
      ['拘留三室 · 严禁闯红灯与危险驾驶', '遵守交通法规 · 平安驶向下一站'],
      '#0f172a',
      '#2563eb'
    );
    const hallSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.6),
      new THREE.MeshBasicMaterial({ map: hallSignTex })
    );
    hallSign.position.set(0, 1.9, -6.42);
    g.add(hallSign);

    // 左侧铁架单人床 + 豆腐块被子
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-2.65, 0, 0.9);
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 2.3), woodMat);
    bedBase.position.y = 0.52;
    bedGroup.add(bedBase);
    const legGeo = new THREE.BoxGeometry(0.08, 0.95, 0.08);
    [[-0.68, -1.1], [0.68, -1.1], [-0.68, 1.1], [0.68, 1.1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(lx, 0.48, lz);
      bedGroup.add(leg);
    });
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.42), pillowMat);
    pillow.position.set(0, 0.66, 0.78);
    bedGroup.add(pillow);
    const quilt = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.72), blanketMat);
    quilt.position.set(0, 0.7, -0.42);
    bedGroup.add(quilt);
    g.add(bedGroup);

    // 右墙《交规反思守则》海报
    const rulesTex = this._makeJailCanvasTex(
      '《交通法规反思守则》',
      ['1. 路口红灯停绿灯行，闯红灯记 3 分', '2. 市区严禁超速飙车与危险肇事', '3. 记满 12 分依法拘留并处违章罚金'],
      '#f8fafc',
      '#dc2626'
    );
    const rulesBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 1.05),
      new THREE.MeshBasicMaterial({ map: rulesTex })
    );
    rulesBoard.position.set(3.82, 1.72, -0.2);
    rulesBoard.rotation.y = -Math.PI / 2;
    g.add(rulesBoard);

    // 右后角不锈钢洗手台 + 小圆凳
    const sink = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.55), sinkMat);
    sink.position.set(3.45, 0.425, 2.35);
    g.add(sink);
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.46, 12), steelMat);
    stool.position.set(2.55, 0.23, 0.45);
    g.add(stool);

    // 后墙高窗铁栅栏（透进月光）
    const winPane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 0.68),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd })
    );
    winPane.position.set(0, 2.45, 3.03);
    winPane.rotation.y = Math.PI;
    g.add(winPane);
    for (let i = -3; i <= 3; i++) {
      const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6), steelMat);
      wb.position.set(i * 0.24, 2.45, 2.98);
      g.add(wb);
    }

    // 角落监控摄像头 + 闪烁红灯
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.3), steelMat);
    camBody.position.set(-3.55, 2.95, -2.55);
    camBody.rotation.set(0.35, -0.6, 0);
    g.add(camBody);
    this.jailCamDotMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const camDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), this.jailCamDotMat);
    camDot.position.set(-3.45, 2.92, -2.42);
    g.add(camDot);

    // 监室顶灯与门外警灯
    const bulbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.08, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    bulbMesh.position.set(0, 3.26, 0);
    g.add(bulbMesh);
    const cellLight = new THREE.PointLight(0xfffbeb, 2.8, 13, 1.2);
    cellLight.position.set(0, 3.0, 0.2);
    g.add(cellLight);

    this.jailSirenLight = new THREE.PointLight(0xef4444, 1.9, 12, 1.3);
    this.jailSirenLight.position.set(0, 2.6, -4.6);
    g.add(this.jailSirenLight);

    this.scene.add(g);

    this.jailInteractables = [
      { id: 'bed', x: cx - 2.35, z: cz + 0.9, radius: 2.3, label: '躺上铁架床熄灯睡觉 · 熬过今天 [F]' },
      { id: 'rules', x: cx + 3.05, z: cz - 0.2, radius: 2.3, label: '面壁背诵交规 · 反思今天 [F]' },
      { id: 'bars', x: cx, z: cz - 2.55, radius: 2.1, label: '扶着铁窗反省 · 眺望外面 [F]' },
    ];
  }

  setJailVisible(visible) {
    if (this.jailGroup) {
      this.jailGroup.visible = Boolean(visible);
    }
    this.markShadowDirty();
  }

  updateJail(dt) {
    if (!this.jailGroup || !this.jailGroup.visible) return;
    this._jailClock += dt;
    if (this.jailSirenLight) {
      const isRed = Math.floor(this._jailClock * 2.2) % 2 === 0;
      this.jailSirenLight.color.setHex(isRed ? 0xef4444 : 0x3b82f6);
      this.jailSirenLight.intensity = 1.6 + Math.abs(Math.sin(this._jailClock * 5.0)) * 0.9;
    }
    if (this.jailCamDotMat) {
      const blink = Math.floor(this._jailClock * 1.8) % 2 === 0;
      this.jailCamDotMat.color.setHex(blink ? 0xff2222 : 0x450a0a);
    }
  }

  _makeHomeVistaTexture(houseId, isNight) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 175);
    if (houseId === 'shared_room') {
      skyGrad.addColorStop(0, isNight ? '#1e293b' : '#cbd5e1');
      skyGrad.addColorStop(1, isNight ? '#334155' : '#94a3b8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = isNight ? '#273244' : '#7b8794';
      ctx.fillRect(0, 26, 512, 230);
      for (let x = 26; x < 490; x += 68) {
        for (let y = 44; y < 220; y += 54) {
          ctx.fillStyle = isNight && (x + y) % 3 === 0 ? '#fde68a' : '#475569';
          ctx.fillRect(x, y, 36, 30);
        }
      }
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      for (let x = 0; x <= 512; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
    } else {
      if (isNight) {
        skyGrad.addColorStop(0, '#091126');
        skyGrad.addColorStop(0.6, '#172a4f');
        skyGrad.addColorStop(1, '#1e3a5f');
      } else {
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(0.65, '#93c5fd');
        skyGrad.addColorStop(1, '#fef3c7');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 512, 170);

      if (isNight) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 42; i++) {
          ctx.fillRect((i * 73) % 508, (i * 29) % 100, 2, 2);
        }
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(410, 48, 16, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(400, 52, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      const isSeaView = houseId === 'garden_villa' || houseId === 'river_penthouse' || houseId === 'cliff_mansion';
      if (isSeaView) {
        const seaG = ctx.createLinearGradient(0, 155, 0, 256);
        seaG.addColorStop(0, isNight ? '#0c2748' : '#0284c7');
        seaG.addColorStop(1, isNight ? '#07172b' : '#38bdf8');
        ctx.fillStyle = seaG;
        ctx.fillRect(0, 155, 512, 101);
        ctx.fillStyle = isNight ? 'rgba(254,240,138,0.28)' : 'rgba(255,255,255,0.35)';
        for (let y = 166; y < 246; y += 12) {
          ctx.fillRect(350 - (y - 166) * 0.4, y, 80 + (y - 166) * 0.6, 2.5);
        }
      } else {
        ctx.fillStyle = isNight ? '#0f172a' : '#86efac';
        ctx.fillRect(0, 165, 512, 91);
      }

      if (houseId !== 'cliff_mansion') {
        const bCols = isNight ? '#111c33' : '#64748b';
        for (let i = 0; i < 14; i++) {
          const bx = i * 38;
          const bh = 38 + ((i * 31) % 68);
          ctx.fillStyle = bCols;
          ctx.fillRect(bx, 162 - bh, 30, bh);
          if (isNight) {
            ctx.fillStyle = '#fde047';
            for (let wy = 166 - bh; wy < 156; wy += 10) {
              if ((i + wy) % 2 === 0) ctx.fillRect(bx + 6, wy, 5, 5);
              if ((i + wy) % 3 === 0) ctx.fillRect(bx + 17, wy, 5, 5);
            }
          }
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { disposable: true };
    return tex;
  }

  _makeHomeScreenTexture(mode = 0, houseName = '晴空小家') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 288;
    const ctx = c.getContext('2d');
    const m = ((mode % 4) + 4) % 4;
    if (m === 0) {
      const g = ctx.createLinearGradient(0, 0, 512, 288);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(1, '#1e3a5f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 288);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(28, 26, 138, 28);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 15px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('晴空财经 · LIVE', 38, 45);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('晴空海滨城晚高峰热力指数上升', 28, 88);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(`${houseName} · 居家智能看板已同步`, 28, 114);
      const bars = [62, 95, 78, 124, 108, 138, 116];
      bars.forEach((bh, i) => {
        ctx.fillStyle = i >= 4 ? '#f59e0b' : '#38bdf8';
        ctx.fillRect(36 + i * 64, 248 - bh, 38, bh);
      });
    } else if (m === 1) {
      const sky = ctx.createLinearGradient(0, 0, 0, 195);
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.55, '#fb7185');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 512, 195);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(368, 115, 42, 0, Math.PI * 2);
      ctx.fill();
      const sea = ctx.createLinearGradient(0, 195, 0, 288);
      sea.addColorStop(0, '#0284c7');
      sea.addColorStop(1, '#0f172a');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 195, 512, 93);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.38)';
      for (let y = 206; y < 276; y += 12) {
        ctx.fillRect(310 - (y - 206) * 0.6, y, 115 + (y - 206) * 0.9, 3);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 20px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('治愈海岸日落 · SUNSET COAST', 26, 42);
    } else if (m === 2) {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, 512, 288);
      const roadG = ctx.createLinearGradient(0, 140, 0, 260);
      roadG.addColorStop(0, '#0f172a');
      roadG.addColorStop(1, '#1e293b');
      ctx.fillStyle = roadG;
      ctx.fillRect(0, 145, 512, 120);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(246, 145);
      ctx.lineTo(266, 145);
      ctx.lineTo(310, 262);
      ctx.lineTo(202, 262);
      ctx.closePath();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 24; i++) {
        ctx.fillRect((i * 73) % 500, 32 + ((i * 29) % 100), 2, 2);
      }
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 512, 32);
      ctx.fillRect(0, 256, 512, 32);
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('ON AIR · 午夜兜风公路影院', 30, 88);
    } else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 512, 288);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 472, 248);
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('STANDBY', 256, 134);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(`晴空智能家居 · ${houseName}`, 256, 174);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { disposable: true };
    return tex;
  }

  cycleHomeScreen() {
    this._homeScreenMode = (this._homeScreenMode + 1) % 4;
    const labels = ['晴空资讯频道', '治愈海岸壁纸', '深夜公路影院', '息屏待机'];
    if (this._homeScreenMat) {
      if (this._homeScreenMat.map?.userData?.disposable) {
        this._homeScreenMat.map.dispose();
      }
      const nextTex = this._makeHomeScreenTexture(this._homeScreenMode, this._homeScreenHouseName || '晴空小家');
      this._homeScreenMat.map = nextTex;
      this._homeScreenMat.needsUpdate = true;
    }
    return { mode: this._homeScreenMode, label: labels[this._homeScreenMode] };
  }

  triggerHomeCoffeeSteam() {
    this._homeCoffeeTimer = 5.0;
    if (this._homeCoffeeSteam) {
      this._homeCoffeeSteam.visible = true;
    }
  }

  setHomeMusicPlaying(playing) {
    this._homeMusicPlaying = Boolean(playing);
    if (this._homeSpeakerLedMat) {
      this._homeSpeakerLedMat.color.setHex(this._homeMusicPlaying ? 0x34d399 : 0x64748b);
      this._homeSpeakerLedMat.emissive.setHex(this._homeMusicPlaying ? 0x10b981 : 0x0f172a);
      this._homeSpeakerLedMat.emissiveIntensity = this._homeMusicPlaying ? 1.1 : 0.1;
    }
  }

  boostHomePoolShimmer() {
    this._homePoolBoost = 4.0;
  }

  toggleHomeFan() {
    this._homeFanOn = !this._homeFanOn;
    return this._homeFanOn;
  }

  _buildFireplace(g, x, y, z, width = 2.0, rotY = 0, stoneMat) {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    fg.rotation.y = rotY;
    const frameMat = stoneMat || new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.4 });
    const recessMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.72, 0.52), frameMat);
    base.position.y = 0.36;
    const recess = new THREE.Mesh(new THREE.BoxGeometry(width - 0.36, 0.42, 0.24), recessMat);
    recess.position.set(0, 0.34, 0.16);
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.25,
      roughness: 0.6,
    });
    const ember = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, 0.08, 0.18), emberMat);
    ember.position.set(0, 0.16, 0.2);
    fg.add(base, recess, ember);
    const flameColors = [0xfef08a, 0xfb923c, 0xf97316, 0xfde047];
    for (let i = 0; i < 4; i++) {
      const fMat = new THREE.MeshBasicMaterial({
        color: flameColors[i % flameColors.length],
        transparent: true,
        opacity: 0.86,
      });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 6), fMat);
      flame.position.set((i - 1.5) * (width * 0.18), 0.29, 0.21);
      fg.add(flame);
      this._homeFireplaceFlames.push(flame);
    }
    g.add(fg);
    return fg;
  }

  _buildGrandPiano(g, x, z, brassMat) {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    pg.rotation.y = -Math.PI * 0.22;
    const lacquerMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.12, metalness: 0.35 });
    const whiteKeyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.32, 1.35), lacquerMat);
    mainBody.position.set(0, 0.88, 0);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.32, 18), lacquerMat);
    tail.position.set(-0.12, 0.88, -0.62);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.04, 1.65), lacquerMat);
    lid.position.set(-0.22, 1.32, -0.22);
    lid.rotation.z = 0.42;
    const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 6), brassMat);
    prop.position.set(0.45, 1.18, -0.15);
    prop.rotation.z = -0.15;
    const keyBed = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 0.38), lacquerMat);
    keyBed.position.set(0, 0.78, 0.72);
    const keys = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.24), whiteKeyMat);
    keys.position.set(0, 0.83, 0.74);
    pg.add(mainBody, tail, lid, prop, keyBed, keys);

    [[-0.68, 0.65], [0.68, 0.65], [-0.1, -1.05]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 0.74, 8), lacquerMat);
      leg.position.set(lx, 0.37, lz);
      pg.add(leg);
    });
    const lyre = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.06), lacquerMat);
    lyre.position.set(0, 0.36, 0.42);
    const pedals = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.14), brassMat);
    pedals.position.set(0, 0.05, 0.46);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.42), leatherMat);
    bench.position.set(0, 0.48, 1.28);
    [[-0.38, 1.12], [0.38, 1.12], [-0.38, 1.44], [0.38, 1.44]].forEach(([bx, bz]) => {
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05), lacquerMat);
      bLeg.position.set(bx, 0.23, bz);
      pg.add(bLeg);
    });
    pg.add(lyre, pedals, bench);
    g.add(pg);
    return pg;
  }

  _addHomeInteractMarker(group, x, z, colorHex = 0xf59e0b) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 20), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.025, z);
    group.add(ring);
    this._homeInteractMarkers.push(ringMat);
    return ring;
  }

  _buildHomePlant(group, px, pz, potMat, scale = 1.0) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.scale.setScalar(scale);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 14), potMat);
    pot.position.y = 0.28;
    pg.add(pot);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.1, 7), trunkMat);
    trunk.position.y = 0.95;
    pg.add(trunk);
    [
      [0, 1.58, 0, 0.34],
      [0.24, 1.38, 0.16, 0.24],
      [-0.22, 1.44, -0.18, 0.26],
      [0.14, 1.24, -0.22, 0.2],
    ].forEach(([lx, ly, lz, r]) => {
      const cl = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      cl.position.set(lx, ly, lz);
      pg.add(cl);
    });
    group.add(pg);
  }

  _addHomeGlassWallX(g, xPos, zStart, zEnd, H, floorMat, mullionMat, glassMat) {
    const span = zEnd - zStart;
    const czMid = (zStart + zEnd) * 0.5;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, span), floorMat);
    curb.position.set(xPos, 0.09, czMid);
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, span), mullionMat);
    header.position.set(xPos, H - 0.13, czMid);
    g.add(curb, header);
    const nCols = Math.max(2, Math.round(span / 3.2));
    for (let i = 0; i <= nCols; i++) {
      const pz = zStart + (span * i) / nCols;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.1, H, 0.1), mullionMat);
      col.position.set(xPos, H * 0.5, pz);
      g.add(col);
    }
    const glassH = H - 0.44;
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(span, glassH), glassMat);
    gp.rotation.y = Math.PI / 2;
    gp.position.set(xPos, 0.18 + glassH * 0.5, czMid);
    g.add(gp);
  }

  _addHomeGlassWallZ(g, zPos, xStart, xEnd, H, floorMat, mullionMat, glassMat) {
    const span = xEnd - xStart;
    const cxMid = (xStart + xEnd) * 0.5;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(span, 0.18, 0.2), floorMat);
    curb.position.set(cxMid, 0.09, zPos);
    const header = new THREE.Mesh(new THREE.BoxGeometry(span, 0.26, 0.22), mullionMat);
    header.position.set(cxMid, H - 0.13, zPos);
    g.add(curb, header);
    const nCols = Math.max(2, Math.round(span / 3.2));
    for (let i = 0; i <= nCols; i++) {
      const px = xStart + (span * i) / nCols;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.1, H, 0.1), mullionMat);
      col.position.set(px, H * 0.5, zPos);
      g.add(col);
    }
    const glassH = H - 0.44;
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(span, glassH), glassMat);
    gp.position.set(cxMid, 0.18 + glassH * 0.5, zPos);
    g.add(gp);
  }

  _createHomeScreenMesh(g, w, h, x, y, z, rotY, houseName) {
    this._homeScreenHouseName = houseName;
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.1, h + 0.08, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 })
    );
    bezel.position.set(x, y, z);
    bezel.rotation.y = rotY;
    g.add(bezel);

    const tex = this._makeHomeScreenTexture(this._homeScreenMode, houseName);
    this._homeScreenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this._homeScreenMat);
    screen.rotation.y = rotY;
    const offset = 0.036;
    screen.position.set(x + Math.sin(rotY) * offset, y, z + Math.cos(rotY) * offset);
    g.add(screen);
    this._homeScreenMesh = screen;
    return screen;
  }

  _createHomeCoffeeRig(g, x, y, z, kind, darkMat, brassMat) {
    const rg = new THREE.Group();
    rg.position.set(x, y, z);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: kind === 'kettle' ? 0xdc2626 : kind === 'pourover' ? 0xf8fafc : 0x334155,
      metalness: kind === 'kettle' ? 0.35 : 0.65,
      roughness: 0.25,
    });
    if (kind === 'kettle') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 12), bodyMat);
      pot.position.set(-0.08, 0.12, 0);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 12), darkMat);
      lid.position.set(-0.08, 0.25, 0);
      rg.add(pot, lid);
    } else if (kind === 'pourover') {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.18), brassMat);
      stand.position.set(-0.06, 0.11, 0);
      const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.16, 12), bodyMat);
      carafe.position.set(-0.06, 0.09, 0);
      rg.add(stand, carafe);
    } else {
      const mach = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.3), bodyMat);
      mach.position.set(-0.08, 0.17, 0);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.05, 0.31), brassMat);
      trim.position.set(-0.08, 0.3, 0);
      rg.add(mach, trim);
    }
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.045, 0.11, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    mug.position.set(0.18, 0.055, 0.04);
    rg.add(mug);

    const steamGroup = new THREE.Group();
    steamGroup.position.set(0.18, 0.14, 0.04);
    steamGroup.visible = false;
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45 });
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.045 + i * 0.015, 8, 6), steamMat);
      puff.position.y = i * 0.12;
      steamGroup.add(puff);
    }
    rg.add(steamGroup);
    this._homeCoffeeSteam = steamGroup;
    g.add(rg);
  }

  _createHomeMusicRig(g, x, y, z, kind, woodMat, darkMat, brassMat) {
    const mg = new THREE.Group();
    mg.position.set(x, y, z);
    this._homeSpeakerLedMat = new THREE.MeshStandardMaterial({
      color: this._homeMusicPlaying ? 0x34d399 : 0x64748b,
      emissive: this._homeMusicPlaying ? 0x10b981 : 0x0f172a,
      emissiveIntensity: this._homeMusicPlaying ? 1.1 : 0.1,
    });
    if (kind === 'radio') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.16), woodMat);
      box.position.y = 0.09;
      const dial = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), darkMat);
      dial.position.set(0.06, 0.1, 0.085);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), this._homeSpeakerLedMat);
      led.position.set(-0.08, 0.1, 0.085);
      mg.add(box, dial, led);
    } else if (kind === 'vinyl') {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.42), walnutMatOr(woodMat));
      plinth.position.y = 0.05;
      const platter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.02, 18),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
      );
      platter.position.set(-0.04, 0.11, 0);
      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.025, 12),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
      );
      label.position.set(-0.04, 0.112, 0);
      platter.add(label);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.2), brassMat);
      arm.position.set(0.16, 0.12, -0.02);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), this._homeSpeakerLedMat);
      led.position.set(0.18, 0.06, 0.215);
      mg.add(plinth, platter, arm, led);
      this._homeVinylPlatter = platter;
    } else {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.34), woodMat);
      stand.position.y = 0.36;
      const grill = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.04), darkMat);
      grill.position.set(0, 0.4, 0.16);
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16), brassMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(0, 0.45, 0.185);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.02), this._homeSpeakerLedMat);
      led.position.set(0, 0.66, 0.175);
      const platter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
      );
      platter.position.set(0, 0.74, 0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.02), brassMat);
      platter.add(cap);
      mg.add(stand, grill, cone, led, platter);
      this._homeVinylPlatter = platter;
    }
    g.add(mg);
    function walnutMatOr(m) { return m; }
  }

  prepareHomeInterior(houseId, isNight = false) {
    const key = `${houseId}_${isNight ? 'n' : 'd'}`;
    if (this._builtHomeKey === key && this.homeGroup.children.length > 0) {
      this.homeGroup.visible = true;
      return;
    }
    this._builtHomeKey = key;
    this.homePoolMat = null;
    this._homeFillLights = [];
    this._homeScreenMesh = null;
    this._homeScreenMat = null;
    this._homeVinylPlatter = null;
    this._homeSpeakerLedMat = null;
    this._homeCoffeeSteam = null;
    this._homeCoffeeTimer = 0;
    this._homePoolBoost = 0;
    this._homeInteractMarkers = [];
    this._homeFanBlades = null;
    this._homeFireplaceFlames = [];

    while (this.homeGroup.children.length > 0) {
      const ch = this.homeGroup.children[0];
      this.homeGroup.remove(ch);
      ch.traverse?.((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach((k) => {
              const t = m[k];
              if (t && t.userData?.disposable === true && t.dispose) t.dispose();
            });
            if (m.dispose) m.dispose();
          });
        }
      });
    }

    if (houseId === 'shared_room') {
      this._buildLiveSharedRoom(isNight);
    } else if (houseId === 'cozy_studio') {
      this._buildLiveCozyStudio(isNight);
    } else if (houseId === 'metro_apt') {
      this._buildLiveMetroApt(isNight);
    } else if (houseId === 'garden_villa') {
      this._buildLiveGardenVilla(isNight);
    } else if (houseId === 'cliff_mansion') {
      this._buildLiveCliffMansion(isNight);
    } else {
      this._buildLiveRiverPenthouse(isNight);
    }
  }

  // 1. 城中村握手楼单间（4.2m × 3.6m × 2.55m 狭窄昏暗水泥单间 + 绿漆墙裙 + 裸露排水管 + 电闸箱 + 握手楼防盗窗 + 旧电扇）
  _buildLiveSharedRoom(isNight = false) {
    const g = this.homeGroup;
    const cx = -302;
    const cy = 20.5;
    const cz = 30;
    g.position.set(cx, cy, cz);

    const W = 4.2;
    const D = 3.6;
    const H = 2.55;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx - 1.0, y: cy + 1.62, z: cz + 0.1, yaw: -Math.PI / 2, pitch: -0.02 };

    const itex = this._getInteriorTextures();
    const floorMat = this.texLib?.sets?.concrete_floor_01?.diff
      ? this.texLib.createPBRMaterial('concrete_floor_01', 1.8, 1.6, { color: 0x78716c, roughness: 0.92 })
      : new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xbdb5aa, map: itex.wallPlaster, roughness: 0.94 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x4d5d53, roughness: 0.88 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 });
    const oldWoodMat = new THREE.MeshStandardMaterial({ color: 0x855e3c, map: itex.furnitureWood, roughness: 0.8 });
    const rustMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85, metalness: 0.45 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.58, metalness: 0.5 });
    const pvcMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.62 });
    const redPlasticMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5, metalness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.2,
      roughness: 0.25,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    addBox(W, 0.22, D, 0, -0.11, 0, floorMat);
    addBox(W, 0.2, D, 0, H + 0.1, 0, ceilMat);
    addBox(0.22, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(W, H, 0.22, 0, H * 0.5, -hd, wallMat);
    addBox(W, H, 0.22, 0, H * 0.5, hd, wallMat);

    // 城中村老出租屋经典深墨绿半截墙裙 (h=1.15m)
    addBox(0.04, 1.15, D - 0.22, -hw + 0.12, 0.575, 0, dadoMat);
    addBox(W - 0.22, 1.15, 0.04, 0, 0.575, -hd + 0.12, dadoMat);
    addBox(W - 0.22, 1.15, 0.04, 0, 0.575, hd - 0.12, dadoMat);
    addBox(0.04, 1.05, D - 0.22, hw - 0.12, 0.525, 0, dadoMat);

    // 东墙狭小旧窗 (1.5m × 1.1m) + 生锈铁栅防盗网
    addBox(0.22, 1.05, D, hw, 0.525, 0, wallMat);
    addBox(0.22, 0.4, D, hw, H - 0.2, 0, wallMat);
    addBox(0.22, H, (D - 1.5) * 0.5, hw, H * 0.5, -hd + (D - 1.5) * 0.25, wallMat);
    addBox(0.22, H, (D - 1.5) * 0.5, hw, H * 0.5, hd - (D - 1.5) * 0.25, wallMat);
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), glassMat);
    winPane.rotation.y = Math.PI / 2;
    winPane.position.set(hw, 1.6, 0);
    g.add(winPane);
    for (let i = -2; i <= 2; i++) addBox(0.03, 1.1, 0.03, hw + 0.07, 1.6, i * 0.28, rustMat);
    addBox(0.03, 0.03, 1.5, hw + 0.07, 1.35, 0, rustMat);
    addBox(0.03, 0.03, 1.5, hw + 0.07, 1.85, 0, rustMat);

    // 真实“握手楼”遮挡景观：窗外仅 1.8m 就是邻楼斑驳水泥墙 + 老旧空调外机 + 杂乱管线（仅留窄缝见天际）
    const neighborWallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
    addBox(0.3, 4.2, 2.3, hw + 1.85, 0.85, -0.55, neighborWallMat);
    const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.78), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 }));
    acBox.position.set(hw + 1.52, 1.5, -0.25);
    const acFan = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 12), ironMat);
    acFan.rotation.z = Math.PI / 2;
    acFan.position.set(hw + 1.35, 1.5, -0.2);
    const acPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), ironMat);
    acPipe.position.set(hw + 1.62, 1.4, -0.95);
    g.add(acBox, acFan, acPipe);

    // 西北角穿顶而过的灰白色 PVC 粗排水管 + 门口老旧配电电闸箱
    const drainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, H, 10), pvcMat);
    drainPipe.position.set(-hw + 0.2, H * 0.5, -hd + 0.2);
    g.add(drainPipe);
    addBox(0.06, 0.34, 0.26, -hw + 0.15, 1.62, -0.68, pvcMat);
    addBox(0.02, 0.07, 0.04, -hw + 0.18, 1.62, -0.68, redPlasticMat);

    // 狭窄锈铁架单人床 (1.05m 宽) + 洗旧蓝色薄被
    const bedX = -0.82;
    const bedZ = 1.1;
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x475569, map: itex.quiltFabric, roughness: 0.9 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, map: itex.pillowLinen, roughness: 0.9 });
    addBox(1.92, 0.28, 1.05, bedX, 0.2, bedZ, ironMat);
    addBox(0.06, 0.78, 1.08, bedX - 0.95, 0.44, bedZ, ironMat);
    addBox(1.85, 0.16, 0.98, bedX + 0.02, 0.4, bedZ, bedMat);
    addBox(0.34, 0.11, 0.56, bedX - 0.68, 0.52, bedZ, pillowMat);

    // 旧木床头箱 + 昏暗旧台灯 [lamp]
    const lampX = bedX + 1.28;
    const lampZ = bedZ;
    addBox(0.42, 0.42, 0.42, lampX, 0.21, lampZ, oldWoodMat);
    addBox(0.04, 0.18, 0.04, lampX, 0.51, lampZ, ironMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: isNight ? 0.9 : 0.35,
      roughness: 0.6,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.16, 10), this._homeWarmShadeMat);
    shade.position.set(lampX, 0.66, lampZ);
    g.add(shade);

    // 摇晃小折叠桌 + 廉价红壳电水壶 [coffee] + 泡面桶筷子 + 红色塑料矮凳
    const tableX = 0.75;
    const tableZ = -1.25;
    addBox(1.15, 0.05, 0.62, tableX, 0.72, tableZ, oldWoodMat);
    addBox(0.04, 0.7, 0.04, tableX - 0.5, 0.35, tableZ - 0.25, ironMat);
    addBox(0.04, 0.7, 0.04, tableX + 0.5, 0.35, tableZ - 0.25, ironMat);
    addBox(0.04, 0.7, 0.04, tableX - 0.5, 0.35, tableZ + 0.25, ironMat);
    addBox(0.04, 0.7, 0.04, tableX + 0.5, 0.35, tableZ + 0.25, ironMat);
    this._createHomeCoffeeRig(g, tableX - 0.15, 0.745, tableZ, 'kettle', ironMat, brassMat);
    const noodleCup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 12), redPlasticMat);
    noodleCup.position.set(tableX + 0.28, 0.8, tableZ + 0.05);
    g.add(noodleCup);
    addBox(0.015, 0.015, 0.24, tableX + 0.3, 0.87, tableZ + 0.06, oldWoodMat);
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12), redPlasticMat);
    stoolTop.position.set(tableX, 0.44, tableZ + 0.58);
    const stoolLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.42, 8, 1, true), redPlasticMat);
    stoolLegs.position.set(tableX, 0.21, tableZ + 0.58);
    g.add(stoolTop, stoolLegs);

    // 墙角吱呀作响的旧落地电风扇 [fan]
    const fanX = 1.48;
    const fanZ = 1.15;
    addBox(0.36, 0.04, 0.36, fanX, 0.02, fanZ, ironMat);
    addBox(0.05, 1.08, 0.05, fanX, 0.56, fanZ, ironMat);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 10), ironMat);
    motor.rotation.x = Math.PI / 2;
    motor.position.set(fanX, 1.12, fanZ);
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(fanX, 1.12, fanZ - 0.12);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.02), bladeMat);
      bl.rotation.z = (b * Math.PI * 2) / 3;
      bl.position.set(Math.sin(bl.rotation.z) * 0.11, Math.cos(bl.rotation.z) * 0.11, 0);
      bladeGroup.add(bl);
    }
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 6, 18), ironMat);
    cage.position.set(fanX, 1.12, fanZ - 0.12);
    g.add(motor, bladeGroup, cage);
    this._homeFanBlades = bladeGroup;

    // 角落搬家纸箱 + 桶装水桶 + 晾衣绳挂两件衣服
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 0.9 });
    addBox(0.55, 0.46, 0.46, -hw + 0.46, 0.23, -1.25, boxMat);
    addBox(0.42, 0.38, 0.4, -hw + 0.44, 0.65, -1.24, boxMat);
    const jug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.46, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, roughness: 0.15 })
    );
    jug.position.set(-hw + 0.45, 0.23, -0.68);
    g.add(jug);
    addBox(0.02, 0.02, D - 0.8, -hw + 0.4, H - 0.38, 0, ironMat);
    addBox(0.05, 0.56, 0.38, -hw + 0.4, H - 0.68, -0.45, new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    addBox(0.05, 0.52, 0.36, -hw + 0.4, H - 0.66, 0.15, new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));

    // 掉漆旧铁门 [door]
    addBox(0.1, 2.0, 0.92, -hw + 0.12, 1.0, 0.15, ironMat);

    this._addHomeInteractMarker(g, tableX, tableZ + 0.52, 0xf59e0b);
    this._addHomeInteractMarker(g, fanX - 0.4, fanZ - 0.2, 0x38bdf8);
    this._addHomeInteractMarker(g, hw - 0.6, 0, 0xfbbf24);

    // 单根昏暗冷白廉价日光灯管
    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.1), this._homeMainLampMat);
    tube.position.set(0, H - 0.04, 0);
    g.add(tube);
    this._homeMainLight = new THREE.PointLight(0xdbeafe, isNight ? 1.2 : 1.55, 9.5, 1.5);
    this._homeMainLight.position.set(0, H - 0.25, 0);
    g.add(this._homeMainLight);

    this._homeWarmLight = new THREE.PointLight(0xf59e0b, isNight ? 1.45 : 0.65, 6.5, 1.5);
    this._homeWarmLight.position.set(lampX, 0.82, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    g.visible = true;
    this.homeBounds = { minX: cx - hw + 0.55, maxX: cx + hw - 0.55, minZ: cz - hd + 0.55, maxZ: cz + hd - 0.55 };
    this.homeInteractables = [
      { id: 'bed', x: cx + bedX, z: cz + bedZ - 0.5, radius: 1.5, label: '挤在窄铁床将就一晚 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx + lampX, z: cz + lampZ, radius: 1.3, label: '切换床头小黄灯 / 日光灯管 [F]' },
      { id: 'coffee', x: cx + tableX, z: cz + tableZ + 0.45, radius: 1.4, label: '用旧电水壶烧点热水暖暖胃 [F]' },
      { id: 'fan', x: cx + fanX - 0.35, z: cz + fanZ - 0.2, radius: 1.45, label: '开关吱呀作响的旧电风扇 [F]' },
      { id: 'window', x: cx + hw - 0.6, z: cz, radius: 1.65, label: '凑近锈铁防盗窗缝透口气 · 略作休整 [F]' },
      { id: 'door', x: cx - hw + 0.6, z: cz + 0.15, radius: 1.45, label: '拉开门栓出门 · 返回驾驶座多跑几单 [F]' },
    ];
  }

  // 2. 阳光原木青年 Loft（7.6m × 6.4m × 4.6m 挑高双层阁楼：复古红砖墙 + 钢木楼梯上层二楼软床 + 一楼双屏书桌创作角）
  _buildLiveCozyStudio(isNight = false) {
    const g = this.homeGroup;
    const cx = -240;
    const cy = 47.2;
    const cz = -150;
    g.position.set(cx, cy, cz);

    const W = 7.6;
    const D = 6.4;
    const H = 4.6;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx - 1.8, y: cy + 1.65, z: cz - 0.35, yaw: -Math.PI / 2, pitch: -0.02 };

    const itex = this._getInteriorTextures();
    const floorMat = this.texLib?.sets?.laminate_floor?.diff
      ? this.texLib.createPBRMaterial('laminate_floor', 2.8, 2.5, { color: 0xe8d0b3, roughness: 0.82 })
      : new THREE.MeshStandardMaterial({ color: 0xd9b38c, map: itex.woodFloor, roughness: 0.52 });
    const brickWallMat = new THREE.MeshStandardMaterial({ color: 0xf5e8df, map: itex.brickWall, roughness: 0.88 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7f2ea, map: itex.wallPlaster, roughness: 0.84 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xfaf5ee, roughness: 0.82 });
    const woodMat = this.texLib?.sets?.walnut_veneer?.diff
      ? this.texLib.createPBRMaterial('walnut_veneer', 1.4, 1.4, { color: 0xc69363, roughness: 0.62 })
      : new THREE.MeshStandardMaterial({ color: 0xb68155, map: itex.furnitureWood, roughness: 0.54 });
    const oakMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, map: itex.furnitureWood, roughness: 0.58 });
    const shelfBookMat = new THREE.MeshStandardMaterial({ map: itex.bookshelfFront, roughness: 0.72 });
    const sillMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.4 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 主体挑高壳体：北墙裸露红砖 + 顶面外露工业工字钢梁 + 东面 4.6m 工业黑框落地窗
    addBox(W, 0.22, D, 0, -0.11, 0, floorMat);
    addBox(W, 0.22, D, 0, H + 0.11, 0, ceilMat);
    addBox(0.24, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(W, H, 0.24, 0, H * 0.5, -hd, brickWallMat);
    addBox(W, H, 0.24, 0, H * 0.5, hd, wallMat);
    [-2.0, 0.4, 2.8].forEach((bx) => {
      addBox(0.16, 0.22, D - 0.2, bx, H - 0.11, 0, steelMat);
    });

    this._addHomeGlassWallX(g, hw, -hd + 0.5, hd - 0.5, H, sillMat, steelMat, glassMat);
    addBox(0.24, H, 0.5, hw, H * 0.5, -hd + 0.25, wallMat);
    addBox(0.24, H, 0.5, hw, H * 0.5, hd - 0.25, wallMat);

    // 核心亮点：西南象限二层阁楼夹层平台 (y=2.35m) + 钢木踏步楼梯 + 二楼暖光软床
    const mezW = 3.85;
    const mezD = 2.95;
    const mezY = 2.35;
    const mezX = -hw + mezW * 0.5 + 0.12;
    const mezZ = hd - mezD * 0.5 - 0.12;
    addBox(mezW, 0.16, mezD, mezX, mezY - 0.08, mezZ, oakMat);
    addBox(mezW, 0.12, 0.1, mezX, mezY - 0.1, mezZ - mezD * 0.5 + 0.05, steelMat);
    addBox(0.1, mezY - 0.1, 0.1, mezX + mezW * 0.5 - 0.06, (mezY - 0.1) * 0.5, mezZ - mezD * 0.5 + 0.06, steelMat);
    // 二楼阁楼防跌栏杆
    addBox(mezW, 0.05, 0.05, mezX, mezY + 0.85, mezZ - mezD * 0.5 + 0.04, steelMat);
    for (let rx = -1.6; rx <= 1.6; rx += 0.8) {
      addBox(0.04, 0.85, 0.04, mezX + rx, mezY + 0.425, mezZ - mezD * 0.5 + 0.04, steelMat);
    }
    // 斜升楼梯（7 级原木踏步连接一楼与二层平台）
    for (let st = 0; st < 7; st++) {
      const frac = (st + 0.5) / 7;
      addBox(0.82, 0.06, 0.28, mezX + mezW * 0.5 + 0.42, frac * mezY, mezZ - mezD * 0.5 - 1.55 + frac * 1.45, oakMat);
    }

    // 二楼阁楼双人床 + 床头暖灯 [bed] [lamp]
    const bedX = mezX - 0.35;
    const bedZ = mezZ + 0.15;
    const bedMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, map: itex.quiltFabric, roughness: 0.84 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.pillowLinen, roughness: 0.88 });
    addBox(1.95, 0.18, 1.75, bedX, mezY + 0.09, bedZ, woodMat);
    addBox(1.88, 0.16, 1.68, bedX, mezY + 0.24, bedZ - 0.02, bedMat);
    [-0.42, 0.42].forEach((ox) => addBox(0.62, 0.1, 0.34, bedX + ox, mezY + 0.37, bedZ + 0.55, pillowMat));

    const lampX = mezX + 1.15;
    const lampZ = mezZ + 0.72;
    addBox(0.4, 0.42, 0.38, lampX, mezY + 0.21, lampZ, woodMat);
    addBox(0.04, 0.18, 0.04, lampX, mezY + 0.5, lampZ, steelMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.15 : 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.18, 12), this._homeWarmShadeMat);
    shade.position.set(lampX, mezY + 0.7, lampZ);
    g.add(shade);

    // 阁楼下方一楼内嵌工作室：长条原木创作书桌 + 双显示器 + 满格书架 [desk]
    const deskX = -2.0;
    const deskZ = 1.95;
    addBox(2.05, 0.06, 0.78, deskX, 0.75, deskZ, oakMat);
    addBox(0.06, 0.75, 0.68, deskX - 0.94, 0.375, deskZ, steelMat);
    addBox(0.06, 0.75, 0.68, deskX + 0.94, 0.375, deskZ, steelMat);
    const monGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    [-0.36, 0.32].forEach((mx, mIdx) => {
      addBox(0.56, 0.36, 0.03, deskX + mx, 1.04, deskZ + 0.16, steelMat);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), mIdx === 0 ? monGlow : new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      scr.rotation.y = Math.PI;
      scr.position.set(deskX + mx, 1.04, deskZ + 0.14);
      g.add(scr);
      addBox(0.05, 0.18, 0.05, deskX + mx, 0.84, deskZ + 0.18, steelMat);
    });
    addBox(0.46, 0.06, 0.44, deskX, 0.46, deskZ - 0.66, woodMat);
    addBox(0.06, 0.44, 0.06, deskX, 0.22, deskZ - 0.66, steelMat);
    addBox(0.36, 1.85, 1.1, -hw + 0.32, 0.925, 1.65, shelfBookMat);

    // 一楼东侧休闲起居角：暖焦糖橘红布艺双人沙发 + 圆形地毯 + 北面红砖背景墙投影幕布 [tv]
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xc26d4a, map: itex.sofaFabric, roughness: 0.84 });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.55, 28), new THREE.MeshStandardMaterial({ map: itex.rugPattern, roughness: 0.92 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(1.75, 0.012, -0.35);
    g.add(rug);
    addBox(2.05, 0.38, 0.94, 1.75, 0.21, 0.55, sofaMat);
    addBox(2.05, 0.74, 0.2, 1.75, 0.5, 0.92, sofaMat);
    const coffeeTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 20), oakMat);
    coffeeTbl.position.set(1.75, 0.36, -0.45);
    const coffeeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 0.34, 12), steelMat);
    coffeeBase.position.set(1.75, 0.17, -0.45);
    g.add(coffeeTbl, coffeeBase);

    addBox(1.85, 0.46, 0.46, 1.75, 0.23, -hd + 0.36, woodMat);
    this._createHomeScreenMesh(g, 1.56, 0.88, 1.75, 1.42, -hd + 0.16, 0, '复古红砖挑高 Loft');

    // 北墙工业铁架手冲咖啡吧 [coffee] + 黑胶唱机角 [music]
    addBox(1.25, 0.82, 0.48, -0.55, 0.41, -hd + 0.34, woodMat);
    this._createHomeMusicRig(g, -0.55, 0.82, -hd + 0.34, 'vinyl', woodMat, steelMat, brassMat);
    addBox(1.5, 0.9, 0.62, -2.45, 0.45, -hd + 0.42, oakMat);
    this._createHomeCoffeeRig(g, -2.45, 0.9, -hd + 0.42, 'pourover', steelMat, brassMat);
    this._buildHomePlant(g, hw - 0.65, -hd + 0.68, wallMat, 0.95);
    addBox(0.12, 2.15, 1.05, -hw + 0.14, 1.08, -0.35, woodMat);

    this._addHomeInteractMarker(g, 0.4, 0.65, 0xc084fc);
    this._addHomeInteractMarker(g, deskX, deskZ - 0.95, 0xf59e0b);
    this._addHomeInteractMarker(g, -2.45, -hd + 1.05, 0xf59e0b);
    this._addHomeInteractMarker(g, -0.55, -hd + 1.0, 0x34d399);
    this._addHomeInteractMarker(g, 1.75, -hd + 1.05, 0x38bdf8);
    this._addHomeInteractMarker(g, hw - 0.9, -0.2, 0xfbbf24);

    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.16), this._homeMainLampMat);
    lampBar.position.set(0.6, H - 0.32, -0.4);
    g.add(lampBar);
    this._homeMainLight = new THREE.PointLight(0xfff5e4, isNight ? 2.2 : 3.0, 20, 1.1);
    this._homeMainLight.position.set(0.6, H - 0.6, -0.2);
    g.add(this._homeMainLight);

    this._homeWarmLight = new THREE.PointLight(0xffb85c, isNight ? 2.4 : 1.05, 11.0, 1.25);
    this._homeWarmLight.position.set(lampX, mezY + 0.85, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    g.visible = true;
    this.homeBounds = { minX: cx - hw + 0.68, maxX: cx + hw - 0.68, minZ: cz - hd + 0.68, maxZ: cz + hd - 0.68 };
    this.homeInteractables = [
      { id: 'bed', x: cx + 0.4, z: cz + 0.65, radius: 1.9, label: '顺着木梯上二层阁楼软床安睡 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx - 0.8, z: cz + 0.4, radius: 1.7, label: '切换二层阁楼暖灯 / 工业轨道灯 [F]' },
      { id: 'desk', x: cx + deskX, z: cz + deskZ - 0.95, radius: 1.8, label: '在 Loft 创作书桌整理收车笔记 · 恢复精力与健康 [F]' },
      { id: 'coffee', x: cx - 2.45, z: cz - hd + 1.05, radius: 1.7, label: '手冲一杯热咖啡提神 [F]' },
      { id: 'music', x: cx - 0.55, z: cz - hd + 1.0, radius: 1.65, label: '切换迷你黑胶唱机音乐 [F]' },
      { id: 'tv', x: cx + 1.75, z: cz - hd + 1.05, radius: 1.85, label: '切换红砖墙投影屏幕 [F]' },
      { id: 'window', x: cx + hw - 0.9, z: cz - 0.2, radius: 2.2, label: '在 4.6m 工业黑框落地窗远眺文创街景 · 恢复精力与健康 [F]' },
      { id: 'door', x: cx - hw + 0.78, z: cz - 0.35, radius: 1.8, label: '推门出门 · 返回驾驶座继续跑单 [F]' },
    ];
  }

  // 3. 地铁口南北通透两居（11.2m × 9.2m × 3.25m 清新北欧莫兰迪蓝白两居室：主卧套房 + 书房茶室挂画 + 北向餐客厅 + 阳台洗衣区）
  _buildLiveMetroApt(isNight = false) {
    const g = this.homeGroup;
    const cx = -60;
    const cy = 32.0;
    const cz = 90;
    g.position.set(cx, cy, cz);

    const W = 11.2;
    const D = 9.2;
    const H = 3.25;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx - 0.15, y: cy + 1.65, z: cz + 2.5, yaw: 0, pitch: -0.02 };

    const itex = this._getInteriorTextures();
    const floorMat = this.texLib?.sets?.laminate_floor?.diff
      ? this.texLib.createPBRMaterial('laminate_floor', 4.0, 3.4, { color: 0xf5efe6, roughness: 0.84 })
      : new THREE.MeshStandardMaterial({ color: 0xefe7da, map: itex.woodFloor, roughness: 0.5 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.wallPlaster, roughness: 0.82 });
    const morandiWallMat = new THREE.MeshStandardMaterial({ color: 0x7c95ab, map: itex.wallPlaster, roughness: 0.84 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
    const woodMat = this.texLib?.sets?.walnut_veneer?.diff
      ? this.texLib.createPBRMaterial('walnut_veneer', 1.6, 1.6, { color: 0xc29568, roughness: 0.65 })
      : new THREE.MeshStandardMaterial({ color: 0xb68155, map: itex.furnitureWood, roughness: 0.54 });
    const whiteCabinetMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48 });
    const shelfBookMat = new THREE.MeshStandardMaterial({ map: itex.bookshelfFront, roughness: 0.72 });
    const sillMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.52 });
    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 浅橡木地板 + 莫兰迪灰蓝东主墙 & 玄关墙 + 南北通透采光幕墙
    addBox(W, 0.22, D, 0, -0.11, 0, floorMat);
    addBox(W, 0.2, D, 0, H + 0.1, 0, ceilMat);
    addBox(0.24, H, D, hw, H * 0.5, 0, morandiWallMat);
    addBox(0.24, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(2.6, H, 0.24, -hw + 1.3, H * 0.5, hd, wallMat);
    addBox(2.6, H, 0.24, hw - 1.3, H * 0.5, hd, wallMat);
    this._addHomeGlassWallZ(g, -hd, -hw, hw, H, sillMat, mullionMat, glassMat);
    this._addHomeGlassWallZ(g, hd, -hw + 2.6, hw - 2.6, H, sillMat, mullionMat, glassMat);

    // 1. 两居室分区隔断：实体莫兰迪蓝墙 + 门洞过梁区分「西南主卧 / 西北书房茶室 / 东侧大餐客厅」
    addBox(0.18, H, 2.5, -1.25, H * 0.5, 3.2, morandiWallMat);
    addBox(0.18, 0.75, 1.4, -1.25, H - 0.375, 1.25, morandiWallMat);
    addBox(3.9, 1.25, 0.18, -3.55, 0.625, 0.0, morandiWallMat);
    for (let i = 0; i < 5; i++) addBox(0.08, H - 1.25, 0.08, -5.0 + i * 0.72, 1.25 + (H - 1.25) * 0.5, 0.0, woodMat);

    // 2. 西南主卧室：莫兰迪天蓝白拼床品大床 + 整面通顶推拉大衣柜 + 暖光床头灯 [bed] [lamp]
    const bedX = -3.45;
    const bedZ = 2.05;
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, map: itex.quiltFabric, roughness: 0.84 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.pillowLinen, roughness: 0.88 });
    addBox(2.05, 0.34, 2.15, bedX, 0.22, bedZ, woodMat);
    addBox(2.15, 1.0, 0.14, bedX, 0.52, bedZ + 1.1, woodMat);
    addBox(1.95, 0.22, 2.02, bedX, 0.45, bedZ - 0.04, bedMat);
    [-0.45, 0.45].forEach((ox) => addBox(0.72, 0.14, 0.4, bedX + ox, 0.62, bedZ + 0.7, pillowMat));
    // 通顶白橡木衣柜
    addBox(0.62, 2.65, 2.25, -hw + 0.44, 1.325, 2.15, whiteCabinetMat);
    addBox(0.03, 2.55, 0.04, -hw + 0.76, 1.32, 2.15, woodMat);

    const lampX = bedX + 1.4;
    const lampZ = bedZ + 0.76;
    addBox(0.48, 0.48, 0.44, lampX, 0.24, lampZ, woodMat);
    addBox(0.05, 0.22, 0.05, lampX, 0.59, lampZ, mullionMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.15 : 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.2, 12), this._homeWarmShadeMat);
    shade.position.set(lampX, 0.8, lampZ);
    g.add(shade);

    // 3. 西北次卧/和风书房茶室：满格实木书架 + 水墨山水挂画 + 低矮茶台蒲团 [coffee]
    addBox(0.38, 2.25, 1.85, -hw + 0.34, 1.125, -2.55, shelfBookMat);
    addBox(0.06, 1.1, 1.25, -hw + 0.15, 1.85, -0.85, woodMat);
    const inkFrame = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.96), new THREE.MeshBasicMaterial({ map: itex.inkArt }));
    inkFrame.rotation.y = Math.PI / 2;
    inkFrame.position.set(-hw + 0.19, 1.85, -0.85);
    g.add(inkFrame);

    addBox(1.55, 0.48, 0.95, -3.25, 0.24, -2.25, woodMat);
    const teaCushionMat = new THREE.MeshStandardMaterial({ color: 0x5c7c68, map: itex.sofaFabric, roughness: 0.85 });
    addBox(0.55, 0.12, 0.55, -3.25, 0.06, -1.45, teaCushionMat);
    addBox(0.55, 0.12, 0.55, -3.25, 0.06, -3.05, teaCushionMat);
    this._createHomeCoffeeRig(g, -3.25, 0.48, -2.25, 'pourover', mullionMat, brassMat);

    // 4. 东侧大客厅：鼠尾草绿布艺 L 型沙发 + 浅木茶几 + 55 寸电视墙 [tv] + 蓝牙音响 [music]
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x5c7c68, map: itex.sofaFabric, roughness: 0.84 });
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.0), new THREE.MeshStandardMaterial({ map: itex.rugPattern, roughness: 0.92 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(2.8, 0.012, 0.55);
    g.add(rug);
    addBox(1.0, 0.38, 2.8, 1.35, 0.21, 0.55, sofaMat);
    addBox(0.24, 0.74, 2.8, 0.95, 0.52, 0.55, sofaMat);
    addBox(1.65, 0.38, 0.95, 1.75, 0.21, 1.5, sofaMat);
    addBox(0.85, 0.32, 1.45, 2.75, 0.17, 0.45, woodMat);
    addBox(0.54, 0.48, 3.1, hw - 0.4, 0.24, 0.45, whiteCabinetMat);
    this._createHomeScreenMesh(g, 1.9, 1.08, hw - 0.18, 1.52, 0.45, -Math.PI / 2, '莫兰迪北欧通透两居');
    this._createHomeMusicRig(g, hw - 0.44, 0.48, -1.55, 'hifi', woodMat, mullionMat, brassMat);

    // 5. 北向观景四人餐厅角（浅木餐桌 + 4 张餐椅 + 白色极简吊灯）
    addBox(1.8, 0.07, 0.96, 1.9, 0.76, -2.85, woodMat);
    [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]].forEach(([lx, lz]) => {
      addBox(0.06, 0.72, 0.06, 1.9 + lx, 0.36, -2.85 + lz, woodMat);
    });
    [[1.4, -3.55], [2.4, -3.55], [1.4, -2.15], [2.4, -2.15]].forEach(([chx, chz]) => {
      addBox(0.42, 0.44, 0.42, chx, 0.22, chz, woodMat);
    });
    const diningShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 16), whiteCabinetMat);
    diningShade.position.set(1.9, H - 0.95, -2.85);
    addBox(0.02, 0.95, 0.02, 1.9, H - 0.48, -2.85, mullionMat);
    g.add(diningShade);

    // 6. 东南阳台滚筒洗衣柜与绿植角 + 南向玄关入户门 [door]
    addBox(0.68, 0.88, 0.65, hw - 0.65, 0.44, hd - 0.65, whiteCabinetMat);
    const washerDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 16), mullionMat);
    washerDoor.rotation.x = Math.PI / 2;
    washerDoor.position.set(hw - 0.65, 0.44, hd - 0.98);
    g.add(washerDoor);
    this._buildHomePlant(g, hw - 0.72, -hd + 0.82, whiteCabinetMat, 0.95);

    addBox(1.15, 2.15, 0.14, -4.15, 1.08, hd - 0.15, woodMat);
    addBox(0.14, 0.06, 0.18, -3.78, 1.04, hd - 0.18, brassMat);
    addBox(1.25, 0.92, 0.38, -2.55, 0.46, hd - 0.32, whiteCabinetMat);

    this._addHomeInteractMarker(g, -3.25, -1.6, 0xf59e0b);
    this._addHomeInteractMarker(g, hw - 1.05, 0.45, 0x38bdf8);
    this._addHomeInteractMarker(g, hw - 1.0, -1.55, 0x34d399);
    this._addHomeInteractMarker(g, 0.2, -hd + 0.95, 0xfbbf24);

    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ceilLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20), this._homeMainLampMat);
    ceilLamp.position.set(1.2, H - 0.03, 0.2);
    g.add(ceilLamp);
    this._homeMainLight = new THREE.PointLight(0xffffff, isNight ? 2.4 : 3.3, 30, 1.0);
    this._homeMainLight.position.set(0.4, H - 0.36, 0);
    g.add(this._homeMainLight);
    this._homeFillLights = [];

    this._homeWarmLight = new THREE.PointLight(0xffb85c, isNight ? 2.2 : 1.0, 9.5, 1.3);
    this._homeWarmLight.position.set(lampX, 0.96, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    g.visible = true;
    this.homeBounds = { minX: cx - hw + 0.75, maxX: cx + hw - 0.75, minZ: cz - hd + 0.75, maxZ: cz + hd - 0.75 };
    this.homeInteractables = [
      { id: 'bed', x: cx + bedX + 0.6, z: cz + bedZ - 0.65, radius: 2.0, label: '在主卧天蓝软床安睡 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx + lampX, z: cz + lampZ, radius: 1.7, label: '切换床头暖光 / 客厅主灯 [F]' },
      { id: 'coffee', x: cx - 3.25, z: cz - 1.6, radius: 1.9, label: '在西北茶室书房泡一壶清茶提神 [F]' },
      { id: 'tv', x: cx + hw - 1.05, z: cz + 0.45, radius: 2.1, label: '切换 55 寸客厅电视节目 [F]' },
      { id: 'music', x: cx + hw - 1.0, z: cz - 1.55, radius: 1.9, label: '切换客厅蓝牙音响音乐 [F]' },
      { id: 'window', x: cx + 0.2, z: cz - hd + 0.95, radius: 2.6, label: '在北向通透窗远眺 CBD 天际线 · 恢复精力与健康 [F]' },
      { id: 'door', x: cx - 4.15, z: cz + hd - 0.85, radius: 1.95, label: '推门出门 · 返回驾驶座继续跑单 [F]' },
    ];
  }

  // 4. 滨海花语叠拼洋房（14.4m × 12.0m × 4.4m 南法地中海乡村风：暖陶土地砖 + 实木屋顶梁架 + 拱门廊柱 + 四柱纱幔架子床 + 3.6m 紫罗兰藤架露台）
  _buildLiveGardenVilla(isNight = false) {
    const g = this.homeGroup;
    const cx = 240;
    const cy = 31.5;
    const cz = 270;
    g.position.set(cx, cy, cz);

    const W = 14.4;
    const D = 12.0;
    const H = 4.4;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx, y: cy + 1.65, z: cz - 3.6, yaw: Math.PI, pitch: -0.03 };

    const itex = this._getInteriorTextures();
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xf7ece2, map: itex.terracottaFloor, roughness: 0.78 });
    const terraceDeckMat = this.texLib?.sets?.laminate_floor?.diff
      ? this.texLib.createPBRMaterial('laminate_floor', 4.8, 1.4, { color: 0xc89968, roughness: 0.88 })
      : new THREE.MeshStandardMaterial({ color: 0xc29162, map: itex.woodFloor, roughness: 0.58 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfcf1dc, map: itex.wallPlaster, roughness: 0.86 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.82 });
    const cedarMat = new THREE.MeshStandardMaterial({ color: 0x9a643b, map: itex.furnitureWood, roughness: 0.58 });
    const creamCabinetMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.62 });
    const marbleMat = this.texLib?.sets?.marble_01?.diff
      ? this.texLib.createPBRMaterial('marble_01', 1.8, 1.4, { color: 0xfffdf9, roughness: 0.5 })
      : new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.marbleFloor, roughness: 0.25 });
    const sillMat = new THREE.MeshStandardMaterial({ color: 0x9a643b, roughness: 0.55 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.42, metalness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.12,
      roughness: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const railGlassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sheerCurtainMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf9,
      transparent: true,
      opacity: 0.62,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 南法暖陶土地砖 + 奶油灰泥墙 + 5 道贯穿大厅的蜂蜜雪松木屋顶大梁
    addBox(W, 0.22, D, 0, -0.11, 0, floorMat);
    addBox(W, 0.2, D, 0, H + 0.1, 0, ceilMat);
    addBox(W, H, 0.24, 0, H * 0.5, -hd, wallMat);
    addBox(0.24, H, D, -hw, H * 0.5, 0, wallMat);
    [-4.8, -2.4, 0, 2.4, 4.8].forEach((bx) => {
      addBox(0.24, 0.28, D - 0.24, bx, H - 0.14, 0, cedarMat);
    });

    this._addHomeGlassWallX(g, hw, -hd, hd, H, sillMat, bronzeMat, glassMat);
    this._addHomeGlassWallZ(g, hd, -hw, -2.1, H, sillMat, bronzeMat, glassMat);
    this._addHomeGlassWallZ(g, hd, 2.1, hw, H, sillMat, bronzeMat, glassMat);
    addBox(4.2, 0.36, 0.22, 0, H - 0.18, hd, bronzeMat);

    // 卧室与起居大厅之间的南法奶油拱门隔断
    addBox(0.28, H, 2.2, -1.65, H * 0.5, 4.7, wallMat);
    addBox(0.28, H, 2.2, -1.65, H * 0.5, -0.2, wallMat);
    addBox(0.28, 1.05, 3.0, -1.65, H - 0.525, 2.25, wallMat);
    addBox(0.32, 0.18, 3.1, -1.65, H - 1.05, 2.25, cedarMat);

    // 南侧可漫步 3.6m 紫罗兰花语木架大露台 (z: +hd .. +hd+3.6) + 休闲秋千花架桌椅 [terrace]
    addBox(W, 0.2, 3.6, 0, -0.12, hd + 1.8, terraceDeckMat);
    for (let px = -5.6; px <= 5.6; px += 2.2) {
      addBox(0.14, 0.16, 3.5, px, 3.05, hd + 1.75, cedarMat);
    }
    addBox(W - 1.2, 0.18, 0.18, 0, 2.95, hd + 3.45, cedarMat);
    addBox(0.16, 3.0, 0.16, -hw + 0.6, 1.5, hd + 3.45, cedarMat);
    addBox(0.16, 3.0, 0.16, hw - 0.6, 1.5, hd + 3.45, cedarMat);

    const sRail = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.1), railGlassMat);
    sRail.position.set(0, 0.53, hd + 3.55);
    g.add(sRail);
    addBox(W + 0.04, 0.05, 0.06, 0, 1.08, hd + 3.55, brassMat);
    [-hw + 0.05, hw - 0.05].forEach((rx) => {
      const sideRail = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), railGlassMat);
      sideRail.rotation.y = Math.PI / 2;
      sideRail.position.set(rx, 0.53, hd + 1.8);
      g.add(sideRail);
      addBox(0.06, 0.05, 3.64, rx, 1.08, hd + 1.8, brassMat);
    });
    const flowerCols = [0xf472b6, 0xc084fc, 0xfb7185, 0xa855f7];
    [-4.8, -2.5, 2.5, 4.8].forEach((fx, fIdx) => {
      addBox(1.85, 0.45, 0.55, fx, 0.22, hd + 3.05, cedarMat);
      const bMat = new THREE.MeshStandardMaterial({ color: flowerCols[fIdx % flowerCols.length], roughness: 0.72 });
      [-0.5, 0, 0.5].forEach((bx) => {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 1), bMat);
        bush.position.set(fx + bx, 0.6, hd + 3.05);
        g.add(bush);
        const hang = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), bMat);
        hang.position.set(fx + bx, 3.12, hd + 2.4);
        g.add(hang);
      });
    });
    const terTable = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.46, 0.68, 16), marbleMat);
    terTable.position.set(0, 0.34, hd + 1.85);
    g.add(terTable);
    addBox(0.46, 0.44, 0.46, -1.08, 0.22, hd + 1.85, cedarMat);
    addBox(0.46, 0.44, 0.46, 1.08, 0.22, hd + 1.85, cedarMat);

    // 西南侧法式四柱白纱帷幔大床 + 陶土玫瑰被面 [bed] [lamp]
    const bedX = -4.55;
    const bedZ = 2.2;
    const bedMat = new THREE.MeshStandardMaterial({ color: 0xd97757, map: itex.quiltFabric, roughness: 0.84 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xfffdf9, map: itex.pillowLinen, roughness: 0.88 });
    addBox(2.4, 0.36, 2.3, bedX, 0.22, bedZ, cedarMat);
    addBox(0.16, 1.12, 2.45, bedX - 1.2, 0.58, bedZ, cedarMat);
    addBox(2.25, 0.22, 2.15, bedX + 0.04, 0.46, bedZ, bedMat);
    [-0.48, 0.48].forEach((oz) => addBox(0.44, 0.14, 0.76, bedX - 0.74, 0.63, bedZ + oz, pillowMat));
    // 四根直立实木床柱 + 顶部木框 + 半透白纱帘柱
    [[-1.15, -1.08], [-1.15, 1.08], [1.15, -1.08], [1.15, 1.08]].forEach(([px, pz]) => {
      addBox(0.09, 2.35, 0.09, bedX + px, 1.22, bedZ + pz, cedarMat);
      addBox(0.22, 2.1, 0.22, bedX + px * 0.92, 1.28, bedZ + pz * 0.92, sheerCurtainMat);
    });
    addBox(2.38, 0.08, 0.08, bedX, 2.38, bedZ - 1.08, cedarMat);
    addBox(2.38, 0.08, 0.08, bedX, 2.38, bedZ + 1.08, cedarMat);
    addBox(0.08, 0.08, 2.24, bedX - 1.15, 2.38, bedZ, cedarMat);
    addBox(0.08, 0.08, 2.24, bedX + 1.15, 2.38, bedZ, cedarMat);

    const lampX = bedX - 0.74;
    const lampZ = bedZ - 1.56;
    addBox(0.52, 0.5, 0.48, lampX, 0.25, lampZ, cedarMat);
    addBox(0.05, 0.24, 0.05, lampX, 0.62, lampZ, bronzeMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.15 : 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.22, 12), this._homeWarmShadeMat);
    shade.position.set(lampX, 0.84, lampZ);
    g.add(shade);

    // 东侧乡村藤编米白大客厅 + 75 寸智能屏 [tv] + 留声黑胶机 [music]
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xf5ebe0, map: itex.sofaFabric, roughness: 0.8 });
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), new THREE.MeshStandardMaterial({ map: itex.rugPattern, roughness: 0.92 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(3.4, 0.012, 1.7);
    g.add(rug);
    addBox(3.3, 0.16, 1.15, 3.4, 0.08, 3.1, cedarMat);
    addBox(3.2, 0.28, 1.08, 3.4, 0.3, 3.08, sofaMat);
    addBox(3.2, 0.78, 0.24, 3.4, 0.56, 3.5, sofaMat);
    addBox(1.55, 0.34, 0.92, 3.4, 0.18, 1.55, marbleMat);
    addBox(2.6, 0.52, 0.58, 3.4, 0.26, -0.15, creamCabinetMat);
    this._createHomeScreenMesh(g, 2.2, 1.22, 3.4, 1.66, -0.1, 0, '南法滨海花语洋房');
    this._createHomeMusicRig(g, 5.5, 0.0, -0.1, 'hifi', cedarMat, bronzeMat, brassMat);

    // 西北奶油乡村厨房岛台 [coffee] + 中北 6 人法式长条橡木餐桌 & 铁艺双环吊灯
    addBox(3.4, 0.92, 0.98, -4.1, 0.46, -3.2, creamCabinetMat);
    addBox(3.5, 0.08, 1.08, -4.1, 0.95, -3.2, cedarMat);
    this._createHomeCoffeeRig(g, -4.1, 0.99, -3.2, 'espresso', bronzeMat, brassMat);

    addBox(2.8, 0.09, 1.15, 2.2, 0.78, -3.3, cedarMat);
    [[-1.15, -0.42], [1.15, -0.42], [-1.15, 0.42], [1.15, 0.42]].forEach(([lx, lz]) => {
      addBox(0.09, 0.75, 0.09, 2.2 + lx, 0.375, -3.3 + lz, cedarMat);
    });
    [1.3, 2.2, 3.1].forEach((cxOff) => {
      addBox(0.46, 0.44, 0.46, cxOff, 0.22, -4.25, creamCabinetMat);
      addBox(0.46, 0.44, 0.46, cxOff, 0.22, -2.35, creamCabinetMat);
    });

    addBox(1.6, 2.45, 0.14, 0, 1.225, -hd + 0.15, cedarMat);
    addBox(0.14, 0.06, 0.18, 0.38, 1.16, -hd + 0.18, brassMat);
    this._buildHomePlant(g, hw - 0.85, -hd + 0.85, marbleMat, 1.1);
    this._buildHomePlant(g, hw - 0.85, hd - 0.85, marbleMat, 1.05);

    this._addHomeInteractMarker(g, -4.1, -2.35, 0xf59e0b);
    this._addHomeInteractMarker(g, 3.4, 0.6, 0x38bdf8);
    this._addHomeInteractMarker(g, 5.5, 0.6, 0x34d399);
    this._addHomeInteractMarker(g, 0, hd + 1.85, 0xf472b6);
    this._addHomeInteractMarker(g, hw - 1.1, 1.4, 0xfbbf24);

    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed });
    const lampRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 8, 24), bronzeMat);
    lampRing.rotation.x = Math.PI / 2;
    lampRing.position.set(2.2, H - 0.65, -3.3);
    addBox(0.04, 0.65, 0.04, 2.2, H - 0.33, -3.3, bronzeMat);
    g.add(lampRing);
    this._homeMainLight = new THREE.PointLight(0xfff5e6, isNight ? 2.5 : 3.4, 34, 1.0);
    this._homeMainLight.position.set(0.5, H - 0.6, 0.2);
    g.add(this._homeMainLight);
    this._homeFillLights = [];

    this._homeWarmLight = new THREE.PointLight(0xffb85c, isNight ? 2.4 : 1.0, 11, 1.3);
    this._homeWarmLight.position.set(lampX, 1.0, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    g.visible = true;
    this.homeBounds = { minX: cx - hw + 0.75, maxX: cx + hw - 0.75, minZ: cz - hd + 0.75, maxZ: cz + hd + 2.85 };
    this.homeInteractables = [
      { id: 'bed', x: cx + bedX + 0.8, z: cz + bedZ, radius: 2.2, label: '在法式四柱帷幔床安睡 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx + lampX, z: cz + lampZ, radius: 1.85, label: '切换床头暖光 / 洋房吊灯 [F]' },
      { id: 'coffee', x: cx - 4.1, z: cz - 2.35, radius: 2.1, label: '在奶油乡村吧台现磨一杯海盐拿铁 [F]' },
      { id: 'tv', x: cx + 3.4, z: cz + 0.6, radius: 2.2, label: '切换 75 寸客厅智能电视 [F]' },
      { id: 'music', x: cx + 5.5, z: cz + 0.6, radius: 2.0, label: '切换洋房黑胶音响频道 [F]' },
      { id: 'terrace', x: cx, z: cz + hd + 1.85, radius: 2.5, label: '在南向紫罗兰藤架花园品茶赏花 · 恢复精力与健康 [F]' },
      { id: 'window', x: cx + hw - 1.1, z: cz + 1.4, radius: 2.6, label: '在法式落地长窗前远眺碧波 · 恢复精力与健康 [F]' },
      { id: 'door', x: cx, z: cz - hd + 0.9, radius: 2.0, label: '推门出门 · 返回驾驶座继续跑单 [F]' },
    ];
  }

  // 6. 半山悬崖无边泳池庄园（21.0m × 18.6m × 5.4m 圣托里尼/马里布纯白大理石悬崖宫殿：艺术画廊入户 + 音乐厅高台三角钢琴 + 大理石观海泡浴缸 + 6.4m 悬崖无边泳池）
  _buildLiveCliffMansion(isNight = false) {
    const g = this.homeGroup;
    const cx = 648;
    const cy = 18.0;
    const cz = 90;
    g.position.set(cx, cy, cz);

    const W = 21.0;
    const D = 18.6;
    const H = 5.4;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx - 6.8, y: cy + 1.68, z: cz, yaw: -Math.PI / 2, pitch: -0.04 };

    const itex = this._getInteriorTextures();
    const floorMat = this.texLib?.sets?.marble_01?.diff
      ? this.texLib.createPBRMaterial('marble_01', 6.8, 6.0, { color: 0xffffff, roughness: 0.42, envMapIntensity: 1.35 })
      : new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.marbleFloor, roughness: 0.22 });
    const trimMarbleMat = this.texLib?.sets?.marble_01?.diff
      ? this.texLib.createPBRMaterial('marble_01', 1.2, 1.2, { color: 0xffffff, roughness: 0.5 })
      : floorMat;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.wallPlaster, roughness: 0.78 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const walnutMat = this.texLib?.sets?.walnut_veneer?.diff
      ? this.texLib.createPBRMaterial('walnut_veneer', 2.0, 2.0, { color: 0xe6ccb2, roughness: 0.65 })
      : new THREE.MeshStandardMaterial({ color: 0xc29568, map: itex.furnitureWood, roughness: 0.48 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.82, roughness: 0.22 });
    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    const teakMat = this.texLib?.sets?.laminate_floor?.diff
      ? this.texLib.createPBRMaterial('laminate_floor', 5.0, 3.4, { color: 0xebd7bc, roughness: 0.84 })
      : walnutMat;
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.1,
      roughness: 0.05,
      metalness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const railGlassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 纯白光明卡拉拉大理石宫殿地面 + 天空蓝光槽藻井吊顶
    addBox(W, 0.24, D, 0, -0.12, 0, floorMat);
    addBox(W, 0.22, D, 0, H + 0.11, 0, ceilMat);

    const coveMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: isNight ? 1.15 : 0.72,
    });
    addBox(W - 1.6, 0.06, 0.14, 0, H - 0.03, -hd + 0.65, coveMat);
    addBox(W - 1.6, 0.06, 0.14, 0, H - 0.03, hd - 0.65, coveMat);
    addBox(0.14, 0.06, D - 1.6, hw - 0.65, H - 0.03, 0, coveMat);

    addBox(0.28, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(6.8, H, 0.26, -hw + 3.4, H * 0.5, hd, wallMat);
    addBox(3.4, H, 0.24, -hw + 1.7, H * 0.5, -hd, wallMat);

    // 四根通顶大理石与金边庄园大厅廊柱（对称避开演奏台、客厅沙发与泳池对开门动线）
    [[-3.4, -2.8], [9.4, -2.8], [-3.4, 2.8], [9.4, 2.8]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, H, 18), trimMarbleMat);
      col.position.set(px, H * 0.5, pz);
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.22, 18), brassMat);
      baseRing.position.set(px, 0.11, pz);
      const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.24, 18), brassMat);
      capRing.position.set(px, H - 0.12, pz);
      g.add(col, baseRing, capRing);
    });

    // 东墙 5.6m 超阔景对开门口直通悬崖海景无边泳池露台！
    this._addHomeGlassWallX(g, hw, -hd, -2.8, H, trimMarbleMat, mullionMat, glassMat);
    this._addHomeGlassWallX(g, hw, 2.8, hd, H, trimMarbleMat, mullionMat, glassMat);
    addBox(0.24, 0.38, 5.6, hw, H - 0.19, 0, mullionMat);
    this._addHomeGlassWallZ(g, -hd, -hw + 3.4, hw, H, trimMarbleMat, mullionMat, glassMat);
    this._addHomeGlassWallZ(g, hd, -hw + 6.8, hw, H, trimMarbleMat, mullionMat, glassMat);

    // 东侧 6.4m 悬崖无边泳池观海露台 + 宽阔无边泳池 + 白色度假帷幔凉亭 (Cabana)
    addBox(6.4, 0.24, D + 2.2, hw + 3.2, -0.14, -1.1, teakMat);
    this.homePoolMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.5,
      roughness: 0.08,
      metalness: 0.28,
    });
    const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(3.6, D - 2.6), this.homePoolMat);
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(hw + 4.35, -0.005, -0.8);
    g.add(poolWater);
    addBox(0.36, 0.08, D - 2.2, hw + 6.18, 0.02, -0.8, trimMarbleMat);

    const cliffRail = new THREE.Mesh(new THREE.PlaneGeometry(D + 2.2, 1.15), railGlassMat);
    cliffRail.rotation.y = Math.PI / 2;
    cliffRail.position.set(hw + 6.35, 0.57, -1.1);
    g.add(cliffRail);
    addBox(0.06, 0.05, D + 2.24, hw + 6.35, 1.15, -1.1, brassMat);
    const nPoolRail = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.15), railGlassMat);
    nPoolRail.position.set(hw + 3.2, 0.57, -hd - 2.15);
    g.add(nPoolRail);
    const sPoolRail = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.15), railGlassMat);
    sPoolRail.position.set(hw + 3.2, 0.57, hd - 0.05);
    g.add(sPoolRail);

    // 池畔白色纱幔度假凉亭 + 双人阳光躺椅
    const cabX = hw + 1.35;
    const cabZ = -4.2;
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, side: THREE.DoubleSide });
    [[-1.0, -1.4], [1.0, -1.4], [-1.0, 1.4], [1.0, 1.4]].forEach(([ox, oz]) => {
      addBox(0.12, 2.55, 0.12, cabX + ox, 1.28, cabZ + oz, trimMarbleMat);
    });
    addBox(2.25, 0.08, 3.05, cabX, 2.58, cabZ, canopyMat);
    addBox(1.8, 0.28, 2.3, cabX, 0.14, cabZ, trimMarbleMat);
    addBox(1.7, 0.14, 2.2, cabX, 0.34, cabZ, canopyMat);

    // 下沉白色真皮派对客厅 + 120寸私人巨幕电视 [tv] + 燃动电子壁炉
    const sofaMat = this.texLib?.sets?.leather_white?.diff
      ? this.texLib.createPBRMaterial('leather_white', 2.4, 2.4, { color: 0xffffff, roughness: 0.4 })
      : new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.sofaFabric, roughness: 0.62 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, map: itex.pillowLinen, roughness: 0.85 });

    const livingRug = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 6.8),
      new THREE.MeshStandardMaterial({ map: itex.rugPattern, color: 0xf8fafc, roughness: 0.92 })
    );
    livingRug.rotation.x = -Math.PI / 2;
    livingRug.position.set(3.4, 0.014, 0.9);
    g.add(livingRug);

    addBox(1.3, 0.44, 4.4, 5.2, 0.22, 0.9, sofaMat);
    addBox(0.3, 0.88, 4.4, 5.72, 0.58, 0.9, sofaMat);
    addBox(2.6, 0.44, 1.3, 4.55, 0.22, 3.3, sofaMat);
    addBox(2.6, 0.44, 1.3, 4.55, 0.22, -1.5, sofaMat);
    [-0.1, 0.9, 1.9].forEach((pz) => addBox(0.18, 0.38, 0.46, 5.4, 0.6, pz, accentMat));
    addBox(1.8, 0.34, 2.6, 2.6, 0.17, 0.9, trimMarbleMat);

    addBox(0.62, 0.72, 3.6, -1.1, 0.36, 0.9, trimMarbleMat);
    this._buildFireplace(g, -1.02, 0.0, 0.9, 2.4, Math.PI / 2, trimMarbleMat);
    this._createHomeScreenMesh(g, 3.0, 1.65, -0.95, 1.98, 0.9, Math.PI / 2, '纯白悬崖海景庄园');

    // 三层水晶金环宏伟吊灯
    [1.45, 1.05, 0.65].forEach((r, idx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.042, 10, 32), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(3.4, H - 0.65 - idx * 0.26, 0.9);
      g.add(ring);
    });
    addBox(0.04, 0.95, 0.04, 3.4, H - 0.48, 0.9, brassMat);

    // 东北海景圆形白大理石抬高演奏舞台 + 亮黑施坦威式三角大钢琴 [piano]
    const stageRim = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.65, 0.14, 32), brassMat);
    stageRim.position.set(6.2, 0.07, -5.6);
    const stageTop = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.16, 32), trimMarbleMat);
    stageTop.position.set(6.2, 0.08, -5.6);
    g.add(stageRim, stageTop);
    const pianoGrp = this._buildGrandPiano(g, 6.2, -5.6, brassMat);
    pianoGrp.position.y = 0.16;

    // 西侧私人艺术画廊玄关：双开门 + 2 座石灰华雕塑基座 & 金色艺术雕塑 + 双幅壁画
    addBox(0.16, 2.8, 2.2, -hw + 0.16, 1.4, 0, walnutMat);
    addBox(0.09, 0.84, 0.06, -hw + 0.25, 1.25, -0.18, brassMat);
    addBox(0.09, 0.84, 0.06, -hw + 0.25, 1.25, 0.18, brassMat);
    [-2.0, 2.0].forEach((sz, idx) => {
      addBox(0.62, 1.08, 0.62, -hw + 0.55, 0.54, sz, trimMarbleMat);
      const artObj = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), brassMat);
      artObj.position.set(-hw + 0.55, 1.38, sz);
      artObj.rotation.y = idx * 0.6;
      g.add(artObj);
      addBox(0.05, 1.45, 1.45, -hw + 0.16, 2.45, sz, mullionMat);
      const pic = new THREE.Mesh(
        new THREE.PlaneGeometry(1.32, 1.32),
        new THREE.MeshBasicMaterial({ map: idx === 0 ? itex.wallArt : itex.inkArt })
      );
      pic.rotation.y = Math.PI / 2;
      pic.position.set(-hw + 0.2, 2.45, sz);
      g.add(pic);
    });

    // 西北侧纯白大理石庄园海景香槟吧与咖啡吧 [coffee] + Hi-Fi 黑胶音响柱 [music]
    addBox(1.3, 0.98, 4.4, -5.6, 0.49, -5.4, trimMarbleMat);
    addBox(0.78, 2.8, 5.0, -hw + 0.54, 1.4, -5.4, trimMarbleMat);
    addBox(0.12, 2.2, 3.6, -hw + 0.94, 1.45, -5.4, coveMat);
    this._createHomeCoffeeRig(g, -5.6, 0.98, -5.0, 'espresso', mullionMat, brassMat);
    this._createHomeMusicRig(g, 6.8, 0.0, 4.4, 'hifi', walnutMat, mullionMat, brassMat);
    this._buildHomePlant(g, hw - 1.0, -hd + 1.0, trimMarbleMat, 1.25);
    this._buildHomePlant(g, hw - 1.0, hd - 1.0, trimMarbleMat, 1.25);

    // 西南侧皇家海景主卧套房 + 独立观海大理石泡澡 Spa 浴缸角 [spa]
    for (let i = 0; i < 6; i++) addBox(0.09, H - 0.4, 0.14, -2.4, H * 0.5, 3.0 + i * 0.46, walnutMat);
    const bedX = -6.2;
    const bedZ = 5.8;
    addBox(3.4, 0.14, 3.6, bedX, 0.07, bedZ - 0.2, trimMarbleMat);
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, map: itex.quiltFabric, roughness: 0.84 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.pillowLinen, roughness: 0.88 });
    addBox(2.6, 0.36, 2.5, bedX, 0.32, bedZ, walnutMat);
    addBox(2.75, 1.24, 0.18, bedX, 0.76, bedZ + 1.28, walnutMat);
    addBox(2.46, 0.24, 2.32, bedX, 0.58, bedZ - 0.05, bedMat);
    [-0.58, 0.58].forEach((ox) => addBox(0.86, 0.16, 0.46, bedX + ox, 0.76, bedZ + 0.86, pillowMat));

    const lampX = bedX + 1.68;
    const lampZ = bedZ + 0.9;
    addBox(0.58, 0.52, 0.48, bedX - 1.68, 0.36, lampZ, walnutMat);
    addBox(0.58, 0.52, 0.48, lampX, 0.36, lampZ, walnutMat);
    addBox(0.06, 0.28, 0.06, lampX, 0.76, lampZ, brassMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.15 : 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.25, 14), this._homeWarmShadeMat);
    shade.position.set(lampX, 1.0, lampZ);
    g.add(shade);

    // 独立海景大理石浴缸泡浴区 [spa]
    const spaX = -0.35;
    const spaZ = 6.9;
    addBox(2.3, 0.14, 1.75, spaX, 0.07, spaZ, trimMarbleMat);
    const tubOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.72, 0.62, 24), trimMarbleMat);
    tubOuter.scale.set(1.25, 1.0, 0.78);
    tubOuter.position.set(spaX, 0.42, spaZ);
    const tubWater = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 24), this.homePoolMat);
    tubWater.scale.set(1.22, 1.0, 0.74);
    tubWater.position.set(spaX, 0.68, spaZ);
    addBox(0.06, 0.98, 0.06, spaX + 0.98, 0.49, spaZ + 0.35, brassMat);
    addBox(0.22, 0.04, 0.06, spaX + 0.88, 0.96, spaZ + 0.35, brassMat);
    g.add(tubOuter, tubWater);

    this._addHomeInteractMarker(g, -5.6, -4.0, 0xf59e0b);
    this._addHomeInteractMarker(g, 0.0, 0.9, 0x38bdf8);
    this._addHomeInteractMarker(g, 6.8, 3.5, 0x34d399);
    this._addHomeInteractMarker(g, 6.2, -4.2, 0xfbbf24);
    this._addHomeInteractMarker(g, spaX, spaZ - 1.25, 0x38bdf8);
    this._addHomeInteractMarker(g, hw + 1.8, 0, 0x06b6d4);
    this._addHomeInteractMarker(g, hw - 1.5, 5.0, 0xfbbf24);

    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    this._homeMainLight = new THREE.PointLight(0xffffff, isNight ? 2.9 : 3.7, 38, 1.0);
    this._homeMainLight.position.set(1.2, H - 0.6, 0.2);
    g.add(this._homeMainLight);
    this._homeFillLights = [];

    this._homeWarmLight = new THREE.PointLight(0xffb85c, isNight ? 2.5 : 1.05, 12.5, 1.3);
    this._homeWarmLight.position.set(lampX, 1.15, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    g.visible = true;
    this.homeBounds = { minX: cx - hw + 0.9, maxX: cx + hw + 2.5, minZ: cz - hd + 0.9, maxZ: cz + hd - 0.9 };
    this.homeInteractables = [
      { id: 'bed', x: cx + bedX + 0.4, z: cz + bedZ - 0.8, radius: 2.6, label: '在庄园主卧安睡 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx + lampX, z: cz + lampZ, radius: 2.2, label: '切换床头暖光 / 宫殿主灯 [F]' },
      { id: 'coffee', x: cx - 5.6, z: cz - 4.0, radius: 2.3, label: '在纯白大理石酒水吧台品鉴海景现磨特调 [F]' },
      { id: 'tv', x: cx + 0.0, z: cz + 0.9, radius: 2.4, label: '切换 120 寸私人巨幕电视 [F]' },
      { id: 'music', x: cx + 6.8, z: cz + 3.5, radius: 2.3, label: '切换庄园黑胶 Hi-Fi 音响 [F]' },
      { id: 'piano', x: cx + 6.2, z: cz - 4.2, radius: 2.4, label: '在海景演奏舞台弹奏施坦威三角钢琴 [F]' },
      { id: 'spa', x: cx + spaX, z: cz + spaZ - 1.25, radius: 2.3, label: '在海景大理石浴缸泡个舒缓泡泡浴 · 大幅恢复精力与健康 [F]' },
      { id: 'pool', x: cx + hw + 1.8, z: cz, radius: 3.0, label: '在悬崖无边泳池畔泡脚吹海风 · 满格恢复精力与健康 [F]' },
      { id: 'window', x: cx + hw - 1.5, z: cz + 5.0, radius: 3.1, label: '俯瞰星月岛悬崖与整片海湾 · 大幅恢复精力与健康 [F]' },
      { id: 'door', x: cx - hw + 1.0, z: cz, radius: 2.4, label: '推开庄园画廊大门 · 返回驾驶座 [F]' },
    ];
  }

  _makeShopMenuTexture(title, lines, bgHex = '#1e293b', accentHex = '#fde68a') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 62);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, 118 + idx * 42);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { disposable: true };
    return tex;
  }

  prepareShopInterior(shop, isNight = false) {
    const k = shop?.kind || 'coffee';
    let theme = 'cafe';
    if (k === 'mart' || k === 'fruit') theme = 'mart';
    else if (k === 'food' || k === 'breakfast') theme = 'diner';
    else if (k === 'lottery') theme = 'lottery';
    else if (k === 'repair') theme = 'geek';
    const isMart = theme === 'mart';
    const key = `shop_${theme}_${shop?.name || ''}_${isNight ? 'n' : 'd'}`;
    if (this._builtHomeKey === key && this.homeGroup.children.length > 0) {
      this.homeGroup.visible = true;
      return;
    }
    this._builtHomeKey = key;
    this.homePoolMat = null;
    this._homeFillLights = [];
    this.homeHasLiveOutside = false;
    this.homeFloorY = 0;
    this.homeSpawn = { x: HOME_CENTER.x, y: 1.65, z: HOME_CENTER.z + 2.15, yaw: 0, pitch: -0.02 };
    while (this.homeGroup.children.length > 0) {
      const ch = this.homeGroup.children[0];
      this.homeGroup.remove(ch);
      ch.traverse?.((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach((k) => {
              const t = m[k];
              if (t && t.userData?.disposable === true && t.dispose) t.dispose();
            });
            if (m.dispose) m.dispose();
          });
        }
      });
    }

    const g = this.homeGroup;
    const cx = HOME_CENTER.x;
    const cz = HOME_CENTER.z;
    g.position.set(cx, 0, cz);

    const W = isMart ? 9.2 : theme === 'diner' ? 9.0 : 8.8;
    const D = isMart ? 7.6 : 7.2;
    const H = isMart ? 3.3 : 3.4;
    const hw = W * 0.5;
    const hd = D * 0.5;

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    const palette = {
      cafe: { floor: 0x8b5a33, rough: 0.62, wall: 0xf5efe6, ceil: 0x3f2e21 },
      mart: { floor: 0xe2e8f0, rough: 0.28, wall: 0xf8fafc, ceil: 0xffffff },
      diner: { floor: 0x9a4a32, rough: 0.55, wall: 0xfef3c7, ceil: 0x451a03 },
      lottery: { floor: 0xfef9c3, rough: 0.32, wall: 0xfffbeb, ceil: 0xffffff },
      geek: { floor: 0x1e293b, rough: 0.36, wall: 0x0f172a, ceil: 0x090d16 },
    }[theme];

    const itex = this._getInteriorTextures();
    const floorMat = theme === 'geek' && this.texLib
      ? this.texLib.createPBRMaterial('concrete_floor_01', 3.4, 2.8, { color: 0x334155, roughness: 0.55 })
      : theme === 'diner'
        ? new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.dinerTileFloor, roughness: 0.46 })
        : (theme === 'mart' || theme === 'lottery')
          ? (this.texLib?.sets?.marble_01?.diff
              ? this.texLib.createPBRMaterial('marble_01', 3.2, 2.6, { color: palette.floor, roughness: palette.rough })
              : new THREE.MeshStandardMaterial({ color: palette.floor, map: itex.marbleFloor, roughness: palette.rough }))
          : (this.texLib?.sets?.laminate_floor?.diff
              ? this.texLib.createPBRMaterial('laminate_floor', 3.0, 2.6, { color: 0xd9b38c, roughness: palette.rough })
              : new THREE.MeshStandardMaterial({ color: 0xc99c72, map: itex.woodFloor, roughness: palette.rough }));
    const wallMap = theme === 'geek'
      ? itex.geekTechWall
      : (theme === 'cafe' || theme === 'diner') ? itex.warmBrickWall : itex.wallPlaster;
    const wallMat = new THREE.MeshLambertMaterial({ color: theme === 'geek' ? 0xffffff : palette.wall, map: wallMap });
    const ceilMat = new THREE.MeshLambertMaterial({ color: palette.ceil });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      depthWrite: false,
    });

    // 地面、天花板与三面墙体 + 临街全景落地窗
    addBox(W, 0.2, D, 0, -0.1, 0, floorMat);
    addBox(W, 0.2, D, 0, H + 0.1, 0, ceilMat);
    addBox(0.24, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(0.24, H, D, hw, H * 0.5, 0, wallMat);
    addBox(W, H, 0.24, 0, H * 0.5, -hd, wallMat);

    // 南墙入口玻璃幕墙 + 门框
    addBox(W * 0.36, H, 0.18, -hw + W * 0.18, H * 0.5, hd, wallMat);
    addBox(W * 0.36, H, 0.18, hw - W * 0.18, H * 0.5, hd, wallMat);
    addBox(W * 0.28, 0.7, 0.18, 0, H - 0.35, hd, wallMat);
    addBox(1.5, 2.35, 0.08, 0, 1.18, hd - 0.06, glassMat);
    addBox(0.08, 2.35, 0.12, -0.75, 1.18, hd - 0.06, frameMat);
    addBox(0.08, 2.35, 0.12, 0.75, 1.18, hd - 0.06, frameMat);
    addBox(0.08, 0.45, 0.14, 0.52, 1.08, hd - 0.12, new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 }));

    // 窗外街景画布（让店里也能感受到白天晴空或夜晚霓虹）
    const vistaTex = this._makeHomeVistaTexture(theme === 'mart' || theme === 'geek' ? 'metro_apt' : 'cozy_studio', isNight);
    vistaTex.userData = { disposable: true };
    const vistaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.15, H * 1.1),
      new THREE.MeshBasicMaterial({ map: vistaTex })
    );
    vistaMesh.position.set(0, H * 0.5, hd + 1.1);
    vistaMesh.rotation.y = Math.PI;
    g.add(vistaMesh);

    const buildClerk = (x, z, apronHex) => {
      const skin = new THREE.MeshLambertMaterial({ color: 0xf1c29b });
      const shirt = new THREE.MeshLambertMaterial({ color: apronHex });
      const hair = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.68, 10), shirt);
      torso.position.set(x, 1.12, z);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), skin);
      head.position.set(x, 1.62, z);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
      cap.position.set(x, 1.66, z - 0.01);
      g.add(torso, head, cap);
    };

    const shopName = shop?.name || (isMart ? '晴空便利店' : '街角手冲咖啡');
    const costStr = shop?.cost > 0 ? `◈${shop.cost}` : '免费';

    if (theme === 'cafe') {
      // ===== 主题 A：暖木手冲咖啡馆 / 烘焙 / 书屋 / 酒馆 =====
      const oakMat = this.texLib?.sets?.walnut_veneer?.diff
        ? this.texLib.createPBRMaterial('walnut_veneer', 2.0, 1.4, { color: 0xbc8a5f, roughness: 0.52 })
        : new THREE.MeshLambertMaterial({ color: 0x9c6a43, map: itex.furnitureWood });
      const marbleMat = this.texLib?.sets?.marble_01?.diff
        ? this.texLib.createPBRMaterial('marble_01', 2.2, 1.2, { color: 0xfefce8, roughness: 0.2 })
        : new THREE.MeshStandardMaterial({ color: 0xfefce8, map: itex.marbleFloor, roughness: 0.22 });
      const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.85, roughness: 0.16 });
      const sofaMat = this.texLib
        ? this.texLib.createPBRMaterial('fabric_leather_02', 1.6, 2.6, { color: 0xb45309, roughness: 0.48 })
        : new THREE.MeshLambertMaterial({ color: 0x9a3412, map: itex.sofaFabric });
      const accentWallMat = this.texLib?.sets?.walnut_veneer?.diff
        ? this.texLib.createPBRMaterial('walnut_veneer', 2.8, 1.6, { color: 0x6b3a1e, roughness: 0.58 })
        : new THREE.MeshLambertMaterial({ color: 0x451a03, map: itex.furnitureWood });

      // 吧台后木格栅背景墙 + 发光菜单牌
      addBox(W - 0.4, H - 0.2, 0.12, 0, H * 0.5, -hd + 0.16, accentWallMat);
      for (let sx = -hw + 0.6; sx <= hw - 0.6; sx += 0.42) {
        addBox(0.08, H - 0.3, 0.16, sx, H * 0.5, -hd + 0.2, oakMat);
      }
      const menuTex = this._makeShopMenuTexture(
        shopName,
        ['冰美式 / 现磨拿铁  ◈14', '生椰手冲 / 司康烘焙  ◈18', '欢迎网约车师傅进店歇脚'],
        '#291810',
        '#fde68a'
      );
      menuTex.userData = { disposable: true };
      const menuBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 1.45),
        new THREE.MeshBasicMaterial({ map: menuTex })
      );
      menuBoard.position.set(-0.6, 2.25, -hd + 0.3);
      g.add(menuBoard);

      // 主咖啡吧台 + 意式双头咖啡机 + 甜品玻璃柜 + 咖啡师
      addBox(4.4, 1.02, 0.88, -0.6, 0.51, -1.75, oakMat);
      addBox(4.52, 0.08, 0.98, -0.6, 1.05, -1.75, marbleMat);
      addBox(0.95, 0.46, 0.46, -1.55, 1.32, -1.8, chromeMat);
      addBox(0.28, 0.24, 0.24, -0.75, 1.21, -1.78, frameMat);
      // 玻璃甜品柜 + 金黄可颂
      addBox(1.18, 0.52, 0.56, 0.65, 1.34, -1.74, glassMat);
      const pastryMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
      [-0.3, 0.0, 0.3].forEach((ox) => {
        const croissant = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), pastryMat);
        croissant.scale.set(1.3, 0.7, 0.9);
        croissant.position.set(0.65 + ox, 1.2, -1.74);
        g.add(croissant);
      });
      buildClerk(-0.6, -2.6, 0x14532d);

      // 右侧复古皮质卡座沙发 + 咖啡小圆桌 + 装饰画 + 绿植
      const cafeRug = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 3.3),
        new THREE.MeshLambertMaterial({ map: itex.rugPattern, polygonOffset: true, polygonOffsetFactor: -1 })
      );
      cafeRug.rotation.x = -Math.PI / 2;
      cafeRug.position.set(hw - 1.45, 0.015, 0.35);
      g.add(cafeRug);
      addBox(1.05, 0.44, 3.2, hw - 0.75, 0.22, 0.35, sofaMat);
      addBox(0.24, 0.86, 3.2, hw - 0.32, 0.62, 0.35, sofaMat);
      addBox(0.05, 1.02, 1.02, hw - 0.15, 1.88, 0.35, oakMat);
      const cafeArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 0.9),
        new THREE.MeshLambertMaterial({ map: itex.wallArt })
      );
      cafeArt.position.set(hw - 0.18, 1.88, 0.35);
      cafeArt.rotation.y = -Math.PI / 2;
      g.add(cafeArt);
      [-0.45, 1.15].forEach((tz) => {
        const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), oakMat);
        tableTop.position.set(hw - 1.75, 0.72, tz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.7, 10), frameMat);
        leg.position.set(hw - 1.75, 0.36, tz);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.1, 10), marbleMat);
        cup.position.set(hw - 1.68, 0.8, tz + 0.06);
        g.add(tableTop, leg, cup);
      });
      // 左侧窗边书架（带彩色书脊立面贴图）+ 龟背竹绿植
      addBox(0.42, 2.1, 2.2, -hw + 0.36, 1.05, 0.55, oakMat);
      const shelfFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.04, 1.94),
        new THREE.MeshLambertMaterial({ map: itex.bookshelfFront })
      );
      shelfFace.position.set(-hw + 0.58, 1.05, 0.55);
      shelfFace.rotation.y = Math.PI / 2;
      g.add(shelfFace);
      addBox(0.46, 0.52, 0.46, -hw + 0.75, 0.26, -2.5, oakMat);
      const plant = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), new THREE.MeshLambertMaterial({ color: 0x15803d }));
      plant.position.set(-hw + 0.75, 0.92, -2.5);
      g.add(plant);

      // 三盏暖黄爱迪生吊灯
      const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      [-1.8, -0.3, 1.2].forEach((lx) => {
        addBox(0.03, 0.75, 0.03, lx, H - 0.38, -1.7, frameMat);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 12), frameMat);
        shade.position.set(lx, H - 0.78, -1.7);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), warmGlowMat);
        bulb.position.set(lx, H - 0.88, -1.7);
        g.add(shade, bulb);
      });
      const pt1 = new THREE.PointLight(0xffedd5, 3.1, 16, 1.1);
      pt1.position.set(-0.4, H - 0.5, -0.6);
      const pt2 = new THREE.PointLight(0xfde68a, 1.8, 12, 1.2);
      pt2.position.set(hw - 1.5, H - 0.7, 0.6);
      g.add(pt1, pt2);

      this.homeInteractables = [
        { id: 'shop_order', x: cx - 0.5, z: cz - 0.8, radius: 2.3, label: `在吧台点单 · ${shop.actionLabel}（${costStr}）[F]` },
        { id: 'shop_seat', x: cx + hw - 1.6, z: cz + 0.35, radius: 2.2, label: '在卡座小憩听歌 · 免费恢复精力与健康 [F]' },
        { id: 'door', x: cx, z: cz + hd - 0.75, radius: 2.0, label: '推门离店 · 返回街头继续跑单 [F]' },
      ];
    } else if (theme === 'mart') {
      // ===== 主题 B：24H 晴空便利店 / 鲜果超市 =====
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.marbleFloor, roughness: 0.32 });
      const accentMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
      const shelfMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
      const coolerGlow = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

      // 墙面蓝绿品牌腰线
      addBox(W - 0.3, 0.22, 0.06, 0, H - 0.45, -hd + 0.16, accentMat);
      addBox(0.06, 0.22, D - 0.3, -hw + 0.16, H - 0.45, 0, accentMat);
      addBox(0.06, 0.22, D - 0.3, hw - 0.16, H - 0.45, 0, accentMat);

      // 收银台 + POS 机 + 关东煮热食柜 + 店员
      addBox(2.9, 0.96, 0.78, -2.3, 0.48, -1.9, whiteMat);
      addBox(2.96, 0.08, 0.84, -2.3, 0.98, -1.9, accentMat);
      addBox(0.42, 0.34, 0.08, -2.8, 1.24, -1.86, frameMat);
      addBox(0.75, 0.44, 0.48, -1.45, 1.22, -1.86, new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      buildClerk(-2.3, -2.75, 0x0369a1);

      const menuTex = this._makeShopMenuTexture(
        shopName,
        ['24H 能量饮 / 车漆快护  ◈22', '现煮关东煮 / 鲜果切  ◈12', '网约车师傅免费提供热水'],
        '#0c4a6e',
        '#7dd3fc'
      );
      menuTex.userData = { disposable: true };
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 1.2),
        new THREE.MeshBasicMaterial({ map: menuTex })
      );
      sign.position.set(-2.3, 2.22, -hd + 0.22);
      g.add(sign);

      // 后排整面发光冷饮冰柜墙（带精细饮品陈列贴图）
      const fridgeFrontMat = new THREE.MeshBasicMaterial({ map: itex.martFridgeDrinks });
      for (let i = 0; i < 3; i++) {
        const fx = 0.7 + i * 1.25;
        addBox(1.12, 2.15, 0.56, fx, 1.08, -hd + 0.42, frameMat);
        const fridgeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.9), fridgeFrontMat);
        fridgeFace.position.set(fx, 1.12, -hd + 0.71);
        g.add(fridgeFace);
      }

      // 店内两条满载零食货架（双面带零食与价签陈列贴图）
      const goodsFaceMat = new THREE.MeshLambertMaterial({ map: itex.martShelfGoods });
      [-0.6, 1.8].forEach((gx) => {
        addBox(0.64, 1.55, 2.6, gx, 0.78, 0.65, shelfMat);
        const leftFace = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.42), goodsFaceMat);
        leftFace.position.set(gx - 0.33, 0.78, 0.65);
        leftFace.rotation.y = -Math.PI / 2;
        const rightFace = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.42), goodsFaceMat);
        rightFace.position.set(gx + 0.33, 0.78, 0.65);
        rightFace.rotation.y = Math.PI / 2;
        g.add(leftFace, rightFace);
      });

      // 右侧司机热水与自磨咖啡角
      addBox(0.7, 0.95, 1.4, hw - 0.55, 0.48, -0.5, whiteMat);
      addBox(0.38, 0.52, 0.36, hw - 0.55, 1.22, -0.5, frameMat);

      // 顶部明亮 LED 灯管阵列
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      [-1.8, 1.6].forEach((lz) => {
        addBox(5.6, 0.06, 0.24, 0, H - 0.04, lz, ledMat);
      });
      const pt = new THREE.PointLight(0xf0f9ff, 3.4, 18, 1.0);
      pt.position.set(0, H - 0.4, 0);
      g.add(pt);

      this.homeInteractables = [
        { id: 'shop_order', x: cx - 2.2, z: cz - 0.9, radius: 2.4, label: `收银台结账 · ${shop.actionLabel}（${costStr}）[F]` },
        { id: 'shop_seat', x: cx + hw - 1.2, z: cz - 0.5, radius: 2.2, label: '接杯免费热水歇歇脚 · 恢复精力与健康 [F]' },
        { id: 'door', x: cx, z: cz + hd - 0.75, radius: 2.0, label: '推门离店 · 返回街头继续跑单 [F]' },
      ];
    } else if (theme === 'diner') {
      // ===== 主题 C：深夜烟火面馆 / 茶室 / 排档 / 早点铺 =====
      const redWood = this.texLib?.sets?.walnut_veneer?.diff
        ? this.texLib.createPBRMaterial('walnut_veneer', 2.0, 1.4, { color: 0xc2410c, roughness: 0.52 })
        : new THREE.MeshStandardMaterial({ color: 0xb91c1c, map: itex.furnitureWood, roughness: 0.55 });
      const warmWood = this.texLib?.sets?.walnut_veneer?.diff
        ? this.texLib.createPBRMaterial('walnut_veneer', 2.0, 1.4, { color: 0xd97706, roughness: 0.54 })
        : new THREE.MeshStandardMaterial({ color: 0xd97706, map: itex.furnitureWood, roughness: 0.56 });
      const counterTop = this.texLib?.sets?.marble_01?.diff
        ? this.texLib.createPBRMaterial('marble_01', 2.2, 1.2, { color: 0xf1f5f9, roughness: 0.22, metalness: 0.15 })
        : new THREE.MeshStandardMaterial({ color: 0xf1f5f9, map: itex.marbleFloor, roughness: 0.24, metalness: 0.25 });
      const bambooMat = new THREE.MeshLambertMaterial({ color: 0xfcd34d });
      const bowlMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      addBox(W - 0.3, 0.36, 0.08, 0, H - 0.45, -hd + 0.14, redWood);
      const menuTex = this._makeShopMenuTexture(
        shop.name,
        [`招牌主食  ${shop.actionLabel}  ${costStr}`, '现熬高汤 · 每日手工现做 · 热气腾腾', '司机福利  店内免费续热茶 · 歇脚充电'],
        '#7f1d1d',
        '#fde047'
      );
      menuTex.userData = { disposable: true };
      const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.35), new THREE.MeshBasicMaterial({ map: menuTex }));
      menuMesh.position.set(0, 2.28, -hd + 0.18);
      g.add(menuMesh);

      addBox(4.8, 0.96, 1.0, 0, 0.48, -hd + 1.55, redWood);
      addBox(4.9, 0.08, 1.08, 0, 1.0, -hd + 1.55, counterTop);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.32, 12), counterTop);
      pot.position.set(-1.35, 1.2, -hd + 1.48);
      g.add(pot);
      for (let s = 0; s < 3; s++) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), bambooMat);
        st.position.set(1.45, 1.1 + s * 0.125, -hd + 1.48);
        g.add(st);
      }
      const chefShirt = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
      const skinMat = new THREE.MeshLambertMaterial({ color: 0xf1c27d });
      addBox(0.46, 0.68, 0.26, 0, 1.34, -hd + 0.85, chefShirt);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), skinMat);
      head.position.set(0, 1.84, -hd + 0.85);
      g.add(head);

      [-2.45, 2.45].forEach((tx) => {
        [0.45, 2.0].forEach((tz) => {
          addBox(1.25, 0.07, 0.78, tx, 0.74, tz, warmWood);
          addBox(0.1, 0.72, 0.1, tx - 0.5, 0.36, tz, frameMat);
          addBox(0.1, 0.72, 0.1, tx + 0.5, 0.36, tz, frameMat);
          addBox(0.32, 0.44, 0.32, tx - 0.36, 0.22, tz + 0.58, warmWood);
          addBox(0.32, 0.44, 0.32, tx + 0.36, 0.22, tz - 0.58, warmWood);
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.08, 10), bowlMat);
          bowl.position.set(tx, 0.81, tz);
          g.add(bowl);
        });
      });

      addBox(0.65, 0.88, 1.1, hw - 0.52, 0.44, -0.7, warmWood);
      const teaPot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 12), counterTop);
      teaPot.position.set(hw - 0.52, 1.1, -0.7);
      g.add(teaPot);
      // 左墙《烟火人间》中式书法立轴挂画
      const scrollArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 1.65),
        new THREE.MeshLambertMaterial({ map: itex.dinerScrollArt })
      );
      scrollArt.position.set(-hw + 0.16, 1.82, 0.55);
      scrollArt.rotation.y = Math.PI / 2;
      g.add(scrollArt);

      [-2.2, 0, 2.2].forEach((lx) => {
        addBox(0.03, 0.55, 0.03, lx, H - 0.28, 0.1, frameMat);
        const lan = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lanternMat);
        lan.scale.set(1, 1.2, 1);
        lan.position.set(lx, H - 0.68, 0.1);
        g.add(lan);
        addBox(0.12, 0.05, 0.12, lx, H - 0.94, 0.1, lanternGlow);
      });
      const pt = new THREE.PointLight(0xffcf87, 3.6, 17, 1.1);
      pt.position.set(0, H - 0.6, 0.2);
      g.add(pt);

      this.homeInteractables = [
        { id: 'shop_order', x: cx, z: cz - hd + 2.35, radius: 2.35, label: `明档点餐 · ${shop.actionLabel}（${costStr}）[F]` },
        { id: 'shop_seat', x: cx + hw - 1.15, z: cz - 0.7, radius: 2.2, label: '倒杯免费热茶歇歇脚 · 恢复精力与健康 [F]' },
        { id: 'door', x: cx, z: cz + hd - 0.75, radius: 2.0, label: '推门离店 · 返回街头继续跑单 [F]' },
      ];
    } else if (theme === 'lottery') {
      // ===== 主题 D：好运福彩站 =====
      const luckyRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, map: itex.sofaFabric, roughness: 0.48 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.65 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.marbleFloor, roughness: 0.26 });
      const ticketColors = [0xfef08a, 0x67e8f9, 0xfda4af, 0x86efac, 0xc4b5fd];

      addBox(W - 0.3, 0.42, 0.08, 0, H - 0.45, -hd + 0.14, luckyRed);
      const boardTex = this._makeShopMenuTexture(
        shop.name,
        [`即开刮刮乐  ◈${shop.cost || 10} / 张  最高头奖 ◈5000`, '理性购彩 · 小刮怡情 · 祝师傅一路顺风', '今日中奖热榜：尾号8868 喜中 ◈200'],
        '#991b1b',
        '#fde047'
      );
      boardTex.userData = { disposable: true };
      const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.4), new THREE.MeshBasicMaterial({ map: boardTex }));
      boardMesh.position.set(0, 2.26, -hd + 0.18);
      g.add(boardMesh);

      addBox(4.4, 0.96, 0.92, 0, 0.48, -hd + 1.55, luckyRed);
      addBox(4.46, 0.08, 0.98, 0, 1.0, -hd + 1.55, goldMat);
      addBox(4.2, 0.34, 0.72, 0, 1.2, -hd + 1.55, glassMat);
      for (let t = 0; t < 5; t++) {
        const tMat = new THREE.MeshLambertMaterial({ color: ticketColors[t % ticketColors.length], map: itex.scratchTicketTex });
        addBox(0.58, 0.05, 0.44, -1.5 + t * 0.75, 1.07, -hd + 1.55, tMat);
      }
      // 右墙喜庆福彩招财海报
      const luckyPosterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.75),
        new THREE.MeshBasicMaterial({ map: itex.lotteryPoster })
      );
      luckyPosterMesh.position.set(hw - 0.16, 1.85, 0.45);
      luckyPosterMesh.rotation.y = -Math.PI / 2;
      g.add(luckyPosterMesh);
      const clerkVest = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
      const skinMat = new THREE.MeshLambertMaterial({ color: 0xf1c27d });
      addBox(0.44, 0.66, 0.24, 0, 1.34, -hd + 0.85, clerkVest);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), skinMat);
      head.position.set(0, 1.82, -hd + 0.85);
      g.add(head);

      addBox(0.75, 0.92, 0.75, -hw + 0.75, 0.46, -0.4, whiteMat);
      addBox(0.28, 0.36, 0.24, -hw + 0.75, 1.1, -0.4, goldMat);
      const leafMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
      addBox(0.5, 0.55, 0.5, -hw + 0.75, 0.28, 1.6, luckyRed);
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), leafMat);
      foliage.position.set(-hw + 0.75, 0.95, 1.6);
      g.add(foliage);

      addBox(0.85, 0.76, 1.8, hw - 0.95, 0.38, 0.45, whiteMat);
      addBox(0.9, 0.06, 1.86, hw - 0.95, 0.79, 0.45, goldMat);
      addBox(0.42, 0.44, 1.5, hw - 1.75, 0.22, 0.45, luckyRed);

      const ledMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
      addBox(3.8, 0.06, 0.36, 0, H - 0.04, 0, ledMat);
      const pt = new THREE.PointLight(0xfff7ed, 3.5, 17, 1.0);
      pt.position.set(0, H - 0.45, 0.1);
      g.add(pt);

      this.homeInteractables = [
        { id: 'shop_order', x: cx, z: cz - hd + 2.35, radius: 2.35, label: `柜台刮一张 · ◈${shop.cost || 10} 碰碰运气 [F]` },
        { id: 'shop_seat', x: cx + hw - 1.5, z: cz + 0.45, radius: 2.2, label: '在好运桌坐下歇脚 · 免费恢复精力与健康 [F]' },
        { id: 'door', x: cx, z: cz + hd - 0.75, radius: 2.0, label: '推门离店 · 返回街头继续跑单 [F]' },
      ];
    } else if (theme === 'geek') {
      // ===== 主题 E：晴空汽修厂 · 专业快修与整备车间 =====
      const safetyYellow = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const liftRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.55 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.72 });
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 });
      const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.08 });
      const sofaMat = this.texLib
        ? this.texLib.createPBRMaterial('fabric_leather_02', 1.4, 2.2, { color: 0x334155, roughness: 0.55 })
        : new THREE.MeshStandardMaterial({ color: 0x334155, map: itex.sofaFabric, roughness: 0.72 });

      // 顶部工业警示条 + 车间服务价目看板
      addBox(W - 0.3, 0.08, 0.06, 0, H - 0.22, -hd + 0.14, safetyYellow);
      const screenTex = this._makeShopMenuTexture(
        shop.name,
        [`全车钣金精修清零  ${costStr}  车损 -${shop.repairGain || 100}%`, '四轮定位 · 刹车养护 · 电池健康检测', '客户候修区免费热水 · 沙发小憩'],
        '#111827',
        '#facc15'
      );
      screenTex.userData = { disposable: true };
      const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.42), new THREE.MeshBasicMaterial({ map: screenTex }));
      screenMesh.position.set(0, 2.28, -hd + 0.18);
      g.add(screenMesh);

      // 后墙检修工作台 + 红黑工具挂墙 + 技师
      addBox(4.0, 0.9, 0.88, 0, 0.45, -hd + 1.45, darkSteel);
      addBox(4.06, 0.05, 0.92, 0, 0.92, -hd + 1.45, steelMat);
      addBox(0.76, 0.78, 0.56, -2.55, 0.39, -hd + 1.38, liftRed); // 红色推拉工具车
      addBox(0.78, 0.04, 0.58, -2.55, 0.79, -hd + 1.38, darkSteel);
      const techUniform = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
      const skinMat = new THREE.MeshLambertMaterial({ color: 0xf1c27d });
      addBox(0.46, 0.68, 0.26, 0, 1.3, -hd + 0.82, techUniform);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), skinMat);
      head.position.set(0, 1.8, -hd + 0.82);
      g.add(head);

      // 左侧双柱液压举升机 + 黄黑安全地线 + 检修地沟格栅
      addBox(0.26, 2.75, 0.28, -hw + 0.85, 1.38, -0.55, liftRed);
      addBox(0.26, 2.75, 0.28, -hw + 0.85, 1.38, 1.55, liftRed);
      addBox(0.18, 0.14, 2.35, -hw + 0.85, 2.72, 0.5, darkSteel);
      addBox(0.95, 0.1, 0.14, -hw + 1.35, 0.75, -0.45, steelMat);
      addBox(0.95, 0.1, 0.14, -hw + 1.35, 0.75, 1.45, steelMat);
      addBox(1.85, 0.02, 2.65, -hw + 1.65, 0.015, 0.5, darkSteel);
      addBox(1.98, 0.025, 0.08, -hw + 1.65, 0.018, -0.86, safetyYellow);
      addBox(1.98, 0.025, 0.08, -hw + 1.65, 0.018, 1.86, safetyYellow);

      // 左侧备用轮胎堆叠架（橡胶轮胎环）
      const tireGeo = new THREE.TorusGeometry(0.32, 0.11, 8, 16);
      for (let t = 0; t < 3; t++) {
        const tire = new THREE.Mesh(tireGeo, rubberMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(-hw + 0.72, 0.14 + t * 0.22, -2.05);
        g.add(tire);
      }

      // 右侧客户候修沙发 + 茶几
      addBox(0.92, 0.46, 2.25, hw - 0.78, 0.23, 0.45, sofaMat);
      addBox(0.24, 0.9, 2.25, hw - 0.35, 0.56, 0.45, sofaMat);
      addBox(0.68, 0.42, 1.15, hw - 1.75, 0.21, 0.45, darkSteel);
      addBox(0.64, 0.03, 1.1, hw - 1.75, 0.44, 0.45, safetyYellow);

      // 顶部工业冷白龙门吊灯 + 暖白补光
      const indLightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      addBox(4.6, 0.06, 0.2, 0, H - 0.05, -0.6, indLightMat);
      addBox(4.6, 0.06, 0.2, 0, H - 0.05, 1.1, indLightMat);
      const pt = new THREE.PointLight(0xf1f5f9, 3.2, 18, 1.0);
      pt.position.set(0, H - 0.45, 0.1);
      const warmFill = new THREE.PointLight(0xfde68a, 1.1, 10, 1.2);
      warmFill.position.set(hw - 1.2, 2.2, 0.45);
      g.add(pt, warmFill);

      this.homeInteractables = [
        { id: 'shop_order', x: cx, z: cz - hd + 2.35, radius: 2.35, label: `汽修工位 · ${shop.actionLabel}（${costStr}）[F]` },
        { id: 'shop_seat', x: cx + hw - 1.5, z: cz + 0.45, radius: 2.2, label: '在候修沙发小憩片刻 · 免费恢复精力与健康 [F]' },
        { id: 'door', x: cx, z: cz + hd - 0.75, radius: 2.0, label: '推门离店 · 返回街头继续跑单 [F]' },
      ];
    }

    g.visible = true;
    this.homeBounds = {
      minX: cx - hw + 0.65,
      maxX: cx + hw - 0.65,
      minZ: cz - hd + 0.65,
      maxZ: cz + hd - 0.65,
    };
  }

  // 5. 270° 云端天际江景大平层（17.6m × 16.0m × 4.8m 暗黑轻奢都会风：黑曜石金纹大理石 + 深烟熏胡桃木格栅 + 焦糖真皮沙发 + 琥珀背光威士忌酒廊）
  _buildLiveRiverPenthouse(isNight = false) {
    const g = this.homeGroup;
    const cx = 344;
    const cy = 41.0;
    const cz = -30;
    g.position.set(cx, cy, cz);

    const W = 17.6; // 东西向进深（X）
    const D = 16.0; // 南北向面宽（Z）
    const H = 4.8;
    const hw = W * 0.5;
    const hd = D * 0.5;

    this.homeHasLiveOutside = true;
    this.homeFloorY = cy;
    this.homeSpawn = { x: cx - 5.6, y: cy + 1.68, z: cz, yaw: -Math.PI / 2, pitch: -0.04 };

    const itex = this._getInteriorTextures();
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: itex.darkMarbleFloor, roughness: 0.3, metalness: 0.12 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, map: itex.wallPlaster, roughness: 0.78 });
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0x171c26, roughness: 0.76 });
    const smokedWalnutMat = new THREE.MeshStandardMaterial({ color: 0x4e3524, map: itex.furnitureWood, roughness: 0.48 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.25 });
    const bronzeMullionMat = new THREE.MeshStandardMaterial({ color: 0x3b2f28, metalness: 0.62, roughness: 0.34 });
    const blackStoneMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.32, metalness: 0.18 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xd6d3d1,
      transparent: true,
      opacity: 0.14,
      roughness: 0.06,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const railGlassMat = new THREE.MeshStandardMaterial({
      color: 0xd6d3d1,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 1. 黑曜石金纹大理石主地面 + 深灰藻井吊顶 + 香槟琥珀金 LED 灯槽
    addBox(W, 0.24, D, 0, -0.12, 0, floorMat);
    addBox(W, 0.22, D, 0, H + 0.11, 0, ceilMat);

    const coveMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.25 : 0.78,
      roughness: 0.3,
    });
    addBox(W - 1.2, 0.05, 0.12, 0, H - 0.03, -hd + 0.55, coveMat);
    addBox(W - 1.2, 0.05, 0.12, 0, H - 0.03, hd - 0.55, coveMat);
    addBox(0.12, 0.05, D - 1.2, hw - 0.55, H - 0.03, 0, coveMat);
    addBox(0.12, 0.05, D - 1.2, -hw + 0.55, H - 0.03, 0, coveMat);

    // 2. 西侧主背景墙 & 卧室南侧实体墙（暗黑炭灰配烟熏胡桃木装饰线）
    addBox(0.26, H, D, -hw, H * 0.5, 0, wallMat);
    addBox(5.9, H, 0.26, -hw + 2.95, H * 0.5, hd, wallMat);
    addBox(2.2, H, 0.24, -hw + 1.1, H * 0.5, -hd, wallMat);

    // 3. 270° 香槟古铜框全景玻璃幕墙（东面全跨 + 北面主跨 + 南面东段）
    this._addHomeGlassWallX(g, hw, -hd, hd, H, blackStoneMat, bronzeMullionMat, glassMat);
    this._addHomeGlassWallZ(g, -hd, -hw + 2.2, hw, H, blackStoneMat, bronzeMullionMat, glassMat);
    this._addHomeGlassWallZ(g, hd, -hw + 5.9, hw, H, blackStoneMat, bronzeMullionMat, glassMat);

    // 4. 东/北侧悬挑深色炭木云端露台 + 景观浅水倒影池 + 炭黑躺椅
    const deckMat = this.texLib?.sets?.laminate_floor?.diff
      ? this.texLib.createPBRMaterial('laminate_floor', 4.0, 2.0, { color: 0x6b5344, roughness: 0.68 })
      : smokedWalnutMat;
    addBox(3.0, 0.2, D + 2.2, hw + 1.5, -0.14, -1.1, deckMat);
    addBox(hw + 1.5, 0.2, 2.2, (hw - 1.5) * 0.5, -0.14, -hd - 1.1, deckMat);

    const railH = 1.15;
    const eastRail = new THREE.Mesh(new THREE.PlaneGeometry(D + 2.2, railH), railGlassMat);
    eastRail.rotation.y = Math.PI / 2;
    eastRail.position.set(hw + 2.95, railH * 0.5 - 0.04, -1.1);
    g.add(eastRail);
    addBox(0.06, 0.05, D + 2.24, hw + 2.95, railH - 0.04, -1.1, brassMat);

    const northRail = new THREE.Mesh(new THREE.PlaneGeometry(hw + 4.5, railH), railGlassMat);
    northRail.position.set((hw + 3.0 - 1.5) * 0.5, railH * 0.5 - 0.04, -hd - 2.15);
    g.add(northRail);
    addBox(hw + 4.54, 0.05, 0.06, (hw + 3.0 - 1.5) * 0.5, railH - 0.04, -hd - 2.15, brassMat);

    const southTerRail = new THREE.Mesh(new THREE.PlaneGeometry(3.0, railH), railGlassMat);
    southTerRail.position.set(hw + 1.5, railH * 0.5 - 0.04, hd - 0.05);
    g.add(southTerRail);
    addBox(3.04, 0.05, 0.06, hw + 1.5, railH - 0.04, hd - 0.05, brassMat);

    const westTerRail = new THREE.Mesh(new THREE.PlaneGeometry(2.2, railH), railGlassMat);
    westTerRail.rotation.y = Math.PI / 2;
    westTerRail.position.set(-1.5, railH * 0.5 - 0.04, -hd - 1.1);
    g.add(westTerRail);
    addBox(0.06, 0.05, 2.24, -1.5, railH - 0.04, -hd - 1.1, brassMat);

    this.homePoolMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.42,
      roughness: 0.12,
      metalness: 0.2,
    });
    const terraceWater = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 7.6), this.homePoolMat);
    terraceWater.rotation.x = -Math.PI / 2;
    terraceWater.position.set(hw + 2.35, -0.025, 1.2);
    g.add(terraceWater);

    const loungerMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.68 });
    [-4.8, -2.6].forEach((lz) => {
      addBox(1.85, 0.24, 0.72, hw + 1.35, 0.12, lz, smokedWalnutMat);
      addBox(1.8, 0.12, 0.68, hw + 1.35, 0.3, lz, loungerMat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.68), loungerMat);
      back.position.set(hw + 0.68, 0.48, lz);
      back.rotation.z = -0.52;
      g.add(back);
    });
    addBox(0.45, 0.38, 0.45, hw + 1.35, 0.15, -3.7, brassMat);

    // 5A. 中庭暗黑轻奢会客厅（意大利干邑棕真皮 U 型沙发 + 深炭金边地毯 + 线性金色悬浮吊灯）
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0xa16236, map: itex.sofaFabric, roughness: 0.52 });
    const accentCushionMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, map: itex.pillowLinen, roughness: 0.72 });
    const charcoalChairMat = new THREE.MeshStandardMaterial({ color: 0x2c3340, map: itex.sofaFabric, roughness: 0.78 });

    const livingRug = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 5.8),
      new THREE.MeshStandardMaterial({ map: itex.darkLuxRug, roughness: 0.9 })
    );
    livingRug.rotation.x = -Math.PI / 2;
    livingRug.position.set(3.2, 0.014, 0.8);
    g.add(livingRug);

    addBox(1.15, 0.4, 3.8, 4.95, 0.22, 0.8, sofaMat);
    addBox(0.28, 0.82, 3.8, 5.38, 0.56, 0.8, sofaMat);
    addBox(1.9, 0.4, 1.15, 4.58, 0.22, 2.45, sofaMat);
    addBox(1.9, 0.4, 1.15, 4.58, 0.22, -0.85, sofaMat);
    [-0.1, 0.8, 1.7].forEach((pz, idx) => {
      addBox(0.18, 0.38, 0.44, 5.14, 0.58, pz, idx === 1 ? accentCushionMat : charcoalChairMat);
    });

    addBox(1.35, 0.24, 2.35, 2.85, 0.12, 0.85, blackStoneMat);
    addBox(1.42, 0.06, 2.42, 2.85, 0.27, 0.85, brassMat);
    [-0.35, 2.05].forEach((czPos) => {
      addBox(0.86, 0.38, 0.86, 7.1, 0.2, czPos, charcoalChairMat);
      addBox(0.22, 0.74, 0.86, 6.78, 0.48, czPos, charcoalChairMat);
    });

    // 悬吊线性香槟金条灯
    addBox(0.1, 0.08, 2.8, 3.2, H - 0.88, 0.85, brassMat);
    addBox(0.06, 0.04, 2.7, 3.2, H - 0.93, 0.85, coveMat);
    addBox(0.03, 0.88, 0.03, 3.2, H - 0.44, -0.35, brassMat);
    addBox(0.03, 0.88, 0.03, 3.2, H - 0.44, 2.05, brassMat);

    // 客厅西侧黑曜石壁炉 + 98 寸悬浮巨幕 [tv] + Hi-Fi 音响 [music]
    addBox(0.58, 0.65, 3.4, -0.58, 0.32, 0.8, blackStoneMat);
    this._buildFireplace(g, -0.52, 0.0, 0.8, 2.2, Math.PI / 2, blackStoneMat);
    this._createHomeScreenMesh(g, 2.5, 1.38, -0.52, 1.9, 0.8, Math.PI / 2, '270° 黑曜轻奢云端大平层');
    this._createHomeMusicRig(g, 5.4, 0.0, 3.1, 'hifi', smokedWalnutMat, bronzeMullionMat, brassMat);

    // 5B. 西北侧黑曜石瀑布咖啡中岛 [coffee]
    addBox(0.75, 2.5, 4.4, -hw + 0.5, 1.25, -4.5, smokedWalnutMat);
    addBox(0.1, 2.0, 3.4, -hw + 0.88, 1.35, -4.5, coveMat);
    addBox(1.12, 0.94, 3.6, -4.4, 0.47, -4.5, blackStoneMat);
    addBox(1.14, 0.04, 3.64, -4.4, 0.95, -4.5, brassMat);
    this._createHomeCoffeeRig(g, -4.4, 0.97, -4.5, 'espresso', bronzeMullionMat, brassMat);
    [-5.5, -4.5, -3.5].forEach((sz) => {
      addBox(0.42, 0.62, 0.42, -3.35, 0.31, sz, smokedWalnutMat);
      addBox(0.46, 0.08, 0.46, -3.35, 0.65, sz, brassMat);
    });

    // 5C. 东北侧摩天轮景观威士忌酒廊与发光酒柜墙 [terrace]（取代普通圆餐桌）
    addBox(2.8, 0.98, 0.82, 4.6, 0.49, -5.2, blackStoneMat);
    addBox(2.86, 0.06, 0.88, 4.6, 1.0, -5.2, brassMat);
    // 半透明琥珀金背光酒瓶陈列柱
    addBox(0.55, 2.8, 2.4, 7.6, 1.4, -5.2, smokedWalnutMat);
    addBox(0.08, 2.2, 1.8, 7.28, 1.45, -5.2, coveMat);
    for (let b = 0; b < 5; b++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.28, 8),
        new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? 0xd97706 : 0x15803d, roughness: 0.2 })
      );
      bottle.position.set(7.2, 1.55, -5.9 + b * 0.35);
      g.add(bottle);
    }
    // 3 张吧台皮质高脚椅
    [3.7, 4.6, 5.5].forEach((bx) => {
      addBox(0.06, 0.68, 0.06, bx, 0.34, -4.45, brassMat);
      addBox(0.36, 0.08, 0.36, bx, 0.7, -4.45, sofaMat);
    });

    this._buildHomePlant(g, hw - 0.85, -hd + 0.85, blackStoneMat, 1.0);
    this._buildHomePlant(g, hw - 0.85, hd - 0.85, blackStoneMat, 1.0);

    // 5D. 西南侧烟熏格栅主卧套房（午夜蓝金丝绒床品 + 床头垂直暖金灯带）
    for (let i = 0; i < 6; i++) {
      addBox(0.08, H - 0.4, 0.14, -1.65, H * 0.5, 2.3 + i * 0.38, smokedWalnutMat);
    }
    const bedX = -4.5;
    const bedZ = 4.65;
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, map: itex.quiltFabric, roughness: 0.8 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, map: itex.pillowLinen, roughness: 0.85 });
    const throwMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, map: itex.sofaFabric, roughness: 0.72 });

    addBox(2.45, 0.32, 2.35, bedX, 0.18, bedZ, blackStoneMat);
    addBox(2.65, 1.18, 0.16, bedX, 0.62, bedZ + 1.18, smokedWalnutMat);
    addBox(0.06, 1.1, 0.06, bedX - 1.25, 0.62, bedZ + 1.08, coveMat);
    addBox(0.06, 1.1, 0.06, bedX + 1.25, 0.62, bedZ + 1.08, coveMat);
    addBox(2.28, 0.24, 2.15, bedX, 0.44, bedZ - 0.04, bedMat);
    addBox(2.3, 0.04, 0.55, bedX, 0.58, bedZ - 0.72, throwMat);
    [-0.55, 0.55].forEach((ox) => {
      addBox(0.82, 0.16, 0.46, bedX + ox, 0.62, bedZ + 0.78, pillowMat);
    });
    addBox(1.85, 0.42, 0.46, bedX, 0.21, bedZ - 1.55, charcoalChairMat);

    const lampX = bedX + 1.56;
    const lampZ = bedZ + 0.85;
    addBox(0.56, 0.52, 0.48, bedX - 1.56, 0.26, lampZ, blackStoneMat);
    addBox(0.56, 0.52, 0.48, lampX, 0.26, lampZ, blackStoneMat);
    addBox(0.06, 0.28, 0.06, lampX, 0.66, lampZ, brassMat);
    this._homeWarmShadeMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: isNight ? 1.15 : 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.25, 14), this._homeWarmShadeMat);
    shade.position.set(lampX, 0.9, lampZ);
    g.add(shade);

    // 5E. 西侧玄关入户双开门 + 挂画
    addBox(0.14, 2.55, 1.85, -hw + 0.15, 1.28, 0, smokedWalnutMat);
    addBox(0.08, 0.75, 0.05, -hw + 0.22, 1.18, -0.14, brassMat);
    addBox(0.08, 0.75, 0.05, -hw + 0.22, 1.18, 0.14, brassMat);
    addBox(0.45, 0.82, 1.4, -hw + 0.36, 0.41, 1.85, blackStoneMat);
    addBox(0.06, 1.15, 1.6, -hw + 0.16, 1.82, 1.85, brassMat);
    const entryArt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.03),
      new THREE.MeshBasicMaterial({ map: itex.wallArt })
    );
    entryArt.rotation.y = Math.PI / 2;
    entryArt.position.set(-hw + 0.2, 1.82, 1.85);
    g.add(entryArt);

    // 6. 暗黑轻奢暖金主照明（保持充足亮度辨识度，同时保留高对比度都会氛围）
    this._homeMainLampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    this._homeMainLight = new THREE.PointLight(0xffe8c2, isNight ? 2.85 : 3.5, 36, 0.95);
    this._homeMainLight.position.set(1.0, H - 0.7, 0.2);
    g.add(this._homeMainLight);
    this._homeFillLights = [];

    this._homeWarmLight = new THREE.PointLight(0xffb85c, isNight ? 2.5 : 1.15, 12.5, 1.25);
    this._homeWarmLight.position.set(lampX, 1.05, lampZ);
    g.add(this._homeWarmLight);
    this._homeCozyMode = Boolean(isNight);

    this._addHomeInteractMarker(g, -4.4, -3.2, 0xf59e0b);
    this._addHomeInteractMarker(g, 0.35, 0.8, 0x38bdf8);
    this._addHomeInteractMarker(g, 5.2, 2.2, 0x34d399);
    this._addHomeInteractMarker(g, 4.6, -4.5, 0xf59e0b);
    this._addHomeInteractMarker(g, hw - 1.3, 0, 0xfbbf24);

    g.visible = true;
    this.homeBounds = {
      minX: cx - hw + 0.85,
      maxX: cx + hw - 0.85,
      minZ: cz - hd + 0.85,
      maxZ: cz + hd - 0.85,
    };
    this.homeInteractables = [
      { id: 'bed', x: cx + bedX + 0.4, z: cz + bedZ - 0.6, radius: 2.5, label: '在烟熏胡桃木主卧安睡 · 收车结算进入明天 [F]' },
      { id: 'lamp', x: cx + lampX, z: cz + lampZ, radius: 2.1, label: '切换床头暖光 / 轻奢琥珀顶灯 [F]' },
      { id: 'coffee', x: cx - 4.4, z: cz - 3.2, radius: 2.2, label: '在黑曜石中岛吧台自制意式浓缩提神 [F]' },
      { id: 'tv', x: cx + 0.35, z: cz + 0.8, radius: 2.3, label: '切换 98 寸全景智能影院大屏 [F]' },
      { id: 'music', x: cx + 5.2, z: cz + 2.2, radius: 2.1, label: '切换客厅 Hi-Fi 黑胶音响 [F]' },
      { id: 'terrace', x: cx + 4.6, z: cz - 4.5, radius: 2.4, label: '在云端威士忌酒廊小酌俯瞰摩天轮 · 恢复精力与健康 [F]' },
      { id: 'window', x: cx + hw - 1.3, z: cz, radius: 3.2, label: '在 270° 落地窗前俯瞰晴空湾实景 · 恢复精力与健康 [F]' },
      { id: 'door', x: cx - hw + 1.0, z: cz, radius: 2.3, label: '推门出门 · 返回驾驶座继续跑单 [F]' },
    ];
  }

  setHomeVisible(visible) {
    const show = Boolean(visible);
    if (this.homeGroup) {
      this.homeGroup.visible = show;
    }
    this.markShadowDirty();
    if (!this.scene) return;

    const restoreHiddenOutdoor = () => {
      if (this._hiddenForInterior && this._hiddenForInterior.length > 0) {
        for (const child of this._hiddenForInterior) {
          child.visible = true;
        }
        this._hiddenForInterior = [];
      }
    };

    if (show) {
      if (this.homeHasLiveOutside) {
        // 270° 高空实景大平层保留室外真实城市、海湾、摩天轮与跨海大桥，仅放大裁剪视野并隐藏归家光柱
        restoreHiddenOutdoor();
        if (this.activeHomeGroup) this.activeHomeGroup.visible = false;
        if (this._savedChunkCullDist == null) {
          this._savedChunkCullDist = this.chunkCullDist;
        }
        this.chunkCullDist = Math.max(this.chunkCullDist, this.isMobile ? 320 : 440);
        this._updateChunkVisibility(this.homeSpawn || { x: 344, z: -30 }, true);
      } else if (!this._hiddenForInterior || this._hiddenForInterior.length === 0) {
        // 其他室内隐藏室外顶层场景节点，减少低端机 CPU 遍历与发热
        this._hiddenForInterior = [];
        for (const child of this.scene.children) {
          if (
            child !== this.homeGroup &&
            !child.isLight &&
            !child.isCamera &&
            child !== this.sunLight?.target &&
            child.visible
          ) {
            child.visible = false;
            this._hiddenForInterior.push(child);
          }
        }
      }
    } else {
      restoreHiddenOutdoor();
      if (this._savedChunkCullDist != null) {
        this.chunkCullDist = this._savedChunkCullDist;
        this._savedChunkCullDist = null;
        this._lastChunkX = Infinity;
      }
    }
  }

  toggleHomeWarmLight() {
    if (!this._homeMainLight || !this._homeWarmLight) return false;
    this._homeCozyMode = !this._homeCozyMode;
    const fillIntensity = this._homeCozyMode ? 0.35 : 2.05;
    if (Array.isArray(this._homeFillLights)) {
      this._homeFillLights.forEach((fl) => {
        if (fl) fl.intensity = fillIntensity;
      });
    }
    if (this._homeCozyMode) {
      this._homeMainLight.intensity = 0.55;
      this._homeWarmLight.intensity = 2.85;
      if (this._homeWarmShadeMat) this._homeWarmShadeMat.emissiveIntensity = 1.45;
      if (this._homeMainLampMat) this._homeMainLampMat.color.setHex(0x64748b);
    } else {
      this._homeMainLight.intensity = this.homeHasLiveOutside ? 3.2 : 2.9;
      this._homeWarmLight.intensity = 1.05;
      if (this._homeWarmShadeMat) this._homeWarmShadeMat.emissiveIntensity = 0.45;
      if (this._homeMainLampMat) this._homeMainLampMat.color.setHex(0xfffbeb);
    }
    return this._homeCozyMode;
  }

  updateHome(dt) {
    if (!this.homeGroup || !this.homeGroup.visible) return;
    this._homeClock += dt;
    if (this._homePoolBoost > 0) this._homePoolBoost = Math.max(0, this._homePoolBoost - dt);
    if (this.homePoolMat) {
      const boostAmp = this._homePoolBoost > 0 ? 0.35 : 0;
      const spd = this._homePoolBoost > 0 ? 5.8 : 2.2;
      this.homePoolMat.emissiveIntensity = 0.38 + boostAmp + Math.sin(this._homeClock * spd) * 0.14;
    }
    if (this._homeVinylPlatter && this._homeMusicPlaying) {
      this._homeVinylPlatter.rotation.y += dt * 1.65;
    }
    if (this._homeCoffeeSteam) {
      if (this._homeCoffeeTimer > 0) {
        this._homeCoffeeTimer = Math.max(0, this._homeCoffeeTimer - dt);
        this._homeCoffeeSteam.visible = true;
        this._homeCoffeeSteam.children.forEach((p, idx) => {
          const cycle = ((this._homeClock * 0.85 + idx * 0.33) % 1);
          p.position.y = cycle * 0.42;
          p.position.x = Math.sin(this._homeClock * 3.0 + idx) * 0.03;
          p.scale.setScalar(0.8 + cycle * 0.7);
        });
      } else {
        this._homeCoffeeSteam.visible = false;
      }
    }
    if (Array.isArray(this._homeInteractMarkers) && this._homeInteractMarkers.length > 0) {
      const op = 0.22 + (Math.sin(this._homeClock * 3.0) * 0.5 + 0.5) * 0.2;
      for (const m of this._homeInteractMarkers) {
        if (m) m.opacity = op;
      }
    }
    if (this._homeFanBlades && this._homeFanOn) {
      this._homeFanBlades.rotation.z += dt * 11.5;
    }
    if (Array.isArray(this._homeFireplaceFlames) && this._homeFireplaceFlames.length > 0) {
      this._homeFireplaceFlames.forEach((fl, idx) => {
        const sy = 0.78 + Math.sin(this._homeClock * 8.5 + idx * 1.7) * 0.28;
        fl.scale.set(0.9 + Math.cos(this._homeClock * 6.0 + idx) * 0.14, sy, 1);
        if (fl.material) fl.material.opacity = 0.72 + Math.sin(this._homeClock * 7.2 + idx) * 0.18;
      });
    }
  }

  _computeSidewalkCurbPos(x, z) {
    if (ROAD_COORDS.includes(x)) {
      return new THREE.Vector3(x + 8.15, 0.14, z);
    }
    const offsetZ = z >= 0 ? -8.15 : 8.15;
    return new THREE.Vector3(x, 0.14, z + offsetZ);
  }

  setBeacon(visible, x = 0, z = 0, isDropoff = false, variantSeed = null) {
    this.beaconGroup.visible = visible;
    if (!visible) {
      if (this.passengerDropoffTimer <= 0) {
        this.passengerAnchor.visible = false;
      }
      return;
    }

    // 停靠光圈直接精准落在靠边停车湾（紧邻人行道候车乘客），靠边即停
    const bay = computeCurbStopPos(x, z);
    this.beaconGroup.position.set(bay.x, 0, bay.z);
    const hex = isDropoff ? 0x10b981 : 0x0ea5e9;
    this.beaconMat.color.setHex(hex);
    this.beaconRing.material.color.setHex(hex);

    if (!isDropoff) {
      this.passengerDropoffTimer = 0;
      this._selectPassengerVariant(variantSeed !== null ? variantSeed : x * 3 + z * 7);
      if (this.passengerPin) {
        this.passengerPin.material.color.setHex(0x38bdf8);
        this.passengerPin.visible = true;
      }
      const curb = this._computeSidewalkCurbPos(x, z);
      this.passengerBasePos.copy(curb);
      this.passengerAnchor.position.copy(curb);
      this.passengerAnchor.visible = true;
    } else {
      this.passengerAnchor.visible = false;
    }
  }

  triggerAlightPassenger(x, z) {
    const curb = this._computeSidewalkCurbPos(x, z);
    const bay = computeCurbStopPos(x, z);
    this.passengerBasePos.copy(curb);
    this.passengerAlightStart.set(
      bay.x + (curb.x - bay.x) * 0.35,
      0.14,
      bay.z + (curb.z - bay.z) * 0.35
    );
    this.passengerAlightEnd.copy(curb);
    this.passengerAlightElapsed = 0;
    this.passengerAnchor.position.copy(this.passengerAlightStart);
    if (this.passengerPin) {
      this.passengerPin.visible = false;
    }
    this.passengerDropoffTimer = 4.2;
    this.passengerAnchor.visible = true;
  }

  honkNear(playerPos) {
    for (const t of this.traffic) {
      if (t.mesh.position.distanceTo(playerPos) < 22) {
        t.boostTimer = 2.2;
      }
    }
  }

  yieldToSignal(playerPos) {
    for (const t of this.traffic) {
      if (t.mesh.position.distanceTo(playerPos) < 18) {
        t.yieldTimer = 1.4;
      }
    }
  }

  _applySkyAtmosphere() {
    const p = this.dayProgress || 0;
    const angle = 0.42 + p * 1.05;
    this.sunOffset.set(Math.cos(angle) * 110, Math.max(22, 115 - p * 82), 70);
    this._lastSunSnapX = Infinity;
    this.markShadowDirty();
    const lightsActive = this.shouldUseHeadlights();
    if (this.streetLampGlowGroup) {
      this.streetLampGlowGroup.visible = lightsActive;
    }
    if (this.lampHaloMat) {
      this.lampHaloMat.opacity = p > 0.78 ? 0.48 : this.isRaining ? 0.34 : 0.26;
    }
    const rainMats = this.rainRoadMats.length ? this.rainRoadMats : [this.roadMatH, this.roadMatV];
    if (this.isRaining) {
      const wetHex = p > 0.72 ? 0x8ea0b8 : 0xb2c2d4;
      const wetEnv = p > 0.72 ? 1.85 : 1.42;
      for (let i = 0; i < rainMats.length; i++) {
        const rm = rainMats[i];
        if (!rm) continue;
        rm.roughness = 0.24;
        rm.metalness = 0.12;
        rm.envMapIntensity = wetEnv;
        rm.color.setHex(wetHex);
      }
    } else {
      for (let i = 0; i < rainMats.length; i++) {
        const rm = rainMats[i];
        if (!rm) continue;
        rm.roughness = 0.88;
        rm.metalness = 0.0;
        rm.envMapIntensity = 0.65;
        rm.color.setHex(0xdbe4ee);
      }
    }
    if (this.nightSkyGroup) {
      this.nightSkyGroup.visible = p > 0.74 && !this.isRaining;
    }
    if (this.cityWindowGlowInst && this.windowGlowMat) {
      const showWindows = p > 0.56 || this.isRaining;
      this.cityWindowGlowInst.visible = showWindows;
      if (showWindows) {
        this.windowGlowMat.opacity = p > 0.8 ? 0.96 : p > 0.64 ? 0.74 : 0.44;
      }
    }
    if (this.shopSignMats && this.shopSignMats.length > 0) {
      const signGlow = p > 0.8 ? 1.05 : (p > 0.62 || this.isRaining ? 0.62 : 0.16);
      for (const sm of this.shopSignMats) {
        sm.emissiveIntensity = signGlow;
      }
    }

    if (this.isRaining) {
      const duskDim = p > 0.72 ? 0.65 : 1.0;
      this.scene.backgroundIntensity = 0.56 * duskDim;
      this.scene.environmentIntensity = 0.78 * duskDim;
      this.scene.fog.color.setHex(p > 0.78 ? 0x2a384e : 0xb8c7d9);
      this.sunLight.color.setHex(0xe2e8f0);
      this.sunLight.intensity = 0.82 * duskDim;
      return;
    }

    if (p > 0.8) {
      this.scene.backgroundIntensity = 0.22;
      this.scene.environmentIntensity = 0.50;
      this.scene.fog.color.setHex(0x162235);
      this.sunLight.color.setHex(0x93c5fd);
      this.sunLight.intensity = 0.48;
      if (this.hemiLight) this.hemiLight.intensity = 0.44;
    } else if (p > 0.62) {
      this.scene.backgroundIntensity = 0.74;
      this.scene.environmentIntensity = 0.92;
      this.scene.fog.color.setHex(0xfed7aa);
      this.sunLight.color.setHex(0xfb923c);
      this.sunLight.intensity = 1.32;
      if (this.hemiLight) this.hemiLight.intensity = 0.55;
    } else {
      this.scene.backgroundIntensity = 1.06;
      this.scene.environmentIntensity = 1.15;
      this.scene.fog.color.setHex(0xd8eefb);
      this.sunLight.color.setHex(0xfffbeb);
      this.sunLight.intensity = 1.65;
      if (this.hemiLight) this.hemiLight.intensity = 0.62;
    }
  }

  setDayProgress(progress01) {
    this.dayProgress = THREE.MathUtils.clamp(progress01, 0, 1);
    this._applySkyAtmosphere();
  }

  shouldUseHeadlights() {
    return (this.dayProgress || 0) > 0.64 || this.isRaining;
  }

  markShadowDirty() {
    this._shadowDirty = true;
  }

  consumeShadowDirty() {
    const dirty = Boolean(this._shadowDirty);
    this._shadowDirty = false;
    return dirty;
  }

  update(dt, playerPos, isCharging = false, camFwd = null) {
    this.lightTimer += dt;
    const nowSec = performance.now() * 0.001;
    const indoorLive = Boolean(this.homeGroup?.visible && this.homeHasLiveOutside);

    // 空间分块动态裁剪（玩家每移动 >12m 触发一次，零每帧分配，确保大地图移动端满帧）
    this._updateChunkVisibility(playerPos);

    if (this.activeHomeGroup) {
      const showHomePin = !this.homeGroup?.visible && !this.jailGroup?.visible;
      this.activeHomeGroup.visible = showHomePin;
      if (showHomePin) {
        if (this._activeHomeSprite) {
          this._activeHomeSprite.position.y = this._activeHomeBaseY + Math.sin(nowSec * 2.2) * 0.85;
        }
        if (this._activeHomeRing) {
          const rs = 1.0 + Math.sin(nowSec * 3.0) * 0.1;
          this._activeHomeRing.scale.set(rs, rs, 1);
          this._activeHomeRing.material.opacity = 0.56 + Math.sin(nowSec * 3.0) * 0.22;
        }
      }
    }

    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation.y += dt * 0.45;
    }
    if (this.skyTowerRing) {
      this.skyTowerRing.rotation.y += dt * 0.12;
    }
    this._frameTick = (this._frameTick || 0) + 1;
    for (const hb of this.hotAirBalloons) {
      hb.group.position.y = hb.baseY + Math.sin(nowSec * 0.65 + hb.phase) * 2.8;
      hb.group.rotation.y += dt * 0.08;
    }
    if (!indoorLive) {
      for (const wm of this.windmillBlades) {
        const p1 = wm.mesh.parent;
        if (p1 && (!p1.visible || (p1.parent && !p1.parent.visible))) continue;
        wm.mesh.rotation.z -= dt * wm.speed;
      }
      for (const wf of this.waterfallRibbons) {
        const p1 = wf.mainFall.parent;
        if (p1 && (!p1.visible || (p1.parent && !p1.parent.visible))) continue;
        const pulse = Math.sin(nowSec * 6.5 + wf.phase);
        wf.mainFallMat.opacity = 0.72 + pulse * 0.08;
        const s = 0.94 + Math.sin(nowSec * 4.2 + wf.phase) * 0.12;
        wf.mistRing.scale.set(s, s, 1);
        wf.mistRingMat.opacity = 0.44 + pulse * 0.12;
      }
    }
    for (const cl of this.driftingClouds) {
      cl.group.position.x += cl.speed * dt;
      if (cl.group.position.x > 760) cl.group.position.x = -520;
    }
    const gullRangeSq = this.isMobile ? 220 * 220 : 280 * 280;
    for (const gl of this.glidingSeagulls) {
      const gdx = gl.cx - playerPos.x;
      const gdz = gl.cz - playerPos.z;
      if (!indoorLive && gdx * gdx + gdz * gdz > gullRangeSq) continue;
      const ang = nowSec * gl.omega + gl.phase;
      const nx = gl.cx + Math.cos(ang) * gl.r;
      const nz = gl.cz + Math.sin(ang) * gl.r;
      gl.group.position.set(nx, gl.y + Math.sin(nowSec * 1.4 + gl.phase) * 1.3, nz);
      gl.group.rotation.y = gl.omega > 0 ? -ang : -ang + Math.PI;
      const flap = Math.sin(nowSec * 6.8 + gl.phase) * 0.42;
      gl.leftWing.rotation.z = -flap;
      gl.rightWing.rotation.z = flap;
    }

    if (this.navRouteGroup.visible && this.navRouteMat) {
      this.navRouteMat.opacity = 0.5 + Math.sin(nowSec * 4.5) * 0.14;
    }

    if (this.crosswalkPeds.length > 0) {
      const pedVisSq = (this.isMobile ? 70 : 95) ** 2;
      const pedAnimSq = (this.isMobile ? 55 : 75) ** 2;
      for (let ci = 0; ci < this.crosswalkPeds.length; ci++) {
        const cp = this.crosswalkPeds[ci];
        if (cp.yieldedCooldown > 0) cp.yieldedCooldown -= dt;
        cp.offset += cp.speed * cp.dir * dt;
        if (cp.offset > cp.span) {
          cp.offset = cp.span;
          cp.dir = -1;
        } else if (cp.offset < -cp.span) {
          cp.offset = -cp.span;
          cp.dir = 1;
        }
        const cpx = cp.axis === 'x' ? cp.cx + cp.offset : cp.cx;
        const cpz = cp.axis === 'x' ? cp.cz : cp.cz + cp.offset;
        const cdx = cpx - playerPos.x;
        const cdz = cpz - playerPos.z;
        const distSq = cdx * cdx + cdz * cdz;
        const inFront = !camFwd || distSq < 196 || cdx * camFwd.x + cdz * camFwd.z > -8;
        const isVis = !indoorLive && distSq < pedVisSq && inFront;
        cp.rig.group.visible = isVis;
        if (isVis || distSq < 256) {
          cp.rig.group.position.set(cpx, 0.08, cpz);
          cp.rig.group.rotation.y = cp.axis === 'x' ? (cp.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (cp.dir > 0 ? 0 : Math.PI);
        }
        if (this.modelLib && isVis && distSq < pedAnimSq) {
          if (distSq <= 900 || ((this._frameTick + ci) & 1) === 0) {
            this.modelLib.poseCharacter(cp.rig, 'walk', nowSec + cp.phase);
          }
        }
      }
    }

    const shadowSpan = 144;
    const shadowRes = this.isMobile ? 768 : 1024;
    const texel = Math.max(shadowSpan / shadowRes, 0.45);
    const snapX = Math.round(playerPos.x / texel) * texel;
    const snapZ = Math.round(playerPos.z / texel) * texel;
    if (snapX !== this._lastSunSnapX || snapZ !== this._lastSunSnapZ) {
      this._lastSunSnapX = snapX;
      this._lastSunSnapZ = snapZ;
      this.sunLight.position.set(snapX + this.sunOffset.x, this.sunOffset.y, snapZ + this.sunOffset.z);
      this.sunLight.target.position.set(snapX, 0, snapZ);
      this.sunLight.target.updateMatrixWorld();
      this.markShadowDirty();
    }

    const ewState = this.getAxisLight('ew');
    const nsState = this.getAxisLight('ns');
    if (this.tlEwMat && ewState !== this._lastEwLight) {
      this._lastEwLight = ewState;
      this.tlEwMat.color.setHex(this._tlColorMap[ewState]);
    }
    if (this.tlNsMat && nsState !== this._lastNsLight) {
      this._lastNsLight = nsState;
      this.tlNsMat.color.setHex(this._tlColorMap[nsState]);
    }

    if (this.ferrisWheelRing) {
      this.ferrisWheelRing.rotation.z += dt * 0.14;
    }

    if (this.waterNorTex) {
      this.waterNorTex.offset.y += dt * 0.05;
      this.waterNorTex.offset.x += dt * 0.02;
    }

    // 码头船只随波微晃 & 远海豪华邮轮巡航（远离东海岸时跳过船只微晃计算）
    if (indoorLive || playerPos.x > 160) {
      for (const b of this.bobbingBoats) {
        b.mesh.position.y = b.baseY + Math.sin(nowSec * 1.8 + b.phase) * 0.07;
        b.mesh.rotation.z = Math.sin(nowSec * 1.3 + b.phase) * 0.025;
      }
    }
    if (this.cruiseShip) {
      this.cruiseShip.position.z += dt * 2.2;
      if (this.cruiseShip.position.z > 380) this.cruiseShip.position.z = -380;
    }

    // 充电站地面呼吸光环 + 补电时的动态上升脉冲光柱
    if (!indoorLive && this.chargingStationRings.length > 0) {
      for (const st of this.chargingStationRings) {
        const dSq = (st.x - playerPos.x) * (st.x - playerPos.x) + (st.z - playerPos.z) * (st.z - playerPos.z);
        if (dSq > 8100 && !isCharging) continue;
        const activeHere = isCharging && dSq < 36;
        if (activeHere) {
          const p = 1 + Math.sin(nowSec * 7.5) * 0.14;
          st.ring.scale.set(p, p, 1);
          st.ringMat.opacity = 0.72 + Math.sin(nowSec * 7.5) * 0.2;
          st.halo.visible = true;
          st.halo.rotation.y += dt * 1.4;
          st.halo.position.y = 0.95 + ((nowSec * 0.9) % 0.7);
          st.haloMat.opacity = 0.28 * (1 - ((nowSec * 0.9) % 0.7) / 0.75);
        } else {
          const idleP = 1 + Math.sin(nowSec * 2.4) * 0.04;
          st.ring.scale.set(idleP, idleP, 1);
          st.ringMat.opacity = 0.36;
          st.halo.visible = false;
        }
      }
    }

    // 候车/下车真 3D 乘客仪式感演出：靠近时小跑迎车，下车时快步走上人行道再回头挥手
    if (this.passengerDropoffTimer > 0) {
      this.passengerDropoffTimer -= dt;
      this.passengerAlightElapsed += dt;
      if (this.passengerDropoffTimer <= 0 && !this.beaconGroup.visible) {
        this.passengerAnchor.visible = false;
      }
    }

    if (this.passengerAnchor.visible) {
      if (this.passengerPin && this.passengerPin.visible) {
        this.passengerPin.rotation.y += dt * 2.4;
        this.passengerPin.position.y = 2.15 + Math.sin(nowSec * 4.5) * 0.09;
      }
      if (this.passengerDropoffTimer > 0) {
        const walkDur = 1.15;
        if (this.passengerAlightElapsed < walkDur) {
          const t = Math.min(1, this.passengerAlightElapsed / walkDur);
          this.passengerAnchor.position.lerpVectors(this.passengerAlightStart, this.passengerAlightEnd, t);
          this.passengerAnchor.lookAt(this.passengerAlightEnd.x, this.passengerAnchor.position.y, this.passengerAlightEnd.z);
          if (this.activePassengerRig && this.modelLib) {
            this.modelLib.poseCharacter(this.activePassengerRig, 'walk', nowSec * 1.25);
          }
        } else {
          this.passengerAnchor.position.copy(this.passengerAlightEnd);
          this.passengerAnchor.lookAt(playerPos.x, this.passengerAnchor.position.y, playerPos.z);
          if (this.activePassengerRig && this.modelLib) {
            this.modelLib.poseCharacter(this.activePassengerRig, 'wave', nowSec);
          }
        }
      } else {
        const dPlayer = Math.hypot(playerPos.x - this.passengerBasePos.x, playerPos.z - this.passengerBasePos.z);
        const approach = dPlayer < 18 ? THREE.MathUtils.clamp(1 - (dPlayer - 4.2) / 13.8, 0, 1) : 0;
        const targetX = this.passengerBasePos.x + (this.beaconGroup.position.x - this.passengerBasePos.x) * 0.68 * approach;
        const targetZ = this.passengerBasePos.z + (this.beaconGroup.position.z - this.passengerBasePos.z) * 0.68 * approach;
        const prevX = this.passengerAnchor.position.x;
        const prevZ = this.passengerAnchor.position.z;
        const lerpAlpha = Math.min(1, dt * 4.8);
        this.passengerAnchor.position.x += (targetX - prevX) * lerpAlpha;
        this.passengerAnchor.position.z += (targetZ - prevZ) * lerpAlpha;
        const moved = Math.hypot(this.passengerAnchor.position.x - prevX, this.passengerAnchor.position.z - prevZ);
        this.passengerAnchor.lookAt(playerPos.x, this.passengerAnchor.position.y, playerPos.z);
        if (this.activePassengerRig && this.modelLib) {
          const isJogging = moved > 0.012 && approach > 0.05;
          this.modelLib.poseCharacter(this.activePassengerRig, isJogging ? 'walk' : 'wave', isJogging ? nowSec * 1.45 : nowSec);
        }
      }
    }

    // 街头人行道市民漫步动画（视距与相机前方裁剪，消除盲区 GPU 蒙皮渲染，中远景隔帧更新骨骼矩阵）
    const pedVisSq = (this.isMobile ? 60 : 80) ** 2;
    const pedAnimSq = (this.isMobile ? 45 : 58) ** 2;
    for (let pi = 0; pi < this.pedestrians.length; pi++) {
      const ped = this.pedestrians[pi];
      const step = ped.speed * ped.dir * dt;
      if (ped.axis === 'z') {
        ped.rig.group.position.z += step;
        if (ped.rig.group.position.z > ped.maxBound) {
          ped.dir = -1;
          ped.rig.group.rotation.y = Math.PI;
        } else if (ped.rig.group.position.z < ped.minBound) {
          ped.dir = 1;
          ped.rig.group.rotation.y = 0;
        }
      } else {
        ped.rig.group.position.x += step;
        if (ped.rig.group.position.x > ped.maxBound) {
          ped.dir = -1;
          ped.rig.group.rotation.y = -Math.PI / 2;
        } else if (ped.rig.group.position.x < ped.minBound) {
          ped.dir = 1;
          ped.rig.group.rotation.y = Math.PI / 2;
        }
      }

      const dx = ped.rig.group.position.x - playerPos.x;
      const dz = ped.rig.group.position.z - playerPos.z;
      const distSq = dx * dx + dz * dz;
      const inFront = !camFwd || distSq < 196 || dx * camFwd.x + dz * camFwd.z > -8;
      ped.rig.group.visible = !indoorLive && distSq < pedVisSq && inFront;
      if (this.modelLib && ped.rig.group.visible && distSq < pedAnimSq) {
        if (distSq <= 1225 || ((this._frameTick + pi) & 1) === 0) {
          this.modelLib.poseCharacter(ped.rig, 'walk', nowSec + ped.phaseOffset);
        }
      }
    }

    if (this.nightSkyGroup && this.nightSkyGroup.visible) {
      this.nightSkyGroup.position.set(playerPos.x, 0, playerPos.z);
      if (this.auroraTex) {
        this.auroraTex.offset.x += dt * 0.012;
      }
    }

    if (this.isRaining) {
      this.rainPoints.position.set(playerPos.x, 0, playerPos.z);
      const posAttr = this.rainPoints.geometry.getAttribute('position');
      const arr = posAttr.array;
      const dy = 24 * dt;
      for (let i = 1; i < arr.length; i += 3) {
        let y = arr[i] - dy;
        if (y < 0) y = 24;
        arr[i] = y;
      }
      posAttr.needsUpdate = true;
    }

    if (this.isSnowing && this.snowPoints) {
      this.snowPoints.position.set(playerPos.x, 0, playerPos.z);
      const posAttr = this.snowPoints.geometry.getAttribute('position');
      const arr = posAttr.array;
      const dy = 3.6 * dt;
      const drift = Math.sin(nowSec * 0.8) * 1.4 * dt;
      for (let i = 0; i < arr.length; i += 3) {
        let x = arr[i] + drift;
        let y = arr[i + 1] - dy;
        if (y < 0) y = 26;
        if (x > 34) x = -34;
        else if (x < -34) x = 34;
        arr[i] = x;
        arr[i + 1] = y;
      }
      posAttr.needsUpdate = true;
    }

    const trafficVisDist = indoorLive ? 280 : (this.isMobile ? 140 : 175);
    const trafficVisSq = trafficVisDist * trafficVisDist;
    const wheelRange = this.isMobile ? 55 : 85;
    const wheelRangeSq = wheelRange * wheelRange;

    for (let idx = 0; idx < this.traffic.length; idx++) {
      const t = this.traffic[idx];
      if (t.boostTimer > 0) t.boostTimer -= dt;
      if (t.yieldTimer > 0) t.yieldTimer -= dt;
      const dxp = t.mesh.position.x - playerPos.x;
      const dzp = t.mesh.position.z - playerPos.z;
      const distSq = dxp * dxp + dzp * dzp;
      const inFront = indoorLive || !camFwd || distSq < 400 || dxp * camFwd.x + dzp * camFwd.z > -18;
      t.mesh.visible = distSq < trafficVisSq && inFront;
      let factor = t.boostTimer > 0 ? 1.65 : t.yieldTimer > 0 ? 0.48 : 1;

      const aheadDelta =
        t.axis === 'x'
          ? (playerPos.x - t.mesh.position.x) * t.dir
          : (playerPos.z - t.mesh.position.z) * t.dir;
      const lateralDelta =
        t.axis === 'x'
          ? Math.abs(playerPos.z - t.mesh.position.z)
          : Math.abs(playerPos.x - t.mesh.position.x);

      // 1. 礼让正前方同车道玩家
      if (distSq < 110.25 && aheadDelta > 1.2 && lateralDelta < 3.6 && t.boostTimer <= 0) {
        factor = 0.04;
      }

      // 2. 检测同道路同方向前方的其他 AI 车（按车道索引桶 O(1) 查找，消除每帧 O(N²) 全量扫描）
      if (factor > 0.05) {
        const myCoord = t.axis === 'x' ? t.mesh.position.x : t.mesh.position.z;
        const laneList = this._trafficByLane?.get(t.laneKey) || this.traffic;
        for (let j = 0; j < laneList.length; j++) {
          const other = laneList[j];
          if (other === t) continue;
          const otherCoord = other.axis === 'x' ? other.mesh.position.x : other.mesh.position.z;
          const gap = (otherCoord - myCoord) * t.dir;
          if (gap > 0 && gap < 9.2) {
            factor = gap < 6.4 ? 0 : 0.25;
            break;
          }
        }
      }

      // 3. 路口红黄灯停车线等待
      if (factor > 0) {
        const lightState = t.axis === 'x' ? ewState : nsState;
        if (lightState !== 'green') {
          const coord = t.axis === 'x' ? t.mesh.position.x : t.mesh.position.z;
          for (const ic of INTERSECTION_COORDS) {
            const distToStop = (ic - t.dir * 10.5 - coord) * t.dir;
            if (distToStop > 0 && distToStop < 7.2) {
              factor = 0;
              break;
            }
          }
        }
      }

      const actualSpeed = t.speed * factor;
      const move = actualSpeed * t.dir * dt;
      if (t.axis === 'x') {
        t.mesh.position.x += move;
        if (t.isBridgeShuttle) {
          if (t.mesh.position.x > 656) t.mesh.position.x = 340;
          if (t.mesh.position.x < 340) t.mesh.position.x = 656;
        } else {
          if (t.mesh.position.x > 370) t.mesh.position.x = -370;
          if (t.mesh.position.x < -370) t.mesh.position.x = 370;
        }
      } else {
        t.mesh.position.z += move;
        if (t.mesh.position.z > 370) t.mesh.position.z = -370;
        if (t.mesh.position.z < -370) t.mesh.position.z = 370;
      }

      // 仅对近景可见车辆更新四轮滚动，降低移动端每帧矩阵开销
      if (t.mesh.visible && actualSpeed > 0.05 && distSq < wheelRangeSq && t.wheelRollers.length > 0) {
        for (const w of t.wheelRollers) {
          w.mesh.rotation.x += (actualSpeed * dt) / w.radius;
        }
      }
    }

    if (this.beaconGroup.visible) {
      const pulse = 1 + Math.sin(nowSec * 5.0) * 0.12;
      this.beaconRing.scale.set(pulse, pulse, 1);
    }
  }
}
