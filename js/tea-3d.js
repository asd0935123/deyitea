import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * =========================================================================
 *  Blender 外部 .glb 模型預留替換設定表（Model Config & GLTF Slot Registry）
 * =========================================================================
 *  目前所有模型皆以 Three.js 基礎幾何體 + MeshToonMaterial 賽璐璐描邊手工組裝。
 *  日後若您從 Blender 匯出 .glb 模型，只需將檔案放入 assets/models/，
 *  並將下方對應鍵值從 null 改為檔案路徑（例如 'assets/models/tea-bush.glb'），
 *  本模組會透過 GLTFLoader 自動載入，並套用相同的繪本賽璐璐色階與描邊輪廓。
 */
const GLB_MODEL_PATHS = {
  teaBush: null,
  teaBud: null,
  canopyRack: null,
  bambooTray: null,   // 竹編浪菁筒（滾籠），e.g. 'assets/models/bamboo-drum.glb'
  rotaryDrum: null,
  rollingMachine: null,
  roastingBasket: null, // 甲種不鏽鋼履帶式熱風乾燥機，e.g. 'assets/models/hot-air-dryer.glb'
  teaTray: null
};

/**
 * =========================================================================
 *  外部實錄製茶音效替換設定表（Audio Clip Slot Registry）
 * =========================================================================
 *  目前所有音效皆透過 Web Audio API 即時合成，隨手勢速度與溫度即時變化。
 *  日後若您有茶園／茶廠實地錄音檔（.mp3 / .wav），只需放入 assets/audio/
 *  並將下方對應鍵值從 null 改為路徑（例如 'assets/audio/drum-tumble.mp3'），
 *  引擎即會自動載入替換預設擬音。
 */
const AUDIO_CLIP_PATHS = {
  pluckSnap: null,     // e.g. 'assets/audio/pluck-snap.mp3'
  basketRustle: null,  // e.g. 'assets/audio/basket-rustle.mp3'
  tarpRustle: null,    // e.g. 'assets/audio/tarp-rustle.mp3'
  shakeToss: null,     // e.g. 'assets/audio/shake-toss.mp3'（竹編浪菁筒慢轉翻滾聲）
  leafSettle: null,    // e.g. 'assets/audio/leaf-settle.mp3'（浪菁葉片翻落聲）
  drumTumble: null,    // e.g. 'assets/audio/drum-tumble.mp3'
  clothKnead: null,    // e.g. 'assets/audio/cloth-knead.mp3'
  charcoalRoast: null, // e.g. 'assets/audio/dryer-blower.mp3'（甲種熱風乾燥機鼓風聲）
  teaPour: null        // e.g. 'assets/audio/tea-pour.mp3'
};

/**
 * 貼近台灣杉林溪 / 鹿谷茶廠真實製程的 6 道製茶工序 + 品茗結局
 * （對應網站高山茶製程：1 採菁 2 萎凋 3 浪菁 4 殺菁 5 揉捻 6 乾燥）
 */
const STEPS = [
  {
    id: 'pluck',
    shortTitle: '採菁',
    badge: '工序 壹 · 茶園手工採菁',
    prompt: '點擊杉林溪高山茶樹頂端鮮綠亮眼的「一心二葉」嫩芽（共 5 株）採進竹簍，老葉留在枝頭繼續養護喔！',
    assistLabel: '輔助採摘一株',
    meterLabel: '採菁進度',
    knowledgeTitle: '01 · 採菁 — 離枝留嫩，只取一心二葉',
    knowledgeBody: '海拔 1,600 公尺杉林溪茶區清晨露水退去後，沿著山坡上生長翠綠的高山茶樹，手工採下頂端「一心二葉」至「一心三葉」鮮嫩茶梢，裝入腰掛式採茶竹簍，保留完整葉脈與果膠質。',
    knowledgeEffect: '只取鮮嫩芽葉不混老梗老葉，茶湯才能維持清澈透亮、喝起來甘醇不苦澀。'
  },
  {
    id: 'wither',
    shortTitle: '萎凋',
    badge: '工序 貳 · 遮雨棚日光萎凋',
    prompt: '左右來回拖曳畫面，拉動遮雨黑網下的「萎凋帆布」左右抖翻茶菁，讓表層水分均勻散失、葉片轉軟！',
    assistLabel: '輔助抖翻一次',
    meterLabel: '日光萎凋進度',
    knowledgeTitle: '02 · 萎凋 — 遮雨棚日光消水，讓茶菁柔軟失水',
    knowledgeBody: '台灣山區午後易起霧降雨，茶廠常在室外萎凋場上方架設半透明防雨浪板與黑色遮陽網；地上鋪放白底藍邊帆布，透過拉動帆布抖翻讓茶菁溫和消水、葉質轉軟，為接下來的浪菁打好底子。',
    knowledgeEffect: '水分由葉梗均勻散失，後續浪菁走水才會順暢清香，不會悶青或帶生水味。'
  },
  {
    id: 'shake',
    shortTitle: '浪菁',
    badge: '工序 參 · 竹編浪菁筒浪菁',
    prompt: '在畫面上「輕柔滑動」轉動台灣茶廠竹編浪菁筒（或按 Space／Enter），每次慢轉翻滾後靜置走水片刻，動靜交替喚醒清雅高山花香（共 4 輪）。',
    assistLabel: '輔助輕浪一輪',
    meterLabel: '浪菁走水進度',
    knowledgeTitle: '03 · 浪菁 — 浪菁筒輕轉翻滾，動靜交替喚醒高山花香',
    knowledgeBody: '茶菁移入室內萎凋後，台灣茶廠多以大型旋轉「竹編浪菁筒」搭配堆疊的竹編笳藶架進行室內萎凋；以慢轉、輕翻、靜置的「動靜交替」節奏促進 15%～25% 輕發酵，保留杉林溪高山茶最珍貴的清雅蘭花香，不刻意重摔葉緣。',
    knowledgeEffect: '溫柔控管浪菁與靜置時間，香氣由青草氣轉為細緻花香，茶湯甘甜不澀。'
  },
  {
    id: 'panfire',
    shortTitle: '殺菁',
    badge: '工序 肆 · 斜傾滾筒高溫殺菁',
    prompt: '左右滑動或點擊台灣斜傾式不鏽鋼殺菁機，帶動滾筒翻炒茶菁並將火力維持在黃金殺菁區！',
    assistLabel: '輔助翻炒一輪',
    meterLabel: '滾筒殺菁進度',
    knowledgeTitle: '04 · 殺菁 — 斜傾滾筒高溫止酵，鎖住鮮甜果膠',
    knowledgeBody: '浪菁後的茶菁進入 260°C～300°C 的台灣斜傾式不鏽鋼滾筒殺菁機（配有溫控電箱），順著旋轉內壁導葉翻落，瞬間破壞氧化酵素停止發酵、散出草菁味，出鍋直接落入前方大笳藶。',
    knowledgeEffect: '決定高山烏龍「青不青、甜不甜」的關鍵分水嶺，鎖住天然清花香。'
  },
  {
    id: 'roll',
    shortTitle: '揉捻',
    badge: '工序 伍 · 四柱平揉機布球團揉',
    prompt: '在畫布上「畫圈轉動」帶動台灣四柱平揉機壓揉白色棉布茶球！觀察右側竹箕裡的茶條如何一步步縮成飽滿半球形顆粒。',
    assistLabel: '輔助平揉一圈',
    meterLabel: '團揉緊結度',
    knowledgeTitle: '05 · 揉捻 — 四柱平揉包布團揉，塑出半球形顆粒',
    knowledgeBody: '將初乾後的茶葉緊緊包入白棉布束成布球，放進台灣茶廠常見的四柱綠色鐵架平揉機壓揉，並反覆「解塊散熱 → 回溫熱揉 → 再包布團揉」，將鬆散條索塑形為緊結飽滿的半球形茶粒。',
    knowledgeEffect: '顆粒愈飽滿緊實，熱水沖下才會逐沖慢慢舒展，連沖六至八沖依然厚實有喉韻。'
  },
  {
    id: 'roast',
    shortTitle: '乾燥',
    badge: '工序 陸 · 甲種熱風乾燥機',
    prompt: '長按「長按熱風乾燥」按鈕（或長按畫布）控溫輸送收乾！停在 60%~78% 完成高山毛茶封乾（含水量 <4%）；續烘至 79%~92% 則模擬挑梗後的進階焙火熟香韻。',
    assistLabel: '一鍵穩溫收乾',
    meterLabel: '乾燥與焙度',
    knowledgeTitle: '06 · 乾燥 — 甲種履帶熱風收乾，含水量 4% 以下封香',
    knowledgeBody: '台灣製茶廠完成團揉後，主要以不鏽鋼「甲種履帶式熱風乾燥機」穩定控溫收乾至含水量 4% 以下，鎖住高山清香成為毛茶；若要做凍頂或精緻重焙烏龍，則於挑梗後再進入進階慢火焙火工序。',
    knowledgeEffect: '含水量確實降到 4% 以下並真空封存，清香與熟香都能長久保存穩定風味。'
  },
  {
    id: 'finale',
    shortTitle: '品茗完成',
    badge: '完成品茗 · 台灣茶席上桌',
    prompt: '左右拖曳台灣茶席可細看茶壺、白瓷品茗杯與賞茶竹則茶乾；亦可隨時點選上方工序重玩或切換看兩種湯色！',
    assistLabel: '切換看另一種湯色',
    meterLabel: '製茶工藝展示',
    knowledgeTitle: '品茗時刻 — 喝之前，您已走完六道台灣茶廠真實工序',
    knowledgeBody: '從杉林溪高山茶樹的手工嫩採、遮雨黑網棚帆布消水、竹編浪菁筒輕轉靜置、斜傾不鏽鋼殺菁、四柱平揉機包布團揉，到甲種熱風乾燥機穩定收乾，每一沖好茶都是台灣製茶師傅經驗與時間的累積。',
    knowledgeEffect: '歡迎預約來德億茶莊鹿谷門市坐下喝杯熱茶，或直接點右側連結帶入詢價表單。'
  }
];

/**
 * 雙結局資料設定（嚴格對齊 PRODUCT.md，絕不捏造價格或認證）
 */
const FINALE_OUTCOMES = {
  light: {
    title: '高山清香風味 · 輕焙完成',
    pillText: '湯色：蜜綠金黃',
    dotClass: 'is-light',
    liquorHex: 0xd8c958,
    desc: '您選擇在輕焙清香區出焙，茶葉完整保留天然高山蘭花香與果膠鮮甜，茶湯蜜綠金黃透亮、入口清雅回甘。',
    recommendTitle: '杉林溪高山茶／清香金萱',
    recommendTail: '（每款四兩 150g 真空裝・NT$ 2,000）',
    ctaText: '預約試茶／詢價杉林溪高山茶 →',
    ctaHref: 'index.html?tea=alpine#order-form'
  },
  roasted: {
    title: '熟香焙火風味 · 慢焙完成',
    pillText: '湯色：琥珀橙金',
    dotClass: 'is-roasted',
    liquorHex: 0xc4762a,
    desc: '您以耐心慢火焙至中度熟香區，轉化出溫潤堅果蜜香與熟果甘甜喉韻，茶湯琥珀橙金、醇厚順口不苦澀。',
    recommendTitle: '凍頂烏龍／精緻重焙烏龍',
    recommendTail: '（每款四兩 150g 真空裝・NT$ 2,000）',
    ctaText: '預約試茶／詢價凍頂烏龍 →',
    ctaHref: 'index.html?tea=dongding#order-form'
  }
};

