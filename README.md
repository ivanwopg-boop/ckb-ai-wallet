# NeuroWallet Pro

**首个面向 AI Agent 的自进化经济钱包**

[![CKB AI Agent Hackathon](https://img.shields.io/badge/CKB-AI-Agent-Hackathon-$10K-brightgreen)](https://ckboost.netlify.app/)

## 📖 简介

NeuroWallet Pro 是首个面向 AI Agent 的 CKB 链上资产管理钱包，为 AI Agent 提供开箱即用的加密资产管理能力。

## 🛠️ 技术栈

- Node.js + @ckb-ccc/shell
- CKB Testnet
- Fiber Network (PTLC 开发中)

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/ivanwopg-boop/ckb-ai-wallet.git
cd ckb-ai-wallet

# 安装依赖
npm install

# 启动服务
node signer.cjs
```

## 📡 API

| 端点 | 方法 | 功能 |
|------|------|------|
| /health | GET | 健康检查 |
| /balance | GET | 余额查询 |
| /transfer | POST | CKB 转账 |
| /sign/sign-message | POST | 消息签名 |

## 🔗 链接

- **GitHub**: https://github.com/ivanwopg-boop/ckb-ai-wallet
- **CKB 测试网**: https://testnet.ckb.dev
- **水龙头**: https://faucet.nervos.org/

## 📝 参赛信息

- **赛事**: Claw & Order: CKB AI Agent Hackathon
- **奖金池**: $10,000
- **截止**: 2026-03-25
