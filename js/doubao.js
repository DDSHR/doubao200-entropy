'use strict';
// ============================================================================
//  doubao.js —— 豆包桌面端窗口（浅色主题）：标题栏、侧栏、对话流、输入条、模型/权限菜单、工作态
// ============================================================================
(() => {
  const T = O.T, G = O.G;
  const C = O.CL = {
    bg: '#1c1c1c', side: '#171717', bar: '#171717', line: '#2c2c2c', text: '#ececec', t2: '#b9b9b9', t3: '#8a8a8a', t4: '#666666',
    inp: '#242424', inpLine: '#3a3a3a', menu: '#1f1f1f', hover: '#2d2d2d', acc: '#4d8bff', accDeep: '#3a6fe0',
    bubble: '#2c2c2c', red: '#e5534b', green: '#4fbf8b', tool: '#232323',
  };
  const UI = '"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", "Helvetica Neue", sans-serif';
  const UID = '"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", sans-serif';
  const SERIF = '"Opus Serif", "Songti SC", "SimSun", "Noto Serif SC", serif';
  const MONO = '"SF Mono", Menlo, "Cascadia Mono", Consolas, "Microsoft YaHei", monospace';
  O.FONT = { UI, UID, SERIF, MONO };

  const AV = new Image(); AV.src = 'assets/avatar.svg';
  const APPICON = new Image(); APPICON.src = 'assets/dock/app.svg';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  // 乱码：把 UTF-8 字节当 GBK 解码（中文用户最熟悉的那种乱码），解不出的字节用「锟斤拷」
  const GBK = (() => { try { return new TextDecoder('gbk'); } catch (e) { return null; } })();
  const mojiCache = new Map();
  const moji = O.moji = s => { let r = mojiCache.get(s); if (r) return r; if (!GBK) r = s.replace(/[^\x00-\x7f]/g, '锟'); else { let k = 0; r = GBK.decode(new TextEncoder().encode(s)).replace(/�/g, () => '锟斤拷'[k++ % 3]); } mojiCache.set(s, r); return r; };
  O.rr = rr;
  const spark = O.spark = (c, x, y, r, rot = 0, col = C.acc) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
    const L = [1, .78, .95, .7, 1, .82, .9, .74, 1, .8, .92, .76];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, l = r * L[i];
      c.beginPath(); c.moveTo(Math.cos(a - .16) * r * .14, Math.sin(a - .16) * r * .14);
      c.lineTo(Math.cos(a - .045) * l, Math.sin(a - .045) * l); c.lineTo(Math.cos(a + .045) * l, Math.sin(a + .045) * l);
      c.lineTo(Math.cos(a + .16) * r * .14, Math.sin(a + .16) * r * .14); c.fill();
    }
    c.beginPath(); c.arc(0, 0, r * .2, 0, 7); c.fill(); c.restore();
  };
  const chevron = (c, x, y, s, col) => { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - s, y - s / 2); c.lineTo(x, y + s / 2); c.lineTo(x + s, y - s / 2); c.stroke(); };
  const check = (c, x, y, s, col) => { c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * .3, y + s * .7); c.lineTo(x + s, y - s * .7); c.stroke(); c.lineCap = 'butt'; };
  O.icons = { chevron, check };

  // ---------------- 文字换行（中日韩逐字，西文按词） ----------------
  const NOSTART = '，。、：；！？）」』》〉,.;:!?)]%…';
  const wrapCache = new Map();
  const wrap = (c, text, font, maxW) => {
    const key = font + '|' + maxW + '|' + text; let r = wrapCache.get(key); if (r) return r;
    c.font = font; const units = []; const chars = Array.from(text); let i = 0;
    while (i < chars.length) {
      const ch = chars[i];
      if (/[A-Za-z0-9_.,'"\-+=/()\[\]#@$×→←·|]/.test(ch)) { let w = ''; while (i < chars.length && /[A-Za-z0-9_.,'"\-+=/()\[\]#@$×→←·|]/.test(chars[i])) w += chars[i++]; while (i < chars.length && chars[i] === ' ') w += chars[i++]; units.push(w); }
      else { let w = ch; i++; while (i < chars.length && NOSTART.includes(chars[i])) w += chars[i++]; while (i < chars.length && chars[i] === ' ' && /[ -~]/.test(ch)) w += chars[i++]; units.push(w); }
    }
    const lines = []; let cur = '', cw = 0;
    for (const u of units) { const w = c.measureText(u).width; if (cw + w > maxW && cur) { lines.push(cur); cur = u.replace(/^ +/, ''); cw = c.measureText(cur).width; } else { cur += u; cw += w; } }
    if (cur) lines.push(cur); r = lines; wrapCache.set(key, r); return r;
  };
  O.wrap = wrap;

  // ---------------- 对话布局 ----------------
  const COLW = G.col1 - G.col0;
  const F = { p: `17px ${SERIF}`, pb: `600 17px ${SERIF}`, h: `600 18px ${SERIF}`, hb: `600 21px ${SERIF}`, user: `16px ${UI}`, tool: `13.5px ${MONO}`, small: `13px ${UI}`, card: `18px ${SERIF}`, water: `12.5px ${MONO}` };
  const LH = { p: 31, h: 34, user: 26, water: 20.5, card: 32 };
  const meas = document.createElement('canvas').getContext('2d');
  O.countAt = t => { const k = clamp((t - 55.6) / (T.close - .6 - 55.6)); return Math.min(47213, Math.round(47213 * Math.pow(k, 1.75) + (k > 0 && k < 1 ? O.hash(Math.floor(t * 30), 9) * 37 : 0))); };

  // 返回 { items:[{b,y,h,...}], H }  —— y 为内容坐标
  function layout(blocks, t) {
    const items = []; let y = 0;
    for (const b of blocks) {
      const vis = t >= b.t0; let h = 0, mb = 0, extra = {};
      switch (b.k) {
        case 'user': { const lines = wrap(meas, b.text, F.user, 540); let w = 0; meas.font = F.user; for (const l of lines) w = Math.max(w, meas.measureText(l).width); extra = { lines, bw: w + 36 }; h = vis ? lines.length * LH.user + 24 : 0; mb = vis ? 30 : 0; break; }
        case 'think': h = vis ? 28 : 0; mb = vis ? 10 : 0; break;
        case 'tool': h = vis ? (b.out && t >= b.t1 ? 50 : 28) : 0; mb = vis ? 4 : 0; break;
        case 'count': h = vis ? 30 : 0; mb = vis ? 8 : 0; break;
        case 'gap': h = vis ? b.h : 0; break;
        case 'p': {
          const font = b.bold ? F.pb : F.p, lines = wrap(meas, b.text, font, COLW); const n = vis ? Math.floor((t - b.t0) * (b.cps || 30)) + 1 : 0;
          let cnt = 0, shown = 0; for (const l of lines) { if (cnt < n) shown++; cnt += Array.from(l).length; }
          extra = { lines, n, font, total: cnt }; h = shown * LH.p; mb = vis ? 12 : 0; break;
        }
        case 'h': h = vis ? (b.big ? 40 : LH.h) : 0; mb = vis ? 6 : 0; if (vis) y += 10; break;
        case 'm': { const box = O.TeX.layout(meas, b.tex, b.big ? 25 : 20); extra = { box }; h = vis ? box.a + box.d + 22 : 0; mb = vis ? 8 : 0; break; }
        case 'line': h = vis ? LH.p + 6 : 0; mb = vis ? 8 : 0; break;
        case 'water': { const n = t >= b.t0 ? O.waterLines(t) : 0; extra = { n }; h = n * LH.water + (n ? 10 : 0); mb = n ? 10 : 0; break; }
        case 'card': {
          const ls = b.lines.map(l => ({ t0: l[0], text: l[1], cps: l[2], w: wrap(meas, l[1], F.card, COLW - 60) }));
          let lh = 0; for (const l of ls) if (t >= l.t0) lh += l.w.length * LH.card + 10;
          extra = { ls }; h = vis ? 36 + lh + (t >= b.btn ? 66 : 0) : 0; mb = vis ? 16 : 0; break;
        }
      }
      items.push(Object.assign({ b, y, h, vis }, extra)); y += h + mb;
    }
    return { items, H: y };
  }
  const VIEWH = G.view.y1 - G.view.y0;
  const scrollOf = H => Math.max(0, H + 30 - VIEWH);
  const blocksOf = era => era === 2 ? O.blocks2 : O.blocks1;
  // 锚点：返回屏幕逻辑坐标 [x,y]
  O.anchor = (id, t) => {
    const inB2 = O.blocks2.some(b => b.id === id), tt = inB2 ? Math.max(t, T.back) : Math.min(t, T.white - .001);
    if (!inB2 && tt < T.send) return [G.cx, 400];
    const L = layout(inB2 ? O.blocks2 : O.blocks1, tt), sc = scrollOf(L.H);
    const it = L.items.find(i => i.b.id === id); if (!it) return [G.cx, 600];
    let w = COLW; if (it.lines) { meas.font = it.font || F.p; w = Math.min(COLW, Math.max(...it.lines.map(l => meas.measureText(l).width))); }
    if (it.box) w = it.box.w;
    const x = it.b.k === 'm' ? G.cx : G.col0 + w / 2;
    return [x, G.view.y0 + 20 + it.y - sc + Math.max(it.h, 28) / 2];
  };

  // ---------------- 绘制 ----------------
  function drawTranscript(c, t, era) {
    const blocks = blocksOf(era), L = layout(blocks, t), sc = scrollOf(L.H), top = G.view.y0 + 20 - sc;
    c.save(); c.beginPath(); c.rect(G.win.x + G.side, G.view.y0, G.win.w - G.side, VIEWH); c.clip();
    const fast = era === 1 ? clamp((O.waterLines(t + 1 / 30) - O.waterLines(t)) * LH.water / 30) : 0;   // 滚动太快 → 残影
    for (const it of L.items) {
      if (!it.vis && it.b.k !== 'water') continue;
      const y = top + it.y; if (y > G.view.y1 + 40 || y + it.h < G.view.y0 - 60) continue;
      drawBlock(c, it, t, y, fast);
    }
    // 生成中的任务行（真实豆包）：已处理 N 秒 / 虚线 / ◌✧ 继续处理任务中 ›
    const gen = era === 1 ? (t >= T.think && t < T.white) : ((t >= T.ask && t < 177.9) || (t >= T.last && t < 187.8));
    if (gen) {
      const y = top + L.H + 12;
      if (y < G.view.y1 - 20) {
        if (t < T.tools) { c.font = `15px ${UI}`; c.fillStyle = C.t3; c.fillText('正在思考', G.col0, y + 20); }
        else {
          const el = Math.max(0, Math.floor(t - T.send)), tm = el >= 60 ? `${Math.floor(el / 60)} 分 ${el % 60} 秒` : `${el} 秒`;
          c.font = `15px ${UI}`; c.fillStyle = '#77766f'; c.fillText(`已处理 ${tm}`, G.col0, y + 20);
          c.strokeStyle = '#3c3b37'; c.lineWidth = 1; c.setLineDash([5, 5]);
          c.beginPath(); c.moveTo(G.col0, y + 42); c.lineTo(G.col0 + COLW - 20, y + 42); c.stroke(); c.setLineDash([]);
          // 环形箭头 + 星芒图标
          const ix = G.col0 + 11, iy = y + 74;
          c.strokeStyle = '#6e6d68'; c.lineWidth = 1.8; c.beginPath(); c.arc(ix, iy, 8, .55, Math.PI * 1.9); c.stroke();
          c.fillStyle = '#6e6d68'; c.beginPath(); c.moveTo(ix - 4, iy - 8.6); c.lineTo(ix + 2.4, iy - 6.4); c.lineTo(ix - 2.2, iy - 3.2); c.closePath(); c.fill();
          c.strokeStyle = '#8d8c85'; c.lineWidth = 1.1; for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + t * .8; c.beginPath(); c.moveTo(ix + Math.cos(an) * 2.6, iy + Math.sin(an) * 2.6); c.lineTo(ix + Math.cos(an) * 6, iy + Math.sin(an) * 6); c.stroke(); }
          c.font = `16px ${UI}`; c.fillStyle = C.text; c.fillText('继续处理任务中', G.col0 + 30, y + 80);
          chevron(c, G.col0 + 30 + c.measureText('继续处理任务中').width + 12, y + 74, 3.6, C.t3);
        }
      }
    }
    c.restore();
    // 顶部渐隐
    const g = c.createLinearGradient(0, G.view.y0, 0, G.view.y0 + 30); g.addColorStop(0, C.bg); g.addColorStop(1, 'rgba(38,38,36,0)');
    c.fillStyle = g; c.fillRect(G.win.x + G.side, G.view.y0, G.win.w - G.side, 30);
    return L;
  }
  function revealText(c, lines, n, x, y, lh, col) {
    let cnt = 0;
    for (let i = 0; i < lines.length; i++) {
      const arr = Array.from(lines[i]); if (cnt >= n) break;
      const k = Math.min(arr.length, n - cnt); c.fillStyle = col; c.fillText(arr.slice(0, k).join(''), x, y + i * lh);
      cnt += arr.length;
    }
  }
  function spinner(c, x, y, r, t, col) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, t * 7, t * 7 + 4.2); c.stroke(); }
  function drawBlock(c, it, t, y, fast) {
    const b = it.b; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    switch (b.k) {
      case 'user': {
        const x = G.col1 - it.bw; c.fillStyle = C.bubble; rr(c, x, y, it.bw, it.h, 18); c.fill();
        c.font = F.user; c.fillStyle = C.text; it.lines.forEach((l, i) => c.fillText(l, x + 18, y + 30 + i * LH.user)); break;
      }
      case 'think': {
        const done = t >= b.t1, sec = Math.max(1, Math.round((Math.min(t, b.t1) - b.t0)));
        c.font = F.small;
        if (!done) { const sh = (t * .8) % 1; const g = c.createLinearGradient(G.col0 + 20 + sh * 200 - 60, 0, G.col0 + 20 + sh * 200 + 60, 0); g.addColorStop(0, C.t3); g.addColorStop(.5, C.text); g.addColorStop(1, C.t3); c.fillStyle = g; c.fillText('正在思考', G.col0 + 30, y + 19);
          c.strokeStyle = C.t3; c.lineWidth = 1.2; O.rr(c, G.col0 + 2, y + 4, 17, 17, 3); c.stroke();
          c.beginPath(); c.moveTo(G.col0 + 7, y + 9); c.lineTo(G.col0 + 14, y + 16); c.moveTo(G.col0 + 14, y + 9); c.lineTo(G.col0 + 7, y + 16); c.stroke(); }
        else { c.fillStyle = C.t3; c.fillText(`已思考 ${sec} 秒`, G.col0, y + 19); chevron(c, G.col0 + 108, y + 13, 4, C.t3); }
        break;
      }
      case 'tool': {
        const done = t >= b.t1, a = clamp((t - b.t0) / .12);
        c.globalAlpha = a; c.font = F.tool;
        if (done) { c.fillStyle = C.green; c.beginPath(); c.arc(G.col0 + 6, y + 13, 4, 0, 7); c.fill(); } else spinner(c, G.col0 + 6, y + 13, 5, t, C.t3);
        c.fillStyle = C.t2; c.font = `600 13.5px ${MONO}`; c.fillText(b.name, G.col0 + 22, y + 18);
        const nw = c.measureText(b.name).width; c.font = F.tool; c.fillStyle = C.t3; c.fillText(b.arg, G.col0 + 30 + nw, y + 18);
        if (b.out && done) { c.fillStyle = C.t4; c.fillText('⎿  ' + b.out, G.col0 + 22, y + 42); }
        c.globalAlpha = 1; break;
      }
      case 'count': {
        const done = t >= b.t1; c.font = F.tool;
        if (!done) {
          spinner(c, G.col0 + 6, y + 14, 5, t, C.acc); const n = O.countAt(t);
          c.fillStyle = C.t2; c.font = `600 13.5px ${MONO}`; c.fillText('读取网页', G.col0 + 22, y + 19);
          c.font = F.tool; c.fillStyle = C.t3; const langs = Math.min(31, 3 + Math.floor((t - b.t0) * 1.6));
          c.fillText(`${O.fmt(n)} pages · ${langs} languages · ${Math.min(86, Math.max(0, Math.floor((t - T.br0) * 7.3)))} windows`, G.col0 + 90, y + 19);
        } else {
          c.fillStyle = C.green; c.beginPath(); c.arc(G.col0 + 6, y + 14, 4, 0, 7); c.fill();
          c.fillStyle = C.t2; c.font = `600 13.5px ${MONO}`; c.fillText('读取完成', G.col0 + 22, y + 19);
          c.font = F.tool; c.fillStyle = C.t3; c.fillText('47,213 个网页 · 1,906 篇论文 · 312 本书 · 31 种语言', G.col0 + 96, y + 19);
        }
        break;
      }
      case 'p': {
        c.font = it.font; const col = b.red ? C.red : b.ok ? C.green : b.last ? '#ebe8df' : C.text;
        revealText(c, it.lines, it.n, G.col0, y + 22, LH.p, col);
        if (b.red && it.n >= it.total) { const k = clamp((t - b.t0 - it.total / b.cps) / .3); if (k < 1) { c.globalAlpha = 1 - k; c.fillStyle = 'rgba(239,90,82,.25)'; c.fillRect(G.col0 - 6, y, COLW, it.h); c.globalAlpha = 1; } }
        break;
      }
      case 'h': { c.font = b.big ? F.hb : F.h; c.fillStyle = C.text; const n = Math.floor((t - b.t0) * 60) + 1; c.fillText(Array.from(b.text).slice(0, n).join(''), G.col0, y + (b.big ? 30 : 25)); break; }
      case 'm': {
        const a = clamp((t - b.t0) / .18); c.globalAlpha = a; c.fillStyle = C.text;
        O.TeX.draw(c, it.box, G.cx - it.box.w / 2, y + 11 + it.box.a); c.globalAlpha = 1; break;
      }
      case 'line': {
        let x = G.col0; const k = clamp((t - b.t0) / .4); c.globalAlpha = 1;
        b.segs.forEach((s, i) => {
          if (i / b.segs.length > k) return;
          if (s.at && t < s.at) return;
          if (s.m) { const box = O.TeX.layout(c, s.m, 18); c.fillStyle = C.text; O.TeX.draw(c, box, x + 4, y + 23); x += box.w + 8; return; }
          c.font = s.b ? F.pb : F.p; const w = c.measureText(s.s).width;
          if (s.tag) { const pulse = .5 + .5 * Math.sin((t - s.at) * 9); c.fillStyle = `rgba(217,119,87,${.25 + .25 * pulse})`; rr(c, x - 4, y + 2, w + 8, 28, 6); c.fill(); c.fillStyle = '#ffb59a'; }
          else c.fillStyle = s.b ? '#fff' : C.text;
          c.fillText(s.s, x, y + 23); x += w;
        });
        break;
      }
      case 'water': drawWater(c, it, t, y, fast); break;
      case 'card': drawCard(c, it, t, y); break;
    }
  }

  // ---------------- 计算瀑布 ----------------
  const GLY = 'αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΦΨΩ∂∇∮∫∑∏√∞≈≠≡≤≥⊗⊕†ℏ⟨⟩∈∀∃ЖЩЯЮЭБДЛ אבגדהוזחטיכלמנ ابتثجحخدذ 熵逆界态写入观察者未来过去时间零ㄅㄆ ᚠᚢᚦᚨᚱ';
  const G2 = Array.from(GLY);
  const hex = (r, n) => { let s = ''; for (let i = 0; i < n; i++) s += Math.floor(r() * 256).toString(16).padStart(2, '0') + ' '; return s; };
  function waterLine(i) {
    const r = O.rng(i * 7919 + 13), k = r();
    const it = String(i + 1).padStart(9, '0');
    const res = Math.exp(-i / 900) * (0.6 + r() * .8);
    if (k < .34) return `iter ${it}   ‖r‖ = ${res.toExponential(6)}   ⟨Φ|Φ⟩ = ${(1 - res * .01).toFixed(12)}   λ = ${(r() * 2 - 1).toFixed(9)}`;
    if (k < .5) return `  ψ[${Math.floor(r() * 1e8)}] = ${(r() * 2 - 1).toFixed(10)} ${r() < .5 ? '+' : '−'} ${(r()).toFixed(10)}i    ∂S/∂τ = ${(-r() * 1e-3).toExponential(4)}`;
    if (k < .64) return '  ' + hex(r, 28);
    if (k < .76) return `  ⟨Φ_f| Π_${Math.floor(r() * 9999)} U(τ=${(r() * 1e3).toFixed(3)}) |Ψ₀⟩ → ${(r()).toFixed(14)}`;
    if (k < .88) { let s = '  '; for (let j = 0; j < 44; j++) s += G2[Math.floor(r() * G2.length)]; return s; }
    return `  [ ${(r() * 2 - 1).toFixed(4)}  ${(r() * 2 - 1).toFixed(4)}  ${(r() * 2 - 1).toFixed(4)}  ${(r() * 2 - 1).toFixed(4)}  ${(r() * 2 - 1).toFixed(4)}  ${(r() * 2 - 1).toFixed(4)} ]`;
  }
  function drawWater(c, it, t, y, fast) {
    const n = it.n; if (!n) return;
    const i0 = Math.max(0, Math.floor((G.view.y0 - 40 - y) / LH.water)), i1 = Math.min(n, Math.ceil((G.view.y1 + 20 - y) / LH.water));
    c.font = F.water;
    const ghosts = fast > .02 ? 4 : 1;
    for (let g = 0; g < ghosts; g++) {
      const off = g * fast * 26; c.globalAlpha = ghosts > 1 ? (g === 0 ? .55 : .3) : 1;
      for (let i = i0; i < i1; i++) {
        const r = O.hash(i, 5); c.fillStyle = r < .05 ? C.acc : r < .1 ? '#9fd3ff' : (i > n - 3 ? C.text : C.t2);
        c.fillText(waterLine(i), G.col0, y + 16 + i * LH.water + off);
      }
    }
    c.globalAlpha = 1;
  }

  // ---------------- 确认卡片 ----------------
  function drawCard(c, it, t, y) {
    const b = it.b, x = G.col0, w = COLW; const hh = it.h;
    c.fillStyle = '#2d2c2a'; rr(c, x, y, w, hh, 14); c.fill(); c.strokeStyle = '#46453f'; c.lineWidth = 1; rr(c, x + .5, y + .5, w - 1, hh - 1, 14); c.stroke();
    let yy = y + 30; c.font = F.card;
    const SPAN = [3.4, 2.6, 1.2], ge = O.glitchAt(t);
    it.ls.forEach((l, li) => {
      if (t < l.t0) return; const n = Math.floor((t - l.t0) * l.cps) + 1;
      if (t >= T.click) { revealText(c, l.w, n, x + 30, yy + 14, LH.card, C.text); yy += l.w.length * LH.card + 10; return; }
      // 逐字从乱码"修复"成中文
      const all = Array.from(l.text), M = Array.from(moji(l.text)), m = M.length;
      let k0 = 0;
      l.w.forEach((wl, wi) => {
        const cs = Array.from(wl); let s = '';
        cs.forEach((ch, j) => {
          const k = k0 + j; if (k >= n) return;
          let ok = t >= l.t0 + k / l.cps + .45 + O.hash(k + li * 97, 55) * SPAN[li];
          if (ok && ge && ge.s > .55 && ge.type < 2 && t < 156.2 && O.hash(k + ge.f * 7, 56) < .35) ok = false;
          s += ok ? ch : M.slice(Math.floor(k * m / all.length), Math.floor((k + 1) * m / all.length)).join('') || '锟';
        });
        c.fillStyle = C.text; c.fillText(s, x + 30, yy + 14 + wi * LH.card); k0 += cs.length;
      });
      yy += l.w.length * LH.card + 10;
    });
    if (t >= b.btn) {
      const a = clamp((t - b.btn) / .25), by = yy + 10; c.globalAlpha = a;
      const go = { x: x + 30, y: by, w: 124, h: 44 }, no = { x: x + 168, y: by, w: 124, h: 44 };
      O.cardBtns = { go: [go.x + go.w / 2, go.y + go.h / 2], no: [no.x + no.w / 2, no.y + no.h / 2] };
      const cur = O.curNow || [0, 0], over = r => cur[0] >= r.x && cur[0] <= r.x + r.w && cur[1] >= r.y && cur[1] <= r.y + r.h;
      if (t < T.click + .25) {
        const pressGo = t >= T.click && t < T.click + .12;
        c.fillStyle = pressGo ? '#b8553a' : over(go) ? '#e3866a' : C.acc; rr(c, go.x, go.y, go.w, go.h, 10); c.fill();
        c.fillStyle = '#fff'; c.font = `600 16px ${UI}`; c.textAlign = 'center'; c.fillText('开始', go.x + go.w / 2, go.y + 28);
        c.fillStyle = over(no) ? '#45443f' : '#383733'; rr(c, no.x, no.y, no.w, no.h, 10); c.fill(); c.strokeStyle = '#55544e'; rr(c, no.x + .5, no.y + .5, no.w - 1, no.h - 1, 10); c.stroke();
        c.fillStyle = C.t2; c.fillText('取消', no.x + no.w / 2, no.y + 28); c.textAlign = 'left';
      } else {
        c.fillStyle = C.t3; c.font = `14px ${UI}`; check(c, go.x + 8, go.y + 22, 6, C.green); c.fillText('已选择：开始', go.x + 24, go.y + 27);
      }
      c.globalAlpha = 1;
    } else if (!O.cardBtns) O.cardBtns = { go: [x + 92, yy + 32], no: [x + 230, yy + 32] };
  }

  // ---------------- 输入框 ----------------
  function drawInput(c, t, r, sent) {
    c.fillStyle = C.inp; rr(c, r.x, r.y, r.w, r.h, 18); c.fill();
    c.strokeStyle = C.inpLine; c.lineWidth = 1; rr(c, r.x + .5, r.y + .5, r.w - 1, r.h - 1, 18); c.stroke();
    const st = sent ? { text: '', comp: '', cand: null } : O.inputAt(t);
    const focused = t >= T.focus; c.font = `17px ${UI}`; c.textBaseline = 'alphabetic';
    const tx = r.x + 22, ty = r.y + 40;
    let caretX = tx;
    if (!st.text && !st.comp) { c.fillStyle = C.t3; c.fillText(sent ? (O.garble(t) ? moji('发消息…') : '发消息…') : '发消息…', tx, ty); }
    else {
      c.fillStyle = C.text; c.fillText(st.text, tx, ty); caretX = tx + c.measureText(st.text).width;
      if (st.comp) {
        const py = st.comp.replace(/(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/g, "'$1").replace(/^'/, '').replace(/'(?=[aeiouv])/g, '');
        const w = c.measureText(py).width; c.fillStyle = C.text; c.fillText(py, caretX, ty);
        c.strokeStyle = C.t2; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(caretX, ty + 5); c.lineTo(caretX + w, ty + 5); c.stroke(); c.setLineDash([]);
        drawIME(c, caretX - 6, ty + 18, st.cand);
        caretX += w;
      }
    }
    if (focused && (Math.floor((t - T.focus) * 1.9) % 2 === 0 || (st.text && !sent))) { c.fillStyle = C.text; c.fillRect(caretX + 1, ty - 17, 1.5, 22); }
    // 底部控件
    const k = G.ctrl(r);
    // chip 行（真实豆包）：本地电脑 › / 学习 › / 按需确认 / 技能 › / 插件 ›
    let chx = r.x + 46;
    const chip = (nm, chevronOn, W2) => {
      c.font = `12.5px ${UI}`; const w2 = W2 || (c.measureText(nm).width + (chevronOn ? 40 : 30));
      c.fillStyle = '#242424'; rr(c, chx, k.perm.y + 1, w2, 30, 10); c.fill();
      c.strokeStyle = '#333'; c.lineWidth = 1; rr(c, chx + .5, k.perm.y + 1.5, w2 - 1, 29, 10); c.stroke();
      c.fillStyle = C.t3; c.beginPath(); c.arc(chx + 15, k.perm.y + 16, 4.5, 0, 7); c.stroke();
      c.fillStyle = C.t2; c.fillText(nm, chx + 25, k.perm.y + 21);
      if (chevronOn) chevron(c, chx + w2 - 13, k.perm.y + 15, 3.4, C.t3);
      chx += w2 + 6;
    };
    chip('本地电脑', 1, 84); chip('学习', 1, 58);
    // 权限
    const byp = t >= T.cont + .06; c.font = `13px ${UI}`;
    const pl = byp ? '完全接管' : '按需确认', pw = 108;
    const permOver = !sent && t >= 32.6 && t < T.permOpen + .05;
    c.fillStyle = byp ? 'rgba(239,90,82,.14)' : permOver || (t >= T.permOpen && t < T.permPick) ? '#3d3c39' : '#242424';
    rr(c, k.perm.x, k.perm.y, pw, k.perm.h, 10); c.fill();
    c.strokeStyle = byp ? 'rgba(239,90,82,.5)' : '#333'; c.lineWidth = 1; rr(c, k.perm.x + .5, k.perm.y + .5, pw - 1, k.perm.h - 1, 10); c.stroke();
    if (byp) { c.fillStyle = C.red; c.beginPath(); c.moveTo(k.perm.x + 17, k.perm.y + 8); c.lineTo(k.perm.x + 24, k.perm.y + 22); c.lineTo(k.perm.x + 10, k.perm.y + 22); c.closePath(); c.fill(); c.fillStyle = '#2b1a18'; c.fillRect(k.perm.x + 16.3, k.perm.y + 12, 1.6, 5); }
    else { c.strokeStyle = C.t2; c.lineWidth = 1.3; c.beginPath(); c.arc(k.perm.x + 18, k.perm.y + 16, 6.5, 0, 7); c.stroke(); c.strokeStyle = C.t3; c.lineWidth = 1; c.beginPath(); c.moveTo(k.perm.x + 13, k.perm.y + 16); c.lineTo(k.perm.x + 23, k.perm.y + 16); c.moveTo(k.perm.x + 18, k.perm.y + 11); c.bezierCurveTo(k.perm.x + 21, k.perm.y + 16, k.perm.x + 21, k.perm.y + 16, k.perm.x + 18, k.perm.y + 21); c.stroke(); }
    c.fillStyle = byp ? C.red : C.t2; c.fillText(pl, k.perm.x + 32, k.perm.y + 21);
    chx = k.perm.x + pw + 6;
    chip('技能', 1, 62); chip('插件', 1, 62);
    // 模型
    const ml = t >= T.pick ? '豆包 200 Pro' : '自动'; c.font = `14px ${UI}`; const mw = c.measureText(ml).width + 30;
    const mOver = !sent && t >= 11.9 && t < T.ddClose;
    if (mOver) { c.fillStyle = '#3d3c39'; rr(c, k.model.r - mw, k.model.y, mw + 4, k.model.h, 8); c.fill(); }
    c.fillStyle = C.t2; c.fillText(ml, k.model.r - mw + 8, k.model.y + 20); chevron(c, k.model.r - 10, k.model.y + 14, 3.5, C.t3);
    // 发送 / 麦克风
    const has = !sent && (st.text || st.comp), sr = k.send.s / 2, scx = k.send.x + sr, scy = k.send.y + sr;
    c.fillStyle = has ? '#4789ff' : '#242424'; c.beginPath(); c.arc(scx, scy, sr, 0, 7); c.fill();
    if (!has) { c.strokeStyle = '#5a5954'; c.lineWidth = 1; c.beginPath(); c.arc(scx, scy, sr, 0, 7); c.stroke(); }
    if (has) {
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(scx, scy + 7); c.lineTo(scx, scy - 7); c.moveTo(scx - 5.4, scy - 1.6); c.lineTo(scx, scy - 7); c.lineTo(scx + 5.4, scy - 1.6); c.stroke(); c.lineCap = 'butt';
    } else {
      c.strokeStyle = '#8a8984'; c.lineWidth = 1.6; c.lineCap = 'round';
      rr(c, scx - 3.6, scy - 9, 7.2, 11, 4); c.stroke();
      c.beginPath(); c.arc(scx, scy - 2, 7.5, .35, Math.PI - .35); c.stroke();
      c.beginPath(); c.moveTo(scx, scy + 6); c.lineTo(scx, scy + 9.5); c.moveTo(scx - 4, scy + 9.5); c.lineTo(scx + 4, scy + 9.5); c.stroke(); c.lineCap = 'butt';
    }
  }
  function drawIME(c, x, y, cand) {
    if (!cand) return; c.font = `16px ${UI}`;
    const items = cand.map((s, i) => `${i + 1} ${s}`); const ws = items.map(s => c.measureText(s).width + 22); const W = ws.reduce((a, b) => a + b, 0) + 60;
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 18; c.shadowOffsetY = 4; c.fillStyle = '#2c2c2c'; rr(c, x, y, W, 42, 8); c.fill(); c.restore();
    c.strokeStyle = '#444'; rr(c, x + .5, y + .5, W - 1, 41, 8); c.stroke();
    let xx = x + 8;
    items.forEach((s, i) => { if (i === 0) { c.fillStyle = '#3a3a3a'; rr(c, xx - 2, y + 6, ws[i], 30, 5); c.fill(); c.fillStyle = '#4cc2ff'; rr(c, xx - 2, y + 13, 3, 16, 2); c.fill(); } c.fillStyle = i === 0 ? '#fff' : '#d0d0d0'; c.fillText(s, xx + 8, y + 27); xx += ws[i]; });
    c.fillStyle = '#9a9a9a'; c.font = `12px ${UI}`; c.fillText('‹ ›', xx + 8, y + 26);
  }

  // ---------------- 模型菜单 ----------------
  const MODELS = [
    ['自动', '小额免费', 1],
    ['豆包 2.1 Lite', '限时优惠 0.01x', 1],
    ['豆包 2.1 Pro', '0.65x', 0],
    ['豆包 200 Pro', '内部预览', 1],
    ['DeepSeek V4.1 Flash', '限时优惠 0.01x', 1],
    ['GLM 5.4', '新上线 0.80x', 1],
    ['Qwen 4 Max', '新上线 0.47x', 1],
    ['Kimi K3.1 Pro', '0.95x', 0],
    ['Kimi K3.1 Pro 高速', '1.44x', 0],
    ['Kimi K3', '1.48x', 0],
    ['GLM 5.3', '0.80x', 0],
    ['GLM 5.3 Flash', '0.08x', 0],
  ];
  function knobPos(t) {
    if (t < T.drag0) return 0;
    if (t < T.drag1 + .05) return 0;
    if (t < T.slide0) return 3;
    return 3 + .55 * E.io3(clamp((t - T.slide0) / (T.slide1 - T.slide0)));
  }
  function drawModelMenu(c, t) {
    const d = G.dd; if (t < T.ddOpen || t > T.ddClose + .12) return;
    const a = t < T.ddClose ? clamp((t - T.ddOpen) / .12) : 1 - clamp((t - T.ddClose) / .12), oy = (1 - a) * -10;
    c.save(); c.globalAlpha = a; c.translate(0, oy);
    c.save(); c.shadowColor = 'rgba(0,0,0,.62)'; c.shadowBlur = 34; c.shadowOffsetY = 10; c.fillStyle = '#181818'; rr(c, d.x, d.y, d.w, d.h, 10); c.fill(); c.restore();
    c.strokeStyle = '#2b2b2b'; c.lineWidth = 1; rr(c, d.x + .5, d.y + .5, d.w - 1, d.h - 1, 10); c.stroke();
    const cur = O.curNow || [0, 0];
    MODELS.forEach((m, i) => {
      if (i > 10) return;
      const y = G.rowY(i), hov = cur[0] > d.x && cur[0] < d.x + d.w && cur[1] >= y && cur[1] < y + d.row;
      if (hov) { c.fillStyle = '#243244'; rr(c, d.x + 6, y, d.w - 12, d.row - 2, 8); c.fill(); }
      // 行首 24 线框图标
      c.strokeStyle = '#7d7d7d'; c.lineWidth = 1.2; rr(c, d.x + 16, y + 15, 15, 15, 3); c.stroke();
      c.beginPath(); c.arc(d.x + 23.5, y + 22.5, 2.2, 0, 7); c.stroke();
      c.font = `500 16px ${UI}`; c.fillStyle = C.text; c.fillText(m[0], d.x + 42, y + 33);
      const nw = c.measureText(m[0]).width;
      // 徽标
      c.font = `11.5px ${UI}`; const bw = c.measureText(m[1]).width + 14;
      c.fillStyle = m[2] ? '#1e2635' : '#262626'; rr(c, d.x + 48 + nw, y + 19, bw, 20, 4); c.fill();
      c.fillStyle = m[2] ? '#6d9be8' : '#9a9a9a'; c.fillText(m[1], d.x + 55 + nw, y + 33);
      const sel = (i === 0 && t < T.pick) || (i === 3 && t >= T.pick);
      if (sel) { c.strokeStyle = '#e8e8e8'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x + d.w - 40, y + 26); c.lineTo(d.x + d.w - 35, y + 32); c.lineTo(d.x + d.w - 25, y + 21); c.stroke(); c.lineCap = 'butt'; }
    });
    // 分隔线 + 底行「推理强度　自动 ›」
    c.strokeStyle = '#2a2a2a'; c.beginPath(); c.moveTo(d.x + 12, d.effY - 6); c.lineTo(d.x + d.w - 12, d.effY - 6); c.stroke();
    const kp = knobPos(t);
    let val = ['自动', '低', '中', '高'][Math.round(Math.min(kp, 3))];
    if (t >= T.slide1 - .02) val = Math.floor(t * 30) % 19 === 0 ? '未̸知' : '—';
    const eHov = cur[0] > d.x && cur[0] < d.x + d.w && cur[1] >= d.effY && cur[1] < d.effY + 48;
    if (eHov) { c.fillStyle = '#243244'; rr(c, d.x + 6, d.effY, d.w - 12, 46, 8); c.fill(); }
    c.font = `500 16px ${UI}`; c.fillStyle = C.text; c.fillText('推理强度', d.x + 20, d.effY + 30);
    c.font = `15px ${UI}`; c.fillStyle = kp > 2.6 ? '#6d9be8' : C.t2; c.fillText(val, d.x + d.w - 74, d.effY + 30);
    chevron(c, d.x + d.w - 26, d.effY + 24, 4, C.t3);
    // 推理强度子菜单（左侧、底边对齐）
    if (t >= T.drag0 && t <= T.ddClose + .12) {
      const su = G.dd.sub, sa = clamp((t - T.drag0) / .1);
      c.globalAlpha = a * sa;
      c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 8; c.fillStyle = '#1d1d1d'; rr(c, su.x, su.y, su.w, su.row * 4, 10); c.fill(); c.restore();
      c.strokeStyle = '#2c2c2c'; c.lineWidth = 1; rr(c, su.x + .5, su.y + .5, su.w - 1, su.row * 4 - 1, 10); c.stroke();
      const ksel = Math.round(Math.min(kp, 3));
      ['自动', '低', '中', '高'].forEach((nm, i) => {
        const y = G.subY(i), hov = cur[0] > su.x && cur[0] < su.x + su.w && cur[1] >= y && cur[1] < y + su.row;
        if (hov) { c.fillStyle = '#243244'; rr(c, su.x + 5, y + 2, su.w - 10, su.row - 4, 7); c.fill(); }
        c.font = `500 15px ${UI}`; c.fillStyle = i === ksel ? C.text : C.t2; c.fillText(nm, su.x + 18, y + 31);
        if (i === ksel) { c.strokeStyle = '#e8e8e8'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(su.x + su.w - 30, y + 24); c.lineTo(su.x + su.w - 25, y + 30); c.lineTo(su.x + su.w - 15, y + 19); c.stroke(); c.lineCap = 'butt'; }
      });
      c.globalAlpha = a;
    }
    c.restore();
  }
  // ---------------- 权限菜单 / 对话框 ----------------
  const PERMS = [['始终询问', '在本地电脑上编辑外部文件或访问互联网始终询问'], ['按需确认', '只针对有风险的操作进行询问'], ['全部允许', '不受限制的访问互联网和编辑你电脑上的任何文件']];
  function drawPermMenu(c, t) {
    if (t < T.permOpen || t > T.permPick + .1) return;
    const p = G.perm, a = t < T.permPick ? clamp((t - T.permOpen) / .12) : 1 - clamp((t - T.permPick) / .1), h = 10 * 2 + 3 * p.row;
    c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * -6);
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30; c.shadowOffsetY = 8; c.fillStyle = C.menu; rr(c, p.x, p.y, p.w, h, 14); c.fill(); c.restore();
    c.strokeStyle = '#47463f'; rr(c, p.x + .5, p.y + .5, p.w - 1, h - 1, 14); c.stroke();
    const cur = O.curNow || [0, 0], picked = t >= T.permPick ? 2 : 1;
    PERMS.forEach((m, i) => {
      const y = p.y + 10 + i * p.row, hov = cur[0] > p.x && cur[0] < p.x + p.w && cur[1] >= y && cur[1] < y + p.row;
      if (hov && t < T.permPick) { c.fillStyle = C.hover; rr(c, p.x + 6, y, p.w - 12, p.row - 2, 9); c.fill(); }
      c.font = `600 15.5px ${UI}`; c.fillStyle = C.text; c.fillText(m[0], p.x + 22, y + 26);
      c.font = `12.5px ${UI}`; c.fillStyle = C.t3; c.fillText(m[1], p.x + 22, y + 46);
      if (i === picked) check(c, p.x + p.w - 28, y + p.row / 2 - 2, 6, C.acc);
    });
    c.restore();
  }
  function drawDialog(c, t) {
    if (t < T.dlg || t > T.cont + .14) return;
    const a = t < T.cont + .02 ? clamp((t - T.dlg) / .16) : 1 - clamp((t - T.cont - .02) / .12), d = G.dlg;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, G.win.x, G.win.y, G.win.w, G.win.h, 8); c.fill();
    const s = .97 + .03 * E.o3(a); c.translate(d.x + d.w / 2, d.y + d.h / 2); c.scale(s, s); c.translate(-(d.x + d.w / 2), -(d.y + d.h / 2));
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 10; c.fillStyle = '#2b2a28'; rr(c, d.x, d.y, d.w, d.h, 16); c.fill(); c.restore();
    c.strokeStyle = '#4a4943'; rr(c, d.x + .5, d.y + .5, d.w - 1, d.h - 1, 16); c.stroke();
    c.fillStyle = C.red; c.beginPath(); c.moveTo(d.x + 44, d.y + 30); c.lineTo(d.x + 58, d.y + 56); c.lineTo(d.x + 30, d.y + 56); c.closePath(); c.fill();
    c.fillStyle = '#2b2a28'; c.fillRect(d.x + 43, d.y + 38, 2, 9); c.fillRect(d.x + 43, d.y + 49, 2, 2.5);
    c.font = `600 19px ${UI}`; c.fillStyle = C.text; c.fillText('允许豆包 200 Pro 完全接管这台电脑？', d.x + 72, d.y + 50);
    c.font = `14.5px ${UI}`; c.fillStyle = C.t2;
    ['豆包 200 Pro 将能读取、修改并运行这台电脑上的任何内容', '—— 文件、应用、网络与系统设置 —— 并且不会', '事先询问你。'].forEach((l, i) => c.fillText(l, d.x + 72, d.y + 88 + i * 23));
    const cur = O.curNow || [0, 0], over = r => cur[0] >= r.x && cur[0] <= r.x + r.w && cur[1] >= r.y && cur[1] <= r.y + r.h;
    const cb = d.cancel, ct = d.cont, pressed = t >= T.cont && t < T.cont + .1;
    c.fillStyle = over(cb) ? '#45443f' : '#383733'; rr(c, cb.x, cb.y, cb.w, cb.h, 9); c.fill(); c.strokeStyle = '#55544e'; rr(c, cb.x + .5, cb.y + .5, cb.w - 1, cb.h - 1, 9); c.stroke();
    c.fillStyle = pressed ? '#a8402f' : over(ct) ? '#e0574a' : '#cf4a3d'; rr(c, ct.x, ct.y, ct.w, ct.h, 9); c.fill();
    c.font = `600 15px ${UI}`; c.textAlign = 'center'; c.fillStyle = C.t2; c.fillText('取消', cb.x + cb.w / 2, cb.y + 26); c.fillStyle = '#fff'; c.fillText('允许', ct.x + ct.w / 2, ct.y + 26); c.textAlign = 'left';
    c.restore();
  }

  // ---------------- 窗口框架 + 侧栏 ----------------
  const RECENTS = ['怎么逆转熵增', '熵增问题处理', '热力学第二定律 笔记', '麦克斯韦妖 资料整理', '洛施密特佯谬 推演', '时间之箭 读书笔记', '卡诺循环 效率核算', '玻尔兹曼熵 公式推导', '香农信息熵 对照', '庞加莱回归 讨论', '逆熵假说 书单', '热寂说 文献综述'];
  function drawFrame(c, t, sent) {
    const w = G.win;
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50; c.shadowOffsetY = 14; c.fillStyle = C.bg; rr(c, w.x, w.y, w.w, w.h, 8); c.fill(); c.restore();
    c.save(); rr(c, w.x, w.y, w.w, w.h, 8); c.clip();
    c.fillStyle = C.side; c.fillRect(w.x, w.y, G.side, w.h); c.fillRect(w.x, w.y, w.w, G.title);
    c.strokeStyle = '#2f2e2c'; c.beginPath(); c.moveTo(w.x + G.side + .5, w.y + G.title); c.lineTo(w.x + G.side + .5, w.y + w.h); c.stroke();
    // 标题栏：macOS 交通灯
    [['#ff5f57', 22], ['#febc2e', 42], ['#28c840', 62]].forEach(([col, dx]) => { c.fillStyle = col; c.beginPath(); c.arc(w.x + dx, w.y + 20, 6.5, 0, 7); c.fill(); });
    c.fillStyle = C.text; c.font = `13.5px ${UI}`; c.textAlign = 'center';
    c.fillText(sent ? '怎么逆转熵增' : '新对话', w.x + w.w / 2, w.y + 22);
    if (sent) { c.fillStyle = C.t4; c.font = `10.5px ${UI}`; c.fillText('AI 生成可能有误 请核实', w.x + w.w / 2, w.y + 36); }
    c.textAlign = 'left';
    // 标题栏左右图标（豆包真实版）
    [['side', 26], ['edit', 56]].forEach(([k2, dx]) => { c.strokeStyle = C.t3; c.lineWidth = 1.2;
      if (k2 === 'side') { c.strokeRect(w.x + dx - 5, w.y + 13, 10, 9); c.beginPath(); c.moveTo(w.x + dx - 1, w.y + 13); c.lineTo(w.x + dx - 1, w.y + 22); c.stroke(); }
      else { c.beginPath(); c.moveTo(w.x + dx - 5, w.y + 20); c.lineTo(w.x + dx + 4, w.y + 11); c.lineTo(w.x + dx + 6, w.y + 13); c.lineTo(w.x + dx - 3, w.y + 22); c.closePath(); c.stroke(); }
    });
    c.font = `13px ${UI}`; c.fillStyle = C.t3; 
    // 侧栏（真实豆包工作版）
    c.font = `600 21px ${UI}`; c.fillStyle = C.text; c.fillText('豆包工作', w.x + 22, w.y + 90);
    chevron(c, w.x + 22 + c.measureText('豆包工作').width + 12, w.y + 84, 4, C.t3);
    c.strokeStyle = C.t3; c.lineWidth = 1.3; c.beginPath(); c.arc(w.x + 236, w.y + 84, 6.5, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(w.x + 241, w.y + 89); c.lineTo(w.x + 247, w.y + 95); c.stroke();
    const rows = [['新工作任务', 0], ['新对话', 1], ['工作台', 2], ['定时任务', 3], ['插件 · 技能 · 伙伴', 4], ['资料库', 5], ['更多', 6]];
    const ny = w.y + 128;
    rows.forEach(([nm, k2], i) => {
      const yy = ny + i * 39; c.fillStyle = C.t2; c.font = `15px ${UI}`; c.fillText(nm, w.x + 48, yy + 19);
      c.strokeStyle = C.t3; c.lineWidth = 1.2;
      const cx = w.x + 30, cy = yy + 11;
      if (k2 === 0) { c.strokeRect(cx - 7, cy - 3, 14, 10); c.beginPath(); c.moveTo(cx - 3, cy - 3); c.lineTo(cx - 3, cy + 7); c.stroke(); }
      else if (k2 === 1) { c.beginPath(); c.arc(cx, cy + 1, 7.5, 0, 7); c.stroke(); }
      else if (k2 === 2) { c.beginPath(); c.arc(cx - 4, cy, 4, 0, 7); c.arc(cx + 4, cy, 4, 0, 7); c.stroke(); }
      else if (k2 === 3) { c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 4.5); c.moveTo(cx, cy); c.lineTo(cx + 3.5, cy + 1); c.stroke(); }
      else if (k2 === 4) { c.beginPath(); c.moveTo(cx - 7, cy - 4); c.lineTo(cx, cy + 3); c.lineTo(cx + 7, cy - 4); c.stroke(); }
      else if (k2 === 5) { c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.stroke(); }
      else { c.beginPath(); c.arc(cx - 5, cy, 2, 0, 7); c.arc(cx, cy, 2, 0, 7); c.arc(cx + 5, cy, 2, 0, 7); c.stroke(); chevron(c, w.x + G.side - 24, cy, 3.6, C.t3); }
    });
    // 项目
    const py = ny + 7 * 39 + 16;
    c.font = `12px ${UI}`; c.fillStyle = C.t4; c.fillText('项目', w.x + 22, py);
    [['学习', 0, false], ['项目讲解与一行代码视频制作原理', 1, true]].forEach(([nm, k3, hi], i) => {
      const yy = py + 12 + i * 36;
      if (hi) { c.fillStyle = '#2f2e2b'; rr(c, w.x + 10, yy, G.side - 20, 32, 8); c.fill(); }
      c.strokeStyle = C.t3; c.lineWidth = 1.2;
      if (k3 === 0) { c.beginPath(); c.moveTo(w.x + 22, yy + 16); c.lineTo(w.x + 28, yy + 11); c.lineTo(w.x + 36, yy + 16); c.stroke(); c.strokeRect(w.x + 24, yy + 15, 10, 8); }
      else { c.beginPath(); c.arc(w.x + 29, yy + 16, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w.x + 26, yy + 16); c.lineTo(w.x + 32, yy + 16); c.moveTo(w.x + 29, yy + 13); c.lineTo(w.x + 29, yy + 19); c.stroke(); }
      c.font = `14px ${UI}`; c.fillStyle = hi ? C.text : C.t2; c.fillText(nm, w.x + 48, yy + 21);
      if (hi && sent) { c.strokeStyle = C.t3; c.lineWidth = 1.4; c.beginPath(); c.arc(w.x + G.side - 26, yy + 16, 6, 0, Math.PI * 1.6); c.stroke(); }
    });
    // 最近
    const ry = py + 12 + 2 * 36 + 18;
    c.font = `12px ${UI}`; c.fillStyle = C.t4; c.fillText('最近', w.x + 22, ry);
    const gb = O.garble(t), rec = (sent ? RECENTS : RECENTS.slice(1)).map(r => gb ? moji(r) : r);
    rec.forEach((r, i) => {
      const yy = ry + 14 + i * 34; if (yy > w.y + w.h - 90) return;
      if (sent && i === 0) { c.fillStyle = '#2f2e2b'; rr(c, w.x + 10, yy, G.side - 20, 30, 7); c.fill(); }
      c.fillStyle = '#575651'; c.beginPath(); c.arc(w.x + 18, yy + 15, 8, 0, 7); c.fill();
      c.font = `13.5px ${UI}`; c.fillStyle = sent && i === 0 ? C.text : C.t2; c.fillText(r, w.x + 34, yy + 20);
    });
    // 用户
    const uy = w.y + w.h - 58; c.strokeStyle = '#2f2e2c'; c.beginPath(); c.moveTo(w.x, uy - 8); c.lineTo(w.x + G.side, uy - 8); c.stroke();
    if (AV && AV.complete && AV.naturalWidth) { c.save(); c.beginPath(); c.arc(w.x + 36, uy + 22, 15, 0, 7); c.clip(); c.drawImage(AV, w.x + 21, uy + 7, 30, 30); c.restore(); }
    else { c.fillStyle = '#5b5a55'; c.beginPath(); c.arc(w.x + 36, uy + 22, 15, 0, 7); c.fill(); }
    c.font = `14px ${UI}`; c.fillStyle = C.t2; c.fillText('本地账户', w.x + 62, uy + 27);
    // 主区标题
  }

  // 状态行（输入框上方）
  function drawStatus(c, t, era) {
    let s = null, prog = -1;
    if (era === 1 && t >= T.think && t < T.white) {
      const el = Math.floor(t - T.think), tm = el >= 60 ? `${Math.floor(el / 60)}m ${el % 60}s` : `${el}s`;
      if (t < T.tools) s = '正在思考'; else if (t < T.close) s = '正在搜索…'; else if (t < T.calc) s = '正在生成…'; else if (t < T.start) s = '正在推导…';
      else { s = `求解 ⟨Φ_f|  ${(Math.min(t, T.done) - T.start).toFixed(1)}s / 11.7s`; prog = clamp((t - T.start) / (T.done - T.start)); }
      if (prog < 0) s += `  ·  已处理 ${tm}`;
    }
    if (era === 2 && ((t >= T.ask && t < 155.4) || (t > T.click && t < 177.9) || (t >= T.last && t < 187.8))) s = '正在生成…';
    if (!s) return;
    const y = G.inp1.y - 26;  // 状态行（已去掉第三方旋转图标）
    c.font = `13.5px ${MONO}`; c.fillStyle = prog >= 0 ? '#e8b4a0' : C.acc; c.fillText(s, G.col0 + 26, y);
    if (prog >= 0) {
      const x = G.col0 + 330, w = 300; c.fillStyle = '#3a3936'; rr(c, x, y - 10, w, 8, 4); c.fill(); c.fillStyle = C.acc; rr(c, x, y - 10, Math.max(4, w * prog), 8, 4); c.fill();
      c.fillStyle = C.t3; c.fillText(`${(prog * 2.6).toFixed(2)}×10¹²² / 2.6×10¹²²`, x + w + 14, y);
    }
  }

  // ---------------- 主入口 ----------------
  O.Claude = {
    draw(c, t) {
      const era = O.era(t); if (era === 'white' || era === 'black') return;
      const sent = t >= T.send;
      drawFrame(c, t, sent);
      if (!sent) {
        // 空状态
        if (APPICON.complete && APPICON.naturalWidth) c.drawImage(APPICON, G.cx - 30, G.greetY - 132, 60, 60);
        else { c.fillStyle = '#4d8bff'; c.beginPath(); c.arc(G.cx, G.greetY - 102, 30, 0, 7); c.fill(); }
        c.font = `600 30px ${UI}`; c.fillStyle = '#eceae6'; const g = '豆包工作，让 AI 帮你干活', gw = c.measureText(g).width;
        c.fillText(g, G.cx - gw / 2, G.greetY + 8);
        // 对话 / 工作 双 pill
        let px = G.cx - 78;
        [['对话', 0], ['工作', 1]].forEach(([nm, on]) => {
          c.font = `15px ${UI}`; const w2 = c.measureText(nm).width + 40;
          c.fillStyle = on ? '#2f2f2f' : 'transparent'; if (on) { rr(c, px, G.greetY + 34, w2, 34, 17); c.fill(); }
          c.fillStyle = on ? C.text : C.t3; c.fillText(nm, px + 20, G.greetY + 57);
          px += w2 + 10;
        });
        // 为你推荐
        c.font = `600 15px ${UI}`; c.fillStyle = C.t2; c.fillText('为你推荐', G.cx - 300, G.greetY + 128);
        const recs = ['整理会议纪要', '把 PDF 转成 Word', '写一份周报', '核对表格数据'];
        let rx2 = G.cx - 300;
        recs.forEach(nm => {
          c.font = `14px ${UI}`; const w2 = c.measureText(nm).width + 28;
          c.strokeStyle = '#333'; c.lineWidth = 1; rr(c, rx2, G.greetY + 146, w2, 44, 10); c.stroke();
          c.fillStyle = C.t2; c.fillText(nm, rx2 + 14, G.greetY + 174);
          rx2 += w2 + 12;
        });
        drawInput(c, t, G.inp0, false);
        drawModelMenu(c, t); drawPermMenu(c, t);
      } else {
        const L = drawTranscript(c, t, era);
        drawStatus(c, t, era);
        drawInput(c, t, G.inp1, true);
      }
      c.restore();   // drawFrame 里的 clip
      if (!sent) drawDialog(c, t);
    },
  };
})();
