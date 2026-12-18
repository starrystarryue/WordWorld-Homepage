# WordWorld 网站维护手册

这份手册对应当前英文版网站。第一次操作，建议先做下面的「改一句话」练习。以后根据要改的内容查表，直接跳到相应章节。

在 VS Code 里打开本文件后，按 **Ctrl + Shift + V** 可以预览排版。点击表格中的文件名可以打开对应文件。

## 修改速查表

| 想改什么 | 打开哪个文件 | 按 Ctrl + F 搜什么 |
| --- | --- | --- |
| 首页大标题、介绍、按钮 | [index.html](index.html) | `Words into`、`From afar`、`Explore` |
| 浏览器标签页、左上角站名、导航 | [index.html](index.html) | `<title>`、`class="brand"`、`aria-label="Chapters"` |
| 第二屏标题、四步说明 | [index.html](index.html) | `Drawing with words`、`Observe` |
| 第三、四屏作品名、操作提示、雨景悬停解释 | [works.js](works.js) | `title:`、`intro:`、`motion:`、`notes:` |
| 玉津桥步速、逐字说明、各项动画 | [server.mjs](server.mjs)、[works.js](works.js) | `BRIDGE_WALK_SPEED`、`characters`、`bridgeMotion`，详见 [Bridge 维护手册](bridge.md) |
| 添加作品、调整列数和顺序 | [works.js](works.js) | `.gallery-grid`（style.css）、`export const gallery`，自动接入见第 4 节 |
| GitHub 代码链接 | [works.js](works.js) | `github_url` |
| 铺瓦与柱墙震动 | [works.js](works.js) | `rainMotion`，参数表见第 6 节 |
| 滴水、风字、飞檐、晕墨 | [works.js](works.js) | `rainEffects`，详见 [Rain 动效开关与调参](notes.md) |
| 字体、颜色、字号和留白 | [style.css](style.css) | `--serif:`、`--display:`、`--ink:`、`h1{` |
| 首页背景、GitHub 图标 | [assets](assets/) | 找到 `landscape.png`、`github.svg` |
| 翻转、放大、淡化 | [style.css](style.css) | `rotateY`、`scale:1.18`、`opacity:.16` |
| 滚动转场、画廊翻转 | [app.js](app.js) | `moveChapters`、`openPreview` |
| 局部化字时间、雨速和风力 | [art.js](art.js) | `3000`、`speed:92`、`wind = clamp` |

## 1. 第一次修改，从改一句话开始

### 打开网站

1. 在 VS Code 左侧找到 **wordworld-homepage**。右键点击这个文件夹，选「在集成终端中打开」。
2. 在下方终端输入下面一行，按回车。

   ```powershell
   node server.mjs
   ```

3. 保持终端开着，在 Edge 或 Chrome 打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。如果网站已经在运行，直接打开地址即可。双击 `index.html` 可能只看得到首页，交互无法加载。
4. 结束预览时，点一下运行服务的终端，按 **Ctrl + C**。下次再运行同一条命令。换电脑时需要 Node.js 18 或更高版本，无需安装模型或运行 `npm install`。

### 做一次可撤销的练习

1. 在文件资源管理器里把整个 `wordworld-homepage` 复制一份，放在原文件夹旁边，命名为 `wordworld-homepage-backup`。接下来编辑原文件夹。
2. 打开 [index.html](index.html)，按 **Ctrl + F** 搜索 `From afar, a mountain range.`。仅选中这句英文，改为 `A mountain drawn in words.`，保留后面的 `<br>`。
3. **Ctrl + S** 保存，切换到浏览器按 **Ctrl + R** 刷新。点顶部 **Home**，检查大标题下方的第一句话。
4. 回到刚才的文件，按 **Ctrl + Z** 撤销，再保存、刷新，确认恢复原文。若已经改了很多处，也可以从备份中复制对应文件回来。

平时每次只改一件事。改文字、样式、作品配置或图片，保存并刷新即可。改了 `server.mjs` 才需要停止并重启服务。找不到某句文字时，按 **Ctrl + Shift + F** 搜索整个项目，区分网站源码、备份和说明文档。

> 网站用的是本目录下的 `assets/`。队友只更新了 `wordworld_handoff/results/` 时，网页不会自动跟着换图。请把定稿复制到网站目录。

## 2. 改题目、介绍和按钮

### 首页标题和换行

在 [index.html](index.html) 搜索 `<h1>`。当前内容如下。

```html
<h1>Words into<br><i>Landscapes</i></h1>
```

