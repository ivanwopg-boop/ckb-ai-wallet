import { Indexer } from '@ckb-ccc/ckb-indexer';
import { Address, parseAddress } from '@ckb-ccc/address';

const ADDR = "ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqd6yz57c3c66hl3yuuytvvdzwua70fua5cnwpsvu";

// 使用公共 indexer
const indexer = new Indexer("https://testnet.ckb.dev/indexer");

async function main() {
    console.log("Querying balance for:", ADDR);
    
    // 获取 live cells
    const cells = await indexer.getCells({
        script: {
            codeHash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc44e5d",
            hashType: "type",
            args: "0x375ad1caf4f26f3985cf239677e9df37abef1ba5"
        },
        scriptType: "lock"
    }, "asc", "0x64");
    
    console.log("Cells found:", cells.objects.length);
    
    let total = 0n;
    for (const cell of cells.objects) {
        if (!cell.output.type) {  // 只计算 CKB
            total += BigInt(cell.output.capacity);
        }
    }
    
    console.log("Total:", Number(total) / 1e8, "CKB");
}

main().catch(console.error);
