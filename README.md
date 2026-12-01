# Doubao 200 Pro · Entropy（豆包版「逆熵」短片）

一个用纯代码画出来的 203 秒短片：镜头对准一台显示器，屏幕里是「豆包」桌面客户端，用户让它「逆转熵增」，它查资料、推公式、算到系统崩掉、时间倒流，最后醒来看一眼右上角的时钟。

全片没有一张截图、没有一段录屏。界面、光标、Dock、菜单栏、镜头、景深、噪点、故障、配乐全部由 Canvas / WebAudio 实时绘制与合成，再离线逐帧编码成 MP4。

- 片长 203.0 s｜1920×1080｜30 fps｜H.264 + AAC 128 kbps
- 平台：macOS / Windows（同一套代码，脚本自动识别平台）

![预览](docs/preview-1.jpg)
![预览](docs/preview-2.jpg)

> **仓库分支说明**：本仓库是 [naichashu66/opus50-entropy](https://github.com/naichashu66/opus50-entropy) 的 fork。`main` 分支与上游完全一致（未做改动），豆包版的所有改动都在 **`doubao-ui`** 分支上，默认分支也已设为 `doubao-ui`。想比对原版，切到 `main` 即可；想给上游提 PR，从 `doubao-ui` 发起。

---

## 一、这个项目从哪来

- **原作**：[naichashu66/opus50-entropy](https://github.com/naichashu66/opus50-entropy)（MIT License，`Copyright (c) 2026 Opus 50 contributors`），一部关于「Opus 50」模型逆转熵增的短片。
- **本版**：由 **DD** 修改并重新适配素材。改动集中在三处：
  1. `js/claude.js` → **`js/doubao.js`**：把 Claude 深色桌面端重画为豆包桌面端（标题栏、侧栏、空状态、模型菜单、按需确认菜单、工作态「正在处理」行、输入条 chip 行）。
  2. `js/screen.js`：桌面层由 Windows 重写为 macOS（菜单栏、右上角时钟、Dock、故障段、光标形态）。
  3. 素材重新制作：`assets/dock/*.svg`、`assets/avatar.svg` 由 `tools/make_assets.py` 以几何图形生成，**不含任何第三方 App 图标、厂商标志或真人照片**；并新增跨平台一键出片脚本 `tools/make_video.py`。
- **未改动**：台词、公式、时间点、光标轨迹、配乐与机位节奏沿用原作；镜头落点按新界面重新对齐。

上游 MIT 许可、版权声明与字体许可（SIL OFL 1.1）完整保留，见 `LICENSE` 与 `fonts/OFL.txt`。本版是在原作基础上的改编，不是原创。

---

## 二、免责声明（请先读）

- 本片是**虚构的同人创作**，与**字节跳动 / 豆包（Doubao）**及其关联公司**无任何关联**，**未获授权、未获认可**。
- 「豆包」及相关名称、标识是其权利人的商标；片中「**豆包 200 Pro**」是**虚构型号，并不存在**。
- 片中所有对话、检索结果、网页/论文/书籍数量与推演结论**均为虚构**，不构成事实陈述、产品能力说明或专业建议。
- 与 **Anthropic / Claude** 亦无关联；界面是**用代码模仿绘制的，不是截图**。
- 本项目仅供学习 Canvas 渲染、WebCodecs 编码与影像工程。请勿用于商业宣传、产品背书，或让公众误认为官方内容。

---

## 三、快速开始

### 共同依赖

| 依赖 | 用途 | macOS | Windows |
|---|---|---|---|
| Python 3.8+ | 本地服务 + 出片脚本 | 系统自带 `python3` | 到 python.org 安装，勾选 **Add python.exe to PATH** |
| Google Chrome | WebCodecs 编码与无头渲染（Chromium / Edge 亦可） | 装 Chrome | 装 Chrome |
| ffmpeg | AAC 转换与 MP4 封装 | `brew install ffmpeg` | `winget install Gyan.FFmpeg`，或从 ffmpeg.org 下载后把 `bin` 加进 PATH |

检查环境：

```bash
python3 --version      # Windows 上没有 python3 时用 python --version
ffmpeg -version
```

> Windows 用户：下文 `python3` 换成 `python`，`/` 换成 `\`。

### macOS 出片

```bash
cd doubao200-entropy
./make-video.sh                 # 1920×1080 / 30fps 全片，约 3–4 分钟
open Doubao200Pro_1080p.mp4
```

### Windows 出片

```bat
cd /d doubao200-entropy
make-video.bat
start Doubao200Pro_1080p.mp4
```

或手动执行：

```bat
python tools\make_video.py
```

### 常用参数（两平台相同）

```bash
./make-video.sh --width 1280 --fps 24 --to 30 --out test.mp4   # 只渲前 30 秒测试
./make-video.sh --reaudio        # 强制重做配乐（默认复用 out/audio.wav）
./make-video.sh --noaudio        # 无声片
./make-video.sh --br 24000000    # 指定码率（默认 16 Mbps）
./make-video.sh --keep           # 保留中间文件
```

Windows：`make-video.bat --width 1280 --fps 24 --to 30`，或 `python tools\make_video.py --width 1280 ...`。

### 实时预览（改东西时用）

```bash
python3 tools/server.py 8124 .
```

浏览器打开 `http://127.0.0.1:8124/index.html`。空格暂停/继续，`←` `→` 前后 5 秒。预览是降分辨率实时播放，并加载 `out/audio.wav`（没有就先出一次片，或访问 `index.html?audio=1` 单独合成配乐）。

抽静帧：`http://127.0.0.1:8124/index.html?shots=10,60.5,184`，图片写入 `out/shots/`。

### 产物

- 成片：项目根目录 `Doubao200Pro_1080p.mp4`（`--out` 可改名）。
- `out/`：`audio.wav`、`audio.aac`、`head.bin`、`body.bin`、`render.log`、`shots/`，已在 `.gitignore` 中排除。

---

## 四、目录结构

```
doubao200-entropy/
├── index.html              入口（util → mathtex → story → doubao → browser → screen → camera → mp4 → audio → main）
├── js/
│   ├── story.js            剧本：台词、打字脚本、时间表、光标轨迹、机位、时钟
│   ├── doubao.js           豆包窗口绘制（侧栏 / 对话流 / 输入条 / 菜单 / 工作态）
│   ├── screen.js           macOS 桌面层：壁纸、菜单栏、Dock、光标、故障
│   ├── camera.js           镜头：推拉摇移、景深、曝光、噪点、摩尔纹
│   ├── browser.js          片中浏览器窗口
│   ├── audio.js            配乐与音效（WebAudio 合成）
│   ├── mathtex.js          公式排版
│   ├── mp4.js              MP4 流式封装（H.264 + AAC）
│   ├── util.js             工具函数
│   └── main.js             启动 / 预览 / 截帧 / 逐帧渲染
├── assets/
│   ├── dock/*.svg          Dock 图标（几何占位，可替换）
│   ├── avatar.svg          对话头像（几何占位，不含真人照片）
│   └── reflect-1.jpg / -2.jpg   原作黑屏倒影素材（MIT）
├── fonts/
│   ├── NotoSerifSC-VF.ttf  随项目打包的开源衬线字体（SIL OFL 1.1）
│   └── OFL.txt
├── tools/
│   ├── make_video.py       跨平台一键出片（本版新增）
│   ├── make_assets.py      生成全部占位素材（本版新增）
│   ├── server.py           本地静态服务 + 渲染结果落盘
│   └── *.html              调试页（色卡 / 频谱 / 封面）
├── make-video.sh           macOS 包装脚本
├── make-video.bat          Windows 包装脚本
├── docs/CUSTOMIZE.md       改造指南（换成你自己的版本）
├── LICENSE                 MIT（原作版权声明保留）
└── README.md
```

---

## 五、素材说明：为什么你不用准备任何素材

仓库里所有"看起来像图标"的东西，都是 `tools/make_assets.py` 用圆角矩形、圆、路径画出来的抽象图形：

- 不放真实 App 图标，是因为那些图标属于 Apple、腾讯、字节等公司，打包分发等于复制他人版权素材，公开仓库极易被投诉下架；
- 不放真人头像，是为了不含任何个人隐私；
- 想换成自己的图标：直接覆盖 `assets/dock/*.svg`（**256×256、透明底、圆角方形**），文件名保持不变；或改 `tools/make_assets.py` 的颜色与形状后重跑 `python3 tools/make_assets.py`。

---

## 六、怎么改成你自己的版本

完整的分文件、分函数步骤见 **[`docs/CUSTOMIZE.md`](docs/CUSTOMIZE.md)**，涵盖：

- 台词 / 打字内容 / 模型名 → `js/story.js`、`js/doubao.js`
- 时间轴（每个动作在第几秒）→ `js/story.js` 的 `O.T`
- 光标点击位置、机位、运镜 → `O.cursorKeys`、`O.camKeys`
- 界面配色、侧栏、输入条、菜单 → `js/doubao.js` 的 `O.CL` 与各 `draw*`
- 桌面、Dock、菜单栏、时钟 → `js/screen.js`
- 配乐与音效 → `js/audio.js`
- 字体 → `index.html` 的 `@font-face` 与 `js/doubao.js` 的 `O.FONT`
- 片名 / 品牌 / 头像 / Dock 图标 / 免责声明

改完用 `?shots=` 抽帧核对，满意后重新出片。

---

## 七、常见问题

**渲染中断 / 没有 MP4？** 看 `out/render.log`。常见原因是端口被占用或 Chrome profile 被锁——脚本会自动换空闲端口，并为每次渲染新建临时 profile。

**Windows 上字体/字宽不一致？** 界面字体按 `PingFang SC → Microsoft YaHei → Noto Sans SC → Segoe UI` 回退，Windows 走微软雅黑。想完全一致，把一款有授权的中文字体放进 `fonts/`，并加到 `js/doubao.js` 的 `O.FONT` 列表最前面。

**公式字体哪来的？** `fonts/NotoSerifSC-VF.ttf`，在 `index.html` 里以 `Opus Serif` 注册，避免命中系统同名字体，保证跨机器一致。

**能出 4K？** `--width 3840` 可以，但编码压力大，建议先 `--to 30` 试一段。

**体积太大？** 默认 16 Mbps 保画质（约 400 MB）。用 `--br 8000000` 或事后 ffmpeg 二压。

---

## 八、许可

- 代码与其余文件：**MIT**，原版权声明 `Copyright (c) 2026 Opus 50 contributors` 保留于 `LICENSE`；本版修改由 DD 完成。
- 字体 `fonts/NotoSerifSC-VF.ttf`：**SIL OFL 1.1**，见 `fonts/OFL.txt`，不适用 MIT。
- 再发布请保留上述版权声明与许可全文，并注明「基于 naichashu66/opus50-entropy 修改」。

---

## English (short)

A 203-second, fully code-drawn short film: a monitor showing a fictional desktop client ("Doubao 200 Pro") asked to reverse entropy. No screenshots or recordings — UI, dock, camera, grain, glitch and score are generated in Canvas/WebAudio and encoded offline with WebCodecs.

Based on [naichashu66/opus50-entropy](https://github.com/naichashu66/opus50-entropy) (MIT), modified by **DD**: UI re-drawn as a Doubao-style desktop client, macOS screen layer, regenerated non-branded placeholder assets, cross-platform build script.

Requirements: Python 3.8+, Google Chrome (or Chromium/Edge), ffmpeg. Then `./make-video.sh` on macOS or `make-video.bat` on Windows.

Fictional fan work. Not affiliated with, authorized by, or endorsed by ByteDance/Doubao or Anthropic/Claude. "Doubao" and related marks belong to their owners; "Doubao 200 Pro" does not exist. All dialogue, search results and figures are fictional.
