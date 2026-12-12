import * as THREE from 'three';
import { getActiveModelLibrary } from './models.js?v=20261212r22';

// 11 款主角座驾定制 PBR 雕塑参数（含剪刀门/鸥翼门/蝴蝶门超跑与实时改色，单车约 4.5k~6.5k 面、全机型流畅）
const HERO_CAR_SPECS = {
  ev_compact: {
    arch: 'hatch',
    length: 3.68,
    width: 1.72,
    bodyHeight: 1.48,
    wheelRadius: 0.31,
    wheelWidth: 0.21,
    wheelbase: 2.34,
    paintHex: 0xf8fafc,
    twoToneHex: 0x0f172a,
    metalness: 0.34,
    roughness: 0.16,
    clearcoat: 0.92,
    rimStyle: 'aero',
    rimHex: 0xdbeafe,
    caliperHex: 0x0ea5e9,
    drlHex: 0xfef9c3,
    exhaustCount: 0,
    hatchSpoiler: true,
  },
  suv_urban: {
    arch: 'suv',
    length: 4.38,
    width: 1.9,
    bodyHeight: 1.66,
    wheelRadius: 0.37,
    wheelWidth: 0.25,
    wheelbase: 2.74,
    paintHex: 0x0ea5e9,
    twoToneHex: 0x0f172a,
    metalness: 0.62,
    roughness: 0.14,
    clearcoat: 0.94,
    rimStyle: 'turbine',
    rimHex: 0xe2e8f0,
    caliperHex: 0x06b6d4,
    drlHex: 0xe0f2fe,
    exhaustCount: 0,
    roofRails: true,
    darkCladding: true,
  },
  coupe_cyan: {
    arch: 'coupe',
    length: 4.46,
    width: 1.9,
    bodyHeight: 1.32,
    wheelRadius: 0.34,
    wheelWidth: 0.25,
    wheelbase: 2.72,
    paintHex: 0x06b6d4,
    twoToneHex: 0x0f172a,
    metalness: 0.74,
    roughness: 0.1,
    clearcoat: 0.98,
    rimStyle: 'double5',
    rimHex: 0x334155,
    caliperHex: 0xfacc15,
    drlHex: 0x67e8f9,
    exhaustCount: 2,
    carbonAero: true,
    ducktailSpoiler: true,
    doorStyle: 'butterfly',
  },
  maybach_gold: {
    arch: 'maybach',
    length: 4.86,
    width: 1.94,
    bodyHeight: 1.46,
    wheelRadius: 0.36,
    wheelWidth: 0.24,
    wheelbase: 3.08,
    paintHex: 0x18181b,
    twoToneHex: 0xdcb474,
    metalness: 0.82,
    roughness: 0.09,
    clearcoat: 0.98,
    rimStyle: 'monoblock',
    rimHex: 0xf8fafc,
    caliperHex: 0xd97706,
    drlHex: 0xfef3c7,
    exhaustCount: 2,
    waterfallGrille: true,
    hoodEmblem: 'star',
    chromeTrimHex: 0xeab676,
  },
  cyber_armor: {
    arch: 'cyber',
    length: 4.78,
    width: 2.02,
    bodyHeight: 1.68,
    wheelRadius: 0.41,
    wheelWidth: 0.28,
    wheelbase: 3.04,
    paintHex: 0xb8c4d0,
    twoToneHex: 0x1e293b,
    metalness: 0.92,
    roughness: 0.2,
    clearcoat: 0.22,
    rimStyle: 'cyberhex',
    rimHex: 0x1e293b,
    caliperHex: 0x22d3ee,
    drlHex: 0x22d3ee,
    exhaustCount: 0,
    cyberLed: true,
  },
  supercar_red: {
    arch: 'supercar',
    length: 4.52,
    width: 1.98,
    bodyHeight: 1.18,
    wheelRadius: 0.34,
    wheelWidth: 0.28,
    wheelbase: 2.68,
    paintHex: 0xdc2626,
    twoToneHex: 0x111827,
    metalness: 0.78,
    roughness: 0.08,
    clearcoat: 1.0,
    rimStyle: 'yspoke',
    rimHex: 0x27272a,
    caliperHex: 0xef4444,
    drlHex: 0xfef08a,
    exhaustCount: 4,
    carbonAero: true,
    swanWing: true,
    engineLouvers: true,
    hasScissorDoors: true,
    doorStyle: 'scissor',
  },
  gullwing_silver: {
    arch: 'supercar',
    length: 4.56,
    width: 1.96,
    bodyHeight: 1.22,
    wheelRadius: 0.34,
    wheelWidth: 0.27,
    wheelbase: 2.7,
    paintHex: 0xe2e8f0,
    twoToneHex: 0x0f172a,
    metalness: 0.88,
    roughness: 0.08,
    clearcoat: 1.0,
    rimStyle: 'yspoke',
    rimHex: 0x334155,
    caliperHex: 0x38bdf8,
    drlHex: 0x7dd3fc,
    exhaustCount: 4,
    carbonAero: true,
    ducktailSpoiler: true,
    doorStyle: 'gullwing',
  },
  butterfly_lime: {
    arch: 'supercar',
    length: 4.58,
    width: 2.02,
    bodyHeight: 1.15,
    wheelRadius: 0.34,
    wheelWidth: 0.29,
    wheelbase: 2.68,
    paintHex: 0x84cc16,
    twoToneHex: 0x09090b,
    metalness: 0.76,
    roughness: 0.08,
    clearcoat: 1.0,
    rimStyle: 'double5',
    rimHex: 0x18181b,
    caliperHex: 0xa3e635,
    drlHex: 0xd9f99d,
    exhaustCount: 4,
    carbonAero: true,
    swanWing: true,
    engineLouvers: true,
    doorStyle: 'butterfly',
  },
  hyper_obsidian: {
    arch: 'supercar',
    length: 4.66,
    width: 2.06,
    bodyHeight: 1.13,
    wheelRadius: 0.35,
    wheelWidth: 0.3,
    wheelbase: 2.74,
    paintHex: 0x111827,
    twoToneHex: 0xf97316,
    metalness: 0.84,
    roughness: 0.12,
    clearcoat: 0.96,
    rimStyle: 'yspoke',
    rimHex: 0x0f172a,
    caliperHex: 0xf97316,
    drlHex: 0xfb923c,
    exhaustCount: 4,
    carbonAero: true,
    swanWing: true,
    engineLouvers: true,
    doorStyle: 'scissor',
  },
  cyber_valkyrie: {
    arch: 'supercar',
    length: 4.68,
    width: 2.04,
    bodyHeight: 1.14,
    wheelRadius: 0.35,
    wheelWidth: 0.29,
    wheelbase: 2.74,
    paintHex: 0xf8fafc,
    twoToneHex: 0x0f172a,
    metalness: 0.82,
    roughness: 0.07,
    clearcoat: 1.0,
    rimStyle: 'cyberhex',
    rimHex: 0x0f172a,
    caliperHex: 0x22d3ee,
    drlHex: 0x22d3ee,
    exhaustCount: 0,
    cyberLed: true,
    carbonAero: true,
    swanWing: true,
    doorStyle: 'gullwing',
  },
  phantom_purple: {
    arch: 'phantom',
    length: 5.04,
    width: 1.98,
    bodyHeight: 1.54,
    wheelRadius: 0.37,
    wheelWidth: 0.25,
    wheelbase: 3.24,
    paintHex: 0x3b0764,
    twoToneHex: 0xf3d89b,
    metalness: 0.85,
    roughness: 0.08,
    clearcoat: 1.0,
    rimStyle: 'monoblock',
    rimHex: 0xfef3c7,
    caliperHex: 0xf59e0b,
    drlHex: 0xfef9c3,
    exhaustCount: 2,
    pantheonGrille: true,
    hoodEmblem: 'spirit',
    coachlineHex: 0xfde68a,
    chromeTrimHex: 0xfde68a,
  },
};

