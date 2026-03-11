#!/usr/bin/env node
/**
 * NeuroWallet CLI - AI Agent Wallet CLI
 * 
 * 类似 rise 命令，但专为 AI Agent 设计
 * 
 * 用法:
 *   neurowallet setup --private-key <key>
 *   neurowallet balance
 *   neurowallet transfer --to <addr> --amount <amount>
 *   neurowallet whoami
 */

const http = require('http')

const SIGNER_URL = process.env.SIGNER_URL || 'http://localhost:18799'

// HTTP 请求封装
async function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SIGNER_URL)
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: { 'Content-Type': 'application/json' }
    }
    
    const req = http.request(options, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch {
          resolve(data)
        }
      })
    })
    
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

// 命令处理
async function main() {
  const args = process.argv.slice(2)
  const command = args[0]
  
  switch (command) {
    case 'setup':
    case 'init':
      return await setup(args)
    
    case 'balance':
    case 'bal':
      return await balance()
    
    case 'transfer':
    case 'send':
      return await transfer(args)
    
    case 'whoami':
    case 'address':
    case 'addr':
      return await whoami()
    
    case 'help':
    case '--help':
    case '-h':
      return showHelp()
    
    default:
      console.log(`Unknown command: ${command}`)
      showHelp()
  }
}

// 命令实现
async function setup(args) {
  const keyArg = args.findIndex(a => a.includes('private-key') || a === '-k')
  if (keyArg === -1) {
    console.log('Usage: neurowallet setup --private-key <your-private-key>')
    return
  }
  
  const privateKey = args[keyArg + 1] || args[keyArg].split('=')[1]
  
  console.log('Setting up wallet...')
  const result = await request('POST', '/setup', { privateKey })
  
  if (result.success) {
    console.log(`✅ Wallet configured!`)
    console.log(`   Address: ${result.address}`)
  } else {
    console.log(`❌ Error: ${result.error}`)
  }
}

async function balance() {
  console.log('Checking balance...')
  const result = await request('GET', '/balance')
  
  if (result.success) {
    console.log(`💰 Balance: ${result.balance} CKB`)
    console.log(`   Address: ${result.address}`)
  } else {
    console.log(`❌ Error: ${result.error}`)
  }
}

async function transfer(args) {
  const toArg = args.findIndex(a => a.includes('to') || a === '-t')
  const amountArg = args.findIndex(a => a.includes('amount') || a === '-a')
  
  const to = args[toArg + 1] || args[toArg]?.split('=')[1]
  const amount = args[amountArg + 1] || args[amountArg]?.split('=')[1]
  
  if (!to || !amount) {
    console.log('Usage: neurowallet transfer --to <address> --amount <amount>')
    return
  }
  
  console.log(`Transferring ${amount} CKB to ${to}...`)
  
  // 获取钱包信息
  const wallet = await request('GET', '/key-config/list')
  if (!wallet.data || wallet.data.length === 0) {
    console.log('❌ Wallet not configured. Run: neurowallet setup --private-key <key>')
    return
  }
  
  // 构建交易
  const tx = {
    version: '0x0',
    cellDeps: [],
    headerDeps: [],
    inputs: [],
    outputs: [{
      lock: { args: to, codeHash: '0x...', hashType: 'type' },
      capacity: (BigInt(amount) * 100000000n).toString()
    }],
    outputsData: ['0x'],
    witnesses: ['0x']
  }
  
  // 签名
  const signed = await request('POST', '/sign/sign-ckb-transaction', {
    address: wallet.data[0].address,
    content: tx
  })
  
  if (signed.success) {
    // 广播
    const result = await request('POST', '/broadcast', {
      signedContent: signed.data.signedContent
    })
    
    if (result.success) {
      console.log(`✅ Transfer successful!`)
      console.log(`   TX: ${result.txHash}`)
    } else {
      console.log(`❌ Broadcast error: ${result.error}`)
    }
  } else {
    console.log(`❌ Sign error: ${signed.error}`)
  }
}

async function whoami() {
  const result = await request('GET', '/key-config/list')
  
  if (result.data && result.data.length > 0) {
    console.log(`📍 Address: ${result.data[0].address}`)
    console.log(`🔑 Public Key: ${result.data[0].publicKey}`)
  } else {
    console.log('❌ No wallet configured')
  }
}

function showHelp() {
  console.log(`
🧠 NeuroWallet CLI - AI Agent Wallet

Usage:
  neurowallet setup --private-key <key>   配置钱包
  neurowallet balance                       查询余额
  neurowallet transfer --to <addr> --amount <amount>  转账
  neurowallet whoami                        查看地址

Examples:
  neurowallet setup --private-key 0xabc123...
  neurowallet balance
  neurowallet transfer --to ckt1... --amount 100

Environment:
  SIGNER_URL=http://localhost:18799
`)
}

main().catch(console.error)
