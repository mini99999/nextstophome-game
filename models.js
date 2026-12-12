import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

THREE.Cache.enabled = true;

const MODEL_MANIFEST = [
  // 骨骼蒙皮现代都市人物（Quaternius CC0）
  { key: 'man_casual', url: './assets/models/characters/man_casual.glb', isChar: true, isFemale: false },
  { key: 'man_casual2', url: './assets/models/characters/man_casual2.glb', isChar: true, isFemale: false },
  { key: 'man_suit', url: './assets/models/characters/man_suit.glb', isChar: true, isFemale: false },
  { key: 'man_beach', url: './assets/models/characters/man_beach.glb', isChar: true, isFemale: false },
  { key: 'woman_casual', url: './assets/models/characters/woman_casual.glb', isChar: true, isFemale: true },
  { key: 'woman_formal', url: './assets/models/characters/woman_formal.glb', isChar: true, isFemale: true },
  { key: 'woman_suit', url: './assets/models/characters/woman_suit.glb', isChar: true, isFemale: true },
  { key: 'woman_worker', url: './assets/models/characters/woman_worker.glb', isChar: true, isFemale: true },

  // 真实 3D 流线汽车模型库（Kenney CC0）
  { key: 'car_hatchback', url: './assets/models/cars/hatchback.glb', isCar: true },
  { key: 'car_suv', url: './assets/models/cars/suv.glb', isCar: true },
  { key: 'car_sedan_sports', url: './assets/models/cars/sedan_sports.glb', isCar: true },
  { key: 'car_sedan', url: './assets/models/cars/sedan.glb', isCar: true },
  { key: 'car_suv_luxury', url: './assets/models/cars/suv_luxury.glb', isCar: true },
  { key: 'car_taxi', url: './assets/models/cars/taxi.glb', isCar: true },
  { key: 'car_delivery', url: './assets/models/cars/delivery.glb', isCar: true },
  { key: 'car_police', url: './assets/models/cars/police.glb', isCar: true },
  { key: 'car_ambulance', url: './assets/models/cars/ambulance.glb', isCar: true },

  // 立体城市建筑、街铺骑楼与花园洋房别墅（Kenney + Quaternius CC0）
  { key: 'sky_a', url: './assets/models/buildings/sky_a.glb' },
  { key: 'sky_b', url: './assets/models/buildings/sky_b.glb' },
  { key: 'sky_c', url: './assets/models/buildings/sky_c.glb' },
  { key: 'sky_d', url: './assets/models/buildings/sky_d.glb' },
  { key: 'villa_a', url: './assets/models/buildings/villa_a.glb' },
  { key: 'villa_d', url: './assets/models/buildings/villa_d.glb' },
  { key: 'villa_h', url: './assets/models/buildings/villa_h.glb' },
  { key: 'villa_m', url: './assets/models/buildings/villa_m.glb' },
  { key: 'shop_balcony', url: './assets/models/buildings/shop_balcony.glb' },
  { key: 'shop_sign', url: './assets/models/buildings/shop_sign.glb' },
  { key: 'apt_4story', url: './assets/models/buildings/apt_4story.glb' },
  { key: 'apt_6story', url: './assets/models/buildings/apt_6story.glb' },

  // KayKit City Builder Bits 单图集风格化街区建筑与街景道具（CC0）
  { key: 'kk_bldg_a', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_A_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_b', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_B_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_c', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_C_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_d', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_D_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_e', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_E_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_f', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_F_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_g', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_G_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bldg_h', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/building_H_withoutBase.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bush', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/bush.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_bench', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/bench.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_hydrant', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/firehydrant.gltf', atlasGroup: 'kk_city' },
  { key: 'kk_trash_a', url: './assets/models/kaykit_city/addons/kaykit_city_builder_bits/Assets/gltf/trash_A.gltf', atlasGroup: 'kk_city' },

  // KayKit Forest Nature Pack 单图集风格化乔木、灌木与园林景观石（CC0，精选 260KB）
  { key: 'kk_tree_1', url: './assets/models/kaykit_nature/Tree_1_C_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_tree_2', url: './assets/models/kaykit_nature/Tree_2_C_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_tree_3', url: './assets/models/kaykit_nature/Tree_2_E_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_tree_4', url: './assets/models/kaykit_nature/Tree_3_A_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_tree_5', url: './assets/models/kaykit_nature/Tree_3_B_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_tree_6', url: './assets/models/kaykit_nature/Tree_4_A_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_nat_bush_1', url: './assets/models/kaykit_nature/Bush_1_A_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_nat_bush_2', url: './assets/models/kaykit_nature/Bush_2_A_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_nat_bush_3', url: './assets/models/kaykit_nature/Bush_3_C_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_rock_1', url: './assets/models/kaykit_nature/Rock_1_A_Color1.gltf', atlasGroup: 'kk_nature' },
  { key: 'kk_rock_2', url: './assets/models/kaykit_nature/Rock_2_A_Color1.gltf', atlasGroup: 'kk_nature' },

  // 自然分枝乔木、椰子树、灌木与花丛（Quaternius CC0）
  { key: 'tree_1', url: './assets/models/nature/tree_1.glb', smoothNormals: true },
  { key: 'tree_2', url: './assets/models/nature/tree_2.glb', smoothNormals: true },
  { key: 'birch_1', url: './assets/models/nature/birch_1.glb', smoothNormals: true },
  { key: 'palm_1', url: './assets/models/nature/palm_1.glb', smoothNormals: true },
  { key: 'palm_2', url: './assets/models/nature/palm_2.glb', smoothNormals: true },
  { key: 'bush_1', url: './assets/models/nature/bush_1.glb', smoothNormals: true },
  { key: 'flowers', url: './assets/models/nature/flowers.glb' },

  // 街道路灯、信号灯、长椅、遮阳伞与海湾游艇邮轮
  { key: 'streetlight_single', url: './assets/models/props/streetlight_single.glb' },
  { key: 'streetlight_double', url: './assets/models/props/streetlight_double.glb' },
  { key: 'traffic_light', url: './assets/models/props/traffic_light.glb' },
  { key: 'bench', url: './assets/models/props/bench.glb' },
  { key: 'parasol', url: './assets/models/props/parasol.glb', smoothNormals: true },
  { key: 'boat_sail', url: './assets/models/props/boat_sail.glb', smoothNormals: true },
  { key: 'boat_speed', url: './assets/models/props/boat_speed.glb', smoothNormals: true },
  { key: 'cruise_ship', url: './assets/models/props/cruise_ship.glb' },
];

export const CHARACTER_KEYS = [
  'man_casual',
  'woman_casual',
  'man_suit',
  'woman_formal',
  'man_casual2',
  'woman_suit',
  'man_beach',
  'woman_worker',
];

// Three.js GLTFLoader 的 sanitizeNodeName 会去掉骨骼名里的 '.'（如 'UpperArm.L' 变成 'UpperArmL'）
// 此处做双向兼容映射，确保 100% 绑定每一根骨骼，彻底消灭 T-Pose！
const BONE_NAME_ALIASES = {
  Hips: 'Hips',
  Torso: 'Torso',
  Head: 'Head',
  'Shoulder.L': 'Shoulder.L',
  ShoulderL: 'Shoulder.L',
  'UpperArm.L': 'UpperArm.L',
  UpperArmL: 'UpperArm.L',
  'LowerArm.L': 'LowerArm.L',
  LowerArmL: 'LowerArm.L',
  'Shoulder.R': 'Shoulder.R',
  ShoulderR: 'Shoulder.R',
  'UpperArm.R': 'UpperArm.R',
  UpperArmR: 'UpperArm.R',
  'LowerArm.R': 'LowerArm.R',
  LowerArmR: 'LowerArm.R',
  'UpperLeg.L': 'UpperLeg.L',
  UpperLegL: 'UpperLeg.L',
  'LowerLeg.L': 'LowerLeg.L',
  LowerLegL: 'LowerLeg.L',
  'UpperLeg.R': 'UpperLeg.R',
  UpperLegR: 'UpperLeg.R',
  'LowerLeg.R': 'LowerLeg.R',
  LowerLegR: 'LowerLeg.R',
};

// 原地平滑折痕法线（不改变顶点索引与蒙皮权重，消除人物裙装/皮肤与车身的低多边形棱角感）
function smoothGeometryNormalsInPlace(geometry, creaseCos = 0.52) {
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  if (!pos || !norm || pos.count > 12000) return;

  const buckets = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
    let list = buckets.get(key);
    if (!list) {
      list = [];
      buckets.set(key, list);
    }
    list.push(i);
  }

  const out = new Float32Array(norm.count * 3);
  for (const indices of buckets.values()) {
    if (indices.length === 1) {
      const idx = indices[0];
      out[idx * 3] = norm.getX(idx);
      out[idx * 3 + 1] = norm.getY(idx);
      out[idx * 3 + 2] = norm.getZ(idx);
      continue;
    }
    for (let a = 0; a < indices.length; a++) {
      const i = indices[a];
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);
      let sx = nx;
      let sy = ny;
      let sz = nz;
      for (let b = 0; b < indices.length; b++) {
        if (a === b) continue;
        const j = indices[b];
        const ox = norm.getX(j);
        const oy = norm.getY(j);
        const oz = norm.getZ(j);
        if (nx * ox + ny * oy + nz * oz > creaseCos) {
          sx += ox;
          sy += oy;
          sz += oz;
        }
      }
      const len = Math.hypot(sx, sy, sz) || 1;
      out[i * 3] = sx / len;
      out[i * 3 + 1] = sy / len;
      out[i * 3 + 2] = sz / len;
    }
  }
  geometry.setAttribute('normal', new THREE.BufferAttribute(out, 3));
}

