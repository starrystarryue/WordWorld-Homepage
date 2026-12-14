# WordWorld 网站维护手册

这份手册对应当前英文版网站。第一次操作，建议先做下面的「改一句话」练习。以后根据要改的内容查表，直接跳到相应章节。

在 VS Code 里打开本文件后，按 **Ctrl + Shift + V** 可以预览排版。点击表格中的文件名可以打开对应文件。

## 修改速查表

| 想改什么 | 打开哪个文件 | 按 Ctrl + F 搜什么 |
| --- | --- | --- |
| 首页大标题、介绍、按钮 | [index.html](index.html) | `Words into`、`From afar`、`Explore` |
| 浏览器标签页、左上角站名、导航 | [index.html](index.html) | `<title>`、`class="brand"`、`aria-label="Chapters"` |
| 第二屏标题、四步说明 | [index.html](index.html) | `Drawing with words`、`Observe` |
| 第三、四屏作品名、操作提示、悬停解释 | [works.js](works.js) | `title:`、`intro:`、`motion:`、`notes:` |
| 添加作品、调整画廊顺序 | [works.js](works.js) | `export const gallery` |
| 字体、颜色、字号和留白 | [style.css](style.css) | `--serif:`、`--display:`、`--ink:`、`h1{` |
| 首页背景、左上角印章 | [assets](assets/) | 找到 `landscape.png`、`seal.svg` |
| 翻转、放大、淡化 | [style.css](style.css) | `rotateY`、`scale:1.18`、`opacity:.16` |
| 滚动转场、画廊渐变 | [app.js](app.js) | `moveChapters`、`const blend` |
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
| Home、Process、Rain、Portrait、Gallery | 修改 `index.html` 中 `<nav>` 内按钮的英文。保留 `data-page="0"` 到 `"4"`，这些数字决定跳到哪一屏。 |
| Observe 等四步 | 在 `index.html` 找 `class="steps"`。短标题在 `</em>` 后，说明在 `<span>` 里面。按钮顺序对应四种画面，只改文字时保留顺序和数量。 |
| Rain on the Eaves、A Portrait in Teal | 在 `works.js` 修改对应的 `title`。目前画廊与互动页共用这两项，改一次两处都会变。顶栏的 Rain 和 Portrait 仍要单独改。 |
| 互动页标题上方的小字 | 在 `app.js` 搜 `Interactive study`。画廊的小字搜 `'Gallery   '`，后面的数字由程序生成。 |
| Compare、Close comparison | 在 `index.html` 修改默认的 Compare，再到 `app.js` 搜 `toggle.textContent`，修改打开和收起时的两段文字。两个地方都改，按钮才不会在点击后变回旧文案。 |
| Scroll down、Back to top | 在 `index.html` 和 `app.js` 分别搜索 `Scroll down`。保留文字后的空格和箭头图标。 |
| 画廊提示、点到空白处的提示 | 在 `app.js` 搜 `Scroll to reveal`、`Original on the left`。在 `art.js` 搜 `Empty space.`。 |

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

**作品里的汉字另有来源。** PNG 里的字已经画在图片里，SVG 里的字是由轮廓线组成的图形。修改网页字体只会改变标题、说明等界面文字。要更换字画本身的字体，请让生成作品的同学重新导出同一版的 PNG、SVG 和相关蒙版。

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

## 4. 接入新作品

### 先看手上有哪些文件

| 收到的素材 | 可以实现的效果 | 放在哪里 |
| --- | --- | --- |
| 原图 `input.png` 和字画 `art.png` | 滚动渐变、点击翻转、双图对照 | Gallery |
| 上述两图和带分组的 `art.svg` | 再加逐字放大、同区域高亮、说明 | Gallery |
| 上述三项和完整的 `masks/` | 可用于互动页，点击原图让局部化字 | 需要配置互动页，见第 5 节 |

### 用现有雨景练习加一件展品