// 安全释放动态创建的非共享网格资源（跳过 sharedTemplate，避免破坏共享纹理/模型缓存）
export function disposeOwnedSubtree(root) {
  if (!root) return;
  const walk = (node) => {
    if (!node || node.userData?.sharedTemplate) return;
    if (node.isMesh) {
      if (node.geometry) node.geometry.dispose();
      if (Array.isArray(node.material)) {
        node.material.forEach((m) => m && m.dispose && m.dispose());
      } else if (node.material && node.material.dispose) {
        node.material.dispose();
      }
    }
    if (node.children) {
      for (const ch of node.children) walk(ch);
    }
  };
  walk(root);
}

// 2D 侧视轮廓（x: -L/2 车尾 -> +L/2 车头，y: 离地高度）沿 X 轴挤出并带圆角倒角
function createSculptedProfileGeo(points, width, bevelSize = 0.08, bevelThickness = 0.08, bevelSegments = 3) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const innerDepth = Math.max(0.12, width - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelSize,
    bevelThickness,
    bevelSegments,
    curveSegments: 8,
  });
  geo.translate(0, 0, -innerDepth / 2);
  // 绕 Y 轴旋 -90°：shape.x -> +Z（车头朝向），挤出深度 -> X（车宽）
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// 按车型建筑语言生成下车身、座舱玻璃与双拼上盖的精确侧视轮廓
function getCarProfileShapes(spec) {
  const L = spec.length;
  const H = spec.bodyHeight;
  const hL = L * 0.5;
  const gY = spec.arch === 'supercar' ? 0.16 : spec.arch === 'coupe' ? 0.2 : spec.arch === 'cyber' ? 0.34 : 0.24;

  if (spec.arch === 'hatch') {
    const body = [
      [-hL + 0.06, gY + 0.06],
      [-hL, gY + 0.26],
      [-hL + 0.06, H * 0.62],
      [-hL * 0.58, H * 0.64],
      [hL * 0.34, H * 0.61],
      [hL * 0.88, H * 0.5],
      [hL, gY + 0.26],
      [hL - 0.07, gY],
      [-hL + 0.12, gY],
    ];
    const cabin = [
      [-hL * 0.84, H * 0.59],
      [-hL * 0.64, H * 0.98],
      [hL * 0.16, H * 0.99],
      [hL * 0.56, H * 0.58],
    ];
    const roof = [
      [-hL * 0.66, H * 0.94],
      [-hL * 0.58, H * 1.01],
      [hL * 0.14, H * 1.02],
      [hL * 0.24, H * 0.94],
    ];
    return { body, cabin, roof, hoodY: H * 0.57, lampY: H * 0.45, tailY: H * 0.53 };
  }

  if (spec.arch === 'suv') {
    const body = [
      [-hL + 0.08, gY + 0.04],
      [-hL, gY + 0.3],
      [-hL + 0.05, H * 0.6],
      [hL * 0.44, H * 0.6],
      [hL * 0.92, H * 0.54],
      [hL, gY + 0.32],
      [hL - 0.08, gY],
      [-hL + 0.12, gY],
    ];
    const cabin = [
      [-hL * 0.86, H * 0.58],
      [-hL * 0.68, H * 0.98],
      [hL * 0.2, H * 0.99],
      [hL * 0.52, H * 0.58],
    ];
    const roof = [
      [-hL * 0.7, H * 0.94],
      [-hL * 0.62, H * 1.01],
      [hL * 0.18, H * 1.01],
      [hL * 0.26, H * 0.94],
    ];
    return { body, cabin, roof, hoodY: H * 0.57, lampY: H * 0.47, tailY: H * 0.54 };
  }

  if (spec.arch === 'coupe') {
    const body = [
      [-hL + 0.08, gY + 0.04],
      [-hL, gY + 0.28],
      [-hL + 0.06, H * 0.66],
      [-hL * 0.55, H * 0.66],
      [hL * 0.46, H * 0.6],
      [hL * 0.94, H * 0.46],
      [hL, gY + 0.2],
      [hL - 0.08, gY],
      [-hL + 0.12, gY],
    ];
    const cabin = [
      [-hL * 0.74, H * 0.62],
      [-hL * 0.3, H * 0.99],
      [hL * 0.12, H * 0.98],
      [hL * 0.48, H * 0.58],
    ];
    const roof = [
      [-hL * 0.42, H * 0.92],
      [-hL * 0.24, H * 1.01],
      [hL * 0.1, H * 1.0],
      [hL * 0.22, H * 0.91],
    ];
    return { body, cabin, roof, hoodY: H * 0.56, lampY: H * 0.43, tailY: H * 0.56 };
  }

  if (spec.arch === 'cyber') {
    // 经典不锈钢楔形折线车身（零圆角、尖峰车顶）
    const body = [
      [-hL + 0.05, gY + 0.06],
      [-hL, H * 0.67],
      [hL * 0.06, H * 1.0],
      [hL * 0.96, H * 0.56],
      [hL, gY + 0.2],
      [hL - 0.12, gY],
      [-hL + 0.14, gY],
    ];
    const cabin = [
      [-hL * 0.36, H * 0.64],
      [hL * 0.06, H * 0.98],
      [hL * 0.56, H * 0.66],
    ];
    return { body, cabin, roof: null, hoodY: H * 0.61, lampY: H * 0.55, tailY: H * 0.64, isSharp: true };
  }

  if (spec.arch === 'supercar') {
    const body = [
      [-hL + 0.06, gY + 0.03],
      [-hL, gY + 0.32],
      [-hL + 0.08, H * 0.7],
      [-hL * 0.34, H * 0.7],
      [hL * 0.45, H * 0.58],
      [hL * 0.95, H * 0.4],
      [hL, gY + 0.16],
      [hL - 0.1, gY],
      [-hL + 0.1, gY],
    ];
    const cabin = [
      [-hL * 0.48, H * 0.64],
      [-hL * 0.14, H * 1.0],
      [hL * 0.18, H * 0.98],
      [hL * 0.52, H * 0.54],
    ];
    const roof = [
      [-hL * 0.26, H * 0.93],
      [-hL * 0.12, H * 1.02],
      [hL * 0.14, H * 1.0],
      [hL * 0.24, H * 0.91],
    ];
    return { body, cabin, roof, hoodY: H * 0.51, lampY: H * 0.41, tailY: H * 0.58 };
  }

  // maybach / phantom 行政加长三厢旗舰
  const isPhantom = spec.arch === 'phantom';
  const body = [
    [-hL + 0.07, gY + 0.04],
    [-hL, gY + 0.3],
    [-hL + 0.05, H * 0.63],
    [-hL * 0.62, H * 0.65],
    [hL * 0.44, H * 0.64],
    [hL * 0.96, H * (isPhantom ? 0.62 : 0.56)],
    [hL, gY + 0.26],
    [hL - 0.06, gY],
    [-hL + 0.1, gY],
  ];
  const cabin = [
    [-hL * 0.66, H * 0.62],
    [-hL * 0.42, H * 0.99],
    [hL * 0.14, H * 0.99],
    [hL * 0.42, H * 0.62],
  ];
  const roof = [
    [-hL * 0.46, H * 0.94],
    [-hL * 0.38, H * 1.01],
    [hL * 0.12, H * 1.01],
    [hL * 0.2, H * 0.94],
  ];
  return {
    body,
    cabin,
    roof,
    hoodY: H * (isPhantom ? 0.63 : 0.6),
    lampY: H * (isPhantom ? 0.51 : 0.47),
    tailY: H * 0.55,
  };
}

