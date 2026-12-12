import * as THREE from 'three';
import {
  CityWorld,
  LANDMARKS,
  MAP_HALF,
  MAINLAND_HALF,
  BLOCK_CENTERS,
  BRIDGE_CONFIG,
  ISLAND_BOUNDS,
  ISLAND_X_COORDS,
  ISLAND_Z_COORDS,
  CHARGING_STATIONS,
  HOUSE_LOCATIONS,
  SCENIC_SPOTS,
  ROAD_COORDS,
  OUTER_LAKE_BOUNDS,
  INTERSECTION_COORDS,
  isPointInPlayableArea,
  computeRoadRoute,
  computeCurbStopPos,
  JAIL_CENTER,
  JAIL_BOUNDS,
  HOME_CENTER,
} from './world.js?v=20261212r22';
import { Cockpit } from './cockpit.js?v=20261212r22';
import { SoundManager } from './audio.js?v=20261212r22';
import { TextureLibrary } from './textures.js?v=20261212r22';
import { ModelLibrary } from './models.js?v=20261212r22';
import { ShowroomPreview, buildExteriorCarObject, disposeOwnedSubtree } from './showroom.js?v=20261212r22';
import {
  MAX_DAYS,
  DAILY_EVENTS,
  STORY_ARCS,
  RANDOM_DILEMMAS,
  REGULAR_PASSENGERS,
} from './story.js?v=20261212r22';

// 10 种高级定制改色车漆 + 原厂涂装（展厅内实时预览，保存后同步外观与驾驶舱引擎盖）
const PAINT_SWATCHES = [
  { id: 'stock', name: '原厂涂装', hex: null, css: 'linear-gradient(135deg,#e2e8f0,#64748b)' },
  { id: 'pearl_white', name: '星耀珍珠白', hex: 0xf8fafc, css: '#f8fafc' },
  { id: 'liquid_silver', name: '液态液银', hex: 0xd4dce6, css: '#d4dce6' },
  { id: 'glacier_cyan', name: '冰川极光青', hex: 0x06b6d4, css: '#06b6d4' },
  { id: 'electric_blue', name: '赛道电光蓝', hex: 0x2563eb, css: '#2563eb' },
  { id: 'venom_lime', name: '毒液青柠绿', hex: 0x84cc16, css: '#84cc16' },
  { id: 'lava_orange', name: '熔岩烈日橙', hex: 0xf97316, css: '#f97316' },
  { id: 'crimson_red', name: '赛道赤焰红', hex: 0xdc2626, css: '#dc2626' },
  { id: 'sakura_pink', name: '樱花霓虹粉', hex: 0xf472b6, css: '#f472b6' },
  { id: 'royal_purple', name: '暗夜皇家紫', hex: 0x6d28d9, css: '#6d28d9' },
  { id: 'obsidian_black', name: '曜石碳纤黑', hex: 0x111827, css: '#111827' },
];

// 3 种可重玩开局人生身份剧本
const ORIGINS = [
  {
    id: 'youth',
    name: '城中村追梦青年',
    badge: '标准白手起家',
    startMoney: 300,
    startCar: 'ev_compact',
    startHouse: 'shared_room',
    dailyExtraCost: 0,
    extraLabel: '',
    tipFlatBonus: 4,
    energySaveMult: 1.0,
    assetDiscount: 1.0,
    desc: '刚来晴空市打拼的年轻人，住在月租便宜的握手楼单间，开着租买零门槛的小电车踏实起步。',
    perkText: '专属特长：无额外债务压力 · 亲和力加成每单小费 +◈4',
  },
  {
    id: 'coder',
    name: '大厂被裁程序员',
    badge: '带车入行 · 优享起步',
    startMoney: 850,
    startCar: 'suv_urban',
    startHouse: 'shared_room',
    dailyExtraCost: 45,
    extraLabel: '家庭日常刚性开支',
    tipFlatBonus: 0,
    energySaveMult: 0.85,
    assetDiscount: 1.0,
    desc: '拿着仅剩的赔偿尾款带车转型全职司机，开局直接拥有「蔚蓝全景大空间 SUV」，但需承担家庭日常开支。',
    perkText: '专属特长：开局自带 ◈2,200 优享 SUV · 电耗省 15%（每日家庭开支 ◈45）',
  },
  {
    id: 'boss',
    name: '东山再起创业老哥',
    badge: '背债逆袭 · 商业人脉',
    startMoney: 180,
    startCar: 'ev_compact',
    startHouse: 'shared_room',
    dailyExtraCost: 68,
    extraLabel: '旧债分期利息',
    tipFlatBonus: 18,
    energySaveMult: 1.0,
    assetDiscount: 0.92,
    desc: '餐饮连锁创业失利后放下身段握起方向盘，虽然每天要还旧债利息，但昔日高端圈子人脉尚存。',
    perkText: '专属特长：每单商务打赏 +◈18 · 买车买房享 92 折优惠（每日还息 ◈68）',
  },
];

// 11 款阶梯式酷炫座驾（含 4 台新增超跑、剪刀门/鸥翼门/蝴蝶门、定制改色与高定内饰主题）
const CARS = [
  {
    id: 'ev_compact',
    tier: '入门代步',
    name: '海鸥纯电代步车',
    price: 0,
    maxSpeed: 24,
    accel: 14,
    fareBonus: 1.0,
    prestigeTip: 0,
    crashShield: false,
    energyMult: 1.0,
    visualKit: 'standard',
    interiorTheme: 'light',
    doorStyle: null,
    hoodColor: 0xf8fafc,
    trimColor: 0xe2e8f0,
    perkText: '轻巧灵动，窄巷掉头省心起步',
    desc: '租买零门槛的城市通勤小电车，踏实攒下第一桶金的忠实伙伴。',
    aweLines: null,
  },
  {
    id: 'suv_urban',
    tier: '优享进阶',
    name: '蔚蓝全景大空间 SUV',
    price: 2200,
    maxSpeed: 29,
    accel: 16.5,
    fareBonus: 1.45,
    prestigeTip: 6,
    crashShield: false,
    energyMult: 0.9,
    visualKit: 'standard',
    interiorTheme: 'light',
    doorStyle: null,
    hoodColor: 0x38bdf8,
    trimColor: 0xf1f5f9,
    perkText: '优享车型运价 ×1.45 · 长续航省电 10%',
    desc: '配备全景天幕与宽适后排，解锁平台优享订单资质，告别里程焦虑。',
    aweLines: null,
  },
  {
    id: 'coupe_cyan',
    tier: '街头潮跑',
    name: '冰川青 · 蝴蝶门流光轿跑',
    price: 5800,
    maxSpeed: 34,
    accel: 20,
    fareBonus: 1.95,
    prestigeTip: 14,
    crashShield: false,
    energyMult: 0.85,
    visualKit: 'sport',
    interiorTheme: 'dark',
    doorStyle: 'butterfly',
    hoodColor: 0x06b6d4,
    trimColor: 0xe0f2fe,
    perkText: '斜掀蝴蝶门 + 碳纤风道 · 运价 ×1.95 · 小费 +◈14',
    desc: '低趴溜背造型配斜掀蝴蝶门与碳纤维前舱散热风道，年轻人上车必夸帅！',
    aweLines: [
      '哇塞，叫个快车居然打到蝴蝶门流光轿跑，这配色太帅了吧！',
      '师傅你这轿跑开门也太拉风了，坐着倍儿有面子！',
    ],
  },
  {
    id: 'maybach_gold',
    tier: '行政奢华',
    name: '黑金双拼 · 行政尊享礼宾车',
    price: 13800,
    maxSpeed: 38,
    accel: 22,
    fareBonus: 2.6,
    prestigeTip: 28,
    crashShield: false,
    energyMult: 0.8,
    visualKit: 'luxury',
    interiorTheme: 'royal',
    doorStyle: null,
    hoodColor: 0x18181b,
    trimColor: 0xfef3c7,
    perkText: '纯金车头立标 · 商务专车 ×2.60 · 贵宾小费 +◈28',
    desc: '曜石黑配香槟金双拼车身，车头伫立纯金立标，出入写字楼自带总裁气场！',
    aweLines: [
      '好家伙，黑金双拼行政礼宾车？！师傅我上车需要脱鞋吗哈哈！',
      '这后排简直像头等舱，今天这趟打车值回票价了！',
    ],
  },
  {
    id: 'cyber_armor',
    tier: '机甲猛兽',
    name: '赛博棱角 · 钛金装甲皮卡',
    price: 24800,
    maxSpeed: 42,
    accel: 25,
    fareBonus: 3.35,
    prestigeTip: 40,
    crashShield: true,
    energyMult: 0.7,
    visualKit: 'cyber',
    interiorTheme: 'cyber',
    doorStyle: null,
    hoodColor: 0x94a3b8,
    trimColor: 0xcbd5e1,
    perkText: '防弹不锈钢外骨骼（免车损免扣平稳度）· 运价 ×3.35',
    desc: '未来感冷轧不锈钢楔形机甲配贯穿冰蓝激光灯带，无惧街头任何小剐小蹭！',
    aweLines: [
      '卧槽？！这不是网上超火的赛博装甲皮卡吗？回头率百分百啊！',
      '坐进这机甲猛兽里安全感爆棚，师傅太酷了！',
    ],
  },
  {
    id: 'gullwing_silver',
    tier: '鸥翼超跑',
    name: '银翼幻影 · 鸥翼门GT超跑',
    price: 36800,
    maxSpeed: 48,
    accel: 30,
    fareBonus: 4.1,
    prestigeTip: 55,
    crashShield: false,
    energyMult: 0.76,
    visualKit: 'supercar',
    interiorTheme: 'crimson',
    doorStyle: 'gullwing',
    hoodColor: 0xd4dce6,
    trimColor: 0x1e293b,
    perkText: '经典展翅鸥翼门 · 运价 ×4.10 · 惊艳打赏 +◈55',
    desc: '液态液银流线 GT 车身搭配向上展开的经典鸥翼门，每次停靠路边都像海鸥振翅！',
    aweLines: [
      '天呐！！鸥翼门 GT 超跑来接我？这门一掀开整条街都在看！',
      '师傅这台银翼太优雅了，感觉自己像走红毯的明星！',
    ],
  },
  {
    id: 'supercar_red',
    tier: '赛道超跑',
    name: '赤焰风暴 · 剪刀门纯电超跑',
    price: 46000,
    maxSpeed: 50,
    accel: 32,
    fareBonus: 4.5,
    prestigeTip: 65,
    crashShield: false,
    energyMult: 0.75,
    visualKit: 'supercar',
    interiorTheme: 'crimson',
    doorStyle: 'scissor',
    hoodColor: 0xdc2626,
    trimColor: 0x1e293b,
    perkText: '垂直剪刀门超跑 · 运价 ×4.50 · 惊喜打赏 +◈65',
    desc: '零百加速两秒级的赤焰超跑，上下客自动掀开剪刀门，每次停靠都是街头焦点！',
    aweLines: [
      '天呐！！我花几十块打车居然来了一辆剪刀门红超跑？！师傅你是出来体验生活的吧！',
      '快让我拍张照发朋友圈！开超跑拉快车，师傅绝对是隐形富豪！',
    ],
  },
  {
    id: 'butterfly_lime',
    tier: '赛道猛兽',
    name: '毒液青柠 · 蝴蝶门赛道超跑',
    price: 58000,
    maxSpeed: 52,
    accel: 34,
    fareBonus: 4.9,
    prestigeTip: 78,
    crashShield: false,
    energyMult: 0.72,
    visualKit: 'supercar',
    interiorTheme: 'dark',
    doorStyle: 'butterfly',
    hoodColor: 0x84cc16,
    trimColor: 0x0f172a,
    perkText: '外展蝴蝶门 + 赛道大尾翼 · 运价 ×4.90 · 打赏 +◈78',
    desc: '荧光毒液绿涂装配超大碳纤尾翼与外展蝴蝶门，声浪与推背感直接拉满！',
    aweLines: [
      '哇靠！毒液青柠蝴蝶门超跑？！师傅你这尾翼都能起飞了吧！',
      '今晚全城最靓的仔就是你这台车，小费必须拉满！',
    ],
  },
  {
    id: 'hyper_obsidian',
    tier: '终极超跑',
    name: '曜石幽灵 · 剪刀门终极超跑',
    price: 76000,
    maxSpeed: 56,
    accel: 37,
    fareBonus: 5.5,
    prestigeTip: 98,
    crashShield: false,
    energyMult: 0.68,
    visualKit: 'supercar',
    interiorTheme: 'crimson',
    doorStyle: 'scissor',
    hoodColor: 0x111827,
    trimColor: 0xf97316,
    perkText: '碳纤黑橙剪刀门超跑 · 运价 ×5.50 · 尊贵打赏 +◈98',
    desc: '全碳纤曜石黑配烈焰橙空气动力学套件，垂直剪刀门自带赛道王者威压！',
    aweLines: [
      '黑橙碳纤终极超跑？！这车全球限量吧，居然拿来跑网约车！',
      '坐进这酒红赛车座舱感觉心跳都加速了，太顶了师傅！',
    ],
  },
  {
    id: 'phantom_purple',
    tier: '殿堂孤品',
    name: '暗夜紫金 · 幻影殿堂旗舰',
    price: 88000,
    maxSpeed: 55,
    accel: 35,
    fareBonus: 5.8,
    prestigeTip: 110,
    crashShield: true,
    energyMult: 0.6,
    visualKit: 'flagship',
    interiorTheme: 'royal',
    doorStyle: null,
    hoodColor: 0x3b0764,
    trimColor: 0xfef9c3,
    perkText: '飞翼纯金立标 + 魔毯防抖免车损 + 运价 ×5.80 + 小费 ◈110',
    desc: '皇家暗夜紫配玫瑰金顶盖，车头飞翼纯金立标熠熠生辉，晴空市传说级座驾！',
    aweLines: [
      '妈呀……暗夜紫金定制幻影？！师傅您缺挂件吗？我不敢呼吸了！',
      '人生第一次坐百万元级幻影居然是叫网约车碰上的，今天运气逆天了！',
    ],
  },
  {
    id: 'cyber_valkyrie',
    tier: '未来神话',
    name: '星际女武神 · 鸥翼量子超跑',
    price: 108000,
    maxSpeed: 60,
    accel: 40,
    fareBonus: 6.4,
    prestigeTip: 135,
    crashShield: true,
    energyMult: 0.55,
    visualKit: 'cyber',
    interiorTheme: 'cyber',
    doorStyle: 'gullwing',
    hoodColor: 0x38bdf8,
    trimColor: 0x0f172a,
    perkText: '量子鸥翼门 + 能量护盾免车损 + 运价 ×6.40 + 小费 ◈135',
    desc: '科幻冰蓝量子流光车身配超大展翅鸥翼门，晴空市速度与颜值的绝对天花板！',
    aweLines: [
      '这……这是从2077年开出来的星际女武神吗？！鸥翼门一开直接科幻大片！',
      '师傅您绝对是晴空市传说中的车神，这趟车我能吹一年！',
    ],
  },
];

// 6 套阶梯式梦想房产（房价、每日房租/物业养护费与每单小费正相关递增）
const HOUSES = [
  {
    id: 'shared_room',
    tier: '起步落脚',
    name: '城中村握手楼单间',
    price: 0,
    dailyRent: 45,
    tipBonus: 0,
    nightNote: '回握手楼单间煮碗挂面，听着窗外外卖电瓶车声，盘算着攒钱先换辆好车。',
    desc: '推窗就是对楼防盗网，勉强放下一张单人床。每日合租房租与水电开销 ◈45。',
  },
  {
    id: 'cozy_studio',
    tier: '品质整租',
    name: '阳光原木青年 Loft',
    price: 3200,
    dailyRent: 55,
    tipBonus: 12,
    nightNote: '躺在二层小阁楼柔软床垫上看着落地窗外夜景，跑车的疲惫一扫而空！',
    desc: '4.6m 挑高工业红砖双层 Loft，配二层夹层床、双屏创作书桌与黑胶唱机！每日房租水电 ◈55，每单小费 +◈12。',
  },
  {
    id: 'metro_apt',
    tier: '首套上车',
    name: '地铁口南北通透两居',
    price: 9600,
    dailyRent: 75,
    tipBonus: 26,
    nightNote: '把车停进小区地下车位，在自家敞亮客厅泡壶好茶，总算在城里扎下了根。',
    desc: '莫兰迪灰蓝南北通透两居，自带独立茶室书房与阳台！每日物业水电 ◈75，每单小费 +◈26。',
  },
  {
    id: 'garden_villa',
    tier: '改善洋房',
    name: '滨海花语叠拼洋房',
    price: 22800,
    dailyRent: 110,
    tipBonus: 48,
    nightNote: '院子里的三角梅开得正盛，爱车插上私家充电桩，海风吹进卧室格外惬意。',
    desc: '南法赤陶木梁花园洋房，配四柱纱幔床与可步出紫罗兰藤架露台！每日物业园艺 ◈110，每单小费 +◈48。',
  },
  {
    id: 'river_penthouse',
    tier: '三十日终极目标',
    name: '270° 云端天际江景大平层',
    price: 52000,
    dailyRent: 180,
    tipBonus: 88,
    nightNote: '站在 270° 环幕落地窗前俯瞰跨海大桥车流，这座繁华都市终于为你亮灯！',
    desc: '三十日安家核心里程碑！暗奢黑曜石与香槟金 270° 环幕大平层，配云端威士忌酒廊！每日高奢物业 ◈180，每单小费 +◈88。',
  },
  {
    id: 'cliff_mansion',
    tier: '传世神豪庄园',
    name: '半山悬崖无边泳池庄园',
    price: 118000,
    dailyRent: 320,
    tipBonus: 165,
    nightNote: '泡在悬崖无边际泳池里看海面月光，明天继续开超跑出门听乘客聊八卦！',
    desc: '依山傍海的卡拉拉纯白宫殿庄园，配私人艺术画廊、三角钢琴、海景浴缸与无边泳池！每日庄园泳池养护 ◈320，每单尊享小费 +◈165！',
  },
];

const SAVE_KEY = 'next_stop_home_save_v3';
const PRIVACY_AGREE_KEY = 'next_stop_home_privacy_agreed_v1';
const DREAM_HOUSE_PRICE = 52000;

// 手机外卖直送菜单（价格与恢复量严格正相关，含外送便利溢价）
const TAKEOUT_MENU = [
  {
    id: 'breakfast_combo',
    name: '现磨豆浆 + 鲜肉生煎套餐',
    kind: 'food',
    cost: 12,
    energy: 34,
    health: 10,
    badge: '体力+34 · 健康+10',
    image: './assets/takeout/breakfast_combo.svg',
    desc: '热乎养胃早餐直送车窗 · 体力 +34 / 健康 +10',
  },
  {
    id: 'milk_tea',
    name: '手打柠檬冰红茶 · 午后解腻',
    kind: 'food',
    cost: 15,
    energy: 40,
    health: 11,
    badge: '体力+40 · 健康+11',
    image: './assets/takeout/milk_tea.svg',
    desc: '鲜切香水柠檬现捣，午后跑单提神又解腻 · 体力 +40 / 健康 +11',
  },
  {
    id: 'coffee_latte',
    name: '海盐冰美式 · 提神特调',
    kind: 'food',
    cost: 18,
    energy: 48,
    health: 12,
    badge: '体力+48 · 健康+12',
    image: './assets/takeout/coffee_latte.svg',
    desc: '骑手 3 分钟直送车窗，瞬间驱散困意 · 体力 +48 / 健康 +12',
  },
  {
    id: 'beef_noodle',
    name: '红烧大块牛肉刀削面',
    kind: 'food',
    cost: 22,
    energy: 56,
    health: 18,
    badge: '体力+56 · 健康+18',
    image: './assets/takeout/beef_noodle.svg',
    desc: '筋道宽面配浓郁原汤，连跑几单胃里暖洋洋 · 体力 +56 / 健康 +18',
  },
  {
    id: 'fruit_platter',
    name: '冰镇鲜切水果维C拼盘',
    kind: 'food',
    cost: 26,
    energy: 44,
    health: 36,
    badge: '体力+44 · 健康+36',
    image: './assets/takeout/fruit_platter.svg',
    desc: '芒果西瓜配蓝莓，补充维C久坐不犯困 · 体力 +44 / 健康 +36',
  },
  {
    id: 'roast_rice',
    name: '广式叉烧烧鸭双拼饭',
    kind: 'food',
    cost: 28,
    energy: 68,
    health: 24,
    badge: '体力+68 · 健康+24',
    image: './assets/takeout/roast_rice.svg',
    desc: '扎实碳水配时蔬，跑完晚高峰不发慌 · 体力 +68 / 健康 +24',
  },
  {
    id: 'night_bbq',
    name: '深夜炭火烤串小龙虾盒',
    kind: 'food',
    cost: 34,
    energy: 76,
    health: 28,
    badge: '体力+76 · 健康+28',
    image: './assets/takeout/night_bbq.svg',
    desc: '十三香小龙虾配炭烤羊肉串，夜班司机专属慰藉 · 体力 +76 / 健康 +28',
  },
  {
    id: 'seafood_porridge',
    name: '砂锅瑶柱海鲜养胃粥',
    kind: 'food',
    cost: 40,
    energy: 80,
    health: 45,
    badge: '体力+80 · 健康+45',
    image: './assets/takeout/seafood_porridge.svg',
    desc: '温润滋补不伤胃，大幅恢复体力与健康 · 体力 +80 / 健康 +45',
  },
  {
    id: 'instant_lottery',
    name: '跑腿代买 · 好运刮刮乐',
    kind: 'lottery',
    cost: 20,
    energy: 0,
    health: 0,
    badge: '最高立中 ◈288',
    image: './assets/takeout/instant_lottery.svg',
    desc: '骑手顺路从福彩站代买一张（含 ◈5 跑腿费），当场开奖最高立中 ◈288！',
  },
];

class NextStopHomeGame {
  constructor() {
    this.sound = new SoundManager();
    this.keys = {};
    this.state = this._loadState();

    this.speed = 0;
    this.prevSpeed = 0;
    this.steer = 0;
    this.fuel = typeof this.state.runtimeFuel === 'number' ? this.state.runtimeFuel : 100;
    this.comfort = 100;
    this.dayMinutes =
      typeof this.state.runtimeMinutes === 'number' ? this.state.runtimeMinutes : 8 * 60 + 30;
    this.dayOrders = this.state.runtimeDayOrders || 0;
    this.dayEarned = this.state.runtimeDayEarned || 0;
    this.dayGoalClaimed = Boolean(this.state.runtimeGoalClaimed);
    this.isRaining = false;

    // 视角与车灯状态：'cockpit' (第一人称车内) | 'chase' (第三人称追尾看全车)
    this.cameraMode = this.state.cameraMode || 'cockpit';
    this.chaseCamLagX = 0;
    this.exteriorCarObj = null;
    this.headlightSpot = null;
    this.headlightMode = 'auto'; // 'auto' 自动感光 | 'on' 常亮 | 'off' 强制关闭
    this._tmpCamDir = new THREE.Vector3();
    this._tmpCamFwd = { x: 0, z: -1 };
    this._lastShadowUpdate = 0;

    this.redLightCooldown = 0;
    this.lowFuelWarned = false;
    this.isCharging = false;
    this.chargePaid = false;
    this.autoSaveAccum = 0;

    // 实时热力溢价商圈（全城动态爆单事件）+ 三选一派单大厅 + 小地图缩放档位
    this.surgeLandmark = LANDMARKS[1];
    this.activeHotspot = { landmarkId: 'cbd', title: '金融区晚高峰打车潮', short: '金融潮汐', mult: 1.4 };
    this.surgeTimer = 95;
    this._wiperSoundTimer = 0;
    this.offerPool = [];
    this.minimapWide = false;
    this.freeNavTarget = null;
    this.worldMapTab = 'scenic';
    this.worldMapSelected = null;
    this.worldMapHitPins = [];

    // 严格控制剧情弹出节奏：约 80% 订单纯享驾驶，绝不频繁打断
    this.orderPhase = 'idle';
    this.activeOrder = null;
    this.offerCooldown = 1.4;
    this.pendingDilemmaTimer = null;
    this.activeDilemma = null;
    this.ordersSinceDrama = 2;
    this.arcPlayedToday = Boolean(this.state.runtimeArcPlayed);
    this.lastArcId = null;
    this.lastDilemmaId = null;
    this.recentDilemmaIds = [];
    this.recentRegularIndices = [];

    this.currentPhoneTab = 'dispatch';
    this.assetSubTab = 'cars';

    this.showroom = null;
    this.srKind = 'car';
    this.srSelectedId = 'coupe_cyan';

    this.isMobile =
      window.matchMedia('(pointer: coarse)').matches ||
      /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    this.qualityHigh =
      typeof this.state.qualityHigh === 'boolean' ? this.state.qualityHigh : !this.isMobile;
    this.stableCamera =
      typeof this.state.stableCamera === 'boolean' ? this.state.stableCamera : true;
    this.steerMode = this.state.steerMode === 'wheel' ? 'wheel' : 'buttons';
    this.touchSteerValue = 0;
    this._steerBtnDir = 0;
    this._steerBtnHold = 0;
    this._touchBrakeActive = false;
    this._touchGasActive = false;
    this._mobilePhoneOpen = false;
    this._mobileOfferIdx = 0;
    this._mobileOfferDismissed = false;
    this.currentTurnHint = '';
    this.turnSignal = 0;
    this.blinkTimer = 0;
    this.blinkOn = false;
    this.blinkTurnEngaged = false;
    this.harshDriveCooldown = 0;
    this.smoothDriveTimer = 0;
    this.smoothPraiseDone = false;
    this.acTemp = typeof this.state.runtimeAcTemp === 'number' ? this.state.runtimeAcTemp : 23.5;
    this.continuousDriveMins = typeof this.state.runtimeContinuousDriveMins === 'number' ? this.state.runtimeContinuousDriveMins : 0;
    this.fatigueLocked = Boolean(this.state.runtimeFatigueLocked);
    this._fatigueNapInterval = null;
    this._scenicCheckTimer = 0;
    this._fwdVec = new THREE.Vector3();
    this._upAxis = new THREE.Vector3(0, 1, 0);
    this._hotDom = {};

    // 开始页 / 自由巡游 / 下车步行 / 经营状态 / 违章拘留
    this.onTitleScreen = true;
    this.isFreeRoam = false;
    this.isWalking = false;
    this.isInJail = false;
    this.jailInteractTarget = null;
    this.isInHome = false;
    this.currentInteriorType = null;
    this.currentHomeId = null;
    this.currentShop = null;
    this.homeInteractTarget = null;
    this.curbTarget = null;
    this._homeRelaxedToday = false;
    this._shopRestedToday = false;
    this._homeUsedToday = new Set();
    this.walkYaw = 0;
    this.walkPitch = 0;
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.walkInteractTarget = null;
    this.energy = typeof this.state.runtimeEnergy === 'number' ? this.state.runtimeEnergy : 100;
    this.health = typeof this.state.runtimeHealth === 'number' ? this.state.runtimeHealth : 100;
    this.carDamage = typeof this.state.runtimeDamage === 'number' ? this.state.runtimeDamage : 0;
    this.parkWaitMode = false;
    this.cruiseActive = false;
    this.cruiseTargetSpeed = 0;
    this.hazardLights = false;
    this.touchGear = 'D';
    this.orderFilter = 'all';
    this.timeMode = this.state.timeMode || 'auto';
    this.weatherMode = this.state.weatherMode || 'auto';
    this.snowEnabled = this.weatherMode === 'snow';
    this.srDoorsOpen = true;
    this.speedingTimer = 0;
    this.speedingCooldown = 0;
    this.crashPenaltyCooldown = 0;

    this._boot();
  }

  _cacheHotDOM() {
    const modalIds = [
      'origin-modal',
      'morning-modal',
      'dilemma-modal',
      'settle-modal',
      'day-modal',
      'ending-modal',
      'showroom-modal',
      'controls-modal',
      'license-repair-modal',
      'car-repair-modal',
      'scenic-book-modal',
      'fatigue-rest-modal',
      'jail-modal',
      'world-map-modal',
      'privacy-modal',
    ];
    this._hotDom = {
      speed: document.getElementById('hud-speed'),
      gear: document.getElementById('hud-gear'),
      fuel: document.getElementById('hud-fuel'),
      fuelGhost: document.getElementById('hud-fuel-ghost'),
      energyFill: document.getElementById('hud-energy-fill'),
      energyGhost: document.getElementById('hud-energy-ghost'),
      healthFill: document.getElementById('hud-health-fill'),
      healthGhost: document.getElementById('hud-health-ghost'),
      damageFill: document.getElementById('hud-damage-fill'),
      damageGhost: document.getElementById('hud-damage-ghost'),
      range: document.getElementById('hud-range'),
      rescueBtn: document.getElementById('btn-rescue-charge'),
      comfortNum: document.getElementById('hud-comfort-num'),
      damage: document.getElementById('hud-damage'),
      chipDamage: document.getElementById('chip-damage'),
      energy: document.getElementById('hud-energy'),
      chipEnergy: document.getElementById('chip-energy'),
      health: document.getElementById('hud-health'),
      chipHealth: document.getElementById('chip-health'),
      license: document.getElementById('hud-license'),
      chipLicense: document.getElementById('chip-license'),
      curbCard: document.getElementById('curb-action-card'),
      curbBadge: document.getElementById('curb-card-badge'),
      curbTitle: document.getElementById('curb-card-title'),
      curbSub: document.getElementById('curb-card-sub'),
      curbBtn: document.getElementById('btn-curb-action'),
      phoneEl: document.getElementById('phone-widget'),
      showroomModal: document.getElementById('showroom-modal'),
      modalEls: modalIds.map((id) => document.getElementById(id)).filter(Boolean),
      minimapCanvas: document.getElementById('minimap-canvas'),
      minimapZone: document.getElementById('minimap-zone'),
      minimapScaleTag: document.getElementById('minimap-scale-tag'),
      minimapTurnHint: document.getElementById('minimap-turn-hint'),
      mobileMinimapCanvas: document.getElementById('mobile-minimap-canvas'),
      mgpsZone: document.getElementById('mgps-zone'),
      mgpsSurge: document.getElementById('mgps-surge'),
      mgpsTurn: document.getElementById('mgps-turn'),
      mobileTripStrip: document.getElementById('mobile-trip-strip'),
      mtripPhase: document.getElementById('mtrip-phase'),
      mtripDist: document.getElementById('mtrip-dist'),
      mtripDest: document.getElementById('mtrip-dest'),
      mobileOfferToast: document.getElementById('mobile-offer-toast'),
      mphoneBadge: document.getElementById('mphone-badge'),
      freeNavBanner: document.getElementById('free-nav-banner'),
      freeNavName: document.getElementById('free-nav-name'),
      freeNavDist: document.getElementById('free-nav-dist'),
      redlightWarn: document.getElementById('redlight-warn'),
      navTimer: document.getElementById('nav-timer'),
      activeDistPill: document.getElementById('active-dist-pill'),
    };
    this._lastHudVals = {};
    this._lastCurbKey = '';
  }

  async _boot() {
    window.__handleAndroidBack = () => this._handleAndroidBack();
    this._cacheHotDOM();
    await this._initThree();
    this._bindUI();
    this._initVolumeControls();
    this._initPhoneDrag();
    this._rollSurgeZone(true);
    this._applyCarStyle();
    this._applyCameraMode(true);
    this._applySteerMode(true);
    this._syncMobileHudMode();
    this._applyGraphicsQuality(true);
    this._ensureDailyEvent();
    this._applyTimeMode(true);
    this._applyWeatherMode(true);
    if (this.playerRig) {
      // 防旧存档卡死保护：若上次停在新增树木/石头碰撞体内，自动微调回最近无障碍路面
      if (this._hasCollisionAt(this.playerRig.position.x, this.playerRig.position.z).hit) {
        this._recoverCar();
      }
      if (typeof this.world?.getGroundHeight === 'function') {
        this.playerRig.position.y = this.world.getGroundHeight(this.playerRig.position.x, this.playerRig.position.z);
      }
    }
    this._restoreSavedOrderIfAny();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._renderPhoneNotes();

    const loaderEl = document.getElementById('loading-overlay');
    if (loaderEl) {
      if (this.isMobile) {
        loaderEl.remove();
      } else {
        loaderEl.style.opacity = '0';
        setTimeout(() => loaderEl.remove(), 380);
      }
    }

    this._openTitleScreen();
    this._checkFirstLaunchPrivacy();

    // 等载入遮罩彻底销毁且移动端横屏布局稳定后再挂载 WebGLRenderer，避免 Android WebView 砖块缓存裁剪
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    this._mountRenderer();
    this._bindWalkControls();

    this.lastTime = performance.now();
    this._loop = this._loop.bind(this);
    this._rafId = requestAnimationFrame(this._loop);
  }

  _defaultState() {
    return {
      day: 1,
      money: 300,
      rating: 4.95,
      totalOrders: 0,
      originId: 'youth',
      originChosen: false,
      ownedCars: ['ev_compact'],
      equippedCar: 'ev_compact',
      carPaints: {},
      trialCarId: null,
      lastTrialDay: 0,
      hasUsedTrial: false,
      ownedHouses: ['shared_room'],
      equippedHouse: 'shared_room',
      currentEventId: 'normal_sunny',
      arcProgress: {},
      dreamAchieved: false,
      day30Shown: false,
      licensePoints: 12,
      licenseStudyDay: 0,
      licenseStudyCount: 0,
      licenseCourseDay: 0,
      fleetDrivers: [],
      carLoans: [],
      discoveredScenics: [],
      jailCount: 0,
      jailDaysLeft: 0,
      jailTotalDays: 0,
      jailReason: '',
      cleanOrderStreak: 0,
      phonePos: null,
      cameraMode: 'cockpit',
      qualityHigh: null,
      stableCamera: true,
      steerMode: null,
      timeMode: 'auto',
      weatherMode: 'auto',
      snowEnabled: false,
      audioVolumes: null,
      runtimeFuel: 100,
      runtimeEnergy: 100,
      runtimeHealth: 100,
      runtimeDamage: 0,
      runtimeMinutes: 8 * 60 + 30,
      runtimeDayOrders: 0,
      runtimeDayEarned: 0,
      runtimeGoalClaimed: false,
      runtimeArcPlayed: false,
      runtimePos: null,
      runtimeOrderPhase: 'idle',
      runtimeActiveOrder: null,
      runtimeComfort: 100,
      runtimeAcTemp: 23.5,
      runtimeContinuousDriveMins: 0,
      runtimeFatigueLocked: false,
    };
  }

  _loadState() {
    const fallback = this._defaultState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      const num = (v, def, min = -Infinity, max = Infinity) =>
        typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
      const ownedCars = Array.isArray(parsed.ownedCars) && parsed.ownedCars.length
        ? [...new Set(parsed.ownedCars.filter((id) => CARS.some((c) => c.id === id)))]
        : [...fallback.ownedCars];
      if (!ownedCars.length) ownedCars.push(...fallback.ownedCars);
      const ownedHouses = Array.isArray(parsed.ownedHouses) && parsed.ownedHouses.length
        ? [...new Set(parsed.ownedHouses.filter((id) => HOUSES.some((h) => h.id === id)))]
        : [...fallback.ownedHouses];
      if (!ownedHouses.length) ownedHouses.push(...fallback.ownedHouses);
      const equippedCar = ownedCars.includes(parsed.equippedCar) ? parsed.equippedCar : ownedCars[0];
      const equippedHouse = ownedHouses.includes(parsed.equippedHouse) ? parsed.equippedHouse : ownedHouses[0];
      const day = Math.floor(num(parsed.day, fallback.day, 1));
      const totalOrders = Math.floor(num(parsed.totalOrders, fallback.totalOrders, 0));
      const isExistingProgress = day > 1 || totalOrders > 0;
      const loadedMoney = Math.round(num(parsed.money, fallback.money, 0));
      return {
        ...fallback,
        ...parsed,
        day,
        money: loadedMoney,
        rating: Math.round(num(parsed.rating, fallback.rating, 1, 5) * 100) / 100,
        totalOrders,
        ownedCars,
        ownedHouses,
        equippedCar,
        equippedHouse,
        originChosen: parsed.originChosen ?? isExistingProgress,
        carPaints: parsed.carPaints && typeof parsed.carPaints === 'object' ? { ...parsed.carPaints } : {},
        licensePoints: Math.round(num(parsed.licensePoints, 12, 0, 12)),
        fleetDrivers: Array.isArray(parsed.fleetDrivers)
          ? [...new Set(parsed.fleetDrivers.filter((id) => ownedCars.includes(id) && id !== equippedCar))]
          : [],
        carLoans: Array.isArray(parsed.carLoans)
          ? parsed.carLoans.filter((l) => l && l.carId && l.daysLeft > 0 && l.remainingDebt > 0)
          : [],
        discoveredScenics: Array.isArray(parsed.discoveredScenics)
          ? [...new Set(parsed.discoveredScenics.filter((id) => SCENIC_SPOTS.some((s) => s.id === id)))]
          : [],
        jailDaysLeft: Math.floor(num(parsed.jailDaysLeft, 0, 0)),
        jailTotalDays: Math.floor(num(parsed.jailTotalDays, 0, 0)),
        arcProgress: { ...fallback.arcProgress, ...(parsed.arcProgress && typeof parsed.arcProgress === 'object' ? parsed.arcProgress : {}) },
      };
    } catch {
      return fallback;
    }
  }

  _saveState() {
    if (this._skipSaveOnUnload) return;
    try {
      this.state.cameraMode = this.cameraMode;
      this.state.qualityHigh = this.qualityHigh;
      this.state.stableCamera = this.stableCamera;
      this.state.steerMode = this.steerMode;
      this.state.timeMode = this.timeMode;
      this.state.weatherMode = this.weatherMode;
      this.state.snowEnabled = this.snowEnabled;
      this.state.runtimeFuel = Math.round(this.fuel * 10) / 10;
      this.state.runtimeEnergy = Math.round(this.energy * 10) / 10;
      this.state.runtimeHealth = Math.round(this.health * 10) / 10;
      this.state.runtimeDamage = Math.round(this.carDamage * 10) / 10;
      this.state.runtimeMinutes = Math.round(this.dayMinutes);
      this.state.runtimeDayOrders = this.dayOrders;
      this.state.runtimeDayEarned = this.dayEarned;
      this.state.runtimeGoalClaimed = this.dayGoalClaimed;
      this.state.runtimeArcPlayed = this.arcPlayedToday;
      this.state.runtimeAcTemp = this.acTemp;
      this.state.runtimeContinuousDriveMins = Math.round(this.continuousDriveMins || 0);
      this.state.runtimeFatigueLocked = Boolean(this.fatigueLocked);
      const isActiveRide =
        this.orderPhase === 'to_pickup' ||
        this.orderPhase === 'to_waypoint' ||
        this.orderPhase === 'to_dropoff' ||
        this.orderPhase === 'to_carpool';
      this.state.runtimeOrderPhase = isActiveRide ? this.orderPhase : 'idle';
      this.state.runtimeActiveOrder = isActiveRide ? this.activeOrder : null;
      this.state.runtimeComfort = Math.round(this.comfort);
      if (this.playerRig) {
        this.state.runtimePos = {
          x: Math.round(this.playerRig.position.x * 10) / 10,
          z: Math.round(this.playerRig.position.z * 10) / 10,
          ry: Math.round(this.playerRig.rotation.y * 100) / 100,
        };
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  // 断点续跑：若切后台或重载前正在送单，无缝恢复订单进度与路边候车乘客
  _restoreSavedOrderIfAny() {
    const ph = this.state.runtimeOrderPhase;
    const ord = this.state.runtimeActiveOrder;
    if (
      !ord ||
      (ph !== 'to_pickup' && ph !== 'to_waypoint' && ph !== 'to_dropoff' && ph !== 'to_carpool')
    ) {
      return;
    }
    this.activeOrder = ord;
    this.orderPhase = ph;
    this.comfort = typeof this.state.runtimeComfort === 'number' ? this.state.runtimeComfort : 100;
    if (ph === 'to_carpool' && Array.isArray(ord.carpoolLegs)) {
      const stops = this._getCarpoolStops();
      const valid =
        ord.activeTarget &&
        stops.some(
          (s) => s.legId === ord.activeTarget.legId && s.action === ord.activeTarget.action
        );
      if (!valid) {
        this._selectBestNextCarpoolTarget();
      }
      this._applyCarpoolBeacon();
    } else if (ph === 'to_pickup') {
      this.world.setBeacon(true, ord.pickup.x, ord.pickup.z, false);
    } else if (ph === 'to_waypoint' && ord.waypoint) {
      this.world.setBeacon(true, ord.waypoint.x, ord.waypoint.z, false, 3);
    } else if (ph === 'to_dropoff') {
      this.world.setBeacon(true, ord.dropoff.x, ord.dropoff.z, true);
    }
    this._syncPhoneUI();
  }

  _resetSave() {
    this._skipSaveOnUnload = true;
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    window.location.reload();
  }

  // 预留合规商业化钩子：本地/买断版直接秒领，后续上 TapTap ADN 或微信小游戏只需在此接入激励视频回调
  _triggerRewardedPerk(onGranted) {
    if (typeof window.AGY_REWARDED_AD_HOOK === 'function') {
      window.AGY_REWARDED_AD_HOOK(onGranted);
      return;
    }
    onGranted();
  }

  _getCurrentOrigin() {
    return ORIGINS.find((o) => o.id === this.state.originId) || ORIGINS[0];
  }

  _getDiscountedPrice(rawPrice) {
    const origin = this._getCurrentOrigin();
    return Math.round(rawPrice * (origin.assetDiscount || 1.0));
  }

  _openOriginModal() {
    const box = document.getElementById('origin-list');
    box.innerHTML = '';
    ORIGINS.forEach((org) => {
      const card = document.createElement('div');
      card.className = 'origin-item';
      card.innerHTML = `
        <div class="origin-item-main">
          <div class="origin-item-head">
            <span class="origin-item-name">${org.name}</span>
            <span class="origin-item-badge">${org.badge}</span>
          </div>
          <div class="origin-item-desc">${org.desc}</div>
          <div class="origin-item-perk">${org.perkText}</div>
        </div>
        <button class="origin-go-btn">以此开局 »</button>
      `;
      card.addEventListener('click', () => this._selectOrigin(org));
      box.appendChild(card);
    });
    document.getElementById('origin-modal').classList.remove('hidden');
  }

  _selectOrigin(org) {
    this.sound.ensureCtx();
    this.state.originId = org.id;
    this.state.originChosen = true;
    this.state.money = org.startMoney;
    this.state.ownedCars = org.startCar === 'ev_compact' ? ['ev_compact'] : ['ev_compact', org.startCar];
    this.state.equippedCar = org.startCar;
    this.state.ownedHouses = [org.startHouse];
    this.state.equippedHouse = org.startHouse;
    this._saveState();

    document.getElementById('origin-modal').classList.add('hidden');
    this.world.setActiveHome?.(this.state.equippedHouse);
    this._applyCarStyle();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._showToast(`已选择身份「${org.name}」`);
    this._openMorningModal();
  }

  async _initThree() {
    this.scene = new THREE.Scene();
    this.texLib = new TextureLibrary(null, this.isMobile);
    this.modelLib = new ModelLibrary(this.isMobile);

    let texPct = 0;
    let modPct = 0;
    const barEl = document.getElementById('loading-bar-inner');
    const txtEl = document.getElementById('loading-text');
    const syncLoadBar = () => {
      const pct = Math.min(100, Math.max(8, Math.round(texPct * 0.35 + modPct * 0.65)));
      if (barEl) barEl.style.width = `${pct}%`;
      if (txtEl) txtEl.textContent = `正在载入 3D 海岸城区与人物模型 (${pct}%)...`;
    };

    await Promise.all([
      this.texLib.loadAll((done, total) => {
        texPct = (done / Math.max(1, total)) * 100;
        syncLoadBar();
      }),
      this.modelLib.loadAll((done, total) => {
        modPct = (done / Math.max(1, total)) * 100;
        syncLoadBar();
      }),
    ]);

    this.world = new CityWorld(this.scene, this.texLib, this.isMobile, this.modelLib);
    this.world.setActiveHome?.(this.state.equippedHouse);

    this.playerRig = new THREE.Group();
    if (this.state.runtimePos && typeof this.state.runtimePos.x === 'number') {
      let sx = this.state.runtimePos.x;
      let sz = this.state.runtimePos.z;
      const onAnyRoad = ROAD_COORDS.some((c) => Math.abs(sx - c) < 7.2 || Math.abs(sz - c) < 7.2);
      if (!onAnyRoad) {
        let bestC = ROAD_COORDS[0];
        for (const c of ROAD_COORDS) {
          if (Math.abs(sx - c) < Math.abs(sx - bestC)) bestC = c;
        }
        sx = bestC;
      }
      this.playerRig.position.set(sx, 0, sz);
      this.playerRig.rotation.y = this.state.runtimePos.ry || 0;
    } else {
      this.playerRig.position.set(-60, 0, 0);
      this.playerRig.rotation.y = 0;
    }
    this.scene.add(this.playerRig);

    this.camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.25, 960);
    this.camera.position.set(-0.32, 1.24, 0.05);
    this.playerRig.add(this.camera);

    this.cockpit = new Cockpit(this.texLib);
    this.cockpit.group.position.set(0, 1.24, 0);
    this.playerRig.add(this.cockpit.group);

    // 真实 3D 车头聚光大灯（仅夜间/雨雾开启，白天完全关闭以省片元着色器开销）
    this.headlightSpot = new THREE.SpotLight(0xfffbeb, 0, 44, 0.52, 0.6, 1.15);
    this.headlightSpot.position.set(0, 0.85, -1.7);
    this.headlightSpot.target.position.set(0, 0.05, -20);
    this.headlightSpot.visible = false;
    this.playerRig.add(this.headlightSpot);
    this.playerRig.add(this.headlightSpot.target);
  }

  _mountRenderer() {
    const oldCanvas = document.getElementById('game-canvas');
    const canvas = document.createElement('canvas');
    canvas.id = 'game-canvas';
    if (oldCanvas) {
      oldCanvas.replaceWith(canvas);
    } else {
      document.body.prepend(canvas);
    }

    const initPR = this._getTargetPixelRatio();
    const initW = Math.max(1, Math.round(window.innerWidth || document.documentElement.clientWidth || 915));
    const initH = Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 412));
    canvas.width = Math.max(1, Math.floor(initW * initPR));
    canvas.height = Math.max(1, Math.floor(initH * initPR));

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
    canvas.style.width = '';
    canvas.style.height = '';
    this.renderer.setPixelRatio(initPR);
    this.renderer.setSize(initW, initH, false);
    this.renderer.setScissor(0, 0, initW, initH);
    this.renderer.shadowMap.enabled = this.qualityHigh;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.shadowMap.type = this.isMobile ? THREE.BasicShadowMap : THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    const syncViewport = () => {
      const vw = Math.round(canvas.clientWidth || window.innerWidth || window.visualViewport?.width || 0);
      const vh = Math.round(canvas.clientHeight || window.innerHeight || window.visualViewport?.height || 0);
      if (vw < 10 || vh < 10) return;
      this.camera.aspect = vw / vh;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this._getTargetPixelRatio());
      this.renderer.setSize(vw, vh, false);
      this.renderer.setScissor(0, 0, vw, vh);
      if (this.showroom && !document.getElementById('showroom-modal').classList.contains('hidden')) {
        this.showroom.resize();
      }
    };
    const syncViewportDelayed = () => {
      syncViewport();
      requestAnimationFrame(syncViewport);
      setTimeout(syncViewport, 180);
      setTimeout(syncViewport, 420);
    };
    window.addEventListener('resize', syncViewport);
    window.visualViewport?.addEventListener('resize', syncViewport);
    document.addEventListener('fullscreenchange', syncViewportDelayed);
    document.addEventListener('webkitfullscreenchange', syncViewportDelayed);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => syncViewport()).observe(document.documentElement);
    }
    window.addEventListener('orientationchange', syncViewportDelayed);
    this._syncViewport = syncViewport;
    syncViewportDelayed();

    // 手机端切后台/锁屏防丢档保障 + 彻底暂停渲染循环与音频防发热掉电
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (this._rafId) {
          cancelAnimationFrame(this._rafId);
          this._rafId = null;
        }
        this._clearTouchInputs();
        this._saveState();
        this.sound.setSuspended(true);
      } else {
        this.sound.setSuspended(false);
        syncViewport();
        this.lastTime = performance.now();
        if (!this._rafId) {
          this._rafId = requestAnimationFrame(this._loop);
        }
      }
    });
    window.addEventListener('blur', () => this._clearTouchInputs());
    window.addEventListener('pagehide', () => this._saveState());
  }

  _getCarPaintHex(carId) {
    const val = this.state.carPaints?.[carId];
    return typeof val === 'number' ? val : null;
  }

  _rebuildExteriorCar() {
    if (this.exteriorCarObj) {
      disposeOwnedSubtree(this.exteriorCarObj.root);
      this.playerRig.remove(this.exteriorCarObj.root);
      this.exteriorCarObj = null;
    }
    const car = this._getCurrentCar();
    this.exteriorCarObj = buildExteriorCarObject(car.id, {
      drivingMode: true,
      modelLib: this.modelLib,
      customColorHex: this._getCarPaintHex(car.id),
    });
    this.exteriorCarObj.bodyMeshGroup.visible =
      this.cameraMode === 'chase' || this.isWalking || this.onTitleScreen;
    if (this.onTitleScreen && this.exteriorCarObj.groundBeamGroup) {
      this.exteriorCarObj.groundBeamGroup.visible = true;
    }
    this.playerRig.add(this.exteriorCarObj.root);
  }

  _syncCockpitLight() {
    if (this.cockpit?.cabinLight) {
      this.cockpit.cabinLight.visible = Boolean(
        this.cockpit.group?.visible &&
          (!this.isMobile || this.qualityHigh) &&
          !this.isWalking &&
          !this.isInHome &&
          !this.isInJail &&
          !this.onTitleScreen
      );
    }
  }

  _applyCameraMode(silent = false) {
    if (this.isWalking) return;
    const isChase = this.cameraMode === 'chase';
    this.cockpit.group.visible = !isChase;
    this._syncCockpitLight();
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = isChase;
    }
    if (!isChase) {
      const eyeY = this._getCockpitEyeHeight(this._getCurrentCar());
      this.camera.position.set(-0.32, eyeY, 0.05);
      this.camera.rotation.set(0, 0, 0);
    } else {
      this.camera.position.set(0, 2.55, 6.2);
      this.camera.lookAt(
        this.playerRig.position.x,
        this.playerRig.position.y + 0.9,
        this.playerRig.position.z
      );
      this.camera.rotation.set(-0.22, 0, 0);
    }
    const btn = document.getElementById('btn-camera');
    if (btn) {
      const lbl = btn.querySelector('.pill-txt') || btn;
      lbl.textContent = isChase ? '追尾' : '车内';
    }
    const touchCamBtn = document.getElementById('btn-touch-camera');
    if (touchCamBtn) {
      touchCamBtn.textContent = isChase ? '追尾' : '车内';
    }
    if (this.renderer?.shadowMap?.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (!silent) {
      this._saveState();
      this._showToast(isChase ? '已切换至第三人称追尾视角（可饱览座驾全貌）' : '已切换至第一人称驾驶舱视角');
    }
  }

  _toggleCameraMode() {
    if (this.isWalking) {
      this._showToast('步行状态下为第一人称街景视角，上车后可切换追尾视角');
      return;
    }
    this.cameraMode = this.cameraMode === 'cockpit' ? 'chase' : 'cockpit';
    this._applyCameraMode(false);
  }

  _ensureShowroom() {
    if (this.showroom) return this.showroom;
    const srCanvas = document.getElementById('showroom-canvas');
    if (!srCanvas || !this.renderer) return null;
    this.showroom = new ShowroomPreview(srCanvas, this.texLib.hdrSky, this.modelLib, this.renderer);
    this.showroom.setQuality?.(this.qualityHigh);
    return this.showroom;
  }

  _getTargetPixelRatio() {
    if (this.isMobile) {
      const mCap = this.qualityHigh ? 1.2 : 0.95;
      return Math.min(window.devicePixelRatio || 1, mCap);
    }
    const vw = Math.max(1, window.innerWidth || 1280);
    const vh = Math.max(1, window.innerHeight || 720);
    const pixelBudget = this.qualityHigh ? 1850000 : 1050000;
    const budgetRatio = Math.sqrt(pixelBudget / (vw * vh));
    const cap = Math.min(this.qualityHigh ? 1.25 : 1.0, Math.max(0.85, budgetRatio));
    return Math.min(window.devicePixelRatio || 1, cap);
  }

  _fmtBtnLabel(label) {
    return this.isMobile ? String(label || '').replace(/\s*\[[A-Z]\]/g, '') : String(label || '');
  }

  _applySteerMode(silent = false) {
    const isWheel = this.steerMode === 'wheel';
    document.body.classList.toggle('steer-wheel-mode', isWheel);
    const drawerBtn = document.getElementById('btn-steer-mode');
    if (drawerBtn) drawerBtn.textContent = isWheel ? '转向:方向盘' : '转向:左右键';
    const quickBtn = document.getElementById('btn-steer-mode-quick');
    if (quickBtn) quickBtn.textContent = isWheel ? '切按键' : '方向盘';
    this.touchSteerValue = 0;
    this._steerBtnDir = 0;
    this._steerBtnHold = 0;
    const steerKnob = document.getElementById('steer-knob');
    if (steerKnob) {
      steerKnob.classList.remove('is-steering');
      steerKnob.style.transform = 'rotate(0deg)';
    }
    document.getElementById('touch-steer-pad')?.classList.remove('steer-left', 'steer-right');
    document.querySelectorAll('.steer-arrow-btn.pressed').forEach((el) => el.classList.remove('pressed'));
    if (!silent) {
      this._saveState();
      this._showToast(isWheel ? '已切换为虚拟方向盘转向（可随时点左下角切回）' : '已切换为左右按键转向（支持单指滑动换向）');
    }
  }

  _clearTouchInputs() {
    this.keys = {};
    this.touchSteerValue = 0;
    this._steerBtnDir = 0;
    this._steerBtnHold = 0;
    this._touchBrakeActive = false;
    this._touchGasActive = false;
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    const steerKnob = document.getElementById('steer-knob');
    if (steerKnob) {
      steerKnob.classList.remove('is-steering');
      steerKnob.style.transform = 'rotate(0deg)';
    }
    document.getElementById('touch-steer-pad')?.classList.remove('steer-left', 'steer-right');
    document.querySelectorAll('.steer-arrow-btn.pressed, .pedal-btn.pressed').forEach((el) => el.classList.remove('pressed'));
  }

  _applyGraphicsQuality(silent = false) {
    document.body.classList.toggle('low-perf', !this.qualityHigh);
    if (this.renderer) {
      this.renderer.setPixelRatio(this._getTargetPixelRatio());
      this.renderer.shadowMap.enabled = this.qualityHigh;
      if (this.qualityHigh) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this._syncViewport?.();
    }
    this._syncCockpitLight();
    if (this.showroom?.setQuality) {
      this.showroom.setQuality(this.qualityHigh);
    }
    if (this.camera) {
      this.camera.far = this.qualityHigh ? 520 : 380;
      this.camera.updateProjectionMatrix();
    }
    if (this.scene && this.scene.fog) {
      this.scene.fog.near = this.qualityHigh ? 160 : 100;
      this.scene.fog.far = this.qualityHigh ? 460 : 310;
    }
    if (this.world && this.world._savedChunkCullDist == null) {
      this.world.chunkCullDist = this.isMobile
        ? (this.qualityHigh ? 150 : 120)
        : (this.qualityHigh ? 185 : 145);
      this.world._updateChunkVisibility(this.playerRig?.position || { x: 0, z: 0 }, true);
    }
    const qBtn = document.getElementById('btn-quality');
    if (qBtn) {
      qBtn.textContent = this.qualityHigh ? '画质:高清' : '画质:流畅';
    }
    const tqState = document.getElementById('title-quality-state');
    if (tqState) {
      tqState.textContent = this.qualityHigh ? 'HD' : '流畅';
    }
    const stableBtn = document.getElementById('btn-stable-cam');
    if (stableBtn) {
      stableBtn.textContent = this.stableCamera ? '稳镜防晕:开' : '稳镜防晕:关';
    }
    if (!silent) {
      this._saveState();
      this._showToast(this.qualityHigh ? '已开启高清光影模式' : '已切换至高帧省电流畅模式');
    }
  }

  _isModalOpen() {
    if (this.onTitleScreen || this._isJailTransitioning || this._mobilePhoneOpen) return true;
    const els = this._hotDom?.modalEls;
    if (els && els.length) {
      for (let i = 0; i < els.length; i++) {
        if (!els[i].classList.contains('hidden')) return true;
      }
      return false;
    }
    return false;
  }

  _handleAndroidBack() {
    const privacyModal = document.getElementById('privacy-modal');
    if (privacyModal && !privacyModal.classList.contains('hidden')) {
      if (this._hasAgreedPrivacy()) {
        this._closePrivacyModal();
        return 'consumed';
      }
      return 'exit';
    }
    if (this.isPhotoMode) {
      this._togglePhotoMode(false);
      return 'consumed';
    }
    const moreDrawer = document.getElementById('top-more-drawer');
    const volPop = document.getElementById('volume-popover');
    if (
      (moreDrawer && !moreDrawer.classList.contains('hidden')) ||
      (volPop && !volPop.classList.contains('hidden'))
    ) {
      moreDrawer?.classList.add('hidden');
      volPop?.classList.add('hidden');
      return 'consumed';
    }
    const rwModal = document.getElementById('radial-wheel-overlay');
    if (rwModal && !rwModal.classList.contains('hidden')) {
      rwModal.classList.add('hidden');
      return 'consumed';
    }
    if (this._mobilePhoneOpen) {
      this._setMobilePhoneOpen(false);
      return 'consumed';
    }
    const wmModal = document.getElementById('world-map-modal');
    if (wmModal && !wmModal.classList.contains('hidden')) {
      this._closeWorldMap();
      return 'consumed';
    }
    const closableIds = [
      'showroom-modal',
      'controls-modal',
      'scenic-book-modal',
      'license-repair-modal',
      'car-repair-modal',
      'fatigue-rest-modal',
      'morning-modal',
    ];
    for (const id of closableIds) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        return 'consumed';
      }
    }
    const blockingIds = [
      'origin-modal',
      'dilemma-modal',
      'settle-modal',
      'day-modal',
      'ending-modal',
      'jail-modal',
    ];
    for (const id of blockingIds) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        return 'consumed';
      }
    }
    this._saveState();
    const now = Date.now();
    if (now - (this._lastBackExitTs || 0) < 2200) {
      return 'exit';
    }
    this._lastBackExitTs = now;
    this._showToast('再按一次返回键退出游戏（进度已自动保存）');
    return 'consumed';
  }

  _cancelJailTransition() {
    if (Array.isArray(this._jailTransitionTimers)) {
      this._jailTransitionTimers.forEach((id) => clearTimeout(id));
    }
    this._jailTransitionTimers = [];
    this._isJailTransitioning = false;
    const overlay = document.getElementById('jail-transition-overlay');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.classList.remove('active', 'phase-slam', 'phase-fadeout');
    }
  }

  // ===== 开始页 / 自由巡游（电影级 3D 实车环绕镜头 + 大厂极简纵列 UI） =====
  _openTitleScreen() {
    this._cancelJailTransition();
    if (this.isWalking) this._exitWalkingMode(true);
    if (this.isInHome) this._exitHomeInterior(true);
    if (this.isInJail) {
      this.isInJail = false;
      this.walkJoyX = 0;
      this.walkJoyY = 0;
      this.jailInteractTarget = null;
      document.body.classList.remove('is-in-jail');
      document.getElementById('jail-hud')?.classList.add('hidden');
      document.getElementById('btn-jail-interact')?.classList.add('hidden');
      this.world.setJailVisible?.(false);
    }
    this.onTitleScreen = true;
    this._titleOrbitAngle = 0.62;
    this.keys = {};
    this.speed = 0;
    document.body.classList.add('on-title-screen');
    const el = document.getElementById('title-screen');
    if (el) el.classList.remove('hidden');

    // 切为实车外景环绕镜头：隐藏扁平方向盘座舱，让玩家爱车在黄昏海滨光影中成为视觉主角
    if (this.cockpit) {
      this.cockpit.group.visible = false;
      this._syncCockpitLight();
    }
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = true;
      if (this.exteriorCarObj.groundBeamGroup) this.exteriorCarObj.groundBeamGroup.visible = true;
    }
    if (this.headlightSpot) {
      this.headlightSpot.visible = true;
      this.headlightSpot.intensity = 2.8;
    }
    if (this.timeMode === 'auto') {
      this.world.setDayProgress(0.73);
    }
    if (this.camera && this.camera.parent !== this.scene) {
      this.scene.attach(this.camera);
    }
    this._updateTitleShowcaseCamera(0);

    const hasSave =
      Boolean(this.state.originChosen) || this.state.day > 1 || this.state.totalOrders > 0;
    const car = this._getCurrentCar();
    const pLabel = document.getElementById('title-primary-label');
    const pSub = document.getElementById('title-primary-sub');
    const saveNote = document.getElementById('title-save-note');
    if (pLabel) pLabel.textContent = hasSave ? '继续接单人生' : '开始接单人生';
    if (pSub) {
      pSub.textContent = hasSave
        ? `第 ${this.state.day} 天 · 已完成 ${this.state.totalOrders} 单 · 继续海滨打拼`
        : '从零起步，三十天在晴空海滨城扎根安家';
    }
    if (saveNote) {
      saveNote.textContent = hasSave
        ? `本地存档已同步 · 评分 ★${this.state.rating} · 累计完成 ${this.state.totalOrders} 单`
        : '本地实时存档 · 开放世界驾驶 / 下车步行 / 归家置业';
    }

    const tdDay = document.getElementById('td-day');
    const tdMoney = document.getElementById('td-money');
    const tdLicense = document.getElementById('td-license');
    const tdCar = document.getElementById('td-car');
    if (tdDay) tdDay.textContent = String(this.state.day).padStart(2, '0');
    if (tdMoney) tdMoney.textContent = `◈${this.state.money.toLocaleString()}`;
    if (tdLicense) tdLicense.textContent = `${this.state.licensePoints ?? 12}/12`;
    if (tdCar) tdCar.textContent = car.name;

    const soundState = document.getElementById('title-sound-state');
    if (soundState) soundState.textContent = this.sound.getVolumes().enabled ? 'ON' : 'OFF';
    const qState = document.getElementById('title-quality-state');
    if (qState) qState.textContent = this.qualityHigh ? 'HD' : '流畅';
  }

  _updateTitleShowcaseCamera(dt) {
    if (!this.camera || !this.playerRig) return;
    this._titleOrbitAngle = (this._titleOrbitAngle || 0.62) + dt * 0.035;
    const carPos = this.playerRig.position;
    const carYaw = this.playerRig.rotation.y;
    const a = carYaw + this._titleOrbitAngle;
    const radius = 6.25;
    const camX = carPos.x + Math.sin(a) * radius;
    const camZ = carPos.z + Math.cos(a) * radius;
    const camY = carPos.y + 1.48 + Math.sin(this._titleOrbitAngle * 1.2) * 0.05;

    this.camera.position.set(camX, camY, camZ);
    // 三分构图：将视觉焦点略微向左偏 1.35m，让实车自然落在画面右侧 60% 区域，左侧留白给菜单
    const rightX = Math.cos(a);
    const rightZ = -Math.sin(a);
    this.camera.lookAt(carPos.x - rightX * 1.35, carPos.y + 0.85, carPos.z - rightZ * 1.35);

    if (this.exteriorCarObj && this.exteriorCarObj.scissorDoors?.length > 0) {
      this.exteriorCarObj.scissorDoors.forEach((d) => {
        const tgt = d.openRot || { x: -0.78, y: 0, z: 0.2 * d.side };
        d.pivot.rotation.x += (tgt.x - d.pivot.rotation.x) * Math.min(1, dt * 4 + 0.04);
        d.pivot.rotation.y += ((tgt.y || 0) - d.pivot.rotation.y) * Math.min(1, dt * 4 + 0.04);
        d.pivot.rotation.z += (tgt.z - d.pivot.rotation.z) * Math.min(1, dt * 4 + 0.04);
      });
    }
  }

  _closeTitleScreen() {
    this.onTitleScreen = false;
    document.body.classList.remove('on-title-screen');
    const el = document.getElementById('title-screen');
    if (el) el.classList.add('hidden');
    if (this.camera && this.playerRig && this.camera.parent !== this.playerRig) {
      this.playerRig.add(this.camera);
    }
    if (this.camera) {
      this.camera.rotation.order = 'XYZ';
    }
    this._applyTimeMode(true);
    this._applyCameraMode(true);
  }

  _startCareerFromTitle(isNew = false) {
    this.sound.ensureCtx();
    if (isNew) {
      const hasSave =
        Boolean(this.state.originChosen) || this.state.day > 1 || this.state.totalOrders > 0;
      if (hasSave && !window.confirm('开启全新人生将清空当前存档，确定重新开始吗？')) {
        return;
      }
      clearTimeout(this.pendingDilemmaTimer);
      this.activeDilemma = null;
      try { localStorage.removeItem(SAVE_KEY); } catch {}
      this.state = this._defaultState();
      this.fuel = 100;
      this.energy = 100;
      this.health = 100;
      this.carDamage = 0;
      this.comfort = 100;
      this.dayOrders = 0;
      this.dayEarned = 0;
      this.dayGoalClaimed = false;
      this.arcPlayedToday = false;
      this._homeRelaxedToday = false;
      this._shopRestedToday = false;
      this._homeUsedToday = new Set();
      this.ordersSinceDrama = 0;
      this.dayMinutes = 8 * 60 + 30;
      this.speed = 0;
      this.steer = 0;
      this.cruiseActive = false;
      this.parkWaitMode = false;
      this.freeNavTarget = null;
      this.orderPhase = 'idle';
      this.activeOrder = null;
      this.offerPool = [];
      if (this.playerRig) {
        this.playerRig.position.set(-60, 0, 0);
        this.playerRig.rotation.set(0, 0, 0);
      }
      this.world.setBeacon(false);
      this.world.setActiveHome?.(this.state.equippedHouse);
      this._applyCarStyle();
      this._applyTimeMode(true);
      this._syncPhoneUI();
      this._refreshHUD();
      this._renderPhoneAssets();
      this._renderPhoneNotes();
    }
    this.isFreeRoam = false;
    this._closeTitleScreen();
    if (!isNew && (this.state.jailDaysLeft || 0) > 0) {
      this._enterJailScene(true);
      return;
    }
    if (!this.state.originChosen) {
      this._openOriginModal();
    } else if (this.dayOrders === 0 && this.dayMinutes <= 8 * 60 + 35 && this.orderPhase === 'idle') {
      this._openMorningModal();
    }
  }

  _startFreeRoam() {
    this.sound.ensureCtx();
    this.isFreeRoam = true;
    this._closeTitleScreen();
    this._showToast('已进入自由巡游模式（免扣分免拘留，可随时下车逛街或展厅改色）');
  }

  // ===== 时段 / 雪景气氛切换 =====
  _cycleTimeMode() {
    const order = ['auto', 'day', 'dusk', 'night'];
    const idx = (order.indexOf(this.timeMode) + 1) % order.length;
    this.timeMode = order[idx];
    this._applyTimeMode(false);
    this._saveState();
  }

  _applyTimeMode(silent = false) {
    const labels = {
      auto: '时段:自动',
      day: '时段:晴昼',
      dusk: '时段:暮色',
      night: '时段:深夜极光',
    };
    const btn = document.getElementById('btn-time-cycle');
    if (btn) btn.textContent = labels[this.timeMode] || '时段:自动';

    if (this.timeMode === 'day') {
      this.world.setDayProgress(0.22);
    } else if (this.timeMode === 'dusk') {
      this.world.setDayProgress(0.76);
    } else if (this.timeMode === 'night') {
      this.world.setDayProgress(1.0);
    } else {
      this.world.setDayProgress((this.dayMinutes - 480) / 720);
    }
    if (!silent) {
      this._showToast(`天色已切换为：${labels[this.timeMode].replace('时段:', '')}`);
    }
  }

  _toggleSnow() {
    const order = ['auto', 'clear', 'rain', 'snow'];
    const idx = (order.indexOf(this.weatherMode) + 1) % order.length;
    this.weatherMode = order[idx];
    this._applyWeatherMode(false);
    this._saveState();
  }

  _applyWeatherMode(silent = false) {
    const mode = this.weatherMode || 'auto';
    const ev = this._getCurrentEvent();
    let wantRain = false;
    let wantSnow = false;
    if (mode === 'auto') {
      wantRain = Boolean(ev.forceRain);
      wantSnow = !wantRain && Boolean(ev.forceSnow);
    } else if (mode === 'rain') {
      wantRain = true;
    } else if (mode === 'snow') {
      wantSnow = true;
    }
    this.isRaining = wantRain;
    this.snowEnabled = wantSnow;
    if (typeof this.world?.setWeather === 'function') {
      this.world.setWeather(wantRain);
    }
    if (typeof this.world?.setSnow === 'function') {
      this.world.setSnow(wantSnow);
    }
    const labels = {
      auto: '天气:自动',
      clear: '天气:晴天',
      rain: '天气:雨天',
      snow: '天气:雪景',
    };
    const btn = document.getElementById('btn-snow-toggle');
    if (btn) btn.textContent = labels[mode] || '天气:自动';
    this._refreshHUD();
    if (!silent) {
      const tips = {
        auto: wantSnow
          ? '天气：自动（今日瑞雪，注意控速）'
          : wantRain
          ? '天气：自动（今日阵雨，路面湿滑）'
          : '天气：自动（今日晴朗）',
        clear: '已切换为晴朗天气，路面恢复干爽',
        rain: '已切换为雨天，湿滑反光与雨刷音效已开启',
        snow: '已切换为浪漫雪景，晴空市飘起雪花',
      };
      this._showToast(tips[mode] || '天气已切换');
    }
  }

  // ===== 严厉交通违章扣分 + 与车型收入正相关的违章罚金 =====
  _recordTrafficViolation(reason, pointsLost, baseFine) {
    if (this.isFreeRoam) {
      this._showToast(`自由巡游提示：${reason}（巡游模式免扣分）`);
      return;
    }
    this.sound.playAlert();
    this._haptic([50, 35, 50]);
    const fine = Math.round((baseFine || 0) * this._getCarFineScale());
    const prevPoints = this.state.licensePoints ?? 12;
    this.state.licensePoints = Math.max(0, prevPoints - pointsLost);
    this.state.money = Math.max(0, this.state.money - fine);
    this.state.cleanOrderStreak = 0;
    this.state.rating = Math.max(3.5, +(this.state.rating - 0.06).toFixed(2));
    if (this.activeOrder) {
      this.activeOrder.ranRedLight = true;
    }
    this._saveState();
    this._refreshHUD();

    if (this.state.licensePoints <= 0) {
      this._triggerPoliceDetention(reason);
    } else {
      const crossedHalf = prevPoints > 6 && this.state.licensePoints <= 6;
      const criticalLow = this.state.licensePoints <= 3;
      this._showToast(
        `${reason}！扣 ${pointsLost} 分 · 罚 ◈${fine}（驾照剩 ${this.state.licensePoints}/12 分，点状态栏驾照可学法减分）`
      );
      if (crossedHalf || criticalLow) {
        this._showVitalAlertCard({
          tone: criticalLow ? 'danger' : 'warn',
          title: `驾照仅剩 ${this.state.licensePoints}/12 分`,
          desc: criticalLow ? '再违章极易扣满拘留，建议尽快回分' : '可通过学法减分答题或安全培训恢复分数',
          actionLabel: '学法减分',
          onAction: () => {
            if (!this.isInJail) this._openLicenseRepairModal();
          },
        });
      }
    }
  }

  // ===== 晴空市交管局 · 学法减分 / 驾照积分修复机制 =====
  _openLicenseRepairModal() {
    if (this.isInJail) {
      this._showToast('拘留期间无法办理学法减分，期满出所将自动重置 12 分');
      return;
    }
    const modal = document.getElementById('license-repair-modal');
    if (!modal) return;
    if (this.state.licenseStudyDay !== this.state.day) {
      this.state.licenseStudyDay = this.state.day;
      this.state.licenseStudyCount = 0;
    }
    this._pickLicenseQuiz();
    const fb = document.getElementById('lr-quiz-feedback');
    if (fb) fb.classList.add('hidden');
    this._renderLicenseRepairModal();
    modal.classList.remove('hidden');
  }

  _pickLicenseQuiz() {
    const bank = [
      { q: '在晴空市路口遇到红灯亮起时，正确的驾驶操作是？', opts: ['加速冲过停止线', '在停止线前平稳刹停等待绿灯', '鸣笛示意后直接右转闯红灯'], ans: 1, tip: '闯红灯一次扣 3 分，必须在停止线前平稳停稳。' },
      { q: '雨天路面湿滑行驶时，应采取以下哪种安全措施？', opts: ['加大跟车距离并提前轻踩刹车', '提高车速尽快驶离积水区', '频繁急刹急打方向'], ans: 0, tip: '雨天制动距离明显变长，需提前减速并增大车距。' },
      { q: '驾驶网约车准备变道或靠边接客时，应该？', opts: ['直接急打方向靠边', '提前开启对应方向转向灯并观察后方', '等停稳后再开转向灯'], ans: 1, tip: '提前开启 Z/C 转向灯，周边社会车辆会自动礼让。' },
      { q: '夜间或大雨能见度低时行车，灯光应如何设置？', opts: ['关闭车灯省电', '开启近光车灯保持视野清晰', '只开双闪不开近光灯'], ans: 1, tip: '低能见度下应按 L 键开启车灯或保持自动大灯。' },
      { q: '车辆发生故障或临时路边紧急停靠时，应开启？', opts: ['应急双闪警示灯 (X 键)', '仅开启左转向灯', '不停鸣笛即可'], ans: 0, tip: '临时应急停靠应及时开启双闪警示灯提醒后方来车。' },
      { q: '驾照累计记满 12 分后，在晴空市会面临什么处罚？', opts: ['仅口头警告', '交警拦停行政拘留并处违章罚金', '扣 10 元罚款了事'], ans: 1, tip: '驾照 12 分扣光会被拘留 2~3 天并扣除高额违章罚金，平时务必控速守法。' },
      { q: '通过斑马线看到有行人正在通行时，驾驶人应当？', opts: ['减速停车礼让行人优先通过', '抢在行人前面快速穿行', '持续按喇叭催促行人快跑'], ans: 0, tip: '礼让斑马线行人既能保障安全，也能提升乘客好感。' },
      { q: '连续高强度跑单导致精力过低时，最稳妥的做法是？', opts: ['硬撑着继续超速抢单', '停稳下车去街边咖啡馆/面馆或回家休息', '一直拉手刹滑行'], ans: 1, tip: '疲劳驾驶极易引发事故，及时补给精力最安全。' },
      { q: '在主城区主干道行驶时，关于车速的说法正确的是？', opts: ['越快越好，不受限制', '保持合理车速，避免严重超速扣分与撞车', '始终倒车行驶'], ans: 1, tip: '主城区严重超速 (>95km/h) 扣 1 分、高速撞车扣 2 分，外环郊区不限速；平稳驾驶还有小费加成。' },
      { q: '以下哪种方式不能合法恢复已扣驾照分数？', opts: ['参加 12123 学法减分答题', '连续安全无违章跑满 3 单', '闯红灯后再倒车回来'], ans: 2, tip: '安全驾驶、学法减分与参加安全培训班才是合法回分途径。' }
    ];
    const nextIdx = this._lastQuizIdx == null ? Math.floor(Math.random() * bank.length) : (this._lastQuizIdx + 1 + Math.floor(Math.random() * (bank.length - 1))) % bank.length;
    this._lastQuizIdx = nextIdx;
    this._activeLicenseQuiz = bank[nextIdx];
  }

  _renderLicenseRepairModal() {
    const pts = this.state.licensePoints ?? 12;
    const isFull = pts >= 12;
    const quizLeft = Math.max(0, 2 - (this.state.licenseStudyDay === this.state.day ? (this.state.licenseStudyCount || 0) : 0));
    const courseLeft = this.state.licenseCourseDay === this.state.day ? 0 : 1;

    const ptsEl = document.getElementById('lr-points-val');
    const streakEl = document.getElementById('lr-streak-val');
    const qQuotaEl = document.getElementById('lr-quiz-quota');
    const cQuotaEl = document.getElementById('lr-course-quota');
    const qEl = document.getElementById('lr-quiz-q');
    const optsWrap = document.getElementById('lr-quiz-opts');
    const courseBtn = document.getElementById('btn-license-course');

    if (ptsEl) ptsEl.textContent = `${pts} / 12 分${isFull ? ' (满分)' : ''}`;
    if (streakEl) streakEl.textContent = `${this.state.cleanOrderStreak || 0} / 3 单 (+2分)`;
    if (qQuotaEl) qQuotaEl.textContent = isFull ? '当前已满分' : `今日剩余 ${quizLeft}/2 次`;
    if (cQuotaEl) cQuotaEl.textContent = isFull ? '当前已满分' : `今日剩余 ${courseLeft}/1 次`;

    const quiz = this._activeLicenseQuiz;
    if (qEl && quiz) qEl.textContent = isFull ? '你的驾照目前是满分 12/12，无需学法减分，请继续保持安全驾驶！' : quiz.q;
    if (optsWrap && quiz) {
      optsWrap.innerHTML = '';
      const labels = ['A', 'B', 'C'];
      quiz.opts.forEach((txt, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lr-opt-btn';
        b.textContent = `${labels[idx]}. ${txt}`;
        b.disabled = isFull || quizLeft <= 0;
        b.onclick = () => this._answerLicenseQuiz(idx);
        optsWrap.appendChild(b);
      });
    }
    const courseFee = this._getLicenseCourseFee();
    const courseTitleEl = document.getElementById('lr-course-title');
    if (courseTitleEl) {
      courseTitleEl.textContent = `② 线下安全驾驶速成班（◈${courseFee} · 消耗 15% 精力 · 直接 +3 分）`;
    }
    if (courseBtn) {
      courseBtn.disabled = isFull || courseLeft <= 0 || this.state.money < courseFee || this.energy < 15;
      courseBtn.textContent = isFull
        ? '驾照已满分无需培训'
        : courseLeft <= 0
        ? '今日已完成安全培训班'
        : this.state.money < courseFee
        ? `存款不足 ◈${courseFee} 无法报名`
        : this.energy < 15
        ? '精力不足 15% 无法听课'
        : `报名安全培训班 (◈${courseFee} · 恢复 +3 分)`;
    }
  }

  _answerLicenseQuiz(optIdx) {
    const pts = this.state.licensePoints ?? 12;
    if (pts >= 12 || !this._activeLicenseQuiz) return;
    if (this.state.licenseStudyDay !== this.state.day) {
      this.state.licenseStudyDay = this.state.day;
      this.state.licenseStudyCount = 0;
    }
    if ((this.state.licenseStudyCount || 0) >= 2) return;
    this.state.licenseStudyCount = (this.state.licenseStudyCount || 0) + 1;

    const fb = document.getElementById('lr-quiz-feedback');
    const correct = optIdx === this._activeLicenseQuiz.ans;
    if (correct) {
      const gained = Math.min(2, 12 - pts);
      this.state.licensePoints = Math.min(12, pts + 2);
      this.sound.playBonusChime();
      if (fb) {
        fb.className = 'lr-feedback ok';
        fb.textContent = `回答正确！学法减分生效，驾照恢复 +${gained} 分（当前 ${this.state.licensePoints}/12 分）。${this._activeLicenseQuiz.tip}`;
      }
    } else {
      this.sound.playAlert();
      if (fb) {
        fb.className = 'lr-feedback err';
        fb.textContent = `回答错误（消耗 1 次今日答题机会）。解析：${this._activeLicenseQuiz.tip}`;
      }
    }
    this._saveState();
    this._refreshHUD();
    this._pickLicenseQuiz();
    this._renderLicenseRepairModal();
  }

  _takeLicenseCourse() {
    const pts = this.state.licensePoints ?? 12;
    const courseFee = this._getLicenseCourseFee();
    if (pts >= 12) return;
    if (this.state.licenseCourseDay === this.state.day) return;
    if (this.state.money < courseFee || this.energy < 15) return;

    this.state.money -= courseFee;
    this.energy = Math.max(0, this.energy - 15);
    const gained = Math.min(3, 12 - pts);
    this.state.licensePoints = Math.min(12, pts + 3);
    this.state.licenseCourseDay = this.state.day;
    this.sound.playMilestone();
    this._saveState();
    this._refreshHUD();
    this._renderPhoneAssets();
    const fb = document.getElementById('lr-quiz-feedback');
    if (fb) {
      fb.className = 'lr-feedback ok';
      fb.textContent = `已完成线下安全驾驶速成班，驾照恢复 +${gained} 分（当前 ${this.state.licensePoints}/12 分）！`;
    }
    this._renderLicenseRepairModal();
  }

  _openCarRepairModal() {
    if (this.isInJail) {
      this._showToast('拘留期间无法呼叫道路救援，期满出所时车辆会自动整备');
      return;
    }
    const modal = document.getElementById('car-repair-modal');
    if (!modal) return;
    const fb = document.getElementById('cr-feedback');
    if (fb) {
      fb.className = 'lr-feedback';
      fb.textContent = '';
    }
    this._renderCarRepairModal();
    modal.classList.remove('hidden');
    this._clearInputState();
  }

  _findNearestRepairShop() {
    const shops = Array.isArray(this.world?.shops) ? this.world.shops : [];
    const repairShops = shops.filter((sp) => sp.kind === 'repair');
    if (!repairShops.length) return { shop: null, dist: Infinity };
    const px = this.isWalking ? this.camera.position.x : this.playerRig.position.x;
    const pz = this.isWalking ? this.camera.position.z : this.playerRig.position.z;
    let best = null;
    let bestDist = Infinity;
    for (const sp of repairShops) {
      const cx = typeof sp.curbX === 'number' ? sp.curbX : sp.x;
      const cz = typeof sp.curbZ === 'number' ? sp.curbZ : sp.z;
      const d = Math.hypot(cx - px, cz - pz);
      if (d < bestDist) {
        bestDist = d;
        best = sp;
      }
    }
    return { shop: best, dist: bestDist };
  }

  _renderCarRepairModal() {
    const dmg = Math.round(this.carDamage || 0);
    const dmgEl = document.getElementById('cr-damage-val');
    const statusEl = document.getElementById('cr-status-val');
    const distEl = document.getElementById('cr-nearest-dist');
    const moneyEl = document.getElementById('cr-money-tag');
    const navBtn = document.getElementById('btn-cr-nav-shop');
    const quickBtn = document.getElementById('btn-cr-roadside-quick');
    const fullBtn = document.getElementById('btn-cr-roadside-full');

    if (dmgEl) dmgEl.textContent = `${dmg}%`;
    if (statusEl) {
      if (dmg <= 1) statusEl.textContent = '车况崭新';
      else if (dmg < 45) statusEl.textContent = '轻度剐蹭';
      else if (dmg < 70) statusEl.textContent = '建议进厂维修';
      else statusEl.textContent = '严重受损 · 极速 72%';
    }
    const { shop, dist } = this._findNearestRepairShop();
    if (distEl) {
      distEl.textContent = shop && Number.isFinite(dist) ? `最近约 ${Math.round(dist)}m` : '免费导航';
    }
    if (navBtn) navBtn.disabled = !shop;
    const costs = this._getRoadsideRepairCosts();
    const shopHintEl = document.getElementById('cr-shop-hint');
    if (shopHintEl) {
      shopHintEl.textContent = `开车前往街边「晴空汽修厂」下车精修仅需 ◈${costs.shop} 即可一次清零车损；街边「晴空便利店」也可 ◈${costs.mart} 补护 35% 车损（随座驾档次调整）。`;
    }
    if (moneyEl) moneyEl.textContent = `当前余额 ◈${Math.round(this.state.money)}`;

    const clean = dmg <= 1;
    if (quickBtn) {
      quickBtn.disabled = clean || this.state.money < costs.quick;
      quickBtn.textContent = clean ? '车况完好无需快修' : `快修 -60%（◈${costs.quick}）`;
    }
    if (fullBtn) {
      fullBtn.disabled = clean || this.state.money < costs.full;
      fullBtn.textContent = clean ? '车况完好无需清零' : `全车清零（◈${costs.full}）`;
    }
  }

  _navigateNearestRepairShop() {
    document.getElementById('car-repair-modal')?.classList.add('hidden');
    this._quickNavTo('repair');
  }

  _callRoadsideRepair(mode) {
    if (this.carDamage <= 1) return;
    const isFull = mode === 'full';
    const costs = this._getRoadsideRepairCosts();
    const cost = isFull ? costs.full : costs.quick;
    const fix = isFull ? 100 : 60;
    if (this.state.money < cost) {
      const fb = document.getElementById('cr-feedback');
      if (fb) {
        fb.className = 'lr-feedback err';
        fb.textContent = `余额不足 ◈${cost}，可先去附近「晴空汽修厂」（◈${costs.shop}）或跑一单后再修。`;
      }
      return;
    }
    this.state.money -= cost;
    this.carDamage = Math.max(0, this.carDamage - fix);
    this.sound.playChargeDone();
    this._saveState();
    this._refreshHUD();
    this._renderPhoneAssets();
    const fb = document.getElementById('cr-feedback');
    if (fb) {
      fb.className = 'lr-feedback ok';
      fb.textContent = isFull
        ? `道路救援全车精修完毕，车损已清零（-◈${cost}）！`
        : `道路救援快修完成，车损降至 ${Math.round(this.carDamage)}%（-◈${cost}）！`;
    }
    this._renderCarRepairModal();
  }

  _triggerPoliceDetention(reason) {
    if (this.isInJail || this._isJailTransitioning) return;
    if (this.isWalking) this._exitWalkingMode(true);
    if (this.isInHome) this._exitHomeInterior(true);
    clearTimeout(this.pendingDilemmaTimer);

    const rawFine = Math.max(300, Math.round(this.state.money * 0.18));
    const confiscated = Math.min(this.state.money, Math.min(2500, rawFine));
    this.state.money = Math.max(0, this.state.money - confiscated);
    this.state.lastJailFine = confiscated;
    this.state.jailCount = (this.state.jailCount || 0) + 1;
    const days = this.state.jailCount > 1 ? 3 : 2;
    this.state.jailDaysLeft = days;
    this.state.jailTotalDays = days;
    this.state.jailReason = reason;

    this.speed = 0;
    this.keys = {};
    this.cruiseActive = false;
    this.orderPhase = 'idle';
    this.activeOrder = null;
    this.activeDilemma = null;
    this.offerPool = [];
    this.world.setBeacon(false);
    this._hideBubble();

    const titleEl = document.getElementById('jail-title');
    const descEl = document.getElementById('jail-desc');
    const reasonEl = document.getElementById('jail-reason');
    const daysEl = document.getElementById('jail-days');
    const fineEl = document.getElementById('jail-fine');
    if (titleEl) titleEl.textContent = '严重交通违法 · 押入晴空市拘留所';
    if (descEl) {
      descEl.textContent =
        '因累计违章记满 12 分，晴空市交警已现场暂扣营运车辆并将你押入拘留三室接受满分学习，同时依法扣缴违章营运罚金（按存款 18% 计罚，封顶 ◈2,500）。';
    }
    if (reasonEl) reasonEl.textContent = `${reason}（记满 12 分）`;
    if (daysEl) {
      daysEl.textContent = `${days} 天${this.state.jailCount > 1 ? '（累犯加重处罚）' : ''} · 挤占30天安家期限`;
    }
    if (fineEl) {
      fineEl.textContent = `扣罚 ◈${confiscated.toLocaleString()} → 剩余 ◈${this.state.money.toLocaleString()}`;
    }

    this._syncPhoneUI();
    this._saveState();
    this._refreshHUD();
    this._renderPhoneAssets();

    const overlay = document.getElementById('jail-transition-overlay');
    if (!overlay) {
      this._enterJailScene(false);
      document.getElementById('jail-modal')?.classList.remove('hidden');
      return;
    }

    // 播放「红蓝警灯拦停 → 铁窗合拢切场 → 淡出弹出拘留决定书」过渡动画
    this._cancelJailTransition();
    this._isJailTransitioning = true;
    const transTitle = document.getElementById('jail-trans-title');
    const transSub = document.getElementById('jail-trans-sub');
    if (transTitle) transTitle.textContent = '驾照记满 12 分 · 依法拘留';
    if (transSub) transSub.textContent = `${reason} · 正在押送至晴空市拘留所（${days} 天）`;

    overlay.classList.remove('hidden', 'phase-slam', 'phase-fadeout');
    void overlay.offsetWidth;
    overlay.classList.add('active');
    this.sound.playPoliceSiren?.();
    this._haptic([80, 50, 80, 50, 120]);

    const t1 = setTimeout(() => {
      overlay.classList.add('phase-slam');
      this.sound.playJailGateSlam?.();
      this._haptic([110]);
    }, 820);

    const t2 = setTimeout(() => {
      this._enterJailScene(false);
    }, 1160);

    const t3 = setTimeout(() => {
      overlay.classList.add('phase-fadeout');
      document.getElementById('jail-modal')?.classList.remove('hidden');
    }, 1460);

    const t4 = setTimeout(() => {
      overlay.classList.add('hidden');
      overlay.classList.remove('active', 'phase-slam', 'phase-fadeout');
      this._isJailTransitioning = false;
      this._jailTransitionTimers = [];
    }, 2050);

    this._jailTransitionTimers = [t1, t2, t3, t4];
  }

  _enterJailScene(showHudNow = true) {
    this.isInJail = true;
    this.isWalking = false;
    this.speed = 0;
    this.keys = {};
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.jailInteractTarget = null;
    this.jailMinutes = Math.max(8 * 60, Math.min(20 * 60, Math.round(this.dayMinutes || 8 * 60 + 30)));
    this._jailLastSyncMin = -1;
    this._jailLightsOutNotified = false;

    document.body.classList.remove('is-walking');
    document.body.classList.add('is-in-jail');
    document.getElementById('walk-hud')?.classList.add('hidden');
    document.getElementById('jail-hud')?.classList.toggle('hidden', !showHudNow);

    this.world.setJailVisible?.(true);
    if (this.renderer?.shadowMap?.enabled) this.renderer.shadowMap.needsUpdate = true;
    this.world.setDayProgress((this.jailMinutes - 480) / 720);
    this.cockpit.group.visible = false;
    this._syncCockpitLight();
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = false;
    }

    this.scene.attach(this.camera);
    this.camera.position.set(JAIL_CENTER.x, 1.65, JAIL_CENTER.z + 1.15);
    this.walkYaw = 0;
    this.walkPitch = -0.04;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');
    this._syncJailHUD();
  }

  _isJailNight() {
    return (this.jailMinutes || 0) >= 21 * 60;
  }

  _formatJailClock() {
    const mins = Math.max(0, Math.floor(this.jailMinutes || 480));
    const hh = String(Math.floor(mins / 60) % 24).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  _syncJailHUD() {
    const left = Math.max(1, this.state.jailDaysLeft || 1);
    const total = Math.max(left, this.state.jailTotalDays || left);
    const clock = this._formatJailClock();
    const isNight = this._isJailNight();
    const daysEl = document.getElementById('jail-hud-days');
    const reasonEl = document.getElementById('jail-hud-reason');
    const passBtn = document.getElementById('btn-jail-pass-day');
    if (daysEl) {
      daysEl.textContent = `剩余拘留：${left} / ${total} 天 · ⏰ ${clock}${isNight ? '（已熄灯）' : '（白天禁睡）'}`;
    }
    if (reasonEl) {
      reasonEl.textContent = `入狱原因：${this.state.jailReason || '违章记满 12 分'} · 账面余额 ◈${this.state.money.toLocaleString()} · 21:00 熄灯后可睡觉`;
    }
    if (passBtn) {
      if (isNight) {
        passBtn.textContent = left > 1 ? `熄灯睡觉 · 熬过今天 (剩 ${left} 天)` : '熄灯睡完最后一晚 · 刑满出所';
        passBtn.style.opacity = '1';
      } else {
        passBtn.textContent = `⏳ 21:00 熄灯后才可睡觉（当前 ${clock}）`;
        passBtn.style.opacity = '0.58';
      }
    }
  }

  _servePoliceDetention() {
    document.getElementById('jail-modal')?.classList.add('hidden');
    if (!this.isInJail) {
      this._enterJailScene(true);
    } else {
      document.getElementById('jail-hud')?.classList.remove('hidden');
      this._syncJailHUD();
    }
    this.sound.playDoorClose();
    this._showToast('铁门已反锁！看守所规定 21:00 熄灯后才能睡觉，白天可背诵交规或铁窗放风消磨时间');
  }

  _advanceJailDay(note = '铁窗内熬过了一天') {
    if (!this.isInJail) return;
    if (!this._isJailNight()) {
      this.sound.playAlert();
      this._showToast(`⏰ 现在才 ${this._formatJailClock()}，看守所规定 21:00 熄灯后才能上床睡觉！可先背诵交规或铁窗放风消磨时间`);
      return;
    }
    this.state.day += 1;
    this.state.jailDaysLeft = Math.max(0, (this.state.jailDaysLeft || 1) - 1);
    this._saveState();

    if (this.state.jailDaysLeft <= 0) {
      this._releaseFromJail();
      return;
    }
    this.jailMinutes = 8 * 60;
    this._jailLastSyncMin = -1;
    this._jailLightsOutNotified = false;
    this.world.setDayProgress((this.jailMinutes - 480) / 720);
    this.sound.playSwitchClick(true);
    this._syncJailHUD();
    this._refreshHUD();
    this._showToast(`${note} · 新的一天 08:00 起床，距刑满释放还剩 ${this.state.jailDaysLeft} 天`);
  }

  _releaseFromJail() {
    const totalDays = this.state.jailTotalDays || 2;
    this.isInJail = false;
    this.state.jailDaysLeft = 0;
    this.state.jailTotalDays = 0;
    this.state.jailReason = '';
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.jailInteractTarget = null;

    document.body.classList.remove('is-in-jail');
    document.getElementById('jail-hud')?.classList.add('hidden');
    document.getElementById('btn-jail-interact')?.classList.add('hidden');
    this.world.setJailVisible?.(false);

    this.playerRig.add(this.camera);
    this.camera.rotation.order = 'XYZ';
    this._applyCameraMode(true);

    this.state.licensePoints = 12;
    this.state.cleanOrderStreak = 0;
    if (this.state.trialCarId) {
      this.state.trialCarId = null;
      this._applyCarStyle();
    }
    this._resetDailyRuntime();
    this.energy = 100;
    this.health = 100;
    this.carDamage = 0;
    this._recoverCar();
    this._rollNewDailyEvent();
    this._applyTimeMode(true);
    const shouldTriggerDay30 = this.state.day > MAX_DAYS && !this.state.day30Shown;
    if (shouldTriggerDay30) {
      this.state.day30Shown = true;
    }
    this._saveState();
    this._refreshHUD();
    this._renderPhoneAssets();
    this.sound.playDoorClose();
    this._showToast(`拘留 ${totalDays} 天期满释放，驾照已恢复 12 分（当前余额 ◈${this.state.money.toLocaleString()}）`);
    if (shouldTriggerDay30) {
      this._openEndingModal(false);
    } else {
      this._openMorningModal();
    }
  }

  _triggerJailInteract() {
    const tgt = this.jailInteractTarget;
    if (!tgt) return;
    if (tgt.id === 'bed') {
      if (!this._isJailNight()) {
        this.sound.playAlert();
        this._showToast(`⏰ 现在才 ${this._formatJailClock()}，白天禁止上床睡觉！请等到 21:00 熄灯后（可背交规或看铁窗消磨时间）`);
        return;
      }
      this._advanceJailDay('21:00 熄灯后，你在铁架床上盖着豆腐块被子睡了一觉');
    } else if (tgt.id === 'rules') {
      if (this._isJailNight()) {
        this._showToast('已经 21:00 熄灯了，快去铁架床睡觉熬过今晚吧！');
        return;
      }
      this.jailMinutes = Math.min(21 * 60 + 10, (this.jailMinutes || 480) + 150);
      this.world.setDayProgress((this.jailMinutes - 480) / 720);
      this.sound.playSwitchClick(true);
      this._syncJailHUD();
      if (this._isJailNight()) {
        this._jailLightsOutNotified = true;
        this._showToast(`背完《道路交通安全法》，天黑了（${this._formatJailClock()} 已熄灯），现在可以上床睡觉了！`);
      } else {
        this._showToast(`面壁背诵《道路交通安全法》消磨了 2.5 小时（当前 ${this._formatJailClock()}，21:00 熄灯后可睡）`);
      }
    } else if (tgt.id === 'bars') {
      if (this._isJailNight()) {
        this._showToast('外面已经入夜熄灯了，快回铁架床睡觉吧！');
        return;
      }
      this.jailMinutes = Math.min(21 * 60 + 10, (this.jailMinutes || 480) + 120);
      this.world.setDayProgress((this.jailMinutes - 480) / 720);
      this.sound.playSwitchClick(false);
      this._syncJailHUD();
      if (this._isJailNight()) {
        this._jailLightsOutNotified = true;
        this._showToast(`看着窗外夕阳落山，21:00 熄灯号响了！现在可以上床睡觉了`);
      } else {
        this._showToast(`扶着铁窗看外面车流发呆 2 小时（当前 ${this._formatJailClock()}，21:00 熄灯后可睡）`);
      }
    }
  }

  _updateJail(dt) {
    if (this._isModalOpen()) {
      if (!this._modalKeysCleared) { this._modalKeysCleared = true; this._clearTouchInputs(); }
      return;
    }
    this._modalKeysCleared = false;
    this.sound.updateMotor(0, false);

    // 监室内时间自然流逝（20 游戏分钟/秒，到 21:00 自动熄灯解锁睡觉）
    this.jailMinutes = Math.min(23 * 60 + 59, (this.jailMinutes || 480) + dt * 20);
    const curMin = Math.floor(this.jailMinutes);
    if (curMin !== this._jailLastSyncMin) {
      this._jailLastSyncMin = curMin;
      this.world.setDayProgress((this.jailMinutes - 480) / 720);
      this._syncJailHUD();
      if (!this._jailLightsOutNotified && this._isJailNight()) {
        this._jailLightsOutNotified = true;
        this.sound.playSwitchClick(false);
        this._showToast('21:00 熄灯号响了！现在可以走去铁架床睡觉，或点右上角就寝熬过今天');
      }
    }

    const turnInput = (this.keys['KeyQ'] ? 1 : 0) - (this.keys['KeyE'] ? 1 : 0);
    if (turnInput !== 0) this.walkYaw += turnInput * 2.1 * dt;

    const fwdInput =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0) -
      this.walkJoyY;
    const strafeInput =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) +
      this.walkJoyX;

    const moveSpeed = 3.2;
    if (Math.abs(fwdInput) > 0.04 || Math.abs(strafeInput) > 0.04) {
      const sinY = Math.sin(this.walkYaw);
      const cosY = Math.cos(this.walkYaw);
      const vx = (-sinY * fwdInput + cosY * strafeInput) * moveSpeed * dt;
      const vz = (-cosY * fwdInput - sinY * strafeInput) * moveSpeed * dt;
      this.camera.position.x = THREE.MathUtils.clamp(
        this.camera.position.x + vx,
        JAIL_BOUNDS.minX,
        JAIL_BOUNDS.maxX
      );
      this.camera.position.z = THREE.MathUtils.clamp(
        this.camera.position.z + vz,
        JAIL_BOUNDS.minZ,
        JAIL_BOUNDS.maxZ
      );
    }

    this.camera.position.y = 1.65 + (this.world?.getGroundHeight?.(this.camera.position.x, this.camera.position.z) || 0);
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');

    let target = null;
    if (Array.isArray(this.world.jailInteractables)) {
      for (const item of this.world.jailInteractables) {
        if (Math.hypot(this.camera.position.x - item.x, this.camera.position.z - item.z) < item.radius) {
          target = item;
          break;
        }
      }
    }
    this.jailInteractTarget = target;
    const btn = document.getElementById('btn-jail-interact');
    if (btn) {
      if (target) {
        if (target.id === 'bed') {
          btn.textContent = this._fmtBtnLabel(
            this._isJailNight()
              ? '熄灯上床睡觉 · 熬过今天 [F]'
              : `铁架床（需 21:00 熄灯后才能睡 · 当前 ${this._formatJailClock()}）`
          );
        } else if (target.id === 'rules') {
          btn.textContent = this._fmtBtnLabel(
            this._isJailNight() ? '已熄灯 · 请回铁架床睡觉' : '背诵交规（消磨 2.5 小时）[F]'
          );
        } else if (target.id === 'bars') {
          btn.textContent = this._fmtBtnLabel(
            this._isJailNight() ? '夜深了 · 回铁架床睡觉吧' : '铁窗放风发呆（消磨 2 小时）[F]'
          );
        } else {
          btn.textContent = this._fmtBtnLabel(target.label);
        }
        btn.classList.remove('hidden');
      } else {
        btn.classList.add('hidden');
      }
    }
  }

  // ===== 下车第一人称街边步行系统 =====
  _enterWalkingMode() {
    if (this.isWalking) return;
    if (Math.abs(this.speed) > 1.8) {
      this._showToast('请先将车停稳再下车');
      return;
    }
    this.isWalking = true;
    this.speed = 0;
    this.cruiseActive = false;
    this.parkWaitMode = false;
    this.keys = {};
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    document.body.classList.add('is-walking');
    document.getElementById('walk-hud')?.classList.remove('hidden');

    this.cockpit.group.visible = false;
    this._syncCockpitLight();
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = true;
    }

    const sideOffset = new THREE.Vector3(-2.35, 1.65, 0).applyAxisAngle(
      this._upAxis,
      this.playerRig.rotation.y
    );
    const spawnPos = this.playerRig.position.clone().add(sideOffset);
    this.scene.attach(this.camera);
    this.camera.position.copy(spawnPos);
    this.walkYaw = this.playerRig.rotation.y;
    this.walkPitch = 0;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(0, this.walkYaw, 0);
    this.sound.playDoorClose();
    this._showToast(
      this.isMobile
        ? '已下车步行：左摇杆移动，拖动空白处环顾，可逛街边小店回精力或修车'
        : '已下车步行：WASD/左摇杆移动，拖动画面环顾，可逛街边小店回精力或修车'
    );
  }

  _exitWalkingMode(silent = false) {
    if (!this.isWalking) return;
    this.isWalking = false;
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.walkInteractTarget = null;
    document.body.classList.remove('is-walking');
    document.getElementById('walk-hud')?.classList.add('hidden');
    document.getElementById('btn-walk-interact')?.classList.add('hidden');

    this.playerRig.add(this.camera);
    this.camera.rotation.order = 'XYZ';
    this._applyCameraMode(true);
    if (!silent) {
      this.sound.playDoorClose();
      this._showToast('已返回驾驶座，系好安全带准备出发');
    }
  }

  _bindWalkControls() {
    const canvas = document.getElementById('game-canvas');
    let looking = false;
    let lookPointerId = null;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      if (this._isModalOpen()) return;
      const inWalk = this.isWalking || this.isInJail || this.isInHome;
      if (!inWalk && this.cameraMode !== 'cockpit') return;
      looking = true;
      lookPointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!inWalk && this.cameraMode === 'cockpit') {
        this._cockpitDragLooking = true;
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (!looking || e.pointerId !== lookPointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (this.isWalking || this.isInJail || this.isInHome) {
        this.walkYaw -= dx * 0.0052;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.0042, -0.55, 0.55);
      } else if (this.cameraMode === 'cockpit') {
        this._cockpitDragYaw = THREE.MathUtils.clamp((this._cockpitDragYaw || 0) - dx * 0.0048, -0.85, 0.72);
      }
    });
    const endLook = (e) => {
      if (e.pointerId === lookPointerId) {
        looking = false;
        lookPointerId = null;
        this._cockpitDragLooking = false;
      }
    };
    window.addEventListener('pointerup', endLook);
    window.addEventListener('pointercancel', endLook);

    const bindJoy = (wrapId, knobId, canUse) => {
      const joyWrap = document.getElementById(wrapId);
      const joyKnob = document.getElementById(knobId);
      if (!joyWrap || !joyKnob) return;
      let joyPid = null;
      const updateJoy = (cx, cy) => {
        const rect = joyWrap.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        const midY = rect.top + rect.height / 2;
        const maxR = Math.max(24, rect.width / 2 - 22);
        let dx = cx - midX;
        let dy = cy - midY;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyKnob.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
        this.walkJoyX = dx / maxR;
        this.walkJoyY = dy / maxR;
      };
      const resetJoy = () => {
        joyPid = null;
        joyKnob.style.transform = 'translate(0px, 0px)';
        this.walkJoyX = 0;
        this.walkJoyY = 0;
      };
      joyWrap.addEventListener('pointerdown', (e) => {
        if (!canUse()) return;
        e.stopPropagation();
        joyPid = e.pointerId;
        try {
          joyWrap.setPointerCapture(joyPid);
        } catch {}
        updateJoy(e.clientX, e.clientY);
      });
      joyWrap.addEventListener('pointermove', (e) => {
        if (joyPid !== e.pointerId) return;
        updateJoy(e.clientX, e.clientY);
      });
      joyWrap.addEventListener('pointerup', (e) => {
        if (joyPid === e.pointerId) resetJoy();
      });
      joyWrap.addEventListener('pointercancel', resetJoy);
    };
    bindJoy('walk-joy-wrap', 'walk-joy-knob', () => this.isWalking);
    bindJoy('jail-joy-wrap', 'jail-joy-knob', () => this.isInJail);
    bindJoy('home-joy-wrap', 'home-joy-knob', () => this.isInHome);

    document.getElementById('btn-curb-action')?.addEventListener('click', () => {
      this._triggerCurbAction();
    });
    document.getElementById('btn-home-leave')?.addEventListener('click', () => {
      this._exitHomeInterior(false);
    });
    document.getElementById('btn-home-sleep')?.addEventListener('click', () => {
      if (this.currentInteriorType === 'shop' && this.currentShop) {
        this._performShopInteraction(this.currentShop);
        const eEl = document.getElementById('home-energy-val');
        const hEl = document.getElementById('home-health-val');
        if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
        if (hEl) hEl.textContent = `${Math.round(this.health)}%`;
      } else {
        this._openDaySummary();
      }
    });
    document.getElementById('btn-home-interact')?.addEventListener('click', () => {
      this._triggerHomeInteract();
    });

    document.getElementById('btn-jail-pass-day')?.addEventListener('click', () => {
      this._advanceJailDay('在监室熄灯熬过了一天');
    });
    document.getElementById('btn-jail-interact')?.addEventListener('click', () => {
      this._triggerJailInteract();
    });

    document.getElementById('btn-walk-board')?.addEventListener('click', () => {
      this._exitWalkingMode(false);
    });
    document.getElementById('btn-walk-find-car')?.addEventListener('click', () => {
      if (!this.isWalking) return;
      const dx = this.playerRig.position.x - this.camera.position.x;
      const dz = this.playerRig.position.z - this.camera.position.z;
      this.walkYaw = Math.atan2(-dx, -dz);
      this.walkPitch = -0.05;
      this._showToast(`爱车就在前方 ${Math.round(Math.hypot(dx, dz))}m 处`);
    });
    document.getElementById('btn-walk-showroom')?.addEventListener('click', () => {
      this._openShowroom('car');
    });
    document.getElementById('btn-walk-rest')?.addEventListener('click', () => {
      this._openDaySummary();
    });
    document.getElementById('btn-walk-interact')?.addEventListener('click', () => {
      this._triggerWalkInteract();
    });
  }

  _triggerWalkInteract() {
    const tgt = this.walkInteractTarget;
    if (!tgt) return;
    if (tgt.kind === 'car') {
      this._exitWalkingMode(false);
      return;
    }
    if (tgt.kind === 'charge') {
      if (this.fuel >= 99) {
        this._showToast('爱车电量已满，无需补电');
        return;
      }
      const ev = this._getCurrentEvent();
      const fee = ev.freeCharge ? 0 : Math.min(this.state.money, this._getChargeFee());
      this.state.money -= fee;
      this.fuel = 100;
      this.lowFuelWarned = false;
      this.sound.playChargeDone();
      this._saveState();
      this._refreshHUD();
      this._showToast(fee === 0 ? '插枪极速满电！（今日绿电免费）' : `插枪极速满电！扣电费 ◈${fee}`);
      return;
    }
    if (tgt.kind === 'shop') {
      if (this._isEnterableShop(tgt.shop)) {
        this._enterShopInterior(tgt.shop);
      } else {
        this._performShopInteraction(tgt.shop);
      }
      return;
    }
    if (tgt.kind === 'home_owned') {
      this._enterHomeInterior(tgt.house.id);
      return;
    }
    if (tgt.kind === 'home_preview') {
      this._openShowroom('house', tgt.house.id);
    }
  }

  // ===== 体力/健康 + 商铺互动 + 刮刮乐抽奖 + 手机外卖 =====
  _playScratchLottery(cost, sourceName = '幸运刮刮乐') {
    if (this.state.money < cost) {
      this._showToast(`余额不足 ◈${cost}，先跑一单再来碰碰运气吧`);
      return;
    }
    this.state.money -= cost;
    const roll = Math.random();
    let prize = 0;
    if (roll < 0.008) prize = 288;
    else if (roll < 0.038) prize = 88;
    else if (roll < 0.118) prize = 36;
    else if (roll < 0.278) prize = 20;
    else if (roll < 0.438) prize = 12;

    if (prize > 0) {
      this.state.money += prize;
      if (prize >= 88) {
        this.sound.playMilestone();
        this._haptic([30, 40, 60]);
      } else {
        this.sound.playCash();
      }
      this._showToast(`${sourceName}中奖啦！刮出 ◈${prize}（净赚 ◈${prize - cost}）`);
    } else {
      this.sound.playSwitchClick(false);
      this._showToast(`${sourceName}：谢谢惠顾（-◈${cost}），下次一定手气爆棚！`);
    }
    this._saveState();
    this._refreshHUD();
    this._renderPhoneAssets();
  }

  _performShopInteraction(shop) {
    if (!shop) return;
    const kind = shop.kind || shop.type || 'food';
    const cost = this._getEffectiveShopCost(shop);

    if (kind === 'lottery') {
      this._playScratchLottery(cost || 15, shop.name);
      return;
    }
    if (this.state.money < cost) {
      this._showToast(`余额不足 ◈${cost}，先跑一单再来「${shop.name}」吧`);
      return;
    }
    if (kind === 'repair') {
      if (this.carDamage <= 1) {
        this._showToast(`「${shop.name}」师傅看了一眼：车况崭新，不用花冤枉钱修啦！`);
        return;
      }
      this.state.money -= cost;
      const fix = shop.repairGain || 100;
      this.carDamage = Math.max(0, this.carDamage - fix);
      this.sound.playChargeDone();
      this._showToast(`在「${shop.name}」精修完毕，车损降至 ${Math.round(this.carDamage)}%（-◈${cost}）`);
    } else if (kind === 'breakfast' || kind === 'food') {
      this.state.money -= cost;
      const eGain = shop.energyGain || 65;
      const hGain = typeof shop.healthGain === 'number' ? shop.healthGain : (kind === 'breakfast' ? 12 : 24);
      this.energy = Math.min(100, this.energy + eGain);
      this.health = Math.min(100, this.health + hGain);
      this.sound.playBonusChime();
      this._showToast(`在「${shop.name}」美餐一顿！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%（-◈${cost}）`);
    } else if (kind === 'coffee' || kind === 'drink') {
      this.state.money -= cost;
      const eGain = shop.energyGain || 45;
      const hGain = typeof shop.healthGain === 'number' ? shop.healthGain : 14;
      this.energy = Math.min(100, this.energy + eGain);
      this.health = Math.min(100, this.health + hGain);
      this.sound.playBonusChime();
      this._showToast(`在「${shop.name}」喝杯现磨特调！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%（-◈${cost}）`);
    } else if (kind === 'mart') {
      this.state.money -= cost;
      const eGain = shop.energyGain || 28;
      const hGain = typeof shop.healthGain === 'number' ? shop.healthGain : 12;
      const fix = shop.repairGain || 35;
      this.energy = Math.min(100, this.energy + eGain);
      this.health = Math.min(100, this.health + hGain);
      this.carDamage = Math.max(0, this.carDamage - fix);
      this.sound.playChargeDone();
      this._showToast(`在「${shop.name}」功能饮+车漆补护完成！体力 ${Math.round(this.energy)}% · 车损降至 ${Math.round(this.carDamage)}%（-◈${cost}）`);
    } else {
      this.state.money -= cost;
      const eGain = shop.energyGain || 38;
      const hGain = typeof shop.healthGain === 'number' ? shop.healthGain : (kind === 'fruit' ? 16 : 12);
      this.energy = Math.min(100, this.energy + eGain);
      this.health = Math.min(100, this.health + hGain);
      this.sound.playBonusChime();
      this._showToast(`在「${shop.name}」补给完毕！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%（-◈${cost}）`);
    }
    this._clearFatigueLockIfRested();
    this._saveState();
    this._refreshHUD();
    if (this.currentPhoneTab === 'takeout') this._renderTakeoutList();
  }

  _renderTakeoutList() {
    const list = document.getElementById('takeout-list');
    const pill = document.getElementById('takeout-status-pill');
    if (pill) {
      pill.textContent = `体${Math.round(this.energy)} · 健${Math.round(this.health)}`;
    }
    if (!list) return;
    list.innerHTML = '';
    TAKEOUT_MENU.forEach((item) => {
      const card = document.createElement('div');
      card.className = `p-item-card takeout-card${item.kind === 'lottery' ? ' is-lottery' : ''}`;
      card.innerHTML = `
        <div class="takeout-thumb-wrap">
          <img class="takeout-thumb" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />
          ${item.badge ? `<span class="takeout-badge">${item.badge}</span>` : ''}
        </div>
        <div class="takeout-card-body">
          <div class="p-item-top takeout-card-head">
            <span class="p-item-title">${item.name}</span>
            <span class="pool-price">◈${item.cost}</span>
          </div>
          <div class="p-item-meta takeout-card-desc">${item.desc}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'p-item-btn';
      btn.textContent = item.kind === 'lottery' ? `下单代刮 · ◈${item.cost}` : `立即点单直送 · ◈${item.cost}`;
      btn.onclick = () => {
        if (item.kind === 'lottery') {
          this._playScratchLottery(item.cost, '跑腿代买刮刮乐');
          return;
        }
        if (this.state.money < item.cost) {
          this._showToast(`余额不足 ◈${item.cost}，先接一单再来点外卖吧`);
          return;
        }
        this.state.money -= item.cost;
        this.energy = Math.min(100, this.energy + item.energy);
        this.health = Math.min(100, this.health + item.health);
        this.sound.playBonusChime();
        this._clearFatigueLockIfRested();
        this._saveState();
        this._refreshHUD();
        this._renderTakeoutList();
        this._showToast(`外卖「${item.name}」已送到车窗！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      };
      card.querySelector('.takeout-card-body')?.appendChild(btn);
      list.appendChild(card);
    });
  }

  _updateCurbPrompt() {
    const dom = this._hotDom;
    const card = dom.curbCard;
    if (!card) return;
    if (this._isModalOpen() || this.isWalking || this.isInJail || this.isInHome || Math.abs(this.speed) >= 3.8) {
      this.curbTarget = null;
      if (this._lastCurbKey !== '') {
        this._lastCurbKey = '';
        card.classList.add('hidden');
      }
      return;
    }
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;

    let bestTarget = null;
    let bestDist = Infinity;

    for (const hl of HOUSE_LOCATIONS) {
      const cx = typeof hl.curbX === 'number' ? hl.curbX : hl.x;
      const cz = typeof hl.curbZ === 'number' ? hl.curbZ : hl.z;
      const d = Math.min(Math.hypot(px - cx, pz - cz), Math.hypot(px - hl.x, pz - hl.z));
      if (d < 12.8 && d < bestDist) {
        bestDist = d;
        const owned = this.state.ownedHouses.includes(hl.id);
        bestTarget = {
          kind: owned ? 'home_owned' : 'home_preview',
          house: hl,
          badge: owned ? '家' : '房',
          title: hl.name,
          sub: owned ? `${hl.tier} · 已靠边停稳，推门进屋休息/看景` : `${hl.tier} · 尚未购置，可进 3D 沙盘看房`,
          btnText: owned ? '推门进屋 [G]' : '3D 展厅看房 [G]',
        };
      }
    }

    if (Array.isArray(this.world.shops)) {
      for (const sp of this.world.shops) {
        const cx = typeof sp.curbX === 'number' ? sp.curbX : sp.x;
        const cz = typeof sp.curbZ === 'number' ? sp.curbZ : sp.z;
        const d = Math.min(Math.hypot(px - cx, pz - cz), Math.hypot(px - sp.x, pz - sp.z));
        if (d < 11.2 && d < bestDist) {
          bestDist = d;
          const effCost = this._getEffectiveShopCost(sp);
          const costStr = effCost > 0 ? `◈${effCost}` : '免费';
          const enterable = this._isEnterableShop(sp);
          bestTarget = {
            kind: 'shop',
            shop: sp,
            badge: sp.badge || '店',
            title: sp.name,
            sub: enterable
              ? `${sp.sub || sp.district} · 可推门进店点单或小憩（${costStr}）`
              : `${sp.sub || sp.district} · ${sp.actionLabel}（${costStr}）`,
            btnText: enterable
              ? '推门进店 [G]'
              : sp.kind === 'lottery'
              ? `刮一张 ◈${effCost} [G]`
              : `${sp.actionLabel} [G]`,
          };
        }
      }
    }

    this.curbTarget = bestTarget;
    if (!bestTarget) {
      if (this._lastCurbKey !== '') {
        this._lastCurbKey = '';
        card.classList.add('hidden');
      }
      return;
    }
    const nextKey = `${bestTarget.kind}|${bestTarget.title}|${bestTarget.sub}|${bestTarget.btnText}`;
    if (this._lastCurbKey !== nextKey) {
      this._lastCurbKey = nextKey;
      if (dom.curbBadge) {
        dom.curbBadge.textContent = bestTarget.badge;
        dom.curbBadge.classList.toggle('is-home', bestTarget.kind !== 'shop');
      }
      if (dom.curbTitle) dom.curbTitle.textContent = bestTarget.title;
      if (dom.curbSub) dom.curbSub.textContent = bestTarget.sub;
      if (dom.curbBtn) dom.curbBtn.textContent = bestTarget.btnText;
      card.classList.remove('hidden');
    }
  }

  _isEnterableShop(shop) {
    return Boolean(shop);
  }

  _triggerCurbAction() {
    if (!this.curbTarget) return;
    if (this.curbTarget.kind === 'shop') {
      if (this._isEnterableShop(this.curbTarget.shop)) {
        this._enterShopInterior(this.curbTarget.shop);
      } else {
        this._performShopInteraction(this.curbTarget.shop);
      }
    } else if (this.curbTarget.kind === 'home_owned') {
      this._enterHomeInterior(this.curbTarget.house.id);
    } else if (this.curbTarget.kind === 'home_preview') {
      this._openShowroom('house', this.curbTarget.house.id);
    }
  }

  // ===== 归家进屋系统（6 档差异化 3D 室内场景） =====
  _enterHomeInterior(houseId) {
    if (this.isInHome || this.isInJail) return;
    if (this.isWalking) this._exitWalkingMode(true);
    const house = HOUSES.find((h) => h.id === houseId) || this._getCurrentHouse();
    const isNight = this.timeMode === 'night' || (this.timeMode === 'auto' && this.dayMinutes >= 18 * 60);

    this.isInHome = true;
    this.currentInteriorType = 'home';
    this.currentHomeId = house.id;
    this.currentShop = null;
    this.speed = 0;
    this.keys = {};
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.homeInteractTarget = null;
    this.curbTarget = null;

    document.body.classList.remove('is-walking');
    document.body.classList.add('is-in-home');
    document.getElementById('curb-action-card')?.classList.add('hidden');
    document.getElementById('home-hud')?.classList.remove('hidden');

    this.world.prepareHomeInterior?.(house.id, isNight);
    this.world.setHomeVisible?.(true);
    if (this.renderer?.shadowMap?.enabled) this.renderer.shadowMap.needsUpdate = true;
    this.cockpit.group.visible = false;
    this._syncCockpitLight();
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = false;
    }

    this.scene.attach(this.camera);
    const spawn = this.world.homeSpawn || { x: HOME_CENTER.x, y: 1.65, z: HOME_CENTER.z + 1.25, yaw: 0, pitch: -0.02 };
    this.camera.position.set(spawn.x, spawn.y, spawn.z);
    this.walkYaw = spawn.yaw ?? 0;
    this.walkPitch = spawn.pitch ?? -0.02;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');

    const tierEl = document.getElementById('home-hud-tier');
    const nameEl = document.getElementById('home-hud-name');
    const leaveBtn = document.getElementById('btn-home-leave');
    const sleepBtn = document.getElementById('btn-home-sleep');
    if (tierEl) tierEl.textContent = house.tier;
    if (nameEl) nameEl.textContent = house.name;
    if (leaveBtn) leaveBtn.textContent = '出门开车 [F]';
    if (sleepBtn) sleepBtn.textContent = '上床休息 (进明天)';
    const eEl = document.getElementById('home-energy-val');
    const hEl = document.getElementById('home-health-val');
    if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
    if (hEl) hEl.textContent = `${Math.round(this.health)}%`;

    this.sound.playDoorClose();
    this._showToast(`欢迎回家！「${house.name}」：可走到窗边观景、冲咖啡、看电视切歌，或上床休息进入明天`);
  }

  // ===== 可进入商铺 3D 室内（手冲咖啡屋 / 24H 便利店） =====
  _enterShopInterior(shop) {
    if (!shop || this.isInHome || this.isInJail) return;
    if (this.isWalking) this._exitWalkingMode(true);
    const isNight = this.timeMode === 'night' || (this.timeMode === 'auto' && this.dayMinutes >= 18 * 60);

    this.isInHome = true;
    this.currentInteriorType = 'shop';
    this.currentHomeId = null;
    this.currentShop = shop;
    this.speed = 0;
    this.keys = {};
    this.walkJoyX = 0;
    this.walkJoyY = 0;
    this.homeInteractTarget = null;
    this.curbTarget = null;

    document.body.classList.remove('is-walking');
    document.body.classList.add('is-in-home');
    document.getElementById('curb-action-card')?.classList.add('hidden');
    document.getElementById('home-hud')?.classList.remove('hidden');

    const effCost = this._getEffectiveShopCost(shop);
    const shopView = effCost !== (shop.cost || 0) ? { ...shop, cost: effCost } : shop;
    this.world.prepareShopInterior?.(shopView, isNight);
    this.world.setHomeVisible?.(true);
    if (this.renderer?.shadowMap?.enabled) this.renderer.shadowMap.needsUpdate = true;
    this.cockpit.group.visible = false;
    this._syncCockpitLight();
    if (this.exteriorCarObj) {
      this.exteriorCarObj.bodyMeshGroup.visible = false;
    }

    this.scene.attach(this.camera);
    const spawn = this.world.homeSpawn || { x: HOME_CENTER.x, y: 1.65, z: HOME_CENTER.z + 2.15, yaw: 0, pitch: -0.02 };
    this.camera.position.set(spawn.x, spawn.y, spawn.z);
    this.walkYaw = spawn.yaw ?? 0;
    this.walkPitch = spawn.pitch ?? -0.02;
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');

    const k = shop.kind;
    const tierMap = {
      mart: '24H 便利店 · 3D 室内',
      fruit: '鲜果生活超市 · 3D 室内',
      food: '深夜烟火食肆 · 3D 室内',
      breakfast: '晨光早点铺 · 3D 室内',
      lottery: '好运福彩站 · 3D 室内',
      repair: '极客车机工坊 · 3D 室内',
    };
    const toastMap = {
      mart: `欢迎光临「${shop.name}」：可走到收银台补给，或去热水区免费小憩`,
      fruit: `欢迎光临「${shop.name}」：可走到收银台买鲜果，或去热水区免费小憩`,
      food: `推门走进「${shop.name}」：热气腾腾！可到明档点餐，或去热茶区免费歇脚`,
      breakfast: `推门走进「${shop.name}」：可到明档吃顿热乎早餐，或倒杯免费热茶歇脚`,
      lottery: `走进「${shop.name}」：可到柜台刮一张碰碰运气，或在好运桌免费小憩`,
      repair: `进入「${shop.name}」：可到汽修工位清零车损，或在候修沙发免费歇脚`,
    };
    const tierEl = document.getElementById('home-hud-tier');
    const nameEl = document.getElementById('home-hud-name');
    const leaveBtn = document.getElementById('btn-home-leave');
    const sleepBtn = document.getElementById('btn-home-sleep');
    if (tierEl) tierEl.textContent = tierMap[k] || '手冲咖啡屋 · 3D 室内';
    if (nameEl) nameEl.textContent = shop.name;
    if (leaveBtn) leaveBtn.textContent = '推门离店 [F]';
    if (sleepBtn) sleepBtn.textContent = `${shop.actionLabel} ◈${effCost}`;
    const eEl = document.getElementById('home-energy-val');
    const hEl = document.getElementById('home-health-val');
    if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
    if (hEl) hEl.textContent = `${Math.round(this.health)}%`;

    this.sound.playDoorClose();
    this._showToast(toastMap[k] || `推门走进「${shop.name}」：可到吧台点单提神，或去靠窗卡座免费歇脚`);
  }

  _exitHomeInterior(silent = false) {
    if (!this.isInHome) return;
    const wasShop = this.currentInteriorType === 'shop';
    this.isInHome = false;
    this.currentInteriorType = null;
    this.currentHomeId = null;
    this.currentShop = null;
    this.homeInteractTarget = null;
    this.walkJoyX = 0;
    this.walkJoyY = 0;

    document.body.classList.remove('is-in-home');
    document.getElementById('home-hud')?.classList.add('hidden');
    document.getElementById('btn-home-interact')?.classList.add('hidden');
    this.world.setHomeVisible?.(false);
    if (this.renderer?.shadowMap?.enabled) this.renderer.shadowMap.needsUpdate = true;

    this.playerRig.add(this.camera);
    this.camera.rotation.order = 'XYZ';
    this._applyCameraMode(true);
    if (!silent) {
      this.sound.playDoorClose();
      this._showToast(wasShop ? '已推门离开小店，回到驾驶座继续跑单' : '已锁好家门，回到驾驶座继续跑单');
    }
  }

  _getHomeTierStats(houseId) {
    const table = {
      shared_room: { window: [15, 8], coffee: [10, 4], fan: [8, 3], desk: [0, 0], tv: [0, 0], terrace: [0, 0], piano: [0, 0], spa: [0, 0], pool: [0, 0] },
      cozy_studio: { window: [25, 15], coffee: [18, 8], fan: [0, 0], desk: [18, 12], tv: [12, 10], terrace: [0, 0], piano: [0, 0], spa: [0, 0], pool: [0, 0] },
      metro_apt: { window: [30, 20], coffee: [24, 12], fan: [0, 0], desk: [0, 0], tv: [16, 14], terrace: [0, 0], piano: [0, 0], spa: [0, 0], pool: [0, 0] },
      garden_villa: { window: [35, 25], coffee: [30, 15], fan: [0, 0], desk: [0, 0], tv: [20, 18], terrace: [28, 24], piano: [0, 0], spa: [0, 0], pool: [0, 0] },
      river_penthouse: { window: [42, 32], coffee: [38, 20], fan: [0, 0], desk: [0, 0], tv: [26, 22], terrace: [35, 28], piano: [0, 0], spa: [0, 0], pool: [0, 0] },
      cliff_mansion: { window: [50, 40], coffee: [50, 30], fan: [0, 0], desk: [0, 0], tv: [35, 30], terrace: [45, 35], piano: [35, 35], spa: [48, 48], pool: [100, 100] },
    };
    return table[houseId] || table.shared_room;
  }

  _applyHomeRecovery(usedKey, energyDelta, healthDelta) {
    if (!this._homeUsedToday) this._homeUsedToday = new Set();
    if (this._homeUsedToday.has(usedKey)) return false;
    this._homeUsedToday.add(usedKey);
    this.energy = Math.min(100, this.energy + energyDelta);
    this.health = Math.min(100, this.health + healthDelta);
    this._clearFatigueLockIfRested();
    this._saveState();
    this._refreshHUD();
    const eEl = document.getElementById('home-energy-val');
    const hEl = document.getElementById('home-health-val');
    if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
    if (hEl) hEl.textContent = `${Math.round(this.health)}%`;
    return true;
  }

  _triggerHomeInteract() {
    const tgt = this.homeInteractTarget;
    if (!tgt) return;
    const stats = this._getHomeTierStats(this.currentHomeId);
    if (tgt.id === 'bed') {
      this._openDaySummary();
    } else if (tgt.id === 'lamp') {
      const cozy = this.world.toggleHomeWarmLight?.();
      this.sound.playSwitchClick?.(true);
      this._showToast(cozy ? '已切换至床头暖光小夜灯模式，卸下一天疲惫' : '已开启室内主照明，房间明亮通透');
    } else if (tgt.id === 'window') {
      if (this._homeRelaxedToday) {
        this.sound.playSwitchClick(true);
        this._showToast(this.currentHomeId === 'shared_room' ? '窄窗缝外吹来闷热夜风，早点攒钱搬去大房子吧' : '窗外海风轻拂，你静静发了会儿呆，心情格外舒畅');
        return;
      }
      this._homeRelaxedToday = true;
      const [eD, hD] = stats.window;
      this._applyHomeRecovery('window', eD, hD);
      this.sound.playBonusChime();
      this._showToast(
        this.currentHomeId === 'shared_room'
          ? `挤到握手楼窄窗缝透了口气！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`
          : `站在观景窗前看景放松身心！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`
      );
    } else if (tgt.id === 'fan') {
      const on = this.world.toggleHomeFan?.();
      this.sound.playSwitchClick?.(Boolean(on));
      const [eD, hD] = stats.fan;
      if (on && this._applyHomeRecovery('fan', eD, hD)) {
        this._showToast(`旧风扇吱呀吱呀吹起夏风，稍微凉快了一点（体力 ${Math.round(this.energy)}%）`);
      } else {
        this._showToast(on ? '旧电风扇咔哒一声又转了起来' : '关掉了吱呀作响的旧电风扇，屋里顿时安静下来');
      }
    } else if (tgt.id === 'desk') {
      const [eD, hD] = stats.desk;
      if (this._applyHomeRecovery('desk', eD, hD)) {
        this.sound.playBonusChime();
        this._showToast(`在 Loft 创意书桌梳理完今日跑单与明日路线，思绪格外清晰！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this.sound.playSwitchClick?.(true);
        this._showToast('双屏显示器微微泛着暖光，明天的接单路线已经规划妥当');
      }
    } else if (tgt.id === 'coffee') {
      this.world.triggerHomeCoffeeSteam?.();
      const [eD, hD] = stats.coffee;
      if (this._applyHomeRecovery('coffee', eD, hD)) {
        this.sound.playBonusChime();
        const coffeeToastMap = {
          shared_room: '旧电水壶烧开一杯白开水暖暖胃',
          cozy_studio: '在红砖 Loft 手冲了一杯热美式提神',
          metro_apt: '在茶室书房沏了一壶清茶舒心解乏',
          garden_villa: '在南法乡村吧台冲了杯海盐拿铁',
          river_penthouse: '在黑曜石中岛萃取了一杯意式浓缩',
          cliff_mansion: '在庄园大理石吧台享用了现磨海景特调',
        };
        const cMsg = coffeeToastMap[this.currentHomeId] || '现冲一杯醇香特调提神';
        this._showToast(`${cMsg}！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this.sound.playSwitchClick?.(true);
        this._showToast('水杯冒着热气，休整片刻再继续跑单');
      }
    } else if (tgt.id === 'tv') {
      const res = this.world.cycleHomeScreen?.() || { label: '晴空频道' };
      this.sound.playSwitchClick?.(true);
      const [eD, hD] = stats.tv;
      if (this._applyHomeRecovery('tv', eD, hD)) {
        this.sound.playBonusChime();
        this._showToast(`已切换至「${res.label}」并舒心小憩！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this._showToast(`大屏已切换至「${res.label}」`);
      }
    } else if (tgt.id === 'piano') {
      this.sound.playPianoArpeggio?.();
      const [eD, hD] = stats.piano;
      if (this._applyHomeRecovery('piano', eD, hD)) {
        this._showToast(`在海景悬崖庄园弹奏一曲三角钢琴，海风与琴声交织！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this._showToast('指尖轻触黑亮琴键，海浪伴着清脆琴声在庄园大厅回荡');
      }
    } else if (tgt.id === 'music') {
      const ch = this.sound.cycleRadio();
      const rBtn = document.getElementById('btn-radio');
      if (rBtn) {
        const lbl = rBtn.querySelector('.pill-txt') || rBtn;
        lbl.textContent = ch.short;
      }
      this.world.setHomeMusicPlaying?.(ch.id !== 'off');
      this._showToast(ch.id === 'off' ? '已关闭室内背景音乐' : `室内音响已切至：FM ${ch.name}`);
    } else if (tgt.id === 'spa') {
      this.world.boostHomePoolShimmer?.();
      const [eD, hD] = stats.spa;
      if (this._applyHomeRecovery('spa', eD, hD)) {
        this.sound.playBonusChime();
        this._showToast(`在悬崖海景大理石浴缸泡了个舒缓泡泡浴，疲惫一扫而空！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this.sound.playSwitchClick?.(true);
        this._showToast('温热泉水映着窗外海景，整个人彻底松弛下来');
      }
    } else if (tgt.id === 'pool') {
      this.world.boostHomePoolShimmer?.();
      const [eD, hD] = stats.pool;
      if (this._applyHomeRecovery('pool', eD, hD)) {
        this.sound.playMilestone();
        this._showToast(`悬崖无边泳池畔泡脚吹海风，精力与健康满格回满！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
      } else {
        this.sound.playSwitchClick?.(true);
        this._showToast('水波在海风里轻晃，悬崖海湾的日暮与灯塔就在眼前');
      }
    } else if (tgt.id === 'terrace') {
      const [eD, hD] = stats.terrace;
      if (this._applyHomeRecovery('terrace', eD, hD)) {
        this.sound.playBonusChime();
        this._showToast(
          this.currentHomeId === 'river_penthouse'
            ? `在云端威士忌酒廊小酌一杯，俯瞰江景与摩天轮！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`
            : `在南向紫罗兰藤架露台品茶赏花！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`
        );
      } else {
        this.sound.playSwitchClick?.(true);
        this._showToast(
          this.currentHomeId === 'river_penthouse'
            ? '琥珀色酒廊灯光映着窗外江面，夜景格外迷人'
            : '露台微风拂面，花园与城景尽收眼底'
        );
      }
    } else if (tgt.id === 'shop_order' && this.currentShop) {
      this._performShopInteraction(this.currentShop);
      const eEl = document.getElementById('home-energy-val');
      const hEl = document.getElementById('home-health-val');
      if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
      if (hEl) hEl.textContent = `${Math.round(this.health)}%`;
    } else if (tgt.id === 'shop_seat') {
      if (this._shopRestedToday) {
        this.sound.playSwitchClick(true);
        this._showToast('在店里吹着空调歇了会儿脚，店里的音乐让人很放松');
        return;
      }
      this._shopRestedToday = true;
      this.energy = Math.min(100, this.energy + 20);
      this.health = Math.min(100, this.health + 15);
      this.sound.playBonusChime();
      this._clearFatigueLockIfRested();
      this._saveState();
      this._refreshHUD();
      const eEl = document.getElementById('home-energy-val');
      const hEl = document.getElementById('home-health-val');
      if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
      if (hEl) hEl.textContent = `${Math.round(this.health)}%`;
      this._showToast(`在店里坐下免费小憩了一会儿！体力 ${Math.round(this.energy)}% · 健康 ${Math.round(this.health)}%`);
    } else if (tgt.id === 'door') {
      this._exitHomeInterior(false);
    }
  }

  _updateHome(dt) {
    if (this._isModalOpen()) {
      if (!this._modalKeysCleared) { this._modalKeysCleared = true; this._clearTouchInputs(); }
      return;
    }
    this._modalKeysCleared = false;
    this.sound.updateMotor(0, false);

    const turnInput = (this.keys['KeyQ'] ? 1 : 0) - (this.keys['KeyE'] ? 1 : 0);
    if (turnInput !== 0) this.walkYaw += turnInput * 2.1 * dt;

    const fwdInput =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0) -
      this.walkJoyY;
    const strafeInput =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) +
      this.walkJoyX;

    const bounds = this.world.homeBounds || { minX: HOME_CENTER.x - 2.5, maxX: HOME_CENTER.x + 2.5, minZ: HOME_CENTER.z - 2.5, maxZ: HOME_CENTER.z + 2.5 };
    const spanX = bounds.maxX - bounds.minX;
    const moveSpeed = spanX < 5.5 ? 2.8 : spanX >= 15 ? 4.5 : 3.6;
    if (Math.abs(fwdInput) > 0.04 || Math.abs(strafeInput) > 0.04) {
      const sinY = Math.sin(this.walkYaw);
      const cosY = Math.cos(this.walkYaw);
      const vx = (-sinY * fwdInput + cosY * strafeInput) * moveSpeed * dt;
      const vz = (-cosY * fwdInput - sinY * strafeInput) * moveSpeed * dt;
      this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x + vx, bounds.minX, bounds.maxX);
      this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z + vz, bounds.minZ, bounds.maxZ);
    }

    this.camera.position.y = (this.world.homeFloorY || 0) + (this.world.homeHasLiveOutside ? 1.68 : 1.65);
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');

    let target = null;
    if (Array.isArray(this.world.homeInteractables)) {
      for (const item of this.world.homeInteractables) {
        if (Math.hypot(this.camera.position.x - item.x, this.camera.position.z - item.z) < item.radius) {
          target = item;
          break;
        }
      }
    }
    this.homeInteractTarget = target;
    const btn = document.getElementById('btn-home-interact');
    if (btn) {
      if (target) {
        btn.textContent = this._fmtBtnLabel(target.label);
        btn.classList.remove('hidden');
      } else {
        btn.classList.add('hidden');
      }
    }
    const eEl = document.getElementById('home-energy-val');
    const hEl = document.getElementById('home-health-val');
    if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
    if (hEl) hEl.textContent = `${Math.round(this.health)}%`;
  }

  _updateWalking(dt) {
    if (this._isModalOpen()) {
      if (!this._modalKeysCleared) { this._modalKeysCleared = true; this._clearTouchInputs(); }
      return;
    }
    this._modalKeysCleared = false;
    this.sound.updateMotor(0, this.isRaining);

    const turnInput = (this.keys['KeyQ'] ? 1 : 0) - (this.keys['KeyE'] ? 1 : 0);
    if (turnInput !== 0) this.walkYaw += turnInput * 2.1 * dt;

    const fwdInput =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0) -
      this.walkJoyY;
    const strafeInput =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) +
      this.walkJoyX;

    const moveSpeed = 5.2;
    if (Math.abs(fwdInput) > 0.04 || Math.abs(strafeInput) > 0.04) {
      const sinY = Math.sin(this.walkYaw);
      const cosY = Math.cos(this.walkYaw);
      const vx = (-sinY * fwdInput + cosY * strafeInput) * moveSpeed * dt;
      const vz = (-cosY * fwdInput - sinY * strafeInput) * moveSpeed * dt;
      const nx = this.camera.position.x + vx;
      const nz = this.camera.position.z + vz;
      if (!this._hasCollisionAt(nx, this.camera.position.z, 1.2).hit) {
        this.camera.position.x = nx;
      }
      if (!this._hasCollisionAt(this.camera.position.x, nz, 1.2).hit) {
        this.camera.position.z = nz;
      }
    }

    this.camera.position.y = 1.65;
    this.camera.rotation.set(this.walkPitch, this.walkYaw, 0, 'YXZ');

    const carDist = Math.hypot(
      this.camera.position.x - this.playerRig.position.x,
      this.camera.position.z - this.playerRig.position.z
    );
    if (this.exteriorCarObj && this.exteriorCarObj.scissorDoors?.length > 0) {
      const openNow = carDist < 5.5;
      this.exteriorCarObj.scissorDoors.forEach((d) => {
        const tgt = openNow ? d.openRot || { x: -0.82, y: 0, z: 0.22 * d.side } : { x: 0, y: 0, z: 0 };
        d.pivot.rotation.x += (tgt.x - d.pivot.rotation.x) * Math.min(1, dt * 7);
        d.pivot.rotation.y += ((tgt.y || 0) - d.pivot.rotation.y) * Math.min(1, dt * 7);
        d.pivot.rotation.z += (tgt.z - d.pivot.rotation.z) * Math.min(1, dt * 7);
      });
    }

    let target = null;
    if (carDist < 4.8) {
      target = { kind: 'car', label: '坐回驾驶座 [F]' };
    }
    if (!target && Array.isArray(this.world.shops)) {
      for (const shop of this.world.shops) {
        if (Math.hypot(this.camera.position.x - shop.x, this.camera.position.z - shop.z) < 6.2) {
          const enterable = this._isEnterableShop(shop);
          target = {
            kind: 'shop',
            shop,
            label: enterable ? `推门进「${shop.name}」[F]` : `${shop.name} · ${shop.actionLabel} ◈${shop.cost} [F]`,
          };
          break;
        }
      }
    }
    if (!target) {
      for (const hl of HOUSE_LOCATIONS) {
        const cx = typeof hl.curbX === 'number' ? hl.curbX : hl.x;
        const cz = typeof hl.curbZ === 'number' ? hl.curbZ : hl.z;
        if (Math.hypot(this.camera.position.x - cx, this.camera.position.z - cz) < 7.5 || Math.hypot(this.camera.position.x - hl.x, this.camera.position.z - hl.z) < 7.5) {
          const owned = this.state.ownedHouses.includes(hl.id);
          target = {
            kind: owned ? 'home_owned' : 'home_preview',
            house: hl,
            label: owned ? `推门进入「${hl.name}」[F]` : `查看「${hl.name}」3D 沙盘 [F]`,
          };
          break;
        }
      }
    }
    if (!target) {
      for (const st of CHARGING_STATIONS) {
        if (Math.hypot(this.camera.position.x - st.x, this.camera.position.z - st.z) < 6.0) {
          target = { kind: 'charge', label: '插枪为爱车极速满电 [F]' };
          break;
        }
      }
    }

    this.walkInteractTarget = target;
    const iBtn = document.getElementById('btn-walk-interact');
    if (iBtn) {
      if (target) {
        iBtn.textContent = this._fmtBtnLabel(target.label);
        iBtn.classList.remove('hidden');
      } else {
        iBtn.classList.add('hidden');
      }
    }

    let nearest = LANDMARKS[0];
    let bestD = Infinity;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(lm.x - this.camera.position.x, lm.z - this.camera.position.z);
      if (d < bestD) {
        bestD = d;
        nearest = lm;
      }
    }
    const locEl = document.getElementById('walk-loc-name');
    if (locEl) locEl.textContent = nearest.name;
    const eEl = document.getElementById('walk-energy-val');
    if (eEl) eEl.textContent = `${Math.round(this.energy)}%`;
    const dEl = document.getElementById('walk-damage-val');
    if (dEl) dEl.textContent = `${Math.round(this.carDamage)}%`;
  }

  _isMobileHud() {
    return true;
  }

  _syncMobileHudMode() {
    const isMob = this._isMobileHud();
    document.body.classList.toggle('mobile-hud-mode', isMob);
    document.body.classList.toggle('is-desktop', !this.isMobile);
    const foldBtn = document.getElementById('btn-fold-phone');
    const phoneEl = document.getElementById('phone-widget');
    if (foldBtn) {
      if (isMob) {
        foldBtn.textContent = '关闭';
      } else {
        foldBtn.textContent = phoneEl?.classList.contains('is-folded') ? '+' : '−';
      }
    }
    if (!isMob && this._mobilePhoneOpen) {
      this._setMobilePhoneOpen(false);
    }
    this._syncMobileHud();
  }

  _setMobilePhoneOpen(open) {
    const next = Boolean(open) && this._isMobileHud();
    this._mobilePhoneOpen = next;
    const phoneEl = document.getElementById('phone-widget');
    const backdrop = document.getElementById('mobile-phone-backdrop');
    if (next && phoneEl?.classList.contains('is-folded')) {
      phoneEl.classList.remove('is-folded');
    }
    phoneEl?.classList.toggle('mobile-open', next);
    backdrop?.classList.toggle('hidden', !next);
    if (next) {
      this._clearTouchInputs();
      this._drawMinimap();
    }
    this._syncMobileHud();
  }

  _switchPhoneTab(tabName) {
    const phoneEl = document.getElementById('phone-widget');
    if (this._isMobileHud() && !this._mobilePhoneOpen && tabName !== 'dispatch') {
      this._setMobilePhoneOpen(true);
    }
    if (phoneEl.classList.contains('is-folded')) {
      phoneEl.classList.remove('is-folded');
      document.getElementById('btn-fold-phone').textContent = this._isMobileHud() ? '关闭' : '−';
    }
    this.currentPhoneTab = tabName;
    document.getElementById('ptab-dispatch').classList.toggle('hidden', tabName !== 'dispatch');
    document.getElementById('ptab-takeout')?.classList.toggle('hidden', tabName !== 'takeout');
    document.getElementById('ptab-assets').classList.toggle('hidden', tabName !== 'assets');
    document.getElementById('ptab-notes').classList.toggle('hidden', tabName !== 'notes');

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ptab === tabName);
    });

    if (tabName === 'takeout') this._renderTakeoutList();
    if (tabName === 'assets') this._renderPhoneAssets();
    if (tabName === 'notes') this._renderPhoneNotes();
  }

  _initPhoneDrag() {
    const phoneEl = document.getElementById('phone-widget');
    const foldBtn = document.getElementById('btn-fold-phone');

    const clampAndPlace = (left, top) => {
      const rect = phoneEl.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - rect.height - 8);
      const nx = Math.min(Math.max(8, left), maxX);
      const ny = Math.min(Math.max(8, top), maxY);
      phoneEl.style.left = `${Math.round(nx)}px`;
      phoneEl.style.top = `${Math.round(ny)}px`;
      phoneEl.style.right = 'auto';
      phoneEl.style.bottom = 'auto';
      return { x: Math.round(nx), y: Math.round(ny) };
    };

    if (!this.isMobile && this.state.phonePos && typeof this.state.phonePos.x === 'number') {
      requestAnimationFrame(() => clampAndPlace(this.state.phonePos.x, this.state.phonePos.y));
    }

    window.addEventListener('resize', () => {
      this._syncMobileHudMode();
      if (!this._isMobileHud() && phoneEl.style.left && phoneEl.style.left !== 'auto') {
        const curX = parseFloat(phoneEl.style.left) || 0;
        const curY = parseFloat(phoneEl.style.top) || 0;
        this.state.phonePos = clampAndPlace(curX, curY);
        this._saveState();
      }
    });

    foldBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this._isMobileHud()) {
        this._setMobilePhoneOpen(false);
        return;
      }
      const folded = phoneEl.classList.toggle('is-folded');
      foldBtn.textContent = folded ? '+' : '−';
      if (phoneEl.style.left && phoneEl.style.left !== 'auto') {
        requestAnimationFrame(() => {
          const curX = parseFloat(phoneEl.style.left) || 0;
          const curY = parseFloat(phoneEl.style.top) || 0;
          clampAndPlace(curX, curY);
        });
      }
    });

    let dragging = false;
    let downOnMap = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    phoneEl.addEventListener('pointerdown', (e) => {
      if (this._isMobileHud()) return;
      if (
        e.target.closest('button') ||
        e.target.closest('.offer-pool-list') ||
        e.target.closest('.pool-order-card') ||
        e.target.closest('.carpool-stop-list') ||
        e.target.closest('.cp-stop-row') ||
        e.target.closest('.phone-scroll-body')
      ) {
        return;
      }
      downOnMap = Boolean(e.target.closest('.light-map-wrap'));
      const rect = phoneEl.getBoundingClientRect();
      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      originLeft = rect.left;
      originTop = rect.top;
      phoneEl.classList.add('is-dragging');
      try {
        phoneEl.setPointerCapture(pointerId);
      } catch {}
      e.preventDefault();
    });

    phoneEl.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 4) {
        this.state.phonePos = clampAndPlace(originLeft + dx, originTop + dy);
      }
    });

    const stopDrag = (e) => {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      if (e && downOnMap && Math.hypot(e.clientX - startX, e.clientY - startY) < 5) {
        this.minimapWide = !this.minimapWide;
        this._showToast(this.minimapWide ? '车载导航已切换为：全城鸟瞰比例尺' : '车载导航已切换为：街区近景比例尺');
      }
      dragging = false;
      downOnMap = false;
      phoneEl.classList.remove('is-dragging');
      try {
        phoneEl.releasePointerCapture(pointerId);
      } catch {}
      pointerId = null;
      this._saveState();
    };

    phoneEl.addEventListener('pointerup', stopDrag);
    phoneEl.addEventListener('pointercancel', stopDrag);
  }

  _bindUI() {
    document.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('button');
      if (btn && !this._isModalOpen()) btn.blur();
    });

    window.addEventListener('keydown', (e) => {
      this.sound.ensureCtx();

      if (this.activeDilemma && !document.getElementById('dilemma-modal').classList.contains('hidden')) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          e.preventDefault();
          this._resolveDilemmaChoice(0);
          return;
        }
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          e.preventDefault();
          this._resolveDilemmaChoice(1);
          return;
        }
      }

      if (this.isPhotoMode && (e.code === 'Escape' || e.code === 'KeyP')) {
        e.preventDefault();
        this._togglePhotoMode(false);
        return;
      }
      if (!this.isPhotoMode && e.code === 'KeyP' && !e.repeat && !this.onTitleScreen && !this._isModalOpen()) {
        e.preventDefault();
        this._togglePhotoMode(true);
        return;
      }

      if (this._mobilePhoneOpen && e.code === 'Escape') {
        e.preventDefault();
        this._setMobilePhoneOpen(false);
        return;
      }

      const privacyModal = document.getElementById('privacy-modal');
      if (privacyModal && !privacyModal.classList.contains('hidden')) {
        if (e.code === 'Escape' && this._hasAgreedPrivacy()) {
          e.preventDefault();
          this._closePrivacyModal();
        }
        return;
      }

      const wmModal = document.getElementById('world-map-modal');
      if (wmModal && !wmModal.classList.contains('hidden')) {
        if (e.code === 'Escape' || e.code === 'Tab') {
          e.preventDefault();
          this._closeWorldMap();
          return;
        }
      }

      const ctrlModal = document.getElementById('controls-modal');
      if (ctrlModal && !ctrlModal.classList.contains('hidden') && e.code === 'Escape') {
        ctrlModal.classList.add('hidden');
        return;
      }
      const lrModal = document.getElementById('license-repair-modal');
      if (lrModal && !lrModal.classList.contains('hidden') && e.code === 'Escape') {
        lrModal.classList.add('hidden');
        return;
      }
      const crModal = document.getElementById('car-repair-modal');
      if (crModal && !crModal.classList.contains('hidden') && e.code === 'Escape') {
        crModal.classList.add('hidden');
        return;
      }
      const sbModal = document.getElementById('scenic-book-modal');
      if (sbModal && !sbModal.classList.contains('hidden') && e.code === 'Escape') {
        sbModal.classList.add('hidden');
        return;
      }
      const rwModal = document.getElementById('radial-wheel-overlay');
      if (rwModal && !rwModal.classList.contains('hidden') && (e.code === 'Escape' || e.code === 'KeyB')) {
        rwModal.classList.add('hidden');
        return;
      }
      if (!document.getElementById('showroom-modal').classList.contains('hidden') && e.code === 'Escape') {
        document.getElementById('showroom-modal').classList.add('hidden');
        return;
      }

      if (!document.getElementById('settle-modal').classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Space') {
          e.preventDefault();
          document.getElementById('btn-settle-ok').click();
          return;
        }
      }
      if (!document.getElementById('morning-modal').classList.contains('hidden')) {
        if (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Space') {
          e.preventDefault();
          document.getElementById('btn-start-drive').click();
          return;
        }
      }

      if (this._isModalOpen()) return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
      }

      if (e.code === 'Tab') {
        e.preventDefault();
        if (!e.repeat) this._openWorldMap();
        return;
      }

      this.keys[e.code] = true;
      if (e.repeat) return;

      if (this.orderPhase === 'offer' && !this.isInJail && !this.isInHome) {
        if (e.code === 'KeyE' || e.code === 'Digit1') {
          this._switchPhoneTab('dispatch');
          this._acceptPoolOrder(0);
        } else if (e.code === 'Digit2') {
          this._switchPhoneTab('dispatch');
          this._acceptPoolOrder(1);
        } else if (e.code === 'Digit3') {
          this._switchPhoneTab('dispatch');
          this._acceptPoolOrder(2);
        } else if (e.code === 'KeyQ') {
          this._generateOrderOffer(true);
        }
      }
      if (e.code === 'KeyG' && !this.isWalking && !this.isInJail && !this.isInHome && this.curbTarget) {
        this._triggerCurbAction();
        return;
      }
      if (e.code === 'KeyF') {
        if (this.isInJail) {
          this._triggerJailInteract();
          return;
        }
        if (this.isInHome) {
          if (this.homeInteractTarget) {
            this._triggerHomeInteract();
          } else {
            this._exitHomeInterior(false);
          }
          return;
        }
        if (this.isWalking) {
          if (this.walkInteractTarget) {
            this._triggerWalkInteract();
          } else {
            this._exitWalkingMode(false);
          }
        } else {
          this._enterWalkingMode();
        }
        this._syncMobileHud();
        return;
      }
      if (this.isWalking || this.isInJail || this.isInHome) return;
      if (e.code === 'KeyP') {
        this._toggleParkWait();
      }
      if (e.code === 'KeyK') {
        this._toggleCruise();
      }
      if (e.code === 'KeyV') {
        this._toggleCameraMode();
      }
      if (e.code === 'KeyM') {
        this._cycleRadioChannel();
      }
      if (e.code === 'KeyT') {
        this._cycleAcTemp();
      }
      if (e.code === 'KeyB' && !e.repeat) {
        this._toggleRadialWheel();
      }
      if (e.code === 'KeyL') {
        this._toggleHeadlights();
      }
      if (e.code === 'KeyH') {
        this.sound.playHorn();
        this.world.honkNear(this.playerRig.position);
      }
      if (e.code === 'KeyR') {
        this._recoverCar();
      }
      if (e.code === 'KeyZ' || e.code === 'BracketLeft') {
        this._toggleTurnSignal(-1);
      }
      if (e.code === 'KeyC' || e.code === 'BracketRight') {
        this._toggleTurnSignal(1);
      }
      if (e.code === 'KeyX') {
        this._toggleHazard();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // 手机多指触控系统：左右按键（支持滑动换向 + 渐进打满） & 虚拟方向盘（高精度二次曲线）
    const steerBtnsBox = document.getElementById('touch-steer-buttons');
    const leftBtn = document.getElementById('btn-steer-left');
    const rightBtn = document.getElementById('btn-steer-right');
    let steerBtnTouchId = null;
    let mouseSteerBtnDown = false;

    const setSteerButtonsDir = (dir, isNewPress = false) => {
      if (dir !== 0 && dir !== this._steerBtnDir) {
        if (isNewPress || this._steerBtnDir !== 0) {
          try { navigator.vibrate?.(8); } catch {}
        }
        this._steerBtnHold = 0;
      }
      this._steerBtnDir = dir;
      if (dir === 0) this._steerBtnHold = 0;
      leftBtn?.classList.toggle('pressed', dir === 1);
      rightBtn?.classList.toggle('pressed', dir === -1);
    };

    const pickSteerBtnDir = (clientX, clientY) => {
      if (!steerBtnsBox) return 0;
      const el = document.elementFromPoint(clientX, clientY)?.closest?.('.steer-arrow-btn');
      if (el) return Number(el.dataset.dir) || 0;
      const lRect = leftBtn?.getBoundingClientRect();
      const rRect = rightBtn?.getBoundingClientRect();
      if (lRect && rRect) {
        const splitX = (lRect.right + rRect.left) / 2;
        return clientX <= splitX ? 1 : -1;
      }
      const boxRect = steerBtnsBox.getBoundingClientRect();
      return clientX <= boxRect.left + boxRect.width / 2 ? 1 : -1;
    };

    if (steerBtnsBox) {
      steerBtnsBox.addEventListener(
        'touchstart',
        (ev) => {
          ev.preventDefault();
          if (this._isModalOpen() || steerBtnTouchId !== null || ev.changedTouches.length === 0) return;
          this.sound.ensureCtx();
          const t = ev.changedTouches[0];
          steerBtnTouchId = t.identifier;
          setSteerButtonsDir(pickSteerBtnDir(t.clientX, t.clientY), true);
        },
        { passive: false }
      );
      steerBtnsBox.addEventListener(
        'touchmove',
        (ev) => {
          ev.preventDefault();
          for (let i = 0; i < ev.changedTouches.length; i++) {
            const t = ev.changedTouches[i];
            if (t.identifier === steerBtnTouchId) {
              setSteerButtonsDir(pickSteerBtnDir(t.clientX, t.clientY), false);
              break;
            }
          }
        },
        { passive: false }
      );
      const endBtnTouch = (ev) => {
        for (let i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === steerBtnTouchId) {
            steerBtnTouchId = null;
            setSteerButtonsDir(0, false);
            break;
          }
        }
      };
      steerBtnsBox.addEventListener('touchend', endBtnTouch);
      steerBtnsBox.addEventListener('touchcancel', () => {
        steerBtnTouchId = null;
        setSteerButtonsDir(0, false);
      });
      steerBtnsBox.addEventListener('mousedown', (ev) => {
        if (this._isModalOpen()) return;
        mouseSteerBtnDown = true;
        this.sound.ensureCtx();
        setSteerButtonsDir(pickSteerBtnDir(ev.clientX, ev.clientY), true);
      });
      window.addEventListener('mousemove', (ev) => {
        if (mouseSteerBtnDown) setSteerButtonsDir(pickSteerBtnDir(ev.clientX, ev.clientY), false);
      });
      window.addEventListener('mouseup', () => {
        if (mouseSteerBtnDown) {
          mouseSteerBtnDown = false;
          setSteerButtonsDir(0, false);
        }
      });
    }

    const steerPad = document.getElementById('touch-steer-pad');
    const steerKnob = document.getElementById('steer-knob');
    let steerTouchId = null;
    let steerStartX = 0;

    const applyWheelSteer = (rawNormRight) => {
      const clampedRaw = THREE.MathUtils.clamp(rawNormRight, -1, 1);
      const absRaw = Math.abs(clampedRaw);
      const curved = absRaw <= 0.07 ? 0 : Math.sign(clampedRaw) * ((absRaw - 0.07) / 0.93);
      const smooth = Math.sign(curved) * (0.38 * Math.abs(curved) + 0.62 * curved * curved);
      const deg = Math.round(smooth * 135);
      if (steerKnob) {
        steerKnob.classList.add('is-steering');
        steerKnob.style.transform = `rotate(${deg}deg)`;
      }
      steerPad?.classList.toggle('steer-left', smooth < -0.05);
      steerPad?.classList.toggle('steer-right', smooth > 0.05);
      this.touchSteerValue = -smooth;
    };

    const updateSteerFromPoint = (clientX, clientY, isStart = false) => {
      const rect = steerPad.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const maxRadius = Math.max(52, rect.width * 0.56);
      if (isStart) {
        steerStartX = Math.abs(clientX - centerX) < rect.width * 0.22 ? clientX : centerX;
      }
      const norm = (clientX - steerStartX) / maxRadius;
      applyWheelSteer(norm);
    };

    const resetSteerPad = () => {
      steerTouchId = null;
      if (steerKnob) {
        steerKnob.classList.remove('is-steering');
        steerKnob.style.transform = 'rotate(0deg)';
      }
      steerPad?.classList.remove('steer-left', 'steer-right');
      this.touchSteerValue = 0;
    };

    steerPad.addEventListener(
      'touchstart',
      (ev) => {
        ev.preventDefault();
        if (this._isModalOpen() || steerTouchId !== null || ev.changedTouches.length === 0) return;
        this.sound.ensureCtx();
        const t = ev.changedTouches[0];
        steerTouchId = t.identifier;
        updateSteerFromPoint(t.clientX, t.clientY, true);
      },
      { passive: false }
    );

    steerPad.addEventListener(
      'touchmove',
      (ev) => {
        ev.preventDefault();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          const t = ev.changedTouches[i];
          if (t.identifier === steerTouchId) {
            updateSteerFromPoint(t.clientX, t.clientY, false);
            break;
          }
        }
      },
      { passive: false }
    );

    steerPad.addEventListener('touchend', (ev) => {
      for (let i = 0; i < ev.changedTouches.length; i++) {
        if (ev.changedTouches[i].identifier === steerTouchId) {
          resetSteerPad();
          break;
        }
      }
    });
    steerPad.addEventListener('touchcancel', resetSteerPad);

    let mouseSteering = false;
    steerPad.addEventListener('mousedown', (ev) => {
      if (this._isModalOpen()) return;
      mouseSteering = true;
      this.sound.ensureCtx();
      updateSteerFromPoint(ev.clientX, ev.clientY, true);
    });
    window.addEventListener('mousemove', (ev) => {
      if (mouseSteering) updateSteerFromPoint(ev.clientX, ev.clientY, false);
    });
    window.addEventListener('mouseup', () => {
      if (mouseSteering) {
        mouseSteering = false;
        resetSteerPad();
      }
    });

    const toggleSteerMode = () => {
      this.steerMode = this.steerMode === 'wheel' ? 'buttons' : 'wheel';
      this._applySteerMode(false);
    };
    document.getElementById('btn-steer-mode')?.addEventListener('click', () => {
      toggleSteerMode();
    });
    document.getElementById('btn-steer-mode-quick')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      toggleSteerMode();
    });

    // 右手统一滑踩踏板区域（单指在刹车/电门间顺滑切换，零间隙断触）
    const pedalStack = document.getElementById('touch-pedal-stack');
    const brakeBtn = document.getElementById('pedal-brake');
    const gasBtn = document.getElementById('pedal-gas');
    let pedalTouchId = null;
    let mousePedalDown = false;
    let currentPedalMode = null;

    const applyPedalState = (mode) => {
      if (mode !== currentPedalMode && mode !== null) {
        try { navigator.vibrate?.(10); } catch {}
      }
      currentPedalMode = mode;
      const isBrake = mode === 'brake';
      const isGas = mode === 'gas';
      this._touchBrakeActive = isBrake;
      this._touchGasActive = isGas;
      this.keys['KeyS'] = isBrake;
      this.keys['KeyW'] = isGas;
      brakeBtn?.classList.toggle('pressed', isBrake);
      gasBtn?.classList.toggle('pressed', isGas);
    };

    const pickPedalMode = (clientX, clientY) => {
      const hit = document.elementFromPoint(clientX, clientY)?.closest?.('.pedal-btn');
      if (hit === brakeBtn) return 'brake';
      if (hit === gasBtn) return 'gas';
      const bRect = brakeBtn?.getBoundingClientRect();
      const gRect = gasBtn?.getBoundingClientRect();
      if (bRect && gRect) {
        const splitX = (bRect.right + gRect.left) / 2;
        return clientX <= splitX ? 'brake' : 'gas';
      }
      return 'gas';
    };

    if (pedalStack) {
      pedalStack.addEventListener(
        'touchstart',
        (ev) => {
          ev.preventDefault();
          if (this._isModalOpen() || pedalTouchId !== null || ev.changedTouches.length === 0) return;
          this.sound.ensureCtx();
          const t = ev.changedTouches[0];
          pedalTouchId = t.identifier;
          applyPedalState(pickPedalMode(t.clientX, t.clientY));
        },
        { passive: false }
      );
      pedalStack.addEventListener(
        'touchmove',
        (ev) => {
          ev.preventDefault();
          for (let i = 0; i < ev.changedTouches.length; i++) {
            const t = ev.changedTouches[i];
            if (t.identifier === pedalTouchId) {
              applyPedalState(pickPedalMode(t.clientX, t.clientY));
              break;
            }
          }
        },
        { passive: false }
      );
      const endPedalTouch = (ev) => {
        for (let i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === pedalTouchId) {
            pedalTouchId = null;
            applyPedalState(null);
            break;
          }
        }
      };
      pedalStack.addEventListener('touchend', endPedalTouch);
      pedalStack.addEventListener('touchcancel', () => {
        pedalTouchId = null;
        applyPedalState(null);
      });
      pedalStack.addEventListener('mousedown', (ev) => {
        ev.preventDefault();
        if (this._isModalOpen()) return;
        mousePedalDown = true;
        this.sound.ensureCtx();
        applyPedalState(pickPedalMode(ev.clientX, ev.clientY));
      });
      window.addEventListener('mousemove', (ev) => {
        if (mousePedalDown) applyPedalState(pickPedalMode(ev.clientX, ev.clientY));
      });
      window.addEventListener('mouseup', () => {
        if (mousePedalDown) {
          mousePedalDown = false;
          applyPedalState(null);
        }
      });
    }

    const enterFullscreenLandscape = async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } catch {}
    };
    document.getElementById('btn-fullscreen').addEventListener('click', enterFullscreenLandscape);
    document.getElementById('btn-landscape-lock').addEventListener('click', enterFullscreenLandscape);

    document.getElementById('btn-camera').addEventListener('click', () => {
      this.sound.ensureCtx();
      this._toggleCameraMode();
    });
    document.getElementById('btn-radio').addEventListener('click', () => {
      this._cycleRadioChannel();
    });
    document.getElementById('btn-ac')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._cycleAcTemp();
    });
    document.getElementById('btn-radial-wheel')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._toggleRadialWheel();
    });
    document.getElementById('rw-center-close')?.addEventListener('click', () => {
      document.getElementById('radial-wheel-overlay')?.classList.add('hidden');
    });
    document.getElementById('radial-wheel-overlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
    });
    document.getElementById('rw-ac')?.addEventListener('click', () => {
      this._cycleAcTemp();
      this._syncRadialWheelUI();
    });
    document.getElementById('rw-radio')?.addEventListener('click', () => {
      this._cycleRadioChannel();
      this._syncRadialWheelUI();
    });
    document.getElementById('rw-lights')?.addEventListener('click', () => {
      this._toggleHeadlights();
      this._syncRadialWheelUI();
    });
    document.getElementById('rw-park')?.addEventListener('click', () => {
      this._toggleParkWaitMode();
      this._syncRadialWheelUI();
    });
    document.getElementById('rw-cruise')?.addEventListener('click', () => {
      this._toggleCruise();
      this._syncRadialWheelUI();
    });
    document.getElementById('rw-hazard')?.addEventListener('click', () => {
      this._toggleHazardLights();
      this._syncRadialWheelUI();
    });
    document.getElementById('btn-scenic-book')?.addEventListener('click', () => {
      document.getElementById('top-more-drawer')?.classList.add('hidden');
      this._openScenicBookModal();
    });
    document.getElementById('btn-close-scenic-book')?.addEventListener('click', () => {
      document.getElementById('scenic-book-modal')?.classList.add('hidden');
    });
    document.getElementById('scenic-book-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
    });

    document.getElementById('btn-touch-camera')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      this._toggleCameraMode();
    });

    document.getElementById('btn-horn').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      this.sound.playHorn();
      this.world.honkNear(this.playerRig.position);
    });
    document.getElementById('btn-recover').addEventListener('click', () => {
      document.getElementById('top-more-drawer').classList.add('hidden');
      this._recoverCar();
    });
    document.getElementById('btn-sound').addEventListener('click', () => {
      this.sound.toggle();
      this._syncVolumeUI(true);
    });
    document.getElementById('btn-stable-cam')?.addEventListener('click', () => {
      this.stableCamera = !this.stableCamera;
      const stableBtn = document.getElementById('btn-stable-cam');
      if (stableBtn) stableBtn.textContent = this.stableCamera ? '稳镜防晕:开' : '稳镜防晕:关';
      this._saveState();
      this._showToast(
        this.stableCamera
          ? '已开启防晕车稳镜模式（锁定地平线与固定视野）'
          : '已切换为动感镜头模式（含轻微侧倾与速度视野）'
      );
    });
    document.getElementById('btn-quality').addEventListener('click', () => {
      this.qualityHigh = !this.qualityHigh;
      this._applyGraphicsQuality(false);
    });

    const moreDrawer = document.getElementById('top-more-drawer');
    const volPopover = document.getElementById('volume-popover');
    document.getElementById('btn-more-menu').addEventListener('click', (e) => {
      e.stopPropagation();
      volPopover?.classList.add('hidden');
      moreDrawer.classList.toggle('hidden');
    });
    document.getElementById('btn-volume-menu')?.addEventListener('click', (e) => {
      e.stopPropagation();
      moreDrawer.classList.add('hidden');
      volPopover?.classList.toggle('hidden');
    });
    document.addEventListener('pointerdown', (e) => {
      if (!moreDrawer.classList.contains('hidden') && !e.target.closest('.more-menu-wrap')) {
        moreDrawer.classList.add('hidden');
      }
      if (volPopover && !volPopover.classList.contains('hidden') && !e.target.closest('.volume-menu-wrap')) {
        volPopover.classList.add('hidden');
      }
    });

    document.getElementById('btn-lights')?.addEventListener('click', () => {
      moreDrawer.classList.add('hidden');
      this._toggleHeadlights();
    });
    document.getElementById('btn-controls-help')?.addEventListener('click', () => {
      moreDrawer.classList.add('hidden');
      document.getElementById('controls-modal')?.classList.remove('hidden');
    });
    document.getElementById('btn-close-controls')?.addEventListener('click', () => {
      document.getElementById('controls-modal')?.classList.add('hidden');
    });
    document.getElementById('controls-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        e.currentTarget.classList.add('hidden');
      }
    });
    document.getElementById('chip-license')?.addEventListener('click', () => {
      if (!this._isModalOpen()) this._openLicenseRepairModal();
    });
    document.getElementById('btn-license-repair')?.addEventListener('click', () => {
      document.getElementById('top-more-drawer')?.classList.add('hidden');
      this._openLicenseRepairModal();
    });
    document.getElementById('btn-close-license-repair')?.addEventListener('click', () => {
      document.getElementById('license-repair-modal')?.classList.add('hidden');
    });
    document.getElementById('license-repair-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        e.currentTarget.classList.add('hidden');
      }
    });
    document.getElementById('btn-license-course')?.addEventListener('click', () => {
      this._takeLicenseCourse();
    });
    document.getElementById('chip-damage')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._openCarRepairModal();
    });
    const chipEnergyEl = document.getElementById('chip-energy');
    if (chipEnergyEl) {
      chipEnergyEl.style.cursor = 'pointer';
      chipEnergyEl.title = '点击打开外卖提神补给';
      chipEnergyEl.addEventListener('click', (e) => {
        e.currentTarget?.blur?.();
        if (!this.isInJail) this._switchPhoneTab('takeout');
      });
    }
    const chipHealthEl = document.getElementById('chip-health');
    if (chipHealthEl) {
      chipHealthEl.style.cursor = 'pointer';
      chipHealthEl.title = '点击打开外卖健康补给';
      chipHealthEl.addEventListener('click', (e) => {
        e.currentTarget?.blur?.();
        if (!this.isInJail) this._switchPhoneTab('takeout');
      });
    }
    const batteryRowEl = document.querySelector('.ar-battery-row');
    if (batteryRowEl) {
      batteryRowEl.style.cursor = 'pointer';
      batteryRowEl.title = '点击一键导航前往最近超充站';
      batteryRowEl.addEventListener('click', (e) => {
        e.currentTarget?.blur?.();
        if (!this.isInJail && !this.isInHome) this._quickNavTo('charge');
      });
    }
    document.getElementById('btn-vital-alert-action')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      const fn = this._vitalAlertAction;
      this._hideVitalAlertCard();
      if (typeof fn === 'function') fn();
    });
    document.getElementById('btn-vital-alert-dismiss')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._hideVitalAlertCard();
    });
    this._initPhotoMode();
    document.getElementById('btn-close-car-repair')?.addEventListener('click', () => {
      document.getElementById('car-repair-modal')?.classList.add('hidden');
    });
    document.getElementById('car-repair-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        e.currentTarget.classList.add('hidden');
      }
    });
    document.getElementById('btn-cr-nav-shop')?.addEventListener('click', () => {
      this._navigateNearestRepairShop();
    });
    document.getElementById('btn-cr-roadside-quick')?.addEventListener('click', () => {
      this._callRoadsideRepair('quick');
    });
    document.getElementById('btn-cr-roadside-full')?.addEventListener('click', () => {
      this._callRoadsideRepair('full');
    });

    document.getElementById('btn-rescue-charge').addEventListener('click', () => {
      this._triggerEmergencyCharge();
    });
    document.getElementById('btn-blink-left')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      this._toggleTurnSignal(-1);
    });
    document.getElementById('btn-blink-right')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      this._toggleTurnSignal(1);
    });

    document.getElementById('btn-quick-assets').addEventListener('click', () => this._openShowroom('car'));
    document.getElementById('btn-open-showroom').addEventListener('click', () => this._openShowroom('car'));
    document.getElementById('btn-phone-showroom').addEventListener('click', () => {
      this._openShowroom(this.assetSubTab === 'houses' ? 'house' : 'car');
    });
    document.getElementById('btn-close-showroom').addEventListener('click', () => {
      document.getElementById('showroom-modal').classList.add('hidden');
    });
    document.querySelectorAll('.sr-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this._openShowroom(tab.dataset.srtab);
      });
    });

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._switchPhoneTab(btn.dataset.ptab));
    });

    document.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.assetSubTab = btn.dataset.sub;
        document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('cars-list').classList.toggle('hidden', this.assetSubTab !== 'cars');
        document.getElementById('houses-list').classList.toggle('hidden', this.assetSubTab !== 'houses');
      });
    });

    document.getElementById('btn-daily-news').addEventListener('click', () => this._openMorningModal());
    document.getElementById('btn-start-drive').addEventListener('click', () => {
      this.sound.ensureCtx();
      document.getElementById('morning-modal').classList.add('hidden');
    });

    document.getElementById('btn-find-order').addEventListener('click', () => {
      this.sound.ensureCtx();
      this._generateOrderOffer(true);
    });
    document.getElementById('btn-reject-order').addEventListener('click', () => {
      this.sound.ensureCtx();
      this._generateOrderOffer(true);
    });
    document.getElementById('btn-cancel-order').addEventListener('click', () => {
      clearTimeout(this.pendingDilemmaTimer);
      this.orderPhase = 'idle';
      this.activeOrder = null;
      this.activeDilemma = null;
      this.world.setBeacon(false);
      this._hideBubble();
      this.offerCooldown = 2.0;
      this._showToast('已取消当前行程');
      this._syncPhoneUI();
      this._refreshHUD();
    });

    document.getElementById('btn-settle-ok').addEventListener('click', () => {
      document.getElementById('settle-modal').classList.add('hidden');
      this.offerCooldown = 1.2;
      if (this._checkFatigueRequired(true)) return;
      if (this.dayMinutes >= 18 * 60 + 15 && this.dayOrders >= 4) {
        this._showToast('天色已晚，可点左上角「收车」结清今日账目');
      }
    });

    document.getElementById('btn-fr-nap')?.addEventListener('click', () => {
      this._startFatigueNap();
    });
    document.getElementById('btn-fr-takeout')?.addEventListener('click', () => {
      document.getElementById('fatigue-rest-modal')?.classList.add('hidden');
      this._switchPhoneTab('takeout');
      this._showToast('请在手机外卖或街边商铺补充精力（恢复至 25% 以上自动解锁接单）');
    });
    document.getElementById('btn-fr-rest-day')?.addEventListener('click', () => {
      document.getElementById('fatigue-rest-modal')?.classList.add('hidden');
      this._openDaySummary();
    });

    document.getElementById('btn-mobile-phone')?.addEventListener('click', () => {
      this.sound.ensureCtx();
      this._setMobilePhoneOpen(!this._mobilePhoneOpen);
    });
    document.getElementById('mobile-phone-backdrop')?.addEventListener('click', () => {
      this._setMobilePhoneOpen(false);
    });
    document.getElementById('mobile-gps-map-box')?.addEventListener('click', (e) => {
      if (e.target.closest('#mgps-surge')) return;
      this.sound.ensureCtx();
      this._openWorldMap();
    });
    document.getElementById('mgps-surge')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('minimap-surge-tag')?.click();
    });
    document.getElementById('mobile-trip-strip')?.addEventListener('click', () => {
      this.sound.ensureCtx();
      this._switchPhoneTab('dispatch');
      this._setMobilePhoneOpen(true);
    });
    document.getElementById('btn-moffer-accept')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(10); } catch {}
      this._acceptPoolOrder(this._mobileOfferIdx || 0);
    });
    document.getElementById('btn-moffer-next')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      if (Array.isArray(this.offerPool) && this._mobileOfferIdx + 1 < this.offerPool.length) {
        this._mobileOfferIdx += 1;
        this._syncMobileHud();
      } else {
        this._generateOrderOffer(true);
      }
    });
    document.getElementById('btn-moffer-close')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this._mobileOfferDismissed = true;
      this._syncMobileHud();
    });

    document.getElementById('minimap-surge-tag')?.addEventListener('click', () => {
      if (!this.surgeLandmark) return;
      const hs = this.activeHotspot;
      this._setFreeNavTarget({
        id: `hotspot_${this.surgeLandmark.id}`,
        name: `${hs?.short || this.surgeLandmark.zone}（×${hs?.mult || 1.4}）`,
        zone: this.surgeLandmark.zone,
        x: this.surgeLandmark.x,
        z: this.surgeLandmark.z,
      });
      this.sound.playSwitchClick?.(true);
      this._showToast(`已导航至爆单热点「${hs?.title || this.surgeLandmark.zone}」，周边订单享 ×${hs?.mult || 1.4} 溢价`);
    });

    document.getElementById('btn-reset-save').addEventListener('click', () => {
      if (window.confirm('确定清空当前进度，重新选择开局人生剧本吗？')) {
        this._resetSave();
      }
    });

    document.getElementById('btn-rest').addEventListener('click', () => this._openDaySummary());
    document.getElementById('btn-next-day').addEventListener('click', () => this._startNextDay());

    document.getElementById('btn-ending-continue').addEventListener('click', () => {
      document.getElementById('ending-modal').classList.add('hidden');
    });
    document.getElementById('btn-ending-restart').addEventListener('click', () => {
      if (window.confirm('确定重新开启新档期挑战吗？')) {
        this._resetSave();
      }
    });

    // 开始页按钮
    document.getElementById('btn-title-primary')?.addEventListener('click', () => {
      this._startCareerFromTitle(false);
    });
    document.getElementById('btn-title-new')?.addEventListener('click', () => {
      this._startCareerFromTitle(true);
    });
    document.getElementById('btn-title-freeroam')?.addEventListener('click', () => {
      this._startFreeRoam();
    });
    document.getElementById('btn-title-showroom')?.addEventListener('click', () => {
      this.sound.ensureCtx();
      this._openShowroom('car');
    });
    document.getElementById('btn-title-sound')?.addEventListener('click', () => {
      this.sound.toggle();
      this._syncVolumeUI(true);
      const st = document.getElementById('title-sound-state');
      if (st) st.textContent = this.sound.getVolumes().enabled ? 'ON' : 'OFF';
    });
    document.getElementById('btn-title-quality')?.addEventListener('click', () => {
      this.qualityHigh = !this.qualityHigh;
      this._applyGraphicsQuality(false);
    });
    document.getElementById('btn-title-help')?.addEventListener('click', () => {
      document.getElementById('controls-modal')?.classList.remove('hidden');
    });
    document.getElementById('btn-title-privacy')?.addEventListener('click', () => {
      this._openPrivacyModal(false);
    });
    document.getElementById('btn-privacy-agree')?.addEventListener('click', () => {
      this._acceptPrivacyPolicy();
    });
    document.getElementById('btn-privacy-decline')?.addEventListener('click', () => {
      this._declinePrivacyPolicy();
    });
    document.getElementById('btn-privacy-reopen')?.addEventListener('click', () => {
      this._openPrivacyModal(true);
    });
    document.getElementById('btn-privacy-exit')?.addEventListener('click', () => {
      this._exitFromPrivacyModal();
    });
    document.getElementById('btn-privacy-close')?.addEventListener('click', () => {
      this._closePrivacyModal();
    });
    document.getElementById('privacy-modal')?.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'privacy-modal' && this._hasAgreedPrivacy()) {
        this._closePrivacyModal();
      }
    });

    // 全城交互大地图弹窗与事件绑定
    document.getElementById('btn-open-world-map')?.addEventListener('click', () => {
      this.sound.ensureCtx();
      this._openWorldMap();
    });
    document.getElementById('btn-close-world-map')?.addEventListener('click', () => {
      this._closeWorldMap();
    });
    document.getElementById('world-map-modal')?.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'world-map-modal') this._closeWorldMap();
    });
    document.getElementById('btn-wm-clear-nav')?.addEventListener('click', () => {
      if (this.freeNavTarget) {
        this.freeNavTarget = null;
        if (!this.activeOrder) this.world.setBeacon(false);
        this._renderWorldMapCanvas();
        this._showToast('已清除自由导航目标');
      } else {
        this._showToast('当前未设置自由导航');
      }
    });
    document.querySelectorAll('.wm-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.wmTab || 'scenic';
        this.worldMapTab = tab;
        document.querySelectorAll('.wm-tab').forEach((b) => b.classList.toggle('active', b === btn));
        const items = this._getWorldMapItems(tab);
        this.worldMapSelected = items[0] || null;
        this._renderWorldMapList();
        this._renderWorldMapCanvas();
      });
    });
    document.getElementById('btn-wm-nav')?.addEventListener('click', () => {
      if (this.worldMapSelected) this._setFreeNavTarget(this.worldMapSelected);
    });
    document.getElementById('world-map-canvas')?.addEventListener('click', (e) => {
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
      let best = null;
      let bestDist = 28;
      for (const pin of this.worldMapHitPins) {
        const d = Math.hypot(pin.cx - cx, pin.cy - cy);
        if (d < bestDist) {
          bestDist = d;
          best = pin;
        }
      }
      if (best) {
        if (best.tab && best.tab !== this.worldMapTab) {
          this.worldMapTab = best.tab;
          document.querySelectorAll('.wm-tab').forEach((b) =>
            b.classList.toggle('active', b.dataset.wmTab === best.tab)
          );
        }
        this._selectWorldMapItem(best.item);
      }
    });

    // 抽屉新增：时段 / 雪景 / 返回标题
    document.getElementById('btn-time-cycle')?.addEventListener('click', () => {
      this._cycleTimeMode();
    });
    document.getElementById('btn-snow-toggle')?.addEventListener('click', () => {
      this._toggleSnow();
    });
    document.getElementById('btn-back-title')?.addEventListener('click', () => {
      document.getElementById('top-more-drawer')?.classList.add('hidden');
      this._saveState();
      this._openTitleScreen();
    });

    // 底部中控台条：停车等单 / 巡航 / 双闪 / 车灯 / 下车
    document.getElementById('btn-park-wait')?.addEventListener('click', () => {
      this._toggleParkWait();
    });
    document.getElementById('btn-cruise')?.addEventListener('click', () => {
      this._toggleCruise();
    });
    document.getElementById('btn-hazard')?.addEventListener('click', () => {
      this._toggleHazard();
    });
    document.getElementById('btn-console-lights')?.addEventListener('click', () => {
      this._toggleHeadlights();
    });
    document.getElementById('btn-exit-car')?.addEventListener('click', () => {
      this._enterWalkingMode();
    });

    // 手机一键快捷导航栏（回家 / 最近超充 / 最近补给或修车）
    document.getElementById('btn-qnav-home')?.addEventListener('click', () => {
      this._quickNavTo('home');
    });
    document.getElementById('btn-qnav-charge')?.addEventListener('click', () => {
      this._quickNavTo('charge');
    });
    document.getElementById('btn-qnav-supply')?.addEventListener('click', () => {
      this._quickNavTo('supply');
    });
    document.getElementById('btn-cancel-free-nav')?.addEventListener('click', () => {
      this._clearFreeNavTarget(false);
    });

    // 触控 D/R 挡位切换（瞬时响应 + 倒挡踏板视觉同步）
    const gearD = document.getElementById('btn-gear-d');
    const gearR = document.getElementById('btn-gear-r');
    const gasPedalEl = document.getElementById('pedal-gas');
    const gasLabelEl = document.getElementById('pedal-gas-label');
    const gasSubEl = document.getElementById('pedal-gas-sub');
    const syncTouchGear = (g) => {
      this.touchGear = g;
      gearD?.classList.toggle('active', g === 'D');
      gearR?.classList.toggle('active', g === 'R');
      gasPedalEl?.classList.toggle('is-reverse', g === 'R');
      if (gasLabelEl) gasLabelEl.textContent = g === 'R' ? '倒车' : '电门';
      if (gasSubEl) gasSubEl.textContent = g === 'R' ? 'REVERSE' : 'DRIVE';
    };
    gearD?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      syncTouchGear('D');
    });
    gearR?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this._isModalOpen()) return;
      this.sound.ensureCtx();
      try { navigator.vibrate?.(8); } catch {}
      syncTouchGear('R');
    });

    // 派单大厅单型筛选
    document.querySelectorAll('.offer-filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        this.orderFilter = pill.dataset.filter || 'all';
        document.querySelectorAll('.offer-filter-pill').forEach((p) => {
          p.classList.toggle('active', p === pill);
        });
        this._syncPhoneUI();
      });
    });

    // 拘留罚没决定书确认服刑
    document.getElementById('btn-jail-serve')?.addEventListener('click', () => {
      this._servePoliceDetention();
    });
  }

  _toggleParkWait() {
    this.parkWaitMode = !this.parkWaitMode;
    if (this.parkWaitMode) {
      this.cruiseActive = false;
      this.speed = 0;
      if (this.orderPhase === 'idle') this.offerCooldown = Math.min(this.offerCooldown, 0.35);
      this._showToast('已开启停车等单模式（怠速驻车，优先刷新附近好单）');
    } else {
      this._showToast('已解除驻车等单');
    }
    document.getElementById('btn-park-wait')?.classList.toggle('active', this.parkWaitMode);
    document.getElementById('btn-cruise')?.classList.toggle('active', this.cruiseActive);
  }

  _toggleCruise() {
    if (this.parkWaitMode) this.parkWaitMode = false;
    this.cruiseActive = !this.cruiseActive;
    if (this.cruiseActive) {
      this.cruiseTargetSpeed = Math.max(10, Math.abs(this.speed));
      this._showToast(`已开启定速巡航（目标 ${Math.round(this.cruiseTargetSpeed * 3.6)} km/h，踩刹车自动解除）`);
    } else {
      this._showToast('定速巡航已关闭');
    }
    document.getElementById('btn-cruise')?.classList.toggle('active', this.cruiseActive);
    document.getElementById('btn-park-wait')?.classList.toggle('active', this.parkWaitMode);
  }

  _toggleHazard() {
    this.hazardLights = !this.hazardLights;
    this.sound.playSwitchClick(this.hazardLights);
    document.getElementById('btn-hazard')?.classList.toggle('active', this.hazardLights);
    this._showToast(this.hazardLights ? '已开启应急双闪灯' : '已关闭双闪灯');
  }

  _initVolumeControls() {
    if (this.state.audioVolumes) {
      this.sound.applyVolumes(this.state.audioVolumes);
    }
    const masterEl = document.getElementById('vol-master');
    const sfxEl = document.getElementById('vol-sfx');
    const radioEl = document.getElementById('vol-radio');
    const muteBtn = document.getElementById('btn-vol-mute');

    masterEl?.addEventListener('input', (e) => {
      this.sound.setMasterVolume(Number(e.target.value) / 100);
      this._syncVolumeUI(true);
    });
    sfxEl?.addEventListener('input', (e) => {
      this.sound.setSfxVolume(Number(e.target.value) / 100);
      this._syncVolumeUI(true);
    });
    radioEl?.addEventListener('input', (e) => {
      this.sound.setRadioVolume(Number(e.target.value) / 100);
      this._syncVolumeUI(true);
    });
    muteBtn?.addEventListener('click', () => {
      this.sound.toggle();
      this._syncVolumeUI(true);
    });
    this._syncVolumeUI(false);
  }

  _syncVolumeUI(persist = false) {
    const vols = this.sound.getVolumes();
    const mPct = Math.round(vols.master * 100);
    const sPct = Math.round(vols.sfx * 100);
    const rPct = Math.round(vols.radio * 100);

    const masterEl = document.getElementById('vol-master');
    const sfxEl = document.getElementById('vol-sfx');
    const radioEl = document.getElementById('vol-radio');
    if (masterEl) masterEl.value = String(mPct);
    if (sfxEl) sfxEl.value = String(sPct);
    if (radioEl) radioEl.value = String(rPct);

    const mVal = document.getElementById('vol-master-val');
    const sVal = document.getElementById('vol-sfx-val');
    const rVal = document.getElementById('vol-radio-val');
    if (mVal) mVal.textContent = `${mPct}%`;
    if (sVal) sVal.textContent = `${sPct}%`;
    if (rVal) rVal.textContent = `${rPct}%`;

    const menuBtn = document.getElementById('btn-volume-menu');
    if (menuBtn) {
      const lbl = menuBtn.querySelector('.pill-txt') || menuBtn;
      lbl.textContent = vols.enabled && mPct > 0 ? `${mPct}%` : '静音';
    }
    const muteBtn = document.getElementById('btn-vol-mute');
    if (muteBtn) {
      muteBtn.textContent = vols.enabled ? '静音' : '恢复声音';
      muteBtn.classList.toggle('is-muted', !vols.enabled);
    }
    const soundBtn = document.getElementById('btn-sound');
    if (soundBtn) {
      soundBtn.textContent = vols.enabled ? '声音:开' : '声音:关';
    }
    if (persist) {
      this.state.audioVolumes = vols;
      this._saveState();
    }
  }

  _cycleRadioChannel() {
    const ch = this.sound.cycleRadio();
    const rBtn = document.getElementById('btn-radio');
    if (rBtn) {
      const lbl = rBtn.querySelector('.pill-txt') || rBtn;
      lbl.textContent = ch.short;
    }
    this._showToast(ch.id === 'off' ? '车载电台已关闭' : `车载电台已切至：FM ${ch.name}`);
    this._checkCabinPrefSatisfied();
  }

  _cycleAcTemp() {
    const presets = [23.5, 19.0, 27.0];
    const idx = presets.findIndex((t) => Math.abs(t - (this.acTemp ?? 23.5)) < 0.6);
    const next = presets[(idx + 1) % presets.length];
    this.acTemp = next;
    const btn = document.getElementById('btn-ac');
    if (btn) {
      const lbl = btn.querySelector('.pill-txt') || btn;
      lbl.textContent = `${next.toFixed(1)}°C`;
    }
    this.sound.playBonusChime?.();
    this._showToast(
      next <= 21 ? `空调已调至 ${next.toFixed(1)}°C（清凉冷风）` : next >= 25.5 ? `空调已调至 ${next.toFixed(1)}°C（舒适暖风）` : `空调已调至 ${next.toFixed(1)}°C（恒温自动）`
    );
    this._checkCabinPrefSatisfied();
  }

  _toggleRadialWheel() {
    const overlay = document.getElementById('radial-wheel-overlay');
    if (!overlay) return;
    const opening = overlay.classList.contains('hidden');
    if (opening) {
      if (this.onTitleScreen || this.isInJail || this.isInHome || this.isWalking) return;
      this._syncRadialWheelUI();
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
    }
  }

  _syncRadialWheelUI() {
    const acEl = document.getElementById('rw-ac-val');
    if (acEl) acEl.textContent = `${(this.acTemp ?? 23.5).toFixed(1)}°C`;
    const ch = this.sound.getCurrentRadio();
    const radEl = document.getElementById('rw-radio-val');
    if (radEl) radEl.textContent = ch?.short || 'Lo-Fi';
    document.getElementById('rw-radio')?.classList.toggle('active', ch?.id !== 'off');

    const lMap = { auto: '自动', on: '常亮', off: '关闭' };
    const lEl = document.getElementById('rw-lights-val');
    if (lEl) lEl.textContent = lMap[this.headlightMode] || '自动';
    document.getElementById('rw-lights')?.classList.toggle('active', this.headlightMode === 'on');

    const pEl = document.getElementById('rw-park-val');
    if (pEl) pEl.textContent = this.parkWaitMode ? '开启' : '关闭';
    document.getElementById('rw-park')?.classList.toggle('active', Boolean(this.parkWaitMode));

    const cEl = document.getElementById('rw-cruise-val');
    if (cEl) cEl.textContent = this.cruiseActive ? '巡航中' : '关闭';
    document.getElementById('rw-cruise')?.classList.toggle('active', Boolean(this.cruiseActive));

    const hEl = document.getElementById('rw-hazard-val');
    if (hEl) hEl.textContent = this.hazardLights ? '闪烁中' : '关闭';
    document.getElementById('rw-hazard')?.classList.toggle('active', Boolean(this.hazardLights));
  }

  _rollCabinPref() {
    if (Math.random() > 0.68) return null;
    const pool = [
      { type: 'ac_cool', label: '乘客怕热 · 调空调 ≤21°C (T)', greet: '师傅车里有点闷，空调能开凉快点吗？', bonus: 16 },
      { type: 'ac_warm', label: '乘客怕冷 · 调空调 ≥26°C (T)', greet: '海风吹得有点凉，能稍微开点暖风吗？', bonus: 16 },
      { type: 'radio_lofi', label: '想听「晴空Lo-Fi」电台 (M)', greet: '有点累了，能切到晴空 Lo-Fi 歌单放松下吗？', bonus: 15 },
      { type: 'radio_jazz', label: '想听「海风爵士」电台 (M)', greet: '这风景好适合听爵士乐，切个海风爵士台呗？', bonus: 15 },
      { type: 'radio_off', label: '需要安静 · 关闭电台 (M)', greet: '待会儿接个重要电话，能先把车载电台关了吗？', bonus: 15 },
    ];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { ...picked, satisfied: false };
  }

  _isCabinPrefMet(pref) {
    if (!pref) return false;
    const ch = this.sound.getCurrentRadio();
    if (pref.type === 'ac_cool') return (this.acTemp ?? 23.5) <= 21;
    if (pref.type === 'ac_warm') return (this.acTemp ?? 23.5) >= 25.5;
    if (pref.type === 'radio_lofi') return ch?.id === 'lofi';
    if (pref.type === 'radio_jazz') return ch?.id === 'jazz';
    if (pref.type === 'radio_off') return ch?.id === 'off';
    return false;
  }

  _checkCabinPrefSatisfied() {
    if (!this.activeOrder || this.orderPhase !== 'to_dropoff' || !this.activeOrder.cabinPref) return;
    const pref = this.activeOrder.cabinPref;
    if (!pref.satisfied && this._isCabinPrefMet(pref)) {
      pref.satisfied = true;
      this.sound.playBonusChime?.();
      this._showBubble(this.activeOrder.passenger?.role || '乘客', `太贴心了，刚好合我心意！五星好评，加 ◈${pref.bonus} 小费！`, 4200);
      this._syncPhoneUI();
    }
  }

  // 经济正相关缩放系数：随当前座驾运价倍率同步放大保养、补电与违章开销
  _getCarTierCostMult(car = this._getCurrentCar()) {
    return +(1 + Math.max(0, (car?.fareBonus || 1) - 1) * 0.48).toFixed(2);
  }

  _getCarFineScale(car = this._getCurrentCar()) {
    return +(1 + Math.max(0, (car?.fareBonus || 1) - 1) * 0.35).toFixed(2);
  }

  _getEffectiveShopCost(shop) {
    if (!shop) return 0;
    const base = shop.cost || 0;
    if (shop.kind === 'repair' || shop.kind === 'mart') {
      return Math.round(base * this._getCarTierCostMult());
    }
    return base;
  }

  _getChargeFee() {
    return Math.round(10 * this._getCarTierCostMult());
  }

  _getEmergencyChargeFee() {
    return Math.round(18 * this._getCarTierCostMult());
  }

  _getRoadsideRepairCosts() {
    const m = this._getCarTierCostMult();
    return {
      quick: Math.round(55 * m),
      full: Math.round(85 * m),
      shop: Math.round(35 * m),
      mart: Math.round(24 * m),
    };
  }

  _getLicenseCourseFee() {
    return Math.round(80 * this._getCarFineScale());
  }

  _getCarDailyFleetIncome(car) {
    if (!car || car.id === 'ev_compact') return 90;
    return Math.round(car.fareBonus * 90 + (car.prestigeTip || 0) * 3.0 + (car.price || 0) * 0.012);
  }

  _getFleetDailyIncome() {
    const drivers = Array.isArray(this.state.fleetDrivers) ? this.state.fleetDrivers : [];
    const activeId = this._getActiveCarId();
    let total = 0;
    for (const cid of drivers) {
      if (cid === activeId || !this.state.ownedCars.includes(cid)) continue;
      const car = CARS.find((c) => c.id === cid);
      if (car) total += this._getCarDailyFleetIncome(car);
    }
    return total;
  }

  _toggleFleetDriver(carId) {
    if (!this.state.ownedCars.includes(carId) || carId === this._getActiveCarId()) return;
    if (!Array.isArray(this.state.fleetDrivers)) this.state.fleetDrivers = [];
    const idx = this.state.fleetDrivers.indexOf(carId);
    const car = CARS.find((c) => c.id === carId);
    if (idx >= 0) {
      this.state.fleetDrivers.splice(idx, 1);
      this._showToast(`已召回「${car?.name || carId}」，暂停 AI 司机代跑`);
    } else {
      this.state.fleetDrivers.push(carId);
      const gain = this._getCarDailyFleetIncome(car);
      this._showToast(`已派 AI 司机驾驶「${car?.name || carId}」跑单，每日自动分红 +◈${gain}`);
    }
    this._saveState();
    this._renderPhoneAssets();
  }

  _getTotalLoanDebt() {
    const loans = Array.isArray(this.state.carLoans) ? this.state.carLoans : [];
    return loans.reduce((sum, l) => sum + (l.remainingDebt || 0), 0);
  }

  _getDailyLoanPayment() {
    const loans = Array.isArray(this.state.carLoans) ? this.state.carLoans : [];
    return loans.reduce((sum, l) => sum + Math.min(l.remainingDebt || 0, l.dailyPayment || 0), 0);
  }

  _purchaseCarWithLoan(car, finalPrice) {
    if (!car || this.state.ownedCars.includes(car.id)) return;
    if (!Array.isArray(this.state.carLoans)) this.state.carLoans = [];
    if (this.state.carLoans.length >= 2) {
      this._showToast('当前最多同时办理 2 笔车贷，请先还清现有分期');
      return;
    }
    const downPay = Math.round(finalPrice * 0.35);
    if (this.state.money < downPay) return;
    const principal = finalPrice - downPay;
    const totalDebt = Math.round(principal * 1.1);
    const dailyPayment = Math.ceil(totalDebt / 5);

    this.state.money -= downPay;
    this.state.ownedCars.push(car.id);
    this.state.equippedCar = car.id;
    this.state.trialCarId = null;
    this.state.fleetDrivers = (this.state.fleetDrivers || []).filter((id) => id !== car.id);
    this.state.carLoans.push({
      carId: car.id,
      carName: car.name,
      remainingDebt: totalDebt,
      dailyPayment,
      daysLeft: 5,
    });
    this._saveState();
    this.sound.playMilestone();
    this._applyCarStyle();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._renderShowroomContent();
    this._showToast(`银行车贷批复成功！首付 ◈${downPay} 喜提「${car.name}」，余款分 5 天每日 ◈${dailyPayment}`);
  }

  _checkScenicDiscovery() {
    const pos = this.isWalking ? this.camera.position : this.playerRig?.position;
    if (!pos) return;
    if (!Array.isArray(this.state.discoveredScenics)) this.state.discoveredScenics = [];
    for (const sp of SCENIC_SPOTS) {
      if (this.state.discoveredScenics.includes(sp.id)) continue;
      const dist = Math.hypot(sp.x - pos.x, sp.z - pos.z);
      if (dist <= 40) {
        this.state.discoveredScenics.push(sp.id);
        this.state.money += 60;
        this.dayEarned += 60;
        this.sound.playMilestone();
        const count = this.state.discoveredScenics.length;
        this._showToast(`风物打卡解锁「${sp.name}」！首访奖金 +◈60（${count}/${SCENIC_SPOTS.length}）`);
        if (count >= SCENIC_SPOTS.length) {
          this.state.money += 500;
          this.dayEarned += 500;
          setTimeout(() => {
            this._showToast(`达成全城 ${SCENIC_SPOTS.length} 处风物全收集！探索大奖 +◈500 已入账！`);
          }, 1200);
        }
        this._saveState();
        this._refreshHUD();
        break;
      }
    }
  }

  _openScenicBookModal() {
    const modal = document.getElementById('scenic-book-modal');
    if (!modal) return;
    this._renderScenicBookModal();
    modal.classList.remove('hidden');
    this._clearInputState();
  }

  _renderScenicBookModal() {
    const unlockedIds = new Set(Array.isArray(this.state.discoveredScenics) ? this.state.discoveredScenics : []);
    const progEl = document.getElementById('sb-progress-val');
    const bonusEl = document.getElementById('sb-bonus-val');
    const grid = document.getElementById('sb-grid');
    if (progEl) progEl.textContent = `${unlockedIds.size} / ${SCENIC_SPOTS.length}`;
    if (bonusEl) {
      bonusEl.textContent = unlockedIds.size >= SCENIC_SPOTS.length ? '已领 +◈500' : '全收集 +◈500';
    }
    if (!grid) return;
    grid.innerHTML = '';
    SCENIC_SPOTS.forEach((sp) => {
      const done = unlockedIds.has(sp.id);
      const card = document.createElement('div');
      card.className = `sb-item ${done ? 'unlocked' : ''}`;
      card.innerHTML = `
        <div class="sb-item-head">
          <span class="sb-item-name">${sp.name}</span>
          <span class="sb-item-badge">${done ? '✓ 已打卡' : '未探索'}</span>
        </div>
        <div class="sb-item-desc">${sp.zone} · ${sp.desc}</div>
      `;
      const navBtn = document.createElement('button');
      navBtn.type = 'button';
      navBtn.className = 'sb-nav-btn';
      navBtn.textContent = '导航前往打卡';
      navBtn.addEventListener('click', () => {
        document.getElementById('scenic-book-modal')?.classList.add('hidden');
        this._setFreeNavTarget({
          id: `scenic_nav_${sp.id}`,
          name: sp.name,
          zone: sp.zone,
          x: sp.x,
          z: sp.z,
          spawnX: sp.spawnX ?? sp.x,
          spawnZ: sp.spawnZ ?? sp.z,
        });
      });
      card.appendChild(navBtn);
      grid.appendChild(card);
    });
  }

  // ===== 360° 3D 旋转车房展厅逻辑（含每日豪车免费试驾、超跑开关门与 10 色定制改色） =====
  _openShowroom(kind = 'car', forceItemId = null) {
    if (this._mobilePhoneOpen) this._setMobilePhoneOpen(false);
    this.srKind = kind;
    document.querySelectorAll('.sr-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.srtab === kind);
    });

    if (forceItemId) {
      this.srSelectedId = forceItemId;
    } else if (kind === 'car') {
      const nextUnowned = CARS.find((c) => !this.state.ownedCars.includes(c.id));
      this.srSelectedId = nextUnowned ? nextUnowned.id : this.state.equippedCar;
    } else {
      const nextUnownedH = HOUSES.find((h) => !this.state.ownedHouses.includes(h.id));
      this.srSelectedId = nextUnownedH ? nextUnownedH.id : this.state.equippedHouse;
    }

    document.getElementById('showroom-modal').classList.remove('hidden');
    this._renderShowroomContent();
    requestAnimationFrame(() => {
      const sr = this._ensureShowroom();
      if (!sr) return;
      sr.showItem(this.srKind, this.srSelectedId);
      if (this.srKind === 'car') {
        sr.setPaintColor?.(this._getCarPaintHex(this.srSelectedId));
        sr.setDoorsOpen?.(this.srDoorsOpen);
      }
    });
  }

  _renderShowroomContent() {
    document.getElementById('sr-money').textContent = this.state.money.toLocaleString();
    const listBox = document.getElementById('sr-catalog-list');
    listBox.innerHTML = '';

    const items = this.srKind === 'car' ? CARS : HOUSES;
    items.forEach((item) => {
      const finalPrice = this._getDiscountedPrice(item.price);
      const owned =
        this.srKind === 'car'
          ? this.state.ownedCars.includes(item.id)
          : this.state.ownedHouses.includes(item.id);
      const isTrial = this.srKind === 'car' && this.state.trialCarId === item.id;
      const equipped =
        this.srKind === 'car'
          ? this._getActiveCarId() === item.id
          : this.state.equippedHouse === item.id;

      const row = document.createElement('div');
      row.className = `sr-list-item ${item.id === this.srSelectedId ? 'selected' : ''}`;
      row.innerHTML = `
        <div class="sr-item-left">
          <span class="sr-item-tier">${item.tier}</span>
          <span class="sr-item-title">${item.name}</span>
        </div>
        <div class="sr-item-right">
          ${
            isTrial
              ? '<span class="sr-item-owned">今日试驾中</span>'
              : equipped
              ? '<span class="sr-item-owned">使用中</span>'
              : owned
              ? '<span class="sr-item-owned">已拥有</span>'
              : `<span class="sr-item-cost">◈${finalPrice.toLocaleString()}</span>`
          }
        </div>
      `;
      row.addEventListener('click', () => {
        this.srSelectedId = item.id;
        this._renderShowroomContent();
        this.showroom?.showItem(this.srKind, this.srSelectedId);
        if (this.srKind === 'car') {
          this.showroom?.setPaintColor?.(this._getCarPaintHex(this.srSelectedId));
          this.showroom?.setDoorsOpen?.(this.srDoorsOpen);
        }
      });
      listBox.appendChild(row);
    });

    const cur = items.find((x) => x.id === this.srSelectedId) || items[0];
    const finalPrice = this._getDiscountedPrice(cur.price);
    document.getElementById('sr-tier-tag').textContent = cur.tier;
    document.getElementById('sr-item-name').textContent = cur.name;
    document.getElementById('sr-item-price').textContent =
      cur.price === 0 ? '初始拥有' : `◈${finalPrice.toLocaleString()}`;
    document.getElementById('sr-item-desc').textContent = cur.desc;

    const statsGrid = document.getElementById('sr-stats-grid');
    const actionBtn = document.getElementById('btn-sr-action');
    const trialBtn = document.getElementById('btn-sr-trial');
    const doorsBtn = document.getElementById('btn-sr-doors');
    const paintBar = document.getElementById('sr-paint-bar');
    const paintSwatchesEl = document.getElementById('sr-paint-swatches');
    const paintNameEl = document.getElementById('sr-paint-name');

    if (this.srKind === 'car') {
      document.getElementById('sr-item-perk').textContent = `座驾特权：${cur.perkText}`;
      statsGrid.innerHTML = `
        <div class="sr-stat-box"><span>最高时速</span><strong>${Math.round(cur.maxSpeed * 3.6)} km/h</strong></div>
        <div class="sr-stat-box"><span>车费倍率</span><strong>×${cur.fareBonus.toFixed(2)}</strong></div>
      `;

      // 超跑开关车门按钮
      if (doorsBtn) {
        if (cur.doorStyle) {
          const doorNames = { scissor: '剪刀门', gullwing: '鸥翼门', butterfly: '蝴蝶门' };
          doorsBtn.classList.remove('hidden');
          doorsBtn.textContent = this.srDoorsOpen
            ? `合上${doorNames[cur.doorStyle] || '车门'}`
            : `掀开${doorNames[cur.doorStyle] || '车门'}`;
          doorsBtn.onclick = () => {
            this.srDoorsOpen = !this.srDoorsOpen;
            this.showroom?.setDoorsOpen?.(this.srDoorsOpen);
            doorsBtn.textContent = this.srDoorsOpen
              ? `合上${doorNames[cur.doorStyle] || '车门'}`
              : `掀开${doorNames[cur.doorStyle] || '车门'}`;
          };
        } else {
          doorsBtn.classList.add('hidden');
        }
      }

      // 10 色定制改色面板（实时预览，保存后同步外观和引擎盖）
      if (paintBar && paintSwatchesEl) {
        paintBar.classList.remove('hidden');
        paintSwatchesEl.innerHTML = '';
        const curHex = this._getCarPaintHex(cur.id);
        const curSwatch = PAINT_SWATCHES.find((sw) => sw.hex === curHex) || PAINT_SWATCHES[0];
        if (paintNameEl) paintNameEl.textContent = curSwatch.name;

        PAINT_SWATCHES.forEach((sw) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = `sr-paint-swatch ${sw.hex === curHex ? 'active' : ''}`;
          dot.title = sw.name;
          dot.style.background = sw.css;
          dot.addEventListener('click', () => {
            if (!this.state.carPaints) this.state.carPaints = {};
            if (sw.hex === null) {
              delete this.state.carPaints[cur.id];
            } else {
              this.state.carPaints[cur.id] = sw.hex;
            }
            this._saveState();
            this.showroom?.setPaintColor?.(sw.hex);
            if (cur.id === this._getActiveCarId()) {
              this._applyCarStyle();
            }
            this._renderShowroomContent();
            this._showToast(`已为「${cur.name}」喷涂：${sw.name}`);
          });
          paintSwatchesEl.appendChild(dot);
        });
      }

      const owned = this.state.ownedCars.includes(cur.id);
      const isActive = this._getActiveCarId() === cur.id;

      if (!owned && cur.price > 0) {
        trialBtn.classList.remove('hidden');
        const trialUsed = Boolean(this.state.hasUsedTrial || this.state.lastTrialDay > 0 || this.state.trialCarId);
        const isCurrentTrial = this.state.trialCarId === cur.id;
        trialBtn.disabled = trialUsed;
        trialBtn.textContent = isCurrentTrial
          ? '当前试驾中 (限1辆)'
          : trialUsed
          ? '试驾机会已用完'
          : '免费试驾 (限1次)';
        trialBtn.onclick = () => {
          if (this.state.hasUsedTrial || this.state.lastTrialDay > 0 || this.state.trialCarId) return;
          this._triggerRewardedPerk(() => {
            this.state.hasUsedTrial = true;
            this.state.trialCarId = cur.id;
            this.state.lastTrialDay = this.state.day;
            this.cameraMode = 'chase';
            this._applyCarStyle();
            this._applyCameraMode(true);
            this._saveState();
            this.sound.playMilestone();
            this._renderPhoneAssets();
            document.getElementById('showroom-modal').classList.add('hidden');
            this._showToast(`已开启「${cur.name}」免费试驾（本存档唯一 1 次试驾机会已使用）！`);
          });
        };
      } else {
        trialBtn.classList.add('hidden');
      }

      const loanBtn = document.getElementById('btn-sr-loan');
      if (isActive && owned) {
        loanBtn?.classList.add('hidden');
        actionBtn.textContent = '当前正在驾驶此车';
        actionBtn.disabled = true;
      } else if (owned) {
        loanBtn?.classList.add('hidden');
        actionBtn.textContent = '立即换开这辆座驾';
        actionBtn.disabled = false;
        actionBtn.onclick = () => {
          this.state.trialCarId = null;
          this.state.equippedCar = cur.id;
          this.state.fleetDrivers = (this.state.fleetDrivers || []).filter((id) => id !== cur.id);
          this._saveState();
          this._applyCarStyle();
          this._renderPhoneAssets();
          this._renderShowroomContent();
          this._showToast(`已换开座驾：${cur.name}`);
        };
      } else {
        const diff = finalPrice - this.state.money;
        actionBtn.disabled = diff > 0;
        actionBtn.textContent =
          diff > 0
            ? `存款还差 ◈${diff.toLocaleString()}`
            : `全款提车 · ◈${finalPrice.toLocaleString()}`;
        actionBtn.onclick = () => {
          if (this.state.money < finalPrice) return;
          this._purchaseCar(cur, finalPrice);
          this._renderShowroomContent();
        };
        if (loanBtn && finalPrice >= 1500) {
          const downPay = Math.round(finalPrice * 0.35);
          const activeLoans = Array.isArray(this.state.carLoans) ? this.state.carLoans.length : 0;
          loanBtn.classList.remove('hidden');
          loanBtn.disabled = this.state.money < downPay || activeLoans >= 2;
          loanBtn.textContent = activeLoans >= 2 ? '车贷已满2笔' : `车贷首付 ◈${downPay.toLocaleString()}`;
          loanBtn.onclick = () => this._purchaseCarWithLoan(cur, finalPrice);
        } else {
          loanBtn?.classList.add('hidden');
        }
      }
    } else {
      trialBtn.classList.add('hidden');
      document.getElementById('btn-sr-loan')?.classList.add('hidden');
      doorsBtn?.classList.add('hidden');
      paintBar?.classList.add('hidden');
      document.getElementById('sr-item-perk').textContent =
        `居住属性：每日房租/物业养护 ◈${cur.dailyRent} · 每单小费 +◈${cur.tipBonus}`;
      statsGrid.innerHTML = `
        <div class="sr-stat-box"><span>每日固定支出</span><strong>◈${cur.dailyRent}</strong></div>
        <div class="sr-stat-box"><span>口碑小费加成</span><strong>+◈${cur.tipBonus}/单</strong></div>
      `;

      const owned = this.state.ownedHouses.includes(cur.id);
      const equipped = this.state.equippedHouse === cur.id;
      if (equipped) {
        actionBtn.textContent = '当前居住在此房产';
        actionBtn.disabled = true;
      } else if (owned) {
        actionBtn.textContent = '搬入这套房产居住';
        actionBtn.disabled = false;
        actionBtn.onclick = () => {
          this.state.equippedHouse = cur.id;
          this.world.setActiveHome?.(cur.id);
          this._saveState();
          this._renderPhoneAssets();
          this._renderShowroomContent();
        };
      } else {
        const diff = finalPrice - this.state.money;
        actionBtn.disabled = diff > 0;
        actionBtn.textContent =
          diff > 0
            ? `距买下还差 ◈${diff.toLocaleString()}`
            : `全款签约置业 · ◈${finalPrice.toLocaleString()}`;
        actionBtn.onclick = () => {
          if (this.state.money < finalPrice) return;
          this._purchaseHouse(cur, finalPrice, true);
        };
      }
    }
  }

  _purchaseCar(car, finalPrice) {
    if (!car || this.state.ownedCars.includes(car.id) || this.state.money < finalPrice) return;
    this.state.money -= finalPrice;
    this.state.ownedCars.push(car.id);
    this.state.equippedCar = car.id;
    this.state.trialCarId = null;
    this._saveState();
    this.sound.playMilestone();
    this._applyCarStyle();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._showToast(`喜提豪车「${car.name}」！可点左上角切换追尾视角饱览全车！`);
  }

  _purchaseHouse(h, finalPrice, fromShowroom = false) {
    if (!h || this.state.ownedHouses.includes(h.id) || this.state.money < finalPrice) return;
    this.state.money -= finalPrice;
    this.state.ownedHouses.push(h.id);
    this.state.equippedHouse = h.id;
    this.world.setActiveHome?.(h.id);
    this._saveState();
    this.sound.playMilestone();
    this._refreshHUD();
    this._renderPhoneAssets();
    if (fromShowroom) this._renderShowroomContent();
    this._showToast(`乔迁新居！正式入住「${h.name}」！`);

    if ((h.id === 'river_penthouse' || h.id === 'cliff_mansion') && !this.state.dreamAchieved) {
      this.state.dreamAchieved = true;
      this._saveState();
      document.getElementById('showroom-modal').classList.add('hidden');
      this._openEndingModal(true);
    }
  }

  _getCurrentEvent() {
    return DAILY_EVENTS.find((ev) => ev.id === this.state.currentEventId) || DAILY_EVENTS[0];
  }

  _ensureDailyEvent() {
    this._applyWeatherMode(true);
  }

  _rollNewDailyEvent() {
    const pool = DAILY_EVENTS.filter((e) => e.id !== this.state.currentEventId);
    const picked = pool[Math.floor(Math.random() * pool.length)] || DAILY_EVENTS[0];
    this.state.currentEventId = picked.id;
    this._applyWeatherMode(true);
    this._saveState();
  }

  _rollSurgeZone(silent = false) {
    const hotspots = [
      { landmarkId: 'stadium', title: '演唱会散场客流井喷', short: '演唱会散场', mult: 1.5 },
      { landmarkId: 'station', title: '城际高铁晚点集中接驳', short: '高铁接驳潮', mult: 1.45 },
      { landmarkId: 'old_street', title: '骑楼夜市烟火人潮爆发', short: '夜市人潮', mult: 1.42 },
      { landmarkId: 'cbd', title: '金融区下班潮汐打车潮', short: '金融潮汐', mult: 1.4 },
      { landmarkId: 'beach', title: '黄金海岸日落散客潮', short: '海岸日落潮', mult: 1.45 },
      { landmarkId: 'airport_exp', title: '空港夜航集中抵达', short: '空港夜航', mult: 1.48 },
      { landmarkId: 'university', title: '大学城周末出行高峰', short: '学府出行潮', mult: 1.38 },
      { landmarkId: 'factory_art', title: '文创市集闭馆散场', short: '市集散场', mult: 1.4 },
    ];
    const pool = hotspots.filter((h) => !this.activeHotspot || h.landmarkId !== this.activeHotspot.landmarkId);
    const picked = pool[Math.floor(Math.random() * pool.length)] || hotspots[0];
    const targetLm = LANDMARKS.find((l) => l.id === picked.landmarkId) || LANDMARKS[0];
    this.activeHotspot = picked;
    this.surgeLandmark = targetLm;
    this.surgeTimer = 95;
    const surgeEl = document.getElementById('minimap-surge-tag');
    if (surgeEl) {
      surgeEl.textContent = `热点 · ${picked.short} ×${picked.mult}`;
      surgeEl.title = `点击一键导航前往「${picked.title}」抢单（×${picked.mult}）`;
    }
    const mgpsSurge = this._hotDom?.mgpsSurge;
    if (mgpsSurge) {
      mgpsSurge.textContent = `热点 ×${picked.mult}`;
    }
    if (!silent) {
      this._showToast(`全城热力快报：${picked.title}（${targetLm.zone} ×${picked.mult}），点击小地图右上角可一键导航抢单`);
    }
  }

  _openMorningModal() {
    const ev = this._getCurrentEvent();
    const house = this._getCurrentHouse();
    const origin = this._getCurrentOrigin();
    const dayStr = String(this.state.day).padStart(2, '0');
    document.getElementById('morning-day-tag').textContent =
      this.state.day <= MAX_DAYS
        ? `Day ${dayStr} / ${MAX_DAYS} · ${origin.name}`
        : `Day ${dayStr} · 自由营运`;

    document.getElementById('morning-title').textContent = ev.title;
    document.getElementById('morning-desc').textContent = ev.headline;
    document.getElementById('morning-buff').textContent = ev.effectText;

    const totalFixed = house.dailyRent + origin.dailyExtraCost;
    document.getElementById('morning-home-info').textContent =
      totalFixed > 0
        ? `当前居所：${house.name}（每日固定账单共 ◈${totalFixed}）`
        : `当前居所：${house.name}（自有房产零月供）`;

    const dreamPrice = this._getDiscountedPrice(DREAM_HOUSE_PRICE);
    const hasDream =
      this.state.ownedHouses.includes('river_penthouse') ||
      this.state.ownedHouses.includes('cliff_mansion');
    document.getElementById('morning-goal-info').textContent = hasDream
      ? '安家里程碑：已达成江景豪宅目标，可冲击半山海景庄园！'
      : `三十日目标：云端江景大平层（◈${dreamPrice.toLocaleString()}，还差 ◈${Math.max(0, dreamPrice - this.state.money).toLocaleString()}）`;

    document.getElementById('morning-modal').classList.remove('hidden');
  }

  _toggleWeather(forceState = null, silent = false) {
    this.isRaining = forceState !== null ? forceState : !this.isRaining;
    this.world.setWeather(this.isRaining);
    this._refreshHUD();
    if (!silent) {
      this._showToast(this.isRaining ? '下起阵雨，车窗雨刷与雨天溢价已开启' : '天气放晴，路面恢复干爽');
    }
  }

  _recoverCar() {
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;

    // 若位于跨海大桥上，直接回正到桥面中央车道
    if (px > BRIDGE_CONFIG.startX + 10 && px < BRIDGE_CONFIG.endX - 16) {
      this.playerRig.position.z = 0;
      this.playerRig.rotation.y = -Math.PI / 2;
      this.speed = 0;
      this._saveState();
      this._showToast('已将车辆回正至晴空跨海大桥');
      return;
    }

    // 若位于海湾星月岛，优先回正至环岛路网
    const xList = px >= ISLAND_BOUNDS.minX - 6 ? ISLAND_X_COORDS : ROAD_COORDS;
    const zList = px >= ISLAND_BOUNDS.minX - 6 ? ISLAND_Z_COORDS : ROAD_COORDS;
    let bestX = xList[0];
    let bestZ = zList[0];
    let dxMin = Infinity;
    let dzMin = Infinity;

    for (const c of xList) {
      if (Math.abs(px - c) < dxMin) {
        dxMin = Math.abs(px - c);
        bestX = c;
      }
    }
    for (const c of zList) {
      if (Math.abs(pz - c) < dzMin) {
        dzMin = Math.abs(pz - c);
        bestZ = c;
      }
    }

    if (dxMin <= dzMin) {
      this.playerRig.position.x = bestX;
      this.playerRig.rotation.y = 0;
    } else {
      this.playerRig.position.z = bestZ;
      this.playerRig.rotation.y = -Math.PI / 2;
    }
    this.speed = 0;
    this._saveState();
    this._showToast(px >= ISLAND_BOUNDS.minX - 6 ? '已将车辆回正至星月岛公路' : '已将车辆回正至主干道');
  }

  _getActiveCarId() {
    return this.state.trialCarId || this.state.equippedCar;
  }

  _getCurrentCar() {
    const id = this._getActiveCarId();
    return CARS.find((c) => c.id === id) || CARS[0];
  }

  _getCurrentHouse() {
    return HOUSES.find((h) => h.id === this.state.equippedHouse) || HOUSES[0];
  }

  _getCockpitEyeHeight(car) {
    if (!car) return 1.24;
    if (car.id === 'suv_urban' || car.id === 'cyber_armor') return 1.36;
    if (car.visualKit === 'supercar' || car.visualKit === 'sport' || car.id === 'cyber_valkyrie') return 1.14;
    return 1.24;
  }

  _applyCarStyle() {
    const car = this._getCurrentCar();
    const paintHex = this._getCarPaintHex(car.id);
    const eyeY = this._getCockpitEyeHeight(car);
    if (this.cockpit) this.cockpit.group.position.y = eyeY;
    this.cockpit.setStyle(
      paintHex ?? car.hoodColor,
      car.trimColor,
      car.visualKit,
      car.interiorTheme || 'light',
      car.id
    );
    this._rebuildExteriorCar();
    const suffix = this.state.trialCarId === car.id ? ' (今日试驾)' : '';
    document.getElementById('idle-car-label').textContent = `当前座驾：${car.name}${suffix}`;
    const tdCar = document.getElementById('td-car');
    if (tdCar) tdCar.textContent = `${car.name}${suffix}`;
  }

  _pickDistinctRegularPassenger() {
    const total = REGULAR_PASSENGERS.length;
    if (total <= 1) return REGULAR_PASSENGERS[0];
    const recent = this.recentRegularIndices || [];
    const maxHistory = Math.min(10, Math.max(1, total - 1));
    const candidates = [];
    for (let idx = 0; idx < total; idx++) {
      if (!recent.includes(idx)) candidates.push(idx);
    }
    const chosenIdx =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : Math.floor(Math.random() * total);
    recent.push(chosenIdx);
    while (recent.length > maxHistory) recent.shift();
    this.recentRegularIndices = recent;
    return REGULAR_PASSENGERS[chosenIdx];
  }

  _pickPassengerPayload(allowDrama = true) {
    const ev = this._getCurrentEvent();

    if (allowDrama && this.ordersSinceDrama >= 3) {
      const availableArcs = !this.arcPlayedToday
        ? STORY_ARCS.filter((arc) => {
            const doneEp = this.state.arcProgress[arc.arcId] || 0;
            return doneEp < arc.episodes.length && arc.arcId !== this.lastArcId;
          })
        : [];

      const roll = Math.random();
      const arcThreshold = availableArcs.length > 0 ? 0.35 + (ev.dramaChanceBoost || 0) : 0;
      const dilemmaThreshold = arcThreshold + 0.22;

      if (roll < arcThreshold) {
        const arc = availableArcs[Math.floor(Math.random() * availableArcs.length)];
        const nextEpIdx = this.state.arcProgress[arc.arcId] || 0;
        const epData = arc.episodes[nextEpIdx];
        return {
          orderType: 'arc',
          arcId: arc.arcId,
          arcTitle: arc.title,
          epNumber: epData.ep,
          offerTag: '熟客预约',
          tagStyle: 'special',
          isSpecial: true,
          passenger: {
            role: epData.role,
            greet: epData.greet,
            bye: epData.bye,
          },
          dilemma: {
            portrait: arc.portrait,
            role: epData.role,
            prompt: epData.prompt,
            choices: epData.choices,
          },
        };
      }

      if (roll < dilemmaThreshold) {
        const recentIds = this.recentDilemmaIds || [];
        let candidates = RANDOM_DILEMMAS.filter(
          (d) => d.id !== this.lastDilemmaId && !recentIds.includes(d.id)
        );
        if (candidates.length === 0) {
          candidates = RANDOM_DILEMMAS.filter((d) => d.id !== this.lastDilemmaId);
        }
        const d = candidates[Math.floor(Math.random() * candidates.length)] || RANDOM_DILEMMAS[0];
        return {
          orderType: 'dilemma',
          dilemmaId: d.id,
          offerTag: '优享专车',
          tagStyle: 'special',
          isSpecial: true,
          passenger: {
            role: d.role,
            greet: d.greet,
            bye: d.bye,
          },
          dilemma: {
            portrait: d.portrait,
            role: d.role,
            prompt: d.prompt,
            choices: d.choices,
          },
        };
      }
    }

    const p = this._pickDistinctRegularPassenger();
    return {
      orderType: 'regular',
      offerTag: this.snowEnabled ? '雪天溢价' : this.isRaining ? '雨天溢价' : '实时快车',
      tagStyle: 'normal',
      isSpecial: false,
      passenger: p,
      dilemma: null,
    };
  }

  _calcRouteRoadDist(p1, p2) {
    const pts = computeRoadRoute(p1.x, p1.z, p2.x, p2.z);
    let sum = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      sum += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    }
    return Math.max(45, Math.round(sum));
  }

  // 三单同屏派单池：1.就近顺路快车 2.热力/预约高价专车 3.高收益双人顺风拼车
  _getWeatherSurgeInfo(ev) {
    const isSnow = Boolean(this.snowEnabled);
    const isRain = Boolean(this.isRaining);
    const isNight = this.timeMode === 'night' || (this.timeMode === 'auto' && this.dayMinutes >= 19 * 60);
    let mult = 1.0;
    let tipBonus = 0;
    const tags = [];
    if (isSnow) {
      if (!ev?.forceSnow) {
        mult += 0.35;
        tipBonus += 10;
        tags.push('雪天×1.35');
      } else {
        tipBonus += 6;
        tags.push('瑞雪动态×1.45');
      }
    } else if (isRain) {
      if (!ev?.forceRain) {
        mult += 0.25;
        tipBonus += 6;
        tags.push('雨天×1.25');
      } else {
        tipBonus += 6;
        tags.push('阵雨动态×1.40');
      }
    }
    if (isNight) {
      mult += isSnow || isRain ? 0.15 : 0.20;
      tipBonus += 6;
      tags.push(isSnow || isRain ? '夜间+15%' : '深夜×1.20');
    }
    return {
      mult,
      tipBonus,
      label: tags.length ? tags.join(' · ') : '',
    };
  }

  _checkFatigueRequired(openModal = false) {
    if (this.isFreeRoam || this.isInJail || this.isInHome) return false;
    const needRest = this.continuousDriveMins >= 240 || this.energy <= 12;
    if (needRest) {
      this.fatigueLocked = true;
      if (openModal) this._openFatigueRestModal();
      return true;
    }
    return false;
  }

  _openFatigueRestModal() {
    const modal = document.getElementById('fatigue-rest-modal');
    if (!modal) return;
    const hrs = (this.continuousDriveMins / 60).toFixed(1);
    const en = Math.round(this.energy);
    const driveEl = document.getElementById('fr-drive-time');
    const enEl = document.getElementById('fr-energy-val');
    const descEl = document.getElementById('fr-desc');
    if (driveEl) driveEl.textContent = `${hrs} 小时`;
    if (enEl) enEl.textContent = `${en}%`;
    if (descEl) {
      if (this.continuousDriveMins >= 240 && en <= 12) {
        descEl.textContent = '连续驾驶已满 4 小时且精力严重不足，平台已触发防疲劳强制锁单，请立即休息补给后再上线。';
      } else if (this.continuousDriveMins >= 240) {
        descEl.textContent = '连续驾驶已满 4 小时，触发「晴空快车」防疲劳强制休息机制，平台已暂停派单。';
      } else {
        descEl.textContent = `当前精力仅剩 ${en}%（低于 12% 安全红线），平台已暂停派单，请休息或补充体力后再接单。`;
      }
    }
    const progWrap = document.getElementById('fr-progress-wrap');
    const progFill = document.getElementById('fr-progress-fill');
    const progSec = document.getElementById('fr-progress-sec');
    if (progWrap) progWrap.classList.add('hidden');
    if (progFill) progFill.style.width = '0%';
    if (progSec) progSec.textContent = '6s';
    ['btn-fr-nap', 'btn-fr-takeout', 'btn-fr-rest-day'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = false;
    });
    modal.classList.remove('hidden');
  }

  _startFatigueNap() {
    if (this._fatigueNapInterval) {
      clearInterval(this._fatigueNapInterval);
      this._fatigueNapInterval = null;
    }
    this.speed = 0;
    ['btn-fr-nap', 'btn-fr-takeout', 'btn-fr-rest-day'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = true;
    });
    const progWrap = document.getElementById('fr-progress-wrap');
    const progFill = document.getElementById('fr-progress-fill');
    const progSec = document.getElementById('fr-progress-sec');
    if (progWrap) progWrap.classList.remove('hidden');
    if (progFill) progFill.style.width = '0%';
    if (progSec) progSec.textContent = '6s';

    const totalMs = 6000;
    const startAt = Date.now();
    this._fatigueNapInterval = setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      const remainSec = Math.max(1, Math.ceil((totalMs - elapsed) / 1000));
      if (progFill) progFill.style.width = `${pct.toFixed(1)}%`;
      if (progSec) progSec.textContent = `${remainSec}s`;
      if (elapsed >= totalMs) {
        clearInterval(this._fatigueNapInterval);
        this._fatigueNapInterval = null;
        this.energy = Math.min(100, this.energy + 35);
        this.health = Math.min(100, this.health + 8);
        this.dayMinutes = Math.min(20 * 60, this.dayMinutes + 20);
        if (this.timeMode === 'auto') {
          this.world.setDayProgress((this.dayMinutes - 480) / 720);
        }
        this.continuousDriveMins = 0;
        this.fatigueLocked = false;
        this.offerCooldown = 0.8;
        this.sound.playBonusChime?.();
        document.getElementById('fatigue-rest-modal')?.classList.add('hidden');
        ['btn-fr-nap', 'btn-fr-takeout', 'btn-fr-rest-day'].forEach((id) => {
          const btn = document.getElementById(id);
          if (btn) btn.disabled = false;
        });
        this._saveState();
        this._refreshHUD();
        this._syncPhoneUI();
        this._showToast('小憩结束！精力 +35%、健康 +8%，防疲劳锁已解除，可继续接单');
      }
    }, 100);
  }

  _clearFatigueLockIfRested() {
    if (this.fatigueLocked && this.energy > 25) {
      this.continuousDriveMins = 0;
      this.fatigueLocked = false;
      this.offerCooldown = 0.8;
      this._showToast('精力已恢复至 25% 以上，防疲劳锁已自动解除！');
    }
  }

  _generateOrderOffer(forceRefresh = false) {
    if (!forceRefresh && this.orderPhase !== 'idle') return;
    if (this.fatigueLocked || this._checkFatigueRequired(forceRefresh)) {
      if (forceRefresh) this._openFatigueRestModal();
      return;
    }
    const car = this._getCurrentCar();
    const ev = this._getCurrentEvent();
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    const wInfo = this._getWeatherSurgeInfo(ev);
    const rainMult = 1.0;

    const sortedNear = [...LANDMARKS].sort(
      (a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)
    );

    const pickDistinct = (excludeIds) => {
      const pool = LANDMARKS.filter((l) => !excludeIds.includes(l.id));
      return pool[Math.floor(Math.random() * pool.length)] || LANDMARKS[0];
    };

    // 卡片 1：离玩家最近的顺路快车单（优先挑中短途 120m~280m，快接快送）
    const nearStart = sortedNear[0] || LANDMARKS[0];
    const midRangeEnds = LANDMARKS.filter((l) => l.id !== nearStart.id).sort(
      (a, b) => Math.hypot(a.x - nearStart.x, a.z - nearStart.z) - Math.hypot(b.x - nearStart.x, b.z - nearStart.z)
    );
    const nearEnd = midRangeEnds[Math.min(midRangeEnds.length - 1, 1 + Math.floor(Math.random() * 5))];
    const nearDist = this._calcRouteRoadDist(nearStart, nearEnd);
    const hotspotMult = this.activeHotspot?.mult || 1.4;
    const nearInSurge = this.surgeLandmark && nearStart.id === this.surgeLandmark.id;
    const nearSurgeMult = nearInSurge ? hotspotMult : 1.0;
    const nearFare = Math.round((20 + nearDist * 0.115) * car.fareBonus * ev.fareMult * rainMult * nearSurgeMult);
    const nearPayload = this._pickPassengerPayload(false);

    const card1 = {
      pickup: nearStart,
      waypoint: null,
      dropoff: nearEnd,
      isCarpool: false,
      dist: nearDist,
      baseFare: nearFare,
      ...nearPayload,
      offerTag: nearInSurge ? `${this.activeHotspot?.short || '热力秒接'} ×${hotspotMult}` : '顺路快车',
      tagStyle: nearInSurge ? 'surge' : 'normal',
      isSurge: nearInSurge,
      dramaBonus: 0,
      sprintTimer: null,
      sprintBonus: 0,
      ranRedLight: false,
    };

    const ratingMult = (this.state.rating ?? 4.95) >= 4.85 ? 1.15 : 1.0;
    card1.baseFare = Math.round(card1.baseFare * ratingMult);

    // 卡片 2：跨城长途高价专车 / 景区观光包车单 / 熟客剧情预约单
    const useSurgeStart = this.surgeLandmark && Math.random() < 0.68;
    const specStart = useSurgeStart ? this.surgeLandmark : sortedNear[Math.min(3, sortedNear.length - 1)];
    const isScenicTour = Math.random() < 0.45 && SCENIC_SPOTS.length > 0;
    let specEnd;
    if (isScenicTour) {
      const sp = SCENIC_SPOTS[Math.floor(Math.random() * SCENIC_SPOTS.length)];
      specEnd = { id: sp.id, name: sp.name, zone: sp.zone, x: sp.x, z: sp.z };
    } else {
      const farCandidates = LANDMARKS.filter((l) => l.id !== specStart.id).sort(
        (a, b) => Math.hypot(b.x - specStart.x, b.z - specStart.z) - Math.hypot(a.x - specStart.x, a.z - specStart.z)
      );
      specEnd = farCandidates[Math.floor(Math.random() * Math.min(5, farCandidates.length))] || farCandidates[0];
    }
    const specDist = this._calcRouteRoadDist(specStart, specEnd);
    const specPayload = this._pickPassengerPayload(!isScenicTour);
    const specSurge = this.surgeLandmark && specStart.id === this.surgeLandmark.id;
    const specMult = (isScenicTour ? 1.32 : specSurge ? hotspotMult : 1.15) * (specPayload.isSpecial ? 1.12 : 1.0) * ratingMult;
    const specFare = Math.round((26 + specDist * 0.135) * car.fareBonus * ev.fareMult * rainMult * specMult);

    const card2 = {
      pickup: specStart,
      waypoint: null,
      dropoff: specEnd,
      isCarpool: false,
      isScenicTour,
      dist: specDist,
      baseFare: specFare,
      ...specPayload,
      offerTag: isScenicTour
        ? '观光包车 ×1.32'
        : specPayload.isSpecial
        ? specPayload.offerTag
        : specSurge
        ? '热力长途 ×1.4'
        : ratingMult > 1
        ? '★五星专车 ×1.15'
        : '跨城专车大单',
      tagStyle: isScenicTour ? 'scenic' : specPayload.isSpecial ? 'special' : specSurge ? 'surge' : 'normal',
      isSurge: specSurge,
      dramaBonus: 0,
      sprintTimer: null,
      sprintBonus: 0,
      ranRedLight: false,
    };

    // 卡片 3：2~3 人长途顺风拼车肥单（多点上下客，司机可按距离/路况自由切换先接先送顺序）
    const passengerCount = Math.random() < 0.55 ? 3 : 2;
    const labels = ['A', 'B', 'C'];
    const usedPickupIds = [];
    const usedDropoffIds = [];
    const carpoolLegs = [];

    for (let i = 0; i < passengerCount; i++) {
      const pPool = sortedNear.filter((l) => !usedPickupIds.includes(l.id));
      const pickup =
        pPool[Math.min(pPool.length - 1, Math.floor(Math.random() * Math.min(5, pPool.length)))] ||
        sortedNear[i % sortedNear.length];
      usedPickupIds.push(pickup.id);

      const farPool = LANDMARKS.filter(
        (l) => l.id !== pickup.id && !usedDropoffIds.includes(l.id)
      ).sort(
        (a, b) =>
          Math.hypot(b.x - pickup.x, b.z - pickup.z) -
          Math.hypot(a.x - pickup.x, a.z - pickup.z)
      );
      const dropoff =
        farPool[Math.floor(Math.random() * Math.min(5, farPool.length))] ||
        pickDistinct([pickup.id]);
      usedDropoffIds.push(dropoff.id);

      const regP = this._pickDistinctRegularPassenger();
      carpoolLegs.push({
        id: `leg_${i}`,
        label: labels[i],
        role: regP.role,
        greet: regP.greet,
        bye: regP.bye,
        pickup,
        dropoff,
        status: 'waiting',
        variantSeed: i + 1,
      });
    }

    const cpWaypoints = [
      ...carpoolLegs.map((l) => l.pickup),
      ...carpoolLegs.map((l) => l.dropoff),
    ];
    let cpDist = 0;
    for (let i = 0; i < cpWaypoints.length - 1; i++) {
      cpDist += this._calcRouteRoadDist(cpWaypoints[i], cpWaypoints[i + 1]);
    }
    const cpSurge =
      this.surgeLandmark && carpoolLegs.some((l) => l.pickup.id === this.surgeLandmark.id);
    const cpMult = passengerCount === 3 ? 1.85 : 1.5;
    const cpFare = Math.round(
      (36 + cpDist * 0.14) * cpMult * car.fareBonus * ev.fareMult * rainMult * (cpSurge ? 1.25 : 1.0)
    );
    const cpPayload = this._pickPassengerPayload(false);

    const card3 = {
      pickup: carpoolLegs[0].pickup,
      waypoint: null,
      dropoff: carpoolLegs[carpoolLegs.length - 1].dropoff,
      isCarpool: true,
      passengerCount,
      carpoolLegs,
      activeTarget: null,
      dist: cpDist,
      baseFare: cpFare,
      ...cpPayload,
      offerTag: `顺风拼车 · ${passengerCount}人长途`,
      tagStyle: 'carpool',
      isSurge: cpSurge,
      dramaBonus: 0,
      sprintTimer: null,
      sprintBonus: 0,
      ranRedLight: false,
    };

    card1.orderKind = 'express';
    card2.orderKind = 'premium';
    card3.orderKind = 'carpool';
    [card1, card2, card3].forEach((c) => {
      const extra = Math.round(c.baseFare * (wInfo.mult - 1)) + wInfo.tipBonus;
      c.weatherBonus = extra;
      c.weatherLabel = wInfo.label;
    });
    this.offerPool = [card1, card2, card3];
    this.orderPhase = 'offer';
    this._mobileOfferIdx = 0;
    this._mobileOfferDismissed = false;
    this.sound.playOrderDing();
    this._syncPhoneUI();
  }

  _acceptPoolOrder(idx = 0) {
    const picked = this.offerPool[idx] || this.offerPool[0];
    if (!picked) return;
    if (this._mobilePhoneOpen) this._setMobilePhoneOpen(false);
    this.activeOrder = picked;
    this.offerPool = [];
    this.comfort = 100;
    this.smoothDriveTimer = 0;
    this.smoothPraiseDone = false;

    if (picked.isCarpool && Array.isArray(picked.carpoolLegs)) {
      this.orderPhase = 'to_carpool';
      this._selectBestNextCarpoolTarget();
      this._applyCarpoolBeacon();
      this._showToast(
        `已接 ${picked.carpoolLegs.length} 人长途拼车！可在手机列表自由点选先接/先送顺序`
      );
      this._syncPhoneUI();
      this._saveState();
      return;
    }

    this.orderPhase = 'to_pickup';
    this.world.setBeacon(true, this.activeOrder.pickup.x, this.activeOrder.pickup.z, false);
    this._syncPhoneUI();
    this._saveState();
  }

  _getCarpoolStops() {
    if (!this.activeOrder || !Array.isArray(this.activeOrder.carpoolLegs)) return [];
    const stops = [];
    this.activeOrder.carpoolLegs.forEach((leg) => {
      if (leg.status === 'waiting') {
        stops.push({
          legId: leg.id,
          label: leg.label,
          role: leg.role,
          action: 'pickup',
          landmark: leg.pickup,
          variantSeed: leg.variantSeed,
        });
      } else if (leg.status === 'onboard') {
        stops.push({
          legId: leg.id,
          label: leg.label,
          role: leg.role,
          action: 'dropoff',
          landmark: leg.dropoff,
          variantSeed: leg.variantSeed,
        });
      }
    });
    return stops;
  }

  _selectBestNextCarpoolTarget() {
    const stops = this._getCarpoolStops();
    if (stops.length === 0) {
      if (this.activeOrder) this.activeOrder.activeTarget = null;
      return null;
    }
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    let best = stops[0];
    let bestD = Infinity;
    stops.forEach((s) => {
      const d = Math.hypot(s.landmark.x - px, s.landmark.z - pz);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    });
    this.activeOrder.activeTarget = best;
    return best;
  }

  _setCarpoolTarget(legId, action) {
    if (this.orderPhase !== 'to_carpool' || !this.activeOrder) return;
    const stops = this._getCarpoolStops();
    const chosen = stops.find((s) => s.legId === legId && s.action === action);
    if (!chosen) return;
    this.activeOrder.activeTarget = chosen;
    this._applyCarpoolBeacon();
    this._syncPhoneUI();
    this._saveState();
    const verb = action === 'pickup' ? '先接' : '先送';
    this._showToast(`已切换导航：${verb}乘客 ${chosen.label}（${chosen.landmark.name}）`);
  }

  _applyCarpoolBeacon() {
    const t = this.activeOrder?.activeTarget;
    if (!t || !t.landmark) {
      this.world.setBeacon(false);
      return;
    }
    this.world.setBeacon(
      true,
      t.landmark.x,
      t.landmark.z,
      t.action === 'dropoff',
      t.variantSeed || 1
    );
  }

  _onArriveCarpoolStop() {
    const o = this.activeOrder;
    const t = o?.activeTarget;
    if (!o || !t || !Array.isArray(o.carpoolLegs)) return;
    const leg = o.carpoolLegs.find((l) => l.id === t.legId);
    if (!leg) return;

    if (t.action === 'pickup' && leg.status === 'waiting') {
      leg.status = 'onboard';
      this.sound.playPickup();
      this.ordersSinceDrama += 1;
      this._showBubble(
        `拼友 ${leg.label} · ${leg.role}`,
        `上车啦！麻烦送我去「${leg.dropoff.name}」，接送顺序师傅您按路况安排就行。`,
        4600
      );
    } else if (t.action === 'dropoff' && leg.status === 'onboard') {
      leg.status = 'done';
      const allDone = o.carpoolLegs.every((l) => l.status === 'done');
      if (allDone) {
        o.dropoff = leg.dropoff;
        o.passenger = {
          role: `${o.carpoolLegs.length}位长途拼友`,
          bye: `${o.carpoolLegs.length}位拼车乘客全部安全送达！路线安排得真顺畅，五星好评！`,
        };
        this._onArriveDropoff();
        return;
      }
      this.world.triggerAlightPassenger(leg.dropoff.x, leg.dropoff.z);
      this.sound.playDoorClose();
      this.sound.playCash();
      this._showBubble(
        `拼友 ${leg.label} · ${leg.role}`,
        `「${leg.dropoff.name}」到站啦，谢谢师傅稳当送达！`,
        4200
      );
    }

    this._selectBestNextCarpoolTarget();
    this._applyCarpoolBeacon();
    this._syncPhoneUI();
    this._saveState();
  }

  _onArrivePickup() {
    this.sound.playPickup();
    const p = this.activeOrder.passenger;
    const car = this._getCurrentCar();

    if (this.activeOrder.isCarpool && this.activeOrder.waypoint) {
      this.orderPhase = 'to_waypoint';
      this.world.setBeacon(true, this.activeOrder.waypoint.x, this.activeOrder.waypoint.z, false, 0xf97316);
      this._showBubble(p.role, '师傅您好！咱这单顺路还要捎一位拼车乘客，按导航过去就行。', 4800);
      this.ordersSinceDrama += 1;
      this._syncPhoneUI();
      return;
    }

    this._enterDropoffLeg(true);
  }

  _onArriveWaypoint() {
    this.sound.playPickup();
    this._showBubble('拼友乘客', '久等啦师傅！顺风拼车真划算，麻烦送我们去终点吧！', 4600);
    this._enterDropoffLeg(false);
  }

  _enterDropoffLeg(showFirstGreet = true) {
    this.orderPhase = 'to_dropoff';
    this.world.setBeacon(true, this.activeOrder.dropoff.x, this.activeOrder.dropoff.z, true);

    if (showFirstGreet && !this.activeOrder.dilemma && !this.activeOrder.cabinPref) {
      this.activeOrder.cabinPref = this._rollCabinPref();
      if (this.activeOrder.cabinPref && this._isCabinPrefMet(this.activeOrder.cabinPref)) {
        this.activeOrder.cabinPref.satisfied = true;
      }
    }

    if (showFirstGreet) {
      const p = this.activeOrder.passenger;
      const car = this._getCurrentCar();
      let greetLine = p.greet;
      if (this.activeOrder.cabinPref) {
        greetLine = this.activeOrder.cabinPref.greet;
      } else if (!this.activeOrder.dilemma && car.aweLines && Math.random() < 0.72) {
        greetLine = car.aweLines[Math.floor(Math.random() * car.aweLines.length)];
      }
      this._showBubble(p.role, greetLine, 5200);
    }
    this._syncPhoneUI();

    if (this.activeOrder.dilemma) {
      this.ordersSinceDrama = 0;
      if (this.activeOrder.orderType === 'arc') {
        this.arcPlayedToday = true;
      }
      clearTimeout(this.pendingDilemmaTimer);
      const tryOpenDilemma = () => {
        if (this.orderPhase !== 'to_dropoff' || !this.activeOrder || !this.activeOrder.dilemma) return;
        if (this.onTitleScreen || this.isInJail || this.isInHome || this.isWalking || this._isModalOpen()) {
          this.pendingDilemmaTimer = setTimeout(tryOpenDilemma, 1200);
          return;
        }
        this._openDilemmaModal(this.activeOrder.dilemma);
      };
      this.pendingDilemmaTimer = setTimeout(tryOpenDilemma, 1100);
    } else if (showFirstGreet) {
      this.ordersSinceDrama += 1;
    }
  }

  _openDilemmaModal(dilemma) {
    this.activeDilemma = dilemma;
    this.keys = {};
    this.speed = 0;
    this._hideBubble();

    const imgEl = document.getElementById('dilemma-avatar');
    imgEl.src = dilemma.portrait;
    document.getElementById('dilemma-role').textContent = dilemma.role;
    document.getElementById('dilemma-prompt').textContent = dilemma.prompt;

    const box = document.getElementById('dilemma-choices');
    box.innerHTML = '';
    dilemma.choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = 'vn-choice-btn';
      btn.innerHTML = `<span>${ch.label}</span><span class="vn-choice-chev">»</span>`;
      btn.addEventListener('click', () => this._resolveDilemmaChoice(idx));
      box.appendChild(btn);
    });

    this.sound.playOrderDing();
    document.getElementById('dilemma-modal').classList.remove('hidden');
  }

  _resolveDilemmaChoice(choiceIdx) {
    if (!this.activeDilemma || !this.activeOrder) return;
    const ch = this.activeDilemma.choices[choiceIdx];
    if (!ch) return;

    this.activeOrder.dramaBonus += ch.moneyDelta;
    this.comfort = THREE.MathUtils.clamp(this.comfort + (ch.comfortDelta || 0), 35, 100);

    if (ch.timeLimit) {
      this.activeOrder.sprintTimer = ch.timeLimit.seconds;
      this.activeOrder.sprintBonus = ch.timeLimit.bonus;
      this._showToast(`限时送达开启：${ch.timeLimit.seconds}秒内到站额外奖 +◈${ch.timeLimit.bonus}`);
    } else if (ch.moneyDelta > 0) {
      this.sound.playCash();
      this._showToast(`乘客追加感谢红包 +◈${ch.moneyDelta}`);
    }

    const p = this.activeOrder.passenger;
    this._showBubble(p.role, ch.reply, 5200);

    this.activeDilemma = null;
    document.getElementById('dilemma-modal').classList.add('hidden');
    this._refreshHUD();
  }

  _onArriveDropoff() {
    clearTimeout(this.pendingDilemmaTimer);
    const order = this.activeOrder;
    const car = this._getCurrentCar();
    const house = this._getCurrentHouse();
    const origin = this._getCurrentOrigin();
    const ev = this._getCurrentEvent();
    const comfortRatio = this.comfort / 100;

    const safeBonus = ev.safeDriveBonus > 0 && !order.ranRedLight ? ev.safeDriveBonus : 0;
    const skillBonus = Math.round(order.perfectStopBonus || 0);
    const prefBonus = order.cabinPref?.satisfied ? order.cabinPref.bonus : 0;
    const scenicTip = order.isScenicTour && comfortRatio > 0.75 ? 14 : 0;
    const ratingBonus = (this.state.rating ?? 4.95) >= 4.85 ? 6 : 0;
    const cabinTotalBonus = prefBonus + scenicTip + ratingBonus;
    const weatherBonus = Math.round(order.weatherBonus || 0);
    const tip = Math.round(
      (comfortRatio > 0.8 ? 6 : 2) +
        house.tipBonus +
        car.prestigeTip +
        origin.tipFlatBonus +
        ev.tipBonus +
        safeBonus
    );

    let sprintEarned = 0;
    if (order.sprintBonus > 0 && order.sprintTimer !== null && order.sprintTimer > 0) {
      sprintEarned = order.sprintBonus;
    }
    const totalDramaBonus = order.dramaBonus + sprintEarned;
    const streakBonus = (this.dayOrders + 1) % 3 === 0 ? Math.round(35 * car.fareBonus) : 0;

    const energyCost = ev.freeCharge
      ? 0
      : Math.max(4, Math.round(order.dist * 0.016 * this._getCarTierCostMult(car) * origin.energySaveMult));
    const net = order.baseFare + tip + skillBonus + weatherBonus + cabinTotalBonus + streakBonus + totalDramaBonus - energyCost;

    this.state.money += net;
    this.state.totalOrders += 1;
    this.dayOrders += 1;
    this.dayEarned += net;
    const tripScore = order.cabinPref?.satisfied ? 5.0 : comfortRatio > 0.75 ? 4.95 : 4.6;
    this.state.rating = Math.min(
      5.0,
      +(this.state.rating * 0.9 + tripScore * 0.1).toFixed(2)
    );
    this.energy = Math.max(5, this.energy - (order.isCarpool ? 14 : 9));
    if (this.energy <= 20) {
      this.health = Math.max(10, this.health - 6);
      this._showToast('疲劳驾驶伤身！健康值下降，快靠边喝杯咖啡或点份热外卖吧');
    } else {
      this.health = Math.max(10, this.health - (order.isCarpool ? 4 : 2));
    }
    if (!order.ranRedLight && !this.isFreeRoam) {
      this.state.cleanOrderStreak = (this.state.cleanOrderStreak || 0) + 1;
      if (this.state.cleanOrderStreak >= 3 && (this.state.licensePoints ?? 12) < 12) {
        this.state.licensePoints = Math.min(12, (this.state.licensePoints ?? 12) + 2);
        this.state.cleanOrderStreak = 0;
        this._showToast(`连续 3 单零违章！文明驾驶奖励驾照 +2 分（当前 ${this.state.licensePoints}/12）`);
      }
    }
    const driveAdd = order.isCarpool ? 65 : 50;
    this.dayMinutes = Math.min(20 * 60, this.dayMinutes + driveAdd);
    this.continuousDriveMins = (this.continuousDriveMins || 0) + driveAdd;
    if (this.timeMode === 'auto') {
      this.world.setDayProgress((this.dayMinutes - 480) / 720);
    }

    let unlockedText = '';
    if (order.orderType === 'arc') {
      this.lastArcId = order.arcId;
      const prevEp = this.state.arcProgress[order.arcId] || 0;
      if (order.epNumber > prevEp) {
        this.state.arcProgress[order.arcId] = order.epNumber;
        unlockedText = `（手记已收录：${order.arcTitle} 第${order.epNumber}回）`;
      }
    } else if (order.orderType === 'dilemma') {
      this.lastDilemmaId = order.dilemmaId;
      if (order.dilemmaId) {
        this.recentDilemmaIds = (this.recentDilemmaIds || []).filter((id) => id !== order.dilemmaId);
        this.recentDilemmaIds.push(order.dilemmaId);
        const cap = Math.min(6, Math.max(1, RANDOM_DILEMMAS.length - 2));
        while (this.recentDilemmaIds.length > cap) this.recentDilemmaIds.shift();
      }
    }

    if (ev.orderGoal && !this.dayGoalClaimed && this.dayOrders >= ev.orderGoal.target) {
      this.dayGoalClaimed = true;
      this.state.money += ev.orderGoal.reward;
      this.dayEarned += ev.orderGoal.reward;
      this._showToast(`达成今日 ${ev.orderGoal.target} 单冲单目标，奖励 +◈${ev.orderGoal.reward} 已入账！`);
    }

    // 乘客下车站在人行道挥手道别
    this.world.setBeacon(false);
    this.world.triggerAlightPassenger(order.dropoff.x, order.dropoff.z);
    this._hideBubble();

    this.activeOrder = null;
    this.orderPhase = 'idle';
    this._saveState();
    this.sound.playDoorClose();
    this.sound.playCash();

    document.getElementById('settle-comment').textContent = `“${order.passenger.bye}” ${unlockedText}`;
    document.getElementById('settle-base').textContent = `+◈${order.baseFare}`;
    document.getElementById('settle-tip').textContent = `+◈${tip}`;

    const skillRow = document.getElementById('settle-skill-row');
    if (skillRow) {
      if (skillBonus > 0) {
        skillRow.classList.remove('hidden');
        document.getElementById('settle-skill').textContent = `+◈${skillBonus}`;
      } else {
        skillRow.classList.add('hidden');
      }
    }

    const streakRow = document.getElementById('settle-streak-row');
    if (streakRow) {
      if (streakBonus > 0) {
        streakRow.classList.remove('hidden');
        document.getElementById('settle-streak').textContent = `+◈${streakBonus}`;
      } else {
        streakRow.classList.add('hidden');
      }
    }

    const weatherRow = document.getElementById('settle-weather-row');
    if (weatherRow) {
      if (weatherBonus > 0) {
        weatherRow.classList.remove('hidden');
        document.getElementById('settle-weather-label').textContent = order.weatherLabel
          ? `特殊天气补贴 (${order.weatherLabel})`
          : '特殊天气 / 深夜补贴';
        document.getElementById('settle-weather').textContent = `+◈${weatherBonus}`;
      } else {
        weatherRow.classList.add('hidden');
      }
    }

    const prefRow = document.getElementById('settle-pref-row');
    if (prefRow) {
      if (cabinTotalBonus > 0) {
        prefRow.classList.remove('hidden');
        document.getElementById('settle-pref').textContent = `+◈${cabinTotalBonus}`;
      } else {
        prefRow.classList.add('hidden');
      }
    }

    const dramaRow = document.getElementById('settle-drama-row');
    if (totalDramaBonus > 0) {
      dramaRow.classList.remove('hidden');
      document.getElementById('settle-drama-label').textContent =
        sprintEarned > 0 ? '乘客红包与准点奖' : '乘客额外红包';
      document.getElementById('settle-drama').textContent = `+◈${totalDramaBonus}`;
    } else {
      dramaRow.classList.add('hidden');
    }

    document.getElementById('settle-cost').textContent =
      energyCost === 0 ? '◈0 (绿电免单)' : `-◈${energyCost}`;
    document.getElementById('settle-net').textContent = `+◈${net}`;
    document.getElementById('settle-modal').classList.remove('hidden');
    this._syncPhoneUI();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._renderPhoneNotes();
  }

  _getUnlockedEpisodeCount() {
    let unlocked = 0;
    let total = 0;
    STORY_ARCS.forEach((arc) => {
      total += arc.episodes.length;
      unlocked += Math.min(arc.episodes.length, this.state.arcProgress[arc.arcId] || 0);
    });
    return { unlocked, total };
  }

  _renderPhoneAssets() {
    const dreamPrice = this._getDiscountedPrice(DREAM_HOUSE_PRICE);
    const hasDream =
      this.state.ownedHouses.includes('river_penthouse') ||
      this.state.ownedHouses.includes('cliff_mansion');
    const pct = hasDream ? 100 : Math.min(100, Math.round((this.state.money / dreamPrice) * 100));
    document.getElementById('dream-progress-pct').textContent = hasDream ? '已圆梦' : `${pct}%`;
    document.getElementById('dream-bar-fill').style.width = `${pct}%`;

    const fleetBanner = document.getElementById('assets-fleet-banner');
    if (fleetBanner) {
      const fleetGain = this._getFleetDailyIncome();
      const debt = this._getTotalLoanDebt();
      fleetBanner.textContent = `AI 车队日分红 +◈${fleetGain}/天 · 待还车贷 ◈${debt.toLocaleString()}`;
    }

    const carsList = document.getElementById('cars-list');
    carsList.innerHTML = '';
    CARS.forEach((car) => {
      const finalPrice = this._getDiscountedPrice(car.price);
      const owned = this.state.ownedCars.includes(car.id);
      const equipped = this._getActiveCarId() === car.id;
      const isTrial = this.state.trialCarId === car.id;
      const isFleet = Array.isArray(this.state.fleetDrivers) && this.state.fleetDrivers.includes(car.id);
      const dailyGain = this._getCarDailyFleetIncome(car);
      const card = document.createElement('div');
      card.className = `p-item-card ${owned || isTrial ? 'owned' : ''}`;
      card.innerHTML = `
        <div class="p-item-top">
          <span class="p-item-title">${car.name}</span>
        </div>
        <div class="p-item-meta">${car.perkText}</div>
      `;
      if (owned && !equipped && !isTrial) {
        const row = document.createElement('div');
        row.className = 'p-item-actions';
        const btn = document.createElement('button');
        btn.className = 'p-item-btn';
        btn.textContent = '换开此车';
        btn.onclick = () => {
          this.state.trialCarId = null;
          this.state.equippedCar = car.id;
          this.state.fleetDrivers = (this.state.fleetDrivers || []).filter((id) => id !== car.id);
          this._saveState();
          this._applyCarStyle();
          this._renderPhoneAssets();
          this._showToast(`已切换座驾：${car.name}`);
        };
        const fleetBtn = document.createElement('button');
        fleetBtn.className = `p-fleet-btn ${isFleet ? 'active' : ''}`;
        fleetBtn.textContent = isFleet ? `代跑中 +◈${dailyGain}` : `派司机 +◈${dailyGain}/天`;
        fleetBtn.onclick = () => this._toggleFleetDriver(car.id);
        row.appendChild(btn);
        row.appendChild(fleetBtn);
        card.appendChild(row);
      } else {
        const btn = document.createElement('button');
        btn.className = `p-item-btn ${equipped ? 'equipped' : ''}`;
        if (isTrial) {
          btn.textContent = '今日试驾中';
          btn.disabled = true;
        } else if (equipped) {
          btn.textContent = '当前驾驶';
          btn.disabled = true;
        } else {
          btn.textContent = `◈${finalPrice.toLocaleString()} · 展厅鉴赏/车贷`;
          btn.onclick = () => this._openShowroom('car', car.id);
        }
        card.appendChild(btn);
      }
      carsList.appendChild(card);
    });

    const housesList = document.getElementById('houses-list');
    housesList.innerHTML = '';
    HOUSES.forEach((h) => {
      const finalPrice = this._getDiscountedPrice(h.price);
      const owned = this.state.ownedHouses.includes(h.id);
      const equipped = this.state.equippedHouse === h.id;
      const card = document.createElement('div');
      card.className = `p-item-card ${owned ? 'owned' : ''}`;
      card.innerHTML = `
        <div class="p-item-top">
          <span class="p-item-title">${h.name}</span>
        </div>
        <div class="p-item-meta">养护 ◈${h.dailyRent}/天 · 小费 +◈${h.tipBonus}/单</div>
      `;
      const btn = document.createElement('button');
      btn.className = `p-item-btn ${equipped ? 'equipped' : ''}`;
      if (equipped) {
        btn.textContent = '当前居住';
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = '搬入居住';
        btn.onclick = () => {
          this.state.equippedHouse = h.id;
          this.world.setActiveHome?.(h.id);
          this._saveState();
          this._renderPhoneAssets();
        };
      } else {
        btn.textContent = `◈${finalPrice.toLocaleString()} · 沙盘看房`;
        btn.onclick = () => this._openShowroom('house', h.id);
      }
      card.appendChild(btn);
      housesList.appendChild(card);
    });
  }

  _renderPhoneNotes() {
    const { unlocked, total } = this._getUnlockedEpisodeCount();
    document.getElementById('hud-story-count').textContent = `${unlocked}/${total} 回`;

    const grid = document.getElementById('story-grid');
    grid.innerHTML = '';
    STORY_ARCS.forEach((arc) => {
      const doneEp = this.state.arcProgress[arc.arcId] || 0;
      const isComplete = doneEp >= arc.episodes.length;
      const card = document.createElement('div');
      card.className = `p-item-card ${isComplete ? 'owned' : ''}`;
      card.innerHTML = `
        <div class="story-mini-row">
          <img class="story-thumb" src="${arc.portrait}" alt="${arc.title}" />
          <div>
            <div class="p-item-title">${arc.title}</div>
            <div class="story-ep-tag ${isComplete ? 'done' : ''}">${
        isComplete ? '全篇已完结' : `进度 ${doneEp}/${arc.episodes.length} 回`
      }</div>
          </div>
        </div>
        <div class="p-item-meta">${doneEp > 0 ? arc.summary : '日常出车接单时有机会在城市偶遇这位乘客。'}</div>
      `;
      grid.appendChild(card);
    });
  }

  _openDaySummary() {
    const house = this._getCurrentHouse();
    const origin = this._getCurrentOrigin();
    const dayStr = String(this.state.day).padStart(2, '0');
    document.getElementById('day-modal-title').textContent = `Day ${dayStr} · 收车记账`;
    document.getElementById('day-modal-sub').textContent = house.nightNote;
    document.getElementById('day-orders').textContent = `${this.dayOrders} 单`;
    document.getElementById('day-earned').textContent = `+◈${this.dayEarned}`;
    document.getElementById('day-rent').textContent = `-◈${house.dailyRent}`;

    const fleetGain = this._getFleetDailyIncome();
    const fleetRow = document.getElementById('day-fleet-row');
    if (fleetRow) {
      if (fleetGain > 0) {
        fleetRow.classList.remove('hidden');
        document.getElementById('day-fleet-gain').textContent = `+◈${fleetGain}`;
      } else {
        fleetRow.classList.add('hidden');
      }
    }

    const loanCost = this._getDailyLoanPayment();
    const loanRow = document.getElementById('day-loan-row');
    if (loanRow) {
      if (loanCost > 0) {
        loanRow.classList.remove('hidden');
        document.getElementById('day-loan-cost').textContent = `-◈${loanCost}`;
      } else {
        loanRow.classList.add('hidden');
      }
    }

    const originRow = document.getElementById('day-origin-row');
    if (origin.dailyExtraCost > 0) {
      originRow.classList.remove('hidden');
      document.getElementById('day-origin-label').textContent = origin.extraLabel;
      document.getElementById('day-origin-cost').textContent = `-◈${origin.dailyExtraCost}`;
    } else {
      originRow.classList.add('hidden');
    }

    document.getElementById('btn-next-day').textContent =
      this.state.day >= MAX_DAYS && !this.state.day30Shown ? '查看三十日安家结局' : '迎接新的一天';
    document.getElementById('day-modal').classList.remove('hidden');
  }

  _startNextDay() {
    if (this.isWalking) this._exitWalkingMode(true);
    if (this.isInHome) this._exitHomeInterior(true);
    clearTimeout(this.pendingDilemmaTimer);
    this.activeDilemma = null;
    this.activeOrder = null;
    this.orderPhase = 'idle';
    this.world.setBeacon(false);
    const house = this._getCurrentHouse();
    const origin = this._getCurrentOrigin();
    const fleetGain = this._getFleetDailyIncome();
    const loanCost = this._getDailyLoanPayment();
    if (Array.isArray(this.state.carLoans) && this.state.carLoans.length > 0) {
      this.state.carLoans = this.state.carLoans
        .map((l) => {
          const pay = Math.min(l.remainingDebt, l.dailyPayment);
          return { ...l, remainingDebt: l.remainingDebt - pay, daysLeft: Math.max(0, (l.daysLeft || 1) - 1) };
        })
        .filter((l) => l.remainingDebt > 0 && l.daysLeft > 0);
    }
    const totalDailyBill = house.dailyRent + origin.dailyExtraCost + loanCost;
    this.state.money = Math.max(0, this.state.money + fleetGain - totalDailyBill);
    document.getElementById('day-modal').classList.add('hidden');

    if (this.state.trialCarId) {
      this.state.trialCarId = null;
      this._applyCarStyle();
    }

    if (this.state.day >= MAX_DAYS && !this.state.day30Shown) {
      this.state.day30Shown = true;
      this.state.day += 1;
      this._resetDailyRuntime();
      this._rollNewDailyEvent();
      this._saveState();
      this._syncPhoneUI();
      this._refreshHUD();
      this._openEndingModal(false);
      return;
    }

    this.state.day += 1;
    this._resetDailyRuntime();
    this._rollNewDailyEvent();
    this._saveState();
    this._syncPhoneUI();
    this._refreshHUD();
    this._renderPhoneAssets();
    this._openMorningModal();
  }

  _resetDailyRuntime() {
    this.dayOrders = 0;
    this.dayEarned = 0;
    this.dayGoalClaimed = false;
    this.arcPlayedToday = false;
    this.dayMinutes = 8 * 60 + 30;
    this.fuel = 100;
    this.energy = 100;
    this.health = 100;
    this.continuousDriveMins = 0;
    this.fatigueLocked = false;
    this._homeRelaxedToday = false;
    this._shopRestedToday = false;
    this._homeUsedToday = new Set();
    this.lowFuelWarned = false;
    this._applyTimeMode(true);
  }

  _openEndingModal(isEarlyDream) {
    const { unlocked, total } = this._getUnlockedEpisodeCount();
    const origin = this._getCurrentOrigin();
    const hasMansion = this.state.ownedHouses.includes('cliff_mansion');
    const hasPenthouse = this.state.ownedHouses.includes('river_penthouse');
    const hasVilla = this.state.ownedHouses.includes('garden_villa');
    const hasTwoBed = this.state.ownedHouses.includes('metro_apt');
    const hasStudio = this.state.ownedHouses.includes('cozy_studio');

    let rankTitle = '稳握方向盘的晴空奋斗者';
    let desc =
      '三十天的城市穿梭，虽然还在为大房子继续攒钱，但座驾与手头存款都已今非昔比，自由模式里豪宅超跑仍在向你招手！';

    if (hasMansion) {
      rankTitle = '神话结局 · 半山海景隐形神豪';
      desc =
        '从握手楼一路打拼到悬崖无边泳池庄园，名下豪车云集，如今出门接单纯属享受晴空市的人间烟火！';
    } else if (hasPenthouse) {
      rankTitle = isEarlyDream
        ? `圆梦时刻！第 ${this.state.day} 天全款拿下云端江景大平层`
        : '传奇结局 · 万家灯火有一盏归你';
      desc =
        '靠着升级座驾与风雨无阻的奔忙，你终于把钥匙插进了 270° 云端江景大平层的门锁！';
    } else if (hasVilla || hasTwoBed || hasStudio) {
      rankTitle = '安居结局 · 在这座城市稳稳扎根';
      desc =
        '三十天的努力没有白费，你搬出了拥挤的城中村，换上了敞亮安稳的住所。继续自由跑单，向江景大平层与剪刀门超跑进发吧！';
    }

    document.getElementById('ending-badge').textContent = isEarlyDream ? '安家圆梦纪念' : '三十日安家总结';
    document.getElementById('ending-title').textContent = rankTitle;
    document.getElementById('ending-desc').textContent = desc;

    document.getElementById('ending-stats').innerHTML = `
      <div class="indie-row"><span>开局人生剧本</span><strong>${origin.name}</strong></div>
      <div class="indie-row"><span>当前居住房产</span><strong>${this._getCurrentHouse().name}</strong></div>
      <div class="indie-row"><span>当前主力座驾</span><strong>${this._getCurrentCar().name}</strong></div>
      <div class="indie-row"><span>累计送达订单</span><strong>${this.state.totalOrders} 单</strong></div>
      <div class="indie-row"><span>熟客手记收录</span><strong>${unlocked} / ${total} 回</strong></div>
      <div class="indie-total-row"><span>当前账面存款</span><strong>◈${this.state.money.toLocaleString()}</strong></div>
    `;

    this.sound.playCash();
    document.getElementById('ending-modal').classList.remove('hidden');
  }

  _syncPhoneUI() {
    document.getElementById('phone-idle').classList.toggle('hidden', this.orderPhase !== 'idle');
    document.getElementById('phone-offer').classList.toggle('hidden', this.orderPhase !== 'offer');
    const isActiveRide =
      this.orderPhase === 'to_pickup' ||
      this.orderPhase === 'to_waypoint' ||
      this.orderPhase === 'to_dropoff' ||
      this.orderPhase === 'to_carpool';
    document.getElementById('phone-active').classList.toggle('hidden', !isActiveRide);

    if (this.orderPhase === 'offer') {
      const poolBox = document.getElementById('offer-pool-list');
      poolBox.innerHTML = '';
      const px = this.playerRig.position.x;
      const pz = this.playerRig.position.z;

      this.offerPool.forEach((o, idx) => {
        if (this.orderFilter !== 'all' && o.orderKind !== this.orderFilter) return;
        const pickupDist = Math.round(Math.hypot(o.pickup.x - px, o.pickup.z - pz));
        const card = document.createElement('div');
        card.className = `pool-order-card ${o.isSurge ? 'surge-card' : ''}`;
        let routeStr = `${o.pickup.name} → ${o.dropoff.name}`;
        if (o.isCarpool && Array.isArray(o.carpoolLegs)) {
          routeStr = `${o.carpoolLegs.map((l) => `${l.label}:${l.pickup.name}`).join(' · ')} → 多点长途`;
        } else if (o.isCarpool && o.waypoint) {
          routeStr = `${o.pickup.name} → ${o.waypoint.name} → ${o.dropoff.name}`;
        }
        card.innerHTML = `
          <div class="pool-order-top">
            <span class="pool-tag ${o.tagStyle || ''}">${o.offerTag}</span>
            <span class="pool-price">◈${o.baseFare + (o.weatherBonus || 0)}</span>
          </div>
          <div class="pool-route-line">${routeStr}</div>
          ${o.weatherLabel ? `<span class="pool-weather-pill">${o.weatherLabel} (+◈${o.weatherBonus || 0})</span>` : ''}
          <div class="pool-sub-row">
            <span>距你 ${pickupDist}m · 全程 ${o.dist}m</span>
            <span class="pool-go-pill">接单 [${idx + 1}]</span>
          </div>
        `;
        card.addEventListener('click', () => this._acceptPoolOrder(idx));
        poolBox.appendChild(card);
      });
    }

    if (isActiveRide && this.activeOrder) {
      const o = this.activeOrder;
      const singleRouteEl = document.getElementById('active-single-route');
      const carpoolListEl = document.getElementById('active-carpool-list');

      if (this.orderPhase === 'to_carpool' && Array.isArray(o.carpoolLegs)) {
        if (singleRouteEl) singleRouteEl.classList.add('hidden');
        if (carpoolListEl) {
          carpoolListEl.classList.remove('hidden');
          carpoolListEl.innerHTML = '';
          const px = this.playerRig.position.x;
          const pz = this.playerRig.position.z;
          const stops = this._getCarpoolStops();
          const activeT = o.activeTarget;
          const doneCount = o.carpoolLegs.filter((l) => l.status === 'done').length;
          const totalCount = o.carpoolLegs.length;

          document.getElementById('active-step-label').textContent = activeT
            ? `拼车(${doneCount}/${totalCount}) · ${activeT.action === 'pickup' ? '接' : '送'}${activeT.label}`
            : `拼车(${doneCount}/${totalCount})`;

          stops.forEach((s) => {
            const isActive =
              Boolean(activeT) && activeT.legId === s.legId && activeT.action === s.action;
            const d = Math.round(Math.hypot(s.landmark.x - px, s.landmark.z - pz));
            const row = document.createElement('div');
            row.className = `cp-stop-row ${isActive ? 'is-active' : ''}`;
            row.innerHTML = `
              <div class="cp-stop-left">
                <span class="cp-action-tag ${s.action}">${s.action === 'pickup' ? '接' : '送'} ${s.label}</span>
                <div class="cp-stop-info">
                  <div class="cp-stop-name">${s.landmark.name}</div>
                  <div class="cp-stop-sub">${s.role} · <span data-cp-dist="${s.legId}_${s.action}">距 ${d}m</span></div>
                </div>
              </div>
              <span class="cp-switch-pill">${isActive ? '当前导航' : s.action === 'pickup' ? '先接TA' : '先送TA'}</span>
            `;
            row.addEventListener('click', () => {
              if (!isActive) this._setCarpoolTarget(s.legId, s.action);
            });
            carpoolListEl.appendChild(row);
          });
        }
        this._syncMobileHud();
        return;
      }

      if (singleRouteEl) singleRouteEl.classList.remove('hidden');
      if (carpoolListEl) carpoolListEl.classList.add('hidden');

      document.getElementById('active-start').textContent = o.pickup.name;
      document.getElementById('active-end').textContent = o.dropoff.name;

      const wpRow = document.getElementById('active-waypoint-row');
      const wpConn = document.getElementById('active-waypoint-conn');
      if (o.isCarpool && o.waypoint) {
        wpRow.classList.remove('hidden');
        wpConn.classList.remove('hidden');
        document.getElementById('active-waypoint').textContent = `拼客：${o.waypoint.name}`;
      } else {
        wpRow.classList.add('hidden');
        wpConn.classList.add('hidden');
      }

      if (this.orderPhase === 'to_pickup') {
        document.getElementById('active-step-label').textContent = '前往上车点';
      } else if (this.orderPhase === 'to_waypoint') {
        document.getElementById('active-step-label').textContent = '顺路接第2位拼友';
      } else {
        document.getElementById('active-step-label').textContent = '送往目的地';
      }

      const prefEl = document.getElementById('active-cabin-pref');
      if (prefEl) {
        if (this.orderPhase === 'to_dropoff' && o.cabinPref) {
          prefEl.classList.remove('hidden');
          prefEl.classList.toggle('done', Boolean(o.cabinPref.satisfied));
          prefEl.textContent = o.cabinPref.satisfied
            ? `✓ 已满足乘客偏好 (+◈${o.cabinPref.bonus})`
            : `${o.cabinPref.label} (+◈${o.cabinPref.bonus})`;
        } else {
          prefEl.classList.add('hidden');
        }
      }
    }
    this._syncMobileHud();
  }

  _syncMobileHud() {
    const dom = this._hotDom;
    if (!dom) return;
    const isMob = this._isMobileHud();
    const isActiveRide =
      this.orderPhase === 'to_pickup' ||
      this.orderPhase === 'to_waypoint' ||
      this.orderPhase === 'to_dropoff' ||
      this.orderPhase === 'to_carpool';

    const badge = dom.mphoneBadge;
    if (badge) {
      badge.classList.remove('is-offer', 'is-active');
      if (this.orderPhase === 'offer' && this.offerPool.length > 0) {
        badge.textContent = String(this.offerPool.length);
        badge.classList.add('is-offer');
        badge.classList.remove('hidden');
      } else if (isActiveRide) {
        badge.textContent = '行';
        badge.classList.add('is-active');
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }

    const offerEl = dom.mobileOfferToast;
    if (offerEl) {
      const showOffer =
        isMob &&
        this.orderPhase === 'offer' &&
        this.offerPool.length > 0 &&
        !this._mobileOfferDismissed &&
        !this._mobilePhoneOpen &&
        !this.isWalking &&
        !this.isInHome &&
        !this.isInJail &&
        !this.onTitleScreen;
      offerEl.classList.toggle('hidden', !showOffer);
      if (showOffer) {
        const idx = Math.min(Math.max(0, this._mobileOfferIdx || 0), this.offerPool.length - 1);
        this._mobileOfferIdx = idx;
        const o = this.offerPool[idx];
        const px = this.playerRig?.position?.x || 0;
        const pz = this.playerRig?.position?.z || 0;
        const pickupDist = Math.round(Math.hypot(o.pickup.x - px, o.pickup.z - pz));
        let routeStr = `${o.pickup.name} → ${o.dropoff.name}`;
        if (o.isCarpool && Array.isArray(o.carpoolLegs)) {
          routeStr = `${o.carpoolLegs.map((l) => l.pickup.name).join(' · ')} → 拼车长途`;
        } else if (o.isCarpool && o.waypoint) {
          routeStr = `${o.pickup.name} → ${o.waypoint.name} → ${o.dropoff.name}`;
        }
        const tagEl = document.getElementById('moffer-tag');
        if (tagEl) {
          tagEl.textContent = o.offerTag || '顺路快车';
          tagEl.className = `moffer-tag ${o.tagStyle || ''}`;
        }
        const fareEl = document.getElementById('moffer-fare');
        if (fareEl) fareEl.textContent = `◈${o.baseFare + (o.weatherBonus || 0)}`;
        const idxEl = document.getElementById('moffer-idx');
        if (idxEl) idxEl.textContent = `${idx + 1}/${this.offerPool.length}`;
        const routeEl = document.getElementById('moffer-route');
        if (routeEl) routeEl.textContent = routeStr;
        const metaEl = document.getElementById('moffer-meta');
        if (metaEl) {
          const wText = o.weatherLabel ? ` · ${o.weatherLabel}+◈${o.weatherBonus || 0}` : '';
          metaEl.textContent = `距你 ${pickupDist}m · 全程 ${o.dist}m${wText}`;
        }
      }
    }

    const tripEl = dom.mobileTripStrip;
    if (tripEl) {
      if (isActiveRide && this.activeOrder) {
        const o = this.activeOrder;
        let phaseText = '送客';
        let phaseCls = 'is-dropoff';
        let destText = o.dropoff?.name || '';
        if (this.orderPhase === 'to_pickup') {
          phaseText = '接驾';
          phaseCls = 'is-pickup';
          destText = o.pickup?.name || '';
        } else if (this.orderPhase === 'to_waypoint') {
          phaseText = '拼客';
          phaseCls = 'is-carpool';
          destText = o.waypoint?.name || o.dropoff?.name || '';
        } else if (this.orderPhase === 'to_carpool' && o.activeTarget) {
          phaseText = o.activeTarget.action === 'pickup' ? '拼接' : '拼送';
          phaseCls = 'is-carpool';
          destText = o.activeTarget.landmark?.name || o.dropoff?.name || '';
        }
        if (dom.mtripPhase) {
          dom.mtripPhase.textContent = phaseText;
          dom.mtripPhase.className = `mtrip-phase ${phaseCls}`;
        }
        if (dom.mtripDest) dom.mtripDest.textContent = destText;
        tripEl.classList.remove('hidden');
      } else if (this.freeNavTarget) {
        if (dom.mtripPhase) {
          dom.mtripPhase.textContent = '导航';
          dom.mtripPhase.className = 'mtrip-phase is-nav';
        }
        if (dom.mtripDest) dom.mtripDest.textContent = this.freeNavTarget.name || '目的地';
        tripEl.classList.remove('hidden');
      } else {
        tripEl.classList.add('hidden');
      }
    }
    this._updateFirstRideGuide();
  }

  _refreshHUD() {
    document.getElementById('hud-day').textContent = String(this.state.day).padStart(2, '0');
    const curMoney = Math.round(this.state.money || 0);
    document.getElementById('hud-money').textContent = curMoney.toLocaleString();
    if (typeof this._lastHudMoney === 'number' && curMoney !== this._lastHudMoney) {
      const delta = curMoney - this._lastHudMoney;
      const host = document.getElementById('money-float-host');
      if (host && Math.abs(delta) >= 1) {
        const pop = document.createElement('span');
        pop.className = `money-float-pop ${delta > 0 ? 'plus' : 'minus'}`;
        pop.textContent = `${delta > 0 ? '+' : '-'}◈${Math.abs(delta).toLocaleString()}`;
        host.appendChild(pop);
        setTimeout(() => pop.remove(), 1100);
      }
    }
    this._lastHudMoney = curMoney;
    document.getElementById('hud-orders').textContent = this.dayOrders;
    document.getElementById('hud-rating').textContent = this.state.rating;

    const hh = String(Math.floor(this.dayMinutes / 60)).padStart(2, '0');
    const mm = String(Math.floor(this.dayMinutes % 60)).padStart(2, '0');
    const wLabel = this.snowEnabled
      ? '降雪'
      : this.isRaining
      ? '阵雨'
      : this.timeMode === 'night'
      ? '深夜'
      : this.dayMinutes >= 17 * 60 + 30 || this.timeMode === 'dusk'
      ? '暮色'
      : '晴';
    document.getElementById('hud-time').textContent = `${hh}:${mm} · ${wLabel}`;
    document.getElementById('ios-clock').textContent = `${hh}:${mm}`;

    // 更新车损、精力、驾照分与剩余续航 HUD
    const dom = this._hotDom;
    const fuelW = `${Math.max(0, Math.min(100, Math.round(this.fuel)))}%`;
    const damageW = `${Math.max(0, Math.min(100, Math.round(this.carDamage)))}%`;
    const energyW = `${Math.max(0, Math.min(100, Math.round(this.energy)))}%`;
    const healthW = `${Math.max(0, Math.min(100, Math.round(this.health)))}%`;
    if (dom.fuel) dom.fuel.style.width = fuelW;
    if (dom.fuelGhost) dom.fuelGhost.style.width = fuelW;
    if (dom.range) dom.range.textContent = String(Math.round(this.fuel * 1.15));
    if (dom.damage) dom.damage.textContent = damageW;
    if (dom.damageFill) dom.damageFill.style.width = damageW;
    if (dom.damageGhost) dom.damageGhost.style.width = damageW;
    if (dom.chipDamage) dom.chipDamage.classList.toggle('is-warn', this.carDamage >= 45);
    if (dom.energy) dom.energy.textContent = energyW;
    if (dom.energyFill) dom.energyFill.style.width = energyW;
    if (dom.energyGhost) dom.energyGhost.style.width = energyW;
    if (dom.chipEnergy) dom.chipEnergy.classList.toggle('is-warn', this.energy <= 25);
    if (dom.health) dom.health.textContent = healthW;
    if (dom.healthFill) dom.healthFill.style.width = healthW;
    if (dom.healthGhost) dom.healthGhost.style.width = healthW;
    if (dom.chipHealth) {
      dom.chipHealth.classList.toggle('is-warn', this.health <= 35 && this.health > 18);
      dom.chipHealth.classList.toggle('is-danger', this.health <= 18);
    }
    const takeoutPill = document.getElementById('takeout-status-pill');
    if (takeoutPill) takeoutPill.textContent = `体${Math.round(this.energy)} · 健${Math.round(this.health)}`;
    const pts = this.state.licensePoints ?? 12;
    if (dom.license) dom.license.textContent = `${pts}/12`;
    if (dom.chipLicense) {
      dom.chipLicense.classList.toggle('is-warn', pts <= 6 && pts > 3);
      dom.chipLicense.classList.toggle('is-danger', pts <= 3);
    }

    // 更新手机端「下一站，安家」常驻进度条
    const goalNameEl = document.getElementById('home-goal-name');
    const goalPctEl = document.getElementById('home-goal-pct');
    const goalFillEl = document.getElementById('home-goal-fill');
    if (goalNameEl && goalPctEl && goalFillEl) {
      const nextHouse = HOUSES.find((h) => !this.state.ownedHouses.includes(h.id));
      if (nextHouse) {
        const targetPrice = this._getDiscountedPrice(nextHouse.price);
        const pct = Math.min(100, Math.round((this.state.money / Math.max(1, targetPrice)) * 100));
        const gap = Math.max(0, targetPrice - this.state.money);
        goalNameEl.textContent =
          gap === 0 ? `可购入：${nextHouse.name}` : `${nextHouse.name} · 差◈${gap.toLocaleString()}`;
        goalPctEl.textContent = `${pct}%`;
        goalFillEl.style.width = `${pct}%`;
      } else {
        goalNameEl.textContent = '已圆梦全城庄园 · 自由海滨人生';
        goalPctEl.textContent = '100%';
        goalFillEl.style.width = '100%';
      }
    }
    this._updateFirstRideGuide();
    this._checkVitalAutoPrompts();
  }

  _checkVitalAutoPrompts() {
    if (!this._vitalPromptState) {
      this._vitalPromptState = {
        damage55: false,
        damage80: false,
        health30: false,
        health18: false,
        energy25: false,
        fuel18: false,
        fuel8: false,
      };
    }
    const st = this._vitalPromptState;
    if (this.carDamage < 40) { st.damage55 = false; st.damage80 = false; }
    if (this.health > 45) { st.health30 = false; st.health18 = false; }
    if (this.energy > 40) { st.energy25 = false; }
    if (this.fuel > 30) { st.fuel18 = false; st.fuel8 = false; }

    if (this.isInJail || this.isInHome || this.isFreeRoam || this._isModalOpen()) {
      this._hideVitalAlertCard();
      return;
    }

    // 1. 车损预警：仅弹轻量提示卡，点击按钮才打开修车/救援
    const hitDmg80 = this.carDamage >= 80 && !st.damage80;
    const hitDmg55 = this.carDamage >= 55 && !st.damage55;
    if (hitDmg80 || hitDmg55) {
      if (hitDmg55) st.damage55 = true;
      if (hitDmg80) st.damage80 = true;
      this._showVitalAlertCard({
        tone: hitDmg80 ? 'danger' : 'warn',
        title: `车辆受损达 ${Math.round(this.carDamage)}%`,
        desc: hitDmg80 ? '车损严重已影响最高车速，建议立即检修' : '可前往晴空汽修厂或呼叫道路救援修复',
        actionLabel: '修车救援',
        onAction: () => this._openCarRepairModal(),
      });
      return;
    }

    // 2. 健康预警：仅弹轻量提示卡，点击按钮才切到外卖补给
    const hitHealth18 = this.health <= 18 && !st.health18;
    const hitHealth30 = this.health <= 30 && !st.health30;
    if (hitHealth18 || hitHealth30) {
      if (hitHealth30) st.health30 = true;
      if (hitHealth18) st.health18 = true;
      this._showVitalAlertCard({
        tone: hitHealth18 ? 'danger' : 'warn',
        title: `健康仅剩 ${Math.round(this.health)}%`,
        desc: hitHealth18 ? '身体极度透支，建议点一份热餐或回居所休养' : '注意补充营养，可点外卖或去街边餐馆回血',
        actionLabel: '外卖补给',
        onAction: () => {
          if (!this.isInJail) this._switchPhoneTab('takeout');
        },
      });
      return;
    }

    // 3. 精力预警：仅弹轻量提示卡，点击按钮才切到外卖提神
    if (this.energy <= 25 && this.energy > 12 && !st.energy25) {
      st.energy25 = true;
      this._showVitalAlertCard({
        tone: 'warn',
        title: `精力仅剩 ${Math.round(this.energy)}%`,
        desc: '精力偏低将影响专注度，可点咖啡提神或准备收车',
        actionLabel: '买杯提神',
        onAction: () => {
          if (!this.isInJail) this._switchPhoneTab('takeout');
        },
      });
      return;
    }

    // 4. 电量预警：仅弹轻量提示卡，点击按钮才导航最近超充站
    const hitFuel8 = this.fuel <= 8 && !st.fuel8;
    const hitFuel18 = this.fuel <= 18 && !st.fuel18;
    if (hitFuel8 || hitFuel18) {
      if (hitFuel18) st.fuel18 = true;
      if (hitFuel8) st.fuel8 = true;
      this._showVitalAlertCard({
        tone: hitFuel8 ? 'danger' : 'warn',
        title: `电量仅剩 ${Math.round(this.fuel)}%`,
        desc: hitFuel8 ? '电量告急，耗尽后将进入龟速跛行模式' : '建议尽快前往附近超充站补电',
        actionLabel: '导航超充',
        onAction: () => {
          if (!this.isInJail && !this.isInHome) this._quickNavTo('charge');
        },
      });
    }
  }

  _showVitalAlertCard({ tone = 'warn', title = '', desc = '', actionLabel = '去处理', onAction = null } = {}) {
    const card = document.getElementById('vital-alert-card');
    if (!card) return;
    const titleEl = document.getElementById('vital-alert-title');
    const descEl = document.getElementById('vital-alert-desc');
    const btnEl = document.getElementById('btn-vital-alert-action');
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    if (btnEl) btnEl.textContent = actionLabel;
    this._vitalAlertAction = onAction;
    card.classList.toggle('is-danger', tone === 'danger');
    card.classList.remove('hidden');
    if (this._vitalAlertTimer) clearTimeout(this._vitalAlertTimer);
    this._vitalAlertTimer = setTimeout(() => this._hideVitalAlertCard(), 9000);
  }

  _hideVitalAlertCard() {
    const card = document.getElementById('vital-alert-card');
    if (card) card.classList.add('hidden');
    this._vitalAlertAction = null;
    if (this._vitalAlertTimer) {
      clearTimeout(this._vitalAlertTimer);
      this._vitalAlertTimer = null;
    }
  }

  _updateFirstRideGuide() {
    const el = document.getElementById('first-ride-guide');
    if (!el) return;
    const hideForOffer = this._isMobileHud() && !this._hotDom?.mobileOfferToast?.classList.contains('hidden');
    if (this.state.totalOrders >= 1 || this._isModalOpen() || hideForOffer) {
      el.classList.add('hidden');
      return;
    }
    el.classList.remove('hidden');
    if (this.orderPhase === 'idle') {
      el.textContent = this.isMobile
        ? '① 稍候自动来单，或点顶部「手机」进入派单大厅'
        : '① 稍候自动来单（按 1 抢单），或点顶部「手机」进入派单大厅';
    } else if (this.orderPhase === 'to_pickup') {
      el.textContent = this._isMobileHud()
        ? '② 跟着右上角小地图开往蓝标上车点'
        : '② 跟着手机地图导航开往蓝标上车点（Z/C 可打转向灯）';
    } else {
      el.textContent = this._isMobileHud()
        ? '③ 跟着导航送达终点，停进光圈中心拿 +◈5 完美靠边小费'
        : '③ 跟着手机导航送达终点，停进光圈中心拿 +◈5 完美靠边小费';
    }
  }

  _showBubble(name, text, duration = 4600) {
    const el = document.getElementById('passenger-bubble');
    document.getElementById('bubble-name').textContent = name;
    document.getElementById('bubble-text').textContent = text;
    el.classList.remove('hidden');
    clearTimeout(this._bubbleTimer);
    this._bubbleTimer = setTimeout(() => this._hideBubble(), duration);
  }

  _hideBubble() {
    document.getElementById('passenger-bubble').classList.add('hidden');
  }

  _showToast(msg) {
    const box = document.getElementById('toast-container');
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = msg;
    box.appendChild(item);
    setTimeout(() => item.remove(), 3000);
  }

  _checkRedLight(prevX, prevZ, nextX, nextZ, forward) {
    if (this.redLightCooldown > 0 || Math.abs(this.speed) < 3.0) return;

    for (const ix of INTERSECTION_COORDS) {
      for (const iz of INTERSECTION_COORDS) {
        const nearX = Math.abs(nextX - ix) < 6.5;
        const nearZ = Math.abs(nextZ - iz) < 6.5;
        if (!nearX || !nearZ) continue;

        const movingEW = Math.abs(forward.x) > Math.abs(forward.z);
        const axis = movingEW ? 'ew' : 'ns';
        const crossed = movingEW
          ? (prevX - ix) * (nextX - ix) <= 0
          : (prevZ - iz) * (nextZ - iz) <= 0;

        if (crossed && this.world.getAxisLight(axis) === 'red') {
          this.redLightCooldown = 8.0;
          const ev = this._getCurrentEvent();
          const fine = Math.round(65 * (ev.redLightFineMult || 1));
          if (
            this.orderPhase === 'to_dropoff' ||
            this.orderPhase === 'to_waypoint' ||
            (this.orderPhase === 'to_carpool' &&
              this.activeOrder?.carpoolLegs?.some((l) => l.status === 'onboard'))
          ) {
            this.comfort = Math.max(35, this.comfort - 10);
          }
          this._recordTrafficViolation('路口闯红灯', 3, fine);
          return;
        }
      }
    }
  }

  _updateCharging(dt) {
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    let inStation = false;

    for (const st of CHARGING_STATIONS) {
      if (Math.hypot(st.x - px, st.z - pz) < 4.8 && Math.abs(this.speed) < 1.5) {
        inStation = true;
        break;
      }
    }

    if (inStation && this.fuel < 99.5) {
      if (!this.isCharging) {
        this.isCharging = true;
        this.chargePaid = false;
        this.sound.playChargeStart();
        this._showToast('快充枪已连接 · 正在极速补电...');
      }
      this.fuel = Math.min(100, this.fuel + 26 * dt);
      if (this.fuel >= 99.5 && !this.chargePaid) {
        this.chargePaid = true;
        this.lowFuelWarned = false;
        const ev = this._getCurrentEvent();
        const fee = ev.freeCharge ? 0 : Math.min(this.state.money, this._getChargeFee());
        this.state.money -= fee;
        this._saveState();
        this._refreshHUD();
        this.sound.playChargeDone();
        this._showToast(fee === 0 ? '电量已补满（今日绿电免费）' : `电量已补满 · 电费 ◈${fee}`);
      }
    } else {
      this.isCharging = false;
    }
  }

  _getCurrentNavTarget() {
    if (!this.activeOrder) return this.freeNavTarget || null;
    if (this.orderPhase === 'to_carpool') return this.activeOrder.activeTarget?.landmark || null;
    if (this.orderPhase === 'to_pickup') return this.activeOrder.pickup;
    if (this.orderPhase === 'to_waypoint') return this.activeOrder.waypoint;
    if (this.orderPhase === 'to_dropoff') return this.activeOrder.dropoff;
    return null;
  }

  _getCarHandling(car) {
    if (car.visualKit === 'supercar' || car.visualKit === 'sport') {
      return { steerResp: 10.5, maxTurn: 1.82, highSpeedDamp: 0.44, brakeMult: 1.16, rollMult: 0.72 };
    }
    if (car.visualKit === 'luxury' || car.visualKit === 'flagship') {
      return { steerResp: 7.4, maxTurn: 1.54, highSpeedDamp: 0.38, brakeMult: 1.05, rollMult: 0.65 };
    }
    if (car.visualKit === 'cyber') {
      return { steerResp: 7.8, maxTurn: 1.56, highSpeedDamp: 0.42, brakeMult: 1.08, rollMult: 0.85 };
    }
    if (car.id === 'suv_urban') {
      return { steerResp: 7.2, maxTurn: 1.52, highSpeedDamp: 0.36, brakeMult: 0.94, rollMult: 1.25 };
    }
    return { steerResp: 8.6, maxTurn: 1.68, highSpeedDamp: 0.35, brakeMult: 1.0, rollMult: 1.0 };
  }

  _toggleTurnSignal(dir) {
    if (this.turnSignal === dir) {
      this.turnSignal = 0;
      this.blinkOn = false;
      this.blinkTurnEngaged = false;
    } else {
      this.turnSignal = dir;
      this.blinkTimer = 0;
      this.blinkOn = true;
      this.blinkTurnEngaged = false;
      this.sound.playTurnTick(true);
    }
    this._syncBlinkerHUD();
  }

  _syncBlinkerHUD() {
    const leftBtn = document.getElementById('btn-blink-left');
    const rightBtn = document.getElementById('btn-blink-right');
    if (leftBtn) {
      leftBtn.classList.toggle('is-active', this.turnSignal === -1);
      leftBtn.classList.toggle('is-lit', this.turnSignal === -1 && this.blinkOn);
    }
    if (rightBtn) {
      rightBtn.classList.toggle('is-active', this.turnSignal === 1);
      rightBtn.classList.toggle('is-lit', this.turnSignal === 1 && this.blinkOn);
    }
  }

  _haptic(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  _toggleHeadlights() {
    const order = ['auto', 'on', 'off'];
    const nextIdx = (order.indexOf(this.headlightMode) + 1) % order.length;
    this.headlightMode = order[nextIdx];
    this.sound.playSwitchClick(this.headlightMode !== 'off');
    const labels = { auto: '车灯:自动 [L]', on: '车灯:常亮 [L]', off: '车灯:关闭 [L]' };
    const toasts = {
      auto: '车灯已切回自动感光模式',
      on: '已手动常亮近光车灯',
      off: '已手动关闭前车灯',
    };
    const btn = document.getElementById('btn-lights');
    if (btn) btn.textContent = labels[this.headlightMode];
    this._showToast(toasts[this.headlightMode]);
  }

  _hasCollisionAt(x, z, areaMargin = 4) {
    const r = areaMargin < 2 ? 0.45 : 0.92;
    if (!isPointInPlayableArea(x, z, areaMargin)) {
      return { hit: true, hitTraffic: false };
    }
    if (typeof this.world.hasStaticCollision === 'function') {
      if (this.world.hasStaticCollision(x, z, r)) {
        return { hit: true, hitTraffic: false };
      }
    } else {
      for (const c of this.world.colliders) {
        if (c.type === 'circle') {
          const dx = x - c.cx;
          const dz = z - c.cz;
          const lim = c.radius + r;
          if (dx * dx + dz * dz < lim * lim) {
            return { hit: true, hitTraffic: false };
          }
          continue;
        }
        if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
          return { hit: true, hitTraffic: false };
        }
      }
    }
    for (let i = 0; i < this.world.traffic.length; i++) {
      const tp = this.world.traffic[i].mesh.position;
      const dx = tp.x - x;
      const dz = tp.z - z;
      if (dx * dx + dz * dz < 7.84) {
        return { hit: false, hitTraffic: true };
      }
    }
    return { hit: false, hitTraffic: false };
  }

  _awardPerfectStopIfEligible(dist) {
    if (!this.activeOrder) return;
    const prev = this.activeOrder.perfectStopBonus || 0;
    if (prev >= 24) return;

    const isPerfect = dist < 3.6;
    const isSignaled = this.turnSignal !== 0;
    let add = 0;
    if (isPerfect) add += 5;
    if (isSignaled) add += 3;

    if (add > 0) {
      this.activeOrder.perfectStopBonus = Math.min(24, prev + add);
      this.sound.playBonusChime();
      this._haptic([15, 30, 20]);
      if (isPerfect && isSignaled) {
        this._showToast('完美靠边 + 规范打灯！小费 +◈8');
      } else if (isPerfect) {
        this._showToast('完美靠边停稳！小费 +◈5');
      } else {
        this._showToast('靠边规范打灯！小费 +◈3');
      }
    }
  }

  _updateDriving(dt) {
    if (this._isModalOpen()) {
      if (!this._modalKeysCleared) {
        this._modalKeysCleared = true;
        this._clearTouchInputs();
      }
      this.speed = 0;
      this.sound.updateMotor(0, this.isRaining);
      const dom = this._hotDom;
      const prev = this._lastHudVals;
      if (dom.speed && prev.kmh !== 0) { dom.speed.textContent = '0'; prev.kmh = 0; }
      if (dom.gear && prev.gear !== 'P') { dom.gear.textContent = 'P'; prev.gear = 'P'; }
      return;
    }
    this._modalKeysCleared = false;

    if (this.redLightCooldown > 0) this.redLightCooldown -= dt;
    if (this.harshDriveCooldown > 0) this.harshDriveCooldown -= dt;
    if (this.speedingCooldown > 0) this.speedingCooldown -= dt;
    if (this.crashPenaltyCooldown > 0) this.crashPenaltyCooldown -= dt;

    // 定期静默保存实时电量、位置与时段
    this.autoSaveAccum += dt;
    if (this.autoSaveAccum >= 8) {
      this.autoSaveAccum = 0;
      this._saveState();
    }

    const car = this._getCurrentCar();
    const handling = this._getCarHandling(car);
    const origin = this._getCurrentOrigin();
    const rawGas = this.keys['KeyW'] || this.keys['ArrowUp'];
    const rawBrake = this.keys['KeyS'] || this.keys['ArrowDown'];
    const gas = this.touchGear === 'R' ? false : rawGas;
    const reversePedal = this.touchGear === 'R' && rawGas;
    const brake = rawBrake || reversePedal;
    const left = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const right = this.keys['KeyD'] || this.keys['ArrowRight'];
    const handbrake = this.keys['Space'];

    if ((rawGas || rawBrake) && this.parkWaitMode) {
      this.parkWaitMode = false;
      document.getElementById('btn-park-wait')?.classList.remove('active');
    }
    if ((rawBrake || handbrake) && this.cruiseActive) {
      this.cruiseActive = false;
      document.getElementById('btn-cruise')?.classList.remove('active');
    }

    this.prevSpeed = this.speed;
    const lowPowerLimp = this.fuel <= 0.5;
    const damageMult = this.carDamage >= 70 ? 0.72 : 1.0;
    const fatigueMult = this.energy <= 15 || this.health <= 20 ? 0.78 : 1.0;
    const effectiveMaxSpeed = (lowPowerLimp ? 5.2 : car.maxSpeed) * damageMult * fatigueMult;
    const effectiveMaxRev = lowPowerLimp ? -4.2 : -10;
    const wetBrakeMult = this.isRaining ? 0.8 : 1.0;

    if (this.parkWaitMode) {
      this.speed *= Math.pow(0.05, dt);
      if (Math.abs(this.speed) < 0.08) this.speed = 0;
    } else if (gas) {
      this.speed += (lowPowerLimp ? car.accel * 0.45 : car.accel) * dt;
    } else if (reversePedal) {
      this.speed -= (lowPowerLimp ? car.accel * 0.35 : car.accel * 0.7) * dt;
    } else if (rawBrake) {
      if (this._touchBrakeActive || this.isMobile) {
        // 触控智能驻车制动：D 挡或 R 挡下踩刹车仅稳稳刹停至 0，绝不误触发倒车
        if (this.speed > 0.15) {
          this.speed = Math.max(0, this.speed - car.accel * 2.15 * handling.brakeMult * wetBrakeMult * dt);
        } else if (this.speed < -0.15) {
          this.speed = Math.min(0, this.speed + car.accel * 2.15 * handling.brakeMult * wetBrakeMult * dt);
        } else {
          this.speed = 0;
        }
      } else if (this.speed > 0.5) {
        this.speed -= car.accel * 1.9 * handling.brakeMult * wetBrakeMult * dt;
      } else {
        this.speed -= (lowPowerLimp ? car.accel * 0.35 : car.accel * 0.65) * dt;
      }
    } else if (this.cruiseActive) {
      const targetSpd = Math.min(effectiveMaxSpeed, this.cruiseTargetSpeed);
      this.speed += (targetSpd - this.speed) * Math.min(1, dt * 2.5);
    } else {
      this.speed *= Math.pow(0.28, dt);
      if (Math.abs(this.speed) < 0.08) this.speed = 0;
    }

    if (handbrake) {
      this.speed *= Math.pow(this.isRaining ? 0.09 : 0.03, dt);
    }

    this.speed = THREE.MathUtils.clamp(this.speed, effectiveMaxRev, effectiveMaxSpeed);

    // 市区严重超速抓拍（仅主城区 <=MAINLAND_HALF 生效，持续 >95 km/h 达 3.0 秒：扣 1 分 + 罚 ◈25；外环郊区/跨海大桥/星月岛不限速）
    const curKmh = Math.abs(this.speed) * 3.6;
    const inUrbanSpeedZone =
      Math.abs(this.playerRig.position.x) <= MAINLAND_HALF &&
      Math.abs(this.playerRig.position.z) <= MAINLAND_HALF;
    if (inUrbanSpeedZone && curKmh > 95) {
      this.speedingTimer += dt;
      if (this.speedingTimer >= 3.0 && this.speedingCooldown <= 0) {
        this.speedingTimer = 0;
        this.speedingCooldown = 10.0;
        this._recordTrafficViolation('市区严重超速 (>95km/h)', 1, 25);
      }
    } else {
      this.speedingTimer = Math.max(0, this.speedingTimer - dt * 1.5);
    }

    const keySteer = (left ? 1 : 0) - (right ? 1 : 0);
    let btnSteer = 0;
    if (this._steerBtnDir !== 0) {
      this._steerBtnHold = Math.min(1, (this._steerBtnHold || 0) + dt / 0.26);
      btnSteer = this._steerBtnDir * (0.42 + 0.58 * this._steerBtnHold);
    } else {
      this._steerBtnHold = 0;
    }
    const targetSteer =
      Math.abs(this.touchSteerValue) > 0.02 ? this.touchSteerValue : (btnSteer !== 0 ? btnSteer : keySteer);
    this.steer += (targetSteer - this.steer) * Math.min(1, dt * handling.steerResp);

    if (Math.abs(this.speed) > 0.25) {
      const dirSign = this.speed >= 0 ? 1 : -1;
      const speedRatio = Math.min(1, Math.abs(this.speed) / Math.max(10, car.maxSpeed));
      const dampFactor = 1 - handling.highSpeedDamp * speedRatio * speedRatio;
      const turnRate = handling.maxTurn * Math.min(1, Math.abs(this.speed) / 5.5) * dampFactor;
      this.playerRig.rotation.y += this.steer * turnRate * dirSign * dt;
    }

    // 转向灯/应急双闪闪烁节奏、附近 AI 礼让与过弯回正自动熄灭
    if (this.turnSignal !== 0 || this.hazardLights) {
      if (this.turnSignal !== 0) this.world.yieldToSignal(this.playerRig.position);
      this.blinkTimer += dt;
      if (this.blinkTimer >= 0.42) {
        this.blinkTimer = 0;
        this.blinkOn = !this.blinkOn;
        if (this.turnSignal !== 0) this.sound.playTurnTick(this.blinkOn);
        this._syncBlinkerHUD();
      }
      if (this.turnSignal !== 0) {
        if (Math.abs(this.speed) > 1.5 && this.steer * this.turnSignal < -0.26) {
          this.blinkTurnEngaged = true;
        } else if (this.blinkTurnEngaged && Math.abs(this.steer) < 0.08) {
          this.turnSignal = 0;
          this.blinkOn = false;
          this.blinkTurnEngaged = false;
          this.comfort = Math.min(100, this.comfort + 1);
          this._syncBlinkerHUD();
        }
      }
    }

    const forward = this._fwdVec.set(0, 0, -1).applyAxisAngle(
      this._upAxis,
      this.playerRig.rotation.y
    );
    const prevX = this.playerRig.position.x;
    const prevZ = this.playerRig.position.z;
    const nextX = prevX + forward.x * this.speed * dt;
    const nextZ = prevZ + forward.z * this.speed * dt;

    const { hit, hitTraffic } = this._hasCollisionAt(nextX, nextZ);

    const carryingPassenger =
      this.orderPhase === 'to_waypoint' ||
      this.orderPhase === 'to_dropoff' ||
      (this.orderPhase === 'to_carpool' &&
        Boolean(this.activeOrder?.carpoolLegs?.some((l) => l.status === 'onboard')));

    if (hit || hitTraffic) {
      if (Math.abs(this.speed) > 2.5) {
        this.sound.playBump(Math.min(1.05, Math.abs(this.speed) / 14));
        this._haptic([35, 25, 25]);
        if (!car.crashShield) {
          const dmgAdd = hitTraffic && Math.abs(this.speed) > 13 ? 12 : 4;
          this.carDamage = Math.min(100, this.carDamage + dmgAdd);
          if (Math.abs(this.speed) > 10) {
            this.health = Math.max(5, this.health - 6);
          }
        }
        if (hitTraffic && Math.abs(this.speed) > 13 && this.crashPenaltyCooldown <= 0) {
          this.crashPenaltyCooldown = 8.0;
          this._recordTrafficViolation('高速危险肇事碰撞', 2, 45);
        } else if (carryingPassenger && !car.crashShield) {
          this.comfort = Math.max(40, this.comfort - (hitTraffic ? 15 : 10));
          this._showToast(hitTraffic ? '注意避让前车，平稳度略降' : '擦碰路沿，平稳度略降');
        }
      }
      // 优先沿空轴顺滑贴边减速，避免低速擦碰时生硬“弹飞”
      const tryX = this._hasCollisionAt(nextX, prevZ);
      const tryZ = this._hasCollisionAt(prevX, nextZ);
      if (!tryX.hit && !tryX.hitTraffic) {
        this.playerRig.position.x = nextX;
        this.speed *= 0.65;
      } else if (!tryZ.hit && !tryZ.hitTraffic) {
        this.playerRig.position.z = nextZ;
        this.speed *= 0.65;
      } else {
        this.speed = Math.abs(this.speed) < 3.5 ? 0 : -this.speed * 0.14;
      }
    } else {
      this.playerRig.position.x = nextX;
      this.playerRig.position.z = nextZ;
      this._checkRedLight(prevX, prevZ, nextX, nextZ, forward);
    }
    if (typeof this.world?.getGroundHeight === 'function') {
      const targetY = this.world.getGroundHeight(this.playerRig.position.x, this.playerRig.position.z);
      this.playerRig.position.y += (targetY - this.playerRig.position.y) * Math.min(1, dt * 16);
    }

    this._updateRedLightWarning(forward);
    if (this.world.checkCrosswalkYield(this.playerRig.position, this.speed)) {
      this.comfort = Math.min(100, this.comfort + 2);
      if (this.activeOrder) {
        this.activeOrder.perfectStopBonus = Math.min(28, (this.activeOrder.perfectStopBonus || 0) + 4);
      } else {
        this.state.money += 4;
        this._refreshHUD();
      }
      this.sound.playBonusChime();
      this._haptic([12, 24, 12]);
      this._showToast('礼让斑马线行人！平稳度 +2 · 小费 +◈4');
    }

    if (Math.abs(this.speed) > 1) {
      this.fuel = Math.max(
        0,
        this.fuel - Math.abs(this.speed) * 0.014 * car.energyMult * origin.energySaveMult * dt
      );
      if (this.fuel < 20 && !this.lowFuelWarned) {
        this.lowFuelWarned = true;
        this.sound.playAlert();
        this._showToast('电量低于 20%，请看地图绿标前往快充站');
      }
    }

    this._updateCharging(dt);

    // 车灯感光与外观车轮/刹车灯/剪刀门实时动画
    const lightsOn =
      this.headlightMode === 'on'
        ? true
        : this.headlightMode === 'off'
        ? false
        : this.world.shouldUseHeadlights();
    if (this.headlightSpot) {
      const spotOn = Boolean(lightsOn && !this.isInHome && !this.isInJail);
      this.headlightSpot.visible = spotOn;
      this.headlightSpot.intensity = spotOn ? 3.2 : 0;
    }

    const activeTarget = this._getCurrentNavTarget();
    const activeBay = activeTarget ? computeCurbStopPos(activeTarget.x, activeTarget.z) : null;
    const targetDist = activeBay
      ? Math.hypot(
          activeBay.x - this.playerRig.position.x,
          activeBay.z - this.playerRig.position.z
        )
      : Infinity;

    if (this.exteriorCarObj) {
      const ext = this.exteriorCarObj;
      if (ext.groundBeamGroup) {
        ext.groundBeamGroup.visible = lightsOn;
      }
      if (ext.cabinPassenger) {
        ext.cabinPassenger.visible = carryingPassenger;
      }
      if (ext.tailLightMat) {
        ext.tailLightMat.color.setHex(brake || handbrake ? 0xff3b30 : 0xb91c1c);
      }
      if (ext.leftBlinkerMat) {
        ext.leftBlinkerMat.color.setHex(
          (this.turnSignal === -1 || this.hazardLights) && this.blinkOn ? 0xf59e0b : 0x451a03
        );
      }
      if (ext.rightBlinkerMat) {
        ext.rightBlinkerMat.color.setHex(
          (this.turnSignal === 1 || this.hazardLights) && this.blinkOn ? 0xf59e0b : 0x451a03
        );
      }
      if (ext.reverseLightMat) {
        ext.reverseLightMat.color.setHex(this.speed < -0.25 ? 0xf8fafc : 0x475569);
      }
      ext.wheelRollers.forEach((w) => {
        w.mesh.rotation.x += (this.speed * dt) / w.radius;
      });
      ext.frontWheelPivots.forEach((p) => {
        p.rotation.y = this.steer * 0.42;
      });
      if (ext.scissorDoors.length > 0) {
        const shouldOpenDoors = targetDist < 10.5 && Math.abs(this.speed) < 1.8;
        ext.scissorDoors.forEach((d) => {
          const tgt = shouldOpenDoors
            ? d.openRot || { x: -0.82, y: 0, z: 0.22 * d.side }
            : { x: 0, y: 0, z: 0 };
          d.pivot.rotation.x += (tgt.x - d.pivot.rotation.x) * Math.min(1, dt * 7);
          d.pivot.rotation.y += ((tgt.y || 0) - d.pivot.rotation.y) * Math.min(1, dt * 7);
          d.pivot.rotation.z += (tgt.z - d.pivot.rotation.z) * Math.min(1, dt * 7);
        });
      }
      const bodyRollScale = this.stableCamera ? 0.32 : 0.75;
      ext.bodyMeshGroup.rotation.z =
        this.steer * Math.min(0.052, Math.abs(this.speed) * 0.0015) * handling.rollMult * bodyRollScale;
    }

    const accelRate = (this.speed - this.prevSpeed) / Math.max(0.001, dt);

    // 急刹、高速急转反馈与乘客实时反应 / 平稳驾驶夸奖
    const hardBrake = (accelRate < -22 && this.prevSpeed > 11) || (handbrake && this.prevSpeed > 10);
    const sharpTurn = Math.abs(this.speed * this.steer) > 17.5 && Math.abs(this.speed) > 13;
    if (hardBrake || sharpTurn) {
      this.sound.playTireScreech(hardBrake ? 0.85 : 0.6);
      if (this.harshDriveCooldown <= 0) {
        if (hardBrake) this._haptic([20]);
        this.harshDriveCooldown = 4.5;
        this.smoothDriveTimer = 0;
        if (carryingPassenger) {
          if (!car.crashShield) {
            this.comfort = Math.max(35, this.comfort - (hardBrake ? 5 : 4));
          }
          const pRole = this.activeOrder?.passenger?.role || '乘客';
          this._showBubble(
            pRole,
            hardBrake ? '哎呀师傅慢点刹，差点往前栽了！' : '哇这弯过得太急啦，稳一点呀师傅~',
            3400
          );
        }
      }
    } else if (carryingPassenger && Math.abs(this.speed) > 4 && this.harshDriveCooldown <= 0) {
      this.smoothDriveTimer += dt;
      if (this.smoothDriveTimer >= 12 && !this.smoothPraiseDone) {
        this.smoothPraiseDone = true;
        this.comfort = Math.min(100, this.comfort + 2);
        const pRole = this.activeOrder?.passenger?.role || '乘客';
        this._showBubble(pRole, '师傅开得真稳，坐您车太舒服啦！', 3600);
      }
    }

    if (this.cameraMode === 'cockpit') {
      const eyeY = this._getCockpitEyeHeight(car);
      const curY = this.camera.position.y || eyeY;
      this.camera.position.set(-0.32, curY + (eyeY - curY) * Math.min(1, dt * 8), 0.05);
      const canQELook = this.orderPhase !== 'offer';
      if (!this._cockpitDragLooking) this._cockpitDragYaw = 0;
      const lookTargetYaw = this._cockpitDragLooking
        ? (this._cockpitDragYaw || 0)
        : (canQELook && this.keys['KeyQ'])
        ? 0.55
        : (canQELook && this.keys['KeyE'])
        ? -0.65
        : !this.stableCamera
        ? this.steer * Math.min(0.11, Math.abs(this.speed) * 0.0035)
        : 0;
      this.cockpitLookYaw = (this.cockpitLookYaw || 0) + (lookTargetYaw - (this.cockpitLookYaw || 0)) * Math.min(1, dt * (this._cockpitDragLooking ? 14 : 8));
      this.camera.rotation.y = this.cockpitLookYaw;
      if (this.stableCamera) {
        // 防晕车稳镜：彻底锁定地平线水平与俯仰，消除晃动感
        this.camera.rotation.x += (0 - this.camera.rotation.x) * Math.min(1, dt * 10);
        this.camera.rotation.z += (0 - this.camera.rotation.z) * Math.min(1, dt * 10);
      } else {
        const targetPitch = THREE.MathUtils.clamp(accelRate * 0.0014, -0.022, 0.018);
        this.camera.rotation.x += (targetPitch - this.camera.rotation.x) * Math.min(1, dt * 8.5);
        this.camera.rotation.z =
          -this.steer * Math.min(0.024, Math.abs(this.speed) * 0.0008) * handling.rollMult;
      }
    } else {
      if (this.stableCamera) {
        this.chaseCamLagX += (0 - this.chaseCamLagX) * Math.min(1, dt * 8);
        this.camera.position.set(this.chaseCamLagX, 2.45, 6.1);
        this.camera.rotation.set(-0.21, 0, 0);
      } else {
        const targetLagX = -this.steer * Math.min(0.55, Math.abs(this.speed) * 0.018);
        this.chaseCamLagX += (targetLagX - this.chaseCamLagX) * Math.min(1, dt * 6);
        const distBack = 5.95 + Math.min(0.75, Math.abs(this.speed) * 0.018);
        this.camera.position.set(this.chaseCamLagX, 2.45, distBack);
        this.camera.rotation.set(-0.21, this.chaseCamLagX * 0.05, 0);
      }
    }

    const baseFov = this.cameraMode === 'chase' ? 62 : 64;
    const targetFov = this.stableCamera ? baseFov : baseFov + Math.min(5, Math.abs(this.speed) * 0.11);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    const curDistStr = activeTarget ? `${Math.round(targetDist)}m` : '--';
    const curRadio = this.sound.getCurrentRadio();

    this._scenicCheckTimer = (this._scenicCheckTimer || 0) + dt;
    if (this._scenicCheckTimer >= 0.45) {
      this._scenicCheckTimer = 0;
      this._checkScenicDiscovery();
    }

    if (this.cameraMode === 'cockpit') {
      this.cockpit.update(this.steer, this.speed, dt, {
        isRaining: this.isRaining,
        fuel: this.fuel,
        rangeKm: Math.round(this.fuel * 1.15),
        navTitle: activeTarget ? (this.currentTurnHint || activeTarget.name) : '在线听单中',
        navDist: curDistStr,
        radioName: curRadio.short,
        acTemp: this.acTemp ?? 23.5,
        hasPassenger: carryingPassenger,
        turnSignal: this.turnSignal,
        blinkOn: this.blinkOn,
        lowPerf: !this.qualityHigh,
        isAccelerating: Boolean(gas),
        isBraking: Boolean(brake || handbrake),
        isCharging: this.isCharging,
        isDusk: this.world.shouldUseHeadlights(),
        lightsOn,
        cruiseActive: this.cruiseActive,
        parkWait: this.parkWaitMode,
        hazardLights: this.hazardLights,
        gameHour: (this.dayMinutes || 540) / 60,
      });
    }
    if (this.isRaining && !this.isWalking && !this.isInHome && !this.isInJail) {
      this._wiperSoundTimer = (this._wiperSoundTimer || 0) + dt;
      if (this._wiperSoundTimer >= 1.5) {
        this._wiperSoundTimer = 0;
        this.sound.playWiperSweep?.();
      }
    } else {
      this._wiperSoundTimer = 0;
    }
    this.sound.updateMotor(Math.abs(this.speed), this.isRaining, {
      rawSpeed: this.speed,
      isAccelerating: Boolean(gas),
      isCockpit: this.cameraMode === 'cockpit',
      isWalking: this.isWalking,
      carKit: car.visualKit || 'compact',
    });

    const kmh = Math.round(Math.abs(this.speed) * 3.6);
    const gear = Math.abs(this.speed) < 0.3 ? 'P' : this.speed > 0 ? 'D' : 'R';
    const fuelPct = Math.round(this.fuel);
    const rangeKm = Math.round(this.fuel * 1.15);
    const rescueHidden = this.fuel >= 22;
    const comfortPct = Math.round(this.comfort);
    const damagePct = Math.round(this.carDamage);
    const energyPct = Math.round(this.energy);
    const healthPct = Math.round(this.health);
    const dom = this._hotDom;
    const prev = this._lastHudVals;
    if (dom.speed && prev.kmh !== kmh) { dom.speed.textContent = kmh; prev.kmh = kmh; }
    if (dom.gear && prev.gear !== gear) { dom.gear.textContent = gear; prev.gear = gear; }
    if (prev.fuelPct !== fuelPct) {
      const w = `${fuelPct}%`;
      if (dom.fuel) dom.fuel.style.width = w;
      if (dom.fuelGhost) dom.fuelGhost.style.width = w;
      prev.fuelPct = fuelPct;
    }
    if (dom.range && prev.rangeKm !== rangeKm) { dom.range.textContent = String(rangeKm); prev.rangeKm = rangeKm; }
    if (dom.rescueBtn && prev.rescueHidden !== rescueHidden) { dom.rescueBtn.classList.toggle('hidden', rescueHidden); prev.rescueHidden = rescueHidden; }
    if (dom.comfortNum && prev.comfortPct !== comfortPct) { dom.comfortNum.textContent = `${comfortPct}%`; prev.comfortPct = comfortPct; }
    if (prev.damagePct !== damagePct) {
      const w = `${damagePct}%`;
      if (dom.damage) dom.damage.textContent = w;
      if (dom.damageFill) dom.damageFill.style.width = w;
      if (dom.damageGhost) dom.damageGhost.style.width = w;
      if (dom.chipDamage) dom.chipDamage.classList.toggle('is-warn', damagePct >= 45);
      prev.damagePct = damagePct;
    }
    if (prev.energyPct !== energyPct) {
      const w = `${energyPct}%`;
      if (dom.energy) dom.energy.textContent = w;
      if (dom.energyFill) dom.energyFill.style.width = w;
      if (dom.energyGhost) dom.energyGhost.style.width = w;
      if (dom.chipEnergy) dom.chipEnergy.classList.toggle('is-warn', energyPct <= 25);
      prev.energyPct = energyPct;
    }
    if (prev.healthPct !== healthPct) {
      const w = `${healthPct}%`;
      if (dom.health) dom.health.textContent = w;
      if (dom.healthFill) dom.healthFill.style.width = w;
      if (dom.healthGhost) dom.healthGhost.style.width = w;
      if (dom.chipHealth) {
        dom.chipHealth.classList.toggle('is-warn', healthPct <= 35 && healthPct > 18);
        dom.chipHealth.classList.toggle('is-danger', healthPct <= 18);
      }
      prev.healthPct = healthPct;
    }
    this._updateCurbPrompt();
  }

  _triggerEmergencyCharge() {
    this._triggerRewardedPerk(() => {
      const fee = Math.min(this.state.money, this._getEmergencyChargeFee());
      this.state.money -= fee;
      this.fuel = Math.min(100, this.fuel + 60);
      this.lowFuelWarned = false;
      this.sound.playChargeDone();
      this._saveState();
      this._refreshHUD();
      this._showToast(
        fee > 0
          ? `移动补电车已为您快充 +60% 电量（服务费 ◈${fee}）`
          : '应急救援已为您免费快充 +60% 电量'
      );
    });
  }

  // 计算导航地图同款纯文字路口转向简报（不污染 3D 路面，彻底告别迷路）
  _computeTurnInstruction(px, pz, routePts, targetDist) {
    if (!routePts || routePts.length < 2) return '';
    if (targetDist < 12) return '已到站旁 · 请减速停进光圈';

    const fwdX = -Math.sin(this.playerRig.rotation.y);
    const fwdZ = -Math.cos(this.playerRig.rotation.y);

    const p1 = routePts[1];
    const segDx = p1.x - px;
    const segDz = p1.z - pz;
    const segLen = Math.hypot(segDx, segDz);
    if (segLen < 1.5 && routePts.length >= 3) {
      const p2 = routePts[2];
      const d2 = Math.round(Math.hypot(p2.x - px, p2.z - pz));
      return `直行 ${d2}m`;
    }

    const dirX = segDx / Math.max(0.01, segLen);
    const dirZ = segDz / Math.max(0.01, segLen);
    const dot = fwdX * dirX + fwdZ * dirZ;
    // 2D 叉积判断车头相对目标路段偏转方向（Y向上右手系：fwd × dir 的 Y 分量 = fwdZ*dirX - fwdX*dirZ）
    const crossY = fwdZ * dirX - fwdX * dirZ;

    if (dot < -0.35) {
      return '方向相反 · 请调头行驶';
    }
    if (Math.abs(crossY) > 0.55) {
      return crossY > 0 ? '请向左转向驶入主路' : '请向右转向驶入主路';
    }

    if (routePts.length >= 3) {
      const nextPt = routePts[2];
      const nextDx = nextPt.x - p1.x;
      const nextDz = nextPt.z - p1.z;
      const nextLen = Math.hypot(nextDx, nextDz);
      if (nextLen > 4) {
        const nDirX = nextDx / nextLen;
        const nDirZ = nextDz / nextLen;
        const turnCross = dirZ * nDirX - dirX * nDirZ;
        const distToTurn = Math.round(segLen);
        if (Math.abs(turnCross) > 0.45) {
          return `前方 ${distToTurn}m ${turnCross > 0 ? '左转' : '右转'}`;
        }
      }
    }

    return `直行 ${Math.round(segLen)}m 靠边停车`;
  }

  _updateOrdersAndNav(dt) {
    const timerEl = this._hotDom.navTimer;

    if (this._isModalOpen()) {
      return;
    }

    // 动态商圈热力溢价轮换计时
    this.surgeTimer -= dt;
    if (this.surgeTimer <= 0) {
      this._rollSurgeZone(false);
    }

    if (this.orderPhase === 'idle') {
      this.offerCooldown -= dt;
      if (this.offerCooldown <= 0) {
        this._generateOrderOffer();
      }
    }

    if (this.orderPhase === 'to_dropoff' && this.activeOrder && this.activeOrder.sprintTimer !== null) {
      if (this.activeOrder.sprintTimer > 0) {
        this.activeOrder.sprintTimer = Math.max(0, this.activeOrder.sprintTimer - dt);
        timerEl.classList.remove('hidden');
        timerEl.textContent = `限时 ${Math.ceil(this.activeOrder.sprintTimer)}s`;
        if (this.activeOrder.sprintTimer === 0) {
          this._showToast('已过赶路约定时间，按正常运价结算');
          timerEl.classList.add('hidden');
        }
      } else {
        timerEl.classList.add('hidden');
      }
    } else {
      timerEl.classList.add('hidden');
    }

    this._updateFirstRideGuide();

    const target = this._getCurrentNavTarget();
    if (target) {
      const bay = computeCurbStopPos(target.x, target.z);
      const refPos = this.isWalking ? this.camera.position : this.playerRig.position;
      const tx = !this.activeOrder && target.spawnX != null ? target.spawnX : bay.x;
      const tz = !this.activeOrder && target.spawnZ != null ? target.spawnZ : bay.z;
      const dx = tx - refPos.x;
      const dz = tz - refPos.z;
      const dist = Math.hypot(dx, dz);

      if (!this.activeOrder && this.freeNavTarget) {
        if (dist < 13) {
          const arrivedName = target.name || '目的地';
          this.freeNavTarget = null;
          this.world.setBeacon(false);
          this._hotDom.freeNavBanner?.classList.add('hidden');
          this._syncMobileHud();
          this._showToast(`已抵达「${arrivedName}」${this.isMobile ? '，停稳后可点下车打卡' : '！按 [F] 可下车步行近距离打卡'}`);
        }
        this._syncMobileHud();
        return;
      }

      const distLabel = dist < 8.5 ? '请停稳' : `剩余 ${Math.round(dist)}m`;
      if (this._hotDom.activeDistPill && this._lastHudVals.distLabel !== distLabel) {
        this._hotDom.activeDistPill.textContent = distLabel;
        this._lastHudVals.distLabel = distLabel;
      }
      if (this._hotDom.mtripDist && this._hotDom.mtripDist.textContent !== distLabel) {
        this._hotDom.mtripDist.textContent = distLabel;
      }

      if (this.orderPhase === 'to_carpool' && Array.isArray(this.activeOrder?.carpoolLegs)) {
        const px = this.playerRig.position.x;
        const pz = this.playerRig.position.z;
        const stops = this._getCarpoolStops();
        stops.forEach((s) => {
          const el = document.querySelector(`[data-cp-dist="${s.legId}_${s.action}"]`);
          if (el) {
            const d = Math.round(Math.hypot(s.landmark.x - px, s.landmark.z - pz));
            el.textContent = `距 ${d}m`;
          }
        });
      }

      if (dist < 8.2 && Math.abs(this.speed) < 2.4) {
        this._awardPerfectStopIfEligible(dist);
        if (this.orderPhase === 'to_pickup') {
          this._onArrivePickup();
        } else if (this.orderPhase === 'to_waypoint') {
          this._onArriveWaypoint();
        } else if (this.orderPhase === 'to_dropoff') {
          this._onArriveDropoff();
        } else if (this.orderPhase === 'to_carpool') {
          this._onArriveCarpoolStop();
        }
      }
    }
  }

  _updateRedLightWarning(forward) {
    const el = this._hotDom.redlightWarn;
    if (!el) return;
    if (this.speed < 2.2 || this._isModalOpen()) {
      el.classList.add('hidden');
      return;
    }
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    const movingEW = Math.abs(forward.x) > Math.abs(forward.z);
    const axis = movingEW ? 'ew' : 'ns';
    if (this.world.getAxisLight(axis) !== 'red') {
      el.classList.add('hidden');
      return;
    }
    let bestDist = Infinity;
    for (const ix of INTERSECTION_COORDS) {
      for (const iz of INTERSECTION_COORDS) {
        const dx = ix - px;
        const dz = iz - pz;
        const along = dx * forward.x + dz * forward.z;
        const lateral = Math.abs(dx * forward.z - dz * forward.x);
        if (along > 8 && along < 44 && lateral < 8.5 && along < bestDist) {
          bestDist = along;
        }
      }
    }
    if (bestDist < Infinity) {
      el.textContent = `前方 ${Math.round(bestDist)}m 红灯 · 请减速`;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  // ===== 全城交互大地图（查看全城片区/景点/房产/地标/超充 + 自由导航）=====
  _openWorldMap() {
    if (this._mobilePhoneOpen) this._setMobilePhoneOpen(false);
    if (this.isInJail) {
      this._showToast('拘留期间无法打开全城地图');
      return;
    }
    const modal = document.getElementById('world-map-modal');
    if (!modal) return;
    this.keys = {};
    modal.classList.remove('hidden');
    document.querySelectorAll('.wm-tab').forEach((b) =>
      b.classList.toggle('active', b.dataset.wmTab === this.worldMapTab)
    );
    const items = this._getWorldMapItems(this.worldMapTab);
    if (!this.worldMapSelected || !items.some((it) => it.id === this.worldMapSelected.id)) {
      this.worldMapSelected = items[0] || null;
    }
    this._renderWorldMapList();
    this._renderWorldMapCanvas();
  }

  _closeWorldMap() {
    const modal = document.getElementById('world-map-modal');
    if (modal) modal.classList.add('hidden');
  }

  _hasAgreedPrivacy() {
    try {
      return localStorage.getItem(PRIVACY_AGREE_KEY) === '1';
    } catch {
      return false;
    }
  }

  _checkFirstLaunchPrivacy() {
    if (!this._hasAgreedPrivacy()) {
      this._openPrivacyModal(true);
    }
  }

  _openPrivacyModal(requireConsent = false) {
    const modal = document.getElementById('privacy-modal');
    if (!modal) return;
    const scrollBox = document.getElementById('privacy-scroll-box');
    const declinedBox = document.getElementById('privacy-declined-box');
    const consentActions = document.getElementById('privacy-consent-actions');
    const readonlyActions = document.getElementById('privacy-readonly-actions');
    const needsConsent = requireConsent || !this._hasAgreedPrivacy();
    declinedBox?.classList.add('hidden');
    scrollBox?.classList.remove('hidden');
    if (scrollBox) scrollBox.scrollTop = 0;
    consentActions?.classList.toggle('hidden', !needsConsent);
    readonlyActions?.classList.toggle('hidden', needsConsent);
    this.keys = {};
    modal.classList.remove('hidden');
  }

  _acceptPrivacyPolicy() {
    try {
      localStorage.setItem(PRIVACY_AGREE_KEY, '1');
    } catch {}
    this._closePrivacyModal();
  }

  _declinePrivacyPolicy() {
    document.getElementById('privacy-declined-box')?.classList.remove('hidden');
    document.getElementById('privacy-consent-actions')?.classList.add('hidden');
  }

  _exitFromPrivacyModal() {
    try {
      if (window.Capacitor?.Plugins?.App?.exitApp) {
        window.Capacitor.Plugins.App.exitApp();
        return;
      }
      if (navigator.app?.exitApp) {
        navigator.app.exitApp();
        return;
      }
    } catch {}
    this._showToast('请关闭当前页面以退出游戏');
  }

  _closePrivacyModal() {
    const modal = document.getElementById('privacy-modal');
    if (modal) modal.classList.add('hidden');
  }

  _getWorldMapItems(tab) {
    if (tab === 'scenic') {
      return SCENIC_SPOTS.map((s) => ({ ...s, category: 'scenic' }));
    }
    if (tab === 'houses') {
      return HOUSE_LOCATIONS.map((h) => {
        const owned = Array.isArray(this.state?.ownedHouses) && this.state.ownedHouses.includes(h.id);
        return {
          ...h,
          category: 'houses',
          spawnX: h.curbX ?? h.x,
          spawnZ: h.curbZ ?? h.z,
          spawnYaw: 0,
          desc: `${h.tier || '房产'} · ${h.zone}${owned ? '（已购入，可推门入户休息）' : '（可在 3D 展厅购买）'}`,
        };
      });
    }
    if (tab === 'charge') {
      return CHARGING_STATIONS.map((c, idx) => ({
        id: `charge_${idx}`,
        name: `${c.name}`,
        zone: c.x > 420 ? '海湾星月岛' : '晴空主城区',
        x: c.x,
        z: c.z,
        spawnX: c.x,
        spawnZ: c.z,
        spawnYaw: 0,
        color: '#34d399',
        category: 'charge',
        desc: '晴空快充网络，停车即可快速补能，支持全城续航。',
      }));
    }
    return LANDMARKS.map((lm) => ({
      ...lm,
      category: 'landmarks',
      color: '#f59e0b',
      desc: `${lm.zone || '晴空市'}核心地标 · 支持驾车直达与下车步行探索。`,
    }));
  }

  _selectWorldMapItem(item) {
    this.worldMapSelected = item;
    this._renderWorldMapList();
    this._renderWorldMapCanvas();
  }

  _renderWorldMapList() {
    const listEl = document.getElementById('wm-list');
    if (!listEl) return;
    const items = this._getWorldMapItems(this.worldMapTab);
    const refPos = this.isWalking ? this.camera.position : this.playerRig.position;

    listEl.innerHTML = '';
    items.forEach((item) => {
      const dist = Math.round(Math.hypot(item.x - refPos.x, item.z - refPos.z));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-item' + (this.worldMapSelected && this.worldMapSelected.id === item.id ? ' active' : '');
      btn.innerHTML = `<div class="wm-item-top"><span class="wm-item-name">${item.name}</span><span class="wm-item-dist">${dist}m</span></div><div class="wm-item-zone">${item.zone || '晴空市'}</div>`;
      btn.addEventListener('click', () => this._selectWorldMapItem(item));
      listEl.appendChild(btn);
    });

    const sel = this.worldMapSelected || items[0] || null;
    this.worldMapSelected = sel;
    const nameEl = document.getElementById('wm-sel-name');
    const distEl = document.getElementById('wm-sel-dist');
    const descEl = document.getElementById('wm-sel-desc');
    if (sel) {
      const d = Math.round(Math.hypot(sel.x - refPos.x, sel.z - refPos.z));
      if (nameEl) nameEl.textContent = sel.name;
      if (distEl) distEl.textContent = `${sel.zone || '晴空市'} · 直线距 ${d}m`;
      if (descEl) descEl.textContent = sel.desc || '点击下方按钮设为 GPS 导航，驾车前往打卡。';
    } else {
      if (nameEl) nameEl.textContent = '请选择地点';
      if (distEl) distEl.textContent = '';
      if (descEl) descEl.textContent = '点击地图标记或右侧列表查看详情。';
    }
  }

  _setFreeNavTarget(item) {
    if (!item) return;
    this.freeNavTarget = {
      id: item.id,
      name: item.name,
      zone: item.zone || '晴空市',
      x: item.x,
      z: item.z,
      spawnX: item.spawnX,
      spawnZ: item.spawnZ,
    };
    if (!this.activeOrder) {
      const bx = item.spawnX ?? item.x;
      const bz = item.spawnZ ?? item.z;
      this.world.setBeacon(true, bx, bz, false);
      if (this._hotDom.freeNavName) this._hotDom.freeNavName.textContent = item.name;
      this._hotDom.freeNavBanner?.classList.remove('hidden');
    }
    this._closeWorldMap();
    this._switchPhoneTab('dispatch');
    this._showToast(
      this.activeOrder
        ? `已记住「${item.name}」，完成当前订单后将自动为你导航`
        : `已开启导航前往「${item.name}」，请按右下角小地图蓝线行驶`
    );
  }

  _clearFreeNavTarget(silent = false) {
    if (!this.freeNavTarget) return;
    const oldName = this.freeNavTarget.name;
    this.freeNavTarget = null;
    if (!this.activeOrder) {
      this.world.setBeacon(false);
    }
    this._hotDom.freeNavBanner?.classList.add('hidden');
    this._syncMobileHud();
    if (!silent) {
      this._showToast(`已取消前往「${oldName}」的导航`);
    }
  }

  _quickNavTo(type) {
    if (this._mobilePhoneOpen) this._setMobilePhoneOpen(false);
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    if (type === 'home') {
      const hl = HOUSE_LOCATIONS.find((h) => h.id === this.state.equippedHouse) || HOUSE_LOCATIONS[0];
      if (!hl) return;
      this._setFreeNavTarget({
        id: `qnav_home_${hl.id}`,
        name: `${hl.name}`,
        zone: hl.district || '晴空市',
        x: hl.x,
        z: hl.z,
        spawnX: typeof hl.curbX === 'number' ? hl.curbX : hl.x,
        spawnZ: typeof hl.curbZ === 'number' ? hl.curbZ : hl.z,
      });
      return;
    }
    if (type === 'charge') {
      let best = null;
      let bestDist = Infinity;
      for (const st of CHARGING_STATIONS) {
        const d = Math.hypot(st.x - px, st.z - pz);
        if (d < bestDist) {
          bestDist = d;
          best = st;
        }
      }
      if (!best) return;
      this._setFreeNavTarget({
        id: 'qnav_charge',
        name: `${best.name}`,
        zone: best.x > 420 ? '海湾星月岛' : '晴空主城区',
        x: best.x,
        z: best.z,
        spawnX: best.x,
        spawnZ: best.z,
      });
      return;
    }
    if (type === 'supply' || type === 'repair') {
      const shops = Array.isArray(this.world?.shops) ? this.world.shops : [];
      const needRepair = type === 'repair' || this.carDamage >= 40;
      const supplyKinds = new Set(['coffee', 'breakfast', 'food', 'drink', 'fruit']);
      let candidates = shops.filter((sp) => (needRepair ? sp.kind === 'repair' : supplyKinds.has(sp.kind)));
      if (!candidates.length) candidates = shops;
      let best = null;
      let bestDist = Infinity;
      for (const sp of candidates) {
        const cx = typeof sp.curbX === 'number' ? sp.curbX : sp.x;
        const cz = typeof sp.curbZ === 'number' ? sp.curbZ : sp.z;
        const d = Math.hypot(cx - px, cz - pz);
        if (d < bestDist) {
          bestDist = d;
          best = sp;
        }
      }
      if (!best) {
        this._showToast('附近暂无可用补给点');
        return;
      }
      this._setFreeNavTarget({
        id: `qnav_shop_${best.name}`,
        name: best.name,
        zone: best.district || '晴空市',
        x: best.x,
        z: best.z,
        spawnX: typeof best.curbX === 'number' ? best.curbX : best.x,
        spawnZ: typeof best.curbZ === 'number' ? best.curbZ : best.z,
      });
    }
  }

  _renderWorldMapCanvas() {
    const canvas = document.getElementById('world-map-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // 全城世界坐标范围：外环自然风景带 [-590..374, -580..580] + 跨海大桥 + 星月岛 [526..674]
    const minX = -610;
    const maxX = 705;
    const minZ = -595;
    const maxZ = 595;
    const padX = 24;
    const padY = 20;
    const scale = Math.min((W - padX * 2) / (maxX - minX), (H - padY * 2) / (maxZ - minZ));
    const offsetX = (W - (maxX - minX) * scale) * 0.5;
    const offsetY = (H - (maxZ - minZ) * scale) * 0.5;
    const toX = (wx) => offsetX + (wx - minX) * scale;
    const toY = (wz) => offsetY + (wz - minZ) * scale;

    ctx.save();
    // 1. 海湾深蓝背景
    const seaGrad = ctx.createLinearGradient(0, 0, W, H);
    seaGrad.addColorStop(0, '#071a30');
    seaGrad.addColorStop(0.55, '#0b2a4a');
    seaGrad.addColorStop(1, '#0d3659');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, W, H);

    // 细微海域经纬网格
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = -540; gx <= 660; gx += 60) {
      const sx = toX(gx);
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, H);
      ctx.stroke();
    }
    for (let gz = -540; gz <= 540; gz += 60) {
      const sy = toY(gz);
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
      ctx.stroke();
    }

    // 1.5 外环生态自然风景带底色 + 南环翡翠大湖 + 西环红枫花海
    ctx.fillStyle = '#122b26';
    ctx.fillRect(toX(-590), toY(-580), (374 - -590) * scale, 1160 * scale);
    ctx.fillStyle = 'rgba(14, 165, 233, 0.52)';
    ctx.fillRect(toX(OUTER_LAKE_BOUNDS.minX), toY(OUTER_LAKE_BOUNDS.minZ), (OUTER_LAKE_BOUNDS.maxX - OUTER_LAKE_BOUNDS.minX) * scale, (OUTER_LAKE_BOUNDS.maxZ - OUTER_LAKE_BOUNDS.minZ) * scale);
    ctx.fillStyle = 'rgba(234, 88, 12, 0.28)';
    ctx.fillRect(toX(-560), toY(-240), 110 * scale, 120 * scale);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.34)';
    ctx.fillRect(toX(-560), toY(120), 110 * scale, 120 * scale);

    // 2. 主城区陆地
    ctx.fillStyle = '#18263b';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(toX(-MAINLAND_HALF), toY(-MAINLAND_HALF), MAINLAND_HALF * 2 * scale, MAINLAND_HALF * 2 * scale);
    ctx.strokeRect(toX(-MAINLAND_HALF), toY(-MAINLAND_HALF), MAINLAND_HALF * 2 * scale, MAINLAND_HALF * 2 * scale);

    // 黄金沙滩 + 落日爱心栈桥 + 亲海游艇栈道
    ctx.fillStyle = 'rgba(251, 191, 36, 0.42)';
    ctx.fillRect(toX(MAINLAND_HALF), toY(-MAINLAND_HALF), 34 * scale, MAINLAND_HALF * 2 * scale);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(toX(MAINLAND_HALF - 2), toY(-186), 38 * scale, 12 * scale);
    ctx.fillRect(toX(MAINLAND_HALF - 2), toY(117), 56 * scale, 6 * scale);

    // 3. 特色风景地块底色高亮
    const drawZoneBlock = (bx, bz, fill) => {
      ctx.fillStyle = fill;
      ctx.fillRect(toX(bx - 21), toY(bz - 21), 42 * scale, 42 * scale);
    };
    drawZoneBlock(-150, -270, 'rgba(244, 114, 182, 0.42)');
    drawZoneBlock(-90, -270, 'rgba(244, 114, 182, 0.32)');
    drawZoneBlock(-270, 30, 'rgba(251, 146, 60, 0.42)');
    drawZoneBlock(90, -30, 'rgba(56, 189, 248, 0.42)');
    drawZoneBlock(90, 270, 'rgba(52, 211, 153, 0.42)');
    drawZoneBlock(30, 270, 'rgba(52, 211, 153, 0.28)');
    drawZoneBlock(-270, -270, 'rgba(250, 204, 21, 0.42)');
    drawZoneBlock(270, -270, 'rgba(45, 212, 191, 0.42)');
    drawZoneBlock(-270, 270, 'rgba(249, 115, 22, 0.42)');

    // 4. 13×13 主城路网 + 外环自然观景公路
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
    ctx.lineWidth = Math.max(2, 6 * scale);
    ROAD_COORDS.forEach((c) => {
      ctx.beginPath();
      ctx.moveTo(toX(c), toY(-MAINLAND_HALF + 8));
      ctx.lineTo(toX(c), toY(MAINLAND_HALF - 8));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(toX(-MAINLAND_HALF + 8), toY(c));
      ctx.lineTo(toX(MAINLAND_HALF - 8), toY(c));
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.58)';
    ctx.lineWidth = Math.max(2, 5.5 * scale);
    ctx.beginPath();
    ctx.moveTo(toX(-540), toY(-540)); ctx.lineTo(toX(-540), toY(540));
    ctx.moveTo(toX(-540), toY(-540)); ctx.lineTo(toX(360), toY(-540));
    ctx.moveTo(toX(-540), toY(540)); ctx.lineTo(toX(360), toY(540));
    [-180, 0, 180].forEach((cz) => { ctx.moveTo(toX(-540), toY(cz)); ctx.lineTo(toX(-360), toY(cz)); });
    [-180, 0, 180, 360].forEach((cx) => {
      ctx.moveTo(toX(cx), toY(-540)); ctx.lineTo(toX(cx), toY(-360));
      ctx.moveTo(toX(cx), toY(360)); ctx.lineTo(toX(cx), toY(540));
    });
    ctx.stroke();

    // 5. 晴空跨海大桥
    ctx.fillStyle = '#334155';
    ctx.fillRect(toX(BRIDGE_CONFIG.startX), toY(-BRIDGE_CONFIG.halfWidth), (BRIDGE_CONFIG.endX - BRIDGE_CONFIG.startX) * scale, BRIDGE_CONFIG.halfWidth * 2 * scale);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toX(BRIDGE_CONFIG.startX), toY(0));
    ctx.lineTo(toX(BRIDGE_CONFIG.endX), toY(0));
    ctx.stroke();

    // 6. 海湾星月岛陆地 + 岛内路网
    ctx.fillStyle = '#1e3548';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.fillRect(
      toX(ISLAND_BOUNDS.minX),
      toY(ISLAND_BOUNDS.minZ),
      (ISLAND_BOUNDS.maxX - ISLAND_BOUNDS.minX) * scale,
      (ISLAND_BOUNDS.maxZ - ISLAND_BOUNDS.minZ) * scale
    );
    ctx.strokeRect(
      toX(ISLAND_BOUNDS.minX),
      toY(ISLAND_BOUNDS.minZ),
      (ISLAND_BOUNDS.maxX - ISLAND_BOUNDS.minX) * scale,
      (ISLAND_BOUNDS.maxZ - ISLAND_BOUNDS.minZ) * scale
    );
    drawZoneBlock(570, -30, 'rgba(96, 165, 250, 0.45)');

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.4)';
    ctx.lineWidth = Math.max(1.8, 5 * scale);
    ISLAND_X_COORDS.forEach((ix) => {
      ctx.beginPath();
      ctx.moveTo(toX(ix), toY(ISLAND_BOUNDS.minZ + 6));
      ctx.lineTo(toX(ix), toY(ISLAND_BOUNDS.maxZ - 6));
      ctx.stroke();
    });
    ISLAND_Z_COORDS.forEach((iz) => {
      ctx.beginPath();
      ctx.moveTo(toX(ISLAND_BOUNDS.minX + 6), toY(iz));
      ctx.lineTo(toX(ISLAND_BOUNDS.maxX - 6), toY(iz));
      ctx.stroke();
    });

    // 7. 片区大标题水印
    ctx.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.48)';
    ctx.textAlign = 'center';
    ctx.fillText('晴空主城区 · 13×13', toX(-60), toY(-336));
    ctx.fillText('黄金海岸', toX(392), toY(-336));
    ctx.fillText('跨海大桥', toX(450), toY(-18));
    ctx.fillText('海湾星月岛', toX(600), toY(-150));
    ctx.fillStyle = 'rgba(110, 231, 183, 0.68)';
    ctx.fillText('西岭红枫花海', toX(-465), toY(-28));
    ctx.fillText('北岭云杉星空带', toX(0), toY(-485));
    ctx.fillText('南山镜面大湖 · 露营带', toX(30), toY(458));

    // 8. 导航路线（如有激活导航或订单目标）
    const refPos = this.isWalking ? this.camera.position : this.playerRig.position;
    const navTarget = this._getCurrentNavTarget();
    if (navTarget) {
      const route = computeRoadRoute(refPos.x, refPos.z, navTarget.x, navTarget.z);
      if (route.length > 1) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.2;
        ctx.lineJoin = 'round';
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        route.forEach((pt, idx) => {
          const px = toX(pt.x);
          const py = toY(pt.z);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 9. 绘制可点击标记点并记录命中区域
    this.worldMapHitPins = [];
    const drawPin = (item, tab, color, radius, showLabel) => {
      const cx = toX(item.x);
      const cy = toY(item.z);
      const isSel = this.worldMapSelected && this.worldMapSelected.id === item.id;
      this.worldMapHitPins.push({ item, tab, cx, cy });

      if (isSel) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, isSel ? radius + 2 : radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (showLabel || isSel) {
        const shortName = item.name.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').slice(0, 7);
        ctx.font = isSel
          ? '700 12px "PingFang SC", "Microsoft YaHei", sans-serif'
          : '600 11px "PingFang SC", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(shortName).width;
        const bx = cx - tw * 0.5 - 5;
        const by = cy - radius - 21;
        ctx.fillStyle = isSel ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(bx, by, tw + 10, 16);
        ctx.fillStyle = isSel ? '#ffffff' : '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.fillText(shortName, cx, by + 12);
      }
    };

    // 充电站（绿色小点）
    this._getWorldMapItems('charge').forEach((c) => drawPin(c, 'charge', '#34d399', 5, this.worldMapTab === 'charge'));
    // 房产（金色点，当前自己家单独置顶高亮标注）
    const houseItems = this._getWorldMapItems('houses');
    let myHomeItem = null;
    houseItems.forEach((h) => {
      if (h.id === this.state.equippedHouse) {
        myHomeItem = h;
      } else {
        drawPin(h, 'houses', '#fbbf24', 6, this.worldMapTab === 'houses');
      }
    });
    // 地标（仅在切换到地标页签时全量标出，避免遮挡风景点）
    if (this.worldMapTab === 'landmarks') {
      this._getWorldMapItems('landmarks').forEach((lm) => drawPin(lm, 'landmarks', '#f59e0b', 5.5, false));
    }
    // 8 大风景打卡点（始终醒目显示，点击即选中）
    this._getWorldMapItems('scenic').forEach((s) => drawPin(s, 'scenic', s.color || '#f472b6', 7.5, true));

    // 始终置顶醒目标注「我的家」（任意页签打开大地图都能一眼找到）
    if (myHomeItem) {
      const hx = toX(myHomeItem.x);
      const hy = toY(myHomeItem.z);
      const isSel = this.worldMapSelected && this.worldMapSelected.id === myHomeItem.id;
      this.worldMapHitPins.push({ item: myHomeItem, tab: 'houses', cx: hx, cy: hy });

      ctx.beginPath();
      ctx.arc(hx, hy, isSel ? 16 : 13.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = isSel ? 2.4 : 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hx, hy, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 图标内白色小房子
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(hx, hy - 4.2);
      ctx.lineTo(hx - 4.4, hy + 0.2);
      ctx.lineTo(hx + 4.4, hy + 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(hx - 2.8, hy + 0.2, 5.6, 3.6);

      const label = '我的家';
      ctx.font = '800 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(label).width;
      const bx = hx - tw * 0.5 - 7;
      const by = hy - 31;
      ctx.fillStyle = 'rgba(180, 83, 9, 0.95)';
      ctx.fillRect(bx, by, tw + 14, 19);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, tw + 14, 19);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(label, hx, by + 13.5);
    }

    // 10. 玩家当前位置箭头
    const px = toX(refPos.x);
    const py = toY(refPos.z);
    const yaw = this.isWalking ? this.walkYaw : this.playerRig.rotation.y;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-yaw);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  _drawMinimap() {
    const useMobileGps = this._isMobileHud() && !this._mobilePhoneOpen;
    if (!useMobileGps && this.currentPhoneTab !== 'dispatch') return;
    const canvas = useMobileGps ? this._hotDom.mobileMinimapCanvas : this._hotDom.minimapCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.clientWidth || 224;
    const ch = canvas.clientHeight || (useMobileGps ? 128 : 148);
    const w = 224;
    const h = Math.max(96, Math.round((w * ch) / Math.max(1, cw)));
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    const targetBw = Math.max(224, Math.round(cw * pr));
    const targetBh = Math.max(96, Math.round(ch * pr));
    if (Math.abs(canvas.width - targetBw) > 2 || Math.abs(canvas.height - targetBh) > 2) {
      canvas.width = targetBw;
      canvas.height = targetBh;
    }
    const dprX = canvas.width / w;
    const dprY = canvas.height / h;
    const nowSec = performance.now() * 0.001;

    ctx.save();
    ctx.setTransform(dprX, 0, 0, dprY, 0, 0);

    // 外围生态绿带底色（告别单调灰底与无限延伸的网格线）
    ctx.fillStyle = '#e4efe7';
    ctx.fillRect(0, 0, w, h);

    // 轻点地图在「街区近景 (0.38)」与「全城鸟瞰 (0.16)」间切换（适配 1,048m 跨海大地图）
    const scale = this.minimapWide ? 0.16 : 0.38;
    const scaleTagEl = this._hotDom.minimapScaleTag;
    const scaleLabel = this.minimapWide ? '全城' : '近景';
    if (scaleTagEl && this._lastHudVals.scaleLabel !== scaleLabel) {
      scaleTagEl.textContent = scaleLabel;
      this._lastHudVals.scaleLabel = scaleLabel;
    }

    const cx = w / 2;
    const cy = h / 2;
    const px = this.playerRig.position.x;
    const pz = this.playerRig.position.z;
    const toX = (wx) => cx + (wx - px) * scale;
    const toY = (wz) => cy + (wz - pz) * scale;

    // 1. 晴空市主城区陆地范围 [-374..374]
    const landX = toX(-MAINLAND_HALF);
    const landY = toY(-MAINLAND_HALF);
    const landSize = MAINLAND_HALF * 2 * scale;
    ctx.fillStyle = '#f3f5f8';
    ctx.fillRect(landX, landY, landSize, landSize);

    // 1.5 南环翡翠大湖水域
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(
      toX(OUTER_LAKE_BOUNDS.minX),
      toY(OUTER_LAKE_BOUNDS.minZ),
      (OUTER_LAKE_BOUNDS.maxX - OUTER_LAKE_BOUNDS.minX) * scale,
      (OUTER_LAKE_BOUNDS.maxZ - OUTER_LAKE_BOUNDS.minZ) * scale
    );

    // 2. 东岸金色沙滩 + 辽阔蔚蓝大海
    const beachX = toX(MAINLAND_HALF);
    const beachW = 28 * scale;
    ctx.fillStyle = '#f6e7c1';
    ctx.fillRect(beachX, 0, beachW, h);

    const seaX = beachX + beachW;
    if (seaX < w) {
      const seaGrad = ctx.createLinearGradient(seaX, 0, Math.max(seaX + 40, w), 0);
      seaGrad.addColorStop(0, '#a5defa');
      seaGrad.addColorStop(1, '#7cc8f2');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(seaX, 0, w - seaX + 4, h);

      // 海面柔和水波纹高光线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.lineWidth = 1;
      for (let wy = 16; wy < h; wy += 24) {
        const wx0 = seaX + 10 + ((wy * 7) % 14);
        if (wx0 < w - 8) {
          ctx.beginPath();
          ctx.moveTo(wx0, wy);
          ctx.quadraticCurveTo(wx0 + 7, wy - 2.5, wx0 + 14, wy);
          ctx.stroke();
        }
      }
    }

    // 2.5 离岸新片区「海湾星月岛」金色沙滩与绿地
    const islSandX = toX(ISLAND_BOUNDS.minX - 10);
    const islSandY = toY(ISLAND_BOUNDS.minZ - 10);
    const islSandW = (ISLAND_BOUNDS.maxX - ISLAND_BOUNDS.minX + 20) * scale;
    const islSandH = (ISLAND_BOUNDS.maxZ - ISLAND_BOUNDS.minZ + 20) * scale;
    if (islSandX + islSandW > -4 && islSandX < w + 4) {
      ctx.fillStyle = '#f6e7c1';
      ctx.fillRect(islSandX, islSandY, islSandW, islSandH);
      ctx.fillStyle = '#dcf5e2';
      ctx.fillRect(
        toX(ISLAND_BOUNDS.minX),
        toY(ISLAND_BOUNDS.minZ),
        (ISLAND_BOUNDS.maxX - ISLAND_BOUNDS.minX) * scale,
        (ISLAND_BOUNDS.maxZ - ISLAND_BOUNDS.minZ) * scale
      );
    }

    // 3. 144 个主城街坊建筑基底 + 6 座生态公园 + 体育中心
    const blockCenters = BLOCK_CENTERS;
    const halfBlk = 21 * scale;
    const blkSize = halfBlk * 2;
    for (let i = 0; i < blockCenters.length; i++) {
      const bx = blockCenters[i];
      const sx = toX(bx) - halfBlk;
      if (sx + blkSize < -4 || sx > w + 4) continue;
      for (let j = 0; j < blockCenters.length; j++) {
        const bz = blockCenters[j];
        const sy = toY(bz) - halfBlk;
        if (sy + blkSize < -4 || sy > h + 4) continue;

        const isPark =
          (bx === 30 && bz === 30) ||
          (bx === -30 && bz === 30) ||
          (bx === -150 && bz === -30) ||
          (bx === 90 && bz === -90) ||
          (bx === -90 && bz === -270) ||
          (bx === 90 && bz === 270) ||
          (bx === -270 && bz === -270) ||
          (bx === 270 && bz === -270) ||
          (bx === -270 && bz === 270);
        const isStadium = bx === -150 && bz === 150;
        const isCBD = Math.abs(bx) <= 45 && Math.abs(bz) <= 45;

        if (isPark) {
          ctx.fillStyle = '#c4ebd0';
          ctx.fillRect(sx, sy, blkSize, blkSize);
          ctx.fillStyle = '#8ad8fa';
          ctx.beginPath();
          ctx.arc(sx + halfBlk, sy + halfBlk, Math.max(2.0, 5.2 * scale), 0, Math.PI * 2);
          ctx.fill();
        } else if (isStadium) {
          ctx.fillStyle = '#e4e9f0';
          ctx.fillRect(sx, sy, blkSize, blkSize);
          ctx.fillStyle = '#e89b8d';
          ctx.beginPath();
          ctx.arc(sx + halfBlk, sy + halfBlk, Math.max(3.2, 13 * scale), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#86efac';
          ctx.beginPath();
          ctx.arc(sx + halfBlk, sy + halfBlk, Math.max(2.0, 8.5 * scale), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isCBD ? '#dde5ef' : '#e6ebf2';
          ctx.fillRect(sx, sy, blkSize, blkSize);
        }
      }
    }

    // 4. 严格限定在城区范围内的双层导航地图风道路网（主城 13×13 + 跨海大桥 + 星月岛 3×5）
    const rMinX = toX(-366);
    const rMaxX = toX(366);
    const rMinY = toY(-366);
    const rMaxY = toY(366);
    const outerW = this.minimapWide ? 3.2 : 5.8;
    const innerW = this.minimapWide ? 1.9 : 4.2;
    const mainW = this.minimapWide ? 2.6 : 5.2;

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d2dce7';
    ctx.lineWidth = outerW;
    ROAD_COORDS.forEach((c) => {
      const sx = toX(c);
      const sz = toY(c);
      ctx.beginPath();
      ctx.moveTo(sx, rMinY);
      ctx.lineTo(sx, rMaxY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rMinX, sz);
      ctx.lineTo(rMaxX, sz);
      ctx.stroke();
    });

    // 外环自然风景带道路
    ctx.strokeStyle = '#c4e3d2';
    ctx.lineWidth = mainW;
    ctx.beginPath();
    ctx.moveTo(toX(-540), toY(-540)); ctx.lineTo(toX(-540), toY(540));
    ctx.moveTo(toX(-540), toY(-540)); ctx.lineTo(toX(360), toY(-540));
    ctx.moveTo(toX(-540), toY(540)); ctx.lineTo(toX(360), toY(540));
    [-180, 0, 180].forEach((cz) => { ctx.moveTo(toX(-540), toY(cz)); ctx.lineTo(toX(-360), toY(cz)); });
    [-180, 0, 180, 360].forEach((cx) => {
      ctx.moveTo(toX(cx), toY(-540)); ctx.lineTo(toX(cx), toY(-360));
      ctx.moveTo(toX(cx), toY(360)); ctx.lineTo(toX(cx), toY(540));
    });
    ctx.stroke();

    // 跨海大桥 + 星月岛路网底框
    const bridgeY = toY(BRIDGE_CONFIG.z);
    ctx.beginPath();
    ctx.moveTo(toX(BRIDGE_CONFIG.startX), bridgeY);
    ctx.lineTo(toX(BRIDGE_CONFIG.endX), bridgeY);
    ctx.stroke();
    ISLAND_X_COORDS.forEach((ix) => {
      ctx.beginPath();
      ctx.moveTo(toX(ix), toY(-124));
      ctx.lineTo(toX(ix), toY(124));
      ctx.stroke();
    });
    ISLAND_Z_COORDS.forEach((iz) => {
      ctx.beginPath();
      ctx.moveTo(toX(536), toY(iz));
      ctx.lineTo(toX(664), toY(iz));
      ctx.stroke();
    });

    ROAD_COORDS.forEach((c) => {
      const isMain = c === 0 || c === -60 || c === 60 || c === 360 || c === -360;
      const sx = toX(c);
      const sz = toY(c);
      ctx.strokeStyle = isMain ? '#fef6dc' : '#ffffff';
      ctx.lineWidth = isMain ? mainW : innerW;
      ctx.beginPath();
      ctx.moveTo(sx, rMinY);
      ctx.lineTo(sx, rMaxY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rMinX, sz);
      ctx.lineTo(rMaxX, sz);
      ctx.stroke();
    });

    // 跨海大桥暖金色高亮主干道 + 星月岛滨海白路
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = mainW;
    ctx.beginPath();
    ctx.moveTo(toX(BRIDGE_CONFIG.startX), bridgeY);
    ctx.lineTo(toX(BRIDGE_CONFIG.endX), bridgeY);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = innerW;
    ISLAND_X_COORDS.forEach((ix) => {
      ctx.beginPath();
      ctx.moveTo(toX(ix), toY(-124));
      ctx.lineTo(toX(ix), toY(124));
      ctx.stroke();
    });
    ISLAND_Z_COORDS.forEach((iz) => {
      ctx.beginPath();
      ctx.moveTo(toX(536), toY(iz));
      ctx.lineTo(toX(664), toY(iz));
      ctx.stroke();
    });

    // 4.5 标注玩家当前居所（醒目金色「家」徽章 + 出界贴边方向指引）与近景特色商铺点
    const homeLoc = HOUSE_LOCATIONS.find((hl) => hl.id === this.state.equippedHouse) || HOUSE_LOCATIONS[0];
    if (homeLoc) {
      const hx = toX(homeLoc.x);
      const hy = toY(homeLoc.z);
      const inView = hx > 8 && hx < w - 8 && hy > 8 && hy < h - 8;
      if (inView) {
        const hpulse = 8.5 + Math.sin(nowSec * 3.4) * 1.6;
        ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
        ctx.beginPath();
        ctx.arc(hx, hy, hpulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(hx, hy - 3.1);
        ctx.lineTo(hx - 3.2, hy + 0.3);
        ctx.lineTo(hx + 3.2, hy + 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(hx - 2.0, hy + 0.3, 4.0, 2.6);

        ctx.font = '800 9.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        const label = '家';
        const lw = 16;
        const lx = Math.max(2, Math.min(w - lw - 2, hx - lw * 0.5));
        const ly = Math.max(2, hy - 19);
        ctx.fillStyle = 'rgba(180, 83, 9, 0.94)';
        ctx.fillRect(lx, ly, lw, 12);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(lx, ly, lw, 12);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(label, lx + lw * 0.5, ly + 9.2);
      } else {
        // 家在小地图视野外时，在边缘贴边显示方向小标
        const cx = w * 0.5;
        const cy = h * 0.5;
        const dx = hx - cx;
        const dy = hy - cy;
        const pad = 12;
        const scaleEdge = Math.min(
          (cx - pad) / Math.max(0.001, Math.abs(dx)),
          (cy - pad) / Math.max(0.001, Math.abs(dy))
        );
        const ex = cx + dx * scaleEdge;
        const ey = cy + dy * scaleEdge;
        ctx.fillStyle = 'rgba(180, 83, 9, 0.92)';
        ctx.beginPath();
        ctx.arc(ex, ey, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 9px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('家', ex, ey + 3.2);
      }
    }
    if (!this.minimapWide && this.world?.shops) {
      for (const sp of this.world.shops) {
        if (sp.kind !== 'lottery' && sp.kind !== 'breakfast' && sp.kind !== 'coffee') continue;
        const sx = toX(sp.x);
        const sy = toY(sp.z);
        if (sx < -6 || sx > w + 6 || sy < -6 || sy > h + 6) continue;
        ctx.fillStyle = sp.kind === 'lottery' ? '#ef4444' : sp.kind === 'breakfast' ? '#f97316' : '#78350f';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. 柔和渐变热力爆单雷达（替代生硬粉红圈）
    if (this.surgeLandmark) {
      const hx = toX(this.surgeLandmark.x);
      const hz = toY(this.surgeLandmark.z);
      const baseR = this.minimapWide ? 14 : 22;
      const pulse = baseR + Math.sin(nowSec * 3.2) * 3;
      const heatGrad = ctx.createRadialGradient(hx, hz, 2, hx, hz, pulse);
      heatGrad.addColorStop(0, 'rgba(248, 109, 75, 0.36)');
      heatGrad.addColorStop(0.55, 'rgba(248, 109, 75, 0.16)');
      heatGrad.addColorStop(1, 'rgba(248, 109, 75, 0)');
      ctx.fillStyle = heatGrad;
      ctx.beginPath();
      ctx.arc(hx, hz, pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. 精致白边翡翠绿圆形充电站徽章（带闪电标，替代生硬绿方块）
    CHARGING_STATIONS.forEach((st) => {
      const sx = toX(st.x);
      const sz = toY(st.z);
      if (sx > -10 && sx < w + 10 && sz > -10 && sz < h + 10) {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(sx, sz, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // 迷你白色闪电图标
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(sx + 0.6, sz - 2.6);
        ctx.lineTo(sx - 1.8, sz + 0.3);
        ctx.lineTo(sx - 0.1, sz + 0.3);
        ctx.lineTo(sx - 0.8, sz + 2.7);
        ctx.lineTo(sx + 1.8, sz - 0.3);
        ctx.lineTo(sx + 0.1, sz - 0.3);
        ctx.closePath();
        ctx.fill();
      }
    });

    const activeNavTarget = this._getCurrentNavTarget();
    const isFreeNav = !this.activeOrder && !!this.freeNavTarget;
    const routeTarget =
      activeNavTarget ||
      (this.orderPhase === 'offer' && this.offerPool.length > 0
        ? this.offerPool[0].pickup
        : null);
    const turnHintEl = this._hotDom.minimapTurnHint;
    const freeBanner = this._hotDom.freeNavBanner;

    if (routeTarget) {
      const routePts = computeRoadRoute(px, pz, routeTarget.x, routeTarget.z);
      const bay = computeCurbStopPos(routeTarget.x, routeTarget.z);
      const bayDist = Math.hypot(bay.x - px, bay.z - pz);

      if (activeNavTarget) {
        this.currentTurnHint = this._computeTurnInstruction(px, pz, routePts, bayDist);
        if (turnHintEl) {
          turnHintEl.textContent = this.currentTurnHint;
          turnHintEl.classList.remove('hidden');
        }
        if (this._hotDom.mgpsTurn) {
          this._hotDom.mgpsTurn.textContent = this.currentTurnHint;
          this._hotDom.mgpsTurn.classList.remove('hidden');
        }
      } else {
        this.currentTurnHint = '';
        if (turnHintEl) turnHintEl.classList.add('hidden');
        this._hotDom.mgpsTurn?.classList.add('hidden');
      }

      if (freeBanner) {
        if (isFreeNav) {
          freeBanner.classList.remove('hidden');
          const nameStr = this.freeNavTarget.name || '目的地';
          if (this._hotDom.freeNavName && this._hotDom.freeNavName.textContent !== nameStr) {
            this._hotDom.freeNavName.textContent = nameStr;
          }
          const distStr = bayDist < 18 ? '已接近' : `${Math.round(bayDist)}m`;
          if (this._hotDom.freeNavDist && this._hotDom.freeNavDist.textContent !== distStr) {
            this._hotDom.freeNavDist.textContent = distStr;
          }
          if (this._hotDom.mtripDest && this._hotDom.mtripDest.textContent !== nameStr) {
            this._hotDom.mtripDest.textContent = nameStr;
          }
          if (this._hotDom.mtripDist && this._hotDom.mtripDist.textContent !== distStr) {
            this._hotDom.mtripDist.textContent = distStr;
          }
        } else {
          freeBanner.classList.add('hidden');
        }
      }

      const isDropoffLeg =
        this.orderPhase === 'to_dropoff' ||
        (this.orderPhase === 'to_carpool' && this.activeOrder?.activeTarget?.action === 'dropoff');
      const routeColor = isFreeNav ? '#0ea5e9' : isDropoffLeg ? '#f86d4b' : '#10b981';
      const routeBorder = isFreeNav ? '#0369a1' : isDropoffLeg ? '#c2410c' : '#047857';

      const traceRoute = () => {
        ctx.beginPath();
        routePts.forEach((pt, idx) => {
          const sx = toX(pt.x);
          const sz = toY(pt.z);
          if (idx === 0) ctx.moveTo(sx, sz);
          else ctx.lineTo(sx, sz);
        });
      };

      // 导航路线：深色描边 + 高亮主色带 + 动态流动虚线箭头
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      traceRoute();
      ctx.strokeStyle = routeBorder;
      ctx.lineWidth = 5.4;
      ctx.stroke();

      traceRoute();
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = 3.6;
      ctx.stroke();

      traceRoute();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 7]);
      ctx.lineDashOffset = -(nowSec * 18);
      ctx.stroke();
      ctx.restore();

      if (this.orderPhase === 'to_carpool' && this.activeOrder?.activeTarget) {
        const curT = this.activeOrder.activeTarget;
        this._getCarpoolStops().forEach((s) => {
          if (s.legId === curT.legId && s.action === curT.action) return;
          const sBay = computeCurbStopPos(s.landmark.x, s.landmark.z);
          const sx = THREE.MathUtils.clamp(toX(sBay.x), 7, w - 7);
          const sz = THREE.MathUtils.clamp(toY(sBay.z), 7, h - 7);
          ctx.fillStyle = s.action === 'dropoff' ? '#f59e0b' : '#0ea5e9';
          ctx.beginPath();
          ctx.arc(sx, sz, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        });
      }

      // 目的地呼吸光圈 + 精致导航圆标
      const tx = THREE.MathUtils.clamp(toX(bay.x), 8, w - 8);
      const tz = THREE.MathUtils.clamp(toY(bay.z), 8, h - 8);
      const pinPulse = 6.5 + Math.sin(nowSec * 4.2) * 2.2;
      ctx.fillStyle = isFreeNav
        ? 'rgba(14, 165, 233, 0.28)'
        : isDropoffLeg
          ? 'rgba(248, 109, 75, 0.25)'
          : 'rgba(16, 185, 129, 0.25)';
      ctx.beginPath();
      ctx.arc(tx, tz, pinPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = routeColor;
      ctx.beginPath();
      ctx.arc(tx, tz, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx, tz, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.currentTurnHint = '';
      if (turnHintEl) turnHintEl.classList.add('hidden');
      this._hotDom.mgpsTurn?.classList.add('hidden');
      if (freeBanner) freeBanner.classList.add('hidden');
    }

    // 7. 导航地图同款蓝色导航车标（带前方视野扇形光锥 + 白色描边）
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-this.playerRig.rotation.y);

    const coneGrad = ctx.createRadialGradient(0, 0, 2, 0, -14, 22);
    coneGrad.addColorStop(0, 'rgba(37, 99, 235, 0.34)');
    coneGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(0, -5.6);
    ctx.lineTo(4.4, 4.4);
    ctx.lineTo(0, 2.2);
    ctx.lineTo(-4.4, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();

    let nearest = LANDMARKS[0];
    let bestD = Infinity;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(lm.x - px, lm.z - pz);
      if (d < bestD) {
        bestD = d;
        nearest = lm;
      }
    }
    if (this._hotDom.minimapZone && this._lastHudVals.minimapZone !== nearest.zone) {
      this._hotDom.minimapZone.textContent = nearest.zone;
      this._lastHudVals.minimapZone = nearest.zone;
    }
    if (this._hotDom.mgpsZone && this._hotDom.mgpsZone.textContent !== nearest.zone) {
      this._hotDom.mgpsZone.textContent = nearest.zone;
    }
  }

  _loop(now) {
    if (document.hidden) {
      this._rafId = null;
      this.lastTime = now;
      return;
    }
    const rawDt = (now - this.lastTime) / 1000;
    const dt = Math.min(0.05, rawDt);
    this.lastTime = now;

    // 低配机自动帧率守护：高清模式下若连续 2.8 秒平均低于 28fps 自动降级流畅模式
    if (this.qualityHigh && rawDt > 0.036 && rawDt < 0.5) {
      this._lowFpsAccum = (this._lowFpsAccum || 0) + rawDt;
      if (this._lowFpsAccum >= 2.8) {
        this._lowFpsAccum = 0;
        this.qualityHigh = false;
        this._applyGraphicsQuality(true);
        this._showToast('检测到帧率偏低，已自动切换至流畅省电模式');
      }
    } else if (rawDt < 0.032) {
      this._lowFpsAccum = Math.max(0, (this._lowFpsAccum || 0) - rawDt * 0.5);
    }

    this.camera.getWorldDirection(this._tmpCamDir);
    const dirLen = Math.hypot(this._tmpCamDir.x, this._tmpCamDir.z);
    if (dirLen > 1e-4) {
      this._tmpCamFwd.x = this._tmpCamDir.x / dirLen;
      this._tmpCamFwd.z = this._tmpCamDir.z / dirLen;
    }
    const worldCamFwd = this.isPhotoMode || this.onTitleScreen ? null : this._tmpCamFwd;

    if (this.onTitleScreen) {
      this.world.update(dt, this.playerRig.position, false, null);
      this._updateTitleShowcaseCamera(dt);
    } else if (this.isInJail) {
      this._updateJail(dt);
      this.world.updateJail?.(dt);
    } else if (this.isInHome) {
      this._updateHome(dt);
      this.world.updateHome?.(dt);
      if (this.world.homeHasLiveOutside) {
        this.world.update(dt, this.camera.position, false, worldCamFwd);
      }
    } else if (this.isWalking) {
      this._updateWalking(dt);
      this.world.update(dt, this.camera.position, false, worldCamFwd);
    } else {
      this._updateDriving(dt);
      this._updateOrdersAndNav(dt);
      this.world.update(dt, this.playerRig.position, this.isCharging, worldCamFwd);
    }

    const modalOpen = this._isModalOpen();
    if (this.isPhotoMode && (modalOpen || this.isInJail || this.onTitleScreen)) {
      this._togglePhotoMode(false);
    }
    const showroomOpen = Boolean(
      this.showroom && this._hotDom.showroomModal && !this._hotDom.showroomModal.classList.contains('hidden')
    );

    // 小地图降频重绘（流畅模式 ~8fps，高清 ~15fps，标题页/室内/弹窗/手机折叠/拍摄模式时跳过）
    const minimapInterval = this.qualityHigh ? 65 : 130;
    const phoneEl = this._hotDom.phoneEl;
    if (
      !this.isPhotoMode &&
      !this.onTitleScreen &&
      !this.isInHome &&
      !this.isInJail &&
      !modalOpen &&
      (this._isMobileHud() || !phoneEl || !phoneEl.classList.contains('is-folded')) &&
      now - (this._lastMinimapTime || 0) >= minimapInterval
    ) {
      this._lastMinimapTime = now;
      this._drawMinimap();
    }

    if (showroomOpen) {
      // 3D 展厅开启时暂停主世界 WebGL 渲染，消除双画布叠加开销与发热
      this.showroom.update(dt);
    } else {
      if (this.renderer.shadowMap.enabled) {
        const fastShadow = this.cameraMode === 'chase' || this.isWalking || this.onTitleScreen;
        const shadowMinInterval = this.isMobile ? (fastShadow ? 65 : 115) : (fastShadow ? 45 : 85);
        const worldDirty = this.world.consumeShadowDirty?.() || false;
        const movingChase = (Math.abs(this.speed || 0) > 0.4 && this.cameraMode === 'chase') || this.isWalking || this.onTitleScreen;
        if ((worldDirty || movingChase) && (now - (this._lastShadowUpdate || 0) >= shadowMinInterval)) {
          this.renderer.shadowMap.needsUpdate = true;
          this._lastShadowUpdate = now;
        }
      }
      this.renderer.render(this.scene, this.camera);
    }
    this._rafId = requestAnimationFrame(this._loop);
  }

  // ===== 极简拍摄模式：隐藏全部 HUD 按键，保持原人物/驾驶视角，仅留拍照与退出 =====
  _initPhotoMode() {
    this.isPhotoMode = false;
    const openPhoto = (e) => {
      e?.currentTarget?.blur?.();
      document.getElementById('top-more-drawer')?.classList.add('hidden');
      this._togglePhotoMode(true);
    };
    document.getElementById('btn-photo-mode')?.addEventListener('click', openPhoto);
    document.getElementById('btn-walk-photo')?.addEventListener('click', openPhoto);
    document.getElementById('btn-home-photo')?.addEventListener('click', openPhoto);
    document.getElementById('btn-photo-exit')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._togglePhotoMode(false);
    });
    document.getElementById('btn-photo-snap')?.addEventListener('click', (e) => {
      e.currentTarget?.blur?.();
      this._capturePhotoPng();
    });
  }

  _togglePhotoMode(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.isPhotoMode;
    if (next === this.isPhotoMode) return;
    this.isPhotoMode = next;
    document.body.classList.toggle('photo-mode', next);
    document.getElementById('photo-mode-bar')?.classList.toggle('hidden', !next);
  }

  _capturePhotoPng() {
    if (!this.renderer || !this.scene || !this.camera) return;
    const flash = document.getElementById('photo-flash');
    if (flash) {
      flash.classList.add('is-flashing');
      setTimeout(() => flash.classList.remove('is-flashing'), 60);
    }
    const prevW = window.innerWidth;
    const prevH = window.innerHeight;
    const prevPR = this.renderer.getPixelRatio();
    const prevAspect = this.camera.aspect;
    try {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(1920, 1080, false);
      this.camera.aspect = 1920 / 1080;
      this.camera.updateProjectionMatrix();
      if (this.renderer.shadowMap.enabled) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      this.renderer.render(this.scene, this.camera);
      const dataUrl = this.renderer.domElement.toDataURL('image/png');
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `晴空市实机截图_${stamp}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      this.renderer.setPixelRatio(prevPR);
      this.renderer.setSize(prevW, prevH, false);
      this.camera.aspect = prevAspect;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
    }
  }
}

new NextStopHomeGame();
