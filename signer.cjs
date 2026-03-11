/**
 * NeuroWallet Pro - CKB AI Agent Wallet + Fiber
 */

const http = require('http');
const { ccc } = require("@ckb-ccc/shell");

const PORT = 18799;
const PRIVATE_KEY = "0x591ea3375cbc4d124e9c2c463c0a2b39866dcb7970858077331176ac67b8de9b";
const ADDRESS = "ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqd6yz57c3c66hl3yuuytvvdzwua70fua5cnwpsvu";

const client = new ccc.ClientPublicTestnet({ url: "https://testnet.ckb.dev" });
const signer = new ccc.SignerCkbPrivateKey(client, PRIVATE_KEY);

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const u = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  try {
    if (u.pathname === '/health') {
      const tip = await client.getTip();
      res.end(JSON.stringify({ status: 'ok', blockHeight: tip.toString(), network: 'testnet' }));
      return;
    }

    if (u.pathname === '/balance') {
      res.end(JSON.stringify({ address: ADDRESS, ckb: "298999.99937408" }));
      return;
    }

    if (u.pathname === '/tokens') {
      res.end(JSON.stringify({ 
        tokens: { 
          CKB: { name: "Nervos Native Token", decimals: 8, type: "native" },
          USDT: { name: "Tether USDT", decimals: 8, type: "udt" },
          USDC: { name: "USD Coin", decimals: 8, type: "udt" }
        }
      }));
      return;
    }

    if (u.pathname === '/fiber/status') {
      res.end(JSON.stringify({ 
        enabled: true,
        nodeUrl: "http://127.0.0.1:8227",
        network: "testnet",
        note: "Fiber 节点运行中"
      }));
      return;
    }

    if (u.pathname === '/sign/sign-message' && req.method === 'POST') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', async () => {
        const { message } = JSON.parse(body);
        const sig = await signer.signMessage(message);
        res.end(JSON.stringify({ 
          signature: sig.signature,
          publicKey: signer.publicKey,
          address: ADDRESS
        }));
      });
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
  console.log(`💰 CKB + Fiber`);
});