// 3D 多幅合金轮毂 + 通风刹车盘 + 彩色性能卡钳
function buildAlloyWheel(spec, sideSign, sharedMats) {
  const r = spec.wheelRadius;
  const w = spec.wheelWidth;
  const wheelRoot = new THREE.Group();
  const roller = new THREE.Group();
  wheelRoot.add(roller);

  // 橡胶胎面（赛博皮卡采用硬核多边形越野胎）
  const segs = spec.rimStyle === 'cyberhex' ? 12 : 24;
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, w, segs),
    sharedMats.tire
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  roller.add(tire);

  // 轮毂内桶 + 外唇亮边
  const rimR = r * 0.69;
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR, rimR, w * 0.88, 18),
    sharedMats.darkMetal
  );
  barrel.rotation.z = Math.PI / 2;
  roller.add(barrel);

  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(rimR * 0.96, 0.018, 8, 24),
    sharedMats.rim
  );
  lip.rotation.y = Math.PI / 2;
  lip.position.x = sideSign * (w * 0.45);
  roller.add(lip);

  // 中心盖
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR * 0.24, rimR * 0.26, w * 0.94, 12),
    sharedMats.rim
  );
  hub.rotation.z = Math.PI / 2;
  roller.add(hub);

  const outerX = sideSign * (w * 0.36);

  if (spec.rimStyle === 'monoblock') {
    // 行政礼宾 / 奢华旗舰大饼锻造镜面轮毂
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(rimR * 0.92, rimR * 0.92, 0.03, 20),
      sharedMats.rim
    );
    dish.rotation.z = Math.PI / 2;
    dish.position.x = outerX;
    roller.add(dish);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.028, 0.048),
        sharedMats.darkMetal
      );
      slot.position.set(outerX + sideSign * 0.008, Math.sin(ang) * rimR * 0.72, Math.cos(ang) * rimR * 0.72);
      slot.rotation.x = -ang;
      roller.add(slot);
    }
  } else if (spec.rimStyle === 'cyberhex') {
    // 赛博六边形装甲气动轮盖
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(rimR * 0.9, rimR * 0.95, 0.05, 6),
      sharedMats.rim
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = outerX;
    roller.add(cap);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, rimR * 0.84, 0.038),
        sharedMats.steelAccent
      );
      fin.position.set(outerX + sideSign * 0.015, Math.sin(ang) * rimR * 0.44, Math.cos(ang) * rimR * 0.44);
      fin.rotation.x = Math.PI / 2 - ang;
      roller.add(fin);
    }
  } else if (spec.rimStyle === 'yspoke' || spec.rimStyle === 'double5') {
    // 超跑 Y 型 / 轿跑双五幅运动轮毂
    const count = 5;
    for (let i = 0; i < count; i++) {
      const baseAng = (i / count) * Math.PI * 2;
      [-0.14, 0.14].forEach((offset) => {
        const ang = baseAng + offset;
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.026, rimR * 0.88, 0.024),
          sharedMats.rim
        );
        spoke.position.set(outerX, Math.sin(ang) * rimR * 0.46, Math.cos(ang) * rimR * 0.46);
        spoke.rotation.x = Math.PI / 2 - ang;
        roller.add(spoke);
      });
    }
  } else {
    // 海鸥 4 幅气动 / SUV 5 幅涡轮轮毂
    const count = spec.rimStyle === 'aero' ? 4 : 5;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.028, rimR * 0.88, spec.rimStyle === 'aero' ? 0.055 : 0.042),
        sharedMats.rim
      );
      spoke.position.set(outerX, Math.sin(ang) * rimR * 0.45, Math.cos(ang) * rimR * 0.45);
      spoke.rotation.x = Math.PI / 2 - ang;
      roller.add(spoke);
    }
  }

  // 内部通风刹车盘 + 固定彩色卡钳（卡钳挂在 wheelRoot 上，车轮转动时卡钳保持静止）
  const rotor = new THREE.Mesh(
    new THREE.CylinderGeometry(rimR * 0.68, rimR * 0.68, 0.024, 16),
    sharedMats.rotor
  );
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = sideSign * (w * 0.14);
  roller.add(rotor);

  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, rimR * 0.46, rimR * 0.28),
    sharedMats.caliper
  );
  caliper.position.set(sideSign * (w * 0.18), rimR * 0.18, -rimR * 0.36);
  wheelRoot.add(caliper);

  return { wheelRoot, roller, radius: r };
}

