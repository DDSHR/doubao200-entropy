# -*- coding: utf-8 -*-
"""
make_video.py —— 一键出片（macOS / Windows 通用）

流程：启动本地服务 → 无头浏览器合成配乐(out/audio.wav) → ffmpeg 转 AAC
      → 无头浏览器逐帧渲染(out/head.bin + out/body.bin) → 拼接 → 封装 MP4

依赖：Python 3.8+、Google Chrome（或 Chromium / Edge）、ffmpeg（需在 PATH 中）

用法：
  python3 tools/make_video.py                     # 默认 1920x1080 / 30fps / 全片
  python3 tools/make_video.py --width 1280 --fps 24 --from 0 --to 30   # 只渲染前 30 秒做测试
  python3 tools/make_video.py --reaudio           # 强制重新合成配乐
  python3 tools/make_video.py --noaudio           # 出无声片
  python3 tools/make_video.py --out my.mp4        # 指定输出文件名
"""
import argparse, os, platform, shutil, socket, subprocess, sys, tempfile, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IS_WIN = platform.system() == 'Windows'
IS_MAC = platform.system() == 'Darwin'


def die(msg):
    print('\n[错误] ' + msg)
    sys.exit(1)


def find_browser():
    """按平台查找 Chrome / Chromium / Edge 可执行文件。"""
    cands = []
    if IS_MAC:
        cands += [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
            '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
        ]
    elif IS_WIN:
        pf = os.environ.get('ProgramFiles', r'C:\Program Files')
        pf86 = os.environ.get('ProgramFiles(x86)', r'C:\Program Files (x86)')
        lad = os.environ.get('LOCALAPPDATA', '')
        cands += [
            os.path.join(pf, r'Google\Chrome\Application\chrome.exe'),
            os.path.join(pf86, r'Google\Chrome\Application\chrome.exe'),
            os.path.join(lad, r'Google\Chrome\Application\chrome.exe'),
            os.path.join(pf86, r'Microsoft\Edge\Application\msedge.exe'),
            os.path.join(pf, r'Microsoft\Edge\Application\msedge.exe'),
        ]
    else:
        cands += ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    for p in cands:
        if p and os.path.exists(p):
            return p
    for name in ('google-chrome', 'chrome', 'chromium', 'msedge', 'microsoft-edge'):
        p = shutil.which(name)
        if p:
            return p
    die('没有找到 Chrome/Chromium/Edge。请先安装 Google Chrome，或把浏览器路径写进本脚本的 find_browser()。')


def browser_cmd(browser, url, profile_dir):
    args = [
        browser, '--headless=new', '--user-data-dir=' + profile_dir, '--no-first-run',
        '--disable-extensions', '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
        '--ignore-gpu-blocklist', '--enable-gpu', '--window-size=1280,720',
        '--js-flags=--max-old-space-size=8192 --expose-gc',
    ]
    if IS_MAC:
        args += ['--use-angle=metal']
    elif IS_WIN:
        args += ['--use-angle=d3d11', '--disable-features=CalculateNativeWinOcclusion']
    args.append(url)
    return args


def free_port(start):
    """从 start 开始找一个没被占用的端口。"""
    for p in range(start, start + 40):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sk:
            sk.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sk.bind(('127.0.0.1', p))
                return p
            except OSError:
                continue
    die('找不到空闲端口，请手动指定 --port。')


def wait_http(url, timeout=30):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.4)
    return False


def tail_log(path):
    try:
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except FileNotFoundError:
        return ''


def wait_log(path, key, timeout, proc=None):
    t0 = time.time()
    last = 0
    while time.time() - t0 < timeout:
        txt = tail_log(path)
        if key in txt:
            return True
        for line in txt[last:].splitlines():
            if line.strip():
                print('   ' + line.strip())
        last = len(txt)
        if proc is not None and proc.poll() is not None:
            time.sleep(0.6)
            return key in tail_log(path)
        time.sleep(1.0)
    return False


def run(cmd, **kw):
    return subprocess.run(cmd, **kw)