不需要等新图。打开 [works.js](works.js)，找到末尾的 `export const gallery = [rain, portrait];`，暂时把这一行替换为下方整段。

```js
export const gallery = [
  rain,
  portrait,
  {
    title: 'Rain Study',
    input: 'assets/rain/input.png',
    art: 'assets/rain/art.png',
    svg: 'assets/rain/art.svg',
    labels: { roof: 'Tiles' },
    notes: { roof: 'Each 瓦 is a tile on the roof.' }
  }
];
```

保存刷新，点击 **Gallery**，再点图片下方的右箭头两次。看到 **Rain Study** 和 **03 / 03** 就说明接入成功。点 **Compare**，把鼠标移到右图的「瓦」上，应当看到 **Tiles** 和自定义说明。试完撤销并保存，避免重复展示雨景。

### 换成新收到的真实图片

假设收到一组湖景，建议每件作品一个文件夹。下面的 `lake` 是示例名，需要自己新建。

```text
wordworld-homepage/
├─ index.html
├─ works.js
└─ assets/
   ├─ rain/
   ├─ miku/
   └─ lake/
      ├─ input.png
      ├─ art.png
      └─ art.svg
```

1. 在 `assets` 下建 `lake`，复制原图和同一版成图。原图与字画要保持相同宽高比和取景。文件名可以自定，建议用小写英文、数字和短横线。
2. 按上面的练习添加一项，把新项的标题改成 `Spring Water`，只把**新项**里的三个 `assets/rain/` 换成 `assets/lake/`。用正斜杠 `/`，不用电脑上的 `E:\...` 路径。
3. **只有两张 PNG 时**，新项直接用下面这段。把它放在 `gallery` 的 `[` 和 `]` 之间，与上一项用逗号分开。

   ```js
   {
     title: 'Spring Water',
     input: 'assets/lake/input.png',
     art: 'assets/lake/art.png'
   }
   ```

4. 有 SVG 时再填 `svg`、`labels` 和 `notes`。网页加载成功后会优先展示 SVG。因此替换成图时，旧 SVG 也要同步更换，否则只换 PNG 可能看不到变化。
5. 每多一件，就再复制一个完整的 `{ ... }`，相邻两项之间写逗号。只保留一处 `export const gallery`。画廊的数量、顺序和滚动长度会自动更新，无需手填 20 个位置。

**调序和下架。** 比如把 `[rain, portrait]` 换成 `[portrait, rain]`，人物就排在前面。改成 `[portrait]` 只会从画廊移除雨景，第三屏仍需要 `rain` 配置和文件。画廊至少保留一件作品。

### 找到字对应的说明

在 VS Code 里右键点击 `art.svg`，选择「打开方式」中的「文本编辑器」，搜索 `id="region-`。例如看到 `id="region-roof"`，去掉开头的 `region-`，剩下的 `roof` 就是这个区域的名字。

- `labels` 里的 `roof: 'Roof tiles'` 控制区域短标题，`notes` 里的 `roof: '...'` 控制说明文字。两处键名都要和 SVG 一致。新作品用自己的区域名，例如 `region-water` 对应 `water`。
- 字数由程序根据该区域中的 `<path>` 数量统计。逐字交互要求一个字对应一个带 `data-text` 的路径。只有一整张图片或所有字合并成一条路径时，请向队友索要原始分组 SVG。
- 网站会把 SVG 内容放进页面。使用团队导出的可信 SVG，保留分组、路径和 `viewBox`。

## 5. 更换封面、原理图和互动页

**封面与印章。** 最省事的做法是先备份，再用同名、同格式文件替换 `assets/landscape.png` 或 `assets/seal.svg`。封面建议用横向 16:9、左侧留白的图片。内页的淡背景也用了这张山水图。如果只换首页，把新图另存为 `assets/cover.png`，只改 `style.css` 中 `.landscape{` 的图片路径和 `index.html` 中 `rel="preload"` 的路径。保留 `section:not(.cover):before` 的原路径。