// 构建 11 款定制 PBR 雕塑主角车（车头朝向 +Z，支持实时改色与剪刀门/鸥翼门/蝴蝶门）
function buildSculptedHeroCar(id, spec, { drivingMode = false, modelLib = null, customColorHex = null, doorsOpen = !drivingMode } = {}) {
  const g = new THREE.Group();
  const L = spec.length;
  const W = spec.width;
  const H = spec.bodyHeight;
  const hL = L * 0.5;
  const hW = W * 0.5;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: typeof customColorHex === 'number' ? customColorHex : spec.paintHex,
    metalness: spec.metalness,
    roughness: spec.roughness,
    clearcoat: spec.clearcoat,
    clearcoatRoughness: spec.arch === 'cyber' ? 0.25 : 0.07,
    envMapIntensity: spec.arch === 'cyber' ? 1.55 : 1.45,
  });

  const twoToneMat = new THREE.MeshPhysicalMaterial({
    color: spec.twoToneHex,
    metalness: spec.twoToneHex === 0x0f172a ? 0.45 : 0.82,
    roughness: spec.twoToneHex === 0x0f172a ? 0.14 : 0.12,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.5,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.18,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: drivingMode ? 0.62 : 0.86,
    envMapIntensity: 1.85,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.32,
    roughness: 0.48,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.52,
    roughness: 0.28,
    envMapIntensity: 1.15,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: spec.chromeTrimHex || 0xf1f5f9,
    metalness: 0.95,
    roughness: 0.1,
    envMapIntensity: 1.9,
  });

  const drlMat = new THREE.MeshBasicMaterial({ color: spec.drlHex });
  const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

  const wheelSharedMats = {
    tire: new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.86, metalness: 0.05 }),
    darkMetal: darkTrimMat,
    rim: new THREE.MeshStandardMaterial({
      color: spec.rimHex,
      metalness: 0.85,
      roughness: 0.18,
      envMapIntensity: 1.55,
    }),
    steelAccent: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.22,
    }),
    rotor: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.34 }),
    caliper: new THREE.MeshStandardMaterial({
      color: spec.caliperHex,
      metalness: 0.45,
      roughness: 0.28,
    }),
  };

  const profiles = getCarProfileShapes(spec);
  const bevel = profiles.isSharp ? 0.012 : 0.075;
  const bevelSegs = profiles.isSharp ? 1 : 3;

  // 1. 主雕塑车身
  const bodyMesh = new THREE.Mesh(
    createSculptedProfileGeo(profiles.body, W * 0.96, bevel, bevel, bevelSegs),
    paintMat
  );
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  // 2. 内收流线座舱玻璃罩
  const cabinMesh = new THREE.Mesh(
    createSculptedProfileGeo(
      profiles.cabin,
      W * (spec.arch === 'cyber' ? 0.88 : 0.8),
      profiles.isSharp ? 0.01 : 0.045,
      profiles.isSharp ? 0.01 : 0.05,
      profiles.isSharp ? 1 : 2
    ),
    glassMat
  );
  cabinMesh.castShadow = true;
  g.add(cabinMesh);

  // 3. 悬浮黑顶 / 行政礼宾双拼香槟金车顶与机盖
  if (profiles.roof) {
    const roofMesh = new THREE.Mesh(
      createSculptedProfileGeo(profiles.roof, W * 0.78, 0.03, 0.04, 2),
      twoToneMat
    );
    roofMesh.castShadow = true;
    g.add(roofMesh);
  }
  if (spec.arch === 'maybach' || spec.arch === 'phantom') {
    const twoToneHood = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.76, 0.036, L * 0.31),
      twoToneMat
    );
    twoToneHood.position.set(0, profiles.hoodY + 0.025, hL * 0.56);
    g.add(twoToneHood);

    const twoToneTrunk = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.76, 0.032, L * 0.16),
      twoToneMat
    );
    twoToneTrunk.position.set(0, profiles.hoodY + 0.01, -hL * 0.78);
    g.add(twoToneTrunk);
  }

  // 4. 底盘护板与暗色轮拱凹槽
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.82, 0.12, L * 0.88),
    darkTrimMat
  );
  chassis.position.set(0, 0.22, 0);
  g.add(chassis);

  // 5. 四只 3D 多幅合金车轮 + 前轮转向枢轴 + 黑色轮眉
  const halfWB = spec.wheelbase * 0.5;
  const wheelX = hW - spec.wheelWidth * 0.42;
  const wheelRollers = [];
  const frontWheelPivots = [];
  const archR = spec.wheelRadius + 0.06;

  [
    { x: -wheelX, z: halfWB, isFront: true, side: -1 },
    { x: wheelX, z: halfWB, isFront: true, side: 1 },
    { x: -wheelX, z: -halfWB, isFront: false, side: -1 },
    { x: wheelX, z: -halfWB, isFront: false, side: 1 },
  ].forEach((pos) => {
    // 轮拱黑色内衬凹槽
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(archR, archR, spec.wheelWidth + 0.08, spec.arch === 'cyber' ? 6 : 16),
      darkTrimMat
    );
    well.rotation.z = Math.PI / 2;
    well.position.set(pos.side * (hW - spec.wheelWidth * 0.58), spec.wheelRadius + 0.02, pos.z);
    g.add(well);

    // SUV 与赛博皮卡专属越野黑色轮眉
    if (spec.darkCladding || spec.arch === 'cyber') {
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(archR + 0.015, 0.032, 6, spec.arch === 'cyber' ? 6 : 16, Math.PI),
        darkTrimMat
      );
      flare.rotation.y = Math.PI / 2;
      flare.position.set(pos.side * (hW - 0.01), spec.wheelRadius + 0.02, pos.z);
      g.add(flare);
    }

    const builtW = buildAlloyWheel(spec, pos.side, wheelSharedMats);
    if (pos.isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(pos.x, spec.wheelRadius, pos.z);
      pivot.add(builtW.wheelRoot);
      g.add(pivot);
      frontWheelPivots.push(pivot);
    } else {
      builtW.wheelRoot.position.set(pos.x, spec.wheelRadius, pos.z);
      g.add(builtW.wheelRoot);
    }
    wheelRollers.push({ mesh: builtW.roller, radius: builtW.radius });
  });

  // 6. 空气动力学后视镜 + 隐藏式门把手
  const mirrorY = profiles.hoodY + 0.14;
  const mirrorZ = hL * 0.22;
  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.05), darkTrimMat);
    stalk.position.set(side * (hW + 0.02), mirrorY, mirrorZ);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.075, 0.11),
      spec.arch === 'cyber' ? darkTrimMat : paintMat
    );
    cap.position.set(side * (hW + 0.08), mirrorY + 0.02, mirrorZ - 0.02);
    g.add(stalk, cap);

    // 隐藏式镀铬/亮黑门把手
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.024, 0.16),
      spec.chromeTrimHex ? chromeMat : darkTrimMat
    );
    handle.position.set(side * (hW - 0.004), profiles.hoodY - 0.05, 0.08);
    g.add(handle);
  });

  // 7. 前脸大灯组、日行灯、格栅与车头标徽
  const frontZ = hL + 0.008;
  const rearZ = -hL - 0.008;

  if (spec.cyberLed) {
    // 赛博皮卡贯穿式冰蓝激光前灯带
    const laserBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.052, 0.036), drlMat);
    laserBar.position.set(0, profiles.lampY, frontZ + 0.01);
    g.add(laserBar);
  } else {
    [-1, 1].forEach((side) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(W * 0.24, 0.075, 0.045), drlMat);
      hl.position.set(side * (hW * 0.64), profiles.lampY, frontZ - 0.015);
      hl.rotation.y = side * -0.18;
      g.add(hl);
    });
  }

  // 下进气格栅 / 礼宾瀑布格栅 / 旗舰直瀑格栅
  if (spec.waterfallGrille || spec.pantheonGrille) {
    const gW = spec.pantheonGrille ? W * 0.34 : W * 0.42;
    const gH = spec.pantheonGrille ? 0.42 : 0.3;
    const gY = spec.pantheonGrille ? profiles.lampY - 0.04 : profiles.lampY - 0.1;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(gW + 0.05, gH + 0.05, 0.04), chromeMat);
    frame.position.set(0, gY, frontZ - 0.005);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(gW, gH, 0.046), darkTrimMat);
    backing.position.set(0, gY, frontZ);
    g.add(frame, backing);

    const slatCount = spec.pantheonGrille ? 9 : 11;
    for (let i = 0; i < slatCount; i++) {
      const t = (i / (slatCount - 1) - 0.5) * (gW - 0.06);
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.014, gH - 0.03, 0.056), chromeMat);
      slat.position.set(t, gY, frontZ + 0.004);
      g.add(slat);
    }

    // 车头立标（礼宾星标 / 旗舰飞翼立标）
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.035, 10), chromeMat);
    basePlinth.position.set(0, profiles.hoodY + 0.048, hL - 0.14);
    g.add(basePlinth);
    if (spec.hoodEmblem === 'star') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 16), chromeMat);
      ring.position.set(0, profiles.hoodY + 0.105, hL - 0.14);
      g.add(ring);
    } else {
      const spirit = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 6), chromeMat);
      spirit.position.set(0, profiles.hoodY + 0.115, hL - 0.14);
      spirit.rotation.x = -0.32;
      g.add(spirit);
    }
  } else if (!spec.cyberLed) {
    const intake = new THREE.Mesh(
      new THREE.BoxGeometry(W * 0.56, 0.13, 0.04),
      darkTrimMat
    );
    intake.position.set(0, 0.32, frontZ - 0.01);
    g.add(intake);
  }

  // 奢华旗舰 / 行政礼宾侧身双金腰线
  if (spec.coachlineHex || spec.chromeTrimHex) {
    const trimLineMat = new THREE.MeshStandardMaterial({
      color: spec.coachlineHex || spec.chromeTrimHex,
      metalness: 0.92,
      roughness: 0.14,
    });
    [-1, 1].forEach((side) => {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, L * 0.84), trimLineMat);
      line.position.set(side * (hW - 0.005), profiles.hoodY - 0.01, 0);
      g.add(line);
    });
  }

  // 8. 车尾贯穿式 LED 尾灯 + 绿牌 + 扩散器与排气管
  const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.068, 0.036), tailLightMat);
  tailStrip.position.set(0, profiles.tailY, rearZ);
  g.add(tailStrip);

  // 前后新能源绿牌
  const plateMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.125, 0.024), plateMat);
  rearPlate.position.set(0, profiles.tailY - 0.18, rearZ - 0.006);
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.115, 0.024), plateMat);
  frontPlate.position.set(0, 0.31, frontZ + 0.012);
  g.add(rearPlate, frontPlate);

  // 车尾扩散器 + 多出尾喉
  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(W * 0.78, 0.12, 0.14),
    spec.carbonAero ? carbonMat : darkTrimMat
  );
  diffuser.position.set(0, 0.24, rearZ + 0.06);
  g.add(diffuser);

  if (spec.exhaustCount > 0) {
    const offsets =
      spec.exhaustCount === 4
        ? [-0.46, -0.34, 0.34, 0.46]
        : [-0.54, 0.54];
    offsets.forEach((ex) => {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.1, 12), chromeMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(ex, 0.24, rearZ - 0.01);
      g.add(tip);
    });
  }

  // 9. 专属空气动力套件（行李架、碳纤前铲侧裙、鸭尾、鹅颈大尾翼、引擎盖百叶窗、剪刀门）
  if (spec.roofRails) {
    [-hW * 0.62, hW * 0.62].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, L * 0.48), chromeMat);
      rail.position.set(rx, H + 0.03, -L * 0.12);
      g.add(rail);
    });
  }

  if (spec.hatchSpoiler) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.76, 0.045, 0.2), twoToneMat);
    wing.position.set(0, H * 0.99, -hL * 0.74);
    wing.rotation.x = 0.16;
    g.add(wing);
  }

  if (spec.carbonAero) {
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, 0.038, 0.26), carbonMat);
    splitter.position.set(0, 0.18, hL - 0.04);
    g.add(splitter);

    [-1, 1].forEach((side) => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, spec.wheelbase * 0.74), carbonMat);
      skirt.position.set(side * (hW - 0.01), 0.19, 0);
      g.add(skirt);
    });
  }

  if (spec.ducktailSpoiler) {
    const duck = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.06, 0.16), carbonMat);
    duck.position.set(0, profiles.tailY + 0.16, -hL + 0.12);
    duck.rotation.x = -0.35;
    g.add(duck);
  }

  if (spec.swanWing) {
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(W * 0.94, 0.038, 0.28), carbonMat);
    wingBlade.position.set(0, H * 0.94, -hL + 0.14);
    wingBlade.rotation.x = -0.1;
    g.add(wingBlade);
    [-0.44, 0.44].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.24, 0.14), carbonMat);
      pylon.position.set(px, H * 0.81, -hL + 0.2);
      g.add(pylon);
    });
    [-W * 0.47, W * 0.47].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.3), paintMat);
      endplate.position.set(ex, H * 0.93, -hL + 0.14);
      g.add(endplate);
    });
  }

  if (spec.engineLouvers) {
    for (let i = 0; i < 4; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(W * 0.46, 0.022, 0.12), carbonMat);
      louver.position.set(0, H * 0.71 - i * 0.018, -hL * 0.44 - i * 0.18);
      louver.rotation.x = 0.2;
      g.add(louver);
    }
  }

  // 超跑炫酷可动车门系统：剪刀门 (scissor) / 鸥翼门 (gullwing) / 蝴蝶门 (butterfly)
  const scissorDoors = [];
  const doorStyle = spec.doorStyle || (spec.hasScissorDoors ? 'scissor' : null);
  if (doorStyle) {
    [-1, 1].forEach((side) => {
      const doorPivot = new THREE.Group();
      let openRot = { x: -0.86, y: 0, z: -side * 0.18 };
      if (doorStyle === 'gullwing') {
        doorPivot.position.set(side * (hW * 0.36), H * 0.96, 0.02);
        openRot = { x: 0, y: 0, z: side * 1.18 };
        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, H * 0.36, L * 0.32), paintMat);
        doorPanel.position.set(side * (hW * 0.6), -H * 0.42, 0);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, H * 0.24, L * 0.26), glassMat);
        doorGlass.position.set(side * (hW * 0.44), -H * 0.16, 0);
        doorGlass.rotation.z = side * 0.56;
        const roofFlange = new THREE.Mesh(new THREE.BoxGeometry(hW * 0.42, 0.042, L * 0.28), twoToneMat);
        roofFlange.position.set(side * (hW * 0.2), -0.02, 0);
        doorPivot.add(doorPanel, doorGlass, roofFlange);
      } else if (doorStyle === 'butterfly') {
        doorPivot.position.set(side * (hW - 0.02), H * 0.56, L * 0.17);
        openRot = { x: -0.78, y: side * 0.42, z: side * 0.58 };
        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.055, H * 0.34, L * 0.3), paintMat);
        doorPanel.position.set(0, 0.03, -L * 0.14);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.035, H * 0.17, L * 0.23), glassMat);
        doorGlass.position.set(-side * 0.02, H * 0.25, -L * 0.14);
        doorGlass.rotation.z = side * 0.28;
        const aeroTrim = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.046, L * 0.22), carbonMat);
        aeroTrim.position.set(0, -0.06, -L * 0.14);
        doorPivot.add(doorPanel, doorGlass, aeroTrim);
      } else {
        doorPivot.position.set(side * (hW - 0.02), H * 0.56, L * 0.16);
        openRot = { x: -0.92, y: 0, z: -side * 0.16 };
        const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.055, H * 0.34, L * 0.28), paintMat);
        doorPanel.position.set(0, 0.04, -L * 0.13);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.035, H * 0.16, L * 0.22), glassMat);
        doorGlass.position.set(-side * 0.02, H * 0.25, -L * 0.14);
        doorGlass.rotation.z = side * 0.28;
        const intakeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.045, L * 0.2), carbonMat);
        intakeBlade.position.set(0, -0.06, -L * 0.14);
        doorPivot.add(doorPanel, doorGlass, intakeBlade);
      }
      doorPivot.rotation.set(doorsOpen ? openRot.x : 0, doorsOpen ? openRot.y : 0, doorsOpen ? openRot.z : 0);
      g.add(doorPivot);
      scissorDoors.push({ pivot: doorPivot, side: -side, style: doorStyle, openRot });
    });
  }

  // 10. 共享预烘焙车底柔和接触阴影（标记 sharedTemplate 防止释放共享纹理）
  const shadowMat = modelLib?.getContactShadowMaterial?.();
  if (shadowMat) {
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 1.24, L * 1.12),
      shadowMat
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.026;
    shadowPlane.renderOrder = 1;
    shadowPlane.userData.sharedTemplate = true;
    g.add(shadowPlane);
  }

  return {
    group: g,
    paintMat,
    doorStyle,
    wheelRollers,
    frontWheelPivots,
    tailLightMat,
    scissorDoors,
    size: new THREE.Vector3(W, H, L),
  };
}

