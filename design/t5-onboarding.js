TEMPLATES['onboarding'] = () => `
<div class="onboarding-screen">
  <aside class="onboard-left">
    ${brand()}
    <div class="onboard-copy">
      <div class="onboard-kicker">WELCOME TO TICKTALK</div>
      <h1>让时间，<br><em>轻轻提醒你。</em></h1>
      <p>不是又一个闹钟，而是一个可靠、克制、随时知道发生了什么的报时助手。</p>
    </div>
    <div class="onboard-features">
      <div class="onboard-feature"><span class="onboard-feature-icon">${ic('clock')}</span>任意间隔报时，精确到每分钟</div>
      <div class="onboard-feature"><span class="onboard-feature-icon">${ic('moon')}</span>安静时段与临时静音，到点自动恢复</div>
      <div class="onboard-feature"><span class="onboard-feature-icon">${ic('activity')}</span>语音失败自动回退，不再悄悄失灵</div>
      <div class="onboard-feature"><span class="onboard-feature-icon">${ic('shield')}</span>本地离线运行，不收集任何数据</div>
    </div>
    <div class="onboard-quote">${ic('sparkles')}浏览器关闭或电脑睡眠时无法触发，不适合作为紧急闹钟。</div>
  </aside>
  <main class="onboard-right">
    <div class="step-head"><span class="step-count">第 1 步 / 共 3 步</span><div class="step-dots"><i class="active"></i><i></i><i></i></div></div>
    <div class="onboard-title"><h2>先认识你的节奏</h2><p>只需要一分钟。之后所有选项都能在设置里随时调整。</p></div>
    <div class="form-area">
      <div><div class="onboard-field-label"><span>界面与时间</span><small>之后可以修改</small></div><div class="two-col"><div class="select-card">${ic('globe')}简体中文 ${ic('chevronDown')}</div><div class="segmented tall"><span class="seg-item active">24 小时制</span><span class="seg-item">12 小时制</span></div></div></div>
      <div><div class="onboard-field-label"><span>多久提醒你一次？</span><small>不会在你没确认前开始播放</small></div><div class="cadence-grid"><div class="cadence-card"><b>15<small>分钟</small></b><span>轻提醒</span></div><div class="cadence-card active"><b>30<small>分钟</small></b><span>推荐</span></div><div class="cadence-card"><b>60<small>分钟</small></b><span>每个整点</span></div><div class="cadence-card"><b>∞<small>自定义</small></b><span>任意 N 分钟</span></div></div></div>
      <div><div class="onboard-field-label"><span>什么时候保持安静？</span><small>跨午夜也支持</small></div><div class="quiet-hours"><span class="quiet-hours-icon">${ic('moon')}</span><div class="quiet-hours-copy"><b>夜间安静时段</b><span>安静时仍会记录提醒，但不会发出声音</span></div><div class="quiet-times"><span>22:30</span><i></i><span>07:30</span></div></div></div>
    </div>
    <div class="voice-tip">${ic('volume')}下一步会试听你电脑上的系统语音，并确认音量是否合适。</div>
    <div class="onboard-actions"><span class="skip-link">暂时跳过，稍后设置</span><span class="spacer"></span><button class="btn">${ic('volume')}试听声音</button><button class="btn primary">继续 ${ic('chevronRight')}</button></div>
  </main>
</div>`;
