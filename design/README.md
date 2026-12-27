# 时语 TickTalk · 设计稿

> 品牌名与视觉方向为暂定方案，正式开发前需再次核查商标、商店重名与第三方权利。

## 产品定位

**不会悄悄失灵的时间提醒助手** —— 让时间，轻轻提醒你。

针对原「报时时钟」评论中高频出现的“突然不响了、不知道是否静音、间隔不灵活、语音失败后无反馈”等问题，增强版把可靠性、状态透明与提醒闭环放在功能数量之前。本设计为 clean-room 原创方案，未复用原产品图标、截图、文案或代码。

## 设计图

| 文件 | 内容 | 尺寸 |
| --- | --- | --- |
| `exports/00-core-board.png` | 核心界面总设计板：概览面板、运行中/静音中弹窗、设计原则、状态表达 | 2560 × 1740 |
| `exports/01-flows-board.png` | 页面流程总设计板：周期报时、自定义提醒、首次安装引导、6 条落地原则 | 2560 × 2040 |
| `exports/popup-active@2x.png` | 扩展弹窗：运行中 | 840 × 1280 |
| `exports/popup-quiet@2x.png` | 扩展弹窗：临时静音中 | 840 × 1280 |
| `exports/options-dashboard@2x.png` | 设置页：概览 | 2880 × 1840 |
| `exports/options-schedule@2x.png` | 设置页：周期报时 | 2880 × 1840 |
| `exports/options-reminders@2x.png` | 设置页：自定义提醒 | 2880 × 1840 |
| `exports/onboarding@2x.png` | 首次安装引导 | 2560 × 1640 |

## 视觉系统

- **森绿** `#196C56`：主要操作、运行中与可靠感
- **深林** `#104D3D`：引导页与高对比信息区
- **米纸** `#F0ECE2`：温暖、低干扰的背景
- **暖白** `#FFFDF8`：卡片与内容承载面
- **杏橙** `#F38A58`：需要注意但不危险的状态
- **麦金** `#EFC75C`：强调与装饰
- **墨黑** `#17231D`：正文与高优先级信息
- 中文：微软雅黑；数字与英文展示：Bahnschrift

## 关键交互规则

1. 弹窗首屏先回答“是否运行、是否静音、下次何时提醒”，配置入口放在其后。
2. 临时静音必须显示原因与自动恢复时间，不能只留下一个静音图标。
3. 支持任意 N 分钟周期与显式起止时间，不局限于固定预设。
4. 语音、系统通知与提示音彼此解耦；语音失败时自动回退，并留下可见记录。
5. 提醒支持“完成 / 稍后提醒”，弹窗与通知状态保持同步。
6. 使用墙钟时间与持久化 `nextFireAt`；启动、唤醒、时区和系统时间变化后重新校准。
7. 本地存储优先；跨设备同步与 JSON 导入导出必须是显式选择。
8. 不承诺浏览器关闭或电脑睡眠期间触发，也不承诺突破 Web Speech API 的最大音量限制。

## 源文件与复现

- 总设计板入口：`board-core.html`、`board-flows.html`
- 单页入口：`mockup.html`（通过页面状态驱动不同界面）
- 样式：`base.css`、`options.css`、`options-pages.css`、`onboarding-board.css`、`boards.css`
- 交互 Mock 与渲染：`render.js`、`t1-popup.js` 至 `t5-onboarding.js`

```powershell
# 示例：导出 1× 总设计板
& 'C:\Program Files\Google\Chrome\Application\chrome.exe' `
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  --window-size=2560,1740 `
  --user-data-dir="$PWD\.chrome-export" `
  --screenshot="$PWD\exports\00-core-board.png" `
  "file:///$($PWD.Path.Replace('\','/'))/board-core.html"
```