`<h1>` 和 `</h1>` 包住主标题，`<br>` 表示换行，`<i>` 和 `</i>` 包住斜体。比如想把题目改成两行，第二行仍用斜体，可以把上面一整行替换为下面这行。

```html
<h1>Worlds in<br><i>Words</i></h1>
```

如果想取消斜体，直接写 `<h1>Worlds in<br>Words</h1>`。首页左侧空间有限，改成长标题后要检查文字是否压住右侧山峰。上方的小字搜 `Interactive exhibition`，它在页面上自动转为大写。

### 哪些文字要分开改

| 屏幕上看到的内容 | 修改位置和注意事项 |
| --- | --- |
| 标签页标题、左上角 WordWorld、首页大标题 | 分别在 `<title>`、`class="brand"`、`<h1>` 所在行。三处互相独立。 |
| Home、Process、Rain、Bridge、Gallery | 修改 `index.html` 中 `<nav>` 内按钮的英文。保留 `data-page="0"` 到 `"4"`，这些数字决定跳到哪一屏。 |
| Observe 等四步 | 在 `index.html` 找 `class="steps"`。短标题在 `</em>` 后，说明在 `<span>` 里面。按钮顺序对应四种画面，只改文字时保留顺序和数量。 |
| Rain on the Eaves、Yujin Bridge | 在 `works.js` 修改对应的 `title`。顶栏的 Rain 和 Bridge 单独修改。 |
| 互动页标题上方的小字 | 在 `app.js` 搜 `Interactive study`。画廊标题在 `index.html` 搜 `id="gallery-title"`。 |
| Rain 和 Bridge 的 Compare、Close comparison | 在 `index.html` 修改默认的 Compare，再到 `app.js` 搜 `toggle.textContent`，修改打开和收起时的两段文字。 |
| Scroll down、Back to top | 在 `index.html` 和 `app.js` 分别搜索 `Scroll down`。保留文字后的空格和箭头图标。 |
| 画廊提示、点到空白处的提示 | 在 `index.html` 搜 `Choose an image`、`Tap the original`。互动页的空白提示在 `art.js` 搜 `Empty space.`。 |

**改 JavaScript 里的英文时，保留引号和逗号。** 例如 `title: 'Rain on the Eaves',` 只改引号内的文字。遇到英文撇号，可以用双引号包住整句，如 `title: "A Poet's Rain",`。代码标点用英文半角，避免把 `'` 自动换成弯引号。

## 3. 改字体、大小和颜色

### 换字体

打开 [style.css](style.css)，在开头的 `:root` 里找到两项。字体按从左到右的顺序尝试，电脑上没有第一种就用下一种。

| 搜索词 | 影响范围 | 当前首选 |
| --- | --- | --- |
| `--display:` | 首页大标题、原理页标题、作品标题 | Times New Roman |
| `--serif:` | 正文、站名、导航、按钮、文字说明 | Georgia |

例如，想让标题也使用 Georgia，搜索 `--display:"Times New Roman",Times,serif`，只把这一小段换成 `--display:Georgia,"Times New Roman",serif`。**不要替换整行**，因为这一行还写了颜色、页边距等设置。

想先试字体，可以在 `style.css` 最末尾另起一行，加入下面这段。它只覆盖字体设置，试完删掉这段就会恢复。

```css
:root {
  --display: Georgia, "Times New Roman", serif;
  --serif: "Times New Roman", Georgia, "Songti SC", SimSun, serif;
}
```

**作品里的汉字另有来源。** PNG 里的字已经画在图片里，SVG 里的字是由轮廓线组成的图形。修改网页字体会改变标题、说明和动态添加的「风」「叶」等文字。要更换字画本身的字体，请让生成作品的同学重新导出同一版的 PNG、SVG 和相关蒙版。

### 调字号和位置

CSS 中 `px` 是像素，`1vw` 是窗口宽度的 1%，`1vh` 是窗口高度的 1%。`min(a,b)` 取较小值，`clamp(最小值,弹性值,最大值)` 让字号跟着屏幕变化，并限制上下界。

