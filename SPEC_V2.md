# NeuroWallet Pro - 技术规范 (v2.0)

> 面向 AI Agents 的 AI 原生经济钱包

## 1. 核心架构

```
┌─────────────────────────────────────────────────────────────────┐
│                    NeuroWallet Pro                               │
├─────────────────────────────────────────────────────────────────┤
│  🤖 AI Layer                                                      │
│  ├── 意图理解 (Intent Recognition)                                │
│  ├── 策略执行 (Strategy Execution)                                 │
│  └── 状态管理 (State Management)                                  │
├─────────────────────────────────────────────────────────────────┤
│  💰 Economic Engine                                               │
│  ├── x402 微支付 (Millisecond Settlement)                         │
│  ├── OTX 费用抽象 (Fee Abstraction)                              │
│  └── 稳定币管理 (Multi-Asset Management)                          │
├─────────────────────────────────────────────────────────────────┤
│  🔐 Security Layer                                               │
│  ├── Omnilock 权限 (Fine-grained Permissions)                    │
│  ├── 限额控制 (Spending Limits)                                   │
│  └── 非托管架构 (Non-custodial)                                   │
├─────────────────────────────────────────────────────────────────┤
│  ⚡ Performance Layer                                             │
│  ├── Fiber Network (L2 Payments)                                 │
│  ├── Cell 模型状态存储                                            │
│  └── RGB++ 资产                                                  │
├─────────────────────────────────────────────────────────────────┤
│  📦 Storage Layer (Cell Model)                                   │
│  ├── Account Cell (账户)                                          │
│  ├── Policy Cell (策略)                                           │
│  ├── State Cell (状态)                                            │
│  └── Asset Cell (资产)                                           │
└─────────────────────────────────────────────────────────────────┘
```

## 2. 七大核心功能

### 2.1 原生账户抽象 (Cell Model)

```typescript
// 账户 Cell 结构
interface AccountCell {
  // 账户元数据
  owner: Script           // 所有者 (支持多签/生物识别)
  agent_id: Hash          // AI Agent 标识
  nonce: U64              // 防重放
  
  // 状态
  status: AccountStatus   // active/suspended/frozen
  created_at: Timestamp
  last_active: Timestamp
  
  // 权限配置
  permissions: Permission[]
}

// 权限类型
type Permission = 
  | { type: 'spending_limit', limit: U128, period: 'daily' | 'weekly' }
  | { type: 'whitelist', addresses: Script[] }
  | { type: 'context', valid_for: number }  // 上下文有效期
  | { type: 'single_use' }
```

### 2.2 稳定币管理 (RGB++)

```typescript
// 支持的资产
type Asset = 
  | { type: 'ckb', decimals: 8 }
  | { type: 'sudt', code_hash: Hash, decimals: U8 }
  | { type: 'rgbpp', asset_id: Hash }  // RGB++ 资产
  | { type: 'x402', token: 'USDC' | 'USDT', decimals: 6 }

// 跨链转账
interface CrossChainTransfer {
  source_chain: ChainId
  target_chain: ChainId
  asset: Asset
  amount: U256
  bridge: 'rgbpp' | 'fiber' | 'bridge_v2'
}
```

### 2.3 x402 微支付

```typescript
// x402 支付请求
interface PaymentRequest {
  scheme: 'x402'
  psp: string             // Payment Service Provider
  amount: U256
  token: 'USDC' | 'USDT'
  expires_at: Timestamp
  
  // 支付证明
  signature: Signature
}

// 自动支付
async function payPerUse(resource: string, usage: Usage): Promise<Payment> {
  // 1. 获取费率
  const rate = await fetchRate(resource)
  
  // 2. 构建 x402 请求
  const request = buildX402Request(rate, usage)
  
  // 3. 签名并发送
  const payment = await signAndSend(request)
  
  // 4. 获取访问凭证
  return await waitForConfirmation(payment)
}
```

### 2.4 Fiber Network (L2)

