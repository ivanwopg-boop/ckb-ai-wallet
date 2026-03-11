# NeuroWallet Pro

**首个面向 AI Agent 的自进化经济钱包**

CKB AI Agent Hackathon 参赛作品

## 🎯 项目定位

为 AI Agent 提供完整的 CKB 链上资产管理能力，支持：
- 💰 余额查询
- ✍️ 消息签名  
- 🔄 CKB 转账
- ⚡ Fiber PTLC 支付通道 (开发中)
- 🧠 自然语言交互

## 🛠️ 技术栈

- Node.js + @ckb-ccc/shell
- CKB AI MCP Server
- Fiber Network (PTLC)

## 📡 API

| 端点 | 方法 | 功能 |
|------|------|------|
| /health | GET | 健康检查 |
| /balance | GET | 余额查询 |
| /network-info | GET | 网络信息 |
| /transfer | POST | CKB 转账 |
| /sign/sign-message | POST | 消息签名 |
| /network/switch | POST | 网络切换 |
| /fiber/status | GET | Fiber 状态 |

## 🚀 快速开始

```bash
# 安装依赖
npm install @ckb-ccc/shell

# 启动服务
node signer.cjs

# 测试
curl http://localhost:18799/balance
```

## 📋 提交清单

- [x] 项目代码
- [x] README 文档
- [x] CKB 测试网部署
- [x] 功能演示

## 🔗 相关链接

- CKB 测试网: https://testnet.ckb.dev
- 水龙头: https://faucet.nervos.org/
- CKB AI MCP: https://ckb-ai.ckbdev.com/
- Fiber: https://github.com/nervosnetwork/fiber

## 📝 参赛信息

- 赛事: Claw & Order: CKB AI Agent Hackathon
- 时长: 2周 (2026.03.11 - 2026.03.25)
- 奖金池: $10,000
