# 字境 · WordWorld

五屏汉字交互展。网页直接读取本地图片、SVG 和蒙版，不调用模型。首页山水是为网站生成的封面插画。原理页用雨景示意选区、用字和排版。两个互动案例为 Rain on the Eaves 和 Yujin Bridge。

## 运行和打开

安装 Node.js 18 或更高版本。在项目根目录的 PowerShell 中执行以下命令。如果终端已经位于 `wordworld-homepage`，跳过第一行。

```powershell
Set-Location .\wordworld-homepage
node server.mjs
```

在 Edge 或 Chrome 打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。保持终端运行，按 Ctrl+C 停止。端口被占用时可运行 `node server.mjs 4174` 并打开 http://127.0.0.1:4174/ 。无需安装 npm 包，可断网演示。请通过本地地址打开，直接双击 HTML 会影响模块、SVG 和蒙版的读取。

更新过 `server.mjs` 后请重启一次服务。VS Code Live Server 等静态服务器需手动配置画廊列表，自动发现图片请用上面的 Node 命令。复制整个文件夹即可迁移。

## 部署到 Vercel

1. 在网站目录运行 `node build.mjs`。确认输出的画廊数量正确。构建会生成 `dist/`，无需提交该目录。正式部署只使用其中的文件。
2. 把网站源码、素材、`site.mjs`、`build.mjs` 和 `vercel.json` 一起提交并推送到 GitHub 的 main 分支。
3. 打开 [Vercel 新建项目](https://vercel.com/new)，用 GitHub 登录并导入 `starrystarryue/WordWorld-Homepage`。仓库根目录已有 index.html，Root Directory 保持默认。框架选 Other，构建命令和输出目录由 vercel.json 指定为 `node build.mjs` 和 `dist`。
4. 点击 Deploy。状态为 Ready 后，打开项目 Overview，在 Production 下复制 Domains 中的正式域名。用无痕窗口确认无需登录后，再把该网址用于二维码。
5. 后续向 main 推送更新会重新构建。Gallery 在构建时配对图片。要调整步速，在项目 Settings → Environment Variables 中为 Production 设置 `BRIDGE_WALK_SPEED` 后重新部署。未设置时使用 works.js 的默认值。

## 浏览和录屏

- 滚动时章节渐变并吸附。顶栏或左右方向键可切换章节。Gallery 内部连续滚动，左下角细线表示整个展览的进度。
- 右上角可全屏，声波按钮控制合成的环境音，默认静音。开启系统「减少动态效果」会省略翻页遮罩、吸附、翻转和建筑弹跳。
- 在 Process 页依次点选 Observe、Isolate、Name 和 Compose 查看成画过程。
- Rain 和 Bridge 先显示原图。点 Compare 展开对照，点原图、Close comparison 或按 Esc 收起。Rain 单图可点蒙版区域，局部闪烁后化字，约三秒后恢复。
- Bridge 单图点击任意位置直接翻转展开。悬停汉字查看释义，点击「人」连伞跳起，扫过「柳」起风，点「水」泛起涟漪，点「林」落叶，点「山」「石」轻震。启动服务器时可用 `BRIDGE_WALK_SPEED` 调速，详见 [Bridge 维护手册](bridge.md)。
- Rain 的右图中，雨落瓦顶后化为「水」并从檐角滴落。快速划动留下「风」字，点「雨」让墨迹晕开再凝成字，点空白拨雨。点「檐」引起波动，点「瓦」依次铺瓦，点「柱」「墙」轻震复位。四个新增效果的开关与参数见 [notes.md](notes.md)。
- Gallery 桌面每行四张，窄屏和竖屏每行两张，只显示序号。点击任一缩略图展开左右对照，点击左图、空白或按 Esc 返回。带分组 SVG 的作品支持逐字悬停查看说明。

## 更新作品和参数

1. 原图放入 assets/gallery/ORIGINALS，字画放入 assets/gallery/ART。同名文件自动配对，例如 W002.jpg 和 W002.png。
2. 使用 node server.mjs 并刷新网页。按编号自然排序，跳过未配对的图片，行数随作品数量自动增加。
3. 在 [style.css](style.css) 的 .gallery-grid 修改列数。保留 [works.js](works.js) 的 gallery = [] 启用自动发现，也可以手动指定顺序、名称和 SVG。
4. 同一文件中的 `github_url` 填项目网址，留空时图标不跳转。`rainMotion` 控制瓦片跳动和柱墙震动。
5. `bridgeMotion` 控制玉津桥动效。保留实际目录名 `assets/brigde/`。原图 [Yujin qiao Bridge, Shaxi](https://www.flickr.com/photos/64607715@N05/52476125351) 由 Rod Waddington 拍摄，汉字改编与交互动效沿用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。

详细配置、示例与故障排查见 [note.md](note.md)。GitHub 图标来自 [Primer Octicons](https://github.com/primer/octicons/blob/main/icons/mark-github-16.svg)，随附 [MIT 许可](assets/github-LICENSE.txt)。
