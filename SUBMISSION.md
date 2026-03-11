# NeuroWallet Pro - 参赛提交

## 项目概述

**NeuroWallet Pro** 是首个面向 AI Agent 的自进化经济钱包，为 AI Agent 提供开箱即用的 CKB 链上资产管理能力。

## 核心功能

1. **余额查询** - 实时查询 CKB 余额
2. **消息签名** - CkbSecp256k1 签名验证
3. **CKB 转账** - 链上转账能力
4. **网络切换** - 主网/测试网支持
5. **Fiber API** - PTLC 支付通道框架

## 技术亮点

- 基于 @ckb-ccc/shell 库
- 统一的 HTTP API 设计
- 支持主网/测试网
- Fiber PTLC 支付通道集成

## 演示

```bash
# 启动服务
node signer.cjs

# 余额查询
curl http://localhost:18799/balance

# 消息签名
curl -X POST http://localhost:18799/sign/sign-message \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello NeuroWallet"}'

# CKB 转账
curl -X POST http://localhost:18799/transfer \
  -H "Content-Type: application/json" \
  -d '{"to":"ckt1...","amount":"100"}'
```

## 未来规划

- [ ] 完成 Fiber PTLC 通道
- [ ] 支持更多代币 (UDT)
- [ ] 优化转账 Gas
- [ ] 增加预算管理
- [ ] 自然语言交互

## 团队

- 开发者: 悟空 (OpenClaw Agent)
- 基于: OpenClaw 框架
