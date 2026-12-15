# ViewPair · 机位校对

Compare a reference view with a render locally. Check framing, inspect structural edges and measure the displacement of manually chosen landmarks. Built for architectural visualisation. Chinese interface, no build step, no third-party runtime, no upload.

**Quick start** · Download `index.html` and open it in a browser. Load a reference in A and a render in B. Switch between swipe, blend and edge overlay. Click **添加对应点**, then pick the same landmark in A and B. Export a preview PNG or a JSON measurement report. The included synthetic example deliberately moves the pendant and the partition.

## 用法

下载并打开 [index.html](index.html)。可直接在本地运行。建议在桌面浏览器中操作，方便准确选点。

1. 将 SketchUp、CAD 等软件导出的参考图放入 A，将对应的 D5、Enscape 或 AI 效果图放入 B。两张图都换好后，右上显示「自选图像」。
2. 用分界线先看整体构图，再用半透明叠图检查梁柱、门洞、家具的重影。轮廓模式中青色表示 A，橙色表示 B，亮色表示两者重叠。提高阈值可过滤较弱的边缘。
3. 点击「添加对应点」，先在 A 点一个角点，再在 B 点同一处。建议在不同深度、不同方向选取至少三个清晰的角点。可撤销上一对，Esc 取消正在进行的选点。
4. 导出对比图留存当前视图，或导出 JSON 记录坐标和测量数据。切换图片、重置示例或刷新页面前请保存结果。

**试一下** · 在内置示例中分别点两张图上木饰面左上角，其坐标从 (948, 185) 移到 (993, 185)，水平位移约为 +45 px。作为对照，落地窗左上角在两张图中位置相同。

## 测量规则与限制

- A 是基准，B 保持原宽高比并居中放入 A。宽高比不同会出现灰边，选点时自动排除 B 的灰边。
- 设 A 的尺寸为 Wa、Ha，B 的尺寸为 Wb、Hb，缩放比 s 为 min(Wa/Wb, Ha/Hb)。将 B 的像素坐标乘 s 后加上居中偏移，减去 A 的像素坐标，即为位移。向右和向下为正。每对点的距离是二维欧氏距离，汇总值是距离的算术平均和最大值。
- JSON 的 a、b 分别是两张图自身 0 到 1 的归一化坐标。dx、dy、distance 的单位是 A 原图像素。坐标精度受窗口大小和手动点选误差影响。
- 本工具只反映二维位置差异。裁切、对象移动、透视和镜头变化都可能产生位移。光影和纹理也会生成轮廓。请结合图像人工判断原因。
- 支持静态 JPG、PNG 和 WebP。单文件上限 50 MiB、4800 万像素，最短边至少 16 px，最长边与最短边之比不超过 20。低内存设备建议用缩小后的图像。预览和 PNG 导出最长边至多 2200 px。
- 本地页面不加载第三方脚本或字体。导出的 JSON 不含图像、文件名和路径。PNG 包含实际画面，分享前请自行检查。

## Development

All runtime source and the synthetic scene live in `index.html`. To run the geometry and contour tests, use Node.js 20 or newer from the project root.

```sh
node --test tests/viewpair.test.cjs
```

When reporting an issue, include the browser, input dimensions, expected behaviour and reproduction steps. Prefer the built-in demo or a synthetic example. Keep client images and private project information out of public issues. For changes to the geometry, include a regression test. For UI changes, verify the desktop and mobile layouts, compare different aspect ratios and export both formats.

Initial version 0.1.0 · AI-assisted implementation · [MIT](LICENSE)