| 目标 | 在 `style.css` 中搜 | 可以先试 |
| --- | --- | --- |
| 桌面首页标题稍小 | `min(8vw,14vh)` | 改成 `min(7vw,12vh)`，保留后面的 `/.93` 行高 |
| 手机竖屏标题稍小 | `min(15vw,9vh)` | 改成 `min(13vw,8vh)` |
| 首页文字整体左移 | `margin-left:10vw` | 把 `10vw` 改成 `8vw` |
| 首页介绍 | `.intro p{` | 第一处的 `16px` 是字号下限，`line-height:1.65` 是行高 |
| 作品标题、操作提示 | `.heading h2{`、`.hint{` | 分别调整 `font-size`，改完检查图片还有多少空间 |
| 进度条宽度、粗细 | `.folio{` | `12vw` 控制相对宽度，`height:2px` 改成 `3px` 会更粗 |

同一条样式可能出现多次。文件前半部是通用设置，后面的 `@media` 会在窄屏、竖屏或低矮横屏下覆盖部分数值。电脑上改好了、手机上没变时，继续按 **F3** 查找下一处。

### 改配色

在 `:root` 中，`--ink` 是主要文字和首页按钮的墨绿，`--red` 是导航选中时和进度条的朱红，`--paper` 是内页底色，`--line` 是分隔线。点击 VS Code 里颜色值旁的小色块可尝试新颜色。首页大标题单独用了 `#122824`，首页山水的颜色来自图片。

## 4. 管理画廊

Gallery 桌面每行四张，窄屏和竖屏每行两张。图片下方和展开后仅显示序号。点击缩略图，原图翻转移到左边，右边展开字画。点击左图、空白处或按 **Esc** 返回。Gallery 没有 Compare 按钮，Rain 和 Bridge 仍有这个按钮。

### 第一次使用新版，请重启一次本地服务

这次修改了 `server.mjs`。如果开着旧服务，请在原终端按 **Ctrl + C**，然后在网站文件夹中重新运行 `node server.mjs`。以后只加图片，放好文件刷新页面就行。使用其他端口时，把下文的 4173 换成实际端口。

### 自动配对图片

