function optionsShell(active, title, subtitle, actions, content){
  const nav=[
    ['overview','概览','activity',''],
    ['schedule','周期报时','clock',''],
    ['reminders','自定义提醒','list','4'],
    ['voice','声音与语音','volume',''],
    ['quiet','勿扰与静音','moon',''],
    ['display','时钟与显示','monitor',''],
    ['data','数据与诊断','database','']
  ];
  return `<div class="options-screen">
    <aside class="sidebar">
      ${brand()}
      <nav class="nav-group"><div class="nav-caption">设置</div>${nav.map(n=>`<div class="nav-item ${active===n[0]?'active':''}">${ic(n[2])}<span>${n[1]}</span>${n[3]?`<span class="nav-badge">${n[3]}</span>`:''}</div>`).join('')}</nav>
      <div class="sidebar-bottom">
        <div class="local-card"><div class="local-card-top"><i class="dot"></i>本地离线运行中</div><p>提醒、历史和设置只保存在这台设备，不收集任何数据。</p><div class="tiny-icons"><span class="tiny-chip">${ic('shield')}零追踪</span><span class="tiny-chip">${ic('lock')}本地存储</span></div></div>
        <div class="version">时语 TickTalk · v0.1 设计稿</div>
      </div>
    </aside>
    <main class="options-main">
      <header class="page-head"><div class="page-title"><h1>${title}</h1><p>${subtitle}</p></div><div class="page-actions">${actions}</div></header>
      ${content}
    </main>
  </div>`;
}

TEMPLATES['options-dashboard'] = () => optionsShell('overview','概览','12月26日 周五 · 下午 2:24 · 所有提醒运行正常',
  `<button class="btn">${ic('volume')}测试提醒</button><button class="btn primary">${ic('bell')}立即播报</button>`,`<div class="dash-body">
    <div class="dash-top">
      <section class="card next-card">
        <div class="next-copy">
          <div class="eyebrow"><i class="dot"></i>下一次周期报时</div>
          <div class="next-time">10:30</div>
          <div class="next-sub"><span class="countdown-pill">${ic('clock')}还有 <span class="num">05:24</span></span><span>上次播报 10:00 · 成功</span></div>
          <div class="next-chips"><span class="dark-chip">${ic('repeat')}每 30 分钟</span><span class="dark-chip">${ic('calendar')}周一至周五</span><span class="dark-chip">${ic('volume')}语音 + 提示音</span></div>
        </div>
        <div class="next-visual"><div class="ring-wrap">
          <svg class="ring-svg" viewBox="0 0 190 190"><circle cx="95" cy="95" r="82" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="10"/><circle cx="95" cy="95" r="82" fill="none" stroke="#FFB285" stroke-width="10" stroke-linecap="round" stroke-dasharray="515" stroke-dashoffset="93"/></svg>
          <div class="ring-center"><b>05:24</b><span>距离下次报时</span></div><i class="ring-dot" style="position:absolute;left:16px;top:56px"></i>
        </div></div>
      </section>
      <section class="card health-card">
        <div class="card-heading"><h2>运行状态</h2><span class="pill good"><i class="dot"></i>全部正常</span></div>
        <div class="health-list">
          <div class="health-row"><span class="health-icon">${ic('activity')}</span><div class="health-copy"><b>调度引擎</b><span>下次触发已校准 · 12 秒前检查</span></div><span class="health-state">正常</span></div>
          <div class="health-row"><span class="health-icon">${ic('volume')}</span><div class="health-copy"><b>语音引擎</b><span>Microsoft Huihui · 本地声音</span></div><span class="health-state">正常</span></div>
          <div class="health-row"><span class="health-icon">${ic('bell')}</span><div class="health-copy"><b>系统通知</b><span>Chrome 通知权限已开启</span></div><span class="health-state">正常</span></div>
          <div class="health-row"><span class="health-icon warm">${ic('moon')}</span><div class="health-copy"><b>勿扰模式</b><span>未静音 · 下一个安静时段 22:30</span></div><span class="health-state off">待机</span></div>
        </div>
        <div class="history"><div class="history-top"><span>最近 8 次播报</span><span>8 / 8 成功 · 查看诊断 →</span></div><div class="history-bars"><i class="ok"></i><i class="ok"></i><i></i><i class="ok"></i><i class="ok"></i><i></i><i class="ok"></i><i class="ok"></i><i class="ok"></i><i class="ok"></i><i></i><i class="ok"></i></div></div>
      </section>
    </div>
    <div class="dash-bottom">
      <section class="card timeline-card">
        <div class="card-heading"><h2>今日提醒</h2><span class="meta">4 条 · 按时间排序 · 查看全部 →</span></div>
        <div class="timeline-list">
          <div class="timeline-row"><span class="timeline-time">09:00</span><span class="timeline-axis"><i class="timeline-dot done">${ic('check')}</i></span><div class="timeline-copy"><b>晨间计划</b><span>每日 · 仅在工作日</span></div><span class="timeline-tag done">已完成 09:00</span></div>
          <div class="timeline-row"><span class="timeline-time">11:00</span><span class="timeline-axis"><i class="timeline-dot green">${ic('activity2')}</i></span><div class="timeline-copy"><b>站起来活动一下</b><span>每周一至周五 · 语音 + 提示音</span></div><span class="timeline-tag">25 分钟后</span></div>
          <div class="timeline-row"><span class="timeline-time">14:30</span><span class="timeline-axis"><i class="timeline-dot">${ic('water')}</i></span><div class="timeline-copy"><b>喝一杯水</b><span>每日 · 语音 + 通知 · 可稍后 10 分钟</span></div><span class="timeline-tag">今天</span></div>
          <div class="timeline-row"><span class="timeline-time">17:45</span><span class="timeline-axis"><i class="timeline-dot green">${ic('check')}</i></span><div class="timeline-copy"><b>整理今日工作</b><span>每周一至周五 · 系统通知</span></div><span class="timeline-tag">今天</span></div>
        </div>
      </section>
      <section class="card quiet-card">
        <div class="quiet-card-title"><div><h2>需要安静一会儿？</h2><p>一键静音，到时间自动恢复</p></div><span class="moon-badge">${ic('moon')}</span></div>
        <div class="quiet-options"><div class="quiet-option"><b>30 分钟</b><span>到 10:54</span></div><div class="quiet-option"><b>1 小时</b><span>到 11:24</span></div><div class="quiet-option"><b>到明早</b><span>08:00 恢复</span></div></div>
        <div class="quiet-schedule"><span class="schedule-icon">${ic('moon')}</span><div><b>固定安静时段</b><span>每天 22:30–07:30 · 跨午夜</span></div><span class="pill neutral">已开启</span></div>
      </section>
    </div>
  </div>`);
