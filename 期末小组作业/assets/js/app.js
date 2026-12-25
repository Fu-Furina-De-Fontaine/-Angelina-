/* ---------- 动态粒子背景（Canvas） ---------- */
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  const particles = [];
  const COUNT = 70;

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function make() {
    particles.length = 0;
    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.6,
        a: Math.random() * 0.5 + 0.25,
        hue: Math.random() < 0.5 ? 228 : 165
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 90%, 72%, ${p.a})`;
      ctx.fill();
    }
    // 连线
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120) {
          const o = (1 - d2 / (120 * 120)) * 0.18;
          ctx.strokeStyle = `rgba(120, 150, 255, ${o})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize(); make(); draw();
  window.addEventListener('resize', () => { resize(); make(); });
})();

/* ---------- 滚动出现过渡（IntersectionObserver） ---------- */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
})();

/* ---------- 数字滚动 ---------- */
(function () {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.getAttribute('data-count')) || 0;
      const dur = 1200;
      const t0 = performance.now();
      function tick(t) {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toString();
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toString();
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => io.observe(el));
})();

/* ---------- 智能互动 ---------- */
(function () {
  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const hint = document.getElementById('chat-hint');
  if (!log || !form) return;

  // 本地知识库（真实可用：关键词匹配 + 兜底）
  const KB = [
    { k: ['专业', '学什么', '课程', '内容'], a: '工科专业以数学、物理为基础，核心课程通常包括工程力学、电路、编程与数据结构、自动控制、材料与制造工艺等，再结合 AI 选修如机器学习、计算机视觉。' },
    { k: ['就业', '工作', '岗位', '去向'], a: '常见去向有智能制造、电子/芯片、汽车与新能源、机器人、通信、软件与算法岗位，也有不少同学继续读研或进入科研院所。' },
    { k: ['ai', '人工智能', '智能'], a: 'AI 正在渗入工科的各个环节：设计阶段的仿真优化、制造阶段的视觉质检、运维阶段的故障预测。工科生学 AI，重点是把模型落到真实工程约束里。' },
    { k: ['数学', '难', '基础'], a: '工科对数学要求不低，高数、线代、概率统计是通用底座。学好的关键是多做工程化练习，把公式和物理场景对应起来。' },
    { k: ['编程', '代码', '语言'], a: '建议从 Python 入门（数据处理、AI 生态成熟），再补 C/C++（嵌入式、性能敏感场景）和一门工程脚本。' },
    { k: ['实验', '动手', '实践'], a: '工科的核心是动手：实验课、课程设计、学科竞赛和项目实习都很重要，建议尽早加入实验室或竞赛团队。' },
    { k: ['机器人', '控制', '自动化'], a: '自动化/机器人方向融合控制理论、嵌入式与 AI 感知，典型内容包括 PID 控制、运动规划、传感器融合与强化学习。' },
    { k: ['芯片', '电子', '电路'], a: '电子方向要打好电路、信号与系统、数字逻辑的基础，再接触半导体工艺、FPGA 与嵌入式开发。' },
    { k: ['考研', '读研', '研究生'], a: '工科读研比例较高，方向可选择本校优势学科或交叉方向（如 AI+制造、AI+材料）。建议大二开始接触科研训练。' },
    { k: ['你好', 'hi', 'hello'], a: '你好！我是这个网页的 AI 答疑助手，关于工科专业、课程、就业、AI 应用都可以问我。' }
  ];

  function addMsg(text, who) {
    const div = document.createElement('div');
    div.className = 'msg ' + (who === 'user' ? 'msg--user' : 'msg--bot');
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function answer(q) {
    const s = q.toLowerCase();
    for (const item of KB) {
      if (item.k.some(k => s.includes(k.toLowerCase()))) return item.a;
    }
    return '这个问题我暂时没有把握回答。可以换个问法，或者试试问我：专业学什么、就业去向、AI 在工科里的应用、编程与数学怎么学。';
  }

  addMsg('你好！我是工科专业的 AI 答疑助手，有什么想了解的可以直接问我。', 'bot');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    addMsg(q, 'user');
    input.value = '';
    setTimeout(() => addMsg(answer(q), 'bot'), 260);
  });

  if (hint) hint.textContent = '提示：当前为本地知识库应答；接入在线模型后可获得更完整的回答。';
})();
