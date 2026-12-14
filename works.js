// 路径相对于 index.html。画廊也支持只有 title、input、art 的条目。
export const rain = {
  title: 'Rain on the Eaves', input: 'assets/rain/input.png', art: 'assets/rain/art.png',
  svg: 'assets/rain/art.svg', masks: 'assets/rain/masks/',
  intro: 'Tap the sky, roof or eaves to reveal the characters.',
  motion: 'Move across the artwork to stir the wind. Tap to scatter the rain.',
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
export const portrait = {
  title: 'A Portrait in Teal', input: 'assets/miku/input.png', art: 'assets/miku/art.png',
  svg: 'assets/miku/art.svg', masks: 'assets/miku/masks/',
  intro: 'Tap the hair, sleeves or eyes to reveal the characters.',
  motion: 'Hover over the portrait on the right to see how each character shapes the figure.',
  labels: {
    hair_left: 'Left lock', hair_right: 'Right lock', head_hair: 'Hair', face: 'Face',
    torso: 'Shirt', sleeve_left: 'Left sleeve', sleeve_right: 'Right sleeve',
    skirt: 'Skirt', boot_left: 'Left boot', boot_right: 'Right boot',
    skin_shoulders: 'Shoulders', skin_thighs: 'Thighs', hands: 'Fingertips',
    tie: 'Tie', ribbons: 'Ribbons', hem: 'Hem', portrait_brow: 'Eyebrows',
    portrait_eyes: 'Eyes', portrait_nose: 'Nose', portrait_mouth: 'Mouth', portrait_ear: 'Ear'
  },
  notes: {
    portrait_eyes: 'Each eye is a single 目, the character for eye.',
    portrait_mouth: 'The outline of 口 forms the lips.',
    hair_left: 'A sweep of 发 follows the long lock of hair on the left.',
    hair_right: 'Each 发 changes size as the lock of hair widens and narrows.'
  }
};
export const gallery = [rain, portrait];
