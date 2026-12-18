# 字境 · WordWorld

五屏汉字交互展。网页直接读取本地图片、SVG 和蒙版，不调用模型。首页山水是为网站生成的封面插画。原理页用雨景示意选区、用字和排版。两个互动案例为 Rain on the Eaves 和 Yujin Bridge。

[本地运行](#start) · [维护入口](#map) · [文案和样式](#style) · [首页与原理页](#process) · [翻页与对照](#compare) · [Rain](#rain) · [Bridge](#bridge) · [Gallery](#gallery) · [构建与部署](#deploy) · [排查与验收](#check)

**更新网站的顺序**　修改源码和 `assets/` → 本地预览 → `node build.mjs` → 检查 `dist/` → 发布。只更新线上站点时可直接看[部署步骤](#deploy)。

<a id="start"></a>

## 运行和打开

安装 Node.js 18 或更高版本。在项目根目录的 PowerShell 中执行以下命令。如果终端已经位于 `wordworld-homepage`，跳过第一行。

```powershell
Set-Location .\wordworld-homepage
node server.mjs
```

在 Edge 或 Chrome 打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。保持终端运行，按 Ctrl+C 停止。端口被占用时可运行 `node server.mjs 4174` 并打开 http://127.0.0.1:4174/ 。无需安装 npm 包，可断网演示。请通过本地地址打开，直接双击 HTML 会影响模块、SVG 和蒙版的读取。

后续命令都在含 `index.html` 和 `build.mjs` 的网站根目录执行。用 VS Code 打开本文件可按 **Ctrl + Shift + V** 预览。源码预览用 `node server.mjs`，静态服务器直接打开源码目录时没有自动生成的 `gallery.json`。

### 浏览和录屏

- 滚动时章节渐变并吸附。顶栏或左右方向键可切换章节。Gallery 内部连续滚动，左下角细线表示整个展览的进度。
- 右上角可切换全屏。开启系统「减少动态效果」会省略翻页遮罩、吸附、翻转和建筑弹跳。
- 在 Process 页依次点选 Observe、Isolate、Name 和 Compose 查看成画过程。
- Rain 和 Bridge 先显示原图。点 Compare 展开对照，点原图、Close comparison 或按 Esc 收起。Rain 单图可点蒙版区域，局部闪烁后化字，约三秒后恢复。
- Bridge 单图点击任意位置直接翻转展开。悬停汉字查看释义，点击「人」连伞跳起，扫过「柳」起风，点「水」泛起涟漪，点「林」落叶，点「山」「石」轻震。启动服务器时可用 `BRIDGE_WALK_SPEED` 调速，详见 [Bridge 维护手册](bridge.md)。
- Rain 的右图中，雨落瓦顶后化为「水」并从檐角滴落。快速划动留下「风」字，点「雨」让墨迹晕开再凝成字，点空白拨雨。点「檐」引起波动，点「瓦」依次铺瓦，点「柱」「墙」轻震复位。四个新增效果的开关与参数见 [Rain 参数表](#rain)。
- Gallery 桌面每行四张，窄屏和竖屏每行两张，只显示序号。点击任一缩略图展开左右对照，点击左图、空白或按 Esc 返回。带分组 SVG 的作品支持逐字悬停查看说明。

<a id="map"></a>

## 维护入口

| 想改什么 | 文件与搜索词 | 作用 |
| --- | --- | --- |
| 站名、导航、首页、四步演示、画廊和弹窗 | [index.html](index.html) | 页面结构、按钮、预加载和互动页模板 |
| 配色、留白、字号、画幅、动效和手机适配 | [style.css](style.css) | 从 `:root` 找通用变量，从 `@media` 找不同屏幕下的覆盖值 |
| 链接、作品和说明 | [works.js](works.js) | `github_url`、`rain`、`bridge`、`gallery` |
| 动效开关和数值 | [works.js](works.js) | `rainEffects`、`rainMotion`、`bridgeMotion`。两幅图有同名参数，按对象分别修改 |
| 导航、原理页、Compare、画廊 | [app.js](app.js) | `go`、`render`、`moveChapters`、`regionsDemo`、`exhibit`、`updateScenes`、`buildGallery`、`openPreview` |
| SVG 释义、蒙版、雨景基础动作 | [art.js](art.js) | `inspect`、`regions`、`weather`、`animateStructure` |
| 雨景与桥景专用动画 | [rain-effects.js](rain-effects.js)、[bridge-effects.js](bridge-effects.js) | `createRainEffects`、`createBridgeEffects` |
| 画廊配对、步速注入 | [site.mjs](site.mjs) | `galleryPairs()` 返回作品列表，`siteHtml(html)` 写入步速。预览与构建共用 |
| 本地服务、静态发布 | [server.mjs](server.mjs)、[build.mjs](build.mjs)、[vercel.json](vercel.json) | 本地处理 `/gallery.json` 请求，构建时生成静态文件，Vercel 读取构建配置 |

改文案、样式、前端脚本和图片后保存并按 **Ctrl + F5**。修改 `server.mjs`、`site.mjs` 或步速环境变量后重启本地服务。已部署的网站需要重新构建发布。按 **Ctrl + Shift + F** 搜索源码时排除 `dist/`，避免误改构建副本。

> 网站用的是本目录下的 `assets/`。队友只更新了 `wordworld_handoff/results/` 时，网页不会自动跟着换图。请把定稿复制到网站目录。

### 做一次可撤销的练习

1. 在文件资源管理器里把整个 `wordworld-homepage` 复制一份，放在原文件夹旁边，命名为 `wordworld-homepage-backup`。接下来编辑原文件夹。
2. 打开 [index.html](index.html)，按 **Ctrl + F** 搜索 `From afar, a mountain range.`。仅选中这句英文，改为 `A mountain drawn in words.`，保留后面的 `<br>`。
3. **Ctrl + S** 保存，切换到浏览器按 **Ctrl + R** 刷新。点顶部 **Home**，检查大标题下方的第一句话。
4. 回到刚才的文件，按 **Ctrl + Z** 撤销，再保存、刷新，确认恢复原文。若已经改了很多处，也可以从备份中复制对应文件回来。

<a id="style"></a>

## 改题目、介绍和按钮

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

## 改字体、大小和颜色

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

**作品里的汉字另有来源。** PNG 里的字已经画在图片里，SVG 里的字是由轮廓线组成的图形。修改网页字体会改变标题和说明。动态生成的「风」「叶」还需检查动效脚本和样式。要更换字画本身的字体，请让生成作品的同学重新导出同一版的 PNG、SVG 和相关蒙版。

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

页眉和页脚左右内边距由 `--edge:5vw` 控制。`--bar:clamp(64px,11vh,110px)` 控制顶栏高度，窄屏或竖屏为 `102px`，低矮横屏为 `52px`。Gallery 的左右留白在 `.collection` 单独设置。

<a id="process"></a>

## 首页、导航与原理页

`data-page` 依次为 0 首页、1 原理、2 雨景、3 桥景、4 画廊。新增或重排章节时，同步检查 `index.html` 的按钮和章节顺序，以及 `app.js` 的 `go`、`render`、`updateScenes` 和 `#next` 中的页码判断。`#full` 调用浏览器全屏接口，不支持全屏时自动隐藏。

**封面。** 先备份，再用同名 PNG 替换 `assets/landscape.png`。建议用横向 16:9、左侧留白的图片。内页的淡背景也用了这张山水图。如果只换首页，把新图另存为 `assets/cover.png`，只改 `style.css` 中 `.landscape{` 的图片路径和 `index.html` 中 `rel="preload"` 的路径。

**GitHub 图标。** 左上角已移除印章。WordWorld 右侧的小图标使用本地 `assets/github.svg`。打开 [works.js](works.js)，找到 `export const github_url = '';`，把仓库完整网址放进引号中。例如下面的 owner 需要换成实际账号或组织名。

```js
export const github_url = 'https://github.com/owner/WordWorld';
```

留空时图标可见，不跳转。填好后保存、刷新，点击图标会在新标签页打开项目。图标大小在 [index.html](index.html) 搜 `assets/github.svg`，同步改 `width="18"` 和 `height="18"`。

**原理页。** 两张图片写在 `index.html` 的 `class="study"` 里。分区颜色和汉字位置在 `app.js` 的 `regionsDemo` 里。例如 `['roof','瓦',32,55,'#a46538']` 依次表示蒙版名、显示的字、距左侧 32%、距顶部 55%、颜色。新图比例不同还要改 `style.css` 的 `aspect-ratio:627/768`。

`.study` 的 `data-step` 从 0 到 3 分别对应原图、彩色分区、叠加汉字、最终字画。`regionsDemo` 的六个键为 `rain`、`roof`、`eave`、`roof_tip`、`column`、`wall`。每条记录从 `rain.masks + key + '.png'` 读取蒙版。调整位置时改百分比，改颜色用六位十六进制色值，脚本会附加透明度 `d9`。

<a id="compare"></a>

## 翻页、图幅与对照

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
| Rain 和 Gallery 悬停放大和其他区域淡化 | `style.css` → `scale:1.18`、`opacity:.16` | 放大倍数改为 `1.3` 更明显。透明度改为 `.35`，其他区域会更清楚 |

桌面版 `.stage` 的 `--w` 取画幅宽高比乘以可用高度与 `39vw` 中较小的值，`.bridge .stage` 上限为 `34vw`。`.pair .source` 和 `.pair .result` 分别控制左右图位移。调整两图间距时同步改两边的 `1vw`，保持居中。`aside` 默认宽 `min(16vw,240px)`，桥景用 `.bridge.pair aside` 覆盖为 `min(11.5vw,240px)`，右侧留 `1vw`。桥景竖屏改为上下排列，说明框放在下方。

<a id="rain"></a>

## Rain 雨打屋檐

### 作品配置与蒙版

**第三屏 Rain** 更新同一幅作品时，先检查新文件与旧文件的区域名、取景和位置是否相符。把原图、两种成图和整套蒙版一起换掉。原图上能点到哪里由蒙版决定，字画上的字形由 SVG 决定。

| `works.js` 中的字段 | 需要填什么 |
| --- | --- |
| `title` | 页面作品名 |
| `input`、`art`、`svg` | 原图、字画 PNG、分组 SVG。Rain SVG 还要保留背景 `<rect>` |
| `masks` | 蒙版目录，例如 `'assets/rain/masks/'`，末尾保留 `/` |
| `intro`、`motion` | 单图状态和点击 Compare 后的操作提示 |
| `labels`、`notes` | 区域短标题、逐字悬停时的说明 |

蒙版是一张黑白图，白色表示可以触发该区域的位置，黑色表示区域以外。每个 SVG 区域都要有对应文件，例如 `region-roof_tip` 对应 `masks/roof_tip.png`。蒙版要与原图对齐，缺一张就可能导致整幅作品的点击功能失效。

第三屏雨景还有专用逻辑。第二屏也引用了 `rain.masks`，而 [art.js](art.js) 的 `weather` 依赖 `rain`、`roof`、`roof_tip` 和 `eave`。**把湖景加进 Gallery 不会自动产生水波。** 若要将第三屏换成全新场景，建议先在画廊验图，再单独设计运动规则。

### 找到字对应的说明

在 VS Code 里右键点击 `art.svg`，选择「打开方式」中的「文本编辑器」，搜索 `id="region-`。例如看到 `id="region-roof"`，去掉开头的 `region-`，剩下的 `roof` 就是这个区域的名字。

- `labels` 里的 `roof: 'Roof tiles'` 控制区域短标题，`notes` 里的 `roof: '...'` 控制说明文字。两处键名都要和 SVG 一致。新作品用自己的区域名，例如 `region-water` 对应 `water`。
- 字数由程序根据该区域中的 `<path>` 数量统计。逐字交互要求一个字对应一个带 `data-text` 的路径。只有一整张图片或所有字合并成一条路径时，请向队友索要原始分组 SVG。
- 网站会把 SVG 内容放进页面。使用团队导出的可信 SVG，保留分组、路径和 `viewBox`。

### 点击化字和下雨

在右图点中「雨」会触发晕墨。想测试下面的拨雨力度和范围，请点击雨字之间的空白，或先把 `inkBloom` 设为 `false`。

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

### 打开或关闭单项效果

在 VS Code 打开 [works.js](works.js)，按 **Ctrl + F** 搜索 `rainEffects`。四项默认全部开启。

```js
export const rainEffects = {
  drip: true,
  windTrail: true,
  eaveWave: true,
  inkBloom: true
};
```

例如，只想关掉「风」字轨迹，把第二项改成 `windTrail: false,`。保留逗号，使用小写的 `true` 或 `false`，不要加引号。按 **Ctrl + S** 保存，回到网页按 **Ctrl + F5** 刷新。无需重启服务。

打开 **Rain on the Eaves**，点 **Compare**，在展开后的文字画上测试。开关只影响 Rain 互动页，Gallery 里的示例图不受影响。

| 开关 | 打开时怎样体验 | 关闭后 |
| --- | --- | --- |
| `drip` 滴水 | 静待几秒。「雨」接近屋顶时缩小，瓦色加深，小「水」字沿瓦滑向右侧檐角，积大后滴落。 | 保留基础降雨和瓦片变深，停止沿瓦流水和檐角滴水。 |
| `windTrail` 风字 | 在天空中快速横划鼠标，划得越快「风」字越大。字迹逐渐淡去，轨迹附近的雨会被额外吹偏。 | 保留原本随鼠标移动的风力，取消风字和局部阵风。 |
| `eaveWave` 飞檐 | 点「檐」或上翘的檐角，字从左到右依次变深、上扬并复位。 | 停止檐字波动，自动流水仍由 `drip` 控制。 |
| `inkBloom` 晕墨 | 点一枚正在落下的「雨」，它会短暂停住，晕开成墨迹，再凝成字继续落下。 | 点击「雨」时恢复原来的拨雨响应。 |

**两个容易忽略的细节**

- 想同时展示拨雨和晕墨，点雨字之间的空白拨雨，点「雨」字看晕墨。触屏点按时也会识别字边缘附近的区域。
- 同时开启 `eaveWave` 和 `drip`，波动传到檐角时会额外抖落两滴水。未展开 Compare 时，点击原图只会让局部显现的檐字起伏。完整的飞檐和滴水联动请在文字画上看。

### 调整速度、幅度和时间

在同一个文件里搜索 `rainMotion`，只改下面对应的数字。建议每次改一项，保存刷新后对比。时间单位是毫秒，1000 毫秒等于 1 秒。距离按原画的 627 × 768 坐标计算，会跟着网页上的图片一起缩放。

| 参数 | 默认值 | 调整方法 |
| --- | ---: | --- |
| `waterSpeed` | 215 | 「水」每秒沿屋顶横向前进的距离。改成 150 会流得更慢。 |
| `dropsToRelease` | 3 | 檐角集齐几个「水」才滴下。填正整数，改成 1 可让每个到达的「水」直接滴落。 |
| `windThreshold` | 480 | 触发风字所需的划动速度，单位为画布距离每秒。难触发可降到 320，太容易触发可升到 700。 |
| `windLifetime` | 850 | 每个「风」字从出现到消失的时间。改成 1200 会多停留一会儿。 |
| `eaveLift` | 12 | 檐字上扬的距离。改成 8 会更轻，檐角自动乘以 1.45。 |
| `eaveDelay` | 65 | 相邻檐字开始动作的时间差。数值越大，波动从左到右传得越慢。 |
| `inkRadius` | 48 | 墨迹最大半径。遮住旁边的字时可降到 32。 |
| `inkDuration` | 1050 | 从雨字晕开到重新落下的总时间。改成 1500 即 1.5 秒。 |

建议使用正数，关掉效果请用上面的开关。录屏时可以先把 `dropsToRelease` 改成 2，等第一滴水落下后再划出风字、点击飞檐，最后点一枚「雨」。录完按表格恢复默认值。

### 没有看到预期效果时

- **四项都没有出现**　确认已展开 Compare，并检查系统的「减少动态效果」设置。浏览器报告用户偏好减少动态效果时，页面会跳过这四项，基础降雨仍保留。
- **划动没有风字**　在文字画内部连续横划一段距离，轻微抖动不会触发。在手机上竖划可能会滚动页面，建议用鼠标横划测试。
- **关掉效果后还看见英文提示**　提示文案在 [works.js](works.js) 的 `rain` 下，搜索 `motion:` 可自行改写。
- **换图后水路偏移**　当前水路按这张 Rain 图的瓦面和檐角绘制。更换屋顶形状时，在 [rain-effects.js](rain-effects.js) 搜索 `function hit` 调整瓦面曲线，搜索 `const tip` 调整檐角位置。只换同构图的高清底图通常不用改。

搬迁网站时请一起复制 [rain-effects.js](rain-effects.js)。它负责四项动效的绘制，[art.js](art.js) 负责判断点击位置、雨滴碰撞和更新画面，[app.js](app.js) 负责在展开、收起和翻页时启停雨景。

<a id="bridge"></a>

## Bridge 沙溪玉津桥

`works.js` 的 `bridge` 包含 `title`（作品名）、`input`（原图）、`art`（静态成图）、`svg`（交互字画）、`intro`（单图提示）、`motion`（展开提示）、`reducedMotion`（减少动态效果时的提示）和 `characters`。释义用汉字作键，值为 `[英文标题, 构图说明]`。

点击原图任意位置或 **Compare**。原图翻转，字画展开。桌面左图为照片，右图为字画。竖屏时照片在上，字画在下。点击照片、**Close comparison** 或按 Esc 收起。桥景没有蒙版，不会局部化字。

| 想看到什么 | 在字画上怎么操作 |
| --- | --- |
| 撑伞过桥 | 看左端的「人」「伞」沿深色的桥面石栏走向右端，走完回到左端。默认过桥约 19 秒。 |
| 汉字介绍 | 悬停任意一个字，全画中所有相同的字都以各自中心原色放大至 118%，其他字降至 32% 不透明度。例如悬停「石」，桥面、桥拱和桥墩上的「石」一起放大。右侧显示汉字、英文释义及构图说明。移到空白处恢复。竖屏轻点汉字，说明显示在画下方。 |
| 跳跃 | 点「人」或「伞」一起跳。步速设为 0 时也能跳。 |
| 风吹柳梢 | 扫过桥顶偏左的垂柳，或右边的小片「柳」。改变横划方向可改变风向。手机可以轻点「柳」。停止操作后字迹淡去，柳枝回位。 |
| 墨色水波 | 点桥洞下的青色「水」或两岸的棕色倒影。落点附近的字先跳起，远处的字随波纹依次起伏，振幅逐渐减小。波纹消退后水字恢复静止。可连续点击，最多保留五处。 |
| 落叶 | 点左岸较大的「林」或桥洞内的「林」。小「叶」散开、飘落并消失。 |
| 山石轻震 | 点浅灰的「山」或桥上的「石」。同类字从落点向附近依次震动后复位。 |

录屏时可先扫过左侧柳枝，行人接近桥顶时点「人」拍跳跃。再点桥下水面，最后拍落叶与山石。收起对照或切到其他章节会停止动画、清掉临时字迹。重新展开从左端开始。

### 步速与环境变量

网页不显示调速控件。默认每秒移动 48 个画布单位。要为本次录屏临时加速，先按 Ctrl+C 停止服务，再在网站目录的 PowerShell 中运行以下两行，随后刷新网页。

```powershell
$env:BRIDGE_WALK_SPEED = '72'
node server.mjs
```

数值 72 约 13 秒过桥，24 约 38 秒，0 可原地跳跃。只接受非负数。服务启动时读取环境变量，修改后需重启。录完按 Ctrl+C，再运行以下命令恢复默认值。

```powershell
Remove-Item Env:BRIDGE_WALK_SPEED -ErrorAction SilentlyContinue
node server.mjs
```

`BRIDGE_WALK_SPEED` 优先于 `bridgeMotion.walkSpeed`。本地服务在启动时读取，静态构建在执行 `node build.mjs` 时读取并写入 `dist/index.html` 的 `data-walk-speed`。要把 72 用于线上，在同一 PowerShell 窗口设置变量后运行构建命令。清除变量后重新构建可恢复默认速度。已生成的文件不会随环境变量自动改变。

### bridgeMotion 参数

打开 [works.js](works.js)，搜索 `export const bridgeMotion`。一次只改一个数字，保留逗号。Ctrl+S 保存，回到浏览器按 Ctrl+F5。时间单位为毫秒，距离使用原画 1024 × 683 坐标，会随画面同步缩放。除步速可以为 0 外，建议使用正数。

| 参数 | 默认 | 改动效果 |
| --- | ---: | --- |
| `walkSpeed` | 48 | 默认每秒横移的距离。设为 0 则行人停在桥左端。 |
| `jumpHeight` | 52 | 起跳高度，改为 36 跳得更低。 |
| `jumpDuration` | 630 | 单次跳跃时长。空中再点不会叠加。 |
| `windLifetime` | 1250 | 单次风痕寿命及柳枝回落用时。 |
| `willowSwing` | 17 | 柳梢摆幅基准。树梢上方摆动较小。 |
| `rippleRadius` | 156 | 波纹最大水平半径。竖直方向按 0.46 倍压缩。 |
| `rippleLift` | 18 | 落点处水字的起跳高度，越远跳得越低。 |
| `rippleDuration` | 1550 | 从点击到波纹消失的时间。 |
| `leafCount` | 9 | 每次点击产生的「叶」字数量，填正整数。风、叶合计最多 60 个。 |
| `leafDuration` | 2100 | 落叶时长基准，每片叶子会有少量随机差异。 |
| `shakeDistance` | 3 | 落点附近的震幅，越远越弱。 |
| `shakeDuration` | 340 | 每个字震动到复位的时长。 |

### 换图与动作定位

- 目录实际拼作 [assets/brigde/](assets/brigde/)。`input.jpg` 是原图，`art.png` 是备用成图，`art.svg` 驱动动画。若改目录名，需同时改 [works.js](works.js) 的 `bridge` 中三条路径。只换 PNG 时，正常加载的 SVG 仍会覆盖它。
- 换同构图的新版时保留画幅和 SVG 的 `data-region="桥上行人"`、`data-region="桥面石栏"`。保持人和伞在同组，石栏的每个字用画布坐标。每个字的路径保留 `data-text`，包括人、伞、柳、水、林、山、石。更换构图后要复核行走高度、水面点击范围和柳枝位置。
- 调标题和操作提示看 [works.js](works.js) 的 `bridge`。汉字释义在 `bridge.characters`，每个字对应英文标题和一句构图说明。图幅与介绍框的位置在 [style.css](style.css) 的 `.bridge .stage` 和 `.bridge.pair aside`。
- [app.js](app.js) 的 `exhibit` 负责加载与翻转，`updateScenes` 负责启停。[bridge-effects.js](bridge-effects.js) 中 `walk` 控制行走和跳跃，`breeze`、`foliage`、`scatter` 控制风柳和落叶，`updateRipples`、`ripple` 控制水面，`tremble` 控制山石。搬迁时一起复制。
- 只有静图时先检查是否已展开、控制台是否有加载错误，再核对 SVG 分组。系统开启「减少动态效果」时省略翻转，行人静止。仍可看释义、点字触发动作，点「柳」代替划动。完整录制前可关闭该系统选项并刷新。

悬停时 `.result .chosen` 使用 `scale:1.18`，`.bridge .result .focus .glyph:not(.chosen)` 使用 `opacity:.32`。分组依据是字形的 `data-text`，保留原填色。水面只响应点击，没有持续流动参数。

<a id="gallery"></a>

## Gallery 画廊

Gallery 桌面每行四张，窄屏和竖屏每行两张。图片下方和展开后仅显示序号。点击缩略图，原图翻转移到左边，右边展开字画。点击左图、空白处或按 **Esc** 返回。Gallery 没有 Compare 按钮，Rain 和 Bridge 仍有这个按钮。

### 自动配对图片

1. 在 assets/gallery/ORIGINALS 放入原图，在 assets/gallery/ART 放入字画。例如 W002.jpg 与 W002.png 会组成一对。文件主名大小写一致，每个目录内同名只留一份，支持 JPG、JPEG、PNG、WebP。
2. 保持 works.js 中的 gallery 为空数组。使用 node server.mjs 时，每次刷新都会重新扫描。只有成对的图片才会显示，按编号自然排序，文件主名用于辅助阅读。
3. 打开 [本地作品列表](http://127.0.0.1:4173/gallery.json) 核对配对。每行默认四张，12 组共三行，新增第 13 组会自动出现第四行。改列数只需在 [style.css](style.css) 的 .gallery-grid 中修改 repeat(4,minmax(0,1fr)) 的 4。

### 列数、图片大小与留白

在 [style.css](style.css) 修改下表。行数等于作品总数除以列数后向上取整。想让图片更大，可先减小左右内边距或减少列数，再检查图片高度上限。

| 选择器 | 当前值 | 调整范围 |
| --- | --- | --- |
| `.collection` | `padding:var(--bar) 6vw 10vh` | 顶部、左右、底部内边距。把 `6vw` 调到 `4vw` 可缩小两侧留白 |
| `.collection .heading` | `margin-bottom:2.5vh` | 标题到首行 |
| `.gallery-grid` | `repeat(4,minmax(0,1fr))` | 桌面列数 |
| `.gallery-grid` | `gap:clamp(16px,2.4vh,30px) 1.4vw` | 行距、列距 |
| `.gallery-item` | `gap:7px` | 图片到序号的距离 |
| `.gallery-item img` | `width:100%`、`max-height:22vw`、`object-fit:contain` | 等比显示，竖图可能先达到高度上限 |
| `.gallery-caption` | `clamp(14px,1.1vw,20px)` | 序号字号 |
| 宽度 ≤ 760px 或宽高比 ≤ 1 | 2 列、列距 `3vw`、图片限高 `45vw` | 在对应 `@media` 内单独改 |

### 手动排序与逐字说明

用下面的数组替换 [works.js](works.js) 中的 `export const gallery = [];`。这会只展示列表内的三件作品。前两件演示自定义顺序，第三件演示带分组 SVG 的悬停说明。

```js
export const gallery = [
  { title: 'W011', input: 'assets/gallery/ORIGINALS/W011.jpg', art: 'assets/gallery/ART/W011.png' },
  { title: 'W002', input: 'assets/gallery/ORIGINALS/W002.jpg', art: 'assets/gallery/ART/W002.png' },
  {
    title: 'Rain on the Eaves',
    input: 'assets/rain/input.png',
    art: 'assets/rain/art.png',
    svg: 'assets/rain/art.svg',
    labels: { roof: 'Roof tiles' },
    notes: { roof: 'Each 瓦 is a tile on the roof.' }
  }
];
```

- `title` 用于辅助阅读。`input` 和 `art` 是相对网站根目录的图片路径。`svg`、`labels`、`notes` 可选，键名规则见 [Rain 作品配置](#rain)。Gallery 不会自动运行 Rain 或 Bridge 的专用动画。
- `galleryWork` 也接受字符串 `'lake'` 或 `{ folder: 'lake', title: 'Lake' }`，需自行准备 `assets/lake/original.png` 和 `assets/lake/word.png`。
- 恢复空数组即可重新读取 `gallery.json`。构建日志始终统计自动配对数量，手动模式下页面数量由数组决定。

<a id="deploy"></a>

## 构建与部署 dist

### 1. 生成静态网站

在网站根目录执行以下命令。无需安装 npm 依赖。构建会覆盖同名文件，保留旧目录中多余的文件。删除或改名过素材时，先把旧 `dist` 移到仓库外备份，再构建。

```powershell
node build.mjs
Test-Path -LiteralPath .\dist\index.html
(Get-Content -Raw -Encoding UTF8 .\dist\gallery.json | ConvertFrom-Json | Measure-Object).Count
```

确认入口检查返回 `True`，列表数量与终端 `gallery pairs` 一致。当前素材可配对 12 组。构建后的目录结构如下。

```text
dist/
  index.html
  style.css
  app.js
  works.js
  art.js
  rain-effects.js
  bridge-effects.js
  gallery.json
  assets/
```

[build.mjs](build.mjs) 复制指定的前端文件和 `assets/`（跳过 `assets/miku/`），生成首页和画廊清单。以后增加 JS 模块、CSS 或其他根目录文件时，记得更新复制清单。`assets/` 中即使未显示的文件也可能被发布，请在构建前检查。部署后交互由浏览器执行，无需运行 Node 服务。

### 2. 验收构建结果

用 VS Code 的 Live Server 打开 **`dist/index.html`**，或在装有 Python 的电脑上运行以下命令。

```powershell
python -m http.server 4174 --bind 127.0.0.1 --directory dist
```

打开 [构建版首页](http://127.0.0.1:4174/) 和 [构建版画廊清单](http://127.0.0.1:4174/gallery.json)。确认 4174 未被其他服务占用，按[验收清单](#check)试一次。按 Ctrl+C 停止。`node server.mjs` 预览的是源码，无法检查构建时是否漏复制文件。

### 3. 发布到 Netlify

- **已有站点手动更新**　登录 [Netlify 控制台](https://app.netlify.com/)，进入原项目的 **Deploys**，把整个 `dist` 文件夹拖到页面底部上传区。发布成功后打开原项目的正式域名。每次更新都重新构建并上传，单独推送 Git 不会更新手动部署的站点。
- **第一次手动发布**　登录后打开 [Netlify Drop](https://app.netlify.com/drop)，拖入整个 `dist`。上传目录第一层应直接看到 `index.html`。保存项目的正式网址，后续从该项目更新。[Netlify 手动部署说明](https://docs.netlify.com/manage/projects/add-new-project/)
- **关联 Git 自动发布**　选择包含网站源码的仓库和生产分支。以 `build.mjs` 所在目录为基础目录，构建命令填 `node build.mjs`，发布目录填 `dist`。提交并推送源码和素材，`dist/` 已被 Git 忽略。线上步速覆盖值要在构建环境中设置。

发布后用无痕窗口打开正式网址，再访问该域名下的 `/gallery.json`。若首页能打开但画廊为空，核对上传目录层级和清单内容。若仍是旧版，检查最新发布记录、项目域名和浏览器缓存。

### 可选部署到 Vercel

1. 在网站目录运行 `node build.mjs`。确认输出的画廊数量正确。构建会生成 `dist/`，无需提交该目录。正式部署只使用其中的文件。
2. 把网站源码、素材、`site.mjs`、`build.mjs` 和 `vercel.json` 一起提交并推送到 GitHub 的 main 分支。
3. 打开 [Vercel 新建项目](https://vercel.com/new)，用 GitHub 登录并导入 `starrystarryue/WordWorld-Homepage`。若仓库根目录已有 index.html，Root Directory 保持默认。否则选择网站子目录。框架选 Other，构建命令和输出目录由 [vercel.json](vercel.json) 指定为 `node build.mjs` 和 `dist`。
4. 点击 Deploy。状态为 Ready 后，打开项目 Overview，在 Production 下复制 Domains 中的正式域名。用无痕窗口确认无需登录后，再把该网址用于二维码。
5. 后续向 main 推送更新会重新构建。Gallery 在构建时配对图片。要调整步速，在项目 Settings → Environment Variables 中为 Production 设置 `BRIDGE_WALK_SPEED` 后重新部署。未设置时使用 works.js 的默认值。

详见 [Vercel 构建设置](https://vercel.com/docs/deployments/configure-a-build)。

<a id="check"></a>

## 故障排查与验收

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
node --check rain-effects.js
node --check site.mjs
node --check server.mjs
node --check build.mjs
```

### 录屏或交接前，按顺序走一遍

- [ ] Home 的两行标题没有压住山峰，顶栏五个入口都能点。
- [ ] Process 四个步骤依次显示原图、蒙版、汉字和成图。
- [ ] Rain 点天空能短暂化字，Compare 后雨字会落下。点「瓦」有依次跳动的效果，点「墙」「柱」能震动并复位。
- [ ] Bridge 点击原图可翻转。悬停「人」「伞」分别显示释义，点击「人」带伞跳跃。检查风柳、静止水面上的点击波纹、落叶、山石震动。
- [ ] Gallery 从第一行滚到最后一行，核对总数、序号和图片配对。逐列点击原图，确认对应字画能展开和返回。
- [ ] 缩窄浏览器检查文字换行，再按录屏比例全屏试播。切换电脑时复制整个 `wordworld-homepage`，在目标电脑重新启动并检查字体。

## 署名与许可

原图为 Rod Waddington 的 [Yujin qiao Bridge, Shaxi](https://www.flickr.com/photos/64607715@N05/52476125351)。作品按原构图改编为汉字画并加入网页交互。原作与汉字改编的署名及 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 信息保存在 SVG 的 `desc` 内，交接时请保留。

GitHub 图标来自 [Primer Octicons](https://github.com/primer/octicons/blob/main/icons/mark-github-16.svg)，随附 [MIT 许可](assets/github-LICENSE.txt)。

## 附录 · WordWorld 字标创意（尚未实现）

目前左上角仍是静态 WordWorld。以下仅供后续选型，网站里没有启用这些动画。

| 物体 | 字母如何拼合 | 来回变化的动作 |
| --- | --- | --- |
| 山水倒影 | 把两个 W 倒转成两座山，两个 o 做落日和水中倒影。两个 d 的竖笔做岸边树干，两个 r 做树枝，l 横放在水面 | 落日与倒影相遇，山峰翻正，所有字母依次落到同一条基线上。反向播放恢复山水 |
| 双轮车 | 两个 o 是轮子，两个 W 交叠为车架，l 作车把立杆，两个 r 做车把和鞍座，两个 d 拼成车筐与后架 | 两个车轮滚到各自的字位，车架展开，末尾的 d 最后落定 |
| 展开的书 | 两个 W 折成左右书页，l 立在中间做书脊，两个 o 做页上的插图，r 和 d 各一对排成书页上的小字 | 整本书沿书脊摊平，纸页里的字排成 WordWorld，再从中间折回 |

推荐先试山水倒影，与封面呼应。保持现有站名点击回首页的功能，鼠标悬停时播放，移开回到可读文字。GitHub 图标独立放在右侧，避免变形时挡住链接。
