// 留空时按文件名配对 assets/gallery/ORIGINALS 和 ART，行数随作品数量自动增加。
export const gallery = []; // 手动排序示例见 README.md 的 Gallery 章节
export const github_url = '';

// Rain 的四个独立开关。true 开启，false 关闭。详见 README.md 的 Rain 章节。
export const rainEffects = {
  drip: true,       // 雨落成水，沿瓦汇聚到檐下
  windTrail: true,  // 快速划过时留下「风」
  eaveWave: true,   // 点击「檐」传递波动
  inkBloom: true    // 点击「雨」晕墨，再凝成字
};

// Rain 互动页。距离按 SVG 画布计算，时间单位为毫秒。
export const rainMotion = {
  tileHeight: 22,
  tileDuration: 380,
  tileDelay: 42,
  shakeDistance: 4,
  shakeDuration: 280,
  waterSpeed: 215,
  dropsToRelease: 3,
  windThreshold: 480,
  windLifetime: 850,
  eaveLift: 12,
  eaveDelay: 65,
  inkRadius: 48,
  inkDuration: 1050
};

export const rain = {
  title: 'Rain on the Eaves', input: 'assets/rain/input.png', art: 'assets/rain/art.png',
  svg: 'assets/rain/art.svg', masks: 'assets/rain/masks/',
  intro: 'Tap the sky, roof or eaves to reveal the characters.',
  motion: 'Sweep across the sky. Tap a raindrop, tile, eave, post or wall.',
  labels: {
    rain: 'Rain', roof: 'Roof tiles', eave: 'Eaves', roof_tip: 'Roof tip',
    column: 'Post', wall: 'Wall'
  },
  notes: {
    rain: 'Each falling drop is 雨, the character for rain.',
    roof: 'Rows of 瓦, meaning tile, follow the slope of the roof.',
    eave: 'The changing size of 檐 traces the curve of the eaves.',
    roof_tip: 'Two copies of 檐 turn upward at the tip.',
    column: 'A stack of 柱 forms the post that supports the roof.',
    wall: 'Each row of 墙 adds another layer to the wall.'
  }
};

// Bridge 使用 1024 × 683 的 SVG 坐标。时间单位为毫秒，速度单位为坐标单位/秒。
export const bridgeMotion = {
  walkSpeed: 48,      // 默认步速。启动服务器时可用 BRIDGE_WALK_SPEED 覆盖
  jumpHeight: 52,
  jumpDuration: 630,
  windLifetime: 1250,
  willowSwing: 17,
  rippleRadius: 156,
  rippleLift: 18,
  rippleDuration: 1550,
  leafCount: 9,
  leafDuration: 2100,
  shakeDistance: 3,
  shakeDuration: 340
};

export const bridge = {
  title: 'Yujin Bridge', input: 'assets/brigde/input.jpg', art: 'assets/brigde/art.png',
  svg: 'assets/brigde/art.svg',
  intro: 'Tap the photograph to cross the bridge in characters.',
  motion: 'Hover to read each character. Brush 柳 for wind, or tap 人, 水, 林, 山 and 石.',
  reducedMotion: 'Hover to read each character. Tap 人, 柳, 水, 林, 山 or 石 to animate the scene.',
  characters: {
    人: ['Person', 'The two strokes of 人 form the legs of a walker crossing the bridge.'],
    伞: ['Umbrella', 'The wide top of 伞 shelters the walker beneath it.'],
    柳: ['Willow', 'Long strings of 柳 hang like slender branches in the breeze.'],
    林: ['Grove', 'Two trees 木 form 林. Clusters of 林 line the riverbanks.'],
    山: ['Mountain', 'Rows of 山 rise and fall to trace the distant ridges.'],
    石: ['Stone', 'Each 石 is a block of stone. The tilted blocks form the arch.'],
    水: ['Water', 'Blue-green 水 marks the current. Brown 水 reflects the stone bridge.'],
    草: ['Grass', 'Small green 草 characters trace the grassy banks beneath the arch.']
  }
};
