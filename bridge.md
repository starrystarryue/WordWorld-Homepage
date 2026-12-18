# 沙溪玉津桥 · Bridge 维护手册

## 打开与录屏

在 VS Code 中右键 `wordworld-homepage`，选择「在集成终端中打开」，运行 `node server.mjs`。用 Chrome 或 Edge 打开 [本地展览](http://127.0.0.1:4173/)，点击顶栏 **Bridge**。端口被占用时可运行 `node server.mjs 4174` 并改用 4174。结束后按 Ctrl+C。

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

## 在服务器上调步速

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

环境变量优先于 `works.js`。运行 `node build.mjs` 时也会把环境变量写入 `dist/index.html`。没有注入步速时，使用下表的 `walkSpeed`。

## 调整参数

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

## 换素材与定位问题

- 目录实际拼作 [assets/brigde/](assets/brigde/)。`input.jpg` 是原图，`art.png` 是备用成图，`art.svg` 驱动动画。若改目录名，需同时改 [works.js](works.js) 的 `bridge` 中三条路径。只换 PNG 时，正常加载的 SVG 仍会覆盖它。
- 换同构图的新版时保留画幅和 SVG 的 `data-region="桥上行人"`、`data-region="桥面石栏"`。保持人和伞在同组，石栏的每个字用画布坐标。每个字的路径保留 `data-text`，包括人、伞、柳、水、林、山、石。更换构图后要复核行走高度、水面点击范围和柳枝位置。
- 调标题和操作提示看 [works.js](works.js) 的 `bridge`。汉字释义在 `bridge.characters`，每个字对应英文标题和一句构图说明。图幅与介绍框的位置在 [style.css](style.css) 的 `.bridge .stage` 和 `.bridge.pair aside`。
- [app.js](app.js) 的 `exhibit` 负责加载与翻转，`updateScenes` 负责启停。[bridge-effects.js](bridge-effects.js) 中 `walk` 控制行走和跳跃，`breeze`、`foliage`、`scatter` 控制风柳和落叶，`updateRipples`、`ripple` 控制水面，`tremble` 控制山石。搬迁时一起复制。
- 只有静图时先检查是否已展开、控制台是否有加载错误，再核对 SVG 分组。系统开启「减少动态效果」时省略翻转，行人静止。仍可看释义、点字触发动作，点「柳」代替划动。完整录制前可关闭该系统选项并刷新。

原图为 Rod Waddington 的 [Yujin qiao Bridge, Shaxi](https://www.flickr.com/photos/64607715@N05/52476125351)。作品按原构图改编为汉字画并加入网页交互。原作与汉字改编的署名及 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 信息保存在 SVG 的 `desc` 内，交接时请保留。

更多操作见 [全站维护手册](README.md)、[Rain 动效参数](README.md#rain) 和 [构建与部署](README.md#deploy)。
