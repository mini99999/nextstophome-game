import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

THREE.Cache.enabled = true;

// 真实 1K 开源 CC0 PBR 材质与晴空 HDR 环境光加载器（Poly Haven + ambientCG）
export class TextureLibrary {
  constructor(renderer = null, isMobile = false) {
    this.renderer = renderer;
    this.isMobile = Boolean(isMobile);
    const maxCap = renderer?.capabilities?.getMaxAnisotropy?.() || 4;
    this.maxAniso = Math.min(this.isMobile ? 2 : 4, Math.max(1, maxCap));
    this.texLoader = new THREE.TextureLoader();
    this.rgbeLoader = new RGBELoader();
    this.sets = {};
    this.hdrSky = null;
    this._repeatCache = new Map();
  }

  async loadAll(onProgress = null) {
    const pbrSpecs = [
      { id: 'clean_asphalt', maps: ['diff', 'nor', 'rough'] },
      { id: 'square_concrete_pavers', maps: ['diff', 'nor', 'rough'] },
      { id: 'Grass001', maps: ['diff', 'nor', 'rough'] },
      { id: 'concrete_floor_01', maps: ['diff', 'nor', 'rough'] },
      { id: 'leather_white', maps: ['diff', 'nor', 'rough'] },
      { id: 'fabric_leather_02', maps: ['diff', 'nor', 'rough'] },
      { id: 'rosewood_veneer_02', maps: ['diff', 'nor', 'rough'] },
      { id: 'walnut_veneer', maps: ['diff', 'nor', 'rough'] },
      { id: 'velour_velvet', maps: ['diff', 'nor', 'rough'] },
      { id: 'marble_01', maps: ['diff', 'nor', 'rough'] },
      { id: 'laminate_floor', maps: ['diff', 'nor', 'rough'] },
      { id: 'Facade001', maps: ['diff', 'nor', 'rough', 'metal'], tileW: 26, tileH: 32, tint: 0xe0f2fe, env: 2.0 },
      { id: 'Facade005', maps: ['diff', 'nor', 'rough', 'metal'], tileW: 42, tileH: 60, tint: 0xdbeafe, env: 2.0 },
    ];

    const totalTasks = pbrSpecs.reduce((acc, s) => acc + s.maps.length, 0) + 1;
    let doneTasks = 0;
    const tick = () => {
      doneTasks += 1;
      if (onProgress) onProgress(doneTasks, totalTasks);
    };

    const loadTex = async (url, isSRGB) => {
      const tex = await this.texLoader.loadAsync(url);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = this.maxAniso;
      tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      return tex;
    };

    const promises = pbrSpecs.map(async (spec) => {
      const entry = { ...spec };
      await Promise.all(
        spec.maps.map(async (m) => {
          try {
            entry[m] = await loadTex(`./assets/pbr/${spec.id}/${m}.jpg`, m === 'diff');
          } catch (err) {
            console.warn(`Failed loading ${spec.id}/${m}.jpg`, err);
          } finally {
            tick();
          }
        })
      );
      this.sets[spec.id] = entry;
    });

    const hdrPromise = this.rgbeLoader
      .loadAsync('./assets/hdr/sky_1k.hdr')
      .then((hdr) => {
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.hdrSky = hdr;
      })
      .catch((err) => console.warn('Failed loading sky_1k.hdr', err))
      .finally(() => tick());

    await Promise.all([...promises, hdrPromise]);
  }

  // 克隆纹理并按平铺次数缓存复用，消除重复 GPU 纹理绑定且防止室内销毁误伤共享贴图
  _cloneRepeat(tex, rx, ry) {
    if (!tex) return null;
    const kx = Number(rx).toFixed(2);
    const ky = Number(ry).toFixed(2);
    const cacheKey = `${tex.uuid}_${kx}_${ky}`;
    const cached = this._repeatCache.get(cacheKey);
    if (cached) return cached;
    const c = tex.clone();
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.anisotropy = this.maxAniso;
    c.colorSpace = tex.colorSpace;
    c.userData = { sharedPBR: true };
    c.needsUpdate = true;
    this._repeatCache.set(cacheKey, c);
    return c;
  }

  createPBRMaterial(setId, rx, ry, extra = {}) {
    const s = this.sets[setId];
    if (!s || !s.diff) {
      return new THREE.MeshStandardMaterial({ color: extra.color || 0xcccccc, ...extra });
    }
    const params = {
      map: this._cloneRepeat(s.diff, rx, ry),
      normalMap: this._cloneRepeat(s.nor, rx, ry),
      roughnessMap: this._cloneRepeat(s.rough, rx, ry),
      ...extra,
    };
    if (s.metal && extra.useMetal !== false) {
      params.metalnessMap = this._cloneRepeat(s.metal, rx, ry);
      if (params.metalness === undefined) params.metalness = 1.0;
    }
    if (params.roughness === undefined) params.roughness = 1.0;
    return new THREE.MeshStandardMaterial(params);
  }

  // 为每栋建筑按真实米数生成 6 面无拉伸 PBR 材质数组
  createBuildingMaterials(facadeId, w, h, d) {
    const s = this.sets[facadeId] || this.sets.Facade005;
    const tileW = s?.tileW || 24;
    const tileH = s?.tileH || 24;

    const makeSide = (faceWidth) => {
      const rx = Math.max(0.5, +(faceWidth / tileW).toFixed(2));
      const ry = Math.max(0.5, +(h / tileH).toFixed(2));
      return this.createPBRMaterial(facadeId, rx, ry, {
        color: s?.tint ?? 0xffffff,
        envMapIntensity: s?.env ?? 1.5,
        normalScale: new THREE.Vector2(0.85, 0.85),
      });
    };

    const sideX = makeSide(d);
    const sideZ = makeSide(w);
    const roofMat = this.createPBRMaterial(
      'concrete_floor_01',
      Math.max(1, Math.round(w / 6)),
      Math.max(1, Math.round(d / 6)),
      { color: 0xe2e8f0, roughness: 0.9 }
    );

    return [sideX, sideX, roofMat, roofMat, sideZ, sideZ];
  }

  // 水面微澜法线贴图（程序化法线 + 真实 HDR 天空反射）
  createWaterMaterial() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const nx = Math.floor(128 + Math.sin((x / size) * Math.PI * 6 + y * 0.08) * 28);
        const ny = Math.floor(128 + Math.cos((y / size) * Math.PI * 6 + x * 0.08) * 28);
        ctx.fillStyle = `rgb(${nx},${ny},245)`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
    const norTex = new THREE.CanvasTexture(c);
    norTex.colorSpace = THREE.NoColorSpace;
    norTex.wrapS = THREE.RepeatWrapping;
    norTex.wrapT = THREE.RepeatWrapping;
    norTex.repeat.set(18, 36);
    norTex.anisotropy = this.maxAniso;

    return {
      normalMap: norTex,
      material: new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        normalMap: norTex,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.08,
        metalness: 0.15,
        envMapIntensity: 1.8,
      }),
    };
  }
}
