import * as THREE from 'three';

// 11 款车型四大独立 3D 座舱架构（modern_ev / luxury_salon / supercar_track / cyber_bridge）+ 专属材质与配色
const ARCH_DEFAULTS = {
  modern_ev: {
    arch: 'modern_ev',
    osTitle: '晴空 OS · 智能座舱',
    dashColor: 0x3b4859,
    lowerDashColor: 0x1e293b,
    trimColor: 0xe7e5e4,
    inlayMode: 'walnut_pbr',
    inlayColor: 0xf2dfc8,
    metalColor: 0xe2e8f0,
    metalRoughness: 0.16,
    metalness: 0.88,
    wheelColor: 0x334155,
    alcantara: false,
    stripeColor: null,
    ledColor: 0x38bdf8,
    cabinLightColor: 0xe0f2fe,
    uiAccent: '#38bdf8',
    uiBg0: '#07111f',
    uiBg1: '#102138',
    stitchColor: 0x94a3b8,
    charm: 'leaf',
  },
  luxury_salon: {
    arch: 'luxury_salon',
    osTitle: 'ROYAL LOUNGE · 头等礼宾',
    dashColor: 0x1b1715,
    lowerDashColor: 0x2a201b,
    trimColor: 0xfef3c7,
    inlayMode: 'rosewood_pbr',
    inlayColor: 0xffffff,
    metalColor: 0xfde68a,
    metalRoughness: 0.11,
    metalness: 0.96,
    wheelColor: 0x3f2312,
    alcantara: false,
    stripeColor: null,
    ledColor: 0xfbbf24,
    cabinLightColor: 0xfef3c7,
    uiAccent: '#fbbf24',
    uiBg0: '#140d07',
    uiBg1: '#26180c',
    stitchColor: 0xfde68a,
    charm: 'crystal',
  },
  supercar_track: {
    arch: 'supercar_track',
    osTitle: 'TRACK TELEMETRY · 赛道模式',
    dashColor: 0x1a1518,
    lowerDashColor: 0x121216,
    trimColor: 0x20181d,
    inlayMode: 'carbon',
    inlayColor: 0xffffff,
    metalColor: 0xd4d4d8,
    metalRoughness: 0.18,
    metalness: 0.9,
    wheelColor: 0x7f1d1d,
    alcantara: true,
    stripeColor: 0xef4444,
    ledColor: 0xf43f5e,
    cabinLightColor: 0xfecdd3,
    uiAccent: '#fb7185',
    uiBg0: '#12070a',
    uiBg1: '#240d14',
    stitchColor: 0xef4444,
    charm: 'sportTag',
  },
  cyber_bridge: {
    arch: 'cyber_bridge',
    osTitle: 'TITANIUM OS · 极简概念舱',
    badgeText: 'CONCEPT',
    dashColor: 0x22262e,
    lowerDashColor: 0x14171d,
    trimColor: 0x2c323d,
    inlayMode: 'brushed',
    inlayColor: 0xcbd5e1,
    metalColor: 0xdbe2ea,
    metalRoughness: 0.16,
    metalness: 0.94,
    wheelColor: 0x181c22,
    alcantara: false,
    stripeColor: null,
    ledColor: 0xe2e8f0,
    cabinLightColor: 0xf1f5f9,
    uiAccent: '#e2e8f0',
    uiBg0: '#06080b',
    uiBg1: '#10141b',
    stitchColor: 0x94a3b8,
    charm: 'cyber',
  },
};

const THEME_TO_ARCH = {
  light: 'modern_ev',
  royal: 'luxury_salon',
  dark: 'supercar_track',
  crimson: 'supercar_track',
  cyber: 'cyber_bridge',
};

// 11 台车单车专属精调，确保每换一台车座舱气质完全不同
const CAR_INTERIOR_OVERRIDES = {
  ev_compact: {
    arch: 'modern_ev',
    osTitle: '海鸥轻享 · 城市通勤',
    dashColor: 0x475569,
    trimColor: 0xf1f5f9,
    inlayMode: 'walnut_pbr',
    inlayColor: 0xf5e6d3,
    wheelColor: 0x334155,
    ledColor: 0x38bdf8,
    charm: 'leaf',
  },
  suv_urban: {
    arch: 'modern_ev',
    osTitle: '蔚蓝全景 · 优享头等座',
    dashColor: 0x26354a,
    lowerDashColor: 0x162233,
    trimColor: 0xe0f2fe,
    inlayMode: 'brushed',
    inlayColor: 0xe2e8f0,
    wheelColor: 0x1e3a5f,
    ledColor: 0x0ea5e9,
    uiAccent: '#38bdf8',
    stitchColor: 0x7dd3fc,
    charm: 'compass',
  },
  coupe_cyan: {
    arch: 'supercar_track',
    osTitle: '冰川流光 · SPORT GT',
    badgeText: 'SPORT GT',
    dashColor: 0x17212f,
    trimColor: 0x1e293b,
    wheelColor: 0x164e63,
    stripeColor: 0x06b6d4,
    ledColor: 0x06b6d4,
    cabinLightColor: 0xa5f3fc,
    uiAccent: '#22d3ee',
    uiBg0: '#06111c',
    uiBg1: '#0d2236',
    stitchColor: 0x22d3ee,
  },
  maybach_gold: {
    arch: 'luxury_salon',
    osTitle: '曜金礼宾 · 商务头等舱',
    dashColor: 0x1a1614,
    trimColor: 0xfef3c7,
    wheelColor: 0x3f2312,
    ledColor: 0xf59e0b,
    cabinLightColor: 0xfde68a,
    uiAccent: '#fbbf24',
  },
  cyber_armor: {
    arch: 'cyber_bridge',
    osTitle: 'ARMOR · 钛金概念舱',
    badgeText: 'A R M O R',
    dashColor: 0x252a33,
    lowerDashColor: 0x15181e,
    trimColor: 0x363d49,
    inlayColor: 0xcbd5e1,
    metalColor: 0xdbe2ea,
    wheelColor: 0x1b1f26,
    ledColor: 0xdbe2ea,
    cabinLightColor: 0xf1f5f9,
    uiAccent: '#e2e8f0',
    uiBg0: '#07090d',
    uiBg1: '#12161f',
    stitchColor: 0x94a3b8,
  },
  gullwing_silver: {
    arch: 'supercar_track',
    osTitle: '银翼 GT · 经典欧陆赛道',
    badgeText: 'SILVER GT',
    dashColor: 0x1e181b,
    trimColor: 0x334155,
    wheelColor: 0x991b1b,
    stripeColor: 0xf43f5e,
    ledColor: 0xf43f5e,
    uiAccent: '#fb7185',
    stitchColor: 0xf43f5e,
  },
  supercar_red: {
    arch: 'supercar_track',
    osTitle: '赤焰风暴 · CORSA 赛道',
    badgeText: 'CORSA',
    dashColor: 0x171013,
    trimColor: 0x271419,
    wheelColor: 0x991b1b,
    stripeColor: 0xef4444,
    ledColor: 0xef4444,
    uiAccent: '#f87171',
    stitchColor: 0xef4444,
  },
  butterfly_lime: {
    arch: 'supercar_track',
    osTitle: '毒液青柠 · TRACK PRO',
    badgeText: 'TRACK PRO',
    dashColor: 0x131b14,
    trimColor: 0x1d291f,
    wheelColor: 0x1f2937,
    stripeColor: 0x84cc16,
    ledColor: 0x84cc16,
    cabinLightColor: 0xd9f99d,
    uiAccent: '#a3e635',
    uiBg0: '#081208',
    uiBg1: '#122410',
    stitchColor: 0xa3e635,
  },
  hyper_obsidian: {
    arch: 'supercar_track',
    osTitle: '曜石幽灵 · HYPER 极速',
    badgeText: 'HYPER',
    dashColor: 0x121216,
    trimColor: 0x241710,
    wheelColor: 0x291810,
    stripeColor: 0xf97316,
    ledColor: 0xf97316,
    cabinLightColor: 0xfed7aa,
    metalColor: 0xfdba74,
    uiAccent: '#fb923c',
    uiBg0: '#140b06',
    uiBg1: '#28150a',
    stitchColor: 0xf97316,
  },
  phantom_purple: {
    arch: 'luxury_salon',
    osTitle: '暗夜幻影 · 星空殿堂',
    dashColor: 0x241038,
    lowerDashColor: 0x190b28,
    trimColor: 0xfef3c7,
    wheelColor: 0x3b0764,
    ledColor: 0xc084fc,
    cabinLightColor: 0xe9d5ff,
    uiAccent: '#e879f9',
    uiBg0: '#13081f',
    uiBg1: '#25103b',
    stitchColor: 0xfde68a,
  },
  cyber_valkyrie: {
    arch: 'cyber_bridge',
    osTitle: 'VALKYRIE · 冷钛极简舱',
    badgeText: 'V A L K Y R I E',
    dashColor: 0x1e222a,
    lowerDashColor: 0x12151b,
    trimColor: 0x2b313c,
    inlayColor: 0xd8e0ea,
    metalColor: 0xe2e8f0,
    wheelColor: 0x171a21,
    ledColor: 0xe2e8f0,
    cabinLightColor: 0xf8fafc,
    uiAccent: '#f1f5f9',
    uiBg0: '#05070a',
    uiBg1: '#0f131a',
    stitchColor: 0x94a3b8,
  },
};

// 全新重构第一人称 3D 精致驾驶舱：曲面雕塑中控 + 4 大独立座舱架构 + 真实 1K PBR 皮革/翻毛皮/玫瑰木/胡桃木 + 座舱氛围补光
export class Cockpit {
  constructor(texLib) {
    this.texLib = texLib;
    this.group = new THREE.Group();
    this.steeringWheel = new THREE.Group();
    this.charmPivot = new THREE.Group();
    this.leftWiper = new THREE.Group();
    this.rightWiper = new THREE.Group();

    this.archGroups = {};
    this.wheelGroups = {};
    this.charmGroups = {};
    this.shiftLedMats = [];
    this.dashRpmLedMats = [];
    this.activeProfile = ARCH_DEFAULTS.modern_ev;
    this.baseAmbientHex = 0x38bdf8;
    this._lastDisplaySig = '';
    this._lastPhoneSig = '';
    this._lastClockMin = -1;

    // 中控大屏动态贴图（512×256）
    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 512;
    this.screenCanvas.height = 256;
    this.screenCtx = this.screenCanvas.getContext('2d');
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.anisotropy = 4;

    // 驾驶位全液晶/经典双表盘仪表贴图（384×160 高清）
    this.clusterCanvas = document.createElement('canvas');
    this.clusterCanvas.width = 384;
    this.clusterCanvas.height = 160;
    this.clusterCtx = this.clusterCanvas.getContext('2d');
    this.clusterTex = new THREE.CanvasTexture(this.clusterCanvas);
    this.clusterTex.colorSpace = THREE.SRGBColorSpace;
    this.clusterTex.anisotropy = 4;

    // 纯血赛道超跑：彻底取消中控车机，改用三连碳纤独立机械炮筒表盘（Boost / G-Force / RPM+档位，各 128×128）
    const makeGaugeCanvas = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return { canvas: c, ctx, tex };
    };
    this.boostGauge = makeGaugeCanvas();
    this.gForceGauge = makeGaugeCanvas();
    this.rpmGauge = makeGaugeCanvas();

    // 冷钛极简概念舱：取消传统平板车机，仅保留极窄嵌入式曜石遥测光刃（768×112，约 6.85:1）
    this.conceptBladeCanvas = document.createElement('canvas');
    this.conceptBladeCanvas.width = 768;
    this.conceptBladeCanvas.height = 112;
    this.conceptBladeCtx = this.conceptBladeCanvas.getContext('2d');
    this.conceptBladeTex = new THREE.CanvasTexture(this.conceptBladeCanvas);
    this.conceptBladeTex.colorSpace = THREE.SRGBColorSpace;
    this.conceptBladeTex.anisotropy = 4;

    // 行政礼宾实时石英钟表盘
    this.clockCanvas = document.createElement('canvas');
    this.clockCanvas.width = 128;
    this.clockCanvas.height = 128;
    this.clockCtx = this.clockCanvas.getContext('2d');
    this.clockTex = new THREE.CanvasTexture(this.clockCanvas);
    this.clockTex.colorSpace = THREE.SRGBColorSpace;

    // 实用网约台立式接单手机动态贴图（128×256）
    this.phoneOrderCanvas = document.createElement('canvas');
    this.phoneOrderCanvas.width = 128;
    this.phoneOrderCanvas.height = 256;
    this.phoneOrderCtx = this.phoneOrderCanvas.getContext('2d');
    this.phoneOrderTex = new THREE.CanvasTexture(this.phoneOrderCanvas);
    this.phoneOrderTex.colorSpace = THREE.SRGBColorSpace;
    this.phoneOrderTex.anisotropy = 4;

    // 超跑 & 冷钛极简舱副驾专属铭牌贴图（256×64，切车时重绘）
    this.badgeCanvas = document.createElement('canvas');
    this.badgeCanvas.width = 256;
    this.badgeCanvas.height = 64;
    this.badgeCtx = this.badgeCanvas.getContext('2d');
    this.badgeTex = new THREE.CanvasTexture(this.badgeCanvas);
    this.badgeTex.colorSpace = THREE.SRGBColorSpace;
    this.badgeTex.anisotropy = 4;

