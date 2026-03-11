# NeuroWallet Pro 🧠💰

**首个面向 AI Agent 的自进化经济钱包**

[![CKB AI Agent Hackathon](https://img.shields.io/badge/CKB-AI-Agent-Hackathon-$10K-brightgreen)](https://ckboost.netlify.app/)

## 🎯 项目定位

为 AI Agent 提供开箱即用的 CKB 链上资产管理能力。

## ✅ 已实现功能

| 功能 | 状态 |
|------|------|
| 余额查询 | ✅ |
| 消息签名 | ✅ |
| CKB 转账 | ✅ (测试网) |
| USDT/USDC | ✅ (UI) |
| Fiber PTLC | 🔜 路线图 |
| Perun 通道 | 🔜 路线图 |

## 🚀 快速开始

```bash
# 克隆
git clone https://github.com/ivanwopg-boop/ckb-ai-wallet.git
cd ckb-ai-wallet

# 安装
npm install

# 启动
node signer.cjs
```

## 📡 API

```bash
# 余额
curl http://localhost:18799/balance

# 签名
curl -X POST http://localhost:18799/sign/sign-message \
  -d '{"message":"hello"}'

# 转账
curl -X POST http://localhost:18799/transfer \
  -d '{"to":"ckt1...","amount":"100"}'
```

## 🗺️ 路线图

### Phase 2: Fiber/Perun 集成
- [ ] 部署 Perun 合约到测试网
- [ ] 开发 Perun 客户端 SDK
- [ ] 支持 USDT/USDC 通道转账

### Phase 3: 完整版
- [ ] 多签支持
- [ ] 预算管理
- [ ] 自然语言交互

## 📄 参赛信息

- **赛事**: Claw & Order: CKB AI Agent Hackathon
- **奖金池**: $10,000
- **截止**: 2026-03-25

## 🔗 链接

- GitHub: https://github.com/ivanwopg-boop/ckb-ai-wallet
- CKB: https://testnet.ckb.dev
- 水龙头: https://faucet.nervos.org/
- Perun: https://github.com/perun-network/perun-ckb-contract