const _qX = new THREE.Quaternion();
const _qZ = new THREE.Quaternion();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);

let _activeModelLibrary = null;
export function getActiveModelLibrary() {
  return _activeModelLibrary || globalThis.__AGY_ACTIVE_MODEL_LIB || null;
}

export class ModelLibrary {
  constructor(isMobile = false) {
    this.isMobile = Boolean(isMobile);
    this.maxAniso = this.isMobile ? 2 : 4;
    this.loader = new GLTFLoader();
    this.entries = {};
    this.carPaintMatCache = new Map();
    this.tintedMatCache = new Map();
    this.sharedAtlasTextures = new Map();
    this.singleMeshTemplateCache = new Map();
    this.contactShadowMat = null;
    this.contactShadowGeo = null;
    _activeModelLibrary = this;
    globalThis.__AGY_ACTIVE_MODEL_LIB = this;
  }

  getContactShadowMaterial() {
    return this._getContactShadowMaterial();
  }

  _getContactShadowGeometry() {
    if (!this.contactShadowGeo) {
      this.contactShadowGeo = new THREE.PlaneGeometry(1, 1);
    }
    return this.contactShadowGeo;
  }

  _getContactShadowMaterial() {
    if (this.contactShadowMat) return this.contactShadowMat;
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
    grad.addColorStop(0.58, 'rgba(15, 23, 42, 0.34)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    this.contactShadowMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
    });
    return this.contactShadowMat;
  }

  async loadAll(onProgress = null) {
    let loaded = 0;
    const total = MODEL_MANIFEST.length;

    const loadOne = async (item) => {
      try {
        const gltf = await this.loader.loadAsync(item.url);
        const root = gltf.scene;
        root.updateMatrixWorld(true);

        const smoothedGeos = new Set();
        root.traverse((obj) => {
          if (obj.isMesh) {
            if ((item.isChar || item.isCar || item.smoothNormals) && obj.geometry && !smoothedGeos.has(obj.geometry)) {
              smoothedGeos.add(obj.geometry);
              smoothGeometryNormalsInPlace(obj.geometry, item.isCar ? 0.68 : 0.42);
            }
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if (m.map) {
                  if (item.atlasGroup) {
                    const cachedAtlas = this.sharedAtlasTextures.get(item.atlasGroup);
                    if (cachedAtlas && cachedAtlas !== m.map) {
                      m.map.dispose();
                      m.map = cachedAtlas;
                    } else if (!cachedAtlas) {
                      m.map.colorSpace = THREE.SRGBColorSpace;
                      m.map.generateMipmaps = true;
                      m.map.minFilter = THREE.LinearMipmapLinearFilter;
                      m.map.magFilter = THREE.LinearFilter;
                      m.map.anisotropy = this.maxAniso;
                      m.map.needsUpdate = true;
                      this.sharedAtlasTextures.set(item.atlasGroup, m.map);
                    }
                  } else {
                    m.map.colorSpace = THREE.SRGBColorSpace;
                    m.map.generateMipmaps = true;
                    m.map.minFilter = THREE.LinearMipmapLinearFilter;
                    m.map.magFilter = THREE.LinearFilter;
                    m.map.anisotropy = this.maxAniso;
                    m.map.needsUpdate = true;
                  }
                }
                if (m.isMeshStandardMaterial) {
                  if (item.isChar) {
                    m.envMapIntensity = 0.45;
                    m.roughness = Math.max(0.62, m.roughness ?? 0.72);
                    m.metalness = 0.0;
                  } else if (item.isCar) {
                    m.envMapIntensity = 1.25;
                  } else {
                    // 适度压低建筑与树木环境光反射，避免晴空下泛白过曝
                    m.envMapIntensity = 0.52;
                    m.roughness = Math.max(0.58, m.roughness ?? 0.75);
                  }
                }
              });
            }
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        this.entries[item.key] = {
          ...item,
          scene: root,
          box,
          size,
          center,
        };
      } catch (err) {
        console.warn(`Failed loading 3D model ${item.key}:`, err);
      } finally {
        loaded += 1;
        if (onProgress) onProgress(loaded, total);
      }
    };

    // 先预热各单图集的首个代表模型，使 THREE.Cache 命中共享图集并复用唯一 GPU 纹理，消除 23 次重复下载解码
    const seedKeys = new Set(['kk_bldg_a', 'kk_tree_1']);
    const seedItems = MODEL_MANIFEST.filter((it) => seedKeys.has(it.key));
    const restItems = MODEL_MANIFEST.filter((it) => !seedKeys.has(it.key));
    await Promise.all(seedItems.map(loadOne));
    await Promise.all(restItems.map(loadOne));

    await this._loadOptionalHeroManifest();
  }

  // 可选外部高精主角车 GLB 挂载口：在 assets/models/cars/hero_manifest.json 填入 { "supercar_red": "./assets/models/cars/supercar.glb" } 即可零代码替换
  async _loadOptionalHeroManifest() {
    try {
      const res = await fetch('./assets/models/cars/hero_manifest.json', { cache: 'no-cache' });
      if (!res.ok) return;
      const manifest = await res.json();
      if (!manifest || typeof manifest !== 'object') return;
      const pairs = Object.entries(manifest).filter(([, url]) => typeof url === 'string' && url.trim().length > 0);
      if (pairs.length === 0) return;
      await Promise.all(
        pairs.map(async ([carId, url]) => {
          try {
            const gltf = await this.loader.loadAsync(url);
            const root = gltf.scene;
            root.updateMatrixWorld(true);
            root.traverse((obj) => {
              if (obj.isMesh && obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                mats.forEach((m) => {
                  if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
                  if (m.isMeshStandardMaterial) m.envMapIntensity = 1.35;
                });
              }
            });
            const box = new THREE.Box3().setFromObject(root);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            this.entries[`hero_${carId}`] = {
              key: `hero_${carId}`,
              url,
              isCar: true,
              scene: root,
              box,
              size,
              center,
            };
          } catch (err) {
            console.warn(`Optional hero GLB failed for ${carId}:`, err);
          }
        })
      );
    } catch {
      // 未配置外部清单时静默跳过，使用内置高精 PBR 雕塑主角车
    }
  }

  has(key) {
    return Boolean(this.entries[key]);
  }

  // 基于 Kenney 车辆色板重绘车漆：主角车与展厅保留高光 Physical Clearcoat，社会 AI 车降级为轻量 StandardMaterial 节省移动端片元着色开销
  _getPaintedCarMaterial(srcMat, hexColor, { metalness = 0.55, roughness = 0.16, useClearcoat = true } = {}) {
    if (hexColor === null || hexColor === undefined || !srcMat || !srcMat.map || !srcMat.map.image) {
      if (!srcMat) {
        if (useClearcoat) {
          return new THREE.MeshPhysicalMaterial({
            color: hexColor || 0xffffff,
            metalness,
            roughness,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1,
          });
        }
        return new THREE.MeshStandardMaterial({
          color: hexColor || 0xffffff,
          metalness,
          roughness: Math.max(0.24, roughness),
          envMapIntensity: 1.05,
        });
      }
      const cloned = srcMat.clone();
      cloned.metalness = metalness;
      cloned.roughness = roughness;
      cloned.envMapIntensity = useClearcoat ? 1.3 : 1.0;
      return cloned;
    }

    const cacheKey = `${srcMat.map.uuid}_${hexColor}_${metalness.toFixed(2)}_${roughness.toFixed(2)}_${useClearcoat ? 1 : 0}`;
    if (this.carPaintMatCache.has(cacheKey)) {
      return this.carPaintMatCache.get(cacheKey);
    }

    const img = srcMat.map.image;
    const w = img.width || 512;
    const h = img.height || 512;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const tr = (hexColor >> 16) & 0xff;
    const tg = (hexColor >> 8) & 0xff;
    const tb = hexColor & 0xff;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const chroma = mx - mn;

      if (chroma > 34 && mx > 65) {
        const shade = Math.min(1.2, Math.max(0.58, (0.299 * r + 0.587 * g + 0.114 * b) / 152));
        d[i] = Math.min(255, Math.round(tr * shade));
        d[i + 1] = Math.min(255, Math.round(tg * shade));
        d[i + 2] = Math.min(255, Math.round(tb * shade));
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = srcMat.map.flipY;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this.maxAniso;
    tex.needsUpdate = true;

    const mat = useClearcoat
      ? new THREE.MeshPhysicalMaterial({
          map: tex,
          metalness,
          roughness,
          clearcoat: 0.92,
          clearcoatRoughness: 0.09,
          envMapIntensity: 1.4,
        })
      : new THREE.MeshStandardMaterial({
          map: tex,
          metalness: Math.min(0.65, metalness),
          roughness: Math.max(0.24, roughness),
          envMapIntensity: 1.05,
        });
    this.carPaintMatCache.set(cacheKey, mat);
    return mat;
  }

  instantiateVehicle(modelKey, {
    targetLength = 4.2,
    paintHex = null,
    tintBodyColor = null,
    metalness = 0.55,
    roughness = 0.16,
    castShadow = true,
    addBrakeStrip = true,
    useClearcoat = true,
    addContactShadow = true,
  } = {}) {
    const entry = this.entries[modelKey] || this.entries.car_sedan;
    if (!entry) return null;

    const wrapper = new THREE.Group();
    const cloned = entry.scene.clone(true);
    const rawLen = Math.max(0.5, entry.size.z);
    const scale = targetLength / rawLen;
    cloned.scale.setScalar(scale);

    cloned.position.set(
      -entry.center.x * scale,
      -entry.box.min.y * scale,
      -entry.center.z * scale
    );
    wrapper.add(cloned);

    const wheelRollers = [];
    const frontWheelPivots = [];
    const wheelNodes = [];

    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = true;
        const isWheel = obj.name && obj.name.includes('wheel');
        if (!isWheel && paintHex !== null) {
          obj.material = this._getPaintedCarMaterial(obj.material, paintHex, { metalness, roughness, useClearcoat });
        } else if (!isWheel && tintBodyColor !== null && obj.material) {
          const m = obj.material.clone();
          m.color = new THREE.Color(tintBodyColor);
          m.metalness = metalness;
          m.roughness = roughness;
          m.envMapIntensity = useClearcoat ? 1.3 : 1.0;
          obj.material = m;
        }
      }
      if (obj.name && obj.name.startsWith('wheel-') && obj.name !== 'wheel-back') {
        wheelNodes.push(obj);
      }
    });

    if (addContactShadow) {
      const shadowW = entry.size.x * scale * 1.24;
      const shadowL = entry.size.z * scale * 1.12;
      const shadowPlane = new THREE.Mesh(
        this._getContactShadowGeometry(),
        this._getContactShadowMaterial()
      );
      shadowPlane.scale.set(shadowW, shadowL, 1);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.028;
      shadowPlane.renderOrder = 1;
      wrapper.add(shadowPlane);
    }

    wheelNodes.forEach((wNode) => {
      const parent = wNode.parent;
      if (!parent) return;
      const isFront = wNode.name.includes('front');
      const worldRadius = 0.3 * scale;

      if (isFront) {
        const pivot = new THREE.Group();
        pivot.position.copy(wNode.position);
        pivot.rotation.copy(wNode.rotation);
        pivot.scale.copy(wNode.scale);
        parent.add(pivot);
        wNode.position.set(0, 0, 0);
        wNode.rotation.set(0, 0, 0);
        wNode.scale.set(1, 1, 1);
        pivot.add(wNode);
        frontWheelPivots.push(pivot);
      }
      wheelRollers.push({ mesh: wNode, radius: worldRadius });
    });

    let tailLightMat = null;
    if (addBrakeStrip) {
      const halfW = (entry.size.x * scale) * 0.38;
      const halfL = (entry.size.z * scale) * 0.5;
      const lampY = Math.max(0.42, entry.size.y * scale * 0.42);

      tailLightMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
      const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.065, 0.03), tailLightMat);
      tailStrip.position.set(0, lampY, -halfL - 0.01);
      wrapper.add(tailStrip);

      // 蓝底仿真新能源车牌点缀，消除车尾空旷感
      const plateMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.025), plateMat);
      plate.position.set(0, lampY - 0.14, -halfL - 0.012);
      wrapper.add(plate);

      const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
      [-halfW * 0.78, halfW * 0.78].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(halfW * 0.42, 0.065, 0.03), headMat);
        hl.position.set(hx, lampY * 0.94, halfL + 0.01);
        wrapper.add(hl);
      });
    }

    return {
      group: wrapper,
      modelRoot: cloned,
      wheelRollers,
      frontWheelPivots,
      tailLightMat,
      scaledSize: entry.size.clone().multiplyScalar(scale),
    };
  }

  // 克隆带完整骨骼蒙皮的 3D 市民/乘客角色，自动适配去点骨骼名并立即解除 T-Pose
  instantiateCharacter(charKey = 'man_casual', { height = 1.74, shirtHex = null, castShadow = true } = {}) {
    const entry = this.entries[charKey] || this.entries.man_casual;
    if (!entry) return null;

    const root = new THREE.Group();
    const cloned = SkeletonUtils.clone(entry.scene);
    const scale = height / Math.max(1.0, entry.size.y);
    cloned.scale.setScalar(scale);
    cloned.position.y = -entry.box.min.y * scale;
    root.add(cloned);

    const bones = {};
    const baseQuats = {};

    const tintSkipNames = new Set([
      'Skin',
      'Skin_Darker',
      'Eyebrows',
      'Eye',
      'Hair',
      'Hair_Blond',
      'Hair_Brown',
      'Black',
      'Grey',
    ]);

    const sharedSkeletons = [];
    const skinnedMeshes = [];

    cloned.traverse((obj) => {
      if (obj.isBone) {
        const canonical = BONE_NAME_ALIASES[obj.name] || BONE_NAME_ALIASES[obj.userData?.name];
        if (canonical) {
          bones[canonical] = obj;
          baseQuats[canonical] = obj.quaternion.clone();
        }
      }
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
        if (obj.isSkinnedMesh && obj.skeleton) {
          skinnedMeshes.push(obj);
        }
        if (shirtHex !== null && obj.name.includes('Body') && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map((m) => {
              if (m && !tintSkipNames.has(m.name)) {
                const mc = m.clone();
                mc.color = new THREE.Color(shirtHex);
                return mc;
              }
              return m;
            });
          } else if (!tintSkipNames.has(obj.material.name)) {
            const mc = obj.material.clone();
            mc.color = new THREE.Color(shirtHex);
            obj.material = mc;
          }
        }
      }
    });

    // 同角色多子网格（身体/头部/四肢）复用同一套 THREE.Skeleton，消除每帧重复 RGBA32F 骨骼贴图上传
    const sameSkeleton = (a, b) => {
      if (!a || !b || a.bones.length !== b.bones.length || a.boneInverses.length !== b.boneInverses.length) {
        return false;
      }
      for (let i = 0; i < a.bones.length; i++) {
        if (a.bones[i] !== b.bones[i]) return false;
      }
      for (let i = 0; i < a.boneInverses.length; i++) {
        const ea = a.boneInverses[i].elements;
        const eb = b.boneInverses[i].elements;
        for (let k = 0; k < 16; k++) {
          if (Math.abs(ea[k] - eb[k]) > 1e-5) return false;
        }
      }
      return true;
    };

    for (const sm of skinnedMeshes) {
      const skel = sm.skeleton;
      let kept = sharedSkeletons.find((s) => sameSkeleton(s, skel));
      if (!kept) {
        kept = skel;
        kept._poseDirty = true;
        kept._lastRootMat = null;
        const origUpdate = kept.update.bind(kept);
        kept.update = function throttledSkeletonUpdate() {
          const b0 = this.bones && this.bones[0];
          const e = b0 ? b0.matrixWorld.elements : null;
          let moved = !this._lastRootMat || !e;
          if (!moved && e) {
            const m = this._lastRootMat;
            for (let k = 0; k < 16; k++) {
              if (m[k] !== e[k]) {
                moved = true;
                break;
              }
            }
          }
          if (!this._poseDirty && !moved) return;
          this._poseDirty = false;
          if (e) {
            if (!this._lastRootMat) this._lastRootMat = new Float32Array(16);
            this._lastRootMat.set(e);
          }
          origUpdate();
        };
        sharedSkeletons.push(kept);
      } else if (kept !== skel) {
        sm.bind(kept, sm.bindMatrix);
        skel.dispose();
      }
    }

    const rig = {
      group: root,
      model: cloned,
      bones,
      baseQuats,
      skeletons: sharedSkeletons,
      isFemale: Boolean(entry.isFemale),
      baseModelY: cloned.position.y,
    };

    this.poseCharacter(rig, 'idle', 0);
    return rig;
  }

  // 实时骨骼姿态驱动：支持 'idle'（自然垂手站立呼吸）、'wave'（抬起右手挥手招车）、'walk'（人行道自然迈步）
  poseCharacter(rig, mode = 'idle', timeSec = 0) {
    if (!rig || !rig.bones) return;
    const { bones, baseQuats, isFemale } = rig;
    if (rig.skeletons) {
      for (let i = 0; i < rig.skeletons.length; i++) {
        rig.skeletons[i]._poseDirty = true;
      }
    }

    const resetBone = (name) => {
      if (bones[name] && baseQuats[name]) {
        bones[name].quaternion.copy(baseQuats[name]);
      }
    };

    resetBone('Torso');
    resetBone('UpperArm.L');
    resetBone('LowerArm.L');
    resetBone('UpperArm.R');
    resetBone('LowerArm.R');
    resetBone('UpperLeg.L');
    resetBone('LowerLeg.L');
    resetBone('UpperLeg.R');
    resetBone('LowerLeg.R');
    resetBone('Head');

    if (mode === 'walk') {
      const phase = timeSec * 5.2;
      const stride = Math.sin(phase);
      const swing = stride * 0.42;
      const kneeL = Math.max(0, Math.sin(phase + 0.55)) * 0.58 + 0.06;
      const kneeR = Math.max(0, -Math.sin(phase + 0.55)) * 0.58 + 0.06;

      if (bones['Torso']) {
        _qZ.setFromAxisAngle(_axisY, -stride * 0.065);
        bones['Torso'].quaternion.multiply(_qZ);
      }

      // 双臂自然垂于体侧，与对侧腿反向前后摆动（左腿前迈时右臂前摆）
      if (bones['UpperArm.L']) {
        _qX.setFromAxisAngle(_axisX, -1.36);
        _qZ.setFromAxisAngle(_axisZ, swing * 0.55);
        bones['UpperArm.L'].quaternion.multiply(_qX).multiply(_qZ);
      }
      if (bones['LowerArm.L']) {
        const elbowL = 0.22 + Math.max(0, -stride) * 0.24;
        _qZ.setFromAxisAngle(_axisZ, -elbowL);
        bones['LowerArm.L'].quaternion.multiply(_qZ);
      }
      if (bones['UpperArm.R']) {
        _qX.setFromAxisAngle(_axisX, -1.36);
        _qZ.setFromAxisAngle(_axisZ, swing * 0.55);
        bones['UpperArm.R'].quaternion.multiply(_qX).multiply(_qZ);
      }
      if (bones['LowerArm.R']) {
        const elbowR = 0.22 + Math.max(0, stride) * 0.24;
        _qZ.setFromAxisAngle(_axisZ, elbowR);
        bones['LowerArm.R'].quaternion.multiply(_qZ);
      }

      // 双腿交替前后迈步（修正男性模型左右大腿 localZ 互为反向导致的“双腿同向并跳”Bug）
      if (isFemale) {
        if (bones['UpperLeg.L']) {
          _qX.setFromAxisAngle(_axisX, -swing);
          bones['UpperLeg.L'].quaternion.multiply(_qX);
        }
        if (bones['UpperLeg.R']) {
          _qX.setFromAxisAngle(_axisX, swing);
          bones['UpperLeg.R'].quaternion.multiply(_qX);
        }
      } else {
        if (bones['UpperLeg.L']) {
          _qZ.setFromAxisAngle(_axisZ, swing);
          bones['UpperLeg.L'].quaternion.multiply(_qZ);
        }
        if (bones['UpperLeg.R']) {
          _qZ.setFromAxisAngle(_axisZ, swing);
          bones['UpperLeg.R'].quaternion.multiply(_qZ);
        }
      }

      if (bones['LowerLeg.L']) {
        _qX.setFromAxisAngle(_axisX, kneeL);
        bones['LowerLeg.L'].quaternion.multiply(_qX);
      }
      if (bones['LowerLeg.R']) {
        _qX.setFromAxisAngle(_axisX, kneeR);
        bones['LowerLeg.R'].quaternion.multiply(_qX);
      }

      rig.model.position.y = rig.baseModelY + Math.abs(Math.cos(phase)) * 0.022;
      return;
    }

    const breathe = Math.sin(timeSec * 2.3) * 0.025;
    if (bones['UpperArm.L']) {
      _qX.setFromAxisAngle(_axisX, -1.38 + breathe);
      bones['UpperArm.L'].quaternion.multiply(_qX);
    }
    if (bones['LowerArm.L']) {
      _qZ.setFromAxisAngle(_axisZ, -0.14);
      bones['LowerArm.L'].quaternion.multiply(_qZ);
    }

    if (mode === 'wave') {
      if (bones['UpperArm.R']) {
        _qX.setFromAxisAngle(_axisX, 0.58 + Math.sin(timeSec * 6.2) * 0.1);
        _qZ.setFromAxisAngle(_axisZ, 0.2);
        bones['UpperArm.R'].quaternion.multiply(_qX).multiply(_qZ);
      }
      if (bones['LowerArm.R']) {
        _qX.setFromAxisAngle(_axisX, 0.36 + Math.sin(timeSec * 8.0) * 0.42);
        bones['LowerArm.R'].quaternion.multiply(_qX);
      }
      if (bones['Head']) {
        _qZ.setFromAxisAngle(_axisZ, Math.sin(timeSec * 3.0) * 0.07);
        bones['Head'].quaternion.multiply(_qZ);
      }
      rig.model.position.y = rig.baseModelY + Math.abs(Math.sin(timeSec * 4.0)) * 0.018;
    } else {
      if (bones['UpperArm.R']) {
        _qX.setFromAxisAngle(_axisX, -1.38 - breathe);
        bones['UpperArm.R'].quaternion.multiply(_qX);
      }
      if (bones['LowerArm.R']) {
        _qZ.setFromAxisAngle(_axisZ, 0.14);
        bones['LowerArm.R'].quaternion.multiply(_qZ);
      }
      rig.model.position.y = rig.baseModelY;
    }
  }

  // 实例化静态建筑、树木、街景道具与船只：严格居中水平包围盒并贴地，杜绝廊柱/台阶伸出人行道
  instantiateStatic(key, {
    targetWidth = null,
    targetHeight = null,
    targetDepth = null,
    uniformScale = null,
    castShadow = true,
    receiveShadow = true,
    tintHex = null,
  } = {}) {
    const entry = this.entries[key];
    if (!entry) return null;

    const group = new THREE.Group();
    const cloned = entry.scene.clone(true);

    let sx = 1;
    let sy = 1;
    let sz = 1;
    if (uniformScale !== null) {
      sx = sy = sz = uniformScale;
    } else {
      if (targetWidth !== null) sx = targetWidth / Math.max(0.05, entry.size.x);
      if (targetHeight !== null) sy = targetHeight / Math.max(0.05, entry.size.y);
      if (targetDepth !== null) sz = targetDepth / Math.max(0.05, entry.size.z);
      if (targetWidth !== null && targetDepth === null && targetHeight === null) {
        sy = sz = sx;
      } else if (targetHeight !== null && targetWidth === null && targetDepth === null) {
        sx = sz = sy;
      } else if (targetDepth !== null && targetWidth === null && targetHeight === null) {
        sx = sy = sz;
      }
    }

    cloned.scale.set(sx, sy, sz);
    cloned.position.set(
      -entry.center.x * sx,
      -entry.box.min.y * sy,
      -entry.center.z * sz
    );

    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
        if (tintHex !== null && obj.material && !Array.isArray(obj.material)) {
          const cacheKey = `${obj.material.uuid}_${tintHex}`;
          let tinted = this.tintedMatCache.get(cacheKey);
          if (!tinted) {
            tinted = obj.material.clone();
            tinted.color.lerp(new THREE.Color(tintHex), 0.25);
            this.tintedMatCache.set(cacheKey, tinted);
          }
          obj.material = tinted;
        }
      }
    });

    group.add(cloned);
    return group;
  }

  getStaticMeshTemplates(key) {
    if (this.singleMeshTemplateCache.has(key)) {
      return this.singleMeshTemplateCache.get(key);
    }
    const entry = this.entries[key];
    if (!entry || !entry.scene) {
      this.singleMeshTemplateCache.set(key, null);
      return null;
    }
    entry.scene.updateMatrixWorld(true);
    const parts = [];
    let invalid = false;
    entry.scene.traverse((obj) => {
      if (obj.isMesh) {
        if (Array.isArray(obj.material) || obj.isSkinnedMesh || !obj.geometry || !obj.material) {
          invalid = true;
          return;
        }
        const geo = obj.geometry.clone();
        geo.applyMatrix4(obj.matrixWorld);
        geo.translate(-entry.center.x, -entry.box.min.y, -entry.center.z);
        geo.computeBoundingSphere();
        parts.push({ geometry: geo, material: obj.material });
      }
    });
    if (invalid || parts.length === 0) {
      this.singleMeshTemplateCache.set(key, null);
      return null;
    }
    const tpl = { parts, size: entry.size };
    this.singleMeshTemplateCache.set(key, tpl);
    return tpl;
  }

  getSingleMeshTemplate(key) {
    const tpl = this.getStaticMeshTemplates(key);
    if (!tpl || tpl.parts.length !== 1) return null;
    return { geometry: tpl.parts[0].geometry, material: tpl.parts[0].material, size: tpl.size };
  }
}