    this._pbrTileCache = {};
    this.leftStalk = null;
    this._lastScreenUpdate = 0;
    this.wiperPhase = 0;
    this.procTex = this._buildProceduralTextures();
    this._build();
  }

  _buildProceduralTextures() {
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
      tex.anisotropy = 4;
      return tex;
    };

    // 1. 2×2 斜纹碳纤维（带高光清漆斜纹）
    const carbon = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#12151b';
      ctx.fillRect(0, 0, w, h);
      const cell = 14;
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const shift = ((y / cell) % 2) * (cell / 2);
          const gx = (x + shift) % w;
          const grad = ctx.createLinearGradient(gx, y, gx + cell, y + cell);
          grad.addColorStop(0, '#2c3340');
          grad.addColorStop(0.5, '#171b22');
          grad.addColorStop(1, '#3a4252');
          ctx.fillStyle = grad;
          ctx.fillRect(gx + 1, y + 1, cell * 0.5 - 1, cell - 2);
          ctx.fillStyle = '#0c0f14';
          ctx.fillRect(gx + cell * 0.5, y + 1, cell * 0.5 - 1, cell - 2);
        }
      }
    }, 6, 2);

    // 2. 拉丝航空钛金
    const brushed = makeTex(256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(0.5, '#d1dce8');
      grad.addColorStop(1, '#64748b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const a = 0.05 + ((y * 19) % 10) * 0.014;
        ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(15,23,42,${a})`;
        ctx.fillRect(0, y, w, 1);
      }
    }, 4, 1.5);

    // 3. （已升级为动态实时渲染表盘 clockTex / chronoTex / hudTex，移除静态废贴图）

    // 5. 幻影星空顶棚光纤点阵
    const starlight = makeTex(512, 128, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0f0719');
      g.addColorStop(1, '#1c0d2e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        const x = (i * 67 + 23) % w;
        const y = (i * 31 + 11) % h;
        const r = i % 9 === 0 ? 2.6 : i % 3 === 0 ? 1.5 : 0.9;
        ctx.fillStyle = i % 5 === 0 ? '#fde68a' : i % 3 === 0 ? '#e9d5ff' : '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 1);



    // 7. 柏林之声/高音扬声器金属网罩
    const speakerGrille = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b';
      for (let y = 7; y < h; y += 10) {
        for (let x = 7; x < w; x += 10) {
          ctx.beginPath();
          ctx.arc(x + ((y / 10) % 2) * 5, y, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, 1, 1);


    // 9. 门板菱格绗缝真皮（供奢华/运动门板内衬）
    const quiltedLeather = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4d4d8';
      ctx.fillRect(0, 0, w, h);
      const step = 32;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const g = ctx.createRadialGradient(x + step * 0.5, y + step * 0.5, 2, x + step * 0.5, y + step * 0.5, step * 0.72);
          g.addColorStop(0, 'rgba(255,255,255,0.22)');
          g.addColorStop(1, 'rgba(15,23,42,0.22)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, step, step);
        }
      }
      ctx.strokeStyle = 'rgba(15,23,42,0.42)';
      ctx.lineWidth = 1.6;
      for (let i = -h; i < w + h; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
      }
    }, 3, 1.5);

    // 10. 行政礼宾副驾星辉饰板（深邃钢琴漆底 + 香槟金星轨与微光星点）
    const starFascia = makeTex(512, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#100c0a');
      g.addColorStop(0.55, '#1d140e');
      g.addColorStop(1, '#0c0908');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // 优雅星轨弧线
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.14)';
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(0, 48 + k * 52);
        ctx.bezierCurveTo(w * 0.35, 16 + k * 42, w * 0.68, 92 + k * 36, w, 34 + k * 50);
        ctx.stroke();
      }
      // 星群点阵与柔和星芒
      const pts = [];
      for (let i = 0; i < 68; i++) {
        const x = (i * 73 + 29) % (w - 32) + 16;
        const y = (i * 41 + 19) % (h - 28) + 14;
        const big = i % 11 === 0;
        const r = big ? 3.2 : i % 3 === 0 ? 1.8 : 1.0;
        if (big) {
          pts.push([x, y]);
          const rg = ctx.createRadialGradient(x, y, 0.5, x, y, 12);
          rg.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
          rg.addColorStop(0.4, 'rgba(251, 191, 36, 0.35)');
          rg.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = big ? '#fef9c3' : i % 4 === 0 ? '#fde68a' : 'rgba(254, 243, 199, 0.62)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // 稀疏星座连线
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.22)';
      ctx.lineWidth = 0.9;
      for (let i = 1; i < pts.length; i++) {
        ctx.beginPath();
        ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
        ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      // 四周微金框线
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, w - 12, h - 12);
    }, 1, 1);

    return { carbon, brushed, starlight, speakerGrille, quiltedLeather, starFascia };
  }

  // 创建雕塑曲面中控台横截面 ExtrudeGeometry（告别硬邦邦大盒子）
  _createSculptedDashGeometry(width, style = 'curved') {
    const s = new THREE.Shape();
    if (style === 'cyber') {
      // 赛博折纸切角截面
      s.moveTo(-0.34, -0.18);
      s.lineTo(0.24, -0.18);
      s.lineTo(0.32, -0.02);
      s.lineTo(0.22, 0.14);
      s.lineTo(-0.18, 0.16);
      s.lineTo(-0.36, 0.06);
      s.closePath();
    } else if (style === 'sport') {
      // 超跑低趴前倾战斗截面
      s.moveTo(-0.34, -0.16);
      s.lineTo(0.24, -0.16);
      s.quadraticCurveTo(0.32, -0.06, 0.28, 0.06);
      s.quadraticCurveTo(0.22, 0.14, 0.04, 0.15);
      s.lineTo(-0.34, 0.07);
      s.closePath();
    } else {
      // 现代新能源 / 奢华行政柔和环抱双层曲面截面
      s.moveTo(-0.35, -0.18);
      s.lineTo(0.22, -0.18);
      s.quadraticCurveTo(0.33, -0.1, 0.30, 0.03);
      s.quadraticCurveTo(0.27, 0.15, 0.06, 0.165);
      s.quadraticCurveTo(-0.16, 0.165, -0.35, 0.09);
      s.closePath();
    }
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: width,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.016,
    });
    // 绕 Y 轴 -90°：使截面 +X（雕塑曲面前端）严格朝向驾驶员（+Z），拉伸方向沿 X 轴居中
    geo.rotateY(-Math.PI / 2);
    geo.translate(width * 0.5, 0, 0);
    geo.computeVertexNormals();
    return geo;
  }

  // 缓存按长宽比平铺后的 1K PBR 贴图组（切车零重复分配、避免纹理拉伸）
  _getTiledPBRSet(setId, rx, ry) {
    const key = `${setId}_${rx}_${ry}`;
    if (this._pbrTileCache[key]) return this._pbrTileCache[key];
    const s = this.texLib?.sets?.[setId];
    if (!s || !s.diff) return null;
    const entry = {
      map: this.texLib._cloneRepeat(s.diff, rx, ry),
      normalMap: this.texLib._cloneRepeat(s.nor, rx, ry),
      roughnessMap: this.texLib._cloneRepeat(s.rough, rx, ry),
    };
    this._pbrTileCache[key] = entry;
    return entry;
  }

  // 创建行政礼宾标志性涡轮圆形空调出风口
  _createTurbineVent(metalMat, darkMat, ledMat) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 10, 24), metalMat);
    const innerGlow = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0025, 8, 20), ledMat);
    innerGlow.position.z = -0.002;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 20), darkMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.z = -0.01;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.026, 12), metalMat);
    core.rotation.x = Math.PI / 2;
    core.position.z = -0.004;
    g.add(outer, innerGlow, housing, core);
    for (let i = 0; i < 6; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.003, 0.008), metalMat);
      fin.rotation.z = (i / 6) * Math.PI;
      fin.position.z = -0.004;
      g.add(fin);
    }
    return g;
  }

  _build() {
    // === 核心共享 PBR 材质（随车型动态切换贴图与色系）===
    this.dashMaterial = this.texLib.createPBRMaterial('leather_white', 4, 2, {
      color: 0x3b4859,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.85,
    });
    this.lowerDashMaterial = this.texLib.createPBRMaterial('leather_white', 4, 2, {
      color: 0x1e293b,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.82,
      metalness: 0.04,
      envMapIntensity: 0.65,
    });
    this.trimMaterial = this.texLib.createPBRMaterial('leather_white', 3, 2, {
      color: 0xf1f5f9,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.64,
      metalness: 0.06,
      envMapIntensity: 0.8,
    });
    this.quiltedDoorMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      map: this.procTex.quiltedLeather,
      roughness: 0.68,
      metalness: 0.06,
      envMapIntensity: 0.7,
    });
    this.inlayMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5e6d3,
      map: this.texLib?.sets?.walnut_veneer?.diff || this.procTex.brushed,
      normalMap: this.texLib?.sets?.walnut_veneer?.nor || null,
      roughnessMap: this.texLib?.sets?.walnut_veneer?.rough || null,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.34,
      metalness: 0.14,
      envMapIntensity: 1.35,
    });
    this.wheelLeatherMat = this.texLib.createPBRMaterial('fabric_leather_02', 3, 3, {
      color: 0x334155,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.52,
      metalness: 0.08,
      envMapIntensity: 0.95,
    });
    this.metalMaterial = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.92,
      envMapIntensity: 1.65,
    });
    this.carbonMat = new THREE.MeshStandardMaterial({
      map: this.procTex.carbon,
      roughness: 0.22,
      metalness: 0.42,
      envMapIntensity: 1.35,
    });
    this.darkRecessMat = new THREE.MeshStandardMaterial({
      color: 0x090d14,
      roughness: 0.65,
      metalness: 0.2,
    });
    this.screenBezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.2,
      metalness: 0.85,
      envMapIntensity: 1.3,
    });
    this.stitchMaterial = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    this.ambientLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    this.racingStripeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28 });
    this.hoodMaterial = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.12,
      metalness: 0.58,
      envMapIntensity: 1.7,
    });
    this.screenMat = new THREE.MeshBasicMaterial({ map: this.screenTex });
    this.boostGaugeMat = new THREE.MeshBasicMaterial({ map: this.boostGauge.tex });
    this.gForceGaugeMat = new THREE.MeshBasicMaterial({ map: this.gForceGauge.tex });
    this.rpmGaugeMat = new THREE.MeshBasicMaterial({ map: this.rpmGauge.tex });
    this.conceptBladeMat = new THREE.MeshBasicMaterial({ map: this.conceptBladeTex });
    this.clusterMat = new THREE.MeshBasicMaterial({ map: this.clusterTex });
    this.speakerMat = new THREE.MeshStandardMaterial({
      map: this.procTex.speakerGrille,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 1.4,
    });

    // === 1. 座舱内部柔光氛围补光灯（让皮革法线、木纹高光、金属倒角立体感瞬间拉满）===
    this.cabinLight = new THREE.PointLight(0xe0f2fe, 1.25, 3.4, 1.35);
    this.cabinLight.position.set(-0.08, 0.36, -0.32);
    this.group.add(this.cabinLight);

    // === 2. 雕塑流线型车头引擎盖 + 左右前轮眉筋线 ===
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.075, 1.38), this.hoodMaterial);
    hood.position.set(0, -0.585, -1.66);
    hood.rotation.x = 0.055;
    this.group.add(hood);
    [-0.64, 0.64].forEach((fx) => {
      const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 1.28, 12, 1, false, 0, Math.PI), this.hoodMaterial);
      fender.rotation.x = Math.PI / 2 + 0.05;
      fender.rotation.z = fx < 0 ? 0.3 : -0.3;
      fender.position.set(fx, -0.555, -1.62);
      this.group.add(fender);
    });

    // 引擎盖专属外观套件
    this._buildHoodKits();

    // === 3. 通用座舱骨架（环抱 A 柱、顶部阅读灯台、遮阳板、后视镜、雨刮、精致双侧门板与外后视镜）===
    this._buildCabinShell();

    // === 4. 四大完全不同的 3D 中控台 + 屏幕 + 岛台架构 ===
    this.archGroups.modern_ev = this._buildModernEvArch();
    this.archGroups.luxury_salon = this._buildLuxurySalonArch();
    this.archGroups.supercar_track = this._buildSupercarTrackArch();
    this.archGroups.cyber_bridge = this._buildCyberBridgeArch();
    Object.values(this.archGroups).forEach((ag) => this.group.add(ag));

    // === 5. 四套独立雕塑方向盘（现代三幅 / 行政礼宾木纹金辐 / 超跑平底D型Alcantara+换挡灯 / 赛博半幅Yoke）===
    this._buildSteeringWheels();

    // === 6. 转向/雨刮拨杆（左侧转向拨杆随打灯真实上下拨动）===
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 });
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.37, -0.25, -0.545);
    const leftBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.13, 10), stalkMat);
    leftBar.rotation.z = 1.38;
    leftBar.position.set(-0.06, 0.01, 0);
    leftPivot.add(leftBar);
    this.leftStalk = leftPivot;
    this.group.add(leftPivot);

    const rightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.13, 10), stalkMat);
    rightBar.rotation.z = -1.38;
    rightBar.position.set(-0.21, -0.24, -0.545);
    this.group.add(rightBar);

    // === 7. 座舱深色植绒地毯封底 + 脚部防火墙 + 副驾座椅轮廓（彻底消除底部漏路面缝隙）===
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.96, metalness: 0.02 });
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.04, 1.28), carpetMat);
    floorPan.position.set(0, -0.68, -0.44);
    const footBulkhead = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.34, 0.05), carpetMat);
    footBulkhead.position.set(0, -0.54, -1.04);
    this.group.add(floorPan, footBulkhead);

    // 副驾座椅包裹侧翼与头枕轮廓（补齐右侧座舱环抱感）
    const passSeat = new THREE.Group();
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.48), this.lowerDashMaterial);
    seatCush.position.set(0.5, -0.54, -0.18);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.14), this.dashMaterial);
    seatBack.position.set(0.52, -0.26, 0.06);
    seatBack.rotation.x = -0.16;
    const seatHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.1), this.dashMaterial);
    seatHead.position.set(0.52, 0.12, 0.1);
    passSeat.add(seatCush, seatBack, seatHead);
    this.group.add(passSeat);

    // 雨天前风挡轻量雨痕层
    this._initRainWindshield();

    // 默认应用现代新能源主题并刷新屏幕
    this.setStyle(0xf8fafc, 0xe2e8f0, 'standard', 'light', 'ev_compact');
    this._drawDisplays(0, 'P', 100, '巡航待机中', '-- m', false, '晴空Lo-Fi', false, 0, false, 0, false, false);
  }

  _buildHoodKits() {
    this.sportHoodKit = new THREE.Group();
    [-0.34, 0.34].forEach((vx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.026, 0.64), this.carbonMat);
      vent.position.set(vx, -0.532, -1.65);
      vent.rotation.x = 0.06;
      this.sportHoodKit.add(vent);
    });
    this.sportHoodKit.visible = false;
    this.group.add(this.sportHoodKit);

    this.cyberHoodKit = new THREE.Group();
    const dome = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.048, 1.18),
      new THREE.MeshStandardMaterial({ map: this.procTex.brushed, color: 0x94a3b8, roughness: 0.2, metalness: 0.92 })
    );
    dome.position.set(0, -0.525, -1.62);
    dome.rotation.x = 0.06;
    const cyberBeam = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.014, 0.036), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    cyberBeam.position.set(0, -0.545, -2.26);
    this.cyberHoodKit.add(dome, cyberBeam);
    this.cyberHoodKit.visible = false;
    this.group.add(this.cyberHoodKit);

    this.luxuryHoodKit = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.11, metalness: 0.96, envMapIntensity: 1.9 });
    const spear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 1.28), goldMat);
    spear.position.set(0, -0.534, -1.66);
    spear.rotation.x = 0.06;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.025, 16), goldMat);
    ped.position.set(0, -0.54, -2.25);
    const spirit = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.115, 8), goldMat);
    spirit.position.set(0, -0.478, -2.25);
    spirit.rotation.x = -0.38;
    this.luxuryHoodKit.add(spear, ped, spirit);
    this.luxuryHoodKit.visible = false;
    this.group.add(this.luxuryHoodKit);
  }

  _buildCabinShell() {
    // 雕塑圆角 A 柱（带顶部高音喇叭网罩）
    [-1, 1].forEach((side) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.18, 12), this.trimMaterial);
      pillar.position.set(side * 0.89, 0.18, -0.63);
      pillar.rotation.z = side * 0.22;
      pillar.rotation.x = 0.28;
      this.group.add(pillar);

      // A 柱高音音响
      const aSpk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 16), this.speakerMat);
      aSpk.rotation.z = side * -Math.PI / 2;
      aSpk.position.set(side * 0.855, -0.14, -0.71);
      this.group.add(aSpk);
    });

    // 顶部前风挡眉檐 + 顶部阅读灯控制盒 + 左右遮阳板
    const roofHeader = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.11, 0.28), this.trimMaterial);
    roofHeader.position.set(0, 0.64, -0.4);
    this.group.add(roofHeader);

    // 顶部吸顶阅读灯/SOS控制台
    const domeConsole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.14), this.lowerDashMaterial);
    domeConsole.position.set(0, 0.576, -0.37);
    this.group.add(domeConsole);
    [-0.07, 0.07].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.008, 0.035), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      lamp.position.set(lx, 0.558, -0.37);
      this.group.add(lamp);
    });

    // 左右遮阳板
    [-0.45, 0.45].forEach((vx) => {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.13), this.trimMaterial);
      visor.position.set(vx, 0.575, -0.45);
      visor.rotation.x = 0.18;
      this.group.add(visor);
    });

    // 旗舰/行政礼宾专属星空顶棚灯带
    this.starlightMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.56, 0.22),
      new THREE.MeshBasicMaterial({ map: this.procTex.starlight })
    );
    this.starlightMesh.rotation.x = Math.PI / 2;
    this.starlightMesh.position.set(0, 0.583, -0.38);
    this.starlightMesh.visible = false;
    this.group.add(this.starlightMesh);

    // 精致车内无框后视镜 + 5 款专属挂件
    const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.07, 10), this.metalMaterial);
    mirrorStem.position.set(0, 0.545, -0.45);
    this.group.add(mirrorStem);
    const mirrorBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.058, 0.022), this.screenBezelMat);
    mirrorBody.position.set(0, 0.495, -0.46);
    this.group.add(mirrorBody);
    const mirrorGlassIn = new THREE.Mesh(
      new THREE.PlaneGeometry(0.228, 0.048),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.05, metalness: 0.96, envMapIntensity: 1.7 })
    );
    mirrorGlassIn.position.set(0, 0.495, -0.448);
    this.group.add(mirrorGlassIn);

    this._buildCharms();

    // 双雨刮器
    const wiperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
    const buildWiper = (pivot, xPos) => {
      pivot.position.set(xPos, -0.35, -1.0);
      pivot.rotation.x = -0.28;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.014, 0.014), wiperMat);
      blade.position.set(0.26, 0.01, 0);
      pivot.add(blade);
      this.group.add(pivot);
    };
    buildWiper(this.leftWiper, -0.62);
    buildWiper(this.rightWiper, 0.05);
    this.leftWiper.rotation.z = 0.08;
    this.rightWiper.rotation.z = 0.08;

    // 雕塑多层车门内饰板（上沿软包 + 菱格绗缝中段 + 同款木纹/碳纤嵌条 + 氛围灯槽 + 柏林之声金属音响 + 车窗按键岛 + 车外后视镜）
    const mirrorGlassMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.05,
      metalness: 0.96,
      envMapIntensity: 1.8,
    });
    [-1, 1].forEach((side) => {
      const doorG = new THREE.Group();
      // 主门板结构
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.98), this.lowerDashMaterial);
      base.position.set(side * 0.94, -0.43, -0.34);
      doorG.add(base);
      // 柔和圆角车门上沿窗台
      const sill = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.94, 12), this.dashMaterial);
      sill.rotation.x = Math.PI / 2;
      sill.position.set(side * 0.91, -0.215, -0.35);
      doorG.add(sill);
      // 菱格绗缝皮革门板中段
      const quiltPad = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 0.72), this.quiltedDoorMat);
      quiltPad.position.set(side * 0.892, -0.35, -0.34);
      doorG.add(quiltPad);
      // 门板同款木纹/碳纤/拉丝金属饰条
      const dInlay = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.042, 0.72), this.inlayMaterial);
      dInlay.position.set(side * 0.888, -0.268, -0.37);
      doorG.add(dInlay);
      // 隐藏式氛围灯槽
      const dLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.009, 0.7), this.ambientLedMat);
      dLed.position.set(side * 0.882, -0.244, -0.37);
      doorG.add(dLed);
      // 雕塑扶手 + 发光车窗控制按键
      const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.052, 0.56), this.dashMaterial);
      armrest.position.set(side * 0.865, -0.42, -0.32);
      doorG.add(armrest);
      const swPod = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.12), this.screenBezelMat);
      swPod.position.set(side * 0.86, -0.39, -0.38);
      doorG.add(swPod);
      // 金属拉手 + 门板圆形音响网罩
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.02, 0.11), this.metalMaterial);
      handle.position.set(side * 0.88, -0.31, -0.52);
      doorG.add(handle);
      const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 18), this.speakerMat);
      spk.rotation.z = Math.PI / 2;
      spk.position.set(side * 0.886, -0.35, -0.62);
      doorG.add(spk);
      const spkRing = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.004, 8, 20), this.metalMaterial);
      spkRing.rotation.y = Math.PI / 2;
      spkRing.position.set(side * 0.88, -0.35, -0.62);
      doorG.add(spkRing);

      // 车外空气动力学后视镜
      const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.044), this.lowerDashMaterial);
      mirrorArm.position.set(side * 0.96, -0.19, -0.78);
      const mirrorShell = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.105, 0.055), this.hoodMaterial);
      mirrorShell.position.set(side * 1.07, -0.175, -0.79);
      mirrorShell.rotation.y = side * -0.18;
      const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.086), mirrorGlassMat);
      mirrorGlass.position.set(side * 1.066, -0.175, -0.761);
      mirrorGlass.rotation.y = side * -0.18;
      doorG.add(mirrorArm, mirrorShell, mirrorGlass);

      this.group.add(doorG);
    });
  }

  _buildCharms() {
    this.charmPivot.position.set(0, 0.466, -0.46);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0022, 0.0022, 0.075, 6),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
    );
    cord.position.y = -0.038;
    this.charmPivot.add(cord);

    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.028, 0.058, 6),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
    );
    leaf.position.y = -0.09;

    const compass = new THREE.Group();
    compass.add(
      new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0045, 8, 20), this.metalMaterial),
      new THREE.Mesh(new THREE.OctahedronGeometry(0.013, 0), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.75 }))
    );
    compass.position.y = -0.095;

    const sportTag = new THREE.Group();
    const tagB = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.052, 0.006), this.carbonMat);
    const tagS = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.01, 0.008), this.racingStripeMat);
    tagS.position.y = 0.01;
    sportTag.add(tagB, tagS);
    sportTag.position.y = -0.096;

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.1, metalness: 0.95 });
    const crystal = new THREE.Group();
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.022, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.06, metalness: 0.85, envMapIntensity: 2.0 })
    );
    gem.scale.set(0.85, 1.38, 0.85);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.01, 12), goldMat);
    cap.position.y = 0.024;
    crystal.add(gem, cap);
    crystal.position.y = -0.098;

    const cyber = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.019, 0),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.95, envMapIntensity: 1.9 })
    );
    cyber.position.y = -0.095;

    this.charmGroups = { leaf, compass, sportTag, crystal, cyber };
    Object.values(this.charmGroups).forEach((c) => {
      c.visible = false;
      this.charmPivot.add(c);
    });
    this.group.add(this.charmPivot);
  }

  // =========================================================================
  // 架构 A：现代智能新能源实用网约台（悬浮导航大屏 + 副驾立式磁吸接单手机支架）
  // =========================================================================
  _buildModernEvArch() {
    const g = new THREE.Group();

    // 雕塑环抱曲面主控台
    const dash = new THREE.Mesh(this._createSculptedDashGeometry(1.9, 'curved'), this.dashMaterial);
    dash.position.set(0, -0.45, -0.82);
    g.add(dash);

    // 悬浮展翼式胡桃木/拉丝铝贯通饰板
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.056, 0.045), this.inlayMaterial);
    wing.position.set(0, -0.355, -0.49);
    g.add(wing);

    // 贯穿式隐藏极简空调风槽 + 冰蓝细氛围灯带
    const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.022, 0.042), this.darkRecessMat);
    ventSlot.position.set(0, -0.395, -0.492);
    g.add(ventSlot);
    const ventBlade = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.005, 0.046), this.metalMaterial);
    ventBlade.position.set(0, -0.395, -0.49);
    g.add(ventBlade);
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.009, 0.012), this.ambientLedMat);
    ledStrip.position.set(0, -0.326, -0.482);
    g.add(ledStrip);

    // 极简椭圆悬浮数字仪表屏
    const clFrame = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.125, 0.018), this.screenBezelMat);
    clFrame.position.set(-0.32, -0.242, -0.65);
    const clScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.352, 0.11), this.clusterMat);
    clScreen.position.set(-0.32, -0.242, -0.64);
    g.add(clFrame, clScreen);

    // 悬浮无边框新能源中控大屏（精确 2:1 比例，底边悬于中控台面之上零穿模）
    const scStem = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.06, 0.026), this.screenBezelMat);
    scStem.position.set(0.055, -0.278, -0.682);
    scStem.rotation.y = -0.09;
    const scFrame = new THREE.Mesh(new THREE.BoxGeometry(0.346, 0.174, 0.014), this.screenBezelMat);
    scFrame.position.set(0.055, -0.184, -0.665);
    scFrame.rotation.y = -0.09;
    const scRim = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.006, 0.017), this.metalMaterial);
    scRim.position.set(0.055, -0.271, -0.665);
    scRim.rotation.y = -0.09;
    const scFace = new THREE.Mesh(new THREE.PlaneGeometry(0.332, 0.166), this.screenMat);
    scFace.position.set(0.056, -0.184, -0.657);
    scFace.rotation.y = -0.09;
    g.add(scStem, scFrame, scRim, scFace);

    // 右侧中控台立式 3D 磁吸网约车接单手机终端（完整立于台面之上，底边零穿模）
    const phoneMount = new THREE.Group();
    phoneMount.position.set(0.325, -0.194, -0.642);
    phoneMount.rotation.y = -0.22;
    phoneMount.rotation.x = -0.05;
    const mountStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.072, 12), this.metalMaterial);
    mountStem.position.set(0, -0.068, -0.02);
    mountStem.rotation.x = 0.28;
    const mountBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.012, 16), this.screenBezelMat);
    mountBase.position.set(0, -0.098, -0.032);
    const magPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 18), this.metalMaterial);
    magPuck.rotation.x = Math.PI / 2;
    magPuck.position.set(0, 0, -0.01);
    const phoneCase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.152, 0.011), this.screenBezelMat);
    const phoneTrim = new THREE.Mesh(new THREE.BoxGeometry(0.083, 0.155, 0.006), this.metalMaterial);
    phoneTrim.position.z = -0.001;
    const phoneDisp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.072, 0.144),
      new THREE.MeshBasicMaterial({ map: this.phoneOrderTex })
    );
    phoneDisp.position.z = 0.0062;
    phoneMount.add(mountStem, mountBase, magPuck, phoneTrim, phoneCase, phoneDisp);
    g.add(phoneMount);

    // 悬浮双层中控岛台 + 换挡旋钮 + 手冲外带咖啡杯
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.68), this.lowerDashMaterial);
    bridge.position.set(0.08, -0.56, -0.34);
    g.add(bridge);
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.6), this.inlayMaterial);
    topDeck.position.set(0.08, -0.486, -0.35);
    g.add(topDeck);

    // 精致拉丝金属换挡旋钮
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.02, 20), this.metalMaterial);
    dial.position.set(0.05, -0.472, -0.46);
    g.add(dial);

    // 外带手冲咖啡杯
    const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.004, 8, 20), this.metalMaterial);
    cupRing.rotation.x = Math.PI / 2;
    cupRing.position.set(0.11, -0.476, -0.33);
    const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.027, 0.095, 16), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }));
    cupBody.position.set(0.11, -0.44, -0.33);
    const cupSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.03, 0.038, 16), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }));
    cupSleeve.position.set(0.11, -0.445, -0.33);
    const cupLid = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.037, 0.014, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
    cupLid.position.set(0.11, -0.388, -0.33);
    g.add(cupRing, cupBody, cupSleeve, cupLid);

    return g;
  }

  // =========================================================================
  // 架构 B：超豪华行政礼宾座舱（零车机大屏！居中定制香槟金机械石英钟 + 对称涡轮风口 + 实体金旋钮 + 贯通星辉玻璃艺境）
  // =========================================================================
  _buildLuxurySalonArch() {
    const g = new THREE.Group();

    // 雕塑双层游艇环抱真皮中控台
    const dash = new THREE.Mesh(this._createSculptedDashGeometry(1.94, 'curved'), this.dashMaterial);
    dash.position.set(0, -0.45, -0.82);
    g.add(dash);

    // 整面抛光玫瑰木 1K PBR 游艇饰板 + 上下香槟金镶边
    const woodFascia = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.115, 0.042), this.inlayMaterial);
    woodFascia.position.set(0, -0.365, -0.488);
    g.add(woodFascia);
    [-0.305, -0.422].forEach((ly) => {
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.008, 0.048), this.metalMaterial);
      goldTrim.position.set(0, ly, -0.486);
      g.add(goldTrim);
    });
    const ledUpper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.009, 0.014), this.ambientLedMat);
    ledUpper.position.set(0, -0.314, -0.464);
    g.add(ledUpper);

    // 下层左右主空调涡轮出风口
    [-0.76, 0.76].forEach((vx) => {
      const vent = this._createTurbineVent(this.metalMaterial, this.darkRecessMat, this.ambientLedMat);
      vent.position.set(vx, -0.365, -0.465);
      g.add(vent);
    });

    // 经典弧形拱顶真皮仪表遮光罩 + 金边双环机械风格仪表盘
    const hoodArch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.25, 0.22, 24, 1, false, 0, Math.PI),
      this.dashMaterial
    );
    hoodArch.rotation.z = Math.PI / 2;
    hoodArch.rotation.y = Math.PI / 2;
    hoodArch.scale.set(1, 0.56, 1);
    hoodArch.position.set(-0.32, -0.29, -0.68);
    g.add(hoodArch);
    const clBezel = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.13, 0.014), this.metalMaterial);
    clBezel.position.set(-0.32, -0.245, -0.62);
    const clScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.368, 0.114), this.clusterMat);
    clScreen.position.set(-0.32, -0.245, -0.612);
    g.add(clBezel, clScreen);

    // 【无车机核心 C 位】：玫瑰木与香槟金礼宾钟台（居中大尺寸机械石英钟 + 左右对称涡轮风口 + 下排实体金旋钮）
    const salonCenter = new THREE.Group();
    salonCenter.position.set(0.06, -0.214, -0.658);
    salonCenter.rotation.y = -0.09;

    // 抛光玫瑰木拱形底座 + 上下香槟金饰条（稳落台面之上零穿模）
    const woodPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.118, 0.03), this.inlayMaterial);
    woodPlinth.position.set(0, -0.008, -0.014);
    const plinthTopGold = new THREE.Mesh(new THREE.BoxGeometry(0.346, 0.006, 0.034), this.metalMaterial);
    plinthTopGold.position.set(0, 0.052, -0.013);
    const plinthBotGold = new THREE.Mesh(new THREE.BoxGeometry(0.346, 0.006, 0.034), this.metalMaterial);
    plinthBotGold.position.set(0, -0.068, -0.013);
    salonCenter.add(woodPlinth, plinthTopGold, plinthBotGold);

    // 大尺寸定制香槟金机械石英钟（r = 0.056，整座中控台的绝对工艺主角）
    const clockCase = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.061, 0.026, 32), this.metalMaterial);
    clockCase.rotation.x = Math.PI / 2;
    clockCase.position.set(0, 0.006, 0.004);
    const clockOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.0055, 12, 32), this.metalMaterial);
    clockOuterRing.position.set(0, 0.006, 0.017);
    const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.051, 32), new THREE.MeshBasicMaterial({ map: this.clockTex }));
    clockDial.position.set(0, 0.006, 0.0185);
    salonCenter.add(clockCase, clockOuterRing, clockDial);

    // 石英钟左右对称双香槟金涡轮出风口
    [-0.122, 0.122].forEach((vx) => {
      const upperVent = this._createTurbineVent(this.metalMaterial, this.darkRecessMat, this.ambientLedMat);
      upperVent.scale.setScalar(1.06);
      upperVent.position.set(vx, 0.004, 0.008);
      salonCenter.add(upperVent);
    });

    // 下排 3 枚实体滚花香槟金空调/风琴拉杆物理旋钮（零触屏纯粹机械仪式感）
    const knobRail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, 0.022), this.screenBezelMat);
    knobRail.position.set(0, -0.054, 0.012);
    salonCenter.add(knobRail);
    [-0.088, 0, 0.088].forEach((kx) => {
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 8, 18), this.metalMaterial);
      bezel.position.set(kx, -0.054, 0.024);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.016, 16), this.metalMaterial);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, -0.054, 0.028);
      salonCenter.add(bezel, knob);
    });
    g.add(salonCenter);

    // 右侧大面积贯通「星辉星座艺境玻璃画廊」（Rolls-Royce Gallery 风格，零车机屏）
    const galleryGroup = new THREE.Group();
    galleryGroup.position.set(0.415, -0.208, -0.648);
    galleryGroup.rotation.y = -0.18;
    const galBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.026), this.dashMaterial);
    galBase.position.set(0, -0.072, -0.006);
    const galGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.348, 0.136, 0.016), this.metalMaterial);
    const galBack = new THREE.Mesh(new THREE.BoxGeometry(0.338, 0.126, 0.018), this.screenBezelMat);
    const galFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.33, 0.118),
      new THREE.MeshBasicMaterial({ map: this.procTex.starFascia })
    );
    galFace.position.z = 0.01;
    galleryGroup.add(galBase, galGoldFrame, galBack, galFace);
    g.add(galleryGroup);

    // 瀑布式玫瑰木宽体行政中央岛台 + 切面水晶旋钮 + 黑金礼宾保温杯
    const waterfall = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.72), this.lowerDashMaterial);
    waterfall.position.set(0.09, -0.55, -0.35);
    g.add(waterfall);
    const woodDeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.64), this.inlayMaterial);
    woodDeck.position.set(0.09, -0.448, -0.36);
    g.add(woodDeck);
    [-0.07, 0.25].forEach((gx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.02, 0.64), this.metalMaterial);
      rail.position.set(gx, -0.444, -0.36);
      g.add(rail);
    });
    const crystalDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.038, 0.028, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.06, metalness: 0.92, envMapIntensity: 2.1 })
    );
    crystalDial.position.set(0.04, -0.43, -0.46);
    const dialBezel = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.005, 8, 22), this.metalMaterial);
    dialBezel.rotation.x = Math.PI / 2;
    dialBezel.position.set(0.04, -0.438, -0.46);
    const luxCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.028, 0.098, 18),
      new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.14, metalness: 0.8 })
    );
    luxCup.position.set(0.14, -0.4, -0.34);
    const luxRim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 8, 18), this.metalMaterial);
    luxRim.rotation.x = Math.PI / 2;
    luxRim.position.set(0.14, -0.35, -0.34);
    g.add(crystalDial, dialBezel, luxCup, luxRim);

    return g;
  }

  // =========================================================================
  // 架构 C：纯血赛道超跑座舱（零车机大屏！三连碳纤机械炮筒仪表 + 15段F1转速灯 + 高位战斗机航空拨片阵）
  // =========================================================================
  _buildSupercarTrackArch() {
    const g = new THREE.Group();

    // 低趴战斗雕塑 Alcantara 主控台
    const dash = new THREE.Mesh(this._createSculptedDashGeometry(1.9, 'sport'), this.dashMaterial);
    dash.position.set(0, -0.46, -0.82);
    g.add(dash);

    // 整幅 2×2 斜纹碳纤维前舱饰板 + 撞色赛道缝线 + 战斗氛围灯
    const cStrip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.072, 0.038), this.carbonMat);
    cStrip.position.set(0, -0.365, -0.488);
    g.add(cStrip);
    const stitch = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.005, 0.012), this.stitchMaterial);
    stitch.position.set(0, -0.312, -0.52);
    g.add(stitch);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.008, 0.012), this.ambientLedMat);
    led.position.set(0, -0.402, -0.474);
    g.add(led);

    // 碳纤维运动仪表遮光罩 + 赛道遥测仪表盘
    const clHood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.2), this.carbonMat);
    clHood.position.set(-0.32, -0.25, -0.71);
    const clScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.115), this.clusterMat);
    clScreen.position.set(-0.32, -0.248, -0.608);
    g.add(clHood, clScreen);

    // 【零车机纯机械驾驶核心】：三连碳纤维独立机械炮筒表（Boost 增压 / G-Force 重心球 / RPM+档位）+ 顶部 15 段 F1 换挡灯
    const podBinnacle = new THREE.Group();
    podBinnacle.position.set(0.088, -0.222, -0.658);
    podBinnacle.rotation.y = -0.14;

    // 碳纤三连表台基座与撞色赛道压条（底边 -0.280 高于 sport 仪表台面 -0.301，零穿模）
    const podDeck = new THREE.Mesh(new THREE.BoxGeometry(0.376, 0.022, 0.068), this.carbonMat);
    podDeck.position.set(0, -0.048, -0.01);
    const podStripe = new THREE.Mesh(new THREE.BoxGeometry(0.378, 0.005, 0.072), this.racingStripeMat);
    podStripe.position.set(0, -0.058, -0.009);
    podBinnacle.add(podDeck, podStripe);

    // 3 枚深筒碳纤维独立机械仪表炮筒（带金属倒角表圈 + 上半圈防眩碳纤遮光帽檐）
    const gaugeDefs = [
      { x: -0.118, mat: this.boostGaugeMat },
      { x: 0, mat: this.gForceGaugeMat },
      { x: 0.118, mat: this.rpmGaugeMat },
    ];
    gaugeDefs.forEach(({ x, mat }) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.052, 0.056, 28), this.carbonMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(x, 0.002, -0.012);
      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.051, 0.051, 0.032, 24, 1, true, -Math.PI * 0.6, Math.PI * 1.2),
        this.carbonMat
      );
      visor.rotation.x = Math.PI / 2;
      visor.position.set(x, 0.004, 0.018);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0042, 10, 28), this.metalMaterial);
      bezel.position.set(x, 0.002, 0.017);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.043, 28), mat);
      face.position.set(x, 0.002, 0.018);
      podBinnacle.add(barrel, visor, bezel, face);
    });

    // 15 段独立发光 F1 贯穿式 LED 转速换挡灯带（直接悬架于三连炮筒正上方）
    const rpmBarHousing = new THREE.Mesh(new THREE.BoxGeometry(0.376, 0.02, 0.024), this.carbonMat);
    rpmBarHousing.position.set(0, 0.068, 0.006);
    podBinnacle.add(rpmBarHousing);
    this.dashRpmLedMats = [];
    const segCount = 15;
    for (let i = 0; i < segCount; i++) {
      const m = new THREE.MeshBasicMaterial({ color: i < 2 ? 0x16a34a : 0x181c24 });
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.009, 0.026), m);
      const sx = -0.166 + i * (0.332 / (segCount - 1));
      seg.position.set(sx, 0.068, 0.008);
      podBinnacle.add(seg);
      this.dashRpmLedMats.push(m);
    }
    g.add(podBinnacle);

    // 高位可见战斗机碳纤物理拨片开关阵（抬升斜置朝向驾驶员，第一人称清晰可见：5 枚航空拨片 + 红色翻盖 START 键 + 驾驶模式旋钮）
    const switchBank = new THREE.Group();
    switchBank.position.set(0.088, -0.284, -0.594);
    switchBank.rotation.y = -0.14;
    switchBank.rotation.x = -0.46;
    const bankBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.016, 0.068), this.carbonMat);
    const bankTrim = new THREE.Mesh(new THREE.BoxGeometry(0.344, 0.005, 0.072), this.metalMaterial);
    bankTrim.position.y = -0.008;
    switchBank.add(bankBase, bankTrim);

    // 左侧 5 枚金属航空拨片开关 + U 形防误触护栏
    for (let i = 0; i < 5; i++) {
      const tx = -0.128 + i * 0.036;
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.008, 8), this.metalMaterial);
      nut.position.set(tx, 0.01, -0.004);
      const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0038, 0.024, 8), this.metalMaterial);
      lever.position.set(tx, 0.02, -0.009);
      lever.rotation.x = i % 2 === 0 ? -0.35 : 0.32;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.016, 0.028), this.screenBezelMat);
      guard.position.set(tx + 0.018, 0.014, -0.004);
      switchBank.add(nut, lever, guard);
    }

    // 经典超跑红色翻盖式 ENGINE START 按钮（掀开的红色保护盖 + 发光启动键）
    const startHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.012, 18), this.metalMaterial);
    startHousing.position.set(0.064, 0.011, 0);
    const startCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.014, 18),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, emissive: 0x991b1b, emissiveIntensity: 0.85 })
    );
    startCore.position.set(0.064, 0.014, 0);
    const flipCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.028, 0.005),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.3 })
    );
    flipCover.position.set(0.064, 0.028, -0.02);
    flipCover.rotation.x = -0.55;
    // 右侧阳极氧化驾驶模式物理旋钮
    const modeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.018, 16), this.racingStripeMat);
    modeDial.position.set(0.124, 0.014, 0);
    const modeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 16), this.carbonMat);
    modeCap.position.set(0.124, 0.015, 0);
    switchBank.add(startHousing, startCore, flipCover, modeDial, modeCap);
    g.add(switchBank);

    // 副驾侧：碳纤维斜切空气动力学导流风口 + 专属车型发光碳纤维铭牌（CORSA / HYPER / TRACK PRO / SPORT GT / SILVER GT）
    const passAero = new THREE.Group();
    passAero.position.set(0.42, -0.226, -0.648);
    passAero.rotation.y = -0.22;
    const intakeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.044, 0.018), this.carbonMat);
    intakeFrame.position.set(0, 0.028, 0);
    const intakeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.172, 0.026, 0.022), this.darkRecessMat);
    intakeSlit.position.set(0, 0.028, 0.002);
    [-0.045, 0, 0.045].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.026, 0.024), this.metalMaterial);
      fin.position.set(fx, 0.028, 0.004);
      fin.rotation.z = -0.24;
      passAero.add(fin);
    });
    const badgeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.046, 0.014), this.carbonMat);
    badgeFrame.position.set(0, -0.024, 0.002);
    const badgeRim = new THREE.Mesh(new THREE.BoxGeometry(0.186, 0.005, 0.016), this.racingStripeMat);
    badgeRim.position.set(0, -0.048, 0.002);
    const badgeFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.174, 0.038),
      new THREE.MeshBasicMaterial({ map: this.badgeTex })
    );
    badgeFace.position.set(0, -0.024, 0.01);
    passAero.add(intakeFrame, intakeSlit, badgeFrame, badgeRim, badgeFace);
    g.add(passAero);

    // 低位碳纤维中控脊柱 + 碳纤换挡拨杆
    const spine = new THREE.Group();
    spine.position.set(0.08, -0.44, -0.47);
    spine.rotation.y = -0.16;
    const spineBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.54), this.carbonMat);
    spineBody.position.set(0, -0.06, 0.05);
    spineBody.rotation.x = -0.22;
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.065, 0.022), this.carbonMat);
    lever.position.set(0.04, 0.01, 0.06);
    lever.rotation.x = 0.25;
    const leverTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.026), this.racingStripeMat);
    leverTop.position.set(0.04, 0.044, 0.068);
    spine.add(spineBody, lever, leverTop);
    g.add(spine);

    // 两侧碳纤斜切运动出风口
    [-0.75, 0.72].forEach((vx) => {
      const vBez = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.064, 0.03), this.metalMaterial);
      vBez.position.set(vx, -0.365, -0.478);
      const vIn = new THREE.Mesh(new THREE.BoxGeometry(0.134, 0.048, 0.034), this.darkRecessMat);
      vIn.position.set(vx, -0.365, -0.476);
      g.add(vBez, vIn);
    });

    return g;
  }

  // =========================================================================
  // 架构 D：冷钛极简超跑概念舱（零平板车机！整块雕塑钛金中控 + 极窄嵌入式曜石遥测光刃 + 3 枚钛金飞行拨片）
  // =========================================================================
  _buildCyberBridgeArch() {
    const g = new THREE.Group();

    // 哑光枪灰钛金切面雕塑中控台
    const dash = new THREE.Mesh(this._createSculptedDashGeometry(1.94, 'cyber'), this.dashMaterial);
    dash.position.set(0, -0.45, -0.82);
    g.add(dash);

    // 贯穿式拉丝铂金哑光饰板 + 极细白金微光腰线
    const armor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.068, 0.044), this.inlayMaterial);
    armor.position.set(0, -0.352, -0.49);
    g.add(armor);
    const hairlineGap = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.012, 0.046), this.darkRecessMat);
    hairlineGap.position.set(0, -0.392, -0.49);
    const microSilverLine = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.004, 0.014), this.ambientLedMat);
    microSilverLine.position.set(0, -0.316, -0.468);
    g.add(hairlineGap, microSilverLine);

    // 极简无边框驾驶位数字仪表
    const clFrame = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.112, 0.014), this.screenBezelMat);
    clFrame.position.set(-0.32, -0.242, -0.66);
    const clLip = new THREE.Mesh(new THREE.BoxGeometry(0.392, 0.004, 0.016), this.metalMaterial);
    clLip.position.set(-0.32, -0.299, -0.66);
    const clScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.378, 0.102), this.clusterMat);
    clScreen.position.set(-0.32, -0.242, -0.652);
    g.add(clFrame, clLip, clScreen);

    // 【零车机平板】：极窄嵌入式曜石遥测光刃（高仅 0.056、宽 0.370，约 6.6:1，仅显纯白单色关键遥测）
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(0.088, -0.236, -0.66);
    bladeGroup.rotation.y = -0.1;
    const bladeSlot = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.068, 0.02), this.inlayMaterial);
    const bladeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.382, 0.062, 0.022), this.screenBezelMat);
    const bladeTopHair = new THREE.Mesh(new THREE.BoxGeometry(0.386, 0.003, 0.025), this.metalMaterial);
    bladeTopHair.position.y = 0.032;
    const bladeBotHair = new THREE.Mesh(new THREE.BoxGeometry(0.386, 0.003, 0.025), this.metalMaterial);
    bladeBotHair.position.y = -0.032;
    const bladeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.372, 0.054), this.conceptBladeMat);
    bladeFace.position.z = 0.012;
    bladeGroup.add(bladeSlot, bladeFrame, bladeTopHair, bladeBotHair, bladeFace);
    g.add(bladeGroup);

    // 光刃下方：3 枚精工实心钛金航空控制鳍（雕塑实体操控，彻底告别屏幕菜单）
    const finBank = new THREE.Group();
    finBank.position.set(0.088, -0.278, -0.62);
    finBank.rotation.y = -0.1;
    const finRail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.01, 0.032), this.screenBezelMat);
    finBank.add(finRail);
    [-0.085, 0, 0.085].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.014, 0.026), this.metalMaterial);
      fin.position.set(fx, 0.006, 0.006);
      fin.rotation.x = 0.34;
      finBank.add(fin);
    });
    g.add(finBank);

    // 副驾拉丝铂金极简饰条 + 阴刻车型铭牌（VALKYRIE / ARMOR）
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0.425, -0.236, -0.65);
    plaqueGroup.rotation.y = -0.18;
    const platBar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.014), this.metalMaterial);
    platBar.position.set(0.03, -0.032, -0.002);
    const plaqueBase = new THREE.Mesh(new THREE.BoxGeometry(0.204, 0.048, 0.012), this.screenBezelMat);
    const plaqueEdge = new THREE.Mesh(new THREE.BoxGeometry(0.206, 0.05, 0.008), this.metalMaterial);
    plaqueEdge.position.z = -0.002;
    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.194, 0.04),
      new THREE.MeshBasicMaterial({ map: this.badgeTex })
    );
    plaqueFace.position.z = 0.007;
    plaqueGroup.add(platBar, plaqueEdge, plaqueBase, plaqueFace);
    g.add(plaqueGroup);

    // 哑光钛金极简中央岛台 + 金属精密换挡推杆
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.68), this.lowerDashMaterial);
    bridge.position.set(0.08, -0.55, -0.34);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.6), this.inlayMaterial);
    plate.position.set(0.08, -0.456, -0.35);
    const thBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.15), this.screenBezelMat);
    thBase.position.set(0.05, -0.442, -0.45);
    const thHandle = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.024, 0.032), this.metalMaterial);
    thHandle.position.set(0.05, -0.404, -0.44);
    const flask = new THREE.Mesh(
      new THREE.CylinderGeometry(0.029, 0.029, 0.102, 16),
      new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.22, metalness: 0.92 })
    );
    flask.position.set(0.14, -0.405, -0.31);
    g.add(bridge, plate, thBase, thHandle, flask);

    return g;
  }

  // =========================================================================
  // 四套独立雕塑方向盘系统
  // =========================================================================
  _buildSteeringWheels() {
    this.steeringWheel.position.set(-0.32, -0.275, -0.48);
    this.steeringWheel.rotation.x = -0.32;

    // 1. 现代新能源三幅精致方向盘（带拇指滚轮）
    const evW = new THREE.Group();
    evW.add(new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.022, 16, 44), this.wheelLeatherMat));
    const evHub = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.036, 24), this.dashMaterial);
    evHub.rotation.x = Math.PI / 2;
    const evRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 8, 20), this.metalMaterial);
    evRing.position.z = 0.02;
    const evSpokeH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, 0.018), this.metalMaterial);
    const evSpokeV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.135, 0.018), this.metalMaterial);
    evSpokeV.position.y = -0.078;
    evW.add(evHub, evRing, evSpokeH, evSpokeV);
    [-0.1, 0.1].forEach((rx) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 12), this.screenBezelMat);
      roller.position.set(rx, 0.002, 0.012);
      evW.add(roller);
    });

    // 2. 行政礼宾玫瑰木金辐方向盘
    const luxW = new THREE.Group();
    luxW.add(new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.022, 16, 44), this.wheelLeatherMat));
    const woodRimMat = this.texLib?.sets?.rosewood_veneer_02?.diff
      ? this.texLib.createPBRMaterial('rosewood_veneer_02', 2.4, 1.0, {
          color: 0xffffff,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughness: 0.18,
          metalness: 0.1,
          envMapIntensity: 1.55,
        })
      : this.inlayMaterial;
    const wTop = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.024, 14, 24, 1.15), woodRimMat);
    wTop.rotation.z = Math.PI / 2 - 0.575;
    const wBot = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.024, 14, 24, 0.9), woodRimMat);
    wBot.rotation.z = -Math.PI / 2 - 0.45;
    const lHub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.062, 0.038, 24), this.dashMaterial);
    lHub.rotation.x = Math.PI / 2;
    const lGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.004, 8, 24), this.metalMaterial);
    lGoldRing.position.z = 0.019;
    const lLogo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.042, 18), this.metalMaterial);
    lLogo.rotation.x = Math.PI / 2;
    // 双细条奢华镂空金属辐条
    [-0.012, 0.012].forEach((sy) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.01, 0.016), this.metalMaterial);
      bar.position.y = sy;
      luxW.add(bar);
    });
    [-0.012, 0.012].forEach((sx) => {
      const vbar = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.14, 0.016), this.metalMaterial);
      vbar.position.set(sx, -0.08, 0);
      luxW.add(vbar);
    });
    luxW.add(wTop, wBot, lHub, lGoldRing, lLogo);

    // 3. 超跑平底 D 型 Alcantara 方向盘（12点回正环 + 5颗F1换挡转速灯 + 金属换挡拨片 + 驾驶模式红旋钮）
    const spW = new THREE.Group();
    // 上方与左右 260° 弧形握环 + 底部碳纤维平底直线
    const dArc = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.0235, 16, 36, Math.PI * 1.56), this.wheelLeatherMat);
    dArc.rotation.z = -Math.PI * 0.28;
    const dFlat = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.032, 0.036), this.carbonMat);
    dFlat.position.set(0, -0.148, 0);
    const sHub = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.036, 6), this.carbonMat);
    sHub.rotation.x = Math.PI / 2;
    const sSpokeH = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.028, 0.018), this.carbonMat);
    const sSpokeV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.125, 0.018), this.carbonMat);
    sSpokeV.position.y = -0.075;
    // 12 点钟方向撞色回正环
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.0255, 12, 16, 0.22), this.racingStripeMat);
    stripe.rotation.z = Math.PI / 2 - 0.11;
    // Manettino 驾驶模式红旋钮
    const manettino = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 14), this.racingStripeMat);
    manettino.rotation.x = Math.PI / 2;
    manettino.position.set(0.088, -0.022, 0.016);
    // 5 颗 F1 实时换挡转速 LED
    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.015, 0.018), this.screenBezelMat);
    ledHousing.position.set(0, 0.145, 0.014);
    spW.add(dArc, dFlat, sHub, sSpokeH, sSpokeV, stripe, manettino, ledHousing);
    this.shiftLedMats = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.MeshBasicMaterial({ color: 0x1e293b });
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.007, 0.02), m);
      dot.position.set(-0.032 + i * 0.016, 0.145, 0.016);
      spW.add(dot);
      this.shiftLedMats.push(m);
    }
    // 方向盘后方超大阳极氧化金属换挡拨片
    const padMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.85 });
    [-0.108, 0.108].forEach((px) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.095, 0.008), padMat);
      pad.position.set(px, 0.02, -0.028);
      pad.rotation.z = px < 0 ? 0.16 : -0.16;
      spW.add(pad);
    });

    // 4. 冷钛极简半幅 Yoke 方向盘
    const cyW = new THREE.Group();
    const yokeMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.28, metalness: 0.78 });
    const yokeBot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.026), yokeMat);
    yokeBot.position.set(0, -0.105, 0);
    [-0.155, 0.155].forEach((gx) => {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.168, 0.032), this.wheelLeatherMat);
      grip.position.set(gx, -0.022, 0.004);
      grip.rotation.z = gx < 0 ? 0.1 : -0.1;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.115, 0.036), this.ambientLedMat);
      glow.position.set(gx + (gx < 0 ? 0.015 : -0.015), -0.018, 0.004);
      glow.rotation.z = gx < 0 ? 0.1 : -0.1;
      cyW.add(grip, glow);
    });
    const yHub = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.034, 6), yokeMat);
    yHub.rotation.x = Math.PI / 2;
    const yBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.02), this.metalMaterial);
    yBar.position.set(0, -0.024, -0.004);
    const yCore = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.038), this.ambientLedMat);
    cyW.add(yokeBot, yHub, yBar, yCore);

    this.wheelGroups = {
      modern_ev: evW,
      luxury_salon: luxW,
      supercar_track: spW,
      cyber_bridge: cyW,
    };
    Object.values(this.wheelGroups).forEach((wg) => {
      wg.visible = false;
      this.steeringWheel.add(wg);
    });
    this.group.add(this.steeringWheel);
  }

  _initRainWindshield() {
    // 挡风玻璃左右 A 柱边缘黑色陶瓷黑边（移除上方与传感器黑区以保持顶部视野通透）
    const fritMat = new THREE.MeshBasicMaterial({ color: 0x05070c, transparent: true, opacity: 0.72, depthWrite: false });
    [-0.86, 0.86].forEach((sx) => {
      const sideFrit = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.94), fritMat);
      sideFrit.position.set(sx, 0.13, -0.75);
      sideFrit.rotation.x = 0.24;
      this.group.add(sideFrit);
    });

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);
    // 边缘水雾感（雨刮扇形外圈略浑浊、中间视野相对清透）
    const mist = ctx.createRadialGradient(128, 120, 28, 128, 110, 148);
    mist.addColorStop(0, 'rgba(186, 230, 253, 0.02)');
    mist.addColorStop(0.62, 'rgba(186, 230, 253, 0.08)');
    mist.addColorStop(1, 'rgba(148, 163, 184, 0.22)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 82; i++) {
      const x = (i * 47 + 13) % 256;
      const y = (i * 29 + 7) % 128;
      const len = 7 + (i % 5) * 4;
      const alpha = 0.18 + (i % 4) * 0.08;
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.6, y + len);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = `rgba(240, 249, 255, ${alpha + 0.1})`;
        ctx.beginPath();
        ctx.arc(x - 1.6, y + len, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    this.rainTex = new THREE.CanvasTexture(c);
    this.rainTex.wrapS = THREE.RepeatWrapping;
    this.rainTex.wrapT = THREE.RepeatWrapping;
    this.rainTex.repeat.set(2, 1.5);
    const mat = new THREE.MeshBasicMaterial({ map: this.rainTex, transparent: true, opacity: 0.48, depthWrite: false });
    this.rainOverlay = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.94), mat);
    this.rainOverlay.position.set(0, 0.14, -0.78);
    this.rainOverlay.rotation.x = 0.24;
    this.rainOverlay.visible = false;
    this.group.add(this.rainOverlay);
  }

  _drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _drawDisplays(kmh, gear, fuel, title, distText, isRaining, radioName = '晴空Lo-Fi', hasPassenger = false, turnSignal = 0, blinkOn = false, powerLevel = 0, isCharging = false, lightsOn = false, cruiseActive = false, parkWait = false, hazardLights = false, rangeKmOverride = null, acTemp = 23.5, steerAngle = 0) {
    const prof = this.activeProfile || ARCH_DEFAULTS.modern_ev;
    const themeAccent = prof.uiAccent || '#38bdf8';
    const nowSec = performance.now() * 0.001;
    const rangeKm = rangeKmOverride != null ? rangeKmOverride : Math.round(fuel * 1.15);
    const pct = Math.round(fuel);
    const acVal = typeof acTemp === 'number' ? acTemp : 23.5;
    const hasNav = Boolean(title && title !== '在线听单中' && title !== '城市巡航中' && title !== '巡航待机中');
    const radioOff = !radioName || radioName === '关' || radioName === '关闭' || radioName === '已关闭';

    const state = {
      prof, themeAccent, nowSec, kmh, gear, fuel, pct, rangeKm,
      title, distText, hasNav, isRaining, radioName, radioOff,
      hasPassenger, turnSignal, blinkOn, powerLevel, isCharging,
      lightsOn, cruiseActive, parkWait, hazardLights, acVal, steerAngle,
    };

    // 1. 右侧中控差异化更新（仅家用新能源保留完整车机屏；超跑绘三连机械炮筒表；冷钛绘极窄光刃；超豪华零车机）
    if (prof.arch === 'supercar_track') {
      this._drawSupercarGaugePods(state);
    } else if (prof.arch === 'cyber_bridge') {
      this._drawConceptBlade(this.conceptBladeCtx, this.conceptBladeCanvas.width, this.conceptBladeCanvas.height, state);
      this.conceptBladeTex.needsUpdate = true;
    } else if (prof.arch === 'modern_ev') {
      this._drawModernEvScreen(this.screenCtx, this.screenCanvas.width, this.screenCanvas.height, state);
      this._drawPhoneOrderScreen(state);
      this.screenTex.needsUpdate = true;
    }

    // 2. 驾驶位仪表盘（按四大架构绘制不同表盘风格）
    const cctx = this.clusterCtx;
    const cw = this.clusterCanvas.width;
    const ch = this.clusterCanvas.height;
    cctx.fillStyle = prof.uiBg0 || '#07111f';
    cctx.fillRect(0, 0, cw, ch);

    const ratio = Math.min(1, kmh / 140);
    const leftOn = (turnSignal === -1 || hazardLights) && blinkOn;
    const rightOn = (turnSignal === 1 || hazardLights) && blinkOn;
    const batColor = isCharging ? '#34d399' : fuel < 20 ? '#f87171' : themeAccent;

    if (prof.arch === 'luxury_salon') {
      // 奢华双圆金边机械风格表盘（左：时速表，右：动力储备%）
      const drawDial = (cx, cy, r, valRatio, label, valTxt) => {
        cctx.strokeStyle = 'rgba(253,230,138,0.28)';
        cctx.lineWidth = 4;
        cctx.beginPath(); cctx.arc(cx, cy, r, 0, Math.PI * 2); cctx.stroke();
        cctx.strokeStyle = themeAccent;
        cctx.lineWidth = 7;
        cctx.beginPath(); cctx.arc(cx, cy, r - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * valRatio); cctx.stroke();
        cctx.fillStyle = '#fef9c3';
        cctx.font = 'bold 32px sans-serif';
        cctx.textAlign = 'center';
        cctx.fillText(valTxt, cx, cy + 8);
        cctx.fillStyle = '#cbd5e1';
        cctx.font = 'bold 11px sans-serif';
        cctx.fillText(label, cx, cy + 28);
      };
      drawDial(105, 86, 56, ratio, 'KM/H', String(kmh));
      drawDial(279, 86, 56, Math.max(0, Math.min(1, fuel / 100)), 'POWER', `${pct}%`);
      cctx.fillStyle = '#fbbf24';
      cctx.font = 'bold 24px sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(gear, cw / 2, 92);
    } else if (prof.arch === 'supercar_track') {
      // 超跑 F1 斜切赛道转速条 + 超大居中档位与时速
      const bars = 16;
      const lit = Math.round(ratio * bars);
      for (let i = 0; i < bars; i++) {
        const bx = 34 + i * 20;
        const bh = 16 + i * 1.6;
        cctx.fillStyle = i < lit ? (i > 12 ? '#ef4444' : i > 8 ? '#f59e0b' : themeAccent) : '#1e293b';
        cctx.fillRect(bx, 56 - bh * 0.5, 14, bh);
      }
      cctx.fillStyle = '#ffffff';
      cctx.font = 'bold 52px sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(String(kmh), cw / 2, 126);
      cctx.fillStyle = themeAccent;
      cctx.font = 'bold 28px sans-serif';
      cctx.fillText(gear, 64, 120);
      cctx.fillStyle = '#94a3b8';
      cctx.font = 'bold 16px sans-serif';
      cctx.fillText(`${pct}%`, cw - 62, 118);
    } else if (prof.arch === 'cyber_bridge') {
      // 冷钛极简概念舱：纯白/冷灰线性瑞士风格仪表
      cctx.strokeStyle = 'rgba(148,163,184,0.2)';
      cctx.lineWidth = 4;
      cctx.beginPath(); cctx.moveTo(44, 134); cctx.lineTo(cw - 44, 134); cctx.stroke();
      cctx.strokeStyle = '#f8fafc';
      cctx.lineWidth = 4;
      cctx.beginPath(); cctx.moveTo(44, 134); cctx.lineTo(44 + Math.round((cw - 88) * ratio), 134); cctx.stroke();
      cctx.fillStyle = '#f8fafc';
      cctx.font = '300 54px sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(String(kmh), cw / 2, 102);
      cctx.fillStyle = '#94a3b8';
      cctx.font = 'bold 11px sans-serif';
      cctx.fillText('KM/H', cw / 2, 120);
      cctx.fillStyle = '#e2e8f0';
      cctx.font = 'bold 20px sans-serif';
      cctx.fillText(gear, 64, 96);
      cctx.fillStyle = fuel < 20 && !isCharging ? '#f87171' : '#cbd5e1';
      cctx.font = 'bold 17px sans-serif';
      cctx.fillText(`${pct}%`, cw - 62, 96);
    } else {
      // 现代新能源环弧仪表
      cctx.strokeStyle = '#1e293b';
      cctx.lineWidth = 11;
      cctx.beginPath(); cctx.arc(cw / 2, 108, 68, Math.PI, Math.PI * 2); cctx.stroke();
      cctx.strokeStyle = isCharging ? '#10b981' : themeAccent;
      cctx.lineWidth = 11;
      cctx.beginPath(); cctx.arc(cw / 2, 108, 68, Math.PI, Math.PI + Math.PI * ratio); cctx.stroke();
      cctx.fillStyle = '#ffffff';
      cctx.font = 'bold 46px sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText(String(kmh), cw / 2, 104);
      cctx.fillStyle = '#34d399';
      cctx.font = 'bold 22px sans-serif';
      cctx.fillText(gear, 58, 96);
      cctx.fillStyle = batColor;
      cctx.font = 'bold 18px sans-serif';
      cctx.fillText(`${pct}%`, cw - 58, 96);
      // 底部电驱输出 / 动能回收条
      cctx.fillStyle = '#1e293b';
      cctx.fillRect(82, 130, 220, 9);
      if (powerLevel > 0.05) {
        cctx.fillStyle = themeAccent;
        cctx.fillRect(cw / 2, 130, Math.min(110, Math.round(powerLevel * 110)), 9);
      } else if (powerLevel < -0.05) {
        const wReg = Math.min(110, Math.round(-powerLevel * 110));
        cctx.fillStyle = '#10b981';
        cctx.fillRect(cw / 2 - wReg, 130, wReg, 9);
      }
    }

    // 通用顶部转向灯 & 巡航提示
    cctx.font = 'bold 22px sans-serif';
    cctx.textAlign = 'center';
    cctx.fillStyle = leftOn ? (hazardLights ? '#f59e0b' : '#10b981') : '#1e293b';
    cctx.fillText('◀', 32, 28);
    cctx.fillStyle = rightOn ? (hazardLights ? '#f59e0b' : '#10b981') : '#1e293b';
    cctx.fillText('▶', cw - 32, 28);
    if (cruiseActive) {
      cctx.fillStyle = prof.arch === 'cyber_bridge' ? '#e2e8f0' : '#22d3ee';
      cctx.font = 'bold 12px sans-serif';
      cctx.fillText('CRUISE', cw / 2, 22);
    }
    cctx.textAlign = 'left';
    this.clusterTex.needsUpdate = true;
  }

  // =========================================================================
  // 屏显 A：现代新能源实用网约台（左 56% 车道导航 + 续航条 | 右 44% 紧凑音响/空调/状态）
  // =========================================================================
  _drawModernEvScreen(ctx, w, h, s) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, s.prof.uiBg0 || '#07111f');
    bgGrad.addColorStop(1, s.prof.uiBg1 || '#102138');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 顶部极细冰蓝光条
    const topGlow = ctx.createLinearGradient(0, 0, w, 0);
    topGlow.addColorStop(0, 'rgba(56,189,248,0.1)');
    topGlow.addColorStop(0.5, s.themeAccent);
    topGlow.addColorStop(1, 'rgba(56,189,248,0.1)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, 3);

    // 左侧导航大卡片（x: 16..292, y: 14..242）
    this._drawRoundRect(ctx, 16, 14, 276, 228, 16);
    ctx.fillStyle = '#0a1628';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 导航顶部状态栏
    const navBannerColor = s.isCharging ? 'rgba(16,185,129,0.26)' : s.hasNav ? 'rgba(14,165,233,0.24)' : 'rgba(30,41,59,0.75)';
    this._drawRoundRect(ctx, 24, 22, 260, 44, 10);
    ctx.fillStyle = navBannerColor;
    ctx.fill();

    // 动态转向箭头
    const arrowChar = s.turnSignal === -1 ? '↰' : s.turnSignal === 1 ? '↱' : '↑';
    ctx.fillStyle = s.isCharging ? '#34d399' : '#38bdf8';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(arrowChar, 46, 52);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 14px sans-serif';
    const navLabel = s.isCharging
      ? '超级快充补电中'
      : s.hasNav
      ? String(s.title).slice(0, 11)
      : s.hasPassenger
      ? '护送贵宾 · 舒适领航'
      : '在线听单 · 城市巡航';
    ctx.fillText(navLabel, 66, 42);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(s.hasNav ? `距目标 ${s.distText || '--'}` : s.prof.osTitle.slice(0, 12), 66, 59);

    // 风格化车道与路线导航图区（y: 74..174）
    ctx.save();
    this._drawRoundRect(ctx, 24, 74, 260, 102, 10);
    ctx.clip();
    ctx.fillStyle = '#0d1b30';
    ctx.fillRect(24, 74, 260, 102);

    // 透视车道网格
    ctx.strokeStyle = 'rgba(148,163,184,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(94, 176); ctx.lineTo(132, 74);
    ctx.moveTo(214, 176); ctx.lineTo(176, 74);
    ctx.stroke();

    // 虚线中线（随车速流动）
    const dashOffset = (s.nowSec * (18 + s.kmh * 0.9)) % 24;
    ctx.strokeStyle = 'rgba(148,163,184,0.32)';
    ctx.setLineDash([10, 14]);
    ctx.lineDashOffset = -dashOffset;
    ctx.beginPath();
    ctx.moveTo(154, 176); ctx.lineTo(154, 74);
    ctx.stroke();
    ctx.setLineDash([]);

    // 发光路线轨迹
    ctx.strokeStyle = s.hasPassenger ? '#fb923c' : '#10b981';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(154, 166);
    if (s.turnSignal === -1) {
      ctx.quadraticCurveTo(154, 110, 96, 86);
    } else if (s.turnSignal === 1) {
      ctx.quadraticCurveTo(154, 110, 212, 86);
    } else {
      ctx.lineTo(154, 84);
    }
    ctx.stroke();

    // 本车三角光标
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(154, 146);
    ctx.lineTo(143, 168);
    ctx.lineTo(154, 163);
    ctx.lineTo(165, 168);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 左侧底部：紧凑电驱续航条（y: 184..234）
    const batColor = s.isCharging ? '#34d399' : s.fuel < 20 ? '#f87171' : '#38bdf8';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('预估剩余续航', 28, 198);
    ctx.fillStyle = batColor;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${s.rangeKm} km`, 112, 201);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${s.pct}%`, 280, 200);
    ctx.textAlign = 'left';

    this._drawRoundRect(ctx, 28, 212, 252, 12, 6);
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fill();
    const fillW = Math.max(10, Math.round(252 * Math.max(0, Math.min(1, s.fuel / 100))));
    const batGrad = ctx.createLinearGradient(28, 212, 280, 212);
    if (s.fuel < 20 && !s.isCharging) {
      batGrad.addColorStop(0, '#ef4444'); batGrad.addColorStop(1, '#f87171');
    } else {
      batGrad.addColorStop(0, '#10b981'); batGrad.addColorStop(1, s.themeAccent);
    }
    this._drawRoundRect(ctx, 28, 212, fillW, 12, 6);
    ctx.fillStyle = batGrad;
    ctx.fill();

    // 右侧上卡：紧凑车载音响（x: 304..496, y: 14..116）
    this._drawRoundRect(ctx, 304, 14, 192, 102, 14);
    ctx.fillStyle = 'rgba(30,41,59,0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.18)';
    ctx.stroke();

    ctx.fillStyle = s.themeAccent;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('FM 车载音响', 318, 34);
    ctx.fillStyle = s.radioOff ? '#94a3b8' : '#f8fafc';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(s.radioOff ? '已静音' : s.radioName.slice(0, 8), 318, 60);

    for (let i = 0; i < 8; i++) {
      const wave = s.radioOff ? 0.14 : 0.24 + 0.76 * Math.abs(Math.sin(s.nowSec * (3.0 + (i % 3) * 0.8) + i * 0.7));
      const bh = Math.round(6 + wave * 26);
      const bx = 318 + i * 21;
      ctx.fillStyle = s.radioOff ? '#475569' : i % 2 === 0 ? s.themeAccent : '#34d399';
      this._drawRoundRect(ctx, bx, 102 - bh, 11, bh, 4);
      ctx.fill();
    }

    // 右侧中卡：座舱恒温空调（x: 304..496, y: 126..186）
    this._drawRoundRect(ctx, 304, 126, 192, 60, 14);
    ctx.fillStyle = 'rgba(30,41,59,0.58)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.18)';
    ctx.stroke();

    const isCool = s.acVal <= 21;
    const isWarm = s.acVal >= 25.5;
    const acBg = isCool ? 'rgba(56,189,248,0.22)' : isWarm ? 'rgba(251,146,60,0.22)' : 'rgba(16,185,129,0.2)';
    const acFg = isCool ? '#38bdf8' : isWarm ? '#fb923c' : '#34d399';
    const acLabel = isCool ? 'COOL' : isWarm ? 'WARM' : 'AUTO';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('恒温空调', 318, 146);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText(`${s.acVal.toFixed(1)}°C`, 318, 174);
    this._drawRoundRect(ctx, 424, 145, 58, 24, 12);
    ctx.fillStyle = acBg;
    ctx.fill();
    ctx.fillStyle = acFg;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(acLabel, 453, 161);
    ctx.textAlign = 'left';

    // 右侧底部双状态胶囊：车灯 + 天气/雨刮（y: 196..242）
    this._drawRoundRect(ctx, 304, 196, 92, 46, 12);
    ctx.fillStyle = s.lightsOn ? 'rgba(251,191,36,0.2)' : 'rgba(30,41,59,0.58)';
    ctx.fill();
    ctx.fillStyle = s.lightsOn ? '#fde68a' : '#cbd5e1';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.lightsOn ? '大灯 ON' : '车灯 AUTO', 350, 224);

    this._drawRoundRect(ctx, 404, 196, 92, 46, 12);
    ctx.fillStyle = s.isRaining ? 'rgba(56,189,248,0.24)' : 'rgba(30,41,59,0.58)';
    ctx.fill();
    ctx.fillStyle = s.isRaining ? '#7dd3fc' : '#cbd5e1';
    ctx.fillText(s.isRaining ? '雨刮 AUTO' : '晴朗 24°C', 450, 224);
    ctx.textAlign = 'left';
  }

  // 实用网约台右侧立式磁吸接单手机屏实时渲染（128×256）
  _drawPhoneOrderScreen(s) {
    const phoneSig = `${s.isCharging ? 1 : 0}|${s.hasPassenger ? 1 : 0}|${s.hasNav ? 1 : 0}|${s.title}|${s.distText}|${s.turnSignal}|${s.kmh === 0 ? 0 : 1}`;
    if (phoneSig === this._lastPhoneSig && s.kmh === 0 && !s.isCharging) {
      return;
    }
    this._lastPhoneSig = phoneSig;
    const ctx = this.phoneOrderCtx;
    const w = this.phoneOrderCanvas.width;
    const h = this.phoneOrderCanvas.height;
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(0, 0, w, h);

    // 顶部状态胶囊
    const statusColor = s.isCharging ? '#10b981' : s.hasPassenger ? '#f97316' : '#0ea5e9';
    ctx.fillStyle = statusColor;
    this._drawRoundRect(ctx, 10, 14, w - 20, 32, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.isCharging ? '快充补电中' : s.hasPassenger ? '订单进行中' : '智能听单中', w / 2, 35);

    // 简易网格地图 + 动态导航线
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(28, 56); ctx.lineTo(28, 178);
    ctx.moveTo(w - 28, 56); ctx.lineTo(w - 28, 178);
    ctx.moveTo(10, 114); ctx.lineTo(w - 10, 114);
    ctx.stroke();

    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 170);
    ctx.lineTo(64, 114);
    ctx.lineTo(s.turnSignal === -1 ? 28 : w - 28, 114);
    ctx.lineTo(s.turnSignal === -1 ? 28 : w - 28, 66);
    ctx.stroke();

    // 车辆脉冲点
    const pulse = 5 + Math.sin(s.nowSec * 5) * 1.6;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(64, 152, pulse, 0, Math.PI * 2); ctx.fill();

    // 底部订单距离与目标
    this._drawRoundRect(ctx, 10, 186, w - 20, 58, 10);
    ctx.fillStyle = '#131f33';
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(s.hasNav ? String(s.title).slice(0, 6) : '附近热区', w / 2, 208);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(s.hasNav ? (s.distText || '--') : `${s.kmh} km/h`, w / 2, 232);
    ctx.textAlign = 'left';

    this.phoneOrderTex.needsUpdate = true;
  }

  // =========================================================================
  // 纯血超跑三连机械炮筒表实时绘制（左：TURBO BOOST 增压指针 | 中：1:1 G-FORCE 重心球 | 右：RPM 指针与竞技档位）
  // =========================================================================
  _drawSupercarGaugePods(s) {
    const accent = s.themeAccent || '#ef4444';
    const drawDialBase = (ctx) => {
      ctx.fillStyle = '#090b10';
      ctx.beginPath(); ctx.arc(64, 64, 63, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(64, 64, 59, 0, Math.PI * 2); ctx.stroke();
    };

    // 1. 左炮筒：TURBO BOOST 涡轮增压机械指针表
    {
      const ctx = this.boostGauge.ctx;
      drawDialBase(ctx);
      const boostRatio = Math.max(0.05, Math.min(1, Math.max(0, s.powerLevel) * 0.72 + s.kmh / 210));
      const startA = Math.PI * 0.75;
      const spanA = Math.PI * 1.5;
      for (let i = 0; i <= 12; i++) {
        const a = startA + (i / 12) * spanA;
        const major = i % 3 === 0;
        ctx.strokeStyle = i >= 10 ? '#ef4444' : major ? '#e2e8f0' : 'rgba(148,163,184,0.45)';
        ctx.lineWidth = major ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * (major ? 44 : 49), 64 + Math.sin(a) * (major ? 44 : 49));
        ctx.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55);
        ctx.stroke();
      }
      ctx.strokeStyle = boostRatio > 0.8 ? '#ef4444' : accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(64, 64, 40, startA, startA + spanA * boostRatio);
      ctx.stroke();
      const nAng = startA + spanA * boostRatio;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64 - Math.cos(nAng) * 10, 64 - Math.sin(nAng) * 10);
      ctx.lineTo(64 + Math.cos(nAng) * 44, 64 + Math.sin(nAng) * 44);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(64, 64, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BOOST', 64, 92);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`+${(boostRatio * 2.2).toFixed(1)}`, 64, 110);
      ctx.textAlign = 'left';
      this.boostGauge.tex.needsUpdate = true;
    }

    // 2. 中炮筒：1:1 正圆 G-FORCE 赛道重心仪
    {
      const ctx = this.gForceGauge.ctx;
      drawDialBase(ctx);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(64, 60, 42, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(64, 60, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, 60); ctx.lineTo(106, 60);
      ctx.moveTo(64, 18); ctx.lineTo(64, 102);
      ctx.stroke();

      const speedFactor = Math.min(1, s.kmh / 70);
      const latG = Math.max(-1, Math.min(1, -s.steerAngle * 2.4 * (0.25 + speedFactor)));
      const lonG = Math.max(-1, Math.min(1, -s.powerLevel * 0.85));
      const gx = 64 + latG * 34;
      const gy = 60 + lonG * 34;
      const totalG = Math.min(1.6, Math.hypot(latG, lonG) * 1.15);

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(64, 60); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(gx, gy, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${totalG.toFixed(2)} G`, 64, 115);
      ctx.textAlign = 'left';
      this.gForceGauge.tex.needsUpdate = true;
    }

    // 3. 右炮筒：RPM 机械转速指针 + 居中超大竞技档位
    {
      const ctx = this.rpmGauge.ctx;
      drawDialBase(ctx);
      const rpmRatio = Math.max(0.08, Math.min(1, (s.kmh / 135) * 0.82 + Math.max(0, s.powerLevel) * 0.28));
      const startA = Math.PI * 0.75;
      const spanA = Math.PI * 1.5;
      for (let i = 0; i <= 16; i++) {
        const a = startA + (i / 16) * spanA;
        const major = i % 2 === 0;
        ctx.strokeStyle = i >= 13 ? '#ef4444' : major ? '#f8fafc' : 'rgba(148,163,184,0.4)';
        ctx.lineWidth = major ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.moveTo(64 + Math.cos(a) * (major ? 45 : 50), 64 + Math.sin(a) * (major ? 45 : 50));
        ctx.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56);
        ctx.stroke();
      }
      const nAng = startA + spanA * rpmRatio;
      ctx.strokeStyle = rpmRatio > 0.82 ? '#ef4444' : accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(nAng) * 26, 64 + Math.sin(nAng) * 26);
      ctx.lineTo(64 + Math.cos(nAng) * 48, 64 + Math.sin(nAng) * 48);
      ctx.stroke();

      const sportGear = s.gear === 'D'
        ? `M${Math.min(6, Math.max(1, Math.ceil((s.kmh + 1) / 26)))}`
        : s.gear;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sportGear, 64, 74);
      ctx.fillStyle = accent;
      ctx.font = 'bold 10px monospace';
      ctx.fillText('RPM ×1000', 64, 96);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`${Math.round(88 + rpmRatio * 24)}°C`, 64, 113);
      ctx.textAlign = 'left';
      this.rpmGauge.tex.needsUpdate = true;
    }
  }

  // =========================================================================
  // 冷钛极简概念舱：极窄嵌入式曜石遥测光刃（768×112 单色瑞士排版，非车机平板）
  // =========================================================================
  _drawConceptBlade(ctx, w, h, s) {
    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(226,232,240,0.45)';
    ctx.fillRect(0, 0, w, 2);

    // 1. 左侧：OUTPUT 瞬时电驱出力条（x: 20..226）
    const pwrPct = Math.round(Math.max(0, Math.min(1, Math.abs(s.powerLevel) * 0.72 + s.kmh / 180)) * 100);
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('OUTPUT', 22, 36);
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`${pwrPct}%`, 224, 38);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(22, 54, 202, 12);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(22, 54, Math.max(8, Math.round(202 * (pwrPct / 100))), 12);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(s.cruiseActive ? 'CRUISE LOCK' : 'TITANIUM DRIVE', 22, 92);

    // 竖向冷银分隔线
    ctx.strokeStyle = 'rgba(226,232,240,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(250, 20); ctx.lineTo(250, h - 20);
    ctx.moveTo(548, 20); ctx.lineTo(548, h - 20);
    ctx.stroke();

    // 2. 中段：极简转向箭头 + 导航距离 / 时速档位（x: 270..532）
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (s.turnSignal === -1) {
      ctx.moveTo(306, 78); ctx.lineTo(306, 44); ctx.lineTo(278, 44);
      ctx.moveTo(289, 34); ctx.lineTo(278, 44); ctx.lineTo(289, 54);
    } else if (s.turnSignal === 1) {
      ctx.moveTo(286, 78); ctx.lineTo(286, 44); ctx.lineTo(314, 44);
      ctx.moveTo(303, 34); ctx.lineTo(314, 44); ctx.lineTo(303, 54);
    } else {
      ctx.moveTo(296, 80); ctx.lineTo(296, 32);
      ctx.moveTo(282, 46); ctx.lineTo(296, 32); ctx.lineTo(310, 46);
    }
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '300 40px sans-serif';
    ctx.fillText(s.hasNav ? (s.distText || '--') : `${s.kmh}`, 336, 64);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(s.isCharging ? 'CHARGING' : s.hasNav ? String(s.title).slice(0, 10) : `GEAR ${s.gear}  ·  KM/H`, 338, 92);

    // 3. 右侧：极简续航百分比与里程（x: 568..748）
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('RANGE', 570, 36);
    ctx.fillStyle = s.fuel < 20 && !s.isCharging ? '#f87171' : '#f8fafc';
    ctx.font = '300 36px sans-serif';
    ctx.fillText(`${s.pct}%`, 570, 76);
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`${s.rangeKm} km`, 746, 74);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(570, 88, 176, 5);
    ctx.fillStyle = s.fuel < 20 && !s.isCharging ? '#f87171' : '#e2e8f0';
    ctx.fillRect(570, 88, Math.max(8, Math.round(176 * Math.max(0, Math.min(1, s.fuel / 100)))), 5);
  }

  // 绘制超跑 / 冷钛概念舱副驾专属铭牌（仅切车时调用，零每帧开销）
  _drawPassengerBadge(prof) {
    const ctx = this.badgeCtx;
    const w = this.badgeCanvas.width;
    const h = this.badgeCanvas.height;
    const text = prof.badgeText || 'GT';

    if (prof.arch === 'cyber_bridge') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#14171d');
      g.addColorStop(0.5, '#1f242d');
      g.addColorStop(1, '#111419');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(226,232,240,0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, w / 2, 40);
    } else {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#111318');
      g.addColorStop(1, '#1c1f26');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // 左侧撞色赛道斜条
      ctx.fillStyle = prof.uiAccent || '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(22, 0); ctx.lineTo(12, h); ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic bold 25px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, w / 2 + 6, 42);
    }
    ctx.textAlign = 'left';
    this.badgeTex.needsUpdate = true;
  }

  setStyle(hoodColor, trimColor, visualKit = 'standard', interiorTheme = 'light', carId = null) {
    if (this.hoodMaterial) this.hoodMaterial.color.setHex(hoodColor);

    const override = carId && CAR_INTERIOR_OVERRIDES[carId] ? CAR_INTERIOR_OVERRIDES[carId] : {};
    const themeKey = typeof interiorTheme === 'string' ? interiorTheme : 'light';
    const archKey = override.arch || THEME_TO_ARCH[themeKey] || 'modern_ev';
    const prof = { ...ARCH_DEFAULTS[archKey], ...override };
    if (interiorTheme && typeof interiorTheme === 'object') {
      if (interiorTheme.dash != null) prof.dashColor = interiorTheme.dash;
      if (interiorTheme.wheel != null) prof.wheelColor = interiorTheme.wheel;
      if (interiorTheme.led != null) prof.ledColor = interiorTheme.led;
    }
    this.activeProfile = prof;

    // 1. 切换四大独立 3D 座舱架构与对应方向盘
    Object.entries(this.archGroups).forEach(([k, grp]) => {
      grp.visible = k === prof.arch;
    });
    Object.entries(this.wheelGroups).forEach(([k, grp]) => {
      grp.visible = k === prof.arch;
    });

    // 2. 切换按长宽比精确平铺的 1K PBR（皮革 / 翻毛皮 / 玫瑰木 / 胡桃木）与程序化材质
    const useAlcantara = Boolean(prof.alcantara) && Boolean(this.texLib?.sets?.velour_velvet?.diff);
    if (this.dashMaterial) {
      const tiled = useAlcantara
        ? this._getTiledPBRSet('velour_velvet', 5, 2.5)
        : this._getTiledPBRSet('leather_white', 4, 2);
      if (tiled) {
        this.dashMaterial.map = tiled.map;
        this.dashMaterial.normalMap = tiled.normalMap;
        this.dashMaterial.roughnessMap = tiled.roughnessMap;
        this.dashMaterial.roughness = useAlcantara ? 0.92 : 0.74;
      }
      this.dashMaterial.color.setHex(prof.dashColor);
      this.dashMaterial.needsUpdate = true;
    }
    if (this.lowerDashMaterial) this.lowerDashMaterial.color.setHex(prof.lowerDashColor ?? prof.dashColor);
    if (this.quiltedDoorMat) this.quiltedDoorMat.color.setHex(prof.dashColor);
    if (this.trimMaterial) this.trimMaterial.color.setHex(prof.trimColor ?? trimColor);

    if (this.wheelLeatherMat) {
      const wtiled = useAlcantara
        ? this._getTiledPBRSet('velour_velvet', 4, 4)
        : this._getTiledPBRSet('fabric_leather_02', 3, 3);
      if (wtiled) {
        this.wheelLeatherMat.map = wtiled.map;
        this.wheelLeatherMat.normalMap = wtiled.normalMap;
        this.wheelLeatherMat.roughnessMap = wtiled.roughnessMap;
        this.wheelLeatherMat.roughness = useAlcantara ? 0.88 : 0.52;
      }
      this.wheelLeatherMat.color.setHex(prof.wheelColor);
      this.wheelLeatherMat.needsUpdate = true;
    }

    if (this.metalMaterial) {
      this.metalMaterial.color.setHex(prof.metalColor);
      this.metalMaterial.roughness = prof.metalRoughness;
      this.metalMaterial.metalness = prof.metalness;
    }
    if (this.stitchMaterial) this.stitchMaterial.color.setHex(prof.stitchColor);
    if (this.racingStripeMat && prof.stripeColor != null) {
      this.racingStripeMat.color.setHex(prof.stripeColor);
    }

    if (this.inlayMaterial) {
      const rosewoodTiled = prof.inlayMode === 'rosewood_pbr' ? this._getTiledPBRSet('rosewood_veneer_02', 4.5, 0.7) : null;
      const walnutTiled = prof.inlayMode === 'walnut_pbr' ? this._getTiledPBRSet('walnut_veneer', 4.5, 0.7) : null;
      if (rosewoodTiled) {
        this.inlayMaterial.map = rosewoodTiled.map;
        this.inlayMaterial.normalMap = rosewoodTiled.normalMap;
        this.inlayMaterial.roughnessMap = rosewoodTiled.roughnessMap;
        this.inlayMaterial.color.setHex(0xffffff);
        this.inlayMaterial.roughness = 0.18;
        this.inlayMaterial.metalness = 0.1;
      } else if (walnutTiled) {
        this.inlayMaterial.map = walnutTiled.map;
        this.inlayMaterial.normalMap = walnutTiled.normalMap;
        this.inlayMaterial.roughnessMap = walnutTiled.roughnessMap;
        this.inlayMaterial.color.setHex(prof.inlayColor ?? 0xf5e6d3);
        this.inlayMaterial.roughness = 0.42;
        this.inlayMaterial.metalness = 0.08;
      } else if (prof.inlayMode === 'carbon') {
        this.inlayMaterial.map = this.procTex.carbon;
        this.inlayMaterial.normalMap = null;
        this.inlayMaterial.roughnessMap = null;
        this.inlayMaterial.color.setHex(0xffffff);
        this.inlayMaterial.roughness = 0.22;
        this.inlayMaterial.metalness = 0.42;
      } else {
        this.inlayMaterial.map = this.procTex.brushed;
        this.inlayMaterial.normalMap = null;
        this.inlayMaterial.roughnessMap = null;
        this.inlayMaterial.color.setHex(prof.inlayColor ?? 0xe2e8f0);
        this.inlayMaterial.roughness = 0.24;
        this.inlayMaterial.metalness = 0.82;
      }
      this.inlayMaterial.needsUpdate = true;
    }

    this.baseAmbientHex = prof.ledColor;
    if (this.cabinLight) {
      this.cabinLight.color.setHex(prof.cabinLightColor ?? 0xe0f2fe);
    }
    if (this.starlightMesh) this.starlightMesh.visible = prof.arch === 'luxury_salon';

    // 3. 后视镜挂件切换
    Object.entries(this.charmGroups).forEach(([k, grp]) => {
      grp.visible = k === prof.charm;
    });

    // 4. 引擎盖套件切换
    if (this.sportHoodKit) this.sportHoodKit.visible = visualKit === 'sport' || visualKit === 'supercar';
    if (this.cyberHoodKit) this.cyberHoodKit.visible = visualKit === 'cyber';
    if (this.luxuryHoodKit) this.luxuryHoodKit.visible = visualKit === 'luxury' || visualKit === 'flagship';

    // 5. 重绘副驾车型专属铭牌（超跑 & 冷钛极简舱）
    if (prof.arch === 'supercar_track' || prof.arch === 'cyber_bridge') {
      this._drawPassengerBadge(prof);
    }

    this._lastScreenUpdate = 0;
    this._lastDisplaySig = '';
    this._lastPhoneSig = '';
    this._lastClockMin = -1;
    this._drawAuxiliaryMeters(prof.arch, 0, 'P', '--', 0, 10.17);
  }

  // 实时绘制动态附属仪表（行政同步石英钟）
  _drawAuxiliaryMeters(arch, kmh, gear, distText, powerLevel, gameHour = 10.17) {
    if (arch === 'luxury_salon') {
      const curMin = Math.floor(gameHour * 60);
      if (curMin === this._lastClockMin) return;
      this._lastClockMin = curMin;
      const ctx = this.clockCtx;
      const cx = 64;
      const cy = 64;
      ctx.fillStyle = '#0c111d';
      ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, 57, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 40 : 46;
        ctx.strokeStyle = i % 3 === 0 ? '#fde68a' : '#94a3b8';
        ctx.lineWidth = i % 3 === 0 ? 3 : 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * 53, cy + Math.sin(a) * 53);
        ctx.stroke();
      }
      const hrs = gameHour % 12;
      const mins = (gameHour - Math.floor(gameHour)) * 60;
      const hAng = (hrs / 12) * Math.PI * 2 - Math.PI / 2;
      const mAng = (mins / 60) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * 28, cy + Math.sin(hAng) * 28); ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * 41, cy + Math.sin(mAng) * 41); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      this.clockTex.needsUpdate = true;
    }
  }

  update(steerAngle, speed, dt, info = {}) {
    const targetWheelRot = steerAngle * 3.8;
    this.steeringWheel.rotation.z += (targetWheelRot - this.steeringWheel.rotation.z) * Math.min(1, dt * 12);

    // 左侧转向灯拨杆随左右转向真实上下拨动
    if (this.leftStalk) {
      const targetStalkZ = (info.turnSignal || 0) * -0.18;
      this.leftStalk.rotation.z += (targetStalkZ - this.leftStalk.rotation.z) * Math.min(1, dt * 14);
    }

    const targetSwing = -steerAngle * 0.45 + Math.sin(performance.now() * 0.003) * 0.03;
    this.charmPivot.rotation.z += (targetSwing - this.charmPivot.rotation.z) * Math.min(1, dt * 6);
    this.charmPivot.rotation.x = Math.min(0.18, Math.abs(speed) * 0.004);
    if (this.charmGroups.cyber?.visible) {
      this.charmGroups.cyber.rotation.y += dt * 1.1;
    }

    // 超跑方向盘 5 颗换挡灯 + 战斗条屏上方 15 段贯穿式动态 LED 转速灯带
    if (this.archGroups.supercar_track?.visible) {
      const kmh = Math.abs(speed) * 3.6;
      if (this.shiftLedMats.length === 5) {
        const litCount = kmh < 18 ? 0 : Math.min(5, Math.ceil((kmh - 10) / 22));
        const palette = [0x22c55e, 0x22c55e, 0xfacc15, 0xf97316, 0xef4444];
        for (let i = 0; i < 5; i++) {
          this.shiftLedMats[i].color.setHex(i < litCount ? palette[i] : 0x1e293b);
        }
      }
      if (this.dashRpmLedMats.length > 0) {
        const total = this.dashRpmLedMats.length;
        const rpmRatio = Math.min(1, (kmh / 130) * 0.85 + (info.isAccelerating ? 0.22 : 0));
        const litDash = kmh < 5 && !info.isAccelerating ? 2 : Math.min(total, Math.max(2, Math.round(rpmRatio * total)));
        const redlineBlink = litDash >= total - 1 && Math.floor(performance.now() / 110) % 2 === 0;
        for (let i = 0; i < total; i++) {
          let hex = 0x181c24;
          if (redlineBlink) {
            hex = 0xef4444;
          } else if (i < litDash) {
            hex = (kmh < 5 && !info.isAccelerating) ? 0x16a34a : (i < 7 ? 0x22c55e : i < 11 ? 0xf59e0b : 0xef4444);
          }
          this.dashRpmLedMats[i].color.setHex(hex);
        }
      }
    }

    // 傍晚/夜间座舱内部氛围补光自动微提亮，突显高光与皮革质感
    if (this.cabinLight) {
      const tgtInt = info.isDusk ? 1.65 : 1.15;
      this.cabinLight.intensity += (tgtInt - this.cabinLight.intensity) * Math.min(1, dt * 4);
    }

    const isRaining = !!info.isRaining;
    if (this.rainOverlay) {
      this.rainOverlay.visible = isRaining;
      if (isRaining && this.rainTex) {
        this.rainTex.offset.y += dt * 0.45;
      }
    }
    if (this.ambientLedMat) {
      const isConcept = this.activeProfile?.arch === 'cyber_bridge';
      const targetLed = info.isCharging
        ? 0x10b981
        : info.hazardLights && info.blinkOn
        ? 0xf59e0b
        : info.hasPassenger && !isConcept
        ? 0xfb923c
        : this.baseAmbientHex || (info.isDusk ? 0x38bdf8 : 0x7dd3fc);
      this.ambientLedMat.color.setHex(targetLed);
      this.ambientLedMat.opacity = info.isDusk ? 0.96 : 0.78;
    }
    if (isRaining) {
      this.wiperPhase += dt * 4.2;
      const sweep = 0.08 + (Math.sin(this.wiperPhase) * 0.5 + 0.5) * 1.18;
      this.leftWiper.rotation.z = sweep;
      this.rightWiper.rotation.z = sweep;
    } else {
      this.leftWiper.rotation.z += (0.08 - this.leftWiper.rotation.z) * Math.min(1, dt * 6);
      this.rightWiper.rotation.z += (0.08 - this.rightWiper.rotation.z) * Math.min(1, dt * 6);
    }

    const now = performance.now();
    const screenInterval = info.lowPerf ? 240 : 130;
    if (now - this._lastScreenUpdate > screenInterval) {
      this._lastScreenUpdate = now;
      const kmh = Math.round(Math.abs(speed) * 3.6);
      const gear = Math.abs(speed) < 0.3 ? 'P' : speed > 0 ? 'D' : 'R';
      const powerLevel = info.isAccelerating
        ? Math.min(1, 0.35 + kmh / 90)
        : info.isBraking && kmh > 3
        ? -0.85
        : kmh > 8
        ? -0.25
        : 0;
      const navTitle = info.navTitle || '城市巡航中';
      const navDist = info.navDist || '--';
      const radioName = info.radioName || '晴空Lo-Fi';
      const sig = `${this.activeProfile?.arch || 'modern_ev'}|${kmh}|${gear}|${Math.round(info.fuel ?? 100)}|${navTitle}|${navDist}|${isRaining ? 1 : 0}|${radioName}|${info.hasPassenger ? 1 : 0}|${info.turnSignal || 0}|${info.blinkOn ? 1 : 0}|${Math.round(powerLevel * 10)}|${info.isCharging ? 1 : 0}|${info.lightsOn ? 1 : 0}|${info.cruiseActive ? 1 : 0}|${info.parkWait ? 1 : 0}|${info.hazardLights ? 1 : 0}|${info.acTemp ?? 23.5}|${Math.round(steerAngle * 10)}`;
      const unchangedAtRest = kmh === 0 && sig === this._lastDisplaySig && !info.isCharging;
      if (!unchangedAtRest) {
        this._lastDisplaySig = sig;
        this._drawDisplays(
          kmh,
          gear,
          info.fuel ?? 100,
          navTitle,
          navDist,
          isRaining,
          radioName,
          Boolean(info.hasPassenger),
          info.turnSignal || 0,
          Boolean(info.blinkOn),
          powerLevel,
          Boolean(info.isCharging),
          Boolean(info.lightsOn),
          Boolean(info.cruiseActive),
          Boolean(info.parkWait),
          Boolean(info.hazardLights),
          info.rangeKm ?? Math.round((info.fuel ?? 100) * 1.15),
          info.acTemp ?? 23.5,
          steerAngle
        );
      }
      this._drawAuxiliaryMeters(
        this.activeProfile?.arch || 'modern_ev',
        kmh,
        gear,
        navDist,
        powerLevel,
        info.gameHour ?? 10.17
      );
    }
  }
}