```typescript
// Fiber 支付通道
interface FiberChannel {
  channel_id: Hash
  participants: Script[]    // 多方通道
  capacity: U128
  timeout: U64
  
  // PTLC 支持
  ptlc_enabled: boolean
}

// 发起支付
async function sendViaFiber(
  channel: FiberChannel,
  recipient: Script,
  amount: U128
): Promise<PaymentResult> {
  // 创建 PTLC
  const ptlc = await createPTLC(channel, recipient, amount)
  
  // 多跳路由
  const route = await findBestRoute(channel, recipient)
  
  // 执行原子支付
  return await executeAtomicPayment(route, ptlc)
}
```

### 2.5 Omnilock 权限

```typescript
// Omnilock 配置
interface OmniLockConfig {
  // 验证模式
  auth: AuthType[]
  
  // 限制条件
  restrictions: Restriction[]
  
  // 生命周期
  valid_from: Timestamp
  valid_until: Timestamp
}

type AuthType = 
  | { type: 'secp256k1', key: Pubkey }
  | { type: 'eth_wallet', address: EthAddress }
  | { type: 'biometric', provider: 'apple' | 'android' }
  | { type: 'ai_agent', agent_id: Hash }

type Restriction = 
  | { type: 'max_amount', value: U128 }
  | { type: 'whitelist', scripts: Script[] }
  | { type: 'requency', max_per_day: U32 }
  | { type: 'context_lock', context_hash: Hash }

// 动态权限签发
async function issueTempPermission(
  agent: Script,
  restrictions: Restriction[],
  duration: number
): Promise<PermissionCell> {
  // 创建临时授权
  const permission = await createPermissionCell({
    granted_to: agent,
    restrictions,
    expires_at: now() + duration,
    nonce: await getNextNonce()
  })
  
  // 用主密钥签名
  await signWithMasterKey(permission)
  
  // 部署到链上
  return await deploy(permission)
}
```

### 2.6 OTX 费用抽象

```typescript
// OTX 交易意图
interface OTXIntent {
  // 意图描述
  actions: Action[]
  
  // 签名要求
  signing_config: SigningRequirement[]
  
  // 费用委托
  fee_delegation?: {
    paymaster: Script    // 手续费代付商
    max_fee: U128
  }
}

// 无 Gas 交易
async function sendWithOTX(
  intent: OTXIntent,
  fee_payer: Script
): Promise<Transaction> {
  // 1. 用户部分签名
  const partial = await signIntent(intent, userKey)
  
  // 2. 提交给 Broker 网络
  const broker = await findBestBroker(intent)
  
  // 3. Broker 签名并提交
  const signed = await broker.signAndSubmit(partial)
  
  return signed
}
```

### 2.7 ASA (原子有状态代理)

```typescript
// Agent 状态 Cell
interface AgentStateCell {
  // 身份
  agent_id: Hash
  owner: Script
  
  // 业务状态
  state: Bytes          // 任意序列化状态
  version: U64
  
  // 记忆固化
  memory: {
    events: Event[]           // 关键事件
    relationships: Graph       // 信任关系图
    workflows: Workflow[]     // 工作流定义
  }
  
  // 经济账本
  ledger: {
    total_received: U128
    total_sent: U128
    balance: U128
  }
}

// 状态持久化
async function persistState(agent: Agent, state: AgentState): Promise<Tx> {
  // 序列化状态
  const encoded = encodeState(state)
  
  // 更新或创建 State Cell
  const cell = await upsertStateCell(agent.id, encoded)
  
  // 记录事件
  await appendEvent(agent.id, {
    type: 'STATE_UPDATE',
    state_hash: hash(encoded),
    timestamp: now()
  })
  
  return cell
}
```

## 3. 实施路线图

### Phase 1: 基础 (已完成)
- [x] CKB 转账
- [x] sUDT 支持
- [x] Gas 优化
- [x] 预算管理

### Phase 2: 安全 (进行中)
- [ ] Omnilock 集成
- [ ] 权限系统
- [ ] 限额控制

### Phase 3: 支付 (规划)
- [ ] x402 协议支持
- [ ] OTX 费用抽象

### Phase 4: 扩展 (规划)
- [ ] Fiber Network 集成
- [ ] RGB++ 支持
- [ ] ASA 状态管理

## 4. 技术栈

- **SDK**: CCC (@ckb-ccc/core)
- **前端**: Vite + React + TypeScript
- **合约**: Rust (ckb-script-templates)
- **AI**: CKB AI MCP Server
