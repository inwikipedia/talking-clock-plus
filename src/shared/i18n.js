(function initI18n(root) {
  'use strict';

  const zh = {
    appName: '语音报时与定时提醒 – 时语 TickTalk', appInitial: '时', appDisplay: 'TickTalk',
    sponsorBadge: '赞助推荐', sponsorTitle: '菜鸟集运优惠码', sponsorShort: '菜鸟集运',
    sponsorDisclosure: '仅在您主动点击时打开独立网站；不申请该站访问权限，不后台访问，也不向其发送数据。',
    sponsorPopupText: '赞助支持 · 查看菜鸟集运优惠码', sponsorSidebarTitle: '赞助支持',
    sponsorSidebarDesc: '喜欢时语？可通过明确标注的赞助链接支持开发。', sponsorCta: '查看优惠码',
    save: '保存', saveChanges: '保存更改', saved: '已保存', cancel: '取消', delete: '删除', edit: '编辑', add: '添加', close: '关闭', confirm: '确认',
    enabled: '已启用', disabled: '已停用', all: '全部', today: '今天', next: '下一次', more: '更多', loading: '正在读取…',
    running: '运行中', muted: '已静音', runningShort: '正常', attention: '需留意', now: '现在', nextChime: '下一次报时', nextEvent: '下一次提醒',
    remaining: '还有', noNext: '暂无下一次触发', scheduleOff: '周期报时未开启', nextReminder: '下一次提醒', noReminders: '还没有自定义提醒', viewAll: '查看全部',
    manageQuiet: '管理勿扰规则', speakNow: '立即播报', mute1h: '静音 1 小时', recoverNow: '提前恢复', extend1h: '再静音 1 小时',
    voiceOk: '语音就绪', voiceFallback: '语音回退已开启', notifyOn: '通知已开启', notifyOff: '通知未授权', localOnly: '数据仅存本地',
    todayReminders: '今日提醒', pendingCount: '{count} 条待办', noTodayTitle: '今天没有待办提醒', noTodayDesc: '周期报时仍会按计划运行，也可以新建一条提醒。',
    sponsorPopupLabel: '赞助推荐 · 菜鸟集运优惠码', muteRecovery: '已静音，{time} 自动恢复', mutedQuietPlus: '已静音，{time} 自动恢复（含安静时段）',
    quietNow: '当前处于安静时段，{time} 自动恢复', quietDuring: '静音期间不播报、不发送通知', nextRestore: '下一次自动恢复：{time}',
    statusAlwaysVisible: '状态始终可见', skippedDuringMute: '静音期间会跳过 {count} 条提醒，并写入诊断记录', quietRuleTitle: '固定安静时段',
    quietRuleSummary: '{start}–{end}{weekend}', weekendAllDayShort: ' · 周末全天',
    navOverview: '概览', navSchedule: '周期报时', navReminders: '自定义提醒', navVoice: '声音与语音', navQuiet: '勿扰与静音', navDisplay: '时钟与显示', navData: '数据与诊断', navCaption: '设置',
    sidebarLocalTitle: '本地离线运行中', sidebarLocalDesc: '提醒、历史和设置只保存在这台设备，不收集任何数据。', sidebarZeroTrack: '零追踪', sidebarLocalStore: '本地存储', sidebarVersion: '时语 TickTalk · v{version}',
    overviewTitle: '概览', overviewSubtitle: '{date} · {period} · {status}', overviewAllNormal: '所有提醒运行正常', overviewNeedsAttention: '有 {count} 项需要留意',
    testReminder: '测试提醒', nextPeriodic: '下一次周期报时', lastFire: '上次播报 {time} · {outcome}', lastFireNone: '尚无播报记录', intervalEvery: '每 {count} 分钟',
    channelVoice: '语音', channelTone: '提示音', channelNotify: '通知', channelsNone: '未选择播报渠道', statusTitle: '运行状态', allGood: '全部正常',
    statusScheduler: '调度引擎', statusSchedulerOk: '下次触发已校准 · {time} 检查', statusSchedulerOff: '周期报时已停用', statusVoice: '语音引擎', statusVoiceReady: '系统 TTS 可用，失败后自动回退',
    statusNotify: '系统通知', statusNotifyOk: 'Chrome 通知权限已开启', statusNotifyDenied: '通知权限未开启，仍可使用语音与提示音',
    statusQuiet: '勿扰模式', statusQuietIdle: '未静音 · 下一个安静时段 {time}', statusQuietActive: '静音中 · {time} 自动恢复', statusStandby: '待机',
    recentBroadcasts: '最近 {count} 次播报', recentSuccess: '{ok} / {total} 成功', viewDiagnostics: '查看诊断', todayRemindersTitle: '今日提醒', todayMeta: '{count} 条 · 按时间排序',
    noTodayTitle: '今天没有提醒', noTodayDesc: '可以前往“自定义提醒”添加第一条。', quietCardTitle: '需要安静一会儿？', quietCardDesc: '一键静音，到时间自动恢复',
    mute30: '30 分钟', mute1hShort: '1 小时', muteMorning: '到明早', muteMorningHint: '08:00 恢复', untilAt: '到 {time}', fixedQuietHours: '固定安静时段', quietScheduleSummary: '每天 {start}–{end}', active: '已开启', inactive: '已关闭',
    scheduleTitle: '周期报时', scheduleSubtitle: '按真实墙钟调度；浏览器启动、休眠唤醒后自动重新校准', timeRules: '时间规则', nextAt: '下一次：{time} · 还有 {countdown}', nextAtNone: '下一次：当前规则不会触发',
    frequency: '提醒频率', frequencyHelp: '支持任意分钟，包括每分钟', custom: '自定义', intervalHint: '输入 1–720 之间的任意整数', alignment: '对齐方式', alignmentHelp: '避免刷新后时间漂移',
    alignClock: '按整点对齐', alignClockDesc: '{example}', alignFromNow: '从启用时刻开始', alignFromNowDesc: '每 {count} 分钟累计一次', activeDays: '生效日期', selectedDays: '已选 {count} 天',
    activeWindow: '生效时段', outsideSkipped: '其他时间自动跳过', allDayWindow: '每天 24 小时', protectionTitle: '可靠性保护已开启', protectionDesc: '错过超过 2 分钟不补播 · 自动去重 · 每个事件只触发一次',
    messageTitle: '播报内容', messageHelp: '修改后可立即试听', onlyTime: '只报时间', timeAndPhrase: '报时 + 一句话', templateHelp: '可用变量：{time}、{period}、{date}、{weekday}',
    channelsTitle: '播报方式', channelsHelp: '相互独立，任一失败不影响其他渠道', voiceChannel: '语音报时', voiceChannelDesc: '系统 TTS', toneChannel: '提示音', toneChannelDesc: '柔和铃声', notifyChannel: '系统通知', notifyChannelDesc: '可点击完成 / 稍后',
    respectQuietTitle: '受安静时段和临时静音影响', respectQuietDesc: '静音时只写入记录，不发出声音或通知', fallbackTitle: '语音失败时自动回退', fallbackDesc: '重试一次 → 播放提示音 → 发送系统通知', previewTitle: '报时预览', testVoice: '试听语音',
    remindersTitle: '自定义提醒', remindersSubtitle: '{enabled} 条启用 · {total} 条总计 · {next}', remindersNextMeta: '下一次 {time}（{relative}）', remindersNoNext: '暂无后续提醒',
    import: '导入', newReminder: '新建提醒', filterAll: '全部', filterToday: '今日', filterEnabled: '启用中', filterDisabled: '已停用', searchPlaceholder: '搜索提醒', laterSection: '明天及之后',
    noRemindersTitle: '还没有自定义提醒', noRemindersDesc: '无论是喝水、站起来活动，还是一次性待办，都可以在这里安排。', createFirstReminder: '新建第一条提醒',
    editorCreate: '新建提醒', editorEdit: '编辑提醒', reminderName: '提醒名称', reminderNamePlaceholder: '例如：喝一杯水', repeat: '重复', repeatHelp: '按本地时区计算',
    repeatOnce: '一次', repeatDaily: '每日', repeatWeekdays: '工作日', repeatWeekly: '每周', repeatInterval: '循环', dateLabel: '日期', weekdaysLabel: '星期', intervalNMinutes: '间隔分钟数', windowStart: '开始时间', windowEnd: '结束时间',
    reminderTimes: '提醒时间', addTime: '添加时间', reminderMessage: '提醒内容', reminderMessageHelp: '支持 {time}、{date}、{weekday}', reminderMessagePlaceholder: '该站起来走一走，看看远处。',
    snoozeLabel: '稍后提醒', snoozeHelp: '点击通知按钮可稍后', allowQuietTitle: '安静时段仍然提醒', allowQuietDesc: '仅用于重要提醒；默认关闭', colorLabel: '标记颜色', saveReminder: '保存提醒', deleteReminder: '删除提醒',
    confirmDeleteReminder: '确定删除“{title}”吗？', statusDone: '已完成', statusUpcoming: '待提醒', reminderKindOnce: '一次性', reminderKindDaily: '每日', reminderKindWeekdays: '周一至周五', reminderKindWeekly: '每周{weekdays}', reminderKindInterval: '每 {count} 分钟',
    noSearchResults: '没有匹配的提醒', selectReminderHint: '从左侧选择一条提醒，或新建提醒。',
    voiceTitle: '声音与语音', voiceSubtitle: '使用电脑上的系统语音；失败时按设置自动回退并留下记录', voiceEngineTitle: '系统语音引擎', voiceSelect: '播报声音', voiceSelectHint: '列表来自 Chrome 与操作系统提供的语音',
    voiceAuto: '自动选择匹配的中文/英文声音', voiceUnavailable: '当前环境没有检测到系统语音，仍可使用提示音与系统通知', voiceReload: '重新扫描声音', voiceRate: '语速', voicePitch: '音调', voiceVolume: '音量',
    voiceVolumeNote: '最大音量为 100%，遵循 Web Speech API 的限制。', testPhrase: '试听内容', testPhraseDefault: '现在是上午十点三十分，站起来活动一下，看看远处。', testVoiceNow: '立即试听', voiceTestOk: '语音试听已开始',
    voiceTestFailed: '语音试听失败，请检查系统语音或稍后重试', voicePrivacyNote: '语音文本只在当前设备交给系统 TTS，不会发送到本扩展的服务器。',
    quietTitle: '勿扰与静音', quietSubtitle: '所有静音状态都必须显示原因与自动恢复时间', tempMute: '临时静音', tempMuteDesc: '选择一个时长，或设置自定义分钟数。', quietCurrentStatus: '当前状态', quietStatusActive: '正在静音，{time} 自动恢复', quietStatusIdle: '当前未静音，可以正常播报',
    customMinutes: '自定义分钟', applyMute: '应用静音', fixedQuiet: '固定安静时段', fixedQuietDesc: '启用后，每段安静时段支持跨午夜。', quietStart: '开始时间', quietEnd: '结束时间', quietDays: '生效星期', weekendAllDay: '周末全天安静',
    weekendAllDayDesc: '覆盖周六与周日全天，周一 00:00 自动恢复', crossMidnightHint: '结束时间早于开始时间时，将自动按跨午夜处理。', quietSkipExplain: '安静时段内，无法穿透的报时与提醒会跳过发声和通知，但一定写入诊断记录。', quietRecoveryNote: '提前恢复只会取消临时静音，不会关闭固定安静时段。',
    quietSaved: '勿扰设置已保存', quietApplied: '已静音至 {time}', quietRecovered: '已提前恢复', displayTitle: '时钟与显示', displaySubtitle: '调整时间格式、秒数与语言；修改后弹窗立即同步', timeFormat: '时间格式', h24: '24 小时制', h12: '12 小时制', showSeconds: '显示秒数',
    showSecondsDesc: '弹窗大时钟显示实时秒数。', showDate: '显示日期与星期', showDateDesc: '在弹窗时钟下方显示日期。', language: '界面语言', langAuto: '跟随浏览器', langZh: '简体中文', langEn: 'English', displayPreview: '显示预览', displaySaved: '显示设置已保存',
    dataTitle: '数据与诊断', dataSubtitle: '本地优先：导入、导出、恢复默认与最近触发记录都在这里', localFirstTitle: '数据只保存在这台设备', localFirstDesc: '没有账号、统计、服务器或远程代码。同步不是默认行为。',
    exportData: '导出 JSON 备份', exportDesc: '导出设置、提醒、历史与完成记录，不包含当前静音与通知映射。', importData: '导入 JSON 备份', importDesc: '导入会覆盖当前设置与提醒；导入后会自动重新校准下一次触发。',
    importSuccess: '备份已导入并重新校准', importError: '无法读取该文件：请确认它是时语导出的 JSON 备份', clearHistory: '清空诊断记录', clearHistoryConfirm: '确定清空全部触发与诊断记录吗？', clearHistoryDone: '诊断记录已清空',
    resetDefaults: '恢复默认设置', resetConfirm: '确定将全部设置、提醒与历史恢复为默认值吗？', resetSuccess: '已恢复默认设置', diagnosticsTitle: '诊断记录', diagnosticsHelp: '最近 {count} 条；失败、回退与静音跳过都不会悄悄消失。',
    noHistory: '还没有触发记录。保存设置或点击“立即播报”后会出现在这里。', outcomeSuccess: '成功', outcomeFallback: '已回退', outcomeSkippedQuiet: '静音跳过', outcomeMissed: '已错过', outcomeFailed: '失败', outcomeSkippedChannels: '未选渠道', outcomeCompleted: '已完成',
    historyVoice: '语音', historyTone: '提示音', historyNotify: '通知', historyAttempts: '{count} 次尝试', privacyTitle: '权限与隐私', privacyLocal: 'alarms：墙钟校准与触发', privacyStorage: 'storage：本机保存设置与历史',
    privacyNotify: 'notifications：显示系统通知与稍后按钮', privacyOffscreen: 'offscreen：后台播放系统语音与提示音', privacyHosts: '不申请任何网站主机权限，不读取网页内容。', privacySponsor: '“菜鸟集运优惠码”为明确标注的可选赞助链接；仅在用户主动点击时打开独立网站。',
    onboardKicker: 'WELCOME TO TICKTALK', onboardHeadline1: '让时间，', onboardHeadline2: '轻轻提醒你。', onboardIntro: '不是又一个闹钟，而是一个可靠、克制、随时知道发生了什么的报时助手。',
    onboardFeature1: '任意间隔报时，精确到每分钟', onboardFeature2: '安静时段与临时静音，到点自动恢复', onboardFeature3: '语音失败自动回退，不再悄悄失灵', onboardFeature4: '本地离线运行，不收集任何数据',
    onboardBoundary: '浏览器关闭或电脑睡眠时无法触发，不适合作为紧急闹钟。', stepCount: '第 {current} 步 / 共 {total} 步', onboardStep1Title: '先认识你的节奏', onboardStep1Desc: '只需要一分钟。之后所有选项都能在设置里随时调整。',
    onboardStep2Title: '留一点安静给自己', onboardStep2Desc: '固定安静时段与临时静音都会明确显示恢复时间，跳过也会记录。', onboardStep3Title: '试听声音，确认边界', onboardStep3Desc: '选择系统语音并试听。如果语音失败，时语会自动回退到提示音与通知。',
    onboardInterface: '界面与时间', onboardCadence: '多久提醒你一次？', onboardCadenceHelp: '不会在你确认前开始播放', cadence15Desc: '轻提醒', cadence30Desc: '推荐', cadence60Desc: '每个整点', cadenceCustomDesc: '任意 N 分钟', onboardCustomInterval: '自定义分钟数',
    onboardQuietTitle: '夜间安静时段', onboardQuietDesc: '安静时仍会记录提醒，但不会发出声音', onboardVoiceTip: '下一步会试听你电脑上的系统语音，并确认音量是否合适。', onboardVoiceTip3: '语音文本只交给系统 TTS，不会上传到服务器。',
    skip: '暂时跳过，稍后设置', continue: '继续', back: '上一步', finish: '开始使用时语', onboardTestVoice: '试听声音', onboardCapabilitiesTitle: '请确认这些能力边界',
    onboardCapabilitySchedule: '浏览器启动、唤醒和时间变化后会自动重新校准；错过超过 2 分钟不补播。', onboardCapabilityClosed: '浏览器关闭或电脑睡眠期间不会触发，不适合紧急闹钟。', onboardCapabilityVolume: '音量受 Web Speech API 限制，最大为 100%。',
    onboardNotifyPermission: '系统通知权限由 Chrome 管理，可在浏览器设置中随时关闭。', onboardFinishHint: '完成后会按你的设置开始周期报时，可随时暂停或修改。', onboardSponsorLabel: '赞助推荐 · 菜鸟集运优惠码', onboardFirstRunNote: '首次安装引导 · 所有设置仅保存在本机',
    periodicTitle: '时语报时', reminderDefaultTitle: '时语提醒', testAnnouncementTitle: '时语 · 立即播报测试', testAnnouncementText: '现在是 {time}，时语工作正常。', notifyDone: '完成', notifySnooze: '稍后 {minutes} 分钟',
    defaultReminderMessage: '现在是 {time}，别忘了你的提醒。', invalidToneText: '现在是 {time}。', noChannelsSelected: '未选择任何播报渠道', quietSkippedReason: '处于{reason}，将于 {time} 自动恢复',
    reasonMute: '临时静音', reasonQuietHours: '固定安静时段', reasonMuteQuiet: '临时静音与固定安静时段', voiceFailed: '语音失败', toneFailed: '提示音失败', notifyFailed: '通知失败', notificationPermissionDenied: 'Chrome 通知权限未开启',
    offscreenUnavailable: '无法启动后台音频环境', voiceUnsupported: '系统不支持 Web Speech API', voiceNoVoice: '未找到可用系统语音', voicesEmpty: '暂未检测到声音，请点击重新扫描',
    toastSaved: '设置已保存', toastFailed: '保存失败，请重试', toastReset: '已恢复默认设置', toastExport: 'JSON 备份已导出', toastImport: '备份已导入', toastMuted: '已静音至 {time}', toastRecovered: '已提前恢复',
    toastAnnounced: '播报测试已完成', toastAnnounceFailed: '播报测试全部失败，请查看诊断记录', toastHistoryCleared: '诊断记录已清空', testCompletedTitle: '测试完成', testSkippedQuiet: '当前处于静音状态，测试播报已跳过',
    notification: '通知', voice: '语音', tone: '提示音', outcomes: '结果', triggerKindSchedule: '周期报时', triggerKindReminder: '自定义提醒', triggerKindSnooze: '稍后提醒', triggerKindTest: '测试播报',
    unsavedTitle: '未保存的更改', unsavedMessage: '当前页面有未保存的修改。离开后将丢失这些更改。', discardChanges: '放弃更改', keepEditing: '继续编辑',
    reminderDeleted: '提醒已删除', errorReminderTitle: '请填写提醒名称', errorReminderMessage: '请填写提醒内容', errorReminderTime: '请至少添加一个有效时间', errorReminderWeekday: '请至少选择一个星期', errorReminderDate: '请选择有效日期', errorReminderInterval: '请输入 1–720 的整数', errorReminderChannels: '请至少选择一种提醒方式', reminderSaved: '提醒已保存',
    historyExpand: '展开全部记录', historyCollapse: '收起记录', onboardEntry: '首次引导尚未完成', onboardCta: '打开首次引导'
  };

  const en = {
    appName: 'Talking Clock & Reminders – TickTalk', appInitial: 'T', appDisplay: 'TickTalk', sponsorBadge: 'Sponsor', sponsorTitle: 'Cainiao shipping coupons', sponsorShort: 'Cainiao',
    sponsorDisclosure: 'Opens an independent website only when you click. No host permission is requested, no background access is made, and no data is sent.', sponsorPopupText: 'Sponsor · View Cainiao shipping coupons', sponsorSidebarTitle: 'Sponsor',
    sponsorSidebarDesc: 'Enjoying TickTalk? You can support development through this clearly labelled sponsor link.', sponsorCta: 'View coupons',
    save: 'Save', saveChanges: 'Save changes', saved: 'Saved', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', close: 'Close', confirm: 'Confirm', enabled: 'Enabled', disabled: 'Disabled', all: 'All', today: 'Today', next: 'Next', more: 'More', loading: 'Loading…',
    running: 'Running', muted: 'Muted', runningShort: 'Healthy', attention: 'Needs attention', now: 'Now', nextChime: 'Next chime', nextEvent: 'Next reminder', remaining: 'Remaining', noNext: 'Nothing scheduled', scheduleOff: 'Interval chimes are off',
    nextReminder: 'Next reminder', noReminders: 'No custom reminders yet', viewAll: 'View all', manageQuiet: 'Manage quiet rules', speakNow: 'Speak now', mute1h: 'Mute 1 hour', recoverNow: 'Unmute now', extend1h: 'Mute another hour',
    voiceOk: 'Voice ready', voiceFallback: 'Voice fallback on', notifyOn: 'Notifications on', notifyOff: 'Notifications off', localOnly: 'Local only', todayReminders: 'Today’s reminders', pendingCount: '{count} pending',
    noTodayTitle: 'Nothing left for today', noTodayDesc: 'Interval chimes still follow your schedule, or you can add a reminder.', sponsorPopupLabel: 'Sponsor · Cainiao shipping coupons', muteRecovery: 'Muted. Auto-recovers at {time}',
    mutedQuietPlus: 'Muted. Auto-recovers at {time} (includes quiet hours)', quietNow: 'Quiet hours active. Auto-recovers at {time}', quietDuring: 'No speech or notifications while muted', nextRestore: 'Next auto-recovery: {time}', statusAlwaysVisible: 'State always visible',
    skippedDuringMute: '{count} reminder(s) will be skipped and logged while muted', quietRuleTitle: 'Scheduled quiet hours', quietRuleSummary: '{start}–{end}{weekend}', weekendAllDayShort: ' · all weekend',
    navOverview: 'Overview', navSchedule: 'Interval chimes', navReminders: 'Reminders', navVoice: 'Voice & sound', navQuiet: 'Quiet & mute', navDisplay: 'Clock & display', navData: 'Data & diagnostics', navCaption: 'SETTINGS',
    sidebarLocalTitle: 'Running locally offline', sidebarLocalDesc: 'Reminders, history, and settings stay on this device. Nothing is collected.', sidebarZeroTrack: 'Zero tracking', sidebarLocalStore: 'Local storage', sidebarVersion: 'TickTalk · v{version}',
    overviewTitle: 'Overview', overviewSubtitle: '{date} · {period} · {status}', overviewAllNormal: 'All reminders are running normally', overviewNeedsAttention: '{count} item(s) need attention', testReminder: 'Test reminder', nextPeriodic: 'Next interval chime',
    lastFire: 'Last chime {time} · {outcome}', lastFireNone: 'No chime history yet', intervalEvery: 'Every {count} min', channelVoice: 'Voice', channelTone: 'Tone', channelNotify: 'Notification', channelsNone: 'No output channel selected',
    statusTitle: 'Running status', allGood: 'All good', statusScheduler: 'Scheduler', statusSchedulerOk: 'Next trigger calibrated · checked {time}', statusSchedulerOff: 'Interval chimes are disabled', statusVoice: 'Voice engine', statusVoiceReady: 'System TTS ready, with automatic fallback',
    statusNotify: 'System notifications', statusNotifyOk: 'Chrome notification permission is enabled', statusNotifyDenied: 'Notifications are off; voice and tone still work', statusQuiet: 'Quiet mode', statusQuietIdle: 'Not muted · next quiet period {time}', statusQuietActive: 'Muted · auto-recovers at {time}', statusStandby: 'Standby',
    recentBroadcasts: 'Last {count} broadcasts', recentSuccess: '{ok} / {total} succeeded', viewDiagnostics: 'View diagnostics', todayRemindersTitle: 'Today’s reminders', todayMeta: '{count} items · sorted by time', noTodayTitle: 'No reminders today', noTodayDesc: 'Add your first one in Custom reminders.',
    quietCardTitle: 'Need a little quiet?', quietCardDesc: 'Mute once and recover automatically', mute30: '30 minutes', mute1hShort: '1 hour', muteMorning: 'Until morning', muteMorningHint: 'Recover at 08:00', untilAt: 'Until {time}',
    fixedQuietHours: 'Scheduled quiet hours', quietScheduleSummary: 'Daily {start}–{end}', active: 'On', inactive: 'Off',
    scheduleTitle: 'Interval chimes', scheduleSubtitle: 'Driven by wall-clock time and recalibrated after startup, wake, or clock changes', timeRules: 'Timing rules', nextAt: 'Next: {time} · in {countdown}', nextAtNone: 'Next: current rules will not trigger',
    frequency: 'Frequency', frequencyHelp: 'Any minute value, including every minute', custom: 'Custom', intervalHint: 'Enter any integer from 1 to 720', alignment: 'Alignment', alignmentHelp: 'Prevents drift after reloads', alignClock: 'Align to the clock', alignClockDesc: '{example}',
    alignFromNow: 'From enable time', alignFromNowDesc: 'Repeat every {count} minutes', activeDays: 'Active days', selectedDays: '{count} days selected', activeWindow: 'Active window', outsideSkipped: 'Outside hours are skipped', allDayWindow: '24 hours every day',
    protectionTitle: 'Reliability protection enabled', protectionDesc: 'No catch-up after 2 minutes · deduplicated · each event fires once', messageTitle: 'Spoken content', messageHelp: 'Save to hear the updated preview', onlyTime: 'Time only', timeAndPhrase: 'Time + phrase',
    templateHelp: 'Variables: {time}, {period}, {date}, {weekday}', channelsTitle: 'Output channels', channelsHelp: 'Independent channels; one failure does not block the others', voiceChannel: 'Spoken voice', voiceChannelDesc: 'System TTS', toneChannel: 'Tone', toneChannelDesc: 'Soft bell',
    notifyChannel: 'System notification', notifyChannelDesc: 'Done / snooze actions', respectQuietTitle: 'Respect quiet hours and temporary mute', respectQuietDesc: 'When muted, log the skip without sound or notification', fallbackTitle: 'Fallback if voice fails', fallbackDesc: 'Retry once → play tone → send system notification', previewTitle: 'Chime preview', testVoice: 'Test voice',
    remindersTitle: 'Custom reminders', remindersSubtitle: '{enabled} enabled · {total} total · {next}', remindersNextMeta: 'Next {time} ({relative})', remindersNoNext: 'No upcoming reminder', import: 'Import', newReminder: 'New reminder', filterAll: 'All', filterToday: 'Today', filterEnabled: 'Enabled', filterDisabled: 'Disabled', searchPlaceholder: 'Search reminders', laterSection: 'Tomorrow & later',
    noRemindersTitle: 'No custom reminders yet', noRemindersDesc: 'Water breaks, movement nudges, or one-off tasks all live here.', createFirstReminder: 'Create the first reminder', editorCreate: 'New reminder', editorEdit: 'Edit reminder', reminderName: 'Reminder name', reminderNamePlaceholder: 'e.g. Drink some water',
    repeat: 'Repeat', repeatHelp: 'Calculated in your local timezone', repeatOnce: 'Once', repeatDaily: 'Daily', repeatWeekdays: 'Weekdays', repeatWeekly: 'Weekly', repeatInterval: 'Interval', dateLabel: 'Date', weekdaysLabel: 'Days', intervalNMinutes: 'Minutes between reminders', windowStart: 'Start time', windowEnd: 'End time',
    reminderTimes: 'Reminder times', addTime: 'Add time', reminderMessage: 'Message', reminderMessageHelp: 'Supports {time}, {date}, {weekday}', reminderMessagePlaceholder: 'Stand up, stretch, and look into the distance.', snoozeLabel: 'Snooze', snoozeHelp: 'Available from notification buttons', allowQuietTitle: 'Ring during quiet hours',
    allowQuietDesc: 'For important reminders only; off by default', colorLabel: 'Accent colour', saveReminder: 'Save reminder', deleteReminder: 'Delete reminder', confirmDeleteReminder: 'Delete “{title}”?', statusDone: 'Done', statusUpcoming: 'Upcoming', reminderKindOnce: 'One time', reminderKindDaily: 'Daily', reminderKindWeekdays: 'Monday–Friday', reminderKindWeekly: 'Every {weekdays}', reminderKindInterval: 'Every {count} min',
    noSearchResults: 'No matching reminders', selectReminderHint: 'Select a reminder on the left or create a new one.',
    voiceTitle: 'Voice & sound', voiceSubtitle: 'Uses system voices on this device; failures fall back and stay visible in diagnostics', voiceEngineTitle: 'System voice engine', voiceSelect: 'Voice', voiceSelectHint: 'Voices are supplied by Chrome and your operating system', voiceAuto: 'Auto-select a matching Chinese/English voice', voiceUnavailable: 'No system voice detected. Tone and notifications still work.', voiceReload: 'Rescan voices',
    voiceRate: 'Rate', voicePitch: 'Pitch', voiceVolume: 'Volume', voiceVolumeNote: 'Maximum volume is 100%, following the Web Speech API limit.', testPhrase: 'Test phrase', testPhraseDefault: 'It is 10:30. Stand up, stretch, and look into the distance.', testVoiceNow: 'Play test', voiceTestOk: 'Voice preview started', voiceTestFailed: 'Voice preview failed. Check system voices or try again.', voicePrivacyNote: 'Text goes only to the local system TTS; it is never sent to a TickTalk server.',
    quietTitle: 'Quiet & mute', quietSubtitle: 'Every muted state shows why it is quiet and when it will recover', tempMute: 'Temporary mute', tempMuteDesc: 'Pick a duration or enter custom minutes.', quietCurrentStatus: 'Current status', quietStatusActive: 'Muted until {time}', quietStatusIdle: 'Not muted; reminders can play normally', customMinutes: 'Custom minutes', applyMute: 'Apply mute',
    fixedQuiet: 'Scheduled quiet hours', fixedQuietDesc: 'Supports windows that cross midnight.', quietStart: 'Start time', quietEnd: 'End time', quietDays: 'Active days', weekendAllDay: 'Quiet all weekend', weekendAllDayDesc: 'Covers Saturday and Sunday and recovers Monday at 00:00', crossMidnightHint: 'If the end time is earlier than the start time, the window crosses midnight.',
    quietSkipExplain: 'During quiet time, non-overriding chimes are skipped and always written to diagnostics.', quietRecoveryNote: 'Recover now only clears temporary mute; scheduled quiet hours stay active.', quietSaved: 'Quiet settings saved', quietApplied: 'Muted until {time}', quietRecovered: 'Unmuted',
    displayTitle: 'Clock & display', displaySubtitle: 'Adjust time format, seconds, and language; popup updates immediately', timeFormat: 'Time format', h24: '24-hour', h12: '12-hour', showSeconds: 'Show seconds', showSecondsDesc: 'Display live seconds in the popup clock.', showDate: 'Show date and weekday', showDateDesc: 'Display the date below the popup clock.', language: 'Interface language', langAuto: 'Follow browser', langZh: '简体中文', langEn: 'English', displayPreview: 'Preview', displaySaved: 'Display settings saved',
    dataTitle: 'Data & diagnostics', dataSubtitle: 'Local-first: import, export, reset, and recent trigger records live here', localFirstTitle: 'Data stays on this device', localFirstDesc: 'No account, analytics, server, or remote code. Sync is never silent.', exportData: 'Export JSON backup', exportDesc: 'Exports settings, reminders, history, and completions without mute or notification state.', importData: 'Import JSON backup', importDesc: 'Importing replaces settings and reminders, then recalibrates the next trigger.',
    importSuccess: 'Backup imported and recalibrated', importError: 'Could not read this file. Choose a JSON backup exported by TickTalk.', clearHistory: 'Clear diagnostics', clearHistoryConfirm: 'Clear every trigger and diagnostic record?', clearHistoryDone: 'Diagnostics cleared', resetDefaults: 'Reset to defaults', resetConfirm: 'Reset all settings, reminders, and history to defaults?', resetSuccess: 'Defaults restored',
    diagnosticsTitle: 'Diagnostic records', diagnosticsHelp: 'Latest {count}; fallbacks, failures, and quiet skips stay visible.', noHistory: 'No trigger records yet. Save settings or press “Speak now” to see one here.', outcomeSuccess: 'Succeeded', outcomeFallback: 'Fallback used', outcomeSkippedQuiet: 'Skipped quiet', outcomeMissed: 'Missed', outcomeFailed: 'Failed', outcomeSkippedChannels: 'No channels', outcomeCompleted: 'Completed',
    historyVoice: 'Voice', historyTone: 'Tone', historyNotify: 'Notification', historyAttempts: '{count} attempts', privacyTitle: 'Permissions & privacy', privacyLocal: 'alarms: wall-clock calibration and triggers', privacyStorage: 'storage: local settings, reminders, and history', privacyNotify: 'notifications: system notifications and snooze buttons', privacyOffscreen: 'offscreen: background system voice and tone playback', privacyHosts: 'No website host permissions and no page access.', privacySponsor: '“Cainiao shipping coupons” is a clearly labelled optional sponsor link that opens an independent site only when clicked.',
    onboardKicker: 'WELCOME TO TICKTALK', onboardHeadline1: 'Time, with a', onboardHeadline2: 'gentle nudge.', onboardIntro: 'Not another alarm — a reliable, restrained time assistant that always tells you what happened.', onboardFeature1: 'Interval chimes, precise to the minute', onboardFeature2: 'Quiet hours and mute with visible recovery', onboardFeature3: 'Automatic voice fallback, never silent failure', onboardFeature4: 'Runs locally offline with zero data collection',
    onboardBoundary: 'Cannot fire while Chrome is closed or the computer is asleep. Not for emergency alarms.', stepCount: 'Step {current} of {total}', onboardStep1Title: 'Find your rhythm', onboardStep1Desc: 'Takes about a minute. Everything can be changed later in settings.', onboardStep2Title: 'Leave room for quiet', onboardStep2Desc: 'Quiet hours and temporary mute always show a recovery time and log skips.', onboardStep3Title: 'Hear it, then confirm limits', onboardStep3Desc: 'Choose a system voice and test it. If voice fails, TickTalk falls back to tone and notifications.', onboardInterface: 'Interface & time', onboardCadence: 'How often should it chime?', onboardCadenceHelp: 'Nothing plays before you confirm', cadence15Desc: 'Light nudge', cadence30Desc: 'Recommended', cadence60Desc: 'Each hour', cadenceCustomDesc: 'Any N minutes', onboardCustomInterval: 'Custom minutes', onboardQuietTitle: 'Night quiet hours', onboardQuietDesc: 'Reminders are logged without sound during quiet hours', onboardVoiceTip: 'Next you will test the system voice on this computer and confirm the volume.', onboardVoiceTip3: 'Text goes only to local system TTS and is never uploaded.', skip: 'Skip for now', continue: 'Continue', back: 'Back', finish: 'Start TickTalk', onboardTestVoice: 'Test voice', onboardCapabilitiesTitle: 'Please note these limits', onboardCapabilitySchedule: 'Recalibrates after startup, wake, or clock changes; misses over 2 minutes are not replayed.', onboardCapabilityClosed: 'Cannot fire while Chrome is closed or the computer is asleep. Not for urgent alarms.', onboardCapabilityVolume: 'Volume follows the Web Speech API limit of 100%.', onboardNotifyPermission: 'Chrome manages notification permission; you can disable it at any time.', onboardFinishHint: 'TickTalk will start with your cadence and can be paused or edited at any time.', onboardSponsorLabel: 'Sponsor · Cainiao shipping coupons', onboardFirstRunNote: 'First-run onboarding · settings stay on this device',
    periodicTitle: 'TickTalk chime', reminderDefaultTitle: 'TickTalk reminder', testAnnouncementTitle: 'TickTalk · Speak-now test', testAnnouncementText: 'It is {time}. TickTalk is working.', notifyDone: 'Done', notifySnooze: 'Snooze {minutes} min', defaultReminderMessage: 'It is {time}. Here is your reminder.', invalidToneText: 'It is {time}.', noChannelsSelected: 'No output channel selected', quietSkippedReason: 'Quiet: {reason}; recovers at {time}', reasonMute: 'temporary mute', reasonQuietHours: 'scheduled quiet hours', reasonMuteQuiet: 'temporary mute and quiet hours',
    voiceFailed: 'Voice failed', toneFailed: 'Tone failed', notifyFailed: 'Notification failed', notificationPermissionDenied: 'Chrome notification permission is off', offscreenUnavailable: 'Could not start the background audio context', voiceUnsupported: 'Web Speech API is not supported', voiceNoVoice: 'No system voice available', voicesEmpty: 'No voices detected yet. Click rescan.',
    toastSaved: 'Settings saved', toastFailed: 'Could not save. Try again.', toastReset: 'Defaults restored', toastExport: 'JSON backup exported', toastImport: 'Backup imported', toastMuted: 'Muted until {time}', toastRecovered: 'Unmuted', toastAnnounced: 'Test broadcast finished', toastAnnounceFailed: 'All test channels failed. Check diagnostics.', toastHistoryCleared: 'Diagnostics cleared', testCompletedTitle: 'Test finished', testSkippedQuiet: 'Currently muted, so the test broadcast was skipped', notification: 'Notification', voice: 'Voice', tone: 'Tone', outcomes: 'Result', triggerKindSchedule: 'Interval chime', triggerKindReminder: 'Reminder', triggerKindSnooze: 'Snooze', triggerKindTest: 'Test broadcast',
    unsavedTitle: 'Unsaved changes', unsavedMessage: 'You have unsaved changes. Leaving now will discard them.', discardChanges: 'Discard changes', keepEditing: 'Keep editing',
    reminderDeleted: 'Reminder deleted', errorReminderTitle: 'Enter a reminder name', errorReminderMessage: 'Enter a reminder message', errorReminderTime: 'Add at least one valid time', errorReminderWeekday: 'Select at least one weekday', errorReminderDate: 'Choose a valid date', errorReminderInterval: 'Enter an integer from 1 to 720', errorReminderChannels: 'Select at least one channel', reminderSaved: 'Reminder saved',
    historyExpand: 'Show all records', historyCollapse: 'Collapse records', onboardEntry: 'First-run setup is incomplete', onboardCta: 'Open onboarding'
  };

  const dictionaries = Object.freeze({ zh_CN: Object.freeze(zh), en: Object.freeze(en) });

  function resolveLocale(languageSetting, navigatorLanguage, chromeLanguage) {
    if (languageSetting === 'en' || languageSetting === 'zh_CN') return languageSetting;
    const candidate = String(chromeLanguage || navigatorLanguage || 'zh-CN').toLowerCase();
    return candidate.startsWith('zh') ? 'zh_CN' : 'en';
  }

  function interpolate(template, vars) {
    if (!vars) return template;
    return String(template).replace(/\{([A-Za-z0-9_]+)\}/g, function replace(match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }

  function translate(locale, key, vars) {
    const active = dictionaries[locale] || dictionaries.zh_CN;
    const template = Object.prototype.hasOwnProperty.call(active, key)
      ? active[key]
      : Object.prototype.hasOwnProperty.call(zh, key)
        ? zh[key]
        : key;
    return interpolate(template, vars);
  }

  function applyI18n(documentRef, locale) {
    if (!documentRef) return;
    documentRef.documentElement.lang = locale === 'zh_CN' ? 'zh-CN' : 'en';
    for (const node of documentRef.querySelectorAll('[data-i18n]')) node.textContent = translate(locale, node.getAttribute('data-i18n'));
    for (const node of documentRef.querySelectorAll('[data-i18n-placeholder]')) node.setAttribute('placeholder', translate(locale, node.getAttribute('data-i18n-placeholder')));
    for (const node of documentRef.querySelectorAll('[data-i18n-title]')) node.setAttribute('title', translate(locale, node.getAttribute('data-i18n-title')));
  }

  const api = Object.freeze({ dictionaries, resolveLocale, interpolate, translate, applyI18n });
  root.TickTalk = root.TickTalk || {};
  root.TickTalk.I18n = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
