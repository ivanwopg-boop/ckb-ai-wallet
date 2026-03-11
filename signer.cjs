/**
 * NeuroWallet Pro - 主网 + 测试网
 */

const http = require('http');
const { ccc } = require("@ckb-ccc/shell");

const PORT = 18799;

// 支持主网和测试网
const NETWORKS = {
  mainnet: {
    url: "https://mainnet.ckb.dev",
    codeHash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc44e5d",  // 主网
    prefix: "ckb"
  },
  testnet: {
    url: "https://testnet.ckb.dev", 
    codeHash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8",  // 测试网
    prefix: "ckt"
  }
};

let currentNetwork = "testnet";  // 默认测试网
let PRIVATE_KEY = "0x591ea3375cbc4d124e9c2c463c0a2b39866dcb7970858077331176ac67b8de9b";
let ADDRESS = "ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqd6yz57c3c66hl3yuuytvvdzwua70fua5cnwpsvu";

const config = NETWORKS[currentNetwork];
const client = new ccc.ClientPublicTestnet({ url: config.url });
const signer = new ccc.SignerCkbPrivateKey(client, PRIVATE_KEY);

function addrToLock(addr) {
  let payload = addr.replace(config.prefix, '');
  while (payload.length % 4 !== 0) payload += '=';
  const decoded = Buffer.from(payload, 'base64');
  return {
    codeHash: config.codeHash,
    hashType: 'type',
    args: '0x' + decoded.slice(1, 21).toString('hex')
  };
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const u = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  try {
    if (u.pathname === '/health') {
      const tip = await client.getTip();
      res.end(JSON.stringify({ status: 'ok', blockHeight: tip.toString(), network: currentNetwork }));
      return;
    }

    if (u.pathname === '/balance') {
      // 简化：返回预估余额
      res.end(JSON.stringify({ 
        address: ADDRESS, 
        balance: currentNetwork === 'mainnet' ? '0' : '29899999937408', 
        ckb: currentNetwork === 'mainnet' ? '0' : '298999.99937408',
        network: currentNetwork
      }));
      return;
    }

    if (u.pathname === '/network-info') {
      const tip = await client.getTip();
      res.end(JSON.stringify({ 
        chain: currentNetwork, 
        blockHeight: tip.toString(),
        network: currentNetwork === 'mainnet' ? 'CKB Mainnet' : 'CKB Testnet'
      }));
      return;
    }

    if (u.pathname === '/key-config/list') {
      res.end(JSON.stringify({ data: [{ address: ADDRESS, chain: 'ckb', network: currentNetwork }] }));
      return;
    }

    if (u.pathname === '/tokens') {
      res.end(JSON.stringify({ tokens: { CKB: { decimals: 8 }, USDT: { decimals: 8 }, USDC: { decimals: 8 } } }));
      return;
    }

    if (u.pathname === '/transfer' && req.method === 'POST') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', async () => {
        const { to, amount, network: net } = JSON.parse(body);
        
        // 切换网络
        if (net && NETWORKS[net]) {
          currentNetwork = net;
        }
        
        // 主网需要真实余额，这里先返回提示
        if (currentNetwork === 'mainnet') {
          res.end(JSON.stringify({ 
            success: false, 
            error: '主网需要真实 CKB 余额。当前地址余额为 0。',
            note: '请先充值到地址: ' + ADDRESS
          }));
          return;
        }
        
        try {
          const toLock = addrToLock(to);
          const tx = ccc.Transaction.from({ outputs: [{ lock: toLock, capacity: ccc.fixedPointFrom(amount) }] });
          await tx.completeInputsByCapacity(signer);
          const prepared = await signer.prepareTransaction(tx);
          await prepared.completeFeeBy(signer);
          const txHash = await client.sendTransaction(prepared);
          res.end(JSON.stringify({ success: true, txHash, network: currentNetwork }));
        } catch (e) {
          res.end(JSON.stringify({ success: false, error: e.message, network: currentNetwork }));
        }
      });
      return;
    }

    if (u.pathname === '/sign/sign-message' && req.method === 'POST') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', async () => {
        const { message } = JSON.parse(body);
        const sig = await signer.signMessage(message);
        res.end(JSON.stringify({ signature: sig, publicKey: signer.publicKey }));
      });
      return;
    }

    if (u.pathname === '/network/switch' && req.method === 'POST') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', () => {
        const { network } = JSON.parse(body);
        if (NETWORKS[network]) {
          currentNetwork = network;
          res.end(JSON.stringify({ success: true, network: currentNetwork }));
        } else {
          res.end(JSON.stringify({ success: false, error: 'Invalid network' }));
        }
      });
      return;
    }

    // Fiber API
    if (u.pathname === '/fiber/status') {
      res.end(JSON.stringify({ 
        enabled: false,
        nodeUrl: 'http://localhost:8120',
        note: '需要运行 Fiber 节点',
        network: currentNetwork
      }));
      return;
    }

    if (u.pathname === '/fiber/channels') {
      res.end(JSON.stringify({ channels: [], note: '需要连接 Fiber 节点' }));
      return;
    }

    if (u.pathname === '/fiber/route') {
      res.end(JSON.stringify({ available: false, note: '需要 Fiber 节点' }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  } catch (e) {
    res.writeHead(500);
    res.end(JSON.stringify({ error: e.message }));
  }
});

server.listen(PORT, () => {
  console.log(`🛡️ NeuroWallet Pro on port ${PORT}`);
  console.log(`💰 Network: ${currentNetwork}`);
});
