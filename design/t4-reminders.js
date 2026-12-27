function reminderCard(o){
  return `<div class="reminder-card ${o.selected?'selected':''}">
    <span class="grip"><i></i><i></i><i></i><i></i><i></i><i></i></span>
    <div class="time-col"><b>${o.time}</b><span>${o.day}</span></div><i class="accent ${o.accent||''}"></i>
    <div class="reminder-card-copy"><b>${o.title}</b><span>${o.message}</span><div class="meta-row">${o.tags.map(t=>`<span class="meta-chip">${ic(t.icon)}${t.text}</span>`).join('')}</div></div>
    <span class="switch ${o.off?'':'on'}"></span><span class="more">${ic('more')}</span>
  </div>`;
}
TEMPLATES['options-reminders'] = () => optionsShell('reminders','自定义提醒','4 条启用 · 6 条总计 · 下一次 11:00（25 分钟后）',
  `<button class="btn">${ic('download')}导入</button><button class="btn primary">${ic('plus')}新建提醒</button>`,`<div class="reminders-grid">
    <section class="card reminder-library">
      <div class="library-toolbar"><div class="tab-strip"><b class="active">全部 <em>6</em></b><b>今日 <em>4</em></b><b>启用中 <em>4</em></b><b>已停用 <em>2</em></b></div><div class="search-box">${ic('search')}搜索提醒</div><span class="icon-btn" style="width:37px;height:37px">${ic('sliders')}</span></div>
      <div class="date-divider">今天 · 12月26日 周五</div>
      <div class="reminder-cards">
        ${reminderCard({selected:true,time:'11:00',day:'25 分钟后',accent:'green',title:'站起来活动一下',message:'该站起来走一走，看看远处。',tags:[{icon:'repeat',text:'每周一至周五'},{icon:'volume',text:'语音 + 提示音'}]})}
        ${reminderCard({time:'14:30',day:'今天',accent:'',title:'喝一杯水',message:'补充水分，顺便活动一下肩颈。',tags:[{icon:'repeat',text:'每日'},{icon:'bell',text:'语音 + 通知'}]})}
        ${reminderCard({time:'17:45',day:'今天',accent:'blue',title:'整理今日工作',message:'记录明天的三件重要事项。',tags:[{icon:'calendar',text:'一次性'},{icon:'message',text:'系统通知'}]})}
        ${reminderCard({time:'20:00',day:'今天',accent:'yellow',title:'给家里打个电话',message:'别忙忘了，聊十分钟也好。',tags:[{icon:'calendar',text:'一次性'},{icon:'volume',text:'语音'},{icon:'heart',text:'不受勿扰影响'}]})}
      </div>
      <div class="date-divider" style="margin-top:11px">明天及之后</div>
      <div class="reminder-cards">
        ${reminderCard({time:'09:30',day:'周六',accent:'green',title:'晨跑 30 分钟',message:'换上跑鞋，出门呼吸一下。',tags:[{icon:'repeat',text:'每周六'},{icon:'bell',text:'语音 + 提示音'}]})}
        ${reminderCard({time:'20:30',day:'周日',accent:'blue',off:true,title:'每周回顾',message:'看看这周完成了什么，下周想做什么。',tags:[{icon:'repeat',text:'每周日 · 已停用'}]})}
      </div>
    </section>
    <section class="card editor-card">
      <div class="editor-head"><h2>编辑提醒</h2><span class="icon-btn">${ic('more')}</span></div>
      <div class="editor-field"><div class="editor-label">提醒名称</div><div class="input-box">${ic('edit')}站起来活动一下</div></div>
      <div class="editor-field"><div class="editor-label"><span>重复</span><small>按本地时区计算</small></div><div class="repeat-grid"><b>一次</b><b>每日</b><b class="active">每周</b><b>每月</b><b>每年</b></div><div class="editor-days"><b class="active">一</b><b class="active">二</b><b class="active">三</b><b class="active">四</b><b class="active">五</b><b class="off">六</b><b class="off">日</b></div></div>
      <div class="editor-field"><div class="editor-label"><span>提醒时间</span><small>24 小时制</small></div><div class="time-line"><span class="time-pill">${ic('clock')}11:00</span><span class="remove-btn">${ic('minus')}</span><span class="add-btn">${ic('plus')}添加时间</span></div></div>
      <div class="editor-field"><div class="editor-label"><span>提醒内容</span><small>支持 {time}、{date}</small></div><div class="editor-textarea">该站起来走一走，看看远处。<br>现在是 {time}，顺便喝口水。</div></div>
      <div class="editor-field"><div class="editor-label">提醒方式</div><div class="inline-channels"><span class="inline-channel on">${ic('volume')}语音</span><span class="inline-channel on">${ic('bell')}提示音</span><span class="inline-channel on">${ic('message')}通知</span></div></div>
      <div class="editor-field" style="margin-bottom:0"><div class="editor-label"><span>稍后提醒</span><small>点击通知按钮可稍后</small></div><div class="snooze-row"><span class="snooze-dot">5 分</span><span class="snooze-dot active">10 分</span><span class="snooze-dot">15 分</span><span class="snooze-dot">30 分</span></div></div>
      <div class="editor-field" style="margin-top:11px;margin-bottom:0"><div class="setting-row" style="border:0;padding:0"><div><b>安静时段仍然提醒</b><span>仅用于重要提醒；默认关闭</span></div><span class="switch"></span></div></div>
      <div class="editor-footer"><span class="delete">${ic('trash')}删除提醒</span><button class="btn">取消</button><button class="btn primary">${ic('check')}保存</button></div>
    </section>
  </div>`);