// 通用高颜值真 3D 车辆外观构建器：同时供「360° 展厅」与「街头第三人称追尾视角」调用
export function buildExteriorCarObject(id, { drivingMode = false, modelLib = null, customColorHex = null, doorsOpen = !drivingMode } = {}) {
  const lib = modelLib || getActiveModelLibrary();
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  if (drivingMode) {
    // 玩家刚体前进方向为 -Z，模型车头朝向 +Z，旋转 180° 对齐车头与前轮转向
    bodyRig.rotation.y = Math.PI;
  }
  root.add(bodyRig);

  const g = new THREE.Group();
  bodyRig.add(g);

  const spec = HERO_CAR_SPECS[id] || HERO_CAR_SPECS.ev_compact;
  let wheelRollers = [];
  let frontWheelPivots = [];
  let tailLightMat = null;
  let scissorDoors = [];
  let paintMat = null;
  let doorStyle = spec.doorStyle || (spec.hasScissorDoors ? 'scissor' : null);
  let carW = spec.width;
  let carH = spec.bodyHeight;
  let carL = spec.length;

  // 若用户在 hero_manifest.json 配置了外部高精 GLB，优先加载外部模型；否则启用内置 11 款定制 PBR 雕塑主角车
  const extKey = `hero_${id}`;
  const externalBuilt =
    lib && lib.has(extKey)
      ? lib.instantiateVehicle(extKey, {
          targetLength: spec.length,
          paintHex: typeof customColorHex === 'number' ? customColorHex : null,
          metalness: spec.metalness,
          roughness: spec.roughness,
          castShadow: true,
          addBrakeStrip: true,
          useClearcoat: true,
          addContactShadow: true,
        })
      : null;

  if (externalBuilt) {
    externalBuilt.group.userData.sharedTemplate = true;
    g.add(externalBuilt.group);
    wheelRollers = externalBuilt.wheelRollers;
    frontWheelPivots = externalBuilt.frontWheelPivots;
    tailLightMat = externalBuilt.tailLightMat;
    carW = externalBuilt.scaledSize.x;
    carH = externalBuilt.scaledSize.y;
    carL = externalBuilt.scaledSize.z;
  } else {
    const sculpted = buildSculptedHeroCar(id, spec, { drivingMode, modelLib: lib, customColorHex, doorsOpen });
    g.add(sculpted.group);
    wheelRollers = sculpted.wheelRollers;
    frontWheelPivots = sculpted.frontWheelPivots;
    tailLightMat = sculpted.tailLightMat;
    scissorDoors = sculpted.scissorDoors;
    paintMat = sculpted.paintMat;
    doorStyle = sculpted.doorStyle;
  }

  // 街头驾驶专属：后排落座乘客剪影 + 柔和贴地前大灯光束铺路层 + 外部前后转向灯/车尾倒车灯
  let cabinPassenger = null;
  let groundBeamGroup = null;
  let leftBlinkerMat = null;
  let rightBlinkerMat = null;
  let reverseLightMat = null;

  if (drivingMode) {
    const hW = carW * 0.5;
    const hL = carL * 0.5;
    const lampY = Math.max(0.46, carH * 0.46);

    cabinPassenger = new THREE.Group();
    const seatOffsetX = -0.28;
    const seatOffsetZ = -0.24;
    const torsoMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });

    const pTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.16, 6, 10), torsoMat);
    pTorso.position.set(seatOffsetX, Math.min(0.84, carH * 0.58), seatOffsetZ);
    pTorso.scale.set(1.22, 1.0, 0.78);
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), skinMat);
    pHead.position.set(seatOffsetX, Math.min(1.06, carH * 0.75), seatOffsetZ + 0.01);
    const pHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.112, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    pHair.position.set(seatOffsetX, Math.min(1.075, carH * 0.76), seatOffsetZ - 0.005);
    cabinPassenger.add(pTorso, pHead, pHair);
    cabinPassenger.visible = false;
    g.add(cabinPassenger);

    leftBlinkerMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
    rightBlinkerMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
    reverseLightMat = new THREE.MeshBasicMaterial({ color: 0x475569 });

    const blinkerGeo = new THREE.BoxGeometry(0.16, 0.075, 0.07);
    const revGeo = new THREE.BoxGeometry(0.18, 0.068, 0.05);
    // drivingMode 下 bodyRig 已旋 180°：局部 +X 对应驾驶者左侧，-X 对应驾驶者右侧，-Z 对应车尾
    [
      [hW * 0.82, lampY, hL - 0.06, leftBlinkerMat],
      [hW * 0.82, lampY, -hL + 0.06, leftBlinkerMat],
      [-hW * 0.82, lampY, hL - 0.06, rightBlinkerMat],
      [-hW * 0.82, lampY, -hL + 0.06, rightBlinkerMat],
    ].forEach(([lx, ly, lz, mat]) => {
      const lamp = new THREE.Mesh(blinkerGeo, mat);
      lamp.position.set(lx, ly, lz);
      g.add(lamp);
    });
    // 修复：倒车灯正确安装于车尾 (-Z) 两侧
    [-hW * 0.46, hW * 0.46].forEach((rx) => {
      const revLamp = new THREE.Mesh(revGeo, reverseLightMat);
      revLamp.position.set(rx, lampY - 0.06, -hL - 0.018);
      g.add(revLamp);
    });

    groundBeamGroup = new THREE.Group();
    const beamShape = new THREE.Shape();
    beamShape.moveTo(-0.55, 0);
    beamShape.lineTo(0.55, 0);
    beamShape.lineTo(3.4, 15.5);
    beamShape.lineTo(-3.4, 15.5);
    beamShape.closePath();
    const beamGeo = new THREE.ShapeGeometry(beamShape);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 0.165, -(hL + 0.1));
    groundBeamGroup.add(beamMesh);
    groundBeamGroup.visible = false;
    root.add(groundBeamGroup);
  }

  return {
    root,
    bodyMeshGroup: bodyRig,
    paintMat,
    doorStyle,
    wheelRollers,
    frontWheelPivots,
    tailLightMat,
    leftBlinkerMat,
    rightBlinkerMat,
    reverseLightMat,
    scissorDoors,
    cabinPassenger,
    groundBeamGroup,
  };
}