def main():
    ap = argparse.ArgumentParser(description='一键出片（macOS / Windows）')
    ap.add_argument('--width', type=int, default=1920)
    ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--from', dest='t0', type=float, default=0.0)
    ap.add_argument('--to', dest='t1', type=float, default=203.0)
    ap.add_argument('--br', type=int, default=16_000_000, help='视频码率（bit/s）')
    ap.add_argument('--port', type=int, default=8124)
    ap.add_argument('--out', default='Doubao200Pro_1080p.mp4')
    ap.add_argument('--reaudio', action='store_true', help='强制重新合成配乐')
    ap.add_argument('--noaudio', action='store_true', help='输出无声视频')
    ap.add_argument('--keep', action='store_true', help='保留中间文件 out/')
    a = ap.parse_args()

    if shutil.which('ffmpeg') is None:
        hint = 'brew install ffmpeg' if IS_MAC else 'winget install Gyan.FFmpeg（或到 ffmpeg.org 下载后加入 PATH）'
        die('找不到 ffmpeg。安装方式：' + hint)

    browser = find_browser()
    print('[1/6] 浏览器：' + browser)

    outdir = os.path.join(ROOT, 'out')
    os.makedirs(outdir, exist_ok=True)
    logpath = os.path.join(outdir, 'render.log')
    open(logpath, 'w').close()
    env = dict(os.environ, OPUS_LOG=logpath, PYTHONIOENCODING='utf-8')

    # 2) 启动本地服务
    port = free_port(a.port)
    srv = subprocess.Popen([sys.executable, os.path.join(ROOT, 'tools', 'server.py'), str(port), ROOT],
                           cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    base = 'http://127.0.0.1:%d/' % port
    if not wait_http(base + 'index.html'):
        srv.terminate()
        die('本地服务启动失败，换 --port 试一下。')
    print('[2/6] 本地服务已启动：' + base)

    chrome = None
    try:
        # 3) 配乐
        wav = os.path.join(outdir, 'audio.wav')
        if a.noaudio:
            print('[3/6] 跳过配乐（--noaudio）')
        elif a.reaudio or not os.path.exists(wav):
            print('[3/6] 合成配乐（约 1 分钟）…')
            open(logpath, 'w').close()
            chrome = subprocess.Popen(browser_cmd(browser, base + 'index.html?audio=1', tempfile.mkdtemp(prefix='db-audio-')),
                                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if not wait_log(logpath, 'AUDIO DONE', 900, chrome):
                die('配乐合成失败，见 ' + logpath)
            time.sleep(0.5)
            chrome.terminate()
            chrome = None
            print('   ' + [l for l in tail_log(logpath).splitlines() if 'AUDIO DONE' in l][-1])
        else:
            print('[3/6] 已有 out/audio.wav，跳过（--reaudio 可强制重做）')

        # 4) AAC
        aac = os.path.join(outdir, 'audio.aac')
        if not a.noaudio and os.path.exists(wav):
            print('[4/6] 转 AAC …')
            run(['ffmpeg', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '128k', aac],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        else:
            aac = None

        # 5) 逐帧渲染
        for f in ('head.bin', 'body.bin'):
            p = os.path.join(outdir, f)
            if os.path.exists(p):
                os.remove(p)
        print('[5/6] 渲染画面 %dx%d / %dfps / %.1fs–%.1fs …' % (a.width, a.width * 9 // 16, a.fps, a.t0, a.t1))
        open(logpath, 'w').close()
        url = base + 'index.html?render=1&from=%s&to=%s&w=%d&fps=%d&br=%d' % (a.t0, a.t1, a.width, a.fps, a.br)
        if a.noaudio:
            url += '&noaudio=1'
        chrome = subprocess.Popen(browser_cmd(browser, url, tempfile.mkdtemp(prefix='db-render-')),
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not wait_log(logpath, 'RENDER DONE', 7200, chrome):
            die('渲染未完成，见 ' + logpath)
        time.sleep(0.5)
        chrome.terminate()
        chrome = None

        # 6) 拼接 + 封装
        print('[6/6] 拼接并封装 MP4 …')
        head = os.path.join(outdir, 'head.bin'); body = os.path.join(outdir, 'body.bin')
        if not (os.path.exists(head) and os.path.exists(body)):
            die('缺少 out/head.bin 或 out/body.bin，渲染可能中断。')
        video = os.path.join(outdir, 'video.bin')
        with open(video, 'wb') as w:
            for p in (head, body):
                with open(p, 'rb') as f:
                    shutil.copyfileobj(f, w)
        dst = os.path.join(ROOT, a.out)
        cmd = ['ffmpeg', '-y', '-i', video]
        if aac and os.path.exists(aac):
            cmd += ['-i', aac, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest']
        else:
            cmd += ['-c:v', 'copy']
        cmd.append(dst)
        run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

        size = os.path.getsize(dst)
        print('\n完成：' + dst)
        print('大小：%.1f MB  时长：%.1f s  分辨率：%dx%d' % (size / 1e6, a.t1 - a.t0, a.width, a.width * 9 // 16))
        if not a.keep:
            for f in ('video.bin', 'head.bin', 'body.bin'):
                p = os.path.join(outdir, f)
                if os.path.exists(p):
                    os.remove(p)
            print('中间文件已清理（--keep 可保留）')
    finally:
        if chrome is not None and chrome.poll() is None:
            chrome.terminate()
        srv.terminate()


if __name__ == '__main__':
    main()