**原理页。** 两张图片写在 `index.html` 的 `class="study"` 里。分区颜色和汉字位置在 `app.js` 的 `regionsDemo` 里。例如 `['roof','瓦',32,55,'#a46538']` 依次表示蒙版名、显示的字、距左侧 32%、距顶部 55%、颜色。新图比例不同还要改 `style.css` 的 `aspect-ratio:627/768`。

**互动页。** 如果只是换同一幅作品的新版本，先检查新文件与旧文件的区域名、取景和位置是否相符。把原图、两种成图和整套蒙版一起换掉。原图上能点到哪里由蒙版决定，字画上的字形由 SVG 决定。

| `works.js` 中的字段 | 需要填什么 |
| --- | --- |
| `input`、`art`、`svg` | 原图、字画 PNG、分组 SVG。互动页 SVG 还要保留背景 `<rect>` |
| `masks` | 蒙版目录，例如 `'assets/rain/masks/'`，末尾保留 `/` |
| `intro`、`motion` | 单图状态和点击 Compare 后的操作提示 |
| `labels`、`notes` | 区域短标题、逐字悬停时的说明 |

蒙版是一张黑白图，白色表示可以触发该区域的位置，黑色表示区域以外。每个 SVG 区域都要有对应文件，例如 `region-roof_tip` 对应 `masks/roof_tip.png`。蒙版要与原图对齐，缺一张就可能导致整幅作品的点击功能失效。

第三屏雨景还有专用逻辑。第二屏也引用了 `rain.masks`，而 [art.js](art.js) 的 `weather` 依赖 `rain`、`roof`、`roof_tip` 和 `eave`。**把湖景加进 Gallery 不会自动产生水波。** 若要将第三屏换成全新场景，建议先在画廊验图，再单独设计运动规则。若只想把第四屏换成新的局部化字示例，可沿用 `portrait` 这个内部名称，更新其素材与文案，并修改顶栏的 Portrait。

## 6. 调动效，先记住原值

下面的搜索词都来自当前代码。一次只改表中提到的数字，保留周围的括号、单位和符号。时间单位中，`1s` 和 `1000` 毫秒都表示 1 秒。

### 滚动和图像对照

| 效果 | 文件和搜索词 | 试改方法 |
| --- | --- | --- |
| 两屏交界的百叶条数 | `app.js` → `const strips = 9` | 改为 `6`，每条更宽。保留正整数 |
| 百叶覆盖范围 | `app.js` → `.56*phase*(1-phase)` | `.56` 改为 `.30` 会缩窄交叠区域。改为 `0` 可只保留整页滚动 |
| 松开滚轮后等多久再停靠 | `app.js` → `go(target),260` | `260` 改为 `450`，多等一会儿再自动对齐。这个值不控制移动速度 |
| 每件作品占用的滚动距离 | `app.js` → `const stride = 1.35` | 改为 `1.6`，相邻作品间隔更长 |
| 画廊原图变字画 | `app.js` → `const blend` | `.12` 是开始前的距离，`.72` 是渐变距离，单位是一屏高度。把 `.72` 改为 `.55` 会更快显出字画。两数相加建议不超过 `1` |
| 原图翻转 | `style.css` → `rotateY(360deg)` | 改为 `rotateY(0deg)`，保留左移、取消旋转 |
| 双图展开时间 | `style.css` → `.source,.result{` | `transform .8s` 改为 `transform 1.1s` 会更慢。右图出现时机另搜 `transition-delay:.35s,.55s`，分别控制移动和淡入的延迟 |
| 悬停放大和其他区域淡化 | `style.css` → `scale:1.18`、`opacity:.16` | 放大倍数改为 `1.3` 更明显。透明度改为 `.35`，其他区域会更清楚 |

### 点击化字和下雨