// 3D 旋转展厅渲染器：三点汽车棚拍光影 + 尊享转盘，展示 7 款高精主角座驾与 6 套梦想房产
export class ShowroomPreview {
  constructor(canvas, envMap = null, modelLib = null, sharedRenderer = null) {
    this.canvas = canvas;
    this.modelLib = modelLib || getActiveModelLibrary();
    this.isMobile = window.matchMedia?.('(pointer: coarse)')?.matches || window.innerWidth <= 920;
    this.sharedRenderer = sharedRenderer || null;
    this._qualityHigh = !this.isMobile;
    this.scene = new THREE.Scene();

    if (this.sharedRenderer) {
      this.renderer = null;
      this.ctx2d = canvas.getContext('2d');
      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = 256;
      bgCanvas.height = 128;
      const bctx = bgCanvas.getContext('2d');
      const grad = bctx.createRadialGradient(128, 45, 0, 128, 45, 160);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.58, '#bae6fd');
      grad.addColorStop(1, '#93c5fd');
      bctx.fillStyle = grad;
      bctx.fillRect(0, 0, 256, 128);
      const bgTex = new THREE.CanvasTexture(bgCanvas);
      bgTex.colorSpace = THREE.SRGBColorSpace;
      this.scene.background = bgTex;
    } else {
      this.ctx2d = null;
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.isMobile, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
    }

