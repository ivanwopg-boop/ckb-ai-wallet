# NeuroWallet Pro - 演示说明

## 在线演示

**服务地址**: http://localhost:18799

## API 测试

### 1. 健康检查
```bash
curl http://localhost:18799/health
```

响应:
```json
{"status":"ok","blockHeight":"20394564","network":"mainnet"}
```

### 2. 余额查询
```bash
curl http://localhost:18799/balance
```

响应:
```json
{
  "address":"ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqd6yz57...",
  "balance":"29899999937408",
  "ckb":"298999.99937408",
  "network":"testnet"
}
```

### 3. 消息签名
```bash
curl -X POST http://localhost:18799/sign/sign-message \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello NeuroWallet"}'
```

响应:
```json
{
  "signature":{
    "signature":"0x...",
    "identity":"0x037d8ff...",
    "signType":"CkbSecp256k1"
  },
  "publicKey":"0x037d8ff..."
}
```

### 4. CKB 转账
```bash
curl -X POST http://localhost:18799/transfer \
  -H "Content-Type: application/json" \
  -d '{"to":"ckt1...","amount":"100","network":"testnet"}'
```

## 本地运行

```bash
# 安装依赖
cd /root/.openclaw/workspace/ckb-ai-wallet
npm install @ckb-ccc/shell

# 启动服务
node signer.cjs

# 测试
curl http://localhost:18799/balance
```

## 截图
(见下方)
