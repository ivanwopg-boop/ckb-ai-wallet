# NeuroWallet Pro - 技术说明

## 技术栈
- **运行时**: Node.js
- **SDK**: @ckb-ccc/shell
- **API**: HTTP REST (端口 18799)
- **网络**: CKB Mainnet / Testnet

## 架构设计

### 核心模块
1. **Signer** - 私钥管理签名
2. **Client** - CKB RPC 连接
3. **API Server** - HTTP 接口服务

### API 端点
```
GET  /health          - 健康检查
GET  /balance         - 余额查询
GET  /network-info   - 网络信息
POST /transfer        - CKB 转账
POST /sign/sign-message - 消息签名
POST /network/switch  - 网络切换
```

## 安全性
- 私钥本地存储
- 支持主网/测试网隔离
- 签名验证完整

## 部署要求
- Node.js 18+
- 网络连接 (CKB RPC)
- 端口 18799

## 测试网信息
- RPC: https://testnet.ckb.dev
- 水龙头: https://faucet.nervos.org/
