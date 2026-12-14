# 字境 · WordWorld

五屏汉字交互展。网页直接读取本地图片、SVG 和蒙版，不调用模型。首页山水是为网站生成的封面插画，展品和交互蒙版取自移交包的 `results/rain` 和 `results/miku`。原理页用雨景示意选区、用字和排版，采用 [Codrops 横向百叶遮罩](https://tympanus.net/Tutorials/SVGMaskScrollTransition/) 的转场思路。

## 运行和打开

安装 Node.js 18 或更高版本。在项目根目录的 PowerShell 中执行以下命令。如果终端已经位于 `wordworld-homepage`，跳过第一行。

```powershell
Set-Location .\wordworld-homepage
node server.mjs
```

在 Edge 或 Chrome 打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。保持终端运行，按 Ctrl+C 停止。端口被占用时可运行 `node server.mjs 4174` 并打开 http://127.0.0.1:4174/ 。无需安装 npm 包，可断网演示。请通过本地地址打开，直接双击 HTML 会影响模块、SVG 和蒙版的读取。

也可以用 VS Code Live Server 打开本目录下的 `index.html`。复制整个文件夹即可迁移，保留目录结构。

## 浏览和录屏

- 英文界面使用系统衬线字体。滚动时各屏沿纵向移动，交叠区域使用百叶遮罩。左下角的细线表示整个展览的滚动进度。系统开启减少动态效果时，保留原生滚动，关闭遮罩和自动停靠。
- 点击顶栏或使用左右方向键切换章节。右上角可全屏，声波按钮控制合成的环境音，默认静音。
- 在 Process 页依次点选 Observe、Isolate、Name 和 Compose 查看成画过程。
- Rain 和 Portrait 先显示参考图。点击蒙版区域，局部闪烁后化字，约三秒后恢复。两张参考图本身都含有文字。
- 点击 Compare 并排查看。雨景右侧的「雨」字会落向屋顶，横移指针起风，轻点让附近的雨散开。人物示例侧重静态字形与局部探索。
- 在字画上悬停或触摸汉字，查看语义分组和字数。点击左图、Close comparison 或按 Esc 返回。
- Gallery 按滚动进度从原图渐变为字画。点画面或 Compare 可固定双图对照，收起后恢复渐变。继续滚动或点左右箭头可以换作品。

## 补充作品集

现在有两套真实样例。把后续素材放进 `assets/作品目录/`，编辑 [works.js](works.js) 末尾的 `gallery` 数组，按展览顺序追加条目即可。作品数量、页码和滚动长度随数组自动调整。以下示例的 lake 路径需要换成实际文件。

```js
export const gallery = [
  rain,
  portrait,
  {
    title: 'Spring Water',
    input: 'assets/lake/input.png',
    art: 'assets/lake/art.png',
    svg: 'assets/lake/art.svg',
    labels: { water: 'Water' },
    notes: { water: 'The spacing between copies of 水 suggests ripples on the lake.' }
  }
];
```

- 最少需要 `title`、`input` 和 `art`。原图与成图应保持相同比例和构图。路径相对于 `index.html`，使用正斜杠。只有 PNG 时可渐变和对照。
- 逐字交互需要额外提供可信的项目导出 SVG。页面会优先以矢量图显示字画，加载失败时回退到 PNG。保留 SVG 的 viewBox、背景 rect、形如 `<g id="region-water" data-name="湖面">` 的区域及每个汉字的 `<path data-text="水">`。请勿直接内联不可信来源的 SVG。
- `labels` 和 `notes` 分别设置英文区域名称和说明，键对应区域 ID 去掉 `region-` 的部分。未填写时使用区域键名和通用英文说明。
- 单纯添加画廊作品无需蒙版。若更换第三、四屏的主题作品，还需要同坐标系的黑底白色蒙版，文件名为区域键加 `.png`，如 `masks/roof.png`。雨景的碰撞与原理页演示依赖当前的区域名和构图，更换时要同步调整 `art.js` 和 `app.js`。
- 保存后刷新浏览器。推荐 16:9 横屏全屏录制。