function createToonGradientMap() {
  const levels = new Uint8Array([92, 152, 212, 255]);
  const tex = new THREE.DataTexture(levels, levels.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 細編台灣傳統竹篾紋理（取代大格棋盤感，用於採茶竹簍、竹編浪菁筒、解塊竹箕）
 */
function createFineBambooStripTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c89b63';
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 8;
  const colW = 24;
  for (let y = 0; y < 256; y += rowH) {
    const rowIdx = Math.floor(y / rowH);
    const tone = rowIdx % 3 === 0 ? '#dfb984' : rowIdx % 2 === 0 ? '#cda067' : '#bf8d52';
    ctx.fillStyle = tone;
    ctx.fillRect(0, y, 256, rowH - 1);

    // Horizontal bamboo seam
    ctx.fillStyle = '#7e5328';
    ctx.fillRect(0, y + rowH - 1, 256, 1);

    // Over-under woven cross strips
    for (let x = (rowIdx % 2) * 12; x < 256; x += colW) {
      ctx.fillStyle = 'rgba(246, 224, 185, 0.25)';
      ctx.fillRect(x, y + 1, 10, rowH - 2);
      ctx.fillStyle = 'rgba(110, 68, 28, 0.35)';
      ctx.fillRect(x + 11, y, 2, rowH);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * 程式繪製台灣高山茶葉脈紋理（主葉脈 + 羽狀側脈 + 鋸齒葉緣感）
 */
function createTeaLeafVeinTexture(baseColor = '#ffffff', midribColor = '#eef7dc', veinColor = 'rgba(235, 246, 210, 0.42)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 256);

  // Left half slightly darker than right half for crisp midrib fold contrast
  ctx.fillStyle = 'rgba(12, 34, 20, 0.08)';
  ctx.fillRect(0, 0, 64, 256);

  // Lateral pinnate veins curving toward leaf tip
  ctx.strokeStyle = veinColor;
  ctx.lineCap = 'round';
  for (let i = 1; i <= 7; i++) {
    const startY = 232 - i * 28;
    const tipY = Math.max(18, startY - 34);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(64, startY);
    ctx.quadraticCurveTo(38, startY - 12, 14, tipY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(64, startY);
    ctx.quadraticCurveTo(90, startY - 12, 114, tipY);
    ctx.stroke();
  }

  // Tapered central midrib
  const grad = ctx.createLinearGradient(64, 256, 64, 6);
  grad.addColorStop(0, midribColor);
  grad.addColorStop(1, 'rgba(238, 247, 220, 0.35)');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(64, 254);
  ctx.lineTo(64, 12);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * 台灣室外遮雨棚透氣萎凋網布紋理
 */
function createTarpWeaveTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#334f44';
  ctx.fillRect(0, 0, 256, 256);

  // Breathable mesh grid
  for (let i = 0; i < 256; i += 8) {
    ctx.fillStyle = i % 16 === 0 ? 'rgba(216, 232, 220, 0.14)' : 'rgba(18, 30, 26, 0.25)';
    ctx.fillRect(i, 0, 2, 256);
    ctx.fillRect(0, i, 256, 2);
  }

  // Reinforcement canvas border bands along left & right pull edges
  ctx.fillStyle = '#d7cdb9';
  ctx.fillRect(0, 0, 18, 256);
  ctx.fillRect(238, 0, 18, 256);
  ctx.fillStyle = '#c8834b';
  ctx.fillRect(18, 0, 5, 256);
  ctx.fillRect(233, 0, 5, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 黑色遮陽網紋理（Step 2 遮雨棚下方遮陰網）
 */
function createShadeNetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#0e161a';
  for (let i = 0; i < 128; i += 10) {
    ctx.fillRect(i, 0, 5, 128);
    ctx.fillRect(0, i, 128, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 刷絲不鏽鋼金屬紋理（Step 3 滾筒炒菁機）
 */
function createSteelBrushedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b4c0c5';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(40,56,64,0.12)';
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 建立具真實披針橢圓輪廓、V 型主脈折角、鋸齒葉緣與自然下彎弧度的茶樹葉幾何體
 * 葉柄位於 (0,0,0)，葉尖朝 +Z 延伸
 */
function createCurvedTeaLeafGeometry(length = 0.42, width = 0.19, fold = 0.036, arch = 0.085) {
  const segX = 8;
  const segZ = 12;
  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ; // 0 (base) -> 1 (tip)
    // Elliptic-lanceolate silhouette of Camellia sinensis
    const envelope = Math.pow(Math.sin(v * Math.PI), 0.76);
    const tipTaper = v > 0.78 ? 1 - Math.pow((v - 0.78) / 0.22, 1.4) * 0.25 : 1;
    // Fine serrated tea leaf teeth along outer margin
    const serr = 1 + 0.065 * Math.sin(v * Math.PI * 14);
    const halfW = (width * 0.5) * envelope * tipTaper * serr;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX - 0.5; // -0.5 -> +0.5
      const x = u * 2 * halfW;
      const z = v * length;
      // V-shaped midrib crease + gentle transverse cup + natural downward droop along blade
      const y = Math.abs(u) * 2 * fold * envelope - arch * Math.pow(v, 1.75) + Math.sin(v * Math.PI) * 0.014;
      positions.push(x, y, z);
      uvs.push(ix / segX, 1 - v);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 捲合嫩芽心（一心二葉頂端未展開的針狀芽苞）
 */
function createBudTipGeometry() {
  const geo = new THREE.ConeGeometry(0.036, 0.26, 7);
  geo.translate(0, 0.13, 0);
  geo.scale(0.85, 1, 1.15);
  return geo;
}

function addToonOutline(mesh, scale = 1.045, outlineColor = 0x162d38) {
  const outlineMat = new THREE.MeshBasicMaterial({
    color: outlineColor,
    side: THREE.BackSide
  });
  const outlineMesh = new THREE.Mesh(mesh.geometry, outlineMat);
  outlineMesh.scale.setScalar(scale);
  outlineMesh.userData.isOutline = true;
  mesh.add(outlineMesh);
  return outlineMesh;
}

function applyToonStyleToGltf(root, gradientMap, outlineColor = 0x162d38) {
  root.traverse((child) => {
    if (!child.isMesh || child.userData.isOutline) return;
    const oldMat = child.material;
    const baseColor = (oldMat && oldMat.color) ? oldMat.color.clone() : new THREE.Color(0x6da65d);
    child.material = new THREE.MeshToonMaterial({
      color: baseColor,
      gradientMap
    });
    child.castShadow = true;
    child.receiveShadow = true;
    addToonOutline(child, 1.035, outlineColor);
  });
  return root;
}

/**
 * 原生 Web Audio API 即時製茶擬音引擎
 * - 零外部網路請求，嚴格遵守純靜態與無 unsafe-inline CSP
 * - 支援外部實錄音檔槽（AUDIO_CLIP_PATHS）與隨手勢速度調變之即時合成
 */
class TeaSoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.whiteNoiseBuffer = null;
    this.pinkNoiseBuffer = null;
    this.leafGrainBuffer = null;
    this.lastWitherGrainTime = 0;
    this.lastKneadStrokeTime = 0;
    this.customBuffers = {};
    this.loops = null;
  }

  isReady() {
    return Boolean(this.ctx && this.ctx.state !== 'closed');
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      if (!this.enabled) {
        this.muteAllContinuous();
      }
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.85 : 0, now, 0.03);
    } catch {
      // Safe fallback
    }
  }

  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.setupMasterAndLoops();
        this.preloadExternalClips();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      this.ctx = null;
    }
  }

  setupMasterAndLoops() {
    const ctx = this.ctx;
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    this.compressor.knee.setValueAtTime(14, ctx.currentTime);
    this.compressor.ratio.setValueAtTime(4, ctx.currentTime);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.enabled ? 0.85 : 0, ctx.currentTime);
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Pre-generate 2s loopable white & pink noise buffers
    const length = ctx.sampleRate * 2;
    this.whiteNoiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    this.pinkNoiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const whiteData = this.whiteNoiseBuffer.getChannelData(0);
    const pinkData = this.pinkNoiseBuffer.getChannelData(0);

    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      whiteData[i] = w;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.96300 * b1 + w * 0.2965164;
      b2 = 0.57000 * b2 + w * 1.0526913;
      pinkData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.1848) * 0.14));
    }

    // Pre-generate 1.5s granular leaf-tumble buffer (220 short Hann-windowed foliage micro-impulses)
    const grainLen = Math.floor(ctx.sampleRate * 1.5);
    this.leafGrainBuffer = ctx.createBuffer(1, grainLen, ctx.sampleRate);
    const leafData = this.leafGrainBuffer.getChannelData(0);
    for (let g = 0; g < 220; g++) {
      const burstMs = 8 + Math.random() * 14; // 8–22 ms crisp micro-burst
      const burstLen = Math.max(16, Math.floor((burstMs / 1000) * ctx.sampleRate));
      const startIdx = Math.floor(Math.random() * Math.max(1, grainLen - burstLen));
      const amp = 0.25 + Math.random() * 0.65;
      let prevW = 0;
      for (let j = 0; j < burstLen; j++) {
        const win = 0.5 * (1 - Math.cos((2 * Math.PI * j) / (burstLen - 1)));
        const w = Math.random() * 2 - 1;
        const crisp = w - prevW * 0.65; // high-frequency weighted zero-mean foliage snap
        prevW = w;
        const val = leafData[startIdx + j] + crisp * win * amp * 0.68;
        leafData[startIdx + j] = Math.max(-1, Math.min(1, val));
      }
    }

    // Helper to spin up persistent silent filtered noise loops
    const makeNoiseLoop = (buffer, filterType, freq, q = 1.0) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, ctx.currentTime);
      filter.Q.setValueAtTime(q, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.compressor);
      src.start();
      return { src, filter, gain };
    };

    this.loops = {
      tarpWind: makeNoiseLoop(this.pinkNoiseBuffer, 'lowpass', 260, 0.9),
      leafRustle: makeNoiseLoop(this.whiteNoiseBuffer, 'bandpass', 2250, 1.4),
      drumHearth: makeNoiseLoop(this.pinkNoiseBuffer, 'lowpass', 180, 1.1),
      sizzle: makeNoiseLoop(this.whiteNoiseBuffer, 'highpass', 4200, 0.8),
      clothKnead: makeNoiseLoop(this.pinkNoiseBuffer, 'bandpass', 520, 1.6)
    };
  }

  preloadExternalClips() {
    if (!this.ctx) return;
    Object.entries(AUDIO_CLIP_PATHS).forEach(([slot, path]) => {
      if (!path) return;
      fetch(path)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.customBuffers[slot] = decoded;
        })
        .catch(() => {});
    });
  }

  playCustomSlot(slot, volume = 0.7) {
    if (!this.enabled || !this.ctx || !this.customBuffers[slot]) return false;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.customBuffers[slot];
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(volume, this.ctx.currentTime);
      src.connect(g);
      g.connect(this.compressor);
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  playFilteredBurst(buffer, { filterType, freq, q = 1.2, duration = 0.14, gain = 0.3, attack = 0.006, delay = 0 }) {
    if (!this.enabled || !this.ctx || !buffer) return;
    try {
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(q, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.compressor);
      src.start(now, Math.random() * 0.9, duration + 0.03);
    } catch {
      // Safe fallback
    }
  }

  playTone({ type = 'sine', startFreq, endFreq, duration = 0.08, gain = 0.16, delay = 0 }) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (endFreq && endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      g.connect(this.compressor);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe fallback
    }
  }

  // 01 採菁：清脆嫩莖折斷聲
  playPluckSnap() {
    if (this.playCustomSlot('pluckSnap', 0.7)) return;
    this.playFilteredBurst(this.whiteNoiseBuffer, {
      filterType: 'bandpass',
      freq: 2900,
      q: 2.2,
      duration: 0.055,
      gain: 0.28,
      attack: 0.003
    });
    this.playTone({ type: 'triangle', startFreq: 740, endFreq: 260, duration: 0.05, gain: 0.14 });
  }

  // 01 採菁：嫩芽落入竹簍竹編輕擦聲
  playBasketRustle() {
    if (this.playCustomSlot('basketRustle', 0.65)) return;
    this.playFilteredBurst(this.whiteNoiseBuffer, {
      filterType: 'bandpass',
      freq: 2150,
      q: 1.7,
      duration: 0.16,
      gain: 0.22
    });
    this.playTone({ type: 'sine', startFreq: 220, endFreq: 135, duration: 0.07, gain: 0.10 });
  }

  // 01 採菁：誤觸老葉低悶枝葉聲
  playOldLeafBrush() {
    this.playFilteredBurst(this.pinkNoiseBuffer, {
      filterType: 'bandpass',
      freq: 620,
      q: 1.2,
      duration: 0.14,
      gain: 0.26
    });
    this.playTone({ type: 'sine', startFreq: 165, endFreq: 105, duration: 0.11, gain: 0.12 });
  }

  // 02 萎凋：顆粒化鮮葉翻滾沙沙聲 + 換向短促乾爽帆布輕抖聲（取代原本像燒火的連續低頻噪聲）
  playWitherLeafTumble(intensity = 0.7, isReversal = false) {
    if (!this.enabled || !this.ctx || !this.leafGrainBuffer) return;
    try {
      const amp = Math.max(0.18, Math.min(1, intensity));
      this.lastWitherGrainTime = this.ctx.currentTime;

      // Layer 1: Crisp fluttering leaf-on-leaf tumble grains
      const count = 4 + (Math.random() > 0.45 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        this.playFilteredBurst(this.leafGrainBuffer, {
          filterType: 'bandpass',
          freq: 2500 + Math.random() * 2000,
          q: 1.7 + Math.random() * 0.5,
          duration: 0.048 + Math.random() * 0.047,
          gain: (0.14 + Math.random() * 0.08) * amp,
          attack: 0.008,
          delay: (i / count) * 0.085 + Math.random() * 0.012
        });
      }

      // Layer 2: Fresh leafy body brush
      [0.015, 0.055].forEach((d, idx) => {
        this.playFilteredBurst(this.leafGrainBuffer, {
          filterType: 'bandpass',
          freq: 1250 + idx * 320 + Math.random() * 180,
          q: 1.5,
          duration: 0.065 + idx * 0.04,
          gain: 0.11 * amp,
          attack: 0.01,
          delay: d
        });
      });

      // Layer 3: Brief dry tarp flick ONLY on swing reversal (zero sustained rumble)
      if (isReversal && this.pinkNoiseBuffer) {
        const now = this.ctx.currentTime;
        const dur = 0.065;
        const src = this.ctx.createBufferSource();
        src.buffer = this.pinkNoiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.2, now);
        bp.frequency.setValueAtTime(300, now);
        bp.frequency.exponentialRampToValueAtTime(520, now + dur);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.12 * amp, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp);
        bp.connect(g);
        g.connect(this.compressor);
        src.start(now, Math.random() * 0.8, dur + 0.02);
      }
    } catch {
      // Safe fallback
    }
  }

  // 05 揉捻：棉布茶糰壓揉觸感聲（厚實悶壓 + 木盤粗布顆粒摩擦 + 茶葉壓實微脆聲，取代像風吹的連續音）
  playClothKneadStroke(intensity = 0.75, tightness = 0.3, delay = 0) {
    if (!this.enabled || !this.ctx || !this.pinkNoiseBuffer) return;
    try {
      const amp = Math.max(0.22, Math.min(1, intensity));
      const tight = Math.max(0, Math.min(1, tightness));
      const now = this.ctx.currentTime + delay;
      this.lastKneadStrokeTime = now;

      // Layer 1: Weighty cloth-ball compression thump
      const thumpOsc = this.ctx.createOscillator();
      thumpOsc.type = 'triangle';
      thumpOsc.frequency.setValueAtTime(126 + tight * 18, now);
      thumpOsc.frequency.exponentialRampToValueAtTime(62, now + 0.135);

      const thumpLP = this.ctx.createBiquadFilter();
      thumpLP.type = 'lowpass';
      thumpLP.frequency.setValueAtTime(260, now);

      const thumpGain = this.ctx.createGain();
      thumpGain.gain.setValueAtTime(0.0001, now);
      thumpGain.gain.linearRampToValueAtTime(0.22 * amp, now + 0.018);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);

      thumpOsc.connect(thumpLP);
      thumpLP.connect(thumpGain);
      thumpGain.connect(this.compressor);
      thumpOsc.start(now);
      thumpOsc.stop(now + 0.17);

      // Layer 2: Coarse cotton-fabric & ribbed wood-disc rubbing friction (LFO amplitude-modulated grain)
      const rubDur = 0.15;
      const rubSrc = this.ctx.createBufferSource();
      rubSrc.buffer = this.pinkNoiseBuffer;
      const rubBP = this.ctx.createBiquadFilter();
      rubBP.type = 'bandpass';
      rubBP.frequency.setValueAtTime(760 + tight * 260, now);
      rubBP.Q.setValueAtTime(2.1, now);

      const rubModGain = this.ctx.createGain();
      rubModGain.gain.setValueAtTime(0.65, now);
      const rubLfo = this.ctx.createOscillator();
      rubLfo.type = 'sine';
      rubLfo.frequency.setValueAtTime(28 + Math.random() * 6, now);
      const rubLfoDepth = this.ctx.createGain();
      rubLfoDepth.gain.setValueAtTime(0.35, now);
      rubLfo.connect(rubLfoDepth);
      rubLfoDepth.connect(rubModGain.gain);

      const rubEnv = this.ctx.createGain();
      rubEnv.gain.setValueAtTime(0.0001, now);
      rubEnv.gain.linearRampToValueAtTime(0.24 * amp, now + 0.018);
      rubEnv.gain.exponentialRampToValueAtTime(0.0001, now + rubDur);

      rubSrc.connect(rubBP);
      rubBP.connect(rubModGain);
      rubModGain.connect(rubEnv);
      rubEnv.connect(this.compressor);
      rubSrc.start(now, Math.random() * 0.8, rubDur + 0.03);
      rubLfo.start(now);
      rubLfo.stop(now + rubDur + 0.03);

      // Subtle woody-cloth twist creak
      const creakOsc = this.ctx.createOscillator();
      creakOsc.type = 'sawtooth';
      creakOsc.frequency.setValueAtTime(190 + tight * 35, now);
      creakOsc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
      const creakLP = this.ctx.createBiquadFilter();
      creakLP.type = 'lowpass';
      creakLP.frequency.setValueAtTime(460, now);
      const creakGain = this.ctx.createGain();
      creakGain.gain.setValueAtTime(0.0001, now);
      creakGain.gain.linearRampToValueAtTime(0.042 * amp, now + 0.015);
      creakGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
      creakOsc.connect(creakLP);
      creakLP.connect(creakGain);
      creakGain.connect(this.compressor);
      creakOsc.start(now);
      creakOsc.stop(now + 0.13);

      // Layer 3: Compacting tea-leaves micro-crunch inside cloth ball
      if (this.leafGrainBuffer) {
        [0.03, 0.075].forEach((offset, idx) => {
          this.playFilteredBurst(this.leafGrainBuffer, {
            filterType: 'bandpass',
            freq: 1650 + idx * 320 + tight * 250,
            q: 2.4,
            duration: 0.045,
            gain: 0.095 * amp,
            attack: 0.005,
            delay: delay + offset
          });
        });
      }
    } catch {
      // Safe fallback
    }
  }

  // 03 浪菁：竹編浪菁筒慢轉翻滾沙沙聲
  playShakeToss() {
    if (this.playCustomSlot('shakeToss', 0.72)) return;
    this.playFilteredBurst(this.pinkNoiseBuffer, {
      filterType: 'bandpass',
      freq: 920,
      q: 1.2,
      duration: 0.28,
      gain: 0.26,
      attack: 0.02
    });
    this.playFilteredBurst(this.whiteNoiseBuffer, {
      filterType: 'bandpass',
      freq: 1750,
      q: 1.3,
      duration: 0.22,
      gain: 0.22,
      attack: 0.015,
      delay: 0.04
    });
    this.playTone({ type: 'triangle', startFreq: 160, endFreq: 240, duration: 0.14, gain: 0.07 });
  }

  // 03 浪菁：茶菁於竹筒內輕落回底沙沙聲
  playLeafSettle() {
    if (this.playCustomSlot('leafSettle', 0.6)) return;
    for (let i = 0; i < 3; i++) {
      this.playFilteredBurst(this.whiteNoiseBuffer, {
        filterType: 'bandpass',
        freq: 2050 + i * 320,
        q: 1.9,
        duration: 0.10,
        gain: 0.13 - i * 0.025,
        attack: 0.006,
        delay: i * 0.06
      });
    }
  }

  // 06 乾燥：甲種熱風乾燥機鼓風低頻柔和運轉（保留方法相容）
  playEmberCrackle() {
    if (!this.enabled || !this.ctx || !this.pinkNoiseBuffer) return;
    this.playFilteredBurst(this.pinkNoiseBuffer, {
      filterType: 'lowpass',
      freq: 420,
      q: 0.9,
      duration: 0.08,
      gain: 0.05,
      attack: 0.02
    });
  }

  // 06 乾燥：進入毛茶封乾／進階焙火甜區溫潤提示泛音
  playSweetspotChime(isDeep = false) {
    const f1 = isDeep ? 660 : 528;
    const f2 = isDeep ? 990 : 792;
    this.playTone({ type: 'sine', startFreq: f1, endFreq: f1, duration: 0.26, gain: 0.12 });
    this.playTone({ type: 'sine', startFreq: f2, endFreq: f2, duration: 0.30, gain: 0.08, delay: 0.06 });
  }

  // 06 乾燥：控溫過高警示音
  playScorchWarn() {
    this.playTone({ type: 'triangle', startFreq: 340, endFreq: 190, duration: 0.19, gain: 0.16 });
  }

  // 06 品茗：熱茶注入白瓷品茗杯清泉水聲
  playTeaPour() {
    if (this.playCustomSlot('teaPour', 0.7)) return;
    if (!this.enabled || !this.ctx || !this.whiteNoiseBuffer) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.92;
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteNoiseBuffer;
      src.loop = true;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(3.2, now);
      bp.frequency.setValueAtTime(640, now);
      bp.frequency.exponentialRampToValueAtTime(1480, now + dur * 0.85);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.24, now + 0.08);
      g.gain.setValueAtTime(0.22, now + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);
      src.start(now);
      src.stop(now + dur + 0.03);
    } catch {
      // Safe fallback
    }
  }

  muteAllContinuous() {
    if (!this.ctx || !this.loops) return;
    try {
      const now = this.ctx.currentTime;
      Object.values(this.loops).forEach((l) => {
        l.gain.gain.setTargetAtTime(0, now, 0.04);
      });
    } catch {
      // Safe fallback
    }
  }

  updateContinuous(stepId, params = {}) {
    if (!this.ctx || !this.loops) return;
    if (!this.enabled) {
      this.muteAllContinuous();
      return;
    }

    try {
      const now = this.ctx.currentTime;
      let tarpWind = 0;
      let tarpWindFreq = 260;
      let leafRustle = 0;
      let leafFreq = 2250;
      let drumHearth = 0;
      let drumFreq = 180;
      let sizzle = 0;
      let clothKnead = 0;
      let clothFreq = 520;

      if (stepId === 'wither') {
        // Discrete granular leaf-tumble bursts replace continuous fire-like noise loops
        tarpWind = 0;
        leafRustle = 0;
        drumHearth = 0;
        sizzle = 0;
        clothKnead = 0;
      } else if (stepId === 'shake') {
        const air = params.airEnergy || 0;
        leafRustle = air * 0.22;
        leafFreq = 2100 + air * 900;
      } else if (stepId === 'panfire') {
        const spinNorm = params.spinNorm || 0;
        const beat = params.cascadeBeat || 0.5;
        const tempNorm = params.tempNorm || 0;
        drumHearth = 0.08 + spinNorm * 0.16 + tempNorm * 0.08;
        drumFreq = 140 + spinNorm * 140;
        leafRustle = Math.min(0.32, (0.04 + spinNorm * 0.24) * (0.45 + 0.55 * beat));
        leafFreq = 1800 + spinNorm * 900;
        sizzle = params.sizzleLevel ? params.sizzleLevel * 0.11 : 0;
      } else if (stepId === 'roll') {
        // Discrete tactile cloth-ball kneading strokes replace continuous wind-like loop
        clothKnead = 0;
        drumHearth = 0;
        tarpWind = 0;
        leafRustle = 0;
        sizzle = 0;
      } else if (stepId === 'roast') {
        if (params.isHoldingHeat) {
          drumHearth = 0.14;
          drumFreq = 260;
          tarpWind = 0.18;
          tarpWindFreq = 360;
        }
      }

      this.loops.tarpWind.gain.gain.setTargetAtTime(tarpWind, now, 0.045);
      this.loops.tarpWind.filter.frequency.setTargetAtTime(tarpWindFreq, now, 0.05);

      this.loops.leafRustle.gain.gain.setTargetAtTime(leafRustle, now, 0.04);
      this.loops.leafRustle.filter.frequency.setTargetAtTime(leafFreq, now, 0.05);

      this.loops.drumHearth.gain.gain.setTargetAtTime(drumHearth, now, 0.05);
      this.loops.drumHearth.filter.frequency.setTargetAtTime(drumFreq, now, 0.06);

      this.loops.sizzle.gain.gain.setTargetAtTime(sizzle, now, 0.05);

      this.loops.clothKnead.gain.gain.setTargetAtTime(clothKnead, now, 0.045);
      this.loops.clothKnead.filter.frequency.setTargetAtTime(clothFreq, now, 0.05);
    } catch {
      // Safe fallback
    }
  }
}

class TeaCraftExperience {
  constructor(sectionEl) {
    this.sectionEl = sectionEl;
    sectionEl.dataset.tea3dReady = 'true';
    this.stageWrapEl = sectionEl.querySelector('#tea3d-stage-wrap');
    this.canvasShell = sectionEl.querySelector('.tea3d-canvas-shell');
    this.canvas = sectionEl.querySelector('#tea3d-canvas');
    this.fallbackEl = sectionEl.querySelector('#tea3d-fallback');

    // UI Elements
    this.stepBtns = Array.from(sectionEl.querySelectorAll('.tea3d-step-btn'));
    this.badgeEl = sectionEl.querySelector('#tea3d-prompt-badge');
    this.countEl = sectionEl.querySelector('#tea3d-prompt-count');
    this.promptTextEl = sectionEl.querySelector('#tea3d-prompt-text');
    this.soundBtn = sectionEl.querySelector('#tea3d-sound-btn');
    this.soundLabelEl = sectionEl.querySelector('#tea3d-sound-label');
    this.assistBtn = sectionEl.querySelector('#tea3d-assist-btn');
    this.resetStepBtn = sectionEl.querySelector('#tea3d-reset-step-btn');
    this.toastEl = sectionEl.querySelector('#tea3d-toast');
    this.circleGuideEl = sectionEl.querySelector('#tea3d-circle-guide');

    this.meterLabelEl = sectionEl.querySelector('#tea3d-meter-label');
    this.meterValueEl = sectionEl.querySelector('#tea3d-meter-value');
    this.progressFillEl = sectionEl.querySelector('#tea3d-progress-fill');
    this.bandLightEl = sectionEl.querySelector('#tea3d-band-primary');
    this.bandDeepEl = sectionEl.querySelector('#tea3d-band-secondary');

    this.witherWrapEl = sectionEl.querySelector('#tea3d-wither-wrap');
    this.witherStatusEl = sectionEl.querySelector('#tea3d-wither-status');

    this.shakeWrapEl = sectionEl.querySelector('#tea3d-shake-wrap');
    this.shakeStatusEl = sectionEl.querySelector('#tea3d-shake-status');

    this.panfireWrapEl = sectionEl.querySelector('#tea3d-panfire-wrap');
    this.panfireTempEl = sectionEl.querySelector('#tea3d-panfire-temp');

    this.holdWrapEl = sectionEl.querySelector('#tea3d-hold-wrap');
    this.holdBtnEl = sectionEl.querySelector('#tea3d-hold-btn');
    this.roastMoistureEl = sectionEl.querySelector('#tea3d-roast-moisture');

    this.roastChoiceEl = sectionEl.querySelector('#tea3d-roast-choice');
    this.roastChoiceHintEl = sectionEl.querySelector('#tea3d-roast-choice-hint');
    this.confirmRoastBtn = sectionEl.querySelector('#tea3d-confirm-roast-btn');
    this.continueRoastBtn = sectionEl.querySelector('#tea3d-continue-roast-btn');

    this.finalePanelEl = sectionEl.querySelector('#tea3d-finale-panel');
    this.finaleTitleEl = sectionEl.querySelector('#tea3d-finale-title');
    this.finaleDotEl = sectionEl.querySelector('#tea3d-finale-dot');
    this.finalePillEl = sectionEl.querySelector('#tea3d-finale-pill-text');
    this.finaleDescEl = sectionEl.querySelector('#tea3d-finale-desc');
    this.finaleRecommendEl = sectionEl.querySelector('#tea3d-finale-recommend');
    this.finaleCtaEl = sectionEl.querySelector('#tea3d-finale-cta');
    this.finaleReplayBtn = sectionEl.querySelector('#tea3d-finale-replay');

    this.knowledgeTitleEl = sectionEl.querySelector('#tea3d-k-title');
    this.knowledgeBodyEl = sectionEl.querySelector('#tea3d-k-body');
    this.knowledgeEffectEl = sectionEl.querySelector('#tea3d-k-effect');
    this.prevStepBtn = sectionEl.querySelector('#tea3d-prev-btn');
    this.nextStepBtn = sectionEl.querySelector('#tea3d-next-btn');

    // Sound Synthesizer Engine
    this.sound = new TeaSoundEngine();

    // Runtime & Lifecycle State
    this.initialized = false;
    this.isInView = false;
    this.rafId = null;
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.gltfLoader = new GLTFLoader();

    // Shared Free-Navigation Craft State (No forced unlock gate)
    this.currentStepIdx = 0;
    this.completedSteps = [false, false, false, false, false, false, false];
    this.roastOutcome = 'light'; // 'light' | 'roasted'

    // Per-Step Interactive State
    this.pluckPicked = 0;
    this.pluckTotal = 5;

    this.witherProgress = 0; // 0..100
    this.witherSwingTarget = 0;
    this.witherSwingCurrent = 0;
    this.witherWaveEnergy = 0;
    this.witherWavePhase = 0;
    this.witherGrainTimer = 0;

    this.shakeProgress = 0; // 0..100 (4 toss+rest cycles)
    this.shakeTossCount = 0;
    this.shakeRestTimer = 0;
    this.shakeTossAnim = 0;
    this.shakeSettlePlayed = true;
    this.shakeSwipeAccumY = 0;
    this.shakeTossUsedInDrag = false;
    this.shakeLastStatusBucket = -1;

    this.panfireTemp = 32; // sweet spot 55..85
    this.panfireProgress = 0;
    this.drumSpinSpeed = 0.55; // rad/s baseline rotation
    this.panfireDischarging = false;
    this.panfireDischargeProgress = 0;

    this.rollProgress = 0; // 0..100
    this.rollCrankAngle = 0;
    this.rollSpinEnergy = 0;
    this.rollSoundAngleAccum = 0;

    this.roastProgress = 0; // 0..100
    this.isHoldingHeat = false;
    this.overheatCooldown = 0;
    this.charcoalCrackleTimer = 0;

    // Pointer Gesture State
    this.activePointerId = null;
    this.isDragging = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;
    this.lastMoveDir = 0;
    this.lastRollAngle = 0;
    this.finaleOrbitYaw = 0.18;

    this.toastTimer = null;
    this.stepObjects = {};
    this.activeParticles = [];

    this.bindUIEvents();
    this.observeVisibility();
    this.updateSoundButtonUI();
    this.updateUI();
  }

  observeVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.sound.muteAllContinuous();
      }
    });

    if (!('IntersectionObserver' in window)) {
      this.ensureInitialized();
      this.startLoop();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        this.isInView = entry.isIntersecting;
        if (entry.isIntersecting) {
          this.ensureInitialized();
          this.startLoop();
        } else {
          this.sound.muteAllContinuous();
          this.stopLoop();
        }
      });
    }, { threshold: 0.06 });

    observer.observe(this.sectionEl);
  }

  ensureInitialized() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      this.initThreeScene();
      this.bindCanvasPointerEvents();
      this.switchSceneGroup(this.currentStepIdx);
    } catch (err) {
      if (this.fallbackEl) {
        this.fallbackEl.classList.add('is-visible');
      }
      if (this.canvasShell) {
        this.canvasShell.hidden = true;
      }
      const hudTop = this.sectionEl.querySelector('.tea3d-hud-top');
      if (hudTop) hudTop.hidden = true;
      const controlsDock = this.sectionEl.querySelector('.tea3d-controls-dock');
      if (controlsDock) controlsDock.hidden = true;
    }
  }

  initThreeScene() {
    const width = this.canvasShell.clientWidth || 960;
    const height = this.canvasShell.clientHeight || 540;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe6efee);
    this.scene.fog = new THREE.FogExp2(0xe4eceb, 0.022);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    this.camera.position.set(0.1, 2.75, 5.85);
    this.camera.lookAt(0.05, 0.85, 0.15);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.gradientMap = createToonGradientMap();
    this.bambooTex = createFineBambooStripTexture();
    this.tarpTex = createTarpWeaveTexture();
    this.shadeNetTex = createShadeNetTexture();
    this.leafVeinTex = createTeaLeafVeinTexture();
    this.steelTex = createSteelBrushedTexture();
    this.teaLeafGeo = createCurvedTeaLeafGeometry(0.42, 0.19, 0.036, 0.085);
    this.smallTeaLeafGeo = createCurvedTeaLeafGeometry(0.28, 0.13, 0.024, 0.055);
    this.budTipGeo = createBudTipGeometry();

    this.setupLightingAndBackdrops();
    this.buildAllStepScenes();
    this.maybeLoadExternalGltfOverrides();

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.canvasShell);
    } else {
      window.addEventListener('resize', () => this.handleResize());
    }
  }

  handleResize() {
    if (!this.renderer || !this.camera) return;
    const w = this.canvasShell.clientWidth;
    const h = this.canvasShell.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
  }

  toonMat(color, extra = {}) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: this.gradientMap,
      ...extra
    });
  }

  setupLightingAndBackdrops() {
    const hemi = new THREE.HemisphereLight(0xfbf6ed, 0x3b636b, 1.08);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5e4, 1.48);
    sun.position.set(5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 25;
    sun.shadow.camera.left = -6;
    sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -6;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xd99559, 0.5);
    rim.position.set(-5, 4, -4);
    this.scene.add(rim);

    // Charcoal / gas burner warm glow (Step 3 drum firebox & Step 5 bamboo roaster)
    this.emberLight = new THREE.PointLight(0xff7d2b, 0, 10);
    this.emberLight.position.set(0, 0.65, 0.5);
    this.scene.add(this.emberLight);

    /* Outdoor Shanlinxi Environment Group (Steps 0, 1, 5) */
    this.outdoorEnvGroup = new THREE.Group();
    const outdoorGround = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11.5, 0.5, 48),
      this.toonMat(0x9cb38e)
    );
    outdoorGround.position.y = -0.25;
    outdoorGround.receiveShadow = true;
    this.outdoorEnvGroup.add(outdoorGround);

    const mountainColors = [0x9fb8bc, 0x7c9ca2, 0x5c7f89];
    const ridgeConfigs = [
      { x: -5.5, y: 1.0, z: -11, r: 4.6, h: 4.8, c: mountainColors[0] },
      { x: 0.4, y: 1.5, z: -13, r: 5.6, h: 6.0, c: mountainColors[1] },
      { x: 6.2, y: 0.9, z: -10.5, r: 4.3, h: 4.4, c: mountainColors[0] },
      { x: -2.2, y: 0.5, z: -8.6, r: 3.5, h: 3.3, c: mountainColors[2] },
      { x: 3.6, y: 0.5, z: -8.8, r: 3.7, h: 3.5, c: mountainColors[2] }
    ];
    ridgeConfigs.forEach((cfg) => {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(cfg.r, cfg.h, 7), this.toonMat(cfg.c));
      peak.position.set(cfg.x, cfg.y, cfg.z);
      peak.rotation.y = cfg.x * 0.3;
      this.outdoorEnvGroup.add(peak);
    });

    this.cloudMeshes = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xfbf6ed, transparent: true, opacity: 0.66 });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.65 - j * 0.12, 12, 10), cloudMat);
        s.scale.set(1.6, 0.55, 0.8);
        s.position.set((j - 1) * 0.65, (j % 2) * 0.14, 0);
        puff.add(s);
      }
      puff.position.set(-6 + i * 2.5, 2.8 + (i % 2) * 0.7, -7.2 - (i % 3) * 1.4);
      puff.userData.baseX = puff.position.x;
      puff.userData.phase = i * 1.1;
      this.cloudMeshes.push(puff);
      this.outdoorEnvGroup.add(puff);
    }
    this.scene.add(this.outdoorEnvGroup);

    /* Indoor Taiwanese Tea Factory Workshop Group (Steps 2, 3, 4) */
    this.workshopEnvGroup = new THREE.Group();
    this.workshopEnvGroup.visible = false;

    const factoryFloor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.4, 12),
      this.toonMat(0x889194)
    );
    factoryFloor.position.y = -0.2;
    factoryFloor.receiveShadow = true;
    this.workshopEnvGroup.add(factoryFloor);

    // Plaster back wall + warm cedar timber wainscot
    const plasterWall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 6.2, 0.25),
      this.toonMat(0xeae4d7)
    );
    plasterWall.position.set(0, 3.0, -4.6);
    plasterWall.receiveShadow = true;
    this.workshopEnvGroup.add(plasterWall);

    const timberWainscot = new THREE.Mesh(
      new THREE.BoxGeometry(16, 1.35, 0.3),
      this.toonMat(0x705136)
    );
    timberWainscot.position.set(0, 0.65, -4.55);
    this.workshopEnvGroup.add(timberWainscot);

    // Timber ceiling beam hints
    [-3.2, 3.2].forEach((bx) => {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 6.2, 0.36),
        this.toonMat(0x5b3f28)
      );
      post.position.set(bx, 3.0, -4.42);
      this.workshopEnvGroup.add(post);
    });
    this.scene.add(this.workshopEnvGroup);
  }

  /**
   * 建立寫實「一心二葉」茶梢或「對口老葉」枝條（具真實茶葉片、葉脈紋與自然下彎）
   */
  buildRealisticTeaShoot(isBud = true, showHalo = true) {
    const group = new THREE.Group();
    const stemMat = this.toonMat(isBud ? 0x7bc94f : 0x3b4d37);
    const tipMat = this.toonMat(isBud ? 0xc2f57c : 0x224a2d);
    const leafColorHex = isBud ? 0x9ae262 : 0x1e4a2b;
    const secondLeafHex = isBud ? 0x7fd04c : 0x1a4026;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(isBud ? 0.02 : 0.028, isBud ? 0.03 : 0.038, isBud ? 0.28 : 0.22, 7),
      stemMat
    );
    stem.position.y = isBud ? 0.13 : 0.1;
    group.add(stem);

    if (isBud) {
      // Rolled upright apical bud (芽心)
      const bud = new THREE.Mesh(this.budTipGeo, tipMat);
      bud.position.y = 0.24;
      bud.rotation.set(0.14, 0, -0.1);
      addToonOutline(bud, 1.07);
      group.add(bud);

      // 1st tender leaf arching left-forward
      const leaf1Mat = this.toonMat(leafColorHex, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const leaf1 = new THREE.Mesh(this.teaLeafGeo, leaf1Mat);
      leaf1.scale.set(0.82, 0.85, 0.82);
      leaf1.position.set(0, 0.21, 0);
      leaf1.rotation.set(0.32, -0.95, 0.16);
      leaf1.castShadow = true;
      addToonOutline(leaf1, 1.05);
      group.add(leaf1);

      // 2nd tender leaf arching right-back
      const leaf2Mat = this.toonMat(secondLeafHex, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const leaf2 = new THREE.Mesh(this.teaLeafGeo, leaf2Mat);
      leaf2.scale.set(0.96, 0.96, 0.96);
      leaf2.position.set(0, 0.14, 0);
      leaf2.rotation.set(0.28, 1.35, -0.14);
      leaf2.castShadow = true;
      addToonOutline(leaf2, 1.05);
      group.add(leaf2);

      // Subtle warm highlight ring at stem node so interactive targets read clearly against dense leaves
      if (showHalo) {
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(0.11, 0.15, 20),
          new THREE.MeshBasicMaterial({ color: 0xfbf6ed, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = 0.05;
        group.add(halo);
      }
    } else {
      // Mature leathery double leaves (no tender upright bud)
      const oldMat = this.toonMat(leafColorHex, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const leftOld = new THREE.Mesh(this.teaLeafGeo, oldMat);
      leftOld.scale.set(1.12, 1.0, 1.05);
      leftOld.position.set(0, 0.14, 0);
      leftOld.rotation.set(0.45, -1.25, 0.08);
      addToonOutline(leftOld, 1.05);
      group.add(leftOld);

      const rightOld = new THREE.Mesh(this.teaLeafGeo, oldMat);
      rightOld.scale.set(1.15, 1.0, 1.08);
      rightOld.position.set(0, 0.11, 0);
      rightOld.rotation.set(0.42, 1.75, -0.08);
      addToonOutline(rightOld, 1.05);
      group.add(rightOld);
    }

    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(isBud ? 0.44 : 0.36, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.24;
    group.add(hitMesh);

    return { group, hitMesh };
  }

  buildAllStepScenes() {
    this.buildStep1Pluck();
    this.buildStep2CanopyWither();
    this.buildStep3Shake();
    this.buildStep3RotaryDrum();
    this.buildStep4ClothRoll();
    this.buildStep5Roast();
    this.buildStep6Finale();
  }

  /* -----------------------------------------------------------------------
     STEP 1 SCENE: 01 採菁 — 杉林溪山坡多株台灣高山茶樹、梯田茶園遠景、480片實葉 InstancedMesh 與細編採茶竹簍
     ----------------------------------------------------------------------- */
  buildStep1Pluck() {
    const root = new THREE.Group();

    // Gentle moss-green hillside contour merging naturally into outdoorGround (NO planter box)
    const hillGeo = new THREE.SphereGeometry(8.6, 26, 14);
    hillGeo.scale(1.55, 0.085, 0.92);
    const hillMesh = new THREE.Mesh(hillGeo, this.toonMat(0x89a47a));
    hillMesh.position.set(0, -0.58, -1.65);
    hillMesh.receiveShadow = true;
    root.add(hillMesh);

    // Stepped background terraced tea-plantation rows receding up the misty hillside
    const buildTerraceRow = (zPos, baseY, colorHex, width, count, seedOffset) => {
      const rowGroup = new THREE.Group();
      const rowMat = this.toonMat(colorHex);
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const rGeo = new THREE.IcosahedronGeometry(0.72 + (i % 3) * 0.09, 1);
        rGeo.scale(1.55, 0.62, 0.95);
        const mound = new THREE.Mesh(rGeo, rowMat);
        mound.position.set(
          u * (width * 0.5),
          baseY + Math.sin(u * 2.2 + seedOffset) * 0.14 + (i % 2) * 0.06,
          zPos + Math.cos(u * 1.8 + seedOffset) * 0.22
        );
        mound.rotation.y = (i + seedOffset) * 0.7;
        mound.receiveShadow = true;
        rowGroup.add(mound);
      }
      root.add(rowGroup);
    };
    buildTerraceRow(-2.55, 0.35, 0x2f613d, 14.5, 14, 0.3);
    buildTerraceRow(-4.45, 0.90, 0x3d704a, 16.5, 16, 1.4);

    // 3 distinct multi-branched Taiwanese high-mountain tea trees (茶樹株)
    const treeSpecs = [
      {
        x: -1.78, z: -0.05, s: 0.94,
        trunkTiltZ: 0.06, trunkTiltX: -0.04,
        lobes: [
          { dx: 0.0, dy: 1.24, dz: 0.0, rx: 0.56, ry: 0.30, rz: 0.46, c: 0x1b4729 },
          { dx: -0.34, dy: 1.18, dz: 0.16, rx: 0.39, ry: 0.27, rz: 0.34, c: 0x225632 },
          { dx: 0.34, dy: 1.22, dz: -0.08, rx: 0.40, ry: 0.28, rz: 0.34, c: 0x2a663c },
          { dx: -0.22, dy: 1.38, dz: 0.10, rx: 0.34, ry: 0.22, rz: 0.30, c: 0x2a663c },
          { dx: 0.24, dy: 1.42, dz: -0.06, rx: 0.32, ry: 0.24, rz: 0.28, c: 0x225632 },
          { dx: 0.0, dy: 1.14, dz: 0.28, rx: 0.36, ry: 0.22, rz: 0.28, c: 0x1b4729 }
        ]
      },
      {
        x: -0.62, z: 0.12, s: 1.06,
        trunkTiltZ: -0.05, trunkTiltX: 0.03,
        lobes: [
          { dx: 0.0, dy: 1.30, dz: 0.0, rx: 0.62, ry: 0.33, rz: 0.50, c: 0x1b4729 },
          { dx: -0.38, dy: 1.22, dz: 0.18, rx: 0.42, ry: 0.28, rz: 0.36, c: 0x225632 },
          { dx: 0.36, dy: 1.24, dz: 0.08, rx: 0.44, ry: 0.29, rz: 0.36, c: 0x2a663c },
          { dx: -0.22, dy: 1.44, dz: 0.11, rx: 0.35, ry: 0.25, rz: 0.32, c: 0x2a663c },
          { dx: 0.22, dy: 1.42, dz: -0.14, rx: 0.35, ry: 0.24, rz: 0.32, c: 0x225632 },
          { dx: 0.04, dy: 1.18, dz: 0.34, rx: 0.38, ry: 0.23, rz: 0.28, c: 0x1b4729 }
        ]
      },
      {
        x: 0.56, z: -0.08, s: 0.96,
        trunkTiltZ: 0.05, trunkTiltX: 0.02,
        lobes: [
          { dx: 0.0, dy: 1.26, dz: 0.0, rx: 0.58, ry: 0.31, rz: 0.46, c: 0x1b4729 },
          { dx: -0.34, dy: 1.18, dz: 0.14, rx: 0.39, ry: 0.27, rz: 0.34, c: 0x2a663c },
          { dx: 0.38, dy: 1.20, dz: 0.12, rx: 0.40, ry: 0.26, rz: 0.34, c: 0x225632 },
          { dx: -0.08, dy: 1.40, dz: 0.12, rx: 0.36, ry: 0.24, rz: 0.32, c: 0x2a663c },
          { dx: 0.20, dy: 1.38, dz: -0.12, rx: 0.34, ry: 0.22, rz: 0.30, c: 0x225632 },
          { dx: 0.02, dy: 1.14, dz: 0.26, rx: 0.34, ry: 0.21, rz: 0.28, c: 0x1b4729 }
        ]
      }
    ];

    const barkMat = this.toonMat(0x63452c);
    const branchMat = this.toonMat(0x6d4e33);
    const soilPatchMat = this.toonMat(0x5c4734);
    const allLobeCenters = [];

    treeSpecs.forEach((tree, tIdx) => {
      const s = tree.s;
      const treeGroup = new THREE.Group();
      treeGroup.position.set(tree.x, 0, tree.z);

      // Soft organic earth patch beneath trunk base (NO outlined pot or slab)
      const earthPatch = new THREE.Mesh(new THREE.CircleGeometry(0.42 * s, 18), soilPatchMat);
      earthPatch.rotation.x = -Math.PI / 2;
      earthPatch.position.y = 0.015;
      earthPatch.receiveShadow = true;
      treeGroup.add(earthPatch);

      // Flared woody root collar
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.082 * s, 0.155 * s, 0.22 * s, 8),
        barkMat
      );
      collar.position.y = 0.11 * s;
      collar.castShadow = true;
      addToonOutline(collar, 1.05);
      treeGroup.add(collar);

      // Gnarled lower + upper trunk segments clearly visible below canopy
      const lowerTrunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.070 * s, 0.095 * s, 0.44 * s, 8),
        barkMat
      );
      lowerTrunk.position.set(0.01 * s, 0.34 * s, 0);
      lowerTrunk.rotation.set(tree.trunkTiltX, tIdx * 0.6, tree.trunkTiltZ);
      lowerTrunk.castShadow = true;
      addToonOutline(lowerTrunk, 1.05);
      treeGroup.add(lowerTrunk);

      const upperTrunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.056 * s, 0.074 * s, 0.34 * s, 8),
        barkMat
      );
      upperTrunk.position.set(tree.trunkTiltZ * -0.18 * s, 0.64 * s, tree.trunkTiltX * 0.18 * s);
      upperTrunk.rotation.set(-tree.trunkTiltX * 0.8, tIdx * 0.9, -tree.trunkTiltZ * 1.15);
      upperTrunk.castShadow = true;
      addToonOutline(upperTrunk, 1.05);
      treeGroup.add(upperTrunk);

      // 5 diverging forked wooden limbs fanning outward & upward inside canopy (NO sticks poking above leaves!)
      const limbDirs = [
        { yaw: -2.4, tilt: 0.72, len: 0.56 },
        { yaw: -0.95, tilt: 0.62, len: 0.54 },
        { yaw: 0.15, tilt: 0.66, len: 0.52 },
        { yaw: 1.35, tilt: 0.58, len: 0.55 },
        { yaw: 2.55, tilt: 0.70, len: 0.52 }
      ];
      const junction = new THREE.Vector3(tree.trunkTiltZ * -0.22 * s, 0.58 * s, 0);
      limbDirs.forEach((ld, li) => {
        const yaw = ld.yaw + tIdx * 0.35;
        const limbLen = ld.len * s;
        const dir = new THREE.Vector3(
          Math.sin(ld.tilt) * Math.cos(yaw),
          Math.cos(ld.tilt),
          Math.sin(ld.tilt) * Math.sin(yaw)
        ).normalize();
        const mid = junction.clone().addScaledVector(dir, limbLen * 0.5);
        const limb = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026 * s, 0.044 * s, limbLen, 7),
          branchMat
        );
        limb.position.copy(mid);
        limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        limb.castShadow = true;
        addToonOutline(limb, 1.04);
        treeGroup.add(limb);

        // Short secondary twig tucked neatly beneath foliage lobes
        const twigDir = dir.clone().add(new THREE.Vector3((li % 2 === 0 ? 0.25 : -0.25), 0.15, 0.1)).normalize();
        const twigStart = junction.clone().addScaledVector(dir, limbLen * 0.65);
        const twigLen = 0.26 * s;
        const twig = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016 * s, 0.025 * s, twigLen, 6),
          branchMat
        );
        twig.position.copy(twigStart).addScaledVector(twigDir, twigLen * 0.5);
        twig.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), twigDir);
        treeGroup.add(twig);
      });

      // Multi-lobed rounded leafy crown per tree
      tree.lobes.forEach((lb, lIdx) => {
        const lobeGeo = new THREE.IcosahedronGeometry(1, 1);
        lobeGeo.scale(lb.rx * s, lb.ry * s, lb.rz * s);
        const lobeMesh = new THREE.Mesh(lobeGeo, this.toonMat(lb.c));
        lobeMesh.position.set(lb.dx * s, lb.dy * s, lb.dz * s);
        lobeMesh.rotation.set(0.1 * lIdx, tIdx * 0.9 + lIdx * 1.1, 0.08 * (lIdx % 2 ? -1 : 1));
        lobeMesh.castShadow = true;
        lobeMesh.receiveShadow = true;
        addToonOutline(lobeMesh, 1.03);
        treeGroup.add(lobeMesh);

        allLobeCenters.push({
          cx: tree.x + lb.dx * s,
          cy: lb.dy * s,
          cz: tree.z + lb.dz * s,
          rx: lb.rx * s,
          ry: lb.ry * s,
          rz: lb.rz * s,
          minY: 0.78 * s
        });
      });

      root.add(treeGroup);
    });

    // 480 real curved veined mature leaves cloaking the upper & outer lobes of all 3 tea tree crowns
    const leafCount = 480;
    const canopyMat = this.toonMat(0xffffff, {
      map: this.leafVeinTex,
      side: THREE.DoubleSide
    });
    const canopyInst = new THREE.InstancedMesh(this.teaLeafGeo, canopyMat, leafCount);
    canopyInst.castShadow = true;
    canopyInst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const leafPalette = [
      new THREE.Color(0x215431),
      new THREE.Color(0x2a663c),
      new THREE.Color(0x327546),
      new THREE.Color(0x3b854d),
      new THREE.Color(0x1d4d2c)
    ];

    for (let i = 0; i < leafCount; i++) {
      const lobe = allLobeCenters[i % allLobeCenters.length];
      // Golden-angle hemisphere distribution over upper & outer lobe shell
      const t = ((i * 0.6180339887) % 1);
      const phi = Math.acos(Math.max(-0.22, 1 - t * 1.24)); // favors crown top & sides, avoids hanging below trunk
      const theta = i * 2.3999632;
      const nx = Math.sin(phi) * Math.cos(theta);
      const ny = Math.cos(phi);
      const nz = Math.sin(phi) * Math.sin(theta);

      const radialJitter = 0.94 + (i % 5) * 0.045;
      const lx = lobe.cx + nx * lobe.rx * radialJitter;
      const ly = Math.max(lobe.minY, lobe.cy + ny * lobe.ry * radialJitter);
      const lz = lobe.cz + nz * lobe.rz * radialJitter;

      dummy.position.set(lx, ly, lz);
      const yaw = Math.atan2(nx, nz) + Math.sin(i * 1.7) * 0.45;
      const pitch = 0.25 + Math.max(0, 1 - ny) * 0.45;
      dummy.rotation.set(pitch, yaw, Math.sin(i * 1.3) * 0.22);
      const sc = 0.78 + (i % 4) * 0.11;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      canopyInst.setMatrixAt(i, dummy.matrix);
      canopyInst.setColorAt(i, leafPalette[i % leafPalette.length]);
    }
    canopyInst.instanceMatrix.needsUpdate = true;
    if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
    root.add(canopyInst);

    // Woven Bamboo Tea-Picking Basket on right (採茶竹簍)
    const basket = new THREE.Group();
    basket.position.set(2.06, 0.46, 0.58);
    basket.rotation.z = 0.08;
    const basketPoints = [
      new THREE.Vector2(0.42, -0.45),
      new THREE.Vector2(0.55, 0.0),
      new THREE.Vector2(0.72, 0.46),
      new THREE.Vector2(0.67, 0.48),
      new THREE.Vector2(0.50, 0.0),
      new THREE.Vector2(0.39, -0.42)
    ];
    const basketMat = new THREE.MeshToonMaterial({
      color: 0xdab27c,
      map: this.bambooTex,
      gradientMap: this.gradientMap
    });
    const basketBody = new THREE.Mesh(new THREE.LatheGeometry(basketPoints, 22), basketMat);
    basketBody.castShadow = true;
    addToonOutline(basketBody, 1.04);
    basket.add(basketBody);

    const rimTorus = new THREE.Mesh(
      new THREE.TorusGeometry(0.70, 0.055, 8, 24),
      this.toonMat(0x9b6432)
    );
    rimTorus.rotation.x = Math.PI / 2;
    rimTorus.position.y = 0.47;
    basket.add(rimTorus);

    // Woven bamboo shoulder/waist straps (台灣腰掛式採茶竹簍背帶)
    [-0.28, 0.28].forEach((sx) => {
      const strap = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.024, 6, 18, Math.PI * 0.95),
        this.toonMat(0x2c4b59)
      );
      strap.position.set(sx, 0.36, -0.45);
      strap.rotation.set(0.35, Math.PI / 2, 0.1);
      basket.add(strap);
    });

    // Inner dark weave bottom + pre-placed harvested shoots revealed inside basket
    const innerBase = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 20),
      this.toonMat(0x4c341d)
    );
    innerBase.rotation.x = -Math.PI / 2;
    innerBase.position.y = -0.15;
    basket.add(innerBase);

    const harvestedInBasket = [];
    const slotOffsets = [
      [-0.2, 0.14, 0.1],
      [0.2, 0.18, -0.05],
      [0.0, 0.22, 0.18],
      [-0.14, 0.28, -0.15],
      [0.12, 0.34, 0.06]
    ];
    slotOffsets.forEach(([sx, sy, sz], idx) => {
      const sample = this.buildRealisticTeaShoot(true, false);
      sample.group.scale.setScalar(0.82);
      sample.group.position.set(sx, sy, sz);
      sample.group.rotation.set(1.1, idx * 1.2, 0.4);
      sample.group.visible = false;
      basket.add(sample.group);
      harvestedInBasket.push(sample.group);
    });
    root.add(basket);

    // 5 Interactive tender "one-bud two-leaves" shoots crowning the 3 tea trees
    const budCoords = [
      new THREE.Vector3(-2.04, 1.48, 0.16),
      new THREE.Vector3(-1.48, 1.56, -0.10),
      new THREE.Vector3(-0.86, 1.70, 0.24),
      new THREE.Vector3(-0.36, 1.66, -0.05),
      new THREE.Vector3(0.54, 1.54, 0.10)
    ];

    const buds = [];
    const hitTargets = [];
    budCoords.forEach((pos, idx) => {
      const shoot = this.buildRealisticTeaShoot(true, true);
      shoot.group.scale.setScalar(1.12);
      shoot.group.position.copy(pos);
      shoot.group.rotation.y = idx * 0.85;
      shoot.group.userData = {
        type: 'bud',
        index: idx,
        originPos: pos.clone(),
        baseScale: 1.12,
        picked: false,
        flying: false,
        flyT: 0
      };
      shoot.hitMesh.userData = { parentShoot: shoot.group, type: 'bud' };
      buds.push(shoot.group);
      hitTargets.push(shoot.hitMesh);
      root.add(shoot.group);
    });

    // 6 Mature dark-leaf twigs along the lower outer canopy flanks (cleanly separated from upper buds)
    const oldLeafCoords = [
      new THREE.Vector3(-2.24, 1.06, 0.34),
      new THREE.Vector3(-1.42, 1.02, 0.44),
      new THREE.Vector3(-0.96, 1.12, 0.62),
      new THREE.Vector3(-0.22, 1.04, 0.58),
      new THREE.Vector3(0.24, 1.08, 0.46),
      new THREE.Vector3(0.96, 1.04, 0.22)
    ];
    const oldLeaves = [];
    oldLeafCoords.forEach((pos, idx) => {
      const oldShoot = this.buildRealisticTeaShoot(false);
      oldShoot.group.position.copy(pos);
      oldShoot.group.rotation.y = idx * 1.1;
      oldShoot.group.userData = { type: 'oldLeaf', shakeTime: 0 };
      oldShoot.hitMesh.userData = { parentShoot: oldShoot.group, type: 'oldLeaf' };
      oldLeaves.push(oldShoot.group);
      hitTargets.push(oldShoot.hitMesh);
      root.add(oldShoot.group);
    });

    this.scene.add(root);
    this.stepObjects.pluck = { root, basket, harvestedInBasket, buds, oldLeaves, hitTargets, flyingBuds: [] };
  }

  /* -----------------------------------------------------------------------
     STEP 2 SCENE: 02 遮雨棚日光萎凋 — 水泥萎凋場 + 防雨黑網棚 + 貼地白底藍邊帆布
     ----------------------------------------------------------------------- */
  buildStep2CanopyWither() {
    const root = new THREE.Group();

    // Concrete withering courtyard slab (水泥萎凋場地板)
    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.08, 4.1),
      this.toonMat(0xaeb4b6)
    );
    courtyard.position.set(0, 0.04, 0);
    courtyard.receiveShadow = true;
    addToonOutline(courtyard, 1.008);
    root.add(courtyard);

    // Concrete footings + 4 galvanized steel shelter corner posts
    const steelMat = this.toonMat(0x88969c);
    const roofSupportY = 2.48;
    const postPositions = [
      [-2.65, -1.52],
      [2.65, -1.52],
      [-2.65, 1.52],
      [2.65, 1.52]
    ];
    postPositions.forEach(([px, pz]) => {
      const footing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 0.22, 10),
        this.toonMat(0x6d7477)
      );
      footing.position.set(px, 0.15, pz);
      root.add(footing);

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.06, roofSupportY, 10),
        steelMat
      );
      post.position.set(px, roofSupportY * 0.5 + 0.06, pz);
      post.castShadow = true;
      addToonOutline(post, 1.06);
      root.add(post);
    });

    // Overhead beams & steel rafters
    [-1.52, 1.52].forEach((bz) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.08, 0.09), steelMat);
      beam.position.set(0, roofSupportY + 0.06, bz);
      addToonOutline(beam, 1.03);
      root.add(beam);
    });
    [-2.65, 0, 2.65].forEach((bx) => {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.16), steelMat);
      sideRail.position.set(bx, roofSupportY + 0.06, 0);
      root.add(sideRail);
    });

    // Overhead translucent polycarbonate rain canopy (半透明防雨浪板遮雨棚)
    const rainRoofMat = this.toonMat(0xb6d6e2, {
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide
    });
    const rainRoofLeft = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.8), rainRoofMat);
    rainRoofLeft.position.set(0, roofSupportY + 0.24, -0.82);
    rainRoofLeft.rotation.x = -Math.PI / 2 + 0.16;
    root.add(rainRoofLeft);

    const rainRoofRight = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.8), rainRoofMat);
    rainRoofRight.position.set(0, roofSupportY + 0.24, 0.82);
    rainRoofRight.rotation.x = -Math.PI / 2 - 0.16;
    root.add(rainRoofRight);

    // Overhead Black Shade Mesh Netting below the rain roof (遮陽黑網)
    const shadeNetMat = new THREE.MeshBasicMaterial({
      map: this.shadeNetTex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const shadeNet = new THREE.Mesh(new THREE.PlaneGeometry(5.26, 2.96), shadeNetMat);
    shadeNet.rotation.x = -Math.PI / 2;
    shadeNet.position.set(0, roofSupportY - 0.06, 0);
    root.add(shadeNet);

    // Grounded white-and-blue border withering canvas tarp (台灣茶廠貼地萎凋帆布，非吊床)
    const tarpW = 3.9;
    const tarpD = 2.15;
    const tarpGeo = new THREE.PlaneGeometry(tarpW, tarpD, 24, 14);
    tarpGeo.rotateX(-Math.PI / 2);
    const tarpBasePos = new Float32Array(tarpGeo.attributes.position.array);

    const tarpMat = new THREE.MeshToonMaterial({
      map: this.tarpTex,
      color: 0xf1f4f2,
      gradientMap: this.gradientMap,
      side: THREE.DoubleSide
    });
    const tarpMesh = new THREE.Mesh(tarpGeo, tarpMat);
    tarpMesh.position.y = 0.24;
    tarpMesh.castShadow = true;
    tarpMesh.receiveShadow = true;
    root.add(tarpMesh);

    // Blue woven border trim strips along front/back edges (白底藍邊帆布特徵)
    const borderMat = this.toonMat(0x2d6da3);
    [-tarpD * 0.49, tarpD * 0.49].forEach((tz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(tarpW, 0.025, 0.09), borderMat);
      strip.position.set(0, 0.015, tz);
      tarpMesh.add(strip);
    });

    // Left & Right wooden pull-bars along tarp edges (兩人手持拉動抖翻用，無吊繩)
    const leftBarGroup = new THREE.Group();
    const rightBarGroup = new THREE.Group();
    const barGeo = new THREE.CylinderGeometry(0.048, 0.048, tarpD + 0.26, 10);
    barGeo.rotateX(Math.PI / 2);
    const barMat = this.toonMat(0x8e592b);

    [leftBarGroup, rightBarGroup].forEach((bg, idx) => {
      const pole = new THREE.Mesh(barGeo, barMat);
      addToonOutline(pole, 1.06);
      bg.add(pole);

      [-tarpD * 0.5 - 0.04, tarpD * 0.5 + 0.04].forEach((gz) => {
        const grip = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.065, 0.18, 10).rotateX(Math.PI / 2),
          this.toonMat(0xc8834b)
        );
        grip.position.z = gz;
        bg.add(grip);
      });
      bg.position.set(idx === 0 ? -tarpW * 0.5 : tarpW * 0.5, 0.28, 0);
      root.add(bg);
    });

    // 64 Realistic Curved Tea Shoots spread across the courtyard tarp (wilting only, no red edge yet)
    const canopyLeaves = [];
    for (let i = 0; i < 64; i++) {
      const lx = (((i * 0.6180339887) % 1) - 0.5) * 3.2;
      const lz = (((i * 0.381966) % 1) - 0.5) * 1.65;
      const mat = this.toonMat(0x7fd452, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const lMesh = new THREE.Mesh(this.smallTeaLeafGeo, mat);
      lMesh.position.set(lx, 0.29, lz);
      const yaw = (i * 1.7) % (Math.PI * 2);
      lMesh.rotation.set(0.08, yaw, ((i % 3) - 1) * 0.12);
      lMesh.castShadow = true;
      lMesh.userData = {
        baseX: lx,
        baseZ: lz,
        baseYaw: yaw,
        phase: i * 0.53,
        mat
      };
      addToonOutline(lMesh, 1.05);
      canopyLeaves.push(lMesh);
      root.add(lMesh);
    }

    // Soft white water-vapor mist evaporating during solar withering (散失水氣，非香氣粒子)
    const aromaParticles = [];
    const pGeo = new THREE.SphereGeometry(0.085, 8, 6);
    for (let k = 0; k < 24; k++) {
      const pMat = new THREE.MeshBasicMaterial({ color: 0xeef6f4, transparent: true, opacity: 0.16 });
      const pMesh = new THREE.Mesh(pGeo, pMat);
      pMesh.position.set((Math.random() - 0.5) * 3.2, 0.35 + Math.random() * 1.35, (Math.random() - 0.5) * 1.65);
      pMesh.userData = { speed: 0.38 + Math.random() * 0.32, phase: Math.random() * Math.PI * 2, mat: pMat };
      aromaParticles.push(pMesh);
      root.add(pMesh);
    }

    this.scene.add(root);
    this.stepObjects.wither = {
      root,
      tarpMesh,
      tarpBasePos,
      tarpW,
      tarpD,
      leftBarGroup,
      rightBarGroup,
      ropes: [],
      canopyLeaves,
      aromaParticles
    };
  }

  /**
   * 輔助計算貼地萎凋帆布在 (worldX) 處因抖翻波浪產生的曲面高度
   */
  sampleTarpSurfaceY(x, swingOffset, waveAmp, wavePhase) {
    const halfW = 1.95;
    const localX = x - swingOffset;
    const u = THREE.MathUtils.clamp(localX / halfW, -1, 1);
    const groundPillow = 0.04 * (1 - u * u);
    const clothWave = Math.sin(u * 3.1 - wavePhase) * waveAmp * (1 - Math.abs(u) * 0.45);
    return 0.24 + groundPillow + clothWave;
  }

  /* -----------------------------------------------------------------------
     STEP 3 SCENE: 03 浪菁 — 台灣茶廠竹編浪菁筒（滾籠）+ 室內笳藶架背景
     ----------------------------------------------------------------------- */
  buildStep3Shake() {
    const root = new THREE.Group();

    // Background stacked indoor stainless-steel carts with round bamboo 笳藶 trays (matching factory photos)
    const rackMetalMat = this.toonMat(0x63757e);
    const rackRimMat = this.toonMat(0xd5b07a);
    const rackLeafMat = this.toonMat(0x4b7c3c);
    [-2.75, 2.75].forEach((rx) => {
      const rack = new THREE.Group();
      rack.position.set(rx, 0, -2.55);
      [-0.65, 0.65].forEach((px) => {
        [-0.5, 0.5].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.25, 8), rackMetalMat);
          post.position.set(px, 1.62, pz);
          rack.add(post);
        });
      });
      for (let tier = 0; tier < 6; tier++) {
        const ty = 0.45 + tier * 0.48;
        const shelfTray = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.09, 20), rackRimMat);
        shelfTray.position.set(0, ty, 0);
        addToonOutline(shelfTray, 1.03);
        rack.add(shelfTray);
        const shelfBed = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 18), rackLeafMat);
        shelfBed.position.set(0, ty + 0.04, 0);
        rack.add(shelfBed);
      }
      root.add(rack);
    });

    // White/blue-border ground tarp spread beneath the bamboo tumbling cage
    const floorTarp = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.04, 2.45),
      this.toonMat(0xf0f3f1)
    );
    floorTarp.position.set(0, 0.02, 0.05);
    floorTarp.receiveShadow = true;
    root.add(floorTarp);
    [-1.18, 1.18].forEach((bz) => {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.045, 0.1), this.toonMat(0x2d6da3));
      edge.position.set(0, 0.022, 0.05 + bz);
      root.add(edge);
    });

    // Twin dark-steel A-frame stands supporting horizontal bamboo cage axle
    const standMat = this.toonMat(0x3a4c55);
    [-1.48, 1.48].forEach((sx) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 1.55), standMat);
      base.position.set(sx, 0.09, 0.05);
      addToonOutline(base, 1.03);
      root.add(base);

      [-0.45, 0.45].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.25, 0.11), standMat);
        leg.position.set(sx, 0.68, 0.05 + lz * 0.55);
        leg.rotation.x = lz > 0 ? -0.32 : 0.32;
        leg.castShadow = true;
        addToonOutline(leg, 1.04);
        root.add(leg);
      });

      const bearing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.18, 14).rotateZ(Math.PI / 2),
        this.toonMat(0xc8834b)
      );
      bearing.position.set(sx, 1.28, 0.05);
      root.add(bearing);
    });

    // Side factory-green electric motor driving the cage slowly
    const motorBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.46), this.toonMat(0x2f7d58));
    motorBox.position.set(1.78, 0.52, 0.05);
    motorBox.castShadow = true;
    addToonOutline(motorBox, 1.04);
    root.add(motorBox);

    const driveBelt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.08), this.toonMat(0x2a3136));
    driveBelt.position.set(1.62, 0.90, 0.05);
    driveBelt.rotation.z = 0.18;
    root.add(driveBelt);

    // Horizontal Bamboo Tumbling Cage (台灣茶廠竹編浪菁筒)
    const cagePivot = new THREE.Group();
    cagePivot.position.set(0, 1.28, 0.05);

    const bambooDrumGroup = new THREE.Group();
    const cageRadius = 0.96;
    const cageLength = 2.62;

    // Axle bar passing cleanly through the drum
    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 3.25, 10).rotateZ(Math.PI / 2),
      this.toonMat(0x88969c)
    );
    bambooDrumGroup.add(axle);

    // Translucent woven bamboo mesh shell so inner tumbling leaves are unmistakably visible
    const meshShellMat = new THREE.MeshToonMaterial({
      map: this.bambooTex,
      color: 0xd9b37c,
      gradientMap: this.gradientMap,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    });
    const meshShell = new THREE.Mesh(
      new THREE.CylinderGeometry(cageRadius - 0.02, cageRadius - 0.02, cageLength, 24, 1, true).rotateZ(Math.PI / 2),
      meshShellMat
    );
    bambooDrumGroup.add(meshShell);

    // 16 spaced bamboo longitudinal ribs/slats forming the iconic open woven cage
    const slatMat = new THREE.MeshToonMaterial({
      map: this.bambooTex,
      color: 0xd8ae73,
      gradientMap: this.gradientMap
    });
    for (let s = 0; s < 16; s++) {
      const a = (s / 16) * Math.PI * 2;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(cageLength, 0.045, 0.105), slatMat);
      slat.position.set(0, Math.cos(a) * cageRadius, Math.sin(a) * cageRadius);
      slat.rotation.x = a;
      slat.castShadow = true;
      addToonOutline(slat, 1.03);
      bambooDrumGroup.add(slat);
    }

    // 4 solid bamboo hoop rings + twin woven end-caps with spokes
    const hoopMat = this.toonMat(0x9e6a35);
    [-1.28, -0.44, 0.44, 1.28].forEach((hx) => {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(cageRadius + 0.025, 0.048, 8, 32).rotateY(Math.PI / 2),
        hoopMat
      );
      hoop.position.x = hx;
      addToonOutline(hoop, 1.03);
      bambooDrumGroup.add(hoop);
    });
    [-1.28, 1.28].forEach((ex) => {
      const endDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(cageRadius, cageRadius, 0.05, 24).rotateZ(Math.PI / 2),
        new THREE.MeshToonMaterial({ map: this.bambooTex, color: 0xc89a60, gradientMap: this.gradientMap })
      );
      endDisc.position.x = ex;
      addToonOutline(endDisc, 1.02);
      bambooDrumGroup.add(endDisc);
    });

    // Hinged loading hatch trim frame visible on front slope of the bamboo cage
    const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.42), hoopMat);
    hatchFrame.position.set(0, cageRadius + 0.04, 0);
    bambooDrumGroup.add(hatchFrame);

    cagePivot.add(bambooDrumGroup);

    // 52 curved tea leaves tumbling gently INSIDE the open-slat bamboo cage
    const shakeLeaves = [];
    for (let i = 0; i < 52; i++) {
      const startAng = -Math.PI * 0.85 + ((i * 0.31) % 1) * Math.PI * 1.15;
      const xSlot = -1.06 + ((i * 0.6180339887) % 1) * 2.12;
      const rad = 0.72 + (i % 3) * 0.06;
      const mat = this.toonMat(0x6fc44a, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const leaf = new THREE.Mesh(this.smallTeaLeafGeo, mat);
      const scale = 0.88 + (i % 4) * 0.08;
      leaf.scale.setScalar(scale);

      const bx = xSlot;
      const by = Math.sin(startAng) * rad;
      const bz = Math.cos(startAng) * rad;
      leaf.position.set(bx, by, bz);
      leaf.rotation.set(startAng * 0.6, (i * 1.3) % (Math.PI * 2), 0.14);
      leaf.castShadow = true;

      leaf.userData = {
        baseAngle: startAng,
        angle: startAng,
        xSlot,
        radius: rad,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        mode: 'ride',
        fallY: by,
        fallZ: bz,
        fallVy: 0,
        fallVz: 0,
        stagger: (i % 8) * 0.04,
        isSubtleWarm: i % 4 === 0,
        mat
      };
      cagePivot.add(leaf);
      shakeLeaves.push(leaf);
    }

    root.add(cagePivot);

    // 18 delicate orchid-gold floral aroma particles rising during rest (靜置走水)
    const aromaParticles = [];
    const pGeo = new THREE.SphereGeometry(0.055, 8, 6);
    for (let i = 0; i < 18; i++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf6e6b4 : 0xf2ccd4,
        transparent: true,
        opacity: 0.0
      });
      const pMesh = new THREE.Mesh(pGeo, pMat);
      const a = (i / 18) * Math.PI * 2;
      const r = 0.35 + (i % 4) * 0.28;
      pMesh.position.set(Math.cos(a) * r, 1.55 + (i % 5) * 0.2, Math.sin(a) * r * 0.6 + 0.05);
      pMesh.userData = {
        speed: 0.38 + (i % 4) * 0.14,
        phase: i * 0.9,
        baseX: Math.cos(a) * r,
        mat: pMat
      };
      root.add(pMesh);
      aromaParticles.push(pMesh);
    }

    root.visible = false;
    this.scene.add(root);
    this.stepObjects.shake = {
      root,
      trayGroup: cagePivot,
      cagePivot,
      bambooDrumGroup,
      shakeLeaves,
      aromaParticles
    };
  }

  /* -----------------------------------------------------------------------
     STEP 4 SCENE: 04 殺菁 — 台灣茶廠斜傾式不鏽鋼滾筒殺菁機 + 溫控電箱 + 接茶大笳藶
     ----------------------------------------------------------------------- */
  buildStep3RotaryDrum() {
    const root = new THREE.Group();

    // Heavy industrial cast-iron base & roller stand on workshop floor
    const standMat = this.toonMat(0x2d434e);
    const steelFrameMat = this.toonMat(0x475a64);

    const floorSkid = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.24, 2.2), standMat);
    floorSkid.position.set(0.15, 0.12, 0);
    floorSkid.castShadow = true;
    addToonOutline(floorSkid, 1.02);
    root.add(floorSkid);

    // Classic Taiwanese blue digital temperature control cabinet on right side (matching 513388.jpg)
    const ctrlBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.44), this.toonMat(0x266294));
    ctrlBox.position.set(1.56, 1.38, -0.18);
    ctrlBox.castShadow = true;
    addToonOutline(ctrlBox, 1.04);
    root.add(ctrlBox);

    const ctrlPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.1), steelFrameMat);
    ctrlPost.position.set(1.56, 0.56, -0.18);
    root.add(ctrlPost);

    const ctrlScreen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.03), this.toonMat(0x16242b));
    ctrlScreen.position.set(1.56, 1.62, 0.05);
    root.add(ctrlScreen);

    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.035), new THREE.MeshBasicMaterial({ color: 0x67d170 }));
    ledStrip.position.set(1.56, 1.62, 0.055);
    root.add(ledStrip);

    // Large round woven bamboo catching tray (大笳藶) on floor in front of tilted drum mouth (EMPTY at start!)
    const catchTray = new THREE.Group();
    catchTray.position.set(-0.55, 0.08, 2.20);
    const catchBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.90, 0.06, 28),
      new THREE.MeshToonMaterial({ map: this.bambooTex, color: 0xd9b37c, gradientMap: this.gradientMap })
    );
    catchBase.receiveShadow = true;
    addToonOutline(catchBase, 1.03);
    catchTray.add(catchBase);
    const catchRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.94, 0.055, 8, 28).rotateX(Math.PI / 2),
      this.toonMat(0xede6d6)
    );
    catchRim.position.y = 0.05;
    catchTray.add(catchRim);

    // Heaped 3D mound of fixed jade-green tea leaves (hidden initially, grows as drum pours out!)
    const catchPileGroup = new THREE.Group();
    catchPileGroup.visible = false;
    catchPileGroup.scale.set(0.01, 0.01, 0.01);
    const moundGeo = new THREE.SphereGeometry(0.76, 18, 12);
    moundGeo.scale(1, 0.24, 1);
    const moundMesh = new THREE.Mesh(moundGeo, this.toonMat(0x367d40));
    moundMesh.position.y = 0.06;
    moundMesh.receiveShadow = true;
    catchPileGroup.add(moundMesh);

    const pileShades = [0x367d40, 0x428c4b, 0x2f6e38];
    for (let i = 0; i < 24; i++) {
      const pLeaf = new THREE.Mesh(
        this.smallTeaLeafGeo,
        this.toonMat(pileShades[i % pileShades.length], { map: this.leafVeinTex, side: THREE.DoubleSide })
      );
      const a = i * 2.39996;
      const r = Math.sqrt((i + 0.5) / 24) * 0.66;
      const py = 0.14 + Math.max(0, 1 - (r / 0.72) ** 2) * 0.11;
      pLeaf.position.set(Math.cos(a) * r, py, Math.sin(a) * r);
      pLeaf.rotation.set(0.3 + (i % 3) * 0.18, a, ((i % 2) ? 0.25 : -0.25));
      pLeaf.scale.setScalar(1.05 + (i % 3) * 0.12);
      catchPileGroup.add(pLeaf);
    }
    catchTray.add(catchPileGroup);

    // Soft hot-leaf steam puffs rising from the freshly discharged 大笳藶
    const catchSteam = [];
    const catchSteamGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (let i = 0; i < 8; i++) {
      const csMat = new THREE.MeshBasicMaterial({ color: 0xfbf6ed, transparent: true, opacity: 0.42 });
      const csMesh = new THREE.Mesh(catchSteamGeo, csMat);
      csMesh.visible = false;
      csMesh.position.set((Math.random() - 0.5) * 0.85, 0.28 + Math.random() * 0.65, (Math.random() - 0.5) * 0.85);
      csMesh.userData = { speed: 0.45 + Math.random() * 0.35, phase: i * 0.8, baseY: 0.25, mat: csMat };
      catchSteam.push(csMesh);
      catchTray.add(csMesh);
    }
    root.add(catchTray);

    // Upward-tilted (~26 deg) Taiwanese stainless pan-firer pivot!
    const machinePivot = new THREE.Group();
    machinePivot.position.set(0.14, 1.72, -0.05);
    machinePivot.rotation.set(-0.46, -0.42, 0);

    // 4 rubber/steel drive rollers supporting bottom of cylinder
    [[-0.82, -0.78], [0.82, -0.78], [-0.82, 0.78], [0.82, 0.78]].forEach(([rx, rz]) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.34, 14).rotateX(Math.PI / 2),
        this.toonMat(0x1f282e)
      );
      wheel.position.set(rx, -1.16, rz);
      machinePivot.add(wheel);

      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.22), standMat);
      bracket.position.set(rx, -1.34, rz);
      machinePivot.add(bracket);
    });

    // Bottom gas burner manifold positioned cleanly BELOW outer cylinder wall (-1.12)
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.8), steelFrameMat);
    firebox.position.set(0, -1.46, -0.05);
    machinePivot.add(firebox);

    const flameMats = [];
    const flameGeo = new THREE.ConeGeometry(0.072, 0.22, 8);
    for (let f = 0; f < 6; f++) {
      const fMat = new THREE.MeshBasicMaterial({ color: 0xff8a3d });
      const fMesh = new THREE.Mesh(flameGeo, fMat);
      fMesh.position.set((f % 2 === 0 ? -0.2 : 0.2), -1.25, -0.62 + Math.floor(f / 2) * 0.56);
      machinePivot.add(fMesh);
      flameMats.push({ mesh: fMesh, mat: fMat, idx: f });
    }

    // Rotating Cylindrical Fixation Drum (spins continuously around local Z axis!)
    const drumGroup = new THREE.Group();
    const drumRadius = 1.12;
    const drumLength = 2.45;
    const drumPoints = [
      new THREE.Vector2(0.0, -drumLength * 0.5),
      new THREE.Vector2(drumRadius, -drumLength * 0.5),
      new THREE.Vector2(drumRadius, drumLength * 0.5),
      new THREE.Vector2(drumRadius - 0.08, drumLength * 0.5),
      new THREE.Vector2(drumRadius - 0.08, -drumLength * 0.5 + 0.12),
      new THREE.Vector2(0.0, -drumLength * 0.5 + 0.12)
    ];
    const drumGeo = new THREE.LatheGeometry(drumPoints, 32);
    drumGeo.rotateX(Math.PI / 2); // Align lathe Y axis -> local Z axis (mouth opens at +Z!)

    const drumOuterMat = new THREE.MeshToonMaterial({
      color: 0xc5d0d4,
      map: this.steelTex,
      gradientMap: this.gradientMap,
      side: THREE.DoubleSide
    });
    const drumShell = new THREE.Mesh(drumGeo, drumOuterMat);
    drumShell.castShadow = true;
    addToonOutline(drumShell, 1.025);
    drumGroup.add(drumShell);

    // Dark seasoned inner cast-iron barrel liner
    const innerBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(drumRadius - 0.085, drumRadius - 0.085, drumLength - 0.14, 28, 1, true).rotateX(Math.PI / 2),
      this.toonMat(0x252d33, { side: THREE.BackSide })
    );
    innerBarrel.position.z = 0.06;
    drumGroup.add(innerBarrel);

    // Exterior reinforcing rings + front rolled bronze-steel rim
    [-0.78, 0.78].forEach((rz) => {
      const beltRing = new THREE.Mesh(
        new THREE.TorusGeometry(drumRadius + 0.02, 0.045, 8, 32),
        this.toonMat(0xc8834b)
      );
      beltRing.position.z = rz;
      drumGroup.add(beltRing);
    });
    const mouthLip = new THREE.Mesh(
      new THREE.TorusGeometry(drumRadius - 0.02, 0.055, 8, 32),
      this.toonMat(0x9eaab0)
    );
    mouthLip.position.z = drumLength * 0.5;
    drumGroup.add(mouthLip);

    // 4 Internal tumbling lifting paddles (內壁炒菁導葉) clearly visible rotating inside mouth!
    const baffleMat = this.toonMat(0x526570);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2;
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, drumLength * 0.82), baffleMat);
      const br = drumRadius - 0.20;
      baffle.position.set(Math.cos(ang) * br, Math.sin(ang) * br, 0.05);
      baffle.rotation.z = ang + Math.PI / 2;
      drumGroup.add(baffle);
    }

    // Rear drive axle cap
    const rearHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.38, 12).rotateX(Math.PI / 2),
      steelFrameMat
    );
    rearHub.position.z = -drumLength * 0.5 - 0.14;
    drumGroup.add(rearHub);

    machinePivot.add(drumGroup);

    // 48 Tea Leaves continuously riding up drum wall and waterfall-tumbling inside!
    const drumLeaves = [];
    for (let i = 0; i < 48; i++) {
      const lMat = this.toonMat(0x63bd49, { map: this.leafVeinTex, side: THREE.DoubleSide });
      const leaf = new THREE.Mesh(this.smallTeaLeafGeo, lMat);
      const startAng = -Math.PI * 0.8 + (i / 48) * Math.PI * 1.4;
      const zSlot = -0.78 + ((i * 0.37) % 1) * 1.72;
      leaf.userData = {
        mode: i % 3 === 0 ? 'fall' : 'ride',
        angle: startAng,
        zSlot,
        radius: 0.86 - (i % 4) * 0.05,
        fallX: (Math.random() - 0.5) * 0.6,
        fallY: 0.4 - Math.random() * 0.8,
        fallVx: (Math.random() - 0.5) * 0.35,
        fallVy: -0.25,
        spinX: Math.random() * 6,
        spinY: Math.random() * 6,
        mat: lMat
      };
      addToonOutline(leaf, 1.05);
      drumLeaves.push(leaf);
      machinePivot.add(leaf);
    }

    // Raw grassy vapor / white steam billowing out of front drum mouth
    const steamParticles = [];
    const steamGeo = new THREE.SphereGeometry(0.13, 8, 6);
    for (let i = 0; i < 22; i++) {
      const sMat = new THREE.MeshBasicMaterial({ color: 0xd5ebd9, transparent: true, opacity: 0.44 });
      const sp = new THREE.Mesh(steamGeo, sMat);
      sp.position.set((Math.random() - 0.5) * 1.15, -0.15 + Math.random() * 1.5, drumLength * 0.5 + Math.random() * 0.7);
      sp.userData = { speed: 0.65 + Math.random() * 0.55, mat: sMat };
      steamParticles.push(sp);
      machinePivot.add(sp);
    }

    const mouthAnchor = new THREE.Object3D();
    mouthAnchor.position.set(0, -0.52, drumLength * 0.5);
    machinePivot.add(mouthAnchor);

    // 36 staggered pouring leaves cascading from tilted drum mouth into floor 大笳藶 on completion
    const dischargeLeaves = [];
    const pourLeafMat = this.toonMat(0x3b8444, { map: this.leafVeinTex, side: THREE.DoubleSide });
    for (let i = 0; i < 36; i++) {
      const dl = new THREE.Mesh(this.smallTeaLeafGeo, pourLeafMat);
      dl.visible = false;
      dl.scale.setScalar(1.08 + (i % 3) * 0.14);
      const a = i * 2.39996;
      const r = Math.sqrt(((i + 0.5) / 36)) * 0.64;
      dl.userData = {
        delay: (i / 36) * 0.70,
        duration: 0.38 + (i % 4) * 0.033,
        sx: ((i % 7) - 3) * 0.11,
        sy: ((i % 3) - 1) * 0.08,
        sz: (i % 5) * 0.035,
        tx: Math.cos(a) * r,
        tz: Math.sin(a) * r,
        spinX: 5.5 + (i % 4) * 1.4,
        spinY: 4.2 + (i % 3) * 1.5
      };
      addToonOutline(dl, 1.05);
      dischargeLeaves.push(dl);
      root.add(dl);
    }

    root.add(machinePivot);
    this.scene.add(root);
    this.stepObjects.panfire = {
      root,
      machinePivot,
      drumGroup,
      drumLeaves,
      steamParticles,
      flameMats,
      mouthAnchor,
      catchTray,
      catchPileGroup,
      dischargeLeaves,
      catchSteam
    };
  }

  /* -----------------------------------------------------------------------
     STEP 4 SCENE: 04 布球團揉 — 平揉包布球機 + 右側竹箕解塊茶樣對照
     ----------------------------------------------------------------------- */
  buildStep4ClothRoll() {
    const root = new THREE.Group();

    // Left: Taiwanese Cloth-Ball Flat Kneading Machine (平揉機)
    const machineGroup = new THREE.Group();
    machineGroup.position.set(-0.78, 0, -0.05);

    const basePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.28, 0.68, 24),
      this.toonMat(0x2d434e)
    );
    basePedestal.position.y = 0.34;
    basePedestal.castShadow = true;
    addToonOutline(basePedestal, 1.025);
    machineGroup.add(basePedestal);

    // Lower grooved radial kneading table (帶放射稜條的揉捻盤)
    const lowerDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.46, 0.14, 32),
      this.toonMat(0xc7955b)
    );
    lowerDisc.position.y = 0.74;
    lowerDisc.receiveShadow = true;
    addToonOutline(lowerDisc, 1.025);
    machineGroup.add(lowerDisc);

    // 14 raised radial kneading ribs on the tray surface
    const ribMat = this.toonMat(0x8e592b);
    for (let r = 0; r < 14; r++) {
      const a = (r / 14) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 1.15), ribMat);
      rib.position.set(Math.sin(a) * 0.72, 0.82, Math.cos(a) * 0.72);
      rib.rotation.y = a;
      machineGroup.add(rib);
    }

    // Four-post classic Taiwanese factory-green steel gantry frame (matching 513390.jpg)
    const greenSteelMat = this.toonMat(0x2f7d58);
    [[-1.26, -1.26], [1.26, -1.26], [-1.26, 1.26], [1.26, 1.26]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.38, 0.14), greenSteelMat);
      col.position.set(px, 1.24, pz);
      col.castShadow = true;
      addToonOutline(col, 1.03);
      machineGroup.add(col);
    });
    [-1.26, 1.26].forEach((bz) => {
      const railX = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.16, 0.14), greenSteelMat);
      railX.position.set(0, 2.42, bz);
      addToonOutline(railX, 1.025);
      machineGroup.add(railX);
    });
    [-1.26, 1.26].forEach((bx) => {
      const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 2.68), greenSteelMat);
      railZ.position.set(bx, 2.42, 0);
      addToonOutline(railZ, 1.025);
      machineGroup.add(railZ);
    });
    const centerBridge = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.18, 0.28), greenSteelMat);
    centerBridge.position.set(0, 2.42, 0);
    addToonOutline(centerBridge, 1.025);
    machineGroup.add(centerBridge);

    // Top motor gearbox housing + front-right button control box
    const motorCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.36, 14), this.toonMat(0x475a64));
    motorCap.position.set(0, 2.68, 0);
    addToonOutline(motorCap, 1.04);
    machineGroup.add(motorCap);

    const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.16), this.toonMat(0xd5dbde));
    switchBox.position.set(1.26, 1.56, 1.38);
    addToonOutline(switchBox, 1.05);
    machineGroup.add(switchBox);
    const btnGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2ea043 }));
    btnGreen.position.set(1.26, 1.62, 1.47);
    machineGroup.add(btnGreen);
    const btnRed = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd03b31 }));
    btnRed.position.set(1.26, 1.50, 1.47);
    machineGroup.add(btnRed);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12), this.toonMat(0xb6c2c8));
    shaft.position.set(0, 2.18, 0);
    machineGroup.add(shaft);

    // Eccentric orbiting upper compression disc + tightly wrapped white cotton cloth ball
    const pressArm = new THREE.Group();
    pressArm.position.set(0, 0.84, 0);

    const upperPressPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.16, 0.14, 28),
      this.toonMat(0x465b66)
    );
    upperPressPlate.position.set(0.18, 1.05, 0);
    upperPressPlate.castShadow = true;
    addToonOutline(upperPressPlate, 1.03);
    pressArm.add(upperPressPlate);

    const crankPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 12), this.toonMat(0xc8834b));
    crankPivot.position.set(0.18, 1.2, 0);
    pressArm.add(crankPivot);

    // Cotton Cloth Ball (緊紮白色棉布茶球) between plate & ridged disc
    const clothBall = new THREE.Group();
    clothBall.position.set(0.18, 0.50, 0);
    const clothMat = this.toonMat(0xf4eee1);
    const mainBag = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 2), clothMat);
    mainBag.scale.set(1.12, 0.72, 1.12);
    mainBag.castShadow = true;
    addToonOutline(mainBag, 1.045);
    clothBall.add(mainBag);

    const topKnot = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 10), clothMat);
    topKnot.position.y = 0.52;
    topKnot.rotation.z = Math.PI;
    addToonOutline(topKnot, 1.05);
    clothBall.add(topKnot);

    const bindingRope = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.048, 8, 20),
      this.toonMat(0xc8834b)
    );
    bindingRope.rotation.x = Math.PI / 2;
    bindingRope.position.y = 0.36;
    clothBall.add(bindingRope);

    pressArm.add(clothBall);
    machineGroup.add(pressArm);
    root.add(machineGroup);

    // Right-Front: Tilted Woven Bamboo Inspection Scoop (竹箕解塊茶樣盤)
    const scoopGroup = new THREE.Group();
    scoopGroup.position.set(1.62, 0.54, 0.45);
    scoopGroup.rotation.set(0.42, -0.45, 0.05);

    const scoopDish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.85, 0.14, 24),
      new THREE.MeshToonMaterial({ map: this.bambooTex, color: 0xdfb984, gradientMap: this.gradientMap })
    );
    scoopDish.receiveShadow = true;
    addToonOutline(scoopDish, 1.03);
    scoopGroup.add(scoopDish);

    const scoopRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.048, 8, 28),
      this.toonMat(0x8e592b)
    );
    scoopRim.rotation.x = Math.PI / 2;
    scoopRim.position.y = 0.06;
    scoopGroup.add(scoopRim);

    // 36 sample tea items inside the bamboo scoop morphing from loose strips -> compact hemispherical pellets
    const samplePellets = [];
    const sampleGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (let i = 0; i < 36; i++) {
      const a = i * 2.39996;
      const r = Math.sqrt(i / 36) * 0.68;
      const mMat = this.toonMat(0x52a349);
      const item = new THREE.Mesh(sampleGeo, mMat);
      item.position.set(Math.cos(a) * r, 0.11 + (i % 3) * 0.02, Math.sin(a) * r);
      item.scale.set(1.75, 0.28, 0.58);
      item.rotation.y = a + Math.PI * 0.35;
      item.userData = { mat: mMat };
      addToonOutline(item, 1.06);
      samplePellets.push(item);
      scoopGroup.add(item);
    }
    root.add(scoopGroup);

    this.scene.add(root);
    this.stepObjects.roll = { root, pressArm, clothBall, mainBag, samplePellets };
  }

  /* -----------------------------------------------------------------------
     STEP 6 SCENE: 06 乾燥 — 台灣茶廠甲種不鏽鋼履帶式熱風乾燥機（matching 513382.jpg）
     ----------------------------------------------------------------------- */
  buildStep5Roast() {
    const root = new THREE.Group();
    const dryerBody = new THREE.Group();

    const factoryGreen = this.toonMat(0x2f7d58);
    const steelMat = new THREE.MeshToonMaterial({
      color: 0xc8d2d6,
      map: this.steelTex,
      gradientMap: this.gradientMap
    });
    const darkSteel = this.toonMat(0x41535c);

    // Main insulated hot-air drying chamber housing
    const chamber = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.65, 1.85), factoryGreen);
    chamber.position.set(0, 0.96, -0.72);
    chamber.castShadow = true;
    chamber.receiveShadow = true;
    addToonOutline(chamber, 1.02);
    dryerBody.add(chamber);

    const baseSkid = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.16, 2.02), darkSteel);
    baseSkid.position.set(0, 0.08, -0.72);
    dryerBody.add(baseSkid);

    [-1.40, 1.40].forEach((sx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 1.56), steelMat);
      panel.position.set(sx, 0.98, -0.72);
      addToonOutline(panel, 1.03);
      dryerBody.add(panel);
    });
    const throat = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.42, 0.16), this.toonMat(0x202b30));
    throat.position.set(0, 1.18, 0.22);
    dryerBody.add(throat);

    // Top blower fan drum & stainless exhaust chimney duct
    const blower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 20), this.toonMat(0x3a6e54));
    blower.position.set(-0.55, 1.96, -0.72);
    addToonOutline(blower, 1.04);
    dryerBody.add(blower);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.05, 18), steelMat);
    chimney.position.set(0.68, 2.30, -0.82);
    addToonOutline(chimney, 1.04);
    dryerBody.add(chimney);

    const chimneyCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 16), steelMat);
    chimneyCap.position.set(0.68, 2.92, -0.82);
    dryerBody.add(chimneyCap);

    // Right-side temperature control cabinet with glowing heater status lamp
    const ctrlPanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.36), this.toonMat(0x266294));
    ctrlPanel.position.set(1.62, 1.24, -0.20);
    addToonOutline(ctrlPanel, 1.04);
    dryerBody.add(ctrlPanel);

    const heaterLampMat = new THREE.MeshBasicMaterial({ color: 0x7c8c84 });
    const heaterLamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), heaterLampMat);
    heaterLamp.position.set(1.62, 1.44, 0.0);
    dryerBody.add(heaterLamp);

    const tempGauge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.03), this.toonMat(0x16242b));
    tempGauge.position.set(1.62, 1.24, 0.0);
    dryerBody.add(tempGauge);

    // Protruding front stainless-steel slatted conveyor feed deck (履帶網帶進料口)
    const conveyorGroup = new THREE.Group();
    conveyorGroup.position.set(0, 0.96, 1.0);
    conveyorGroup.rotation.x = -0.10;

    const deckPlate = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.10, 1.62), steelMat);
    deckPlate.receiveShadow = true;
    deckPlate.castShadow = true;
    addToonOutline(deckPlate, 1.025);
    conveyorGroup.add(deckPlate);

    [-1.04, 1.04].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 1.68), steelMat);
      rail.position.set(rx, 0.10, 0);
      addToonOutline(rail, 1.03);
      conveyorGroup.add(rail);
    });

    [-0.96, 0.96].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), darkSteel);
      leg.position.set(lx, -0.48, 0.65);
      leg.castShadow = true;
      conveyorGroup.add(leg);
    });

    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.06, 14).rotateZ(Math.PI / 2), darkSteel);
    roller.position.set(0, 0.0, 0.80);
    conveyorGroup.add(roller);

    // 10 animated metallic conveyor mesh slats scrolling into the dryer throat
    const beltSlats = [];
    const slatMat = this.toonMat(0x6e7f88);
    for (let s = 0; s < 10; s++) {
      const zLocal = -0.72 + (s / 10) * 1.48;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.025, 0.055), slatMat);
      slat.position.set(0, 0.062, zLocal);
      slat.userData = { zLocal };
      conveyorGroup.add(slat);
      beltSlats.push(slat);
    }

    // 72 fresh damp rolled Oolong tea pellets traveling smoothly into the dryer throat
    const roastPellets = [];
    const freshIncomingColors = [0x5c9648, 0x67a352, 0x528a3f];
    const pelletGeo = new THREE.SphereGeometry(0.082, 8, 6);
    for (let i = 0; i < 72; i++) {
      const px = -0.82 + ((i * 0.6180339887) % 1) * 1.64;
      const pz = -0.68 + ((i / 72)) * 1.42;
      const pMat = this.toonMat(freshIncomingColors[i % freshIncomingColors.length]);
      const pMesh = new THREE.Mesh(pelletGeo, pMat);
      pMesh.scale.set(1.12, 0.72, 0.96);
      pMesh.position.set(px, 0.115 + (i % 2) * 0.02, pz);
      pMesh.rotation.y = i * 1.7;
      pMesh.userData = { mat: pMat, baseX: px, zLocal: pz };
      addToonOutline(pMesh, 1.05);
      roastPellets.push(pMesh);
      conveyorGroup.add(pMesh);
    }

    dryerBody.add(conveyorGroup);

    // Left-side stainless discharge chute (出茶滑槽) guiding dried pellets into floor 大笳藶
    const outfeedMouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.62), this.toonMat(0x202b30));
    outfeedMouth.position.set(-1.41, 0.90, -0.42);
    dryerBody.add(outfeedMouth);

    const chuteGroup = new THREE.Group();
    chuteGroup.position.set(-1.82, 0.66, -0.40);
    chuteGroup.rotation.z = 0.38;
    const chuteBottom = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.54), steelMat);
    chuteBottom.castShadow = true;
    chuteBottom.receiveShadow = true;
    addToonOutline(chuteBottom, 1.03);
    chuteGroup.add(chuteBottom);

    [-0.26, 0.26].forEach((cz) => {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.05), steelMat);
      sideRail.position.set(0, 0.07, cz);
      addToonOutline(sideRail, 1.03);
      chuteGroup.add(sideRail);
    });
    dryerBody.add(chuteGroup);

    const chuteSupport = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), darkSteel);
    chuteSupport.position.set(-1.72, 0.34, -0.40);
    dryerBody.add(chuteSupport);

    root.add(dryerBody);

    // Floor woven bamboo catching tray (大笳藶) on left side of dryer (clearly outside baseSkid)
    const dryerCatchTray = new THREE.Group();
    dryerCatchTray.position.set(-2.52, 0.08, -0.34);
    const dTrayBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.81, 0.06, 28),
      new THREE.MeshToonMaterial({ map: this.bambooTex, color: 0xd9b37c, gradientMap: this.gradientMap })
    );
    dTrayBase.receiveShadow = true;
    addToonOutline(dTrayBase, 1.03);
    dryerCatchTray.add(dTrayBase);

    const dTrayRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.05, 8, 28).rotateX(Math.PI / 2),
      this.toonMat(0xede6d6)
    );
    dTrayRim.position.y = 0.05;
    dryerCatchTray.add(dTrayRim);

    // Dried Oolong mound accumulating inside 大笳藶 as drying progresses
    const driedPileMat = this.toonMat(0x3e5235);
    const driedPileGroup = new THREE.Group();
    driedPileGroup.visible = false;
    driedPileGroup.scale.set(0.01, 0.01, 0.01);

    const dMoundGeo = new THREE.SphereGeometry(0.70, 16, 10);
    dMoundGeo.scale(1, 0.24, 1);
    const dMound = new THREE.Mesh(dMoundGeo, driedPileMat);
    dMound.position.y = 0.05;
    driedPileGroup.add(dMound);

    for (let i = 0; i < 34; i++) {
      const dp = new THREE.Mesh(pelletGeo, driedPileMat);
      dp.scale.set(0.86, 0.64, 0.80);
      const a = i * 2.39996;
      const r = Math.sqrt((i + 0.5) / 34) * 0.58;
      const py = 0.11 + Math.max(0, 1 - (r / 0.66) ** 2) * 0.11;
      dp.position.set(Math.cos(a) * r, py, Math.sin(a) * r);
      dp.rotation.y = a;
      driedPileGroup.add(dp);
    }
    dryerCatchTray.add(driedPileGroup);
    root.add(dryerCatchTray);

    // 26 continuous pellets sliding down the stainless chute and free-falling into floor 大笳藶
    const fallingDriedPellets = [];
    for (let i = 0; i < 26; i++) {
      const fp = new THREE.Mesh(pelletGeo, driedPileMat);
      fp.scale.set(0.86, 0.64, 0.80);
      fp.visible = false;
      const a = i * 2.39996;
      const r = Math.sqrt(((i % 13) + 0.5) / 13) * 0.56;
      fp.userData = {
        t: i / 26,
        zJitter: (((i * 0.6180339887) % 1) - 0.5) * 0.36,
        lx: Math.cos(a) * r,
        lz: Math.sin(a) * r,
        spin: 3.5 + (i % 4) * 1.1
      };
      addToonOutline(fp, 1.05);
      fallingDriedPellets.push(fp);
      root.add(fp);
    }

    // Gentle moisture steam rising from chimney & mesh deck (thins as moisture < 4%)
    const vaporParticles = [];
    const vGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (let i = 0; i < 22; i++) {
      const vMat = new THREE.MeshBasicMaterial({ color: 0xfbf6ed, transparent: true, opacity: 0.50 });
      const vMesh = new THREE.Mesh(vGeo, vMat);
      const isChimney = i < 8;
      vMesh.position.set(
        isChimney ? 0.68 + (Math.random() - 0.5) * 0.35 : (Math.random() - 0.5) * 1.5,
        isChimney ? 3.05 + Math.random() * 1.1 : 1.18 + Math.random() * 1.25,
        isChimney ? -0.82 + (Math.random() - 0.5) * 0.35 : 0.45 + Math.random() * 1.05
      );
      vMesh.userData = {
        speed: 0.6 + Math.random() * 0.45,
        baseY: isChimney ? 3.0 : 1.15,
        maxY: isChimney ? 4.3 : 2.95,
        mat: vMat
      };
      vaporParticles.push(vMesh);
      root.add(vMesh);
    }

    this.scene.add(root);
    this.stepObjects.roast = {
      root,
      basketMesh: dryerBody,
      emberDiscMat: heaterLampMat,
      beltSlats,
      roastPellets,
      vaporParticles,
      dryerCatchTray,
      driedPileGroup,
      driedPileMat,
      fallingDriedPellets
    };
  }

  /* -----------------------------------------------------------------------
     STEP 7 SCENE: 07 品茗完成 — 台灣茶席（茶盤 + 茶壺 + 白瓷品茗杯 + 賞茶則）
     ----------------------------------------------------------------------- */
  buildStep6Finale() {
    const root = new THREE.Group();
    const trayAssembly = new THREE.Group();
    trayAssembly.position.set(-0.72, 0, 0.05);

    // Slatted dark timber Taiwanese Tea Tray (台灣木茶盤)
    const trayBase = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.22, 2.35), this.toonMat(0x47301f));
    trayBase.position.y = 0.11;
    trayBase.receiveShadow = true;
    addToonOutline(trayBase, 1.02);
    trayAssembly.add(trayBase);

    for (let s = -4; s <= 4; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.04, 0.16), this.toonMat(0x5e412c));
      slat.position.set(0, 0.24, s * 0.22);
      trayAssembly.add(slat);
    }

    // Classic Clay Teapot (茶壺) at back-left
    const potGroup = new THREE.Group();
    potGroup.scale.setScalar(0.92);
    potGroup.position.set(-0.98, 0.26, -0.18);
    potGroup.rotation.y = 0.28;
    const clayMat = this.toonMat(0x7c4530);

    const potPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.68, 0.38),
      new THREE.Vector2(0.64, 0.76),
      new THREE.Vector2(0.36, 0.96),
      new THREE.Vector2(0.41, 1.02),
      new THREE.Vector2(0.35, 1.04)
    ];
    const potBody = new THREE.Mesh(new THREE.LatheGeometry(potPoints, 28), clayMat);
    potBody.castShadow = true;
    addToonOutline(potBody, 1.035);
    potGroup.add(potBody);

    const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.08, 22), clayMat);
    potLid.position.y = 1.05;
    potGroup.add(potLid);
    const potKnob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), clayMat);
    potKnob.position.y = 1.15;
    potGroup.add(potKnob);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.12, 0.56, 10), clayMat);
    spout.position.set(0.70, 0.65, 0);
    spout.rotation.z = -0.92;
    addToonOutline(spout, 1.05);
    potGroup.add(spout);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 18, Math.PI * 1.15), clayMat);
    handle.position.set(-0.62, 0.56, 0);
    handle.rotation.z = Math.PI * 0.42;
    potGroup.add(handle);
    trayAssembly.add(potGroup);

    // White Porcelain Tasting Cup (白瓷品茗杯) at front-right
    const cupGroup = new THREE.Group();
    cupGroup.position.set(0.32, 0.26, 0.36);
    const cupPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.26, 0.0),
      new THREE.Vector2(0.33, 0.13),
      new THREE.Vector2(0.45, 0.40),
      new THREE.Vector2(0.52, 0.70),
      new THREE.Vector2(0.46, 0.70),
      new THREE.Vector2(0.40, 0.40),
      new THREE.Vector2(0.28, 0.13),
      new THREE.Vector2(0.0, 0.10)
    ];
    const cupMesh = new THREE.Mesh(new THREE.LatheGeometry(cupPoints, 32), this.toonMat(0xf4f1ea));
    cupMesh.castShadow = true;
    addToonOutline(cupMesh, 1.035);
    cupGroup.add(cupMesh);

    const liquorMat = new THREE.MeshBasicMaterial({
      color: FINALE_OUTCOMES.light.liquorHex,
      transparent: true,
      opacity: 0.92
    });
    const liquorDisc = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), liquorMat);
    liquorDisc.rotation.x = -Math.PI / 2;
    liquorDisc.position.y = 0.64;
    cupGroup.add(liquorDisc);

    // Bamboo Tea Scoop Presentation Vessel (賞茶竹則) at back-right
    const teaPickTray = new THREE.Group();
    teaPickTray.position.set(1.08, 0.32, -0.46);
    teaPickTray.rotation.set(0.14, -0.32, 0);
    const scoopDish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.38, 0.10, 18),
      new THREE.MeshToonMaterial({ map: this.bambooTex, color: 0xdab27c, gradientMap: this.gradientMap })
    );
    scoopDish.scale.set(1.20, 1, 0.78);
    addToonOutline(scoopDish, 1.04);
    teaPickTray.add(scoopDish);

    const dryGeo = new THREE.SphereGeometry(0.075, 7, 5);
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Mesh(dryGeo, this.toonMat(0x284e34));
      const a = i * 2.4;
      const r = Math.sqrt(i / 12) * 0.26;
      p.position.set(Math.cos(a) * r, 0.08, Math.sin(a) * r * 0.72);
      teaPickTray.add(p);
    }
    trayAssembly.add(teaPickTray);

    // Gentle rising steam curls above cup
    const cupSteam = [];
    const sGeo = new THREE.SphereGeometry(0.095, 10, 8);
    for (let i = 0; i < 16; i++) {
      const sMat = new THREE.MeshBasicMaterial({ color: 0xfbf6ed, transparent: true, opacity: 0.42 });
      const sMesh = new THREE.Mesh(sGeo, sMat);
      const baseX = (Math.random() - 0.5) * 0.32;
      sMesh.position.set(baseX, 0.74 + Math.random() * 1.4, (Math.random() - 0.5) * 0.32);
      sMesh.userData = { speed: 0.45 + Math.random() * 0.35, phase: Math.random() * Math.PI * 2, baseX, mat: sMat };
      cupSteam.push(sMesh);
      cupGroup.add(sMesh);
    }

    trayAssembly.add(cupGroup);
    root.add(trayAssembly);
    this.scene.add(root);
    this.stepObjects.finale = { root, cupAssembly: trayAssembly, liquorMat, cupSteam };
  }

  maybeLoadExternalGltfOverrides() {
    const entries = Object.entries(GLB_MODEL_PATHS).filter(([, path]) => Boolean(path));
    entries.forEach(([slot, path]) => {
      this.gltfLoader.load(
        path,
        (gltf) => {
          const styled = applyToonStyleToGltf(gltf.scene, this.gradientMap);
          styled.name = 'glb_' + slot;
          if (slot === 'bambooTray' && this.stepObjects.shake) {
            this.stepObjects.shake.trayGroup.add(styled);
          } else if (slot === 'teaTray' && this.stepObjects.finale) {
            this.stepObjects.finale.cupAssembly.add(styled);
          }
        },
        undefined,
        () => {}
      );
    });
  }

  switchSceneGroup(idx) {
    if (!this.initialized) return;
    const ids = ['pluck', 'wither', 'shake', 'panfire', 'roll', 'roast', 'finale'];
    const targetId = ids[idx];

    Object.entries(this.stepObjects).forEach(([key, obj]) => {
      if (obj && obj.root) {
        obj.root.visible = key === targetId;
      }
    });

    const isWorkshop = targetId === 'shake' || targetId === 'panfire' || targetId === 'roll' || targetId === 'roast';
    this.outdoorEnvGroup.visible = !isWorkshop;
    this.workshopEnvGroup.visible = isWorkshop;
    const bgHex = isWorkshop ? 0xe4dfd4 : 0xe6efee;
    this.scene.background.setHex(bgHex);
    this.scene.fog.color.setHex(bgHex);

    const camPresets = {
      pluck: { pos: [0.16, 2.55, 7.65], look: [0.14, 1.05, 0.05] },
      wither: { pos: [0.0, 2.35, 6.95], look: [0.0, 0.88, 0] },
      shake: { pos: [-0.3, 2.35, 5.25], look: [0.0, 1.18, 0.0] },
      panfire: { pos: [-0.85, 3.10, 7.25], look: [0.05, 0.98, 0.55] },
      roll: { pos: [0.25, 3.05, 6.95], look: [0.18, 0.98, 0.1] },
      roast: window.innerWidth <= 992
        ? { pos: [-0.45, 3.25, 7.95], look: [-0.55, 0.95, 0.05] }
        : { pos: [-0.35, 3.05, 6.85], look: [-0.55, 0.92, 0.05] },
      finale: window.innerWidth <= 992
        ? { pos: [-0.72, 2.85, 7.65], look: [-0.72, 0.58, 0.05] }
        : { pos: [-0.72, 2.75, 6.55], look: [0.46, 0.65, 0.05] }
    };
    const preset = camPresets[targetId] || camPresets.pluck;
    this.camera.position.set(...preset.pos);
    this.camera.lookAt(...preset.look);

    if (targetId === 'finale' && this.stepObjects.finale) {
      const outcome = FINALE_OUTCOMES[this.roastOutcome];
      this.stepObjects.finale.liquorMat.color.setHex(outcome.liquorHex);
    }

    this.emberLight.intensity = (targetId === 'panfire' || targetId === 'roast') ? 2.4 : 0;
  }

  /* -----------------------------------------------------------------------
     UNIFIED POINTER GESTURES (Mouse + Touch via PointerEvents)
     ----------------------------------------------------------------------- */
  bindCanvasPointerEvents() {
    this.canvasShell.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvasShell.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (this.activePointerId !== null) return;
      this.activePointerId = e.pointerId;
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.shakeSwipeAccumY = 0;
      this.shakeTossUsedInDrag = false;
      this.canvasShell.classList.add('is-dragging');

      try {
        this.canvasShell.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }

      const stepId = STEPS[this.currentStepIdx].id;
      if (stepId === 'pluck') {
        this.tryPluckAtPointer(e);
      } else if (stepId === 'panfire') {
        this.triggerPanfireStir(0.55);
      } else if (stepId === 'roll') {
        this.lastRollAngle = this.computeCenterAngle(e.clientX, e.clientY);
        this.hideCircleGuide();
      } else if (stepId === 'roast') {
        this.setHoldingHeat(true);
      }
    });

    this.canvasShell.addEventListener('pointermove', (e) => {
      const stepId = STEPS[this.currentStepIdx].id;

      if (!this.isDragging) {
        if (stepId === 'pluck') {
          this.updateHoverCursor(e);
        }
        return;
      }
      if (e.pointerId !== this.activePointerId) return;

      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (stepId === 'pluck') {
        this.tryPluckAtPointer(e);
      } else if (stepId === 'wither') {
        this.handleWitherSwingDelta(dx);
      } else if (stepId === 'shake') {
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && !this.shakeTossUsedInDrag) {
          this.shakeSwipeAccumY += dist;
          if (this.shakeSwipeAccumY >= 28) {
            this.shakeTossUsedInDrag = true;
            this.shakeSwipeAccumY = 0;
            this.triggerShakeToss(false);
          }
        }
      } else if (stepId === 'panfire') {
        if (Math.abs(dx) > 4) {
          this.triggerPanfireStir(Math.min(1.0, Math.abs(dx) / 26));
        }
      } else if (stepId === 'roll') {
        this.handleRollGesture(e.clientX, e.clientY);
      } else if (stepId === 'finale') {
        this.finaleOrbitYaw += dx * 0.01;
      }
    });

    const clearInteractionState = () => {
      this.activePointerId = null;
      this.isDragging = false;
      this.canvasShell.classList.remove('is-dragging');
      this.setHoldingHeat(false);
    };

    const releasePointer = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.activePointerId = null;
      this.isDragging = false;
      this.canvasShell.classList.remove('is-dragging');
      if (STEPS[this.currentStepIdx].id === 'roast') {
        this.setHoldingHeat(false);
      }
    };

    this.canvasShell.addEventListener('pointerup', releasePointer);
    this.canvasShell.addEventListener('pointercancel', releasePointer);
    this.canvasShell.addEventListener('lostpointercapture', releasePointer);
    this.canvasShell.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        if (STEPS[this.currentStepIdx].id === 'shake') {
          e.preventDefault();
          this.sound.unlock();
          this.triggerShakeToss(false);
        }
      }
    });
    window.addEventListener('blur', clearInteractionState);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInteractionState();
    });
  }

  updatePointerNdc(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  updateHoverCursor(e) {
    if (!this.stepObjects.pluck) return;
    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.stepObjects.pluck.hitTargets, false);
    const hitBud = hits.some((h) => h.object.userData.type === 'bud' && !h.object.userData.parentShoot.userData.picked);
    this.canvasShell.classList.toggle('is-pointer-target', hitBud);
  }

  tryPluckAtPointer(e) {
    const step = this.stepObjects.pluck;
    if (!step) return;
    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(step.hitTargets, false);
    if (!hits.length) return;

    const hitData = hits[0].object.userData;
    const shoot = hitData.parentShoot;
    if (!shoot) return;

    if (hitData.type === 'bud' && !shoot.userData.picked) {
      this.collectSingleBud(shoot);
    } else if (hitData.type === 'oldLeaf') {
      shoot.userData.shakeTime = 0.45;
      this.sound.playOldLeafBrush();
      this.showToast('老葉纖維較粗！只採頂端鮮嫩的「一心二葉」喔', 'warn');
    }
  }

  collectSingleBud(shoot) {
    if (!shoot || shoot.userData.picked) return;
    shoot.userData.picked = true;
    shoot.userData.flying = true;
    shoot.userData.flyT = 0;
    this.stepObjects.pluck.flyingBuds.push(shoot);

    this.sound.playPluckSnap();
    this.spawnBurstParticles(shoot.position, 0x9ae465);
    this.pluckPicked = Math.min(this.pluckTotal, this.pluckPicked + 1);

    if (this.pluckPicked >= this.pluckTotal) {
      this.markStepComplete(0);
      this.sound.playSweetspotChime(false);
      this.showToast('採菁完成！已採收 5 株鮮嫩一心二葉進竹簍', 'success');
    } else {
      this.showToast(`成功採下嫩芽（${this.pluckPicked} / ${this.pluckTotal}）`, 'normal');
    }
    this.updateUI();
  }

  handleWitherSwingDelta(dx) {
    const absDx = Math.abs(dx);
    if (absDx < 3) return;

    const dir = Math.sign(dx);
    const isReversal = this.lastMoveDir !== 0 && dir !== this.lastMoveDir;
    const dirReverseBonus = isReversal ? 1.85 : 0.75;
    this.lastMoveDir = dir;

    this.witherSwingTarget = THREE.MathUtils.clamp(this.witherSwingTarget + dx * 0.015, -0.56, 0.56);
    this.witherWaveEnergy = Math.min(1.0, this.witherWaveEnergy + absDx * 0.025);

    if (isReversal && absDx >= 6) {
      this.sound.playWitherLeafTumble(Math.min(1, 0.45 + absDx * 0.015), true);
      this.witherGrainTimer = 0.095;
    }

    if (!this.completedSteps[1]) {
      this.witherProgress = Math.min(100, this.witherProgress + absDx * 0.12 * dirReverseBonus);
      if (this.witherProgress >= 100) {
        this.markStepComplete(1);
        this.sound.playSweetspotChime(false);
        this.showToast('遮雨棚日光萎凋完成！茶菁柔軟失水，可進入浪菁筒走水', 'success');
      }
      this.updateUI();
    }
  }

  triggerShakeToss(isAssist = false) {
    if (!isAssist && this.shakeRestTimer > 0) {
      this.sound.playOldLeafBrush();
      this.showToast('浪菁要「動靜交替」喔！先靜置走水片刻，再輕轉下一輪', 'warn');
      return false;
    }

    this.shakeTossAnim = 1.0;
    this.shakeSettlePlayed = false;
    this.shakeRestTimer = 1.4;
    this.shakeLastStatusBucket = -1;
    this.sound.playShakeToss();

    if (this.stepObjects.shake && this.stepObjects.shake.trayGroup) {
      this.spawnBurstParticles(
        this.stepObjects.shake.trayGroup.position.clone().add(new THREE.Vector3(0, 0.55, 0)),
        0xf6e6b4
      );
    }

    if (!this.completedSteps[2]) {
      this.shakeTossCount = Math.min(4, this.shakeTossCount + 1);
      this.shakeProgress = Math.min(100, this.shakeProgress + 25);
      if (this.shakeProgress >= 100) {
        this.markStepComplete(2);
        this.sound.playSweetspotChime(false);
        this.showToast('浪菁走水完成！茶菁柔軟、高山花香已喚醒', 'success');
      } else {
        this.showToast(`輕浪翻滾（${this.shakeTossCount} / 4）！靜置片刻讓葉片均勻走水`, 'normal');
      }
    }
    this.updateUI();
    return true;
  }

  triggerPanfireStir(strength = 0.6) {
    this.drumSpinSpeed = Math.min(4.6, this.drumSpinSpeed + 2.2 * strength);
    if (this.completedSteps[3]) return;

    this.panfireTemp = Math.min(100, this.panfireTemp + 11 * strength);

    if (this.panfireTemp >= 55 && this.panfireTemp <= 88) {
      this.panfireProgress = Math.min(100, this.panfireProgress + 11 * strength);
      if (this.panfireProgress >= 100) {
        this.markStepComplete(3);
        this.panfireDischarging = true;
        this.panfireDischargeProgress = 0;
        this.drumSpinSpeed = 2.6;
        this.sound.playSweetspotChime(true);
        this.sound.playLeafSettle();
        this.showToast('殺菁完成！斜傾滾筒正在出鍋，將鎖鮮茶菁倒入前方大笳藶！', 'success');
      }
    } else if (this.panfireTemp > 88) {
      this.showToast('火力稍猛，停半秒鐘讓滾筒均勻帶動避免焦邊！', 'warn');
    } else {
      this.showToast('繼續滑動加速滾筒旋轉，將鍋溫帶進 55%～85% 殺菁區', 'normal');
    }
    this.updateUI();
  }

  computeCenterAngle(clientX, clientY) {
    const rect = this.canvasShell.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  }

  hideCircleGuide() {
    if (this.circleGuideEl) {
      this.circleGuideEl.classList.remove('is-visible');
    }
  }

  handleRollGesture(clientX, clientY) {
    const angle = this.computeCenterAngle(clientX, clientY);
    let delta = angle - this.lastRollAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    this.lastRollAngle = angle;

    const absDelta = Math.abs(delta);
    if (absDelta < 0.004 || absDelta > 1.2) return;

    this.rollCrankAngle += delta * 1.45;
    this.rollSpinEnergy = Math.min(1.0, this.rollSpinEnergy + absDelta * 1.65);
    this.rollSoundAngleAccum += absDelta;

    const nowSec = this.sound.ctx ? this.sound.ctx.currentTime : performance.now() / 1000;
    if (this.rollSoundAngleAccum >= 0.85 && nowSec - this.sound.lastKneadStrokeTime >= 0.13) {
      this.rollSoundAngleAccum = 0;
      this.sound.playClothKneadStroke(
        Math.min(1, 0.45 + this.rollSpinEnergy * 0.55),
        this.rollProgress / 100
      );
    }

    if (!this.completedSteps[4]) {
      this.rollProgress = Math.min(100, this.rollProgress + (absDelta / (Math.PI * 8)) * 100);
      if (this.rollProgress >= 100) {
        this.markStepComplete(4);
        this.sound.playSweetspotChime(false);
        this.showToast('布球團揉完成！竹箕裡的茶條已緊縮為飽滿半球顆粒', 'success');
      }
      this.updateUI();
    }
  }

  setHoldingHeat(holding) {
    if (this.currentStepIdx !== 5 || this.overheatCooldown > 0) {
      this.isHoldingHeat = false;
    } else {
      this.isHoldingHeat = holding;
    }
    if (this.holdBtnEl) {
      this.holdBtnEl.classList.toggle('is-holding', this.isHoldingHeat);
    }
  }

  finalizeRoastAndEnterFinale(allowDirectBrowse = false) {
    if (!allowDirectBrowse && this.roastProgress < 60) {
      this.showToast('請長按乾燥至至少 60%（毛茶封乾區）以上再出茶', 'warn');
      return;
    }
    this.roastOutcome = this.roastProgress >= 79 ? 'roasted' : 'light';
    if (this.roastProgress >= 60) {
      this.markStepComplete(5);
    }
    this.markStepComplete(6);
    this.goToStep(6);
  }

  spawnBurstParticles(originPos, colorHex) {
    if (!this.scene) return;
    const geo = new THREE.OctahedronGeometry(0.07, 0);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(originPos);
      const a = (i / 8) * Math.PI * 2;
      mesh.userData = {
        vx: Math.cos(a) * 1.3,
        vy: 1.8 + Math.random() * 1.1,
        vz: Math.sin(a) * 1.3,
        life: 0.65,
        mat
      };
      this.scene.add(mesh);
      this.activeParticles.push(mesh);
    }
  }

  updateSoundButtonUI() {
    if (!this.soundBtn) return;
    const muted = !this.sound.enabled;
    this.soundBtn.classList.toggle('is-muted', muted);
    this.soundBtn.setAttribute('aria-pressed', String(this.sound.enabled));
    if (this.soundLabelEl) {
      this.soundLabelEl.textContent = muted ? '音效：靜音' : '音效：開';
    }
  }

  /* -----------------------------------------------------------------------
     UI EVENTS & UN-GATED STATE MACHINE TRANSITIONS
     ----------------------------------------------------------------------- */
  bindUIEvents() {
    if (this.soundBtn) {
      this.soundBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.setEnabled(!this.sound.enabled);
        this.updateSoundButtonUI();
        this.showToast(this.sound.enabled ? '已開啟製茶擬音音效' : '已切換為靜音模式', 'normal');
      });
    }

    // Open access to every stage tab at any time (no prerequisite gate!)
    this.stepBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.sound.unlock();
        this.goToStep(idx);
      });
      btn.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % this.stepBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + this.stepBtns.length) % this.stepBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = this.stepBtns.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          this.sound.unlock();
          this.goToStep(nextIdx);
          this.stepBtns[nextIdx].focus();
        }
      });
    });

    if (this.prevStepBtn) {
      this.prevStepBtn.addEventListener('click', () => {
        this.sound.unlock();
        if (this.currentStepIdx > 0) {
          this.goToStep(this.currentStepIdx - 1);
        }
      });
    }

    if (this.nextStepBtn) {
      this.nextStepBtn.addEventListener('click', () => {
        this.sound.unlock();
        if (this.currentStepIdx === 5) {
          this.finalizeRoastAndEnterFinale(true);
        } else if (this.currentStepIdx < STEPS.length - 1) {
          this.goToStep(this.currentStepIdx + 1);
        } else {
          this.goToStep(0);
        }
      });
    }

    if (this.resetStepBtn) {
      this.resetStepBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.resetCurrentStep();
      });
    }

    if (this.assistBtn) {
      this.assistBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.triggerAssistAction();
      });
    }

    if (this.holdBtnEl) {
      this.holdBtnEl.addEventListener('contextmenu', (e) => e.preventDefault());
      this.holdBtnEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.sound.unlock();
        this.setHoldingHeat(true);
      });
      const stopHold = () => this.setHoldingHeat(false);
      this.holdBtnEl.addEventListener('pointerup', stopHold);
      this.holdBtnEl.addEventListener('pointerleave', stopHold);
      this.holdBtnEl.addEventListener('pointercancel', stopHold);
      this.holdBtnEl.addEventListener('lostpointercapture', stopHold);
      this.holdBtnEl.addEventListener('blur', stopHold);
      this.holdBtnEl.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          this.sound.unlock();
          this.setHoldingHeat(true);
        }
      });
      this.holdBtnEl.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          stopHold();
        }
      });
    }

    if (this.confirmRoastBtn) {
      this.confirmRoastBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.finalizeRoastAndEnterFinale(false);
      });
    }

    if (this.continueRoastBtn) {
      this.continueRoastBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.showToast('請持續長按「長按熱風乾燥」推進至 79%~92% 進階焙火區', 'normal');
      });
    }

    if (this.finaleReplayBtn) {
      this.finaleReplayBtn.addEventListener('click', () => {
        this.sound.unlock();
        this.resetEntireExperience();
      });
    }
  }

  triggerAssistAction() {
    const id = STEPS[this.currentStepIdx].id;
    if (id === 'pluck' && this.stepObjects.pluck) {
      const nextBud = this.stepObjects.pluck.buds.find((b) => !b.userData.picked);
      if (nextBud) this.collectSingleBud(nextBud);
    } else if (id === 'wither') {
      this.witherSwingTarget = (this.lastMoveDir >= 0 ? -0.45 : 0.45);
      this.lastMoveDir = Math.sign(this.witherSwingTarget);
      this.witherWaveEnergy = 0.95;
      this.witherGrainTimer = 0.095;
      this.sound.playWitherLeafTumble(0.85, true);
      this.witherProgress = Math.min(100, this.witherProgress + 25);
      if (this.witherProgress >= 100) {
        this.markStepComplete(1);
        this.sound.playSweetspotChime(false);
        this.showToast('遮雨棚日光萎凋完成！茶菁柔軟失水，可進入浪菁筒走水', 'success');
      }
      this.updateUI();
    } else if (id === 'shake') {
      this.triggerShakeToss(true);
    } else if (id === 'panfire') {
      this.panfireTemp = 72;
      this.triggerPanfireStir(1.1);
    } else if (id === 'roll') {
      this.hideCircleGuide();
      this.rollCrankAngle += Math.PI * 2;
      this.rollSpinEnergy = 0.88;
      this.rollSoundAngleAccum = 0;
      this.sound.playClothKneadStroke(0.85, this.rollProgress / 100, 0);
      this.sound.playClothKneadStroke(0.72, Math.min(1, this.rollProgress / 100 + 0.1), 0.20);
      this.rollProgress = Math.min(100, this.rollProgress + 25);
      if (this.rollProgress >= 100) {
        this.markStepComplete(4);
        this.sound.playSweetspotChime(false);
        this.showToast('布球團揉完成！竹箕裡的茶條已緊縮為飽滿半球顆粒', 'success');
      }
      this.updateUI();
    } else if (id === 'roast') {
      this.roastProgress = this.roastProgress < 65 ? 70 : 85;
      if (this.roastProgress >= 60) this.markStepComplete(5);
      this.sound.playSweetspotChime(this.roastProgress >= 79);
      this.showToast(
        this.roastProgress >= 79
          ? '已進入 85% 進階焙火熟香區（模擬凍頂／重焙烏龍），可出茶或重置'
          : '已完成 70% 甲種熱風乾燥毛茶（含水量 <4%），可立即出茶或續行焙火',
        'success'
      );
      this.updateUI();
    } else if (id === 'finale') {
      this.roastOutcome = this.roastOutcome === 'light' ? 'roasted' : 'light';
      if (this.stepObjects.finale) {
        const hex = FINALE_OUTCOMES[this.roastOutcome].liquorHex;
        this.stepObjects.finale.liquorMat.color.setHex(hex);
      }
      this.sound.playTeaPour();
      this.updateUI();
    }
  }

  markStepComplete(idx) {
    this.completedSteps[idx] = true;
  }

  goToStep(idx) {
    if (idx < 0 || idx >= STEPS.length) return;
    this.currentStepIdx = idx;
    this.setHoldingHeat(false);
    this.rollSpinEnergy = 0;
    this.witherGrainTimer = 0;
    this.rollSoundAngleAccum = 0;
    this.sound.muteAllContinuous();
    if (this.toastEl) {
      clearTimeout(this.toastTimer);
      this.toastEl.classList.remove('is-visible');
    }
    this.switchSceneGroup(idx);
    if (STEPS[idx].id === 'finale') {
      this.sound.playTeaPour();
    }
    this.updateUI();
  }

  resetCurrentStep() {
    const id = STEPS[this.currentStepIdx].id;
    this.completedSteps[this.currentStepIdx] = false;

    if (id === 'pluck' && this.stepObjects.pluck) {
      this.pluckPicked = 0;
      this.stepObjects.pluck.flyingBuds = [];
      this.stepObjects.pluck.harvestedInBasket.forEach((h) => { h.visible = false; });
      this.stepObjects.pluck.buds.forEach((b) => {
        b.userData.picked = false;
        b.userData.flying = false;
        b.position.copy(b.userData.originPos);
        b.scale.setScalar(b.userData.baseScale || 1);
        b.rotation.set(0, b.userData.index * 0.85, 0);
        b.visible = true;
      });
    } else if (id === 'wither' && this.stepObjects.wither) {
      this.witherProgress = 0;
      this.witherSwingTarget = 0;
      this.witherSwingCurrent = 0;
      this.witherWaveEnergy = 0;
      this.witherGrainTimer = 0;
      this.stepObjects.wither.canopyLeaves.forEach((l) => l.userData.mat.color.setHex(0x7fd452));
    } else if (id === 'shake' && this.stepObjects.shake) {
      this.shakeProgress = 0;
      this.shakeTossCount = 0;
      this.shakeRestTimer = 0;
      this.shakeTossAnim = 0;
      this.shakeSettlePlayed = true;
      this.shakeSwipeAccumY = 0;
      this.shakeTossUsedInDrag = false;
      this.shakeLastStatusBucket = -1;
      if (this.stepObjects.shake.bambooDrumGroup) {
        this.stepObjects.shake.bambooDrumGroup.rotation.x = 0;
      }
      this.stepObjects.shake.shakeLeaves.forEach((l) => {
        l.userData.mat.color.setHex(0x6fc44a);
        l.userData.angle = l.userData.baseAngle;
        l.userData.mode = 'ride';
        l.position.set(l.userData.baseX, l.userData.baseY, l.userData.baseZ);
      });
    } else if (id === 'panfire') {
      this.panfireTemp = 32;
      this.panfireProgress = 0;
      this.drumSpinSpeed = 0.55;
      this.panfireDischarging = false;
      this.panfireDischargeProgress = 0;
      if (this.stepObjects.panfire) {
        const pf = this.stepObjects.panfire;
        pf.machinePivot.rotation.x = -0.46;
        pf.catchPileGroup.visible = false;
        pf.catchPileGroup.scale.set(0.01, 0.01, 0.01);
        pf.dischargeLeaves.forEach((dl) => { dl.visible = false; });
        pf.catchSteam.forEach((cs) => { cs.visible = false; });
        pf.drumLeaves.forEach((dl) => { dl.visible = true; });
      }
    } else if (id === 'roll') {
      this.rollProgress = 0;
      this.rollCrankAngle = 0;
      this.rollSoundAngleAccum = 0;
    } else if (id === 'roast') {
      this.roastProgress = 0;
      this.isHoldingHeat = false;
      if (this.stepObjects.roast) {
        const rt = this.stepObjects.roast;
        if (rt.driedPileMat) {
          rt.driedPileMat.color.setHex(0x3e5235);
        }
        if (rt.driedPileGroup) {
          rt.driedPileGroup.visible = false;
          rt.driedPileGroup.scale.set(0.01, 0.01, 0.01);
        }
        if (rt.fallingDriedPellets) {
          rt.fallingDriedPellets.forEach((fp) => {
            fp.visible = false;
          });
        }
      }
    }
    this.updateUI();
    this.showToast(`已重置「${STEPS[this.currentStepIdx].shortTitle}」關卡`, 'normal');
  }

  resetEntireExperience() {
    this.completedSteps = [false, false, false, false, false, false, false];
    this.roastOutcome = 'light';
    for (let i = 5; i >= 0; i--) {
      this.currentStepIdx = i;
      this.resetCurrentStep();
    }
    this.goToStep(0);
  }

  showToast(msg, variant = 'normal') {
    if (!this.toastEl) return;
    clearTimeout(this.toastTimer);
    this.toastEl.textContent = msg;
    this.toastEl.className = 'tea3d-toast is-visible';
    if (variant === 'warn') this.toastEl.classList.add('is-warn');
    if (variant === 'success') this.toastEl.classList.add('is-success');
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 2600);
  }

  /* -----------------------------------------------------------------------
     UI SYNCHRONIZATION
     ----------------------------------------------------------------------- */
  updateUI() {
    const step = STEPS[this.currentStepIdx];
    const isDone = this.completedSteps[this.currentStepIdx];

    // Step Nav Buttons (All freely accessible)
    this.stepBtns.forEach((btn, i) => {
      const isCurrent = i === this.currentStepIdx;
      btn.classList.toggle('is-active', isCurrent);
      btn.classList.toggle('is-done', this.completedSteps[i]);
      btn.setAttribute('aria-selected', String(isCurrent));
      btn.setAttribute('tabindex', isCurrent ? '0' : '-1');
      const stateBadge = btn.querySelector('.tea3d-step-state');
      if (stateBadge) {
        if (this.completedSteps[i]) stateBadge.textContent = '已完成';
        else if (isCurrent) stateBadge.textContent = '體驗中';
        else stateBadge.textContent = '可體驗';
      }
    });
    if (this.stageWrapEl) {
      this.stageWrapEl.setAttribute('aria-labelledby', `tea3d-tab-${this.currentStepIdx}`);
    }

    if (this.badgeEl) this.badgeEl.textContent = step.badge;
    if (this.promptTextEl) this.promptTextEl.textContent = step.prompt;
    if (this.assistBtn) this.assistBtn.textContent = step.assistLabel;
    if (this.meterLabelEl) this.meterLabelEl.textContent = step.meterLabel;

    if (this.knowledgeTitleEl) this.knowledgeTitleEl.textContent = step.knowledgeTitle;
    if (this.knowledgeBodyEl) this.knowledgeBodyEl.textContent = step.knowledgeBody;
    if (this.knowledgeEffectEl) this.knowledgeEffectEl.textContent = step.knowledgeEffect;

    this.witherWrapEl.classList.remove('is-visible');
    if (this.shakeWrapEl) this.shakeWrapEl.classList.remove('is-visible');
    this.panfireWrapEl.classList.remove('is-visible');
    this.holdWrapEl.classList.remove('is-visible');
    this.roastChoiceEl.classList.remove('is-visible');
    this.finalePanelEl.classList.remove('is-visible');
    this.bandLightEl.className = 'tea3d-sweetspot-band';
    this.bandDeepEl.className = 'tea3d-sweetspot-band';
    this.progressFillEl.className = 'tea3d-progress-fill';
    this.circleGuideEl.classList.remove('is-visible');

    let pct = 0;
    let countDisplay = '';
    let meterDisplay = '';

    if (step.id === 'pluck') {
      pct = (this.pluckPicked / this.pluckTotal) * 100;
      countDisplay = `已採收 ${this.pluckPicked} / ${this.pluckTotal}`;
      meterDisplay = `${this.pluckPicked} / ${this.pluckTotal} 株`;
    } else if (step.id === 'wither') {
      this.witherWrapEl.classList.add('is-visible');
      pct = this.witherProgress;
      const moisture = Math.round(78 - (pct / 100) * 16);
      countDisplay = isDone ? '日光消水完成' : `抖翻消水 ${Math.round(pct)}%`;
      meterDisplay = `${Math.round(pct)}%（含水率 ${moisture}%）`;
      if (this.witherStatusEl) {
        this.witherStatusEl.textContent = isDone
          ? `遮雨黑網防護中 ｜ 含水率降至 ${moisture}% · 茶菁轉軟失水完成`
          : `遮雨黑網防護中 ｜ 茶菁含水率：${moisture}%（左右拉動貼地帆布抖翻消水）`;
      }
    } else if (step.id === 'shake') {
      if (this.shakeWrapEl) this.shakeWrapEl.classList.add('is-visible');
      pct = this.shakeProgress;
      countDisplay = isDone ? '浪菁走水完成' : `已輕浪 ${this.shakeTossCount} / 4`;
      meterDisplay = `${Math.round(pct)}%（${this.shakeTossCount} / 4 輪）`;
      this.updateShakeStatusUI();
    } else if (step.id === 'panfire') {
      this.panfireWrapEl.classList.add('is-visible');
      this.bandLightEl.className = 'tea3d-sweetspot-band is-panfire';
      pct = this.panfireProgress;
      countDisplay = `殺菁進度 ${Math.round(this.panfireProgress)}%`;
      meterDisplay = `鎖鮮完成 ${Math.round(this.panfireProgress)}%`;
      if (this.panfireTemp > 86) this.progressFillEl.classList.add('is-hot');
      if (this.panfireTempEl) {
        this.panfireTempEl.textContent = `滾筒轉速與鍋溫指標：${Math.round(this.panfireTemp)}%（黃金殺菁區 55%～85% · 約 280°C）`;
      }
    } else if (step.id === 'roll') {
      if (this.rollProgress < 5 && !this.isDragging) {
        this.circleGuideEl.classList.add('is-visible');
      }
      pct = this.rollProgress;
      countDisplay = `團揉緊結 ${Math.round(this.rollProgress)}%`;
      meterDisplay = `${Math.round(this.rollProgress)}%`;
    } else if (step.id === 'roast') {
      this.holdWrapEl.classList.add('is-visible');
      this.bandLightEl.className = 'tea3d-sweetspot-band is-roast-light';
      this.bandDeepEl.className = 'tea3d-sweetspot-band is-roast-deep';
      pct = this.roastProgress;

      const moisture = this.roastProgress >= 60
        ? '< 4%（安全久存標準）'
        : `${Math.max(4, Math.round(58 - this.roastProgress * 0.9))}%`;
      if (this.roastMoistureEl) {
        this.roastMoistureEl.textContent = `茶葉含水量：${moisture} ｜ 毛茶封乾 60–78% · 進階焙火 79–92%`;
      }

      if (this.roastProgress >= 60) {
        this.roastChoiceEl.classList.add('is-visible');
        const isDeep = this.roastProgress >= 79;
        if (this.roastChoiceHintEl) {
          this.roastChoiceHintEl.textContent = isDeep
            ? '目前焙度：挑梗後進階慢焙「凍頂烏龍／精緻重焙烏龍」風味（琥珀橙金茶湯）'
            : '目前狀態：甲種熱風毛茶封乾「杉林溪高山茶／清香金萱」風味（蜜綠金黃茶湯）';
        }
        if (this.confirmRoastBtn) {
          this.confirmRoastBtn.textContent = isDeep
            ? '以凍頂／重焙熟香出茶品茗 →'
            : '以高山清香封乾出茶品茗 →';
        }
        if (this.continueRoastBtn) {
          this.continueRoastBtn.hidden = isDeep;
        }
      }

      countDisplay = `乾燥焙度 ${Math.round(this.roastProgress)}%`;
      meterDisplay = `${Math.round(this.roastProgress)}%`;
    } else if (step.id === 'finale') {
      pct = 100;
      countDisplay = '台灣茶席展示';
      meterDisplay = '已完成體驗';
      this.finalePanelEl.classList.add('is-visible');
      const outcome = FINALE_OUTCOMES[this.roastOutcome];
      this.finaleTitleEl.textContent = outcome.title;
      this.finalePillEl.textContent = outcome.pillText;
      this.finaleDotEl.className = `tea3d-finale-dot ${outcome.dotClass}`;
      this.finaleDescEl.textContent = outcome.desc;
      this.finaleRecommendEl.textContent = '';
      const recStrong = document.createElement('strong');
      recStrong.textContent = outcome.recommendTitle;
      this.finaleRecommendEl.append('對應品項：', recStrong, outcome.recommendTail);
      this.finaleCtaEl.textContent = outcome.ctaText;
      this.finaleCtaEl.href = outcome.ctaHref;
    }

    if (this.countEl) this.countEl.textContent = countDisplay;
    if (this.meterValueEl) this.meterValueEl.textContent = meterDisplay;
    if (this.progressFillEl) {
      const clampedRatio = Math.min(1, Math.max(0, pct / 100));
      this.progressFillEl.style.transform = `scaleX(${clampedRatio})`;
      if (isDone) this.progressFillEl.classList.add('is-complete');
    }

    if (this.prevStepBtn) {
      this.prevStepBtn.hidden = this.currentStepIdx === 0;
    }

    if (this.nextStepBtn) {
      this.nextStepBtn.disabled = false;
      if (step.id === 'finale') {
        this.nextStepBtn.textContent = '回到第一關重看製程 ↺';
      } else if (step.id === 'roast') {
        const modeLabel = this.roastProgress >= 79 ? '熟香慢焙' : '輕焙清香';
        this.nextStepBtn.textContent = `直接前往下一關：品茗完成（${modeLabel}）→`;
        if (this.roastProgress >= 60) this.markStepComplete(5);
      } else {
        this.nextStepBtn.textContent = isDone
          ? `進入下一步：${STEPS[this.currentStepIdx + 1].shortTitle} →`
          : `直接前往下一關：${STEPS[this.currentStepIdx + 1].shortTitle} →`;
      }
    }
  }

  updateShakeStatusUI() {
    if (!this.shakeStatusEl) return;
    if (this.completedSteps[2]) {
      this.shakeStatusEl.textContent = '浪菁走水完成 ｜ 葉片柔軟、高山蘭花清香已甦醒（可續轉或前往殺菁）';
    } else if (this.shakeRestTimer > 0.05) {
      this.shakeStatusEl.textContent = `靜置走水中（請稍候 ${this.shakeRestTimer.toFixed(1)} 秒）｜ 動靜交替，讓香氣溫柔轉化⋯`;
    } else {
      this.shakeStatusEl.textContent = '靜置完成 ｜ 輕柔滑動畫面（或按 Space）轉動竹編浪菁筒';
    }
  }

  /* -----------------------------------------------------------------------
     ANIMATION & CONTINUOUS PHYSICS LOOP
     ----------------------------------------------------------------------- */
  startLoop() {
    if (this.rafId !== null || !this.renderer) return;
    this.clock.getDelta();
    const tick = () => {
      if (!this.isInView) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.updateFrame(dt, this.clock.elapsedTime);
      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    this.sound.muteAllContinuous();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  updateFrame(dt, elapsed) {
    // 1. Drifting outdoor mountain clouds
    if (this.outdoorEnvGroup && this.outdoorEnvGroup.visible && this.cloudMeshes) {
      this.cloudMeshes.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(elapsed * 0.28 + c.userData.phase) * 0.65;
      });
    }

    // 2. Burst picking particles
    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const p = this.activeParticles[i];
      p.userData.life -= dt;
      p.userData.vy -= 4.2 * dt;
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.userData.mat.opacity = Math.max(0, p.userData.life / 0.65);
      if (p.userData.life <= 0) {
        this.scene.remove(p);
        this.activeParticles.splice(i, 1);
      }
    }

    const stepId = STEPS[this.currentStepIdx].id;

    // Step 1: Plucking tender shoots parabolic arc into bamboo basket
    if (stepId === 'pluck' && this.stepObjects.pluck) {
      this.sound.updateContinuous('pluck', {});
      const { buds, oldLeaves, flyingBuds, basket, harvestedInBasket } = this.stepObjects.pluck;
      buds.forEach((b, idx) => {
        if (!b.userData.picked) {
          b.position.y = b.userData.originPos.y + Math.sin(elapsed * 2.4 + idx * 1.1) * 0.032;
          b.rotation.z = Math.sin(elapsed * 1.6 + idx) * 0.06;
        }
      });

      const targetPos = basket.position.clone().add(new THREE.Vector3(0, 0.48, 0));
      for (let i = flyingBuds.length - 1; i >= 0; i--) {
        const fb = flyingBuds[i];
        fb.userData.flyT = Math.min(1, fb.userData.flyT + dt * 2.2);
        const t = fb.userData.flyT;
        fb.position.lerpVectors(fb.userData.originPos, targetPos, t);
        fb.position.y += Math.sin(t * Math.PI) * 1.35;
        fb.rotation.x += dt * 7;
        fb.scale.setScalar(1 - t * 0.6);
        if (t >= 1) {
          fb.visible = false;
          const slotIdx = Math.min(harvestedInBasket.length - 1, fb.userData.index);
          if (harvestedInBasket[slotIdx]) harvestedInBasket[slotIdx].visible = true;
          this.sound.playBasketRustle();
          flyingBuds.splice(i, 1);
        }
      }

      oldLeaves.forEach((ol) => {
        if (ol.userData.shakeTime > 0) {
          ol.userData.shakeTime = Math.max(0, ol.userData.shakeTime - dt);
          ol.rotation.z = Math.sin(elapsed * 42) * 0.32;
        } else {
          ol.rotation.z = 0;
        }
      });
    }

    // Step 2: Rain-Canopy Grounded Courtyard Tarp (Solar Water Loss Only — NO red edge!)
    if (stepId === 'wither' && this.stepObjects.wither) {
      const { tarpMesh, tarpBasePos, tarpW, leftBarGroup, rightBarGroup, canopyLeaves, aromaParticles } = this.stepObjects.wither;

      this.witherSwingTarget = THREE.MathUtils.lerp(this.witherSwingTarget, 0, dt * 2.2);
      this.witherSwingCurrent = THREE.MathUtils.lerp(this.witherSwingCurrent, this.witherSwingTarget, dt * 8.5);
      this.witherWaveEnergy = THREE.MathUtils.lerp(this.witherWaveEnergy, 0, dt * 2.8);
      this.witherWavePhase += dt * (4.0 + this.witherWaveEnergy * 7.5);

      const swingX = this.witherSwingCurrent;
      const swingLift = Math.abs(swingX) * 0.22 + this.witherWaveEnergy * 0.14;
      const waveAmp = 0.015 + this.witherWaveEnergy * 0.16;

      tarpMesh.position.x = swingX;
      tarpMesh.position.y = 0.24 + swingLift;

      const posAttr = tarpMesh.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = tarpBasePos[i * 3];
        const u = bx / (tarpW * 0.5);
        const pillow = 0.04 * (1 - u * u);
        const ripple = Math.sin(u * 3.1 - this.witherWavePhase) * waveAmp * (1 - Math.abs(u) * 0.45);
        posAttr.setY(i, pillow + ripple);
      }
      posAttr.needsUpdate = true;
      tarpMesh.geometry.computeVertexNormals();

      leftBarGroup.position.set(swingX - tarpW * 0.5, 0.28 + swingLift, 0);
      rightBarGroup.position.set(swingX + tarpW * 0.5, 0.28 + swingLift, 0);
      leftBarGroup.rotation.z = -swingX * 0.20;
      rightBarGroup.rotation.z = -swingX * 0.20;

      // Leaves lose water & soften from bright green to wilted jade (no red margin yet)
      const progressRatio = this.witherProgress / 100;
      const freshGreen = new THREE.Color(0x7fd452);
      const wiltedJade = new THREE.Color(0x4b8740);

      canopyLeaves.forEach((leaf) => {
        const lx = leaf.userData.baseX + swingX;
        const clothY = this.sampleTarpSurfaceY(lx, swingX, waveAmp, this.witherWavePhase) + swingLift;
        const hop = Math.max(0, Math.sin(this.witherWavePhase * 1.15 + leaf.userData.phase)) * this.witherWaveEnergy * 0.28;
        leaf.position.set(lx, clothY + 0.03 + hop, leaf.userData.baseZ);
        leaf.rotation.x = 0.08 + hop * 2.4;
        leaf.rotation.y = leaf.userData.baseYaw + Math.sin(this.witherWavePhase + leaf.userData.phase) * this.witherWaveEnergy * 0.6;
        leaf.userData.mat.color.copy(freshGreen).lerp(wiltedJade, progressRatio * 0.9);
      });

      const mistOpacity = 0.12 + this.witherWaveEnergy * 0.34;
      aromaParticles.forEach((ap) => {
        ap.position.y += ap.userData.speed * dt;
        ap.position.x += Math.sin(elapsed * 1.6 + ap.userData.phase) * 0.22 * dt;
        if (ap.position.y > 2.2) ap.position.y = 0.35;
        ap.userData.mat.opacity = mistOpacity;
      });

      this.sound.updateContinuous('wither', {});
      if (this.witherWaveEnergy > 0.14) {
        this.witherGrainTimer -= dt;
        if (this.witherGrainTimer <= 0) {
          this.sound.playWitherLeafTumble(this.witherWaveEnergy, false);
          this.witherGrainTimer = 0.095 + (1 - this.witherWaveEnergy) * 0.065;
        }
      }
    }

    // Step 3: Taiwanese Bamboo Tumbling Cage (竹編浪菁筒) — Gentle Slow Roll + Rest!
    if (stepId === 'shake' && this.stepObjects.shake) {
      const { bambooDrumGroup, shakeLeaves, aromaParticles } = this.stepObjects.shake;

      if (this.shakeRestTimer > 0) {
        this.shakeRestTimer = Math.max(0, this.shakeRestTimer - dt);
        const bucket = Math.ceil(this.shakeRestTimer * 5);
        if (bucket !== this.shakeLastStatusBucket) {
          this.shakeLastStatusBucket = bucket;
          this.updateShakeStatusUI();
        }
      }

      let drumSpin = 0;
      if (this.shakeTossAnim > 0) {
        this.shakeTossAnim = Math.max(0, this.shakeTossAnim - dt * 1.15);
        const u = 1 - this.shakeTossAnim;
        drumSpin = Math.sin(u * Math.PI) * 3.6;
        bambooDrumGroup.rotation.x += drumSpin * dt;

        if (!this.shakeSettlePlayed && u > 0.65) {
          this.shakeSettlePlayed = true;
          this.sound.playLeafSettle();
        }
      }

      const progressRatio = this.shakeProgress / 100;
      const freshGreen = new THREE.Color(0x6fc44a);
      const oliveEmerald = new THREE.Color(0x467e3d);
      const subtleWarm = new THREE.Color(0x82653b);

      shakeLeaves.forEach((leaf) => {
        const d = leaf.userData;
        if (drumSpin > 0.08) {
          if (d.mode === 'ride') {
            d.angle += drumSpin * dt;
            leaf.position.set(d.xSlot, Math.sin(d.angle) * d.radius, Math.cos(d.angle) * d.radius);
            leaf.rotation.x = d.angle + Math.PI * 0.5;
            if (Math.sin(d.angle) > 0.68) {
              d.mode = 'fall';
              d.fallY = leaf.position.y;
              d.fallZ = leaf.position.z;
              d.fallVy = 0.05;
              d.fallVz = -Math.sign(d.fallZ || 1) * (0.28 + Math.random() * 0.25);
            }
          } else {
            d.fallVy -= 2.4 * dt;
            d.fallY += d.fallVy * dt;
            d.fallZ += d.fallVz * dt;
            leaf.position.set(d.xSlot, d.fallY, d.fallZ);
            leaf.rotation.x += dt * 3.6;
            if (d.fallY <= -0.56) {
              d.mode = 'ride';
              d.angle = Math.atan2(d.fallY, d.fallZ);
            }
          }
        } else {
          d.mode = 'ride';
          d.angle = THREE.MathUtils.lerp(d.angle, d.baseAngle, dt * 3.5);
          leaf.position.set(
            d.xSlot,
            THREE.MathUtils.lerp(leaf.position.y, Math.sin(d.baseAngle) * d.radius, dt * 4),
            THREE.MathUtils.lerp(leaf.position.z, Math.cos(d.baseAngle) * d.radius, dt * 4)
          );
        }

        const targetCol = d.isSubtleWarm ? subtleWarm : oliveEmerald;
        d.mat.color.copy(freshGreen).lerp(targetCol, progressRatio * 0.85);
      });

      const restGlow = this.shakeRestTimer > 0 && this.shakeTossAnim < 0.45 ? 0.72 : 0.22;
      const aromaOpacity = progressRatio * restGlow;
      aromaParticles.forEach((ap) => {
        ap.position.y += ap.userData.speed * dt;
        ap.position.x = ap.userData.baseX + Math.sin(elapsed * 2.0 + ap.userData.phase) * 0.16;
        if (ap.position.y > 2.8) ap.position.y = 1.4;
        ap.userData.mat.opacity = aromaOpacity;
      });

      this.sound.updateContinuous('shake', { airEnergy: Math.min(1, drumSpin / 3.2) });
    }

    // Step 4: Horizontal Rotary Fixation Drum with Waterfall Tumbling Leaves Inside + Pour-Out Discharge!
    if (stepId === 'panfire' && this.stepObjects.panfire) {
      const {
        machinePivot,
        drumGroup,
        drumLeaves,
        steamParticles,
        flameMats,
        mouthAnchor,
        catchTray,
        catchPileGroup,
        dischargeLeaves,
        catchSteam
      } = this.stepObjects.panfire;

      const targetSpin = this.panfireDischarging
        ? 1.8
        : (this.panfireDischargeProgress >= 1 ? 0.25 : 0.72);
      this.drumSpinSpeed = THREE.MathUtils.lerp(this.drumSpinSpeed, targetSpin, dt * 1.6);
      drumGroup.rotation.z -= this.drumSpinSpeed * dt;

      if (!this.completedSteps[3]) {
        this.panfireTemp = Math.max(28, this.panfireTemp - dt * 5.0);
        if (this.panfireTempEl) {
          this.panfireTempEl.textContent = `滾筒轉速與鍋溫指標：${Math.round(this.panfireTemp)}%（黃金殺菁區 55%～85% · 約 280°C）`;
        }
      }

      if (this.panfireDischarging || this.panfireDischargeProgress > 0) {
        if (this.panfireDischarging) {
          this.panfireDischargeProgress = Math.min(1, this.panfireDischargeProgress + dt * 0.42);
        }
        const dp = this.panfireDischargeProgress;
        const tTilt = Math.min(1, dp * 2.2);
        const easedTilt = 1 - (1 - tTilt) * (1 - tTilt);
        machinePivot.rotation.x = THREE.MathUtils.lerp(-0.46, 0.10, easedTilt);

        const hideCount = Math.floor(drumLeaves.length * dp);
        drumLeaves.forEach((leaf, idx) => {
          leaf.visible = idx >= hideCount;
        });

        const mouthPos = new THREE.Vector3();
        mouthAnchor.getWorldPosition(mouthPos);
        if (this.panfireDischarging) {
          dischargeLeaves.forEach((dl) => {
            const d = dl.userData;
            const localT = (dp - d.delay) / d.duration;
            if (localT >= 0 && localT <= 1) {
              dl.visible = true;
              const startX = mouthPos.x + d.sx;
              const startY = mouthPos.y + d.sy;
              const startZ = mouthPos.z + d.sz;
              const endX = catchTray.position.x + d.tx;
              const endY = catchTray.position.y + 0.16;
              const endZ = catchTray.position.z + d.tz;
              dl.position.set(
                THREE.MathUtils.lerp(startX, endX, localT),
                THREE.MathUtils.lerp(startY, endY, localT) + Math.sin(localT * Math.PI) * 0.38,
                THREE.MathUtils.lerp(startZ, endZ, localT)
              );
              dl.rotation.x += d.spinX * dt;
              dl.rotation.y += d.spinY * dt;
            } else {
              dl.visible = false;
            }
          });
        } else {
          dischargeLeaves.forEach((dl) => { dl.visible = false; });
        }

        const landedRatio = THREE.MathUtils.clamp((dp - 0.14) / 0.80, 0, 1);
        catchPileGroup.visible = landedRatio > 0.01;
        if (catchPileGroup.visible) {
          catchPileGroup.scale.set(
            0.35 + 0.65 * landedRatio,
            0.05 + 0.95 * landedRatio,
            0.35 + 0.65 * landedRatio
          );
        }

        catchSteam.forEach((cs) => {
          cs.visible = landedRatio > 0.25;
          if (cs.visible) {
            cs.position.y += cs.userData.speed * dt;
            cs.position.x += Math.sin(elapsed * 2.0 + cs.userData.phase) * 0.12 * dt;
            if (cs.position.y > 1.35) cs.position.y = cs.userData.baseY;
            const hr = (cs.position.y - cs.userData.baseY) / 1.1;
            cs.userData.mat.opacity = Math.max(0, 0.42 * (1 - hr) * landedRatio);
          }
        });

        if (dp >= 1) {
          this.panfireDischarging = false;
          dischargeLeaves.forEach((dl) => { dl.visible = false; });
        }
      } else {
        machinePivot.rotation.x = THREE.MathUtils.lerp(machinePivot.rotation.x, -0.46, dt * 4.5);
        catchPileGroup.visible = false;
        dischargeLeaves.forEach((dl) => { dl.visible = false; });
        catchSteam.forEach((cs) => { cs.visible = false; });
        drumLeaves.forEach((leaf) => { leaf.visible = true; });
      }

      this.emberLight.intensity = 1.6 + (this.panfireTemp / 100) * 2.4;
      flameMats.forEach((f) => {
        f.mat.color.setHex(this.panfireTemp > 86 ? 0xff491f : (this.panfireTemp > 54 ? 0x5eb8ff : 0xff8a3d));
        f.mesh.scale.y = 0.7 + (this.panfireTemp / 100) * 0.8 + Math.sin(elapsed * 18 + f.idx) * 0.14;
      });

      const freshGreen = new THREE.Color(0x63bd49);
      const jadeFixed = new THREE.Color(0x367d40);
      const fixRatio = this.panfireProgress / 100;

      drumLeaves.forEach((leaf) => {
        leaf.userData.mat.color.copy(freshGreen).lerp(jadeFixed, fixRatio);

        if (leaf.userData.mode === 'ride') {
          // Carried upward along inner rotating cylinder wall until release angle
          leaf.userData.angle -= this.drumSpinSpeed * dt;
          if (leaf.userData.angle < -Math.PI * 1.15) {
            leaf.userData.mode = 'fall';
            leaf.userData.fallX = Math.cos(leaf.userData.angle) * leaf.userData.radius;
            leaf.userData.fallY = Math.sin(leaf.userData.angle) * leaf.userData.radius;
            leaf.userData.fallVx = 0.45 + Math.random() * 0.35;
            leaf.userData.fallVy = -0.15;
          } else {
            leaf.position.set(
              Math.cos(leaf.userData.angle) * leaf.userData.radius,
              Math.sin(leaf.userData.angle) * leaf.userData.radius,
              leaf.userData.zSlot
            );
            leaf.rotation.set(0.3, 0, leaf.userData.angle + Math.PI * 0.5);
          }
        } else {
          // Waterfall tumble downward through drum interior back onto lower drum wall
          leaf.userData.fallVy -= 2.4 * dt;
          leaf.userData.fallX += leaf.userData.fallVx * dt;
          leaf.userData.fallY += leaf.userData.fallVy * dt;
          leaf.position.set(leaf.userData.fallX, leaf.userData.fallY, leaf.userData.zSlot);
          leaf.rotation.x += dt * (4.5 + this.drumSpinSpeed);
          leaf.rotation.y += dt * 3.8;

          const distSq = leaf.userData.fallX * leaf.userData.fallX + leaf.userData.fallY * leaf.userData.fallY;
          if (leaf.userData.fallY < -0.68 || distSq >= leaf.userData.radius * leaf.userData.radius) {
            leaf.userData.mode = 'ride';
            leaf.userData.angle = Math.atan2(leaf.userData.fallY, leaf.userData.fallX);
            if (leaf.userData.angle > 0.4) leaf.userData.angle -= Math.PI * 2;
          }
        }
      });

      steamParticles.forEach((sp) => {
        sp.position.y += sp.userData.speed * dt;
        sp.position.z += dt * 0.45;
        if (sp.position.y > 1.75) {
          sp.position.y = -0.25;
          sp.position.z = 1.25 + Math.random() * 0.45;
        }
        sp.userData.mat.color.copy(new THREE.Color(0xc5e4cc)).lerp(new THREE.Color(0xf4d47e), fixRatio);
        sp.userData.mat.opacity = 0.48 * (1 - fixRatio * 0.42);
      });

      const spinNorm = THREE.MathUtils.clamp((this.drumSpinSpeed - 0.5) / 3.8, 0, 1);
      const tempNorm = THREE.MathUtils.clamp((this.panfireTemp - 25) / 75, 0, 1);
      const cascadeBeat = 0.5 + 0.5 * Math.sin(drumGroup.rotation.z * 4);
      const sizzleLevel = this.panfireTemp >= 52 ? Math.min(1, (this.panfireTemp - 50) / 38) : 0;
      this.sound.updateContinuous('panfire', { spinNorm, cascadeBeat, tempNorm, sizzleLevel });
    }

    // Step 4: Flat Rolling Machine Crank Orbit + Morphing Tea Samples Inside Bamboo Scoop
    if (stepId === 'roll' && this.stepObjects.roll) {
      const { pressArm, mainBag, samplePellets } = this.stepObjects.roll;
      const p = this.rollProgress / 100;

      this.rollSpinEnergy = Math.max(0, this.rollSpinEnergy - dt * 2.1);
      pressArm.rotation.y = this.rollCrankAngle;
      const pulse = this.isDragging ? Math.sin(elapsed * 9) * 0.045 : 0;
      mainBag.scale.set(1.12 + pulse, 0.72 - pulse * 0.6, 1.12 + pulse);

      const stripColor = new THREE.Color(0x52a349);
      const pelletColor = new THREE.Color(0x234c2f);
      samplePellets.forEach((item) => {
        const sx = THREE.MathUtils.lerp(1.75, 0.88, p);
        const sy = THREE.MathUtils.lerp(0.28, 0.74, p);
        const sz = THREE.MathUtils.lerp(0.58, 0.88, p);
        item.scale.set(sx, sy, sz);
        item.userData.mat.color.copy(stripColor).lerp(pelletColor, p);
      });

      this.sound.updateContinuous('roll', { kneadEnergy: this.rollSpinEnergy });
    }

    // Step 6: Type-A Stainless Conveyor Hot-Air Dryer (甲種熱風乾燥機)
    if (stepId === 'roast' && this.stepObjects.roast) {
      if (this.overheatCooldown > 0) {
        this.overheatCooldown = Math.max(0, this.overheatCooldown - dt);
      }

      if (this.isHoldingHeat) {
        const prev = this.roastProgress;
        this.roastProgress = Math.min(100, this.roastProgress + dt * 21);

        if (prev < 60 && this.roastProgress >= 60) {
          this.sound.playSweetspotChime(false);
          this.showToast('已達毛茶封乾標準（60%～78%，含水量 <4%）！可出茶或續行進階焙火', 'success');
        } else if (prev < 79 && this.roastProgress >= 79) {
          this.sound.playSweetspotChime(true);
          this.showToast('進入進階焙火熟香區（79%～92%）！堅果熟果香正在釋放', 'success');
        }

        if (this.roastProgress >= 95) {
          this.isHoldingHeat = false;
          this.overheatCooldown = 0.9;
          this.roastProgress = 72;
          if (this.holdBtnEl) this.holdBtnEl.classList.remove('is-holding');
          this.sound.playScorchWarn();
          this.showToast('溫度過高可能微焦！已退回 72% 請溫柔控溫', 'warn');
        }
        this.updateUI();
      }

      this.sound.updateContinuous('roast', { isHoldingHeat: this.isHoldingHeat });

      const {
        basketMesh,
        emberDiscMat,
        beltSlats,
        roastPellets,
        vaporParticles,
        dryerCatchTray,
        driedPileGroup,
        driedPileMat,
        fallingDriedPellets
      } = this.stepObjects.roast;
      const p = this.roastProgress / 100;
      this.emberLight.intensity = (this.isHoldingHeat ? 2.0 : 0.7) + p * 0.8;
      if (this.overheatCooldown > 0) {
        emberDiscMat.color.setHex(0xff4422);
      } else if (this.isHoldingHeat) {
        emberDiscMat.color.setHex(0xff9a3c);
      } else {
        emberDiscMat.color.setHex(p >= 0.6 ? 0x67d170 : 0x7c8c84);
      }

      basketMesh.position.x = this.overheatCooldown > 0 ? Math.sin(elapsed * 45) * 0.05 : 0;

      const beltSpeed = this.isHoldingHeat ? 0.55 : 0.04;
      if (beltSlats) {
        beltSlats.forEach((slat) => {
          slat.userData.zLocal -= beltSpeed * dt;
          if (slat.userData.zLocal < -0.74) slat.userData.zLocal += 1.48;
          slat.position.z = slat.userData.zLocal;
        });
      }

      roastPellets.forEach((pel) => {
        pel.userData.zLocal -= beltSpeed * dt;
        if (pel.userData.zLocal < -0.72) pel.userData.zLocal += 1.46;
        pel.position.z = pel.userData.zLocal;
      });

      if (driedPileMat) {
        const dryStart = new THREE.Color(0x3e5235);
        const lightDryFinish = new THREE.Color(0x2a3f29);
        const roastedDryBrown = new THREE.Color(0x5c3c22);
        const activeDryCol = p < 0.78
          ? dryStart.clone().lerp(lightDryFinish, THREE.MathUtils.clamp(p / 0.78, 0, 1))
          : lightDryFinish.clone().lerp(roastedDryBrown, THREE.MathUtils.clamp((p - 0.78) / 0.14, 0, 1));
        driedPileMat.color.copy(activeDryCol);
      }

      if (driedPileGroup) {
        const fillRatio = THREE.MathUtils.clamp((this.roastProgress - 4) / 72, 0, 1);
        driedPileGroup.visible = fillRatio > 0.01;
        if (driedPileGroup.visible) {
          driedPileGroup.scale.set(
            0.35 + 0.65 * fillRatio,
            Math.max(0.08, fillRatio),
            0.35 + 0.65 * fillRatio
          );
        }
      }

      if (fallingDriedPellets && dryerCatchTray) {
        const isFlowing = this.isHoldingHeat || this.roastProgress >= 3;
        const flowSpeed = this.isHoldingHeat ? 1.15 : 0.30;
        fallingDriedPellets.forEach((fp) => {
          fp.visible = isFlowing;
          if (!isFlowing) return;
          const d = fp.userData;
          d.t = (d.t + dt * flowSpeed) % 1;
          if (d.t < 0.48) {
            const s = d.t / 0.48;
            fp.position.set(
              THREE.MathUtils.lerp(-1.46, -2.22, s),
              THREE.MathUtils.lerp(0.84, 0.52, s),
              -0.40 + d.zJitter
            );
            fp.rotation.z += d.spin * dt * 0.6;
          } else {
            const u = (d.t - 0.48) / 0.52;
            const endX = dryerCatchTray.position.x + d.lx;
            const endZ = dryerCatchTray.position.z + d.lz;
            fp.position.set(
              THREE.MathUtils.lerp(-2.22, endX, u),
              THREE.MathUtils.lerp(0.52, 0.16, u * u),
              THREE.MathUtils.lerp(-0.38 + d.zJitter, endZ, u)
            );
            fp.rotation.x += d.spin * dt;
            fp.rotation.y += d.spin * dt * 0.7;
          }
        });
      }

      const vaporDensity = this.overheatCooldown > 0 ? 0.82 : Math.max(0.05, 0.64 * (1 - p * 0.94));
      vaporParticles.forEach((vp) => {
        vp.position.y += vp.userData.speed * (this.isHoldingHeat ? 1.5 : 0.7) * dt;
        if (vp.position.y > vp.userData.maxY) vp.position.y = vp.userData.baseY;
        vp.userData.mat.color.setHex(this.overheatCooldown > 0 ? 0x616668 : 0xfbf6ed);
        vp.userData.mat.opacity = vaporDensity;
      });
    }

    // Step 7: Taiwanese Tea Tray Gentle Orbit & Steam
    if (stepId === 'finale' && this.stepObjects.finale) {
      this.sound.updateContinuous('finale', {});
      const { cupAssembly, cupSteam } = this.stepObjects.finale;
      if (!this.isDragging) {
        this.finaleOrbitYaw += dt * 0.22;
      }
      cupAssembly.rotation.y = this.finaleOrbitYaw;
      cupSteam.forEach((cs) => {
        cs.position.y += cs.userData.speed * dt;
        cs.position.x = cs.userData.baseX + Math.sin(elapsed * 1.8 + cs.userData.phase) * 0.08;
        if (cs.position.y > 2.20) cs.position.y = 0.74;
        const heightRatio = (cs.position.y - 0.74) / 1.46;
        cs.userData.mat.opacity = Math.max(0, 0.45 * (1 - heightRatio));
      });
    }
  }
}

