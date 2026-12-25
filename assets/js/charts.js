/* ---------- 纯 Canvas 数据看板（无第三方依赖） ---------- */
(function () {
  const ink = '#cfe0ff';
  const grid = 'rgba(140,165,255,0.14)';

  function setup(canvas) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = Math.max(240, rect.height || 320);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  /* 雷达图：AI 在工科中的六大落地方向 */
  function radar() {
    const c = document.getElementById('chartRadar');
    const s = setup(c);
    if (!s) return;
    const { ctx, w, h } = s;
    const labels = ['智能制造', '智慧交通', '能源优化', '材料设计', '结构仿真', '质量控制'];
    const values = [0.92, 0.78, 0.71, 0.66, 0.74, 0.85];
    const cx = w / 2, cy = h / 2 + 8, R = Math.min(w, h) * 0.33;
    const n = labels.length;
    const ang = (i) => -Math.PI / 2 + (Math.PI * 2 * i) / n;

    // 网格
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const r = (R * ring) / 4;
        const x = cx + Math.cos(ang(i)) * r;
        const y = cy + Math.sin(ang(i)) * r;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // 轴线
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang(i)) * R, cy + Math.sin(ang(i)) * R);
      ctx.strokeStyle = grid;
      ctx.stroke();
    }
    // 数据面
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const r = R * values[i];
      const x = cx + Math.cos(ang(i)) * r;
      const y = cy + Math.sin(ang(i)) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    g.addColorStop(0, 'rgba(108,140,255,0.55)');
    g.addColorStop(1, 'rgba(66,232,196,0.35)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,190,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 顶点
    for (let i = 0; i < n; i++) {
      const r = R * values[i];
      const x = cx + Math.cos(ang(i)) * r;
      const y = cy + Math.sin(ang(i)) * r;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#7f9dff';
      ctx.fill();
    }
    // 标签
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const r = R + 26;
      const x = cx + Math.cos(ang(i)) * r;
      const y = cy + Math.sin(ang(i)) * r;
      ctx.fillText(labels[i], x, y);
    }
  }

  /* 柱状图：AI 工具使用意愿 */
  function bar() {
    const c = document.getElementById('chartBar');
    const s = setup(c);
    if (!s) return;
    const { ctx, w, h } = s;
    const labels = ['很愿意', '愿意', '一般', '不太愿意'];
    const values = [42, 38, 15, 5];
    const padL = 46, padR = 20, padT = 24, padB = 44;
    const cw = w - padL - padR, ch = h - padT - padB;
    const maxV = 50;
    // 网格线
    for (let i = 0; i <= 5; i++) {
      const y = padT + (ch * i) / 5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.strokeStyle = grid;
      ctx.stroke();
      ctx.fillStyle = 'rgba(160,180,220,0.65)';
      ctx.font = '11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(maxV - (maxV * i) / 5), padL - 8, y);
    }
    const bw = cw / labels.length;
    labels.forEach((lb, i) => {
      const v = values[i];
      const bh = (v / maxV) * ch;
      const x = padL + bw * i + bw * 0.22;
      const y = padT + ch - bh;
      const g = ctx.createLinearGradient(0, y, 0, padT + ch);
      g.addColorStop(0, '#7f9dff');
      g.addColorStop(1, '#42e8c4');
      ctx.fillStyle = g;
      ctx.beginPath();
      const r = 6;
      ctx.moveTo(x, padT + ch);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + bw * 0.56 - r, y);
      ctx.quadraticCurveTo(x + bw * 0.56, y, x + bw * 0.56, y + r);
      ctx.lineTo(x + bw * 0.56, padT + ch);
      ctx.closePath();
      ctx.fill();
      // 数值
      ctx.fillStyle = ink;
      ctx.font = '600 12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(v + '%', x + bw * 0.28, y - 6);
      // 标签
      ctx.fillStyle = 'rgba(160,180,220,0.85)';
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(lb, x + bw * 0.28, padT + ch + 10);
    });
  }

  function render() { radar(); bar(); }
  window.addEventListener('load', render);
  window.addEventListener('resize', () => { clearTimeout(window.__chartT); window.__chartT = setTimeout(render, 180); });
})();
