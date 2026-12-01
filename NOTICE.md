# NOTICE / 改编声明

本仓库是 **[naichashu66/opus50-entropy](https://github.com/naichashu66/opus50-entropy)** 的改编版本。

- 原项目：Copyright (c) 2026 Opus 50 contributors，以 MIT License 发布（见 `LICENSE`）。
- 本版修改：由 **DD** 完成，包括
  1. 将 Claude 桌面端界面重绘为豆包风格桌面端（`js/doubao.js`）；
  2. 将 Windows 桌面层重写为 macOS 桌面层（`js/screen.js`）；
  3. 重新制作全部图标与头像素材（`tools/make_assets.py`，几何图形，不含第三方商标素材与真人照片）；
  4. 新增跨平台一键出片脚本（`tools/make_video.py`、`make-video.sh`、`make-video.bat`）；
  5. 新增双平台说明与改造指南（`README.md`、`docs/CUSTOMIZE.md`）。
- 未修改：台词文本、公式、时间点、光标轨迹、配乐与机位节奏沿用原作；镜头落点按新界面重新对齐。

## 素材来源

| 文件 | 来源 | 许可 |
|---|---|---|
| `js/*.js`、`index.html`、`tools/*.py` | 原作 + 本版修改 | MIT |
| `fonts/NotoSerifSC-VF.ttf` | 原作随包 | SIL OFL 1.1（`fonts/OFL.txt`） |
| `assets/reflect-1.jpg`、`reflect-2.jpg` | 原作随包 | MIT |
| `assets/dock/*.svg`、`assets/avatar.svg` | 本版用 `tools/make_assets.py` 生成 | MIT（本项目） |

本仓库不含任何第三方 App 图标、厂商标志、真人照片或用户个人数据。若你替换素材，请自行确认你对新素材拥有分发权。

## 商标与虚构声明

本项目是虚构的同人创作，与字节跳动 / 豆包（Doubao）、Anthropic / Claude 均无关联，未获授权或认可。「豆包」及相关名称为其权利人商标；「豆包 200 Pro」是虚构型号，并不存在。片中所有对话、检索结果与数字均为虚构。界面为代码模仿绘制，不是截图。
