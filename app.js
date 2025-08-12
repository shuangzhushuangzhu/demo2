// 基础模拟数据
const FEED = [
  {
    id: '1',
    title: '喝矿泉水可以预防铝制品腐蚀吗',
    verdict: 'false',
    time: '2025-06-15',
  },
  {
    id: '2',
    title: '每天8杯水是人人都必须的饮水量吗？',
    verdict: 'partial',
    time: '2025-06-15',
    detailed: true,
  },
  {
    id: '3',
    title: '体表上的水会通过皮肤被吸收？',
    verdict: 'true',
    time: '2025-06-15',
  },
  {
    id: '4',
    title: '喝自来水可以预防所有肠道病毒感染',
    verdict: 'false',
    time: '2025-06-15',
  },
];

const verdictLabel = {
  true: '真实',
  partial: '部分真',
  false: '错误',
};

const el = (sel) => document.querySelector(sel);
const els = (sel) => Array.from(document.querySelectorAll(sel));

function setActiveTab(key) {
  els('.tab').forEach((t) => {
    const active = t.dataset.nav === key;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  els('.view').forEach((v) => v.classList.remove('active'));
  els('.view').forEach((v) => (v.hidden = true));
  const id = { home: '#view-home', search: '#view-search', profile: '#view-profile' }[key];
  const view = el(id);
  view.hidden = false;
  view.classList.add('active');
  el('[data-title]').textContent = { home: '观点鉴别', search: '查个究竟', profile: '我的订阅' }[key];
}

function renderFeed(list, filter = 'all') {
  const ul = el('#feed-list');
  ul.innerHTML = '';
  const data = FEED.filter((item) => (filter === 'all' ? true : item.verdict === filter));
  data.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.innerHTML = `
      <h3 class="card-title">${item.title}</h3>
      <div class="card-meta">
        <span class="pill ${item.verdict}">${verdictLabel[item.verdict]}</span>
        <div class="card-actions">
          <button class="btn-sm" data-id="${item.id}" data-action="share">传播</button>
          <button class="btn-sm" data-id="${item.id}" data-action="collect">收藏</button>
        </div>
        <span class="time">${item.time}</span>
      </div>
    `;
    li.addEventListener('click', (e) => {
      const target = e.target;
      if (target.closest('.btn-sm')) return; // 点击按钮不跳转详情
      openDetail(item.id);
    });
    ul.appendChild(li);
  });
}

function openDetail(id) {
  const item = FEED.find((x) => x.id === id);
  if (!item) return;
  const detail = el('#view-detail');
  const article = el('#detail-article');

  const verdictBadge = `<span class="pill ${item.verdict}">${verdictLabel[item.verdict]}</span>`;
  const hero = `
    <div class="detail-hero">
      <div class="badge-row">${verdictBadge}<span class="time">${item.time}</span></div>
      <h2 class="detail-title">专家称“每天喝8杯水”是错误的健康建议，实际需求因人而异</h2>
    </div>
  `;

  const basis = `
    <h3 class="section-title">检査结论</h3>
    <p>“每天喝8杯水”的说法并无科学依据，人体需水量因个体差异、活动强度和环境温度而异。但保持适当补水对健康有益。</p>
    <h3 class="section-title">检査依据</h3>
    <ol class="ol">
      <li>美国国家医学院的研究表明，成年男性每日平均摄水约 3.7 升，女性约 2.7 升，但这包括从食物中获取的水。</li>
      <li>体质、年龄、运动量、气候等都会影响需求，人体渴感与尿液颜色可作为简易参考。</li>
      <li>英国 NHS 指南指出，“每天 8 杯水”最早源于 1945 年的一项近似估算，并不严谨。</li>
      <li>多项系统综述显示，过量饮水可能造成低钠血症等风险，应当因人而异、按需补充。</li>
    </ol>
    <h3 class="section-title">参考来源</h3>
    <div class="ref-list">
      <div class="ref-item">
        <div class="muted">美国国家医学院膳食参考摄入量</div>
        <a href="https://www.nationalacademies.org/health-dietary-reference-intakes" target="_blank" rel="noreferrer">https://www.nationalacademies.org/health-dietary-reference-intakes</a>
      </div>
      <div class="ref-item">
        <div class="muted">哈佛公共卫生学院：饮水与健康</div>
        <a href="https://www.hsph.harvard.edu/staying-healthy/water-intake/" target="_blank" rel="noreferrer">https://www.hsph.harvard.edu/staying-healthy/water-intake/</a>
      </div>
    </div>
  `;

  article.innerHTML = hero + basis;

  // 切换到详情页
  els('.view').forEach((v) => (v.hidden = true));
  detail.hidden = false;
  detail.classList.add('active');
  el('[data-title]').textContent = '查个究竟';
}

function initNav() {
  // 底部导航
  els('.tab').forEach((tab) =>
    tab.addEventListener('click', () => {
      const key = tab.dataset.nav;
      setActiveTab(key);
    })
  );

  // 顶部返回按钮
  el('[data-action="back"]').addEventListener('click', () => {
    // 若详情页打开则返回到首页
    if (!el('#view-detail').hidden) {
      setActiveTab('home');
      el('#view-detail').hidden = true;
      return;
    }
    setActiveTab('home');
  });

  // 首页筛选
  els('.chip').forEach((chip) =>
    chip.addEventListener('click', () => {
      els('.chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      renderFeed('#feed-list', chip.dataset.filter);
    })
  );

  // 关注、反馈
  document.body.addEventListener('click', (e) => {
    const t = e.target;
    if (t.matches('[data-action="follow"]')) {
      t.textContent = '已关注';
      t.classList.remove('outline');
      t.classList.add('primary');
    }
    if (t.matches('[data-action="feedback"]')) {
      alert('感谢反馈！此为 demo，无实际提交。');
    }
  });
}

function main() {
  renderFeed('#feed-list');
  initNav();
}

document.addEventListener('DOMContentLoaded', main);


