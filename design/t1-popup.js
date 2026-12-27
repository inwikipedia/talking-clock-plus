window.TEMPLATES = window.TEMPLATES || {};
TEMPLATES['popup-active'] = () => `
<div class="popup-screen">
  <div class="popup-topbar">
    ${brand()}
    <div class="popup-top-actions">
      <span class="pill good"><i class="dot"></i>运行中</span>
      <span class="icon-btn">${ic('gear')}</span>
    </div>
  </div>
  <section class="hero hero-active">
    <div class="hero-top"><span class="hero-kicker">现在</span><span class="hero-chip">下一次报时 · 每 30 分钟</span></div>
    <div class="hero-clock-row">
      <div><div class="clock-time">10:24<span class="sec">:36</span></div><div class="clock-date">12月26日 · 周五 · 冬月初七</div></div>
      <div class="hero-sun">${ic('sun')}</div>
    </div>
    <div class="next-strip">
      <div><div class="next-strip-label">下一次报时</div><div class="next-strip-time num">上午 10:30</div></div>
      <div class="next-strip-right"><div class="next-strip-label">还有</div><div class="next-count">05:24</div></div>
    </div>
  </section>
  <div class="quick-actions">
    <div class="quick-btn primary">${ic('volume')}立即播报</div>
    <div class="quick-btn">${ic('pause')}静音 1 小时</div>
  </div>
  <div class="section-head"><h3>今日提醒 <span class="muted" style="font-weight:500;font-size:10px;margin-left:4px">2 条待办</span></h3><span class="section-link">查看全部 ${ic('chevronRight')}</span></div>
  <div class="reminder-list">
    <div class="reminder-row">
      <div class="reminder-time"><b>11:00</b><span>25 分钟后</span></div><i class="reminder-color"></i>
      <div class="reminder-copy"><b>站起来活动一下</b><span>每周一至周五 · 语音 + 提示音</span></div>
      <span class="check-ring">${ic('check')}</span>
    </div>
    <div class="reminder-row">
      <div class="reminder-time"><b>14:30</b><span>今天</span></div><i class="reminder-color green"></i>
      <div class="reminder-copy"><b>喝一杯水</b><span>每隔 30 分钟循环 · 语音 + 通知</span></div>
      <span class="check-ring">${ic('check')}</span>
    </div>
  </div>
  <div class="popup-footer">
    <span class="footer-status"><i class="dot"></i>语音正常</span><i class="footer-sep"></i>
    <span class="footer-status">${ic('bell')}通知已开启</span><i class="footer-sep"></i>
    <span class="footer-status">${ic('shield')}数据仅存本地</span>
  </div>
</div>`;

TEMPLATES['popup-quiet'] = () => `
<div class="popup-screen">
  <div class="popup-topbar">
    ${brand()}
    <div class="popup-top-actions">
      <span class="pill warn"><i class="dot" style="background:#E78150"></i>已静音</span>
      <span class="icon-btn">${ic('gear')}</span>
    </div>
  </div>
  <section class="hero hero-quiet">
    <div class="hero-top"><span class="hero-kicker">现在 · 勿扰中</span><span class="hero-chip">临时静音 1 小时</span></div>
    <div class="hero-clock-row">
      <div><div class="clock-time">10:24<span class="sec">:36</span></div><div class="clock-date">12月26日 · 周五 · 冬月初七</div></div>
      <div class="quiet-symbol">${ic('moon')}</div>
    </div>
    <div class="quiet-recovery">
      <div class="quiet-ring"></div>
      <div class="quiet-recovery-copy"><b>已静音，11:24 自动恢复</b><span>静音期间不播报、不发送通知</span></div>
      <div class="num">59:36</div>
    </div>
  </section>
  <div class="quick-actions quiet">
    <div class="quick-btn recover">${ic('volume')}提前恢复</div>
    <div class="quick-btn">${ic('sliders')}更改时长</div>
  </div>
  <div class="section-head"><h3>静音期间</h3><span class="section-link">管理勿扰规则 ${ic('chevronRight')}</span></div>
  <div class="quiet-notice">
    <span class="quiet-notice-icon">${ic('bell')}</span>
    <div class="quiet-notice-copy"><b>仍有 1 条提醒会被静音</b><span>11:00 · 站起来活动一下；11:24 后恢复</span></div>
    <span class="switch"></span>
  </div>
  <div class="quiet-rule">
    <span class="quiet-rule-icon">${ic('moon')}</span>
    <div><b>固定安静时段</b><span>每天 22:30–07:30 · 周末全天</span></div>
    <span class="pill neutral">已开启</span>
  </div>
  <div class="popup-footer">
    <span class="footer-status"><i class="dot" style="background:#E78150"></i>下一次自动恢复：11:24</span><i class="footer-sep"></i>
    <span class="footer-status">${ic('shield')}状态始终可见</span>
  </div>
</div>`;