在 [art.js](art.js) 修改后，回到 **Rain**。先点原图测试局部化字，再点 **Compare**，在右图移动和点击鼠标测试风雨。

| 搜索词 | 含义 | 试改方法 |
| --- | --- | --- |
| `setTimeout(clear, 3000)` | 局部汉字出现后的停留时间 | 改为 `setTimeout(clear, 5000)`，停留 5 秒。另一个 `2000` 控制点到空白时的提示 |
| `}, 320);` | 从闪光到出现字画的等待时间 | `320` 改为 `450` 会稍晚出现，闪光动画本身在 `style.css` 搜 `flash .38s` |
| `speed:92 + i*29%78` | 雨字下落速度，后半段使各字速度不同 | 只把 `92` 改为 `65`，整体更慢 |
| `(x-prev)*.95,155` | 横移产生风的灵敏度和风力上限 | 把 `.95` 改为 `.6`，风更轻 |
| `Math.exp(-1.75*dt)` | 风力消退速度 | 把 `1.75` 改为 `1.2`，风保持更久，保留前面的负号 |
| `*560*Math.exp` | 点击时雨字散开的力度 | 把 `560` 改为 `350`，散开幅度更小 |

## 7. 出现问题时怎么排查

| 现象 | 先做什么 |
| --- | --- |
| 浏览器提示无法访问 | 确认终端还在运行，网址与终端输出一致。若出现 `EADDRINUSE`，先试原地址，或运行 `node server.mjs 4174`，再打开 [4174 端口](http://127.0.0.1:4174/) |
| 提示找不到 `server.mjs` | 在 VS Code 里右键 `wordworld-homepage` 重新打开集成终端。若提示找不到 `node`，先确认电脑装了 Node.js |
| 保存了却没变化 | 检查编辑的是网站目录还是备份。按 **Ctrl + F5** 强制刷新。换了 PNG 时检查是否仍在使用旧 SVG |
| 新图空白或破图 | 先试打开 [现有雨景原图](http://127.0.0.1:4173/assets/rain/input.png)，再把网址里的 `rain/input.png` 换成新文件的相对位置。若显示 `Not found`，核对文件名、大小写、扩展名和路径 |
| 只剩首页或所有按钮都失效 | 优先检查刚改的 `works.js` 有没有少逗号、少引号或重复写了 `export const gallery`。按 **F12** 打开浏览器的 Console（控制台），刷新后查看第一条红色错误及文件名、行号 |
| 能对照却没有逐字说明 | 确认配置了能打开的分组 SVG。先点 Compare，再把鼠标移到右侧汉字上。仅有 PNG 时没有逐字信息 |
| 原图点击不对位或没反应 | 核对整套蒙版、原图和 SVG 是否来自同一版。雨景先试天空和屋顶，留白区本来就不会化字 |
| 没有百叶转场或翻转 | 检查系统是否开启了「减少动态效果」。网站会尊重这个设置。画廊并排对照期间，滚动渐变也会暂停 |

如果刚改过 JavaScript，可在网站目录的**另一个终端**逐行运行下面三条命令。没有输出一般表示语法检查通过，图片路径和实际交互仍要在浏览器里确认。

```powershell
node --check works.js
node --check app.js
node --check art.js
```

### 录屏或交接前，按顺序走一遍

- [ ] Home 的两行标题没有压住山峰，顶栏五个入口都能点。
- [ ] Process 四个步骤依次显示原图、蒙版、汉字和成图。
- [ ] Rain 点天空能短暂化字，Compare 后雨字会落下，鼠标横移能起风。
- [ ] Portrait 点击头发能化字，移到右侧汉字上能看到对应说明。
- [ ] Gallery 从第一张翻到最后一张，核对总数、标题和图像配对。左下角进度条到末尾应填满。
- [ ] 缩窄浏览器检查文字换行，再按录屏比例全屏试播。切换电脑时复制整个 `wordworld-homepage`，在目标电脑重新启动并检查字体。
