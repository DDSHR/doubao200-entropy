'use strict';
// ============================================================================
//  screen.js —— 显示器上的全部像素：macOS 壁纸、菜单栏、Dock、豆包窗口、浏览器、光标、故障
//  说明：时间轴、事件、光标轨迹、机位、声音全部来自 story.js / camera.js / audio.js，本文件只负责"画"。
// ============================================================================
(() => {
  const T = O.T, G = O.G, { UI, UID, MONO } = O.FONT;
  let cv, c, wall, dockSet = null;
  const ICN = ['00', '01', '02', '03', '04', '05', '06', '08', '09', '10', '11', '12', '13', '14', '15', '16'];
  // 壁纸：macOS 风格深色渐变（不含任何文字/图标）
  function makeWallpaper() {
    const w = document.createElement('canvas'); w.width = O.SW; w.height = O.SH; const x = w.getContext('2d'); x.scale(O.LS, O.LS);
    const g = x.createLinearGradient(0, 0, 2560, 1440);
    g.addColorStop(0, '#101a26'); g.addColorStop(.45, '#16283a'); g.addColorStop(1, '#0a1018');
    x.fillStyle = g; x.fillRect(0, 0, 2560, 1440);
    const blob = (cx, cy, r, col) => { const gg = x.createRadialGradient(cx, cy, 0, cx, cy, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(0, 0, 2560, 1440); };
    blob(760, 1180, 980, 'rgba(28,74,92,.55)'); blob(1980, 260, 860, 'rgba(38,56,104,.5)'); blob(1560, 980, 620, 'rgba(22,60,70,.28)');
    x.globalAlpha = .06; for (let i = 0; i < 34; i++) {
      x.strokeStyle = i % 2 ? '#5fa8c8' : '#7f8fd0'; x.lineWidth = 2;
      x.beginPath(); for (let k = 0; k <= 56; k++) { const px = k / 56 * 2560, py = 760 + Math.sin(k * .1 + i * .21) * (250 + i * 10) + (i - 17) * 15; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    }
    x.globalAlpha = 1; return w;
  }
  // ---------------- 菜单栏 ----------------
  function menubar(t) {
    c.fillStyle = 'rgba(12,14,18,.78)'; c.fillRect(0, 0, 2560, 30);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 29, 2560, 1);
    c.textBaseline = 'middle';
    // 苹果标
    c.fillStyle = '#ececee';
    c.beginPath(); c.moveTo(22, 19.6); c.quadraticCurveTo(16.6, 18.6, 18.2, 13.6); c.quadraticCurveTo(23, 13.2, 23.8, 12); c.quadraticCurveTo(21, 9.2, 24, 8.4); c.quadraticCurveTo(26.2, 8.2, 26.6, 9.2); c.quadraticCurveTo(23.6, 10.2, 24.6, 13.2); c.quadraticCurveTo(27.8, 14.4, 26.6, 18.8); c.lineTo(22, 19.6); c.fill();
    // 左侧菜单：豆包 粗体在最前
    let x = 46;
    const items = [['豆包', 1], ['文件', 0], ['编辑', 0], ['显示', 0], ['窗口', 0], ['帮助', 0]];
    items.forEach(([n, bold]) => {
      c.font = bold ? `600 15px ${UI}` : `15px ${UI}`; c.fillStyle = bold ? '#ffffff' : '#e0e1e3';
      c.fillText(n, x, 15.5); x += c.measureText(n).width + 26;
    });
    // 右侧状态：拼 / Wi‑Fi / 搜索 / 控制中心 / 日期时间
    c.font = `600 14.5px ${UI}`; c.fillStyle = '#ececee'; c.textAlign = 'right';
    const cw = c.measureText(O.clockStr(t)).width, clockR = 2550 - 8, clockL = clockR - cw;
    c.fillText(O.clockStr(t), clockR, 15.5); c.textAlign = 'left';
    // 控制中心：两个胶囊
    const ccx = clockL - 26;
    c.strokeStyle = '#dcdde0'; c.lineWidth = 1.3;
    O.rr(c, ccx - 13, 8.5, 26, 5.5, 2.7); c.stroke();
    O.rr(c, ccx - 13, 16, 26, 5.5, 2.7); c.stroke();
    c.fillStyle = '#dcdde0'; c.beginPath(); c.arc(ccx + 3, 11.2, 2.1, 0, 7); c.fill();
    c.fillStyle = 'rgba(12,14,18,.9)'; c.beginPath(); c.arc(ccx + 10, 18.7, 2.6, 0, 7); c.fill(); c.strokeStyle = '#dcdde0'; c.beginPath(); c.arc(ccx + 10, 18.7, 2.6, 0, 7); c.stroke();
    // 搜索
    const sx = clockL - 60;
    c.strokeStyle = '#dfe0e2'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(sx, 14, 5.4, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(sx + 4, 18.2); c.lineTo(sx + 8.2, 22.4); c.stroke();
    // Wi‑Fi
    const wx = clockL - 94;
    c.strokeStyle = '#dfe0e2'; c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(wx, 21, 4.5 + i * 4.2, -2.56, -.58); c.stroke(); }
    c.fillStyle = '#dfe0e2'; c.beginPath(); c.arc(wx, 21, 1.8, 0, 7); c.fill();
    // 输入法「拼」
    const ix = clockL - 136;
    c.font = `600 12px ${UI}`; const iw = c.measureText('拼').width + 14;
    c.fillStyle = 'rgba(255,255,255,.16)'; O.rr(c, ix, 7.5, iw, 16, 4); c.fill();
    c.fillStyle = '#f2f2f4'; c.fillText(O.inputAt(t).en ? 'ABC' : '拼', ix + 7, 15.8);
  }
  // ---------------- Dock ----------------
  const DOCK = { size: 46, gap: 12, pad: 14, h: 68, y: 1440 - 68 - 6 };
  function dock(t) {
    const n = ICN.length + 2, pitch = DOCK.size + DOCK.gap;
    const w = n * DOCK.size + (n - 1) * DOCK.gap + DOCK.pad * 2;
    const x = (2560 - w) / 2, cy = DOCK.y + DOCK.h / 2;
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 8;
    c.fillStyle = 'rgba(232,236,244,.16)'; O.rr(c, x, DOCK.y, w, DOCK.h, 22); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; O.rr(c, x + .5, DOCK.y + .5, w - 1, DOCK.h - 1, 22); c.stroke();
    const ss = DOCK.size;
    for (let i = 0; i < n; i++) {
      const ix = x + DOCK.pad + i * (ss + DOCK.gap);
      const key = i < ICN.length ? ICN[i] : i === ICN.length ? 'doubao' : 'trash';
      const im = dockSet && dockSet[key];
      if (im && im.complete && im.naturalWidth) c.drawImage(im, ix, cy - ss / 2, ss, ss);
      else { c.fillStyle = '#3a3f47'; O.rr(c, ix, cy - ss / 2, ss, ss, 10); c.fill(); }
      if (key === 'doubao') { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(ix + ss / 2, DOCK.y + DOCK.h - 5, 2.6, 0, 7); c.fill(); }
    }
    const sepX = x + DOCK.pad + ICN.length * (ss + DOCK.gap) - DOCK.gap / 2 - 3;
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(sepX, DOCK.y + 12, 1, DOCK.h - 24);
  }
  // ---------------- 光标 ----------------
  function cursorKind(t, p) {
    if (t >= T.focus && t < T.send && p[1] > G.inp0.y && p[1] < G.inp0.y + 90 && p[0] > G.inp0.x && p[0] < G.inp0.x + G.inp0.w) return 'ibeam';
    const inR = (x, y, w, h) => p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h;
    if (t >= T.ddOpen && t < T.ddClose && inR(G.dd.x, G.dd.y, G.dd.w, G.dd.h)) return 'hand';
    if (t >= T.permOpen && t < T.permPick && inR(G.perm.x, G.perm.y, G.perm.w, 260)) return 'hand';
    if (t >= T.dlg && t < T.cont + .1 && (inR(G.dlg.cont.x, G.dlg.cont.y, G.dlg.cont.w, G.dlg.cont.h) || inR(G.dlg.cancel.x, G.dlg.cancel.y, G.dlg.cancel.w, G.dlg.cancel.h))) return 'hand';
    const k = G.ctrl(G.inp0); if (t < T.send && inR(k.model.r - 110, k.model.y, 116, 30)) return 'hand';
    if (t < T.send && inR(k.perm.x, k.perm.y, 180, 30)) return 'hand';
    if (O.cardBtns && t > 155 && t < T.click + .3) { const b = O.cardBtns; if (Math.abs(p[0] - b.go[0]) < 62 && Math.abs(p[1] - b.go[1]) < 22) return 'hand'; if (Math.abs(p[0] - b.no[0]) < 62 && Math.abs(p[1] - b.no[1]) < 22) return 'hand'; }
    return 'arrow';
  }
  function drawCursor(t, p, kind) {
    c.save(); c.translate(Math.round(p[0] * 1.5) / 1.5, Math.round(p[1] * 1.5) / 1.5);
    c.lineJoin = 'round'; c.lineWidth = 1.3; c.strokeStyle = '#000'; c.fillStyle = '#fff';
    if (kind === 'arrow') { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 19); c.lineTo(4.4, 14.9); c.lineTo(7.6, 21.6); c.lineTo(10.4, 20.4); c.lineTo(7.3, 13.9); c.lineTo(13.2, 13.4); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'hand') {
      c.translate(-6, -1); c.beginPath(); c.moveTo(5, 1.5); c.quadraticCurveTo(6.6, -.6, 8.2, 1.5); c.lineTo(8.2, 9); c.lineTo(10, 8.6); c.quadraticCurveTo(11.8, 8.6, 11.8, 10.4); c.lineTo(13.6, 10.2); c.quadraticCurveTo(15.4, 10.4, 15.4, 12); c.lineTo(17, 12);
      c.quadraticCurveTo(18.8, 12.4, 18.6, 14.4); c.lineTo(18.2, 19.6); c.quadraticCurveTo(17.4, 23, 14.6, 23.6); c.lineTo(8.6, 23.6); c.quadraticCurveTo(6.4, 23.2, 5, 20.6); c.lineTo(1.4, 14.2); c.quadraticCurveTo(.6, 12.2, 2.4, 11.8); c.quadraticCurveTo(3.8, 11.6, 5, 13.2); c.closePath(); c.fill(); c.stroke();
    } else { c.beginPath(); c.moveTo(-4, -9); c.lineTo(-1, -9); c.lineTo(0, -8); c.lineTo(1, -9); c.lineTo(4, -9); c.moveTo(0, -8); c.lineTo(0, 8); c.moveTo(-4, 9); c.lineTo(-1, 9); c.lineTo(0, 8); c.lineTo(1, 9); c.lineTo(4, 9); c.lineWidth = 3.4; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#000'; c.stroke(); }
    c.restore();
  }

  O.Screen = {
    init() {
      cv = document.createElement('canvas'); cv.width = O.SW; cv.height = O.SH; c = cv.getContext('2d', { alpha: false });
      wall = makeWallpaper(); O.Pages.init(); this.cv = cv;
      // Dock 图标：assets/dock/*.svg，由 tools/make_assets.py 生成的几何占位图（不含第三方商标素材）
      const set = {};
      const load = (key, src) => { const im = new Image(); im.src = src; set[key] = im; };
      ICN.forEach(k => load(k, 'assets/dock/' + k + '.svg'));
      load('doubao', 'assets/dock/app.svg'); load('trash', 'assets/dock/trash.svg');
      dockSet = set;
      return cv;
    },
    draw(t0) {
      let t = t0;
      if (t >= T.freeze0 && t < T.freeze1) t = T.freeze0;
      c.setTransform(1, 0, 0, 1, 0, 0);
      const era = O.era(t);
      if (t < T.wake + .02 || t >= T.sleep) { c.fillStyle = '#000'; c.fillRect(0, 0, O.SW, O.SH); return; }
      if (era === 'white') { c.fillStyle = '#fff'; c.fillRect(0, 0, O.SW, O.SH); return; }
      if (era === 'black') { c.fillStyle = '#000'; c.fillRect(0, 0, O.SW, O.SH); return; }
      c.drawImage(wall, 0, 0);
      c.setTransform(O.LS, 0, 0, O.LS, 0, 0);
      O.curNow = O.cursorAt(t);
      O.Claude.draw(c, t);
      let nb = 0;
      if (t >= T.br0 && t < T.close) {
        const hl = t >= 72.3 && t < T.close ? (Math.floor(t * 8.5) % 3 === 0 ? 0 : 1) * sstep(72.3, 72.8, t) : 0;
        for (const w of O.browsers) if (t >= w.t) { O.drawBrowser(c, w, t, hl); nb++; }
      }
      dock(t); menubar(t);
      if (t >= T.desk && !(t >= T.white && t < T.back + 1.0)) drawCursor(t, O.curNow, cursorKind(t, O.curNow));
      if (t < T.desk + .18) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(0,0,0,${1 - clamp((t - T.desk) / .18)})`; c.fillRect(0, 0, O.SW, O.SH); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (t >= T.start + 3 && t < T.done) {
        const f = Math.floor(t * 30), k = (t - T.start) / (T.done - T.start);
        if (O.hash(f, 11) < .12 + .35 * k) { const y = Math.floor(O.hash(f, 12) * O.SH * .85), h = Math.floor(30 + O.hash(f, 13) * 380 * k), dx = Math.floor((O.hash(f, 14) - .5) * 160 * k); c.drawImage(cv, 0, y, O.SW, h, dx, y, O.SW, h); }
        if (O.hash(f, 15) < .08 * k) { c.fillStyle = `rgba(255,255,255,${.06 + .12 * O.hash(f, 16)})`; c.fillRect(0, 0, O.SW, O.SH); }
      }
      if (t >= T.done && t < T.white) { c.fillStyle = `rgba(255,255,255,${.85 * sstep(T.done + .05, T.white, t)})`; c.fillRect(0, 0, O.SW, O.SH); }
      const ga = O.glitchAmt(t);
      if (ga > 0) {
        const f = Math.floor(t * 30), ge = O.glitchAt(t), b = O.cardBtns && t > 155.3 ? O.cardBtns.go[1] * O.LS : -1e4;
        const safe = (y, h) => (y + h < b - 60 || y > b + 60) ? y : (y < b ? b - 60 - h : b + 60);
        if (ga > .15) { c.fillStyle = `rgba(0,0,0,${.07 * ga})`; for (let y = (f * 7) % 9; y < O.SH; y += 9) c.fillRect(0, y, O.SW, 3); }
        if (ge) {
          const R = O.rng(ge.f * 13 + 5), s = ge.s;
          if (ge.type === 0) { for (let k = 0; k < 1 + Math.floor(s * 4); k++) { const h = 20 + R() * 260 * s, y = safe(R() * O.SH * .92, h), dx = (R() - .5) * 260 * s; c.drawImage(cv, 0, y, O.SW, h, dx, y, O.SW, h); } }
          else if (ge.type === 1) {
            for (let k = 0; k < 3 + s * 9; k++) {
              const w = 48 * (1 + Math.floor(R() * 3)), h = 48 * (1 + Math.floor(R() * 2)), x = Math.floor(R() * O.SW / 48) * 48, y = safe(Math.floor(R() * O.SH / 48) * 48, h);
              if (R() < .8) c.drawImage(cv, Math.floor(R() * O.SW / 48) * 48, Math.floor(R() * O.SH / 48) * 48, w, h, x, y, w, h);
              else { c.fillStyle = ['rgba(255,0,140,.3)', 'rgba(0,255,120,.25)', 'rgba(20,20,20,.85)'][Math.floor(R() * 3)]; c.fillRect(x, y, w, h); }
            }
          } else if (ge.type === 2) {
            const h = 80 + R() * 420 * s, y = safe(R() * O.SH * .8, h);
            c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 * s; c.drawImage(cv, 0, y, O.SW, h, 14 * s, y, O.SW, h); c.restore();
            c.fillStyle = `rgba(255,0,60,${.1 * s})`; c.fillRect(0, y, O.SW, h);
          } else { c.fillStyle = `rgba(0,0,0,${.5 + .4 * s})`; c.fillRect(0, 0, O.SW, b > 0 ? b - 60 : O.SH); }
        }
      }
    },
  };
})();
