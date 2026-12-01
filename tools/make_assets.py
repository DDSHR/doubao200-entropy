# -*- coding: utf-8 -*-
"""
make_assets.py —— 生成本项目全部位图素材（纯几何图形，不含任何第三方商标/图标/真人照片）
运行： python3 tools/make_assets.py
输出： assets/dock/*.svg（Dock 图标）、assets/avatar.svg（对话头像）
所有图形均由本脚本用几何路径绘制，可自由修改颜色/形状后重新生成。
"""
import os, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCK = os.path.join(ROOT, "assets", "dock")
os.makedirs(DOCK, exist_ok=True)

W = 256
def wrap(inner, c1, c2, radius=58):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 {W} {W}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>
<rect x="8" y="8" width="240" height="240" rx="{radius}" fill="url(#g)"/>
{inner}
</svg>'''

W_ = '#ffffff'
def strokes(d, w=8, color=W_, extra=''):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'

ICONS = {}

# 00 文件夹
ICONS['00'] = wrap(f'''<path d="M56 78 h44 l14 16 h86 a10 10 0 0 1 10 10 v74 a10 10 0 0 1 -10 10 H66 a10 10 0 0 1 -10 -10 V88 a10 10 0 0 1 10 -10z" fill="#ffffff" opacity=".92"/>''', '#4a9df0', '#2f6fd0')
# 01 罗盘
ICONS['01'] = wrap(f'''<circle cx="128" cy="128" r="58" fill="none" stroke="{W_}" stroke-width="8"/>
<path d="M128 84 l16 60 l-16 -14 l-16 14z" fill="{W_}"/>''', '#5ab0f5', '#1f5fb8')
# 02 对话
ICONS['02'] = wrap(f'''<rect x="60" y="66" width="136" height="104" rx="26" fill="{W_}"/>
<path d="M104 168 l6 26 l30 -26z" fill="{W_}"/>
<circle cx="100" cy="118" r="8" fill="#3aa05a"/><circle cx="128" cy="118" r="8" fill="#3aa05a"/><circle cx="156" cy="118" r="8" fill="#3aa05a"/>''', '#7ce07c', '#33a852')
# 03 邮件
ICONS['03'] = wrap(f'''<rect x="54" y="76" width="148" height="104" rx="18" fill="{W_}"/>
{strokes("M62 92 L128 138 L194 92")}''', '#6fc3ff', '#2674d0')
# 04 照片
ICONS['04'] = wrap(f'''<rect x="52" y="66" width="152" height="124" rx="16" fill="#ffffff" opacity=".95"/>
<circle cx="96" cy="104" r="14" fill="#f0b400"/>
<path d="M60 180 L104 128 L134 158 L164 124 L196 180z" fill="#2f8f4e"/>''', '#fdfdfd', '#d8dde3')
# 05 商店（抽象购物袋）
ICONS['05'] = wrap(f'''<path d="M74 96 h108 l10 92 a8 8 0 0 1 -8 10 H72 a8 8 0 0 1 -8 -10z" fill="{W_}"/>
{strokes("M104 96 V82 a24 24 0 0 1 48 0 V96", 8)}''', '#4f95f5', '#1c56c4')
# 06 设置
ICONS['06'] = wrap('''<circle cx="128" cy="128" r="46" fill="none" stroke="#ffffff" stroke-width="10"/>
<circle cx="128" cy="128" r="16" fill="#ffffff"/>''' + ''.join(
    f'<rect x="124" y="52" width="8" height="18" fill="#fff" transform="rotate({a} 128 128)"/>' for a in range(0, 360, 45)),
    '#9aa3ad', '#6b7480')
# 08 文档
ICONS['08'] = wrap(f'''<rect x="66" y="52" width="124" height="152" rx="16" fill="{W_}"/>
<path d="M168 52 l22 22 h-22z" fill="#dfe6ee"/>
{strokes("M90 104 H166", 6, "#9aa6b2")}{strokes("M90 130 H166", 6, "#9aa6b2")}{strokes("M90 156 H140", 6, "#9aa6b2")}''', '#fbfbfb', '#d9dde2')
# 09 日历
ICONS['09'] = wrap(f'''<rect x="56" y="64" width="144" height="136" rx="18" fill="{W_}"/>
<rect x="56" y="64" width="144" height="34" rx="18" fill="#e94b45"/>
<text x="128" y="172" font-family="Helvetica,Arial,sans-serif" font-size="62" font-weight="700" fill="#e94b45" text-anchor="middle">30</text>''', '#ffffff', '#e3e6ea')
# 10 音乐
ICONS['10'] = wrap(f'''<circle cx="104" cy="172" r="20" fill="{W_}"/><circle cx="176" cy="158" r="20" fill="{W_}"/>
<path d="M122 172 V88 l74 -18 v70" fill="none" stroke="{W_}" stroke-width="10"/>''', '#ff7fb0', '#e0356f')
# 11 播放
ICONS['11'] = wrap(f'''<rect x="46" y="70" width="164" height="116" rx="18" fill="{W_}" opacity=".95"/>
<path d="M112 104 L156 128 L112 152z" fill="#ff8a00"/>''', '#ffd166', '#ff9f1a')
# 12 云
ICONS['12'] = wrap(f'''<circle cx="104" cy="138" r="34" fill="{W_}"/><circle cx="146" cy="118" r="42" fill="{W_}"/><circle cx="168" cy="150" r="30" fill="{W_}"/>
<rect x="96" y="132" width="76" height="34" rx="17" fill="{W_}"/>''', '#7fd3ff', '#2e9ad6')
# 13 终端
ICONS['13'] = wrap(f'''<rect x="36" y="56" width="184" height="144" rx="18" fill="#1d2126"/>
{strokes("M70 104 L98 128 L70 152", 9, "#7ee787")}
{strokes("M118 156 H164", 9, "#7ee787")}''', '#3c4characters', '#000000')
ICONS['13'] = wrap(f'''<rect x="36" y="56" width="184" height="144" rx="18" fill="#1d2126"/>
{strokes("M70 104 L98 128 L70 152", 9, "#7ee787")}
{strokes("M118 156 H164", 9, "#7ee787")}''', '#4a5560', '#20262c')
# 14 书
ICONS['14'] = wrap(f'''<rect x="58" y="70" width="62" height="122" rx="10" fill="{W_}"/>
<rect x="128" y="70" width="62" height="122" rx="10" fill="{W_}" opacity=".85"/>''', '#c08a4f', '#8a5a25')
# 15 调色盘
ICONS['15'] = wrap(f'''<circle cx="128" cy="128" r="62" fill="{W_}"/>
<circle cx="104" cy="106" r="11" fill="#e94b8a"/><circle cx="152" cy="106" r="11" fill="#3f8ff8"/>
<circle cx="96" cy="146" r="11" fill="#f2b705"/><circle cx="158" cy="150" r="11" fill="#37b06a"/>''', '#b98cf0', '#6b3fc0')
# 16 代码
ICONS['16'] = wrap(f'''{strokes("M96 92 L64 128 L96 164", 10)}
{strokes("M160 92 L192 128 L160 164", 10)}
{strokes("M142 78 L114 178", 8, "#8fd3ff")}''', '#3a4753', '#1d242b')

NAMES = {'00':'folder','01':'compass','02':'chat','03':'mail','04':'photos','05':'store','06':'settings',
         '08':'document','09':'calendar','10':'music','11':'player','12':'cloud','13':'terminal','14':'book',
         '15':'palette','16':'code'}

for k, svg in ICONS.items():
    open(os.path.join(DOCK, k + '.svg'), 'w', encoding='utf-8').write(svg)

# 应用图标（抽象图形，非任何厂商标志）
APP = wrap(f'''<circle cx="128" cy="128" r="52" fill="none" stroke="{W_}" stroke-width="12" stroke-dasharray="26 18"/>
<circle cx="128" cy="128" r="18" fill="{W_}"/>''', '#7ab8ff', '#3a63d8')
open(os.path.join(DOCK, 'app.svg'), 'w', encoding='utf-8').write(APP)

# 废纸篓
TRASH = f'''<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
<path d="M74 96 h108 l-10 108 a12 12 0 0 1 -12 10 H96 a12 12 0 0 1 -12 -10z" fill="#c9ced4" opacity=".55"/>
<rect x="64" y="82" width="128" height="14" rx="7" fill="#dfe4ea" opacity=".7"/>
<rect x="108" y="64" width="40" height="14" rx="7" fill="#dfe4ea" opacity=".7"/>
''' + ''.join(f'<rect x="{x}" y="112" width="6" height="86" rx="3" fill="#ffffff" opacity=".3"/>' for x in (104, 128, 152)) + '</svg>'
open(os.path.join(DOCK, 'trash.svg'), 'w', encoding='utf-8').write(TRASH)

# 对话头像：默认灰蓝渐变 + 人形剪影（不含任何真人照片）
AV = f'''<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#6f8dff"/><stop offset="1" stop-color="#4a5bd0"/></linearGradient></defs>
<rect width="256" height="256" rx="128" fill="url(#a)"/>
<circle cx="128" cy="104" r="34" fill="#ffffff" opacity=".92"/>
<path d="M64 214 a64 58 0 0 1 128 0z" fill="#ffffff" opacity=".92"/>
</svg>'''
open(os.path.join(ROOT, "assets", "avatar.svg"), 'w', encoding='utf-8').write(AV)

print("icons:", len(os.listdir(DOCK)), "files ->", DOCK)