    if (envMap) {
      this.scene.environment = envMap;
    }

    this.camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.1, 50);
    this.camera.position.set(4.3, 2.15, 5.0);
    this.camera.lookAt(0, 0.55, 0);

    // 汽车摄影棚三点布光：暖白主光 + 冰蓝天光辅光 + 香槟金轮廓逆光
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.45);
    keyLight.position.set(5.2, 8.5, 6.2);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 1.15);
    fillLight.position.set(-6.5, 4.2, -3.8);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 1.35);
    rimLight.position.set(-2.5, 5.2, -6.5);
    this.scene.add(rimLight);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0xfef3c7, 0.82);
    this.scene.add(hemi);

    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    // 双层微光泽展车转盘 + 拉丝香槟金包边
    const podiumGeo = new THREE.CylinderGeometry(2.85, 3.02, 0.16, 56);
    const podiumMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.22,
      metalness: 0.18,
    });
    const podium = new THREE.Mesh(podiumGeo, podiumMat);
    podium.position.y = -0.08;
    this.stageGroup.add(podium);

    const innerDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(2.42, 2.42, 0.014, 48),
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.16,
        metalness: 0.26,
      })
    );
    innerDisk.position.y = 0.007;
    this.stageGroup.add(innerDisk);

    const ringGeo = new THREE.TorusGeometry(2.86, 0.028, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.18,
      metalness: 0.9,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.0;
    this.stageGroup.add(ring);

    this.modelGroup = new THREE.Group();
    this.stageGroup.add(this.modelGroup);

    this.autoRotate = true;
    this.isDragging = false;
    this.prevX = 0;
    this._bindDrag();
  }

  _bindDrag() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.prevX = e.clientX;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {}
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.prevX;
      this.prevX = e.clientX;
      this.stageGroup.rotation.y += dx * 0.012;
    });
    const end = () => {
      this.isDragging = false;
      this.autoRotate = true;
    };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  setQuality(high) {
    this._qualityHigh = Boolean(high);
    if (this.renderer) {
      const cap = this.isMobile ? (this._qualityHigh ? 1.5 : 1.0) : (this._qualityHigh ? 2 : 1.15);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    }
    this.resize();
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (!rect || rect.width < 10 || rect.height < 10) return;
    if (this.sharedRenderer) {
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        this.isMobile ? (this._qualityHigh ? 1.5 : 1.0) : (this._qualityHigh ? 2 : 1.15)
      );
      this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
      this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    } else if (this.renderer) {
      this.renderer.setSize(rect.width, rect.height, false);
    }
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
  }

  _clearModel() {
    while (this.modelGroup.children.length > 0) {
      const ch = this.modelGroup.children[this.modelGroup.children.length - 1];
      this.modelGroup.remove(ch);
      disposeOwnedSubtree(ch);
    }
  }

  showItem(kind, id, { customColorHex = null, doorsOpen = true } = {}) {
    this._clearModel();
    this.currentCarObj = null;
    this.doorsOpen = doorsOpen;
    this.stageGroup.rotation.y = 0.58;
    if (kind === 'car') {
      this.camera.position.set(4.15, 1.88, 4.75);
      this.camera.lookAt(0, 0.56, 0);
      const carObj = buildExteriorCarObject(id, {
        drivingMode: false,
        modelLib: this.modelLib,
        customColorHex,
        doorsOpen,
      });
      this.currentCarObj = carObj;
      this.modelGroup.add(carObj.root);
    } else {
      this.camera.position.set(4.6, 2.85, 5.1);
      this.camera.lookAt(0, 0.85, 0);
      this._buildHouseModel(id);
    }
    this.resize();
  }

  setPaintColor(hex) {
    if (this.currentCarObj?.paintMat && typeof hex === 'number') {
      this.currentCarObj.paintMat.color.setHex(hex);
    }
  }

  setDoorsOpen(open) {
    this.doorsOpen = Boolean(open);
  }

  _buildHouseModel(id) {
    const g = this.modelGroup;
    const lib = this.modelLib || getActiveModelLibrary();

    const grassMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.82 });
    const plot = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.35, 0.1, 40), grassMat);
    plot.position.y = 0.05;
    g.add(plot);

    if (!lib) return;

    const addShared = (obj, x, y, z) => {
      if (!obj) return;
      obj.userData.sharedTemplate = true;
      obj.position.set(x, y, z);
      g.add(obj);
    };

    if (id === 'shared_room') {
      addShared(lib.instantiateStatic('apt_6story', { targetHeight: 2.35 }), 0, 0.1, 0);
    } else if (id === 'cozy_studio') {
      addShared(lib.instantiateStatic('shop_balcony', { targetHeight: 1.95 }), -0.15, 0.1, 0);
      addShared(lib.instantiateStatic('bush_1', { targetHeight: 0.55 }), 1.15, 0.1, 0.75);
    } else if (id === 'metro_apt') {
      addShared(lib.instantiateStatic('apt_4story', { targetWidth: 2.75 }), 0, 0.1, -0.1);
      addShared(lib.instantiateStatic('tree_2', { targetHeight: 1.45 }), 1.45, 0.1, 0.9);
    } else if (id === 'garden_villa') {
      addShared(lib.instantiateStatic('villa_d', { targetWidth: 2.6 }), -0.15, 0.1, -0.1);
      addShared(lib.instantiateStatic('palm_2', { targetHeight: 1.85 }), 1.35, 0.1, 0.65);
      addShared(lib.instantiateStatic('flowers', { targetHeight: 0.45 }), -1.15, 0.1, 0.95);
    } else if (id === 'river_penthouse') {
      addShared(lib.instantiateStatic('sky_d', { targetHeight: 2.75 }), 0, 0.1, 0);
      [-1.25, 1.25].forEach((tx) => {
        addShared(lib.instantiateStatic('tree_1', { targetHeight: 1.05 }), tx, 0.1, 0.95);
      });
    } else if (id === 'cliff_mansion') {
      const rock = new THREE.Mesh(
        new THREE.CylinderGeometry(1.95, 2.2, 0.36, 12),
        new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 })
      );
      rock.position.y = 0.22;
      g.add(rock);

      addShared(lib.instantiateStatic('villa_a', { targetWidth: 2.35 }), -0.15, 0.4, -0.38);
      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.12, 0.92),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.06, metalness: 0.35 })
      );
      pool.position.set(0.05, 0.42, 0.82);
      g.add(pool);

      addShared(lib.instantiateStatic('palm_1', { targetHeight: 1.9 }), 1.32, 0.38, -0.15);
    }
  }

  update(dt) {
    if (this.autoRotate) {
      this.stageGroup.rotation.y += dt * 0.62;
    }
    if (this.currentCarObj?.scissorDoors?.length) {
      const speed = Math.min(1, dt * 7);
      this.currentCarObj.scissorDoors.forEach((d) => {
        const t = this.doorsOpen ? d.openRot : { x: 0, y: 0, z: 0 };
        d.pivot.rotation.x += (t.x - d.pivot.rotation.x) * speed;
        d.pivot.rotation.y += (t.y - d.pivot.rotation.y) * speed;
        d.pivot.rotation.z += (t.z - d.pivot.rotation.z) * speed;
      });
    }
    if (this.sharedRenderer && this.ctx2d) {
      const r = this.sharedRenderer;
      const mainCanvas = r.domElement;
      const pr = r.getPixelRatio();
      const mainCssW = mainCanvas.width / pr;
      const mainCssH = mainCanvas.height / pr;
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      if (!rect || rect.width < 10 || rect.height < 10 || mainCssW < 10 || mainCssH < 10) return;
      if (Math.abs(this.camera.aspect - rect.width / rect.height) > 0.005 || this.canvas.width < 10) {
        this.resize();
      }
      const scale = Math.min(1, mainCssW / rect.width, mainCssH / rect.height);
      const vpW = Math.max(1, Math.floor(rect.width * scale));
      const vpH = Math.max(1, Math.floor(rect.height * scale));
      const vx = Math.max(0, Math.min(Math.floor(mainCssW - vpW), Math.floor(rect.left)));
      const vy = Math.max(0, Math.min(Math.floor(mainCssH - vpH), Math.floor(mainCssH - rect.bottom)));

      const prevShadow = r.shadowMap.enabled;
      const prevExposure = r.toneMappingExposure;
      const prevAutoClear = r.autoClear;
      r.shadowMap.enabled = false;
      r.toneMappingExposure = 1.15;
      r.autoClear = true;
      r.setViewport(vx, vy, vpW, vpH);
      r.setScissor(vx, vy, vpW, vpH);
      r.setScissorTest(true);
      r.render(this.scene, this.camera);

      const srcX = Math.max(0, Math.round(vx * pr));
      const srcW = Math.min(mainCanvas.width - srcX, Math.max(1, Math.round(vpW * pr)));
      const srcH = Math.min(mainCanvas.height, Math.max(1, Math.round(vpH * pr)));
      const srcY = Math.max(0, mainCanvas.height - Math.round(vy * pr) - srcH);
      this.ctx2d.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx2d.drawImage(mainCanvas, srcX, srcY, srcW, srcH, 0, 0, this.canvas.width, this.canvas.height);

      r.setScissorTest(false);
      r.setViewport(0, 0, mainCssW, mainCssH);
      r.setScissor(0, 0, mainCssW, mainCssH);
      r.shadowMap.enabled = prevShadow;
      r.toneMappingExposure = prevExposure;
      r.autoClear = prevAutoClear;
    } else if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
