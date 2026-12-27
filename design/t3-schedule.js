TEMPLATES['options-schedule'] = () => optionsShell('schedule','周期报时','按真实墙钟调度；浏览器启动、休眠唤醒后自动重新校准',
  `<span class="pill good"><i class="dot"></i>已启用</span><span class="switch on" style="width:46px;height:26px"></span><button class="btn primary">${ic('check')}保存更改</button>`,`<div class="schedule-grid">
    <section class="card rule-card">
      <div class="section-title"><h2>时间规则</h2><span>下一次：今天 10:30 · 还有 5 分 24 秒</span></div>
      <div class="field-block">
        <div class="field-label"><span>提醒频率</span><small>支持任意分钟，包括每分钟</small></div>
        <div class="segmented"><span class="seg-item">5</span><span class="seg-item">10</span><span class="seg-item">15</span><span class="seg-item active">30</span><span class="seg-item">60</span><span class="seg-item">自定义</span></div>
        <div class="interval-control"><span class="round-btn">−</span><span class="interval-number"><b>30</b><span>分钟</span></span><span class="round-btn">＋</span><span class="interval-hint">输入 1–720 之间的任意整数</span></div>
      </div>
      <div class="field-block">
        <div class="field-label"><span>对齐方式</span><small>避免刷新后时间漂移</small></div>
        <div class="choice-grid">
          <div class="choice-card selected"><span class="radio">${ic('check')}</span><div class="choice-copy"><b>按整点对齐</b><span>10:00、10:30、11:00…</span></div></div>
          <div class="choice-card"><span class="radio"></span><div class="choice-copy"><b>从启用时刻开始</b><span>每 30 分钟累计一次</span></div></div>
        </div>
      </div>
      <div class="field-block">
        <div class="field-label"><span>生效日期</span><small>已选 5 天</small></div>
        <div class="week-row"><span class="week-day on">一</span><span class="week-day on">二</span><span class="week-day on">三</span><span class="week-day on">四</span><span class="week-day on">五</span><span class="week-day weekend">六</span><span class="week-day weekend">日</span></div>
      </div>
      <div class="field-block">
        <div class="field-label"><span>生效时段</span><small>其他时间自动跳过</small></div>
        <div class="hours-row"><span class="time-pill">${ic('clock')}08:00</span><span>至</span><span class="time-pill">${ic('clock')}22:00</span><span class="pill neutral" style="margin-left:auto">每天 14 小时</span></div>
      </div>
      <div style="margin-top:auto;border-radius:17px;background:#F5F2EA;border:1px solid #E5E1D7;padding:14px 15px;display:flex;align-items:center;gap:11px">
        <span style="width:36px;height:36px;border-radius:12px;background:#DDEFE7;color:#10503F;display:grid;place-items:center">${ic('shield')}</span>
        <div><div style="font-size:10.5px;font-weight:800">可靠性保护已开启</div><div style="font-size:9.5px;color:#6D7972;margin-top:3px">错过超过 2 分钟不补播 · 自动去重 · 每个事件只触发一次</div></div>
        <span class="pill good" style="margin-left:auto">已启用</span>
      </div>
    </section>
    <section class="card content-card">
      <div class="section-title"><h2>播报内容</h2><span>修改后可立即试听</span></div>
      <div class="field-block">
        <div class="content-tabs"><b>只报时间</b><b class="active">报时 + 一句话</b></div>
        <div style="margin-top:12px">
          <div class="var-chips"><span class="var-chip">{time}</span><span class="var-chip">{period}</span><span class="var-chip">{date}</span><span class="var-chip">{weekday}</span></div>
          <div class="message-box">现在是 <mark>{time}</mark>，站起来活动一下，看看远处。</div>
        </div>
      </div>
      <div class="field-block">
        <div class="field-label"><span>播报方式</span><small>相互独立，任一失败不影响其他渠道</small></div>
        <div class="channel-grid">
          <div class="channel on"><span class="channel-icon">${ic('volume')}</span><div><b>语音报时</b><span>系统 TTS</span></div><i class="tick">${ic('check')}</i></div>
          <div class="channel on"><span class="channel-icon">${ic('bell')}</span><div><b>提示音</b><span>柔和铃声</span></div><i class="tick">${ic('check')}</i></div>
          <div class="channel on"><span class="channel-icon">${ic('message')}</span><div><b>系统通知</b><span>可稍后</span></div><i class="tick">${ic('check')}</i></div>
        </div>
      </div>
      <div class="field-block" style="padding-bottom:6px;margin-bottom:6px">
        <div class="setting-row"><div><b>受安静时段和临时静音影响</b><span>静音时只写入记录，不发出声音或通知</span></div><span class="switch on"></span></div>
        <div class="setting-row"><div><b>语音失败时自动回退</b><span>重试一次 → 播放提示音 → 发送系统通知</span></div><span class="switch on"></span></div>
      </div>
      <div class="preview-box">
        <span class="play-btn">${ic('play')}</span>
        <div class="preview-copy"><small>10:30 播报预览</small><b>现在是上午 10:30，站起来活动一下，看看远处。</b><span>Microsoft Huihui · 语速 1.0 · 音量 80%</span></div>
        <div class="preview-wave"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>
    </section>
  </div>`);
