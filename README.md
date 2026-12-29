# 语音报时与定时提醒 – 时语 TickTalk

> Talking Clock & Reminders – TickTalk for Chrome

支持整点报时和自定义间隔播报，也能定时提醒你喝水、起身活动或参加会议。

时语 TickTalk 是一个原生 Chrome Manifest V3 扩展，提供任意分钟周期报时、自定义提醒、安静时段、临时静音、稍后提醒与语音失败回退。默认不申请网站访问权限，不注入网页，不加载远程代码，不收集任何数据。

## 功能

- **周期报时**：1–720 分钟任意间隔，支持整点对齐或从启用时刻开始；按星期与起止时段生效。
- **自定义提醒**：单次、每日、工作日、每周、循环；支持多个时间、模板变量 `{time}` `{period}` `{date}` `{weekday}`。
- **可靠触发**：保存下一次触发时间并以墙钟重算；浏览器启动、休眠唤醒、系统时间或时区变化后自动校准。错过超过 2 分钟不补播，事件自动去重。
- **语音与回退**：在 `offscreen` 文档中调用系统 Web Speech API；监听开始、结束与错误，带看门狗与一次重试。失败时回退为本地提示音 + 系统通知，并写入诊断。
- **勿扰与静音**：30 分钟、1 小时、到明早或自定义；固定安静时段支持跨午夜与周末全天；跳过原因可见。
- **提醒闭环**：系统通知提供“完成 / 稍后 10 分钟”；稍后提醒是独立事件，不破坏原周期。
- **本地数据**：设置、提醒、历史仅保存在 `chrome.storage.local`；支持 JSON 导入导出与恢复默认。
- **首次引导**：安装后自动打开三步引导，设置节奏、安静时段与试听语音。首次确认前周期报时保持关闭，跳过后可在设置中手动开启。

## 菜鸟集运赞助披露

弹窗底部和设置侧栏均放置明确标注的“赞助推荐 · 菜鸟集运优惠码”外链，指向：

<https://cainiao-coupons.biggemedtech.com/>

- 外链使用 `target="_blank" rel="noopener noreferrer"`；
- 仅用户主动点击时打开，不自动跳转；
- 不申请该站或其他网站的主机权限；
- 不将赞助入口伪装成主要功能。

## 本地开发

```powershell
# 生成图标（Pillow）
& 'D:\soft-dir\anaconda3\envs\py311\python.exe' scripts\generate_icons.py

# 单元测试（Node 22 内置 test runner）
node --test tests/unit/*.test.js

# 独立 Chromium 配置下的扩展端到端测试
npm.cmd ci
npx.cmd playwright install chromium
node tests/e2e/run-e2e.js

# 本地确定性 ZIP 打包（不会上传商店）
& 'D:\soft-dir\anaconda3\envs\py311\python.exe' scripts\package.py
```

在 `chrome://extensions` 打开开发者模式，加载已解压的扩展目录即可调试。

## 能力边界

- 浏览器关闭或电脑睡眠期间不能触发；本扩展不适合作为紧急闹钟。
- 系统 Web Speech API 音量最大为 1，本扩展不会承诺突破系统限制。
- 首次使用语音时，Chrome 需要用户交互后才能可靠播放；本扩展在首次引导中提供试听与权限说明。

## 许可

MIT