1. 在 assets/gallery/ORIGINALS 放入原图，在 assets/gallery/ART 放入字画。例如 W002.jpg 与 W002.png 会组成一对。文件主名大小写一致，每个目录内同名只留一份，支持 JPG、JPEG、PNG、WebP。
2. 保持 works.js 中的 gallery 为空数组。使用 node server.mjs 时，每次刷新都会重新扫描。只有成对的图片才会显示，按编号自然排序，文件主名用于辅助阅读。
3. 打开 [本地作品列表](http://127.0.0.1:4173/gallery.json) 核对配对。每行默认四张，12 组共三行，新增第 13 组会自动出现第四行。改列数只需在 [style.css](style.css) 的 .gallery-grid 中修改 repeat(4,minmax(0,1fr)) 的 4。

### 自己指定作品名和顺序

想把某一张放在最前面，或者文件夹名和展示名不同，可以用下面这段**替换**原有的 `export const gallery = [];`。示例目录要先建好。

```js
export const gallery = [
  { folder: '02_Misty_Hills', title: 'Beyond the Mist' },
  { folder: '01_Spring_Water', title: 'Spring Water' }
];
```

- `folder` 只填文件夹名，不用写 `assets/`。每个文件夹仍需有 `original.png` 和 `word.png`。
- 列表有内容时，网站只按列表显示。后续新作品也要写进列表。恢复 `export const gallery = [];` 即可恢复自动发现。
- 手动填写的路径必须真实存在。调序时移动一整项，注意相邻两项之间的英文逗号。

### 用现有素材练习，不需要下载新图

下面是一套可直接试用的手动列表，演示如何指定任意文件名、添加可选的逐字悬停。仍然只替换 `export const gallery = [];` 这一行。

```js
export const gallery = [
  {
    title: 'Rain Study',
    input: 'assets/rain/input.png',
    art: 'assets/rain/art.png',
    svg: 'assets/rain/art.svg',
    labels: { roof: 'Tiles' },
    notes: { roof: 'Each 瓦 is a tile on the roof.' }
  },
  {
    title: 'Portrait Study',
    input: 'assets/miku/input.png',
    art: 'assets/miku/art.png'
  }
];
```

保存刷新，点击第一张，移到右图的「瓦」上，应能看到 Tiles 和自定义说明。第二张只用两张 PNG，可以翻转对照。试完改回空列表。若提供 `svg`，加载成功后会优先显示 SVG。替换成图时记得一起换掉旧 SVG。

### 找到字对应的说明

在 VS Code 里右键点击 `art.svg`，选择「打开方式」中的「文本编辑器」，搜索 `id="region-`。例如看到 `id="region-roof"`，去掉开头的 `region-`，剩下的 `roof` 就是这个区域的名字。

- `labels` 里的 `roof: 'Roof tiles'` 控制区域短标题，`notes` 里的 `roof: '...'` 控制说明文字。两处键名都要和 SVG 一致。新作品用自己的区域名，例如 `region-water` 对应 `water`。
- 字数由程序根据该区域中的 `<path>` 数量统计。逐字交互要求一个字对应一个带 `data-text` 的路径。只有一整张图片或所有字合并成一条路径时，请向队友索要原始分组 SVG。
- 网站会把 SVG 内容放进页面。使用团队导出的可信 SVG，保留分组、路径和 `viewBox`。

## 5. 更换封面、原理图和互动页

**封面。** 先备份，再用同名 PNG 替换 `assets/landscape.png`。建议用横向 16:9、左侧留白的图片。内页的淡背景也用了这张山水图。如果只换首页，把新图另存为 `assets/cover.png`，只改 `style.css` 中 `.landscape{` 的图片路径和 `index.html` 中 `rel="preload"` 的路径。

**GitHub 图标。** 左上角已移除印章。WordWorld 右侧的小图标使用本地 `assets/github.svg`。打开 [works.js](works.js)，找到 `export const github_url = '';`，把仓库完整网址放进引号中。例如下面的 owner 需要换成实际账号或组织名。

```js
export const github_url = 'https://github.com/owner/WordWorld';
```

留空时图标可见，不跳转。填好后保存、刷新，点击图标会在新标签页打开项目。图标大小在 [index.html](index.html) 搜 `assets/github.svg`，同步改 `width="18"` 和 `height="18"`。

**原理页。** 两张图片写在 `index.html` 的 `class="study"` 里。分区颜色和汉字位置在 `app.js` 的 `regionsDemo` 里。例如 `['roof','瓦',32,55,'#a46538']` 依次表示蒙版名、显示的字、距左侧 32%、距顶部 55%、颜色。新图比例不同还要改 `style.css` 的 `aspect-ratio:627/768`。

**第四屏 Bridge** 使用 `assets/brigde/`，未配置蒙版。点击照片任意位置即可翻转，动效只在字画上触发。请按 [Bridge 维护手册](bridge.md) 换图、调速和测试。

**第三屏 Rain** 更新同一幅作品时，先检查新文件与旧文件的区域名、取景和位置是否相符。把原图、两种成图和整套蒙版一起换掉。原图上能点到哪里由蒙版决定，字画上的字形由 SVG 决定。

| `works.js` 中的字段 | 需要填什么 |
| --- | --- |
| `input`、`art`、`svg` | 原图、字画 PNG、分组 SVG。Rain SVG 还要保留背景 `<rect>` |
| `masks` | 蒙版目录，例如 `'assets/rain/masks/'`，末尾保留 `/` |
| `intro`、`motion` | 单图状态和点击 Compare 后的操作提示 |
| `labels`、`notes` | 区域短标题、逐字悬停时的说明 |

蒙版是一张黑白图，白色表示可以触发该区域的位置，黑色表示区域以外。每个 SVG 区域都要有对应文件，例如 `region-roof_tip` 对应 `masks/roof_tip.png`。蒙版要与原图对齐，缺一张就可能导致整幅作品的点击功能失效。

第三屏雨景还有专用逻辑。第二屏也引用了 `rain.masks`，而 [art.js](art.js) 的 `weather` 依赖 `rain`、`roof`、`roof_tip` 和 `eave`。**把湖景加进 Gallery 不会自动产生水波。** 若要将第三屏换成全新场景，建议先在画廊验图，再单独设计运动规则。

## 6. 调动效，先记住原值

下面的搜索词都来自当前代码。一次只改表中提到的数字，保留周围的括号、单位和符号。时间单位中，`1s` 和 `1000` 毫秒都表示 1 秒。

### 滚动和图像对照

| 效果 | 文件和搜索词 | 试改方法 |
| --- | --- | --- |
| 翻页时画面淡化程度 | `app.js` → `.85*distance` | 把 `.85` 改为 `.55`，滚动时画面会更清晰。数值在 0 到 1 之间 |
| 两屏交界的渐变宽度 | `app.js` → `18*fade` | 将 `18` 改为 `12` 会缩窄柔化范围。这里的数值是渐变最宽时占一屏高度的百分比 |
| 滚轮翻页灵敏度 | `app.js` → `Math.abs(wheelSum) < 16` | 把 `16` 调到 `30`，需要多滑一点才翻页，适合容易误触的触控板 |
| 连续滚动算几次翻页 | `app.js` → `now-lastWheel > 160` | 把 `160` 改为 `240`，前后两次滚动要间隔更久才算新的一次。这个值不控制动画时长 |
| 触屏吸附 | `style.css` → `scroll-snap-type:y mandatory` | `mandatory` 表示松手后对齐整屏。改为 `proximity` 后，靠近边界才吸附。鼠标滚轮仍按上两行的规则翻页。画廊内部保留连续滚动 |
| 画廊原图展开速度 | `app.js` → `duration:800` | `800` 是点击缩略图后原图翻转移到左边的毫秒数。调到 `1000` 会更慢 |
| 画廊右图出现时机 | `style.css` → `unfold .55s .35s` | `.55s` 是淡入时长，`.35s` 是延迟时间 |
| Rain 和 Bridge 原图翻转 | `style.css` → `rotateY(360deg)` | 改为 `rotateY(0deg)` 保留左移、取消旋转。画廊翻转另外在 `app.js` 搜 `rotateY(360deg)` |
| Rain 和 Bridge 双图展开时间 | `style.css` → `.source,.result{` | `transform .8s` 改为 `transform 1.1s` 会更慢。右图出现时机另搜 `transition-delay:.35s,.55s`，分别控制移动和淡入的延迟 |
| 悬停放大和其他区域淡化 | `style.css` → `scale:1.18`、`opacity:.16` | 放大倍数改为 `1.3` 更明显。透明度改为 `.35`，其他区域会更清楚 |

### 点击化字和下雨

新增的四项效果见 [notes.md](notes.md)。在右图点中「雨」会触发晕墨。想测试下面的拨雨力度和范围，请点击雨字之间的空白，或先把 `inkBloom` 设为 `false`。

在 [art.js](art.js) 修改后，回到 **Rain**。先点原图测试局部化字，再点 **Compare**，在右图移动和点击鼠标测试风雨。

| 搜索词 | 含义 | 试改方法 |
| --- | --- | --- |
| `setTimeout(clear, 3000)` | 局部汉字出现后的停留时间 | 改为 `setTimeout(clear, 5000)`，停留 5 秒。另一个 `2000` 控制点到空白时的提示 |
| `}, 320);` | 从闪光到出现字画的等待时间 | `320` 改为 `450` 会稍晚出现，闪光动画本身在 `style.css` 搜 `flash .38s` |
| `speed:92 + i*29%78` | 雨字下落速度，后半段使各字速度不同 | 只把 `92` 改为 `65`，整体更慢 |
| `(x-prev)*.95,155` | 横移产生风的灵敏度和风力上限 | 把 `.95` 改为 `.6`，风更轻 |
| `Math.exp(-1.75*dt)` | 风力消退速度 | 把 `1.75` 改为 `1.2`，风保持更久，保留前面的负号 |
| `*500*Math.exp` | 点击时雨字散开的力度 | 现值 `500`，调到 `350` 会更轻 |
| `/6500` | 点击拨雨的影响范围 | 现值 `6500`，改为 `15000` 会影响更远的雨字 |

### 铺瓦与柱墙震动

在 [works.js](works.js) 搜 `rainMotion`，下表的数字集中在同一段。调整后保存刷新即可。距离按原始 SVG 画布计算，网页缩小时动效会跟着缩小。

| 参数 | 默认值 | 调节效果 |
| --- | --- | --- |
| `tileHeight` | 22 | 每片「瓦」跳起的高度，改为 30 更明显 |
| `tileDuration` | 380 | 每片起跳到落稳的毫秒数，增大时动作更慢 |
| `tileDelay` | 42 | 相邻两片起跳的间隔，改为 60 更容易看清先后顺序 |
| `shakeDistance` | 4 | 「柱」或「墙」首次横移距离，想更稳可以改为 2 |
| `shakeDuration` | 280 | 震动到复位的毫秒数，建议先试 200 到 350 |

在 Rain 单图中点击瓦顶、柱子或墙，会先化字再播放动作。也可以点 Compare 后直接点击右侧的「瓦」「柱」「墙」。点击任一片瓦，整组按字形中心从左上向右下依次跳起、轻弹、落稳。柱和墙只带动各自一组，左右震幅逐渐减小，最后回原位。

当前共有 23 片瓦，一轮耗时约 `380 + 22 × 42 = 1304` 毫秒。单图化字默认停留 3000 毫秒。如果把间隔调得很长，建议同步增大 `art.js` 中的 `setTimeout(clear, 3000)`，以便看完整轮动作。布局和动作逻辑在 `art.js` 的 `animateStructure` 中，普通调参无需改这个函数。

## 7. 出现问题时怎么排查

| 现象 | 先做什么 |
| --- | --- |
| 浏览器提示无法访问 | 确认终端还在运行，网址与终端输出一致。若出现 `EADDRINUSE`，先试原地址，或运行 `node server.mjs 4174`，再打开 [4174 端口](http://127.0.0.1:4174/) |
| 提示找不到 `server.mjs` | 在 VS Code 里右键 `wordworld-homepage` 重新打开集成终端。若提示找不到 `node`，先确认电脑装了 Node.js |
| 保存了却没变化 | 检查编辑的是网站目录还是备份。按 **Ctrl + F5** 强制刷新。换了 PNG 时检查是否仍在使用旧 SVG |
| 新图空白或破图 | 先试打开 [现有雨景原图](http://127.0.0.1:4173/assets/rain/input.png)，再把网址里的 `rain/input.png` 换成新文件的相对位置。若显示 `Not found`，核对文件名、大小写、扩展名和路径 |
| 只剩首页或所有按钮都失效 | 优先检查刚改的 `works.js` 有没有少逗号、少引号或重复写了 `export const gallery`。按 **F12** 打开浏览器的 Console（控制台），刷新后查看第一条红色错误及文件名、行号 |
| 能对照却没有逐字说明 | 确认配置了能打开的分组 SVG。Rain 点 Compare，Gallery 点缩略图，再移到右侧汉字上。只接入 PNG 时没有逐字信息 |
| 原图点击不对位或没反应 | 核对整套蒙版、原图和 SVG 是否来自同一版。雨景先试天空和屋顶，留白区本来就不会化字 |
| 没有渐变转场、整屏吸附、翻转或跳动 | 检查系统是否开启「减少动态效果」。Gallery 内部可自由滚动，只有点击缩略图才展开字画 |

如果刚改过 JavaScript，可在网站目录的**另一个终端**逐行运行下面几条命令。没有输出一般表示语法检查通过，图片路径和实际交互仍要在浏览器里确认。

```powershell
node --check works.js
node --check app.js
node --check art.js
node --check bridge-effects.js
```

### 录屏或交接前，按顺序走一遍

- [ ] Home 的两行标题没有压住山峰，顶栏五个入口都能点。
- [ ] Process 四个步骤依次显示原图、蒙版、汉字和成图。
- [ ] Rain 点天空能短暂化字，Compare 后雨字会落下。点「瓦」有依次跳动的效果，点「墙」「柱」能震动并复位。
- [ ] Bridge 点击原图可翻转。悬停「人」「伞」分别显示释义，点击「人」带伞跳跃。检查风柳、静止水面上的点击波纹、落叶、山石震动。
- [ ] Gallery 从第一行滚到最后一行，核对总数、序号和图片配对。逐列点击原图，确认对应字画能展开和返回。
- [ ] 缩窄浏览器检查文字换行，再按录屏比例全屏试播。切换电脑时复制整个 `wordworld-homepage`，在目标电脑重新启动并检查字体。

## 8. WordWorld 字标创意（尚未实现）

目前左上角仍是静态 WordWorld。以下仅供后续选型，网站里没有启用这些动画。

| 物体 | 字母如何拼合 | 来回变化的动作 |
| --- | --- | --- |
| 山水倒影 | 把两个 W 倒转成两座山，两个 o 做落日和水中倒影。两个 d 的竖笔做岸边树干，两个 r 做树枝，l 横放在水面 | 落日与倒影相遇，山峰翻正，所有字母依次落到同一条基线上。反向播放恢复山水 |
| 双轮车 | 两个 o 是轮子，两个 W 交叠为车架，l 作车把立杆，两个 r 做车把和鞍座，两个 d 拼成车筐与后架 | 两个车轮滚到各自的字位，车架展开，末尾的 d 最后落定 |
| 展开的书 | 两个 W 折成左右书页，l 立在中间做书脊，两个 o 做页上的插图，r 和 d 各一对排成书页上的小字 | 整本书沿书脊摊平，纸页里的字排成 WordWorld，再从中间折回 |

推荐先试山水倒影，与封面呼应。保持现有站名点击回首页的功能，鼠标悬停时播放，移开回到可读文字。GitHub 图标独立放在右侧，避免变形时挡住链接。