/* =========================================================================
 *  Bootstrap + Safe Automation Hooks
 * ========================================================================= */
const rootSection = document.getElementById('tea-craft-3d');
if (rootSection) {
  const app = new TeaCraftExperience(rootSection);
  window.__TEA_3D_APP__ = {
    getState: () => ({
      initialized: app.initialized,
      isInView: app.isInView,
      currentStepIdx: app.currentStepIdx,
      currentStepId: STEPS[app.currentStepIdx].id,
      completedSteps: [...app.completedSteps],
      pluckPicked: app.pluckPicked,
      witherProgress: app.witherProgress,
      shakeProgress: app.shakeProgress,
      shakeTossCount: app.shakeTossCount,
      shakeRestTimer: app.shakeRestTimer,
      panfireProgress: app.panfireProgress,
      rollProgress: app.rollProgress,
      roastProgress: app.roastProgress,
      roastOutcome: app.roastOutcome,
      soundEnabled: app.sound.enabled,
      audioReady: app.sound.isReady()
    }),
    goToStep: (idx) => {
      app.ensureInitialized();
      app.goToStep(idx);
    },
    triggerShakeToss: (isAssist = false) => {
      app.ensureInitialized();
      return app.triggerShakeToss(isAssist);
    },
    completeStepForTest: (idx, roastMode = 'light') => {
      app.ensureInitialized();
      app.markStepComplete(idx);
      if (idx === 0) app.pluckPicked = 5;
      if (idx === 1) app.witherProgress = 100;
      if (idx === 2) { app.shakeTossCount = 4; app.shakeProgress = 100; }
      if (idx === 3) {
        app.panfireTemp = 72;
        app.panfireProgress = 100;
        app.panfireDischarging = true;
        app.panfireDischargeProgress = 0.0;
      }
      if (idx === 4) app.rollProgress = 100;
      if (idx === 5) {
        app.roastProgress = roastMode === 'roasted' ? 86 : 70;
        app.roastOutcome = roastMode === 'roasted' ? 'roasted' : 'light';
        app.markStepComplete(6);
      }
      app.goToStep(idx);
    },
    finalizeForTest: (roastMode = 'roasted') => {
      app.ensureInitialized();
      for (let i = 0; i < 7; i++) app.markStepComplete(i);
      app.roastProgress = roastMode === 'roasted' ? 86 : 70;
      app.roastOutcome = roastMode === 'roasted' ? 'roasted' : 'light';
      app.goToStep(6);
    }
  };
}
