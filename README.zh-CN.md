![Mibly — Apple Health for AI Agents](mibly-github.png)
[English](README.md) · **简体中文** · [日本語](README.ja.md)

[![Download on the App Store](https://img.shields.io/badge/App_Store-Mibly-0D96F6?logo=apple&logoColor=white)](https://apps.apple.com/us/app/mibly-health-data-for-ai/id6812404098)
[![Release](https://img.shields.io/github/v/release/littlenew117/mibly-apple-health-mcp)](https://github.com/littlenew117/mibly-apple-health-mcp/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/littlenew117/mibly-apple-health-mcp/ci.yml?branch=main&label=CI)](https://github.com/littlenew117/mibly-apple-health-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-server-6E56CF)](https://modelcontextprotocol.io)
[![Website](https://img.shields.io/badge/website-mibly.app-black)](https://mibly.app)
[![mibly-apple-health-mcp MCP server – quality and maintenance score on Glama](https://glama.ai/mcp/servers/littlenew117/mibly-apple-health-mcp/badges/score.svg)](https://glama.ai/mcp/servers/littlenew117/mibly-apple-health-mcp)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/littlenew117/mibly-apple-health-mcp)
[![Listed on MCP Collection](https://mcpcollection.com/badge/mibly.svg)](https://mcpcollection.com/server/mibly)

> 以英文版 [README.md](README.md) 为准。

# Apple Health MCP — Mibly Receiver

一个开源的 **Apple Health MCP 服务**,为你的 Personal Agent 而做:把你的 Apple Health(HealthKit)数据——睡眠、步数、心率、HRV、运动、体重、体脂等——接入你正在用的 Agent。

**支持:** OpenClaw · Hermes Agent · Claude · 你自己搭建的 bot——也支持 Claude Code、Codex、Cursor、Gemini CLI、GitHub Copilot 等编程类 Agent。只要支持 MCP 即可。

**Local 模式:你的数据不会经过 Mibly 的服务器。** 无需账号、无云端、无遥测。数据加密存放在你自己掌控的机器上,而本仓库就是实现这一点的代码。

## 最快上手方式

1. **在 iPhone 上下载 Mibly** → [App Store](https://apps.apple.com/us/app/mibly-health-data-for-ai/id6812404098)
2. **复制安装提示词**:在 Mibly App 里(连接设置 →「复制,发给 Agent」)复制,然后粘贴给你的 Agent。

Agent 会替你搭好 Receiver 和 MCP 服务。无需克隆、无需构建、无需手写配置文件。

## 为什么需要 iPhone App?

Apple Health 数据只能通过 HealthKit 在原生 iOS App 内读取,没有网页 API。Mibly 负责 HealthKit 这一侧——权限、后台同步和数据格式化——所以你不需要 Apple 开发者账号,也不需要 Xcode。

## 这个仓库是什么

这是你的 Agent 所安装的 Receiver 的参考实现。放在这里是为了让你可以:

- **审查**你的机器上到底运行了什么、数据去了哪里
- **自定义**它(如果你愿意)

使用 Mibly 并不需要这份代码,推荐的方式是上面的安装提示词。

## 数据去了哪里?

| 问题 | 回答 |
|---|---|
| 健康数据存在哪里? | 只存在 `~/.mibly/data.enc`。AES-256-GCM,密钥 = scrypt(配对 token, 随机 salt)。 |
| 服务会主动发起对外网络请求吗? | 不会。它只监听。没有遥测,没有更新检查。 |
| 谁能通过网络读取? | 持有配对 token 的人。所有路由都要求 `Authorization: Bearer <token>`。 |
| 保留多久? | 365 天历史。每种类型只有"最新一条"会保留得更久。 |
| 传输过程加密吗? | **不加密。** Local 模式是为家庭或办公室局域网设计的:iPhone 和 Receiver 在同一个 Wi-Fi 下,使用明文 HTTP 通信。不要把端口暴露到公网。 |

你可以自己验证。下面的命令应该没有任何输出:

```sh
grep -rnE "fetch\(|https?\.request|axios|net\.connect|XMLHttpRequest" src
```

通信协议(接口、数据格式、存储格式)见 [PROTOCOL.md](PROTOCOL.md),威胁模型见 [SECURITY.md](SECURITY.md)(均为英文)。

## 自己运行

需要 Node.js 18+。

```sh
npm ci
npm run build
MIBLY_TOKEN=<token from the Mibly app> npm start
```

首次运行时,token 会保存到 `~/.mibly/config.json`(权限 0600),之后重启不再需要环境变量。启动时 Receiver 会打印可用的地址,例如 `Target Host to enter in Mibly: 192.168.1.24:7345 (en0)`。把它填到 App 的"目标主机"(Target Host)一栏即可(只填 `IP:端口`,不要 `http://`,不要路径);如果列出了多个地址,选你的 Wi-Fi/局域网那一个。

| 变量 | 含义 | 默认值 |
|---|---|---|
| `MIBLY_TOKEN` | 来自 App 的配对 token | 已保存的配置 |
| `MIBLY_HOST` | 监听地址 `host:port` | `0.0.0.0:7345` |

MCP 客户端通过 HTTP 连接 `http://<ip>:7345/mcp`,并带上请求头 `Authorization: Bearer <token>`。对于以 stdio 方式启动 MCP 服务的 Agent,加上 `--stdio`(日志输出到 stderr)。

如果你在 App 里重新生成了 token,请用新的 `MIBLY_TOKEN` 重启。旧的加密数据无法用新密钥解密,所以 Receiver 会从空库开始。

代码地图:`src/index.ts`(路由)· `src/auth.ts`(token 校验)· `src/config.ts`(`~/.mibly/config.json`)· `src/ingest.ts`(校验)· `src/store.ts`(加密、保留、查询)· `src/mcp.ts`(三个工具——`send_sketch` 在这里永远返回拒绝，见 `sketch.ts`；只是为了让 Agent 调用工具的代码不用区分本地/云端，跟 Mibly Pro 云端专属的手表涂鸦功能保持对称）。运行测试:`npm test`。

## 开机自动启动

重启电脑后,Receiver 应该能自己恢复运行。请把示例里的路径(Linux 上还有用户名)换成你自己的;token 已经保存在 `~/.mibly/config.json`,不需要再设环境变量。

**macOS(launchd)**——`~/Library/LaunchAgents/com.mibly.receiver.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.mibly.receiver</string>
  <key>ProgramArguments</key><array>
    <string>/usr/local/bin/node</string>
    <string>/Users/you/mibly-apple-health-mcp/dist/index.js</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
</dict></plist>
```

```sh
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.mibly.receiver.plist
```

**Linux(systemd)**——`/etc/systemd/system/mibly-receiver.service`:

```ini
[Unit]
Description=Mibly receiver
After=network-online.target
Wants=network-online.target

[Service]
User=you
ExecStart=/usr/bin/node /home/you/mibly-apple-health-mcp/dist/index.js
Restart=always

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl enable --now mibly-receiver
```

重启电脑后,用 `/status` 确认服务已经回来(IP 用 Receiver 启动时打印的那个):

```sh
curl -H "Authorization: Bearer <token>" http://<ip>:7345/status
```

返回的 JSON 里有 `version` 和 `lastPushAt`,就说明它在运行。

## 从旧版升级

原地升级,不要另外再搭一个 Receiver。

1. 拉取新代码,执行 `npm ci && npm run build`,然后重启服务。
2. **保留 token 和数据。**不要删除 `~/.mibly`,也不要更换 token;换了 token 会从空库开始。
3. 旧的 `heartRate` 记录(没有 `heartRateSummary` 的单次读数)会在启动时被删除,因为 `heartRate` 现在是按小时汇总。其他数据全部保留。
4. 检查 `GET /status`:应该能看到新的 `version` 和 `capabilities`。

**运动详情(Receiver 1.4.0 起)。**Mibly 1.2.4 及以上可以为每次运动带上类型、活动卡路里、距离和平均/最大心率(`workoutDetails`)。App 只会发给在 `capabilities` 里声明了 `workoutDetails` 的 Receiver,所以升级到 1.4.0 才能收到;在此之前运动仍然正常同步,只有时长。缺少某个字段表示无数据或未授权,不是 0(比如瑜伽没有距离)。详见 [PROTOCOL.md](PROTOCOL.md)。

Mibly App 的新功能需要对应版本的 Receiver;旧版 App 配新版 Receiver 仍然可以正常使用。

## Local 与 Cloud

| | Local(免费) | Cloud(Pro) |
|---|---|---|
| 数据路径 | iPhone → 你自己掌控的 Agent 环境 | iPhone → Mibly Cloud → 你的 Agent |
| 跨设备远程访问 | — | ✓ |
| 多个 Agent 共用同一份数据 | — | ✓ |
| 经期数据 | 可用(默认关闭) | 永不上传 |

本仓库只涵盖 Local。你可以选择共享哪些数据类型,并随时关闭其中任何一种。

## 指南与相关页面

- [Mibly 官网](https://mibly.app/zh/)与[版本更新记录](https://mibly.app/zh/updates/)
- [Apple Health MCP 指南（英文）](https://mibly.app/apple-health-mcp/) — 了解 Mibly 如何将 Apple Health 接入支持 MCP 的 AI Agent
- [将 Apple Health 接入 Claude（英文）](https://mibly.app/claude-apple-health/) — Claude 与 Claude Code 接入指南
- [用 AI 分析 Apple Health 运动详情（英文）](https://mibly.app/ai-workout-analysis/) — 查看活动卡路里、距离与心率分析及开箱即用 Prompt
- [Apple Health MCP 方案对比（英文）](https://mibly.app/compare/) — Mibly 与其他 Apple Health MCP 及导出工具对比
- [常见问题 FAQ（英文）](https://mibly.app/faq/)

## 说明

- Mibly 不做诊断,也不做医疗决策。它只是让你的 Agent 访问你选择共享的数据。
- 本仓库的 Issue 仅用于 Receiver 代码。App 相关支持请见 [mibly.app](https://mibly.app/)。
- 隐私政策:https://mibly.app/privacy/

## 许可证

MIT
