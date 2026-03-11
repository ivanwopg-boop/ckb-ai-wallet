#!/bin/bash
# NeuroWallet Pro Keep-Alive

LOG_FILE="/root/.openclaw/workspace/ckb-ai-wallet/signerd.log"

log() {
  echo "[$(date)] $1" | tee -a "$LOG_FILE"
}

log "🚀 Starting NeuroWallet keep-alive..."

while true; do
  # 检查进程是否运行
  if ! pgrep -f "node signer.cjs" > /dev/null; then
    log "⚠️ Service not running, restarting..."
    cd /root/.openclaw/workspace/ckb-ai-wallet
    node signer.cjs >> "$LOG_FILE" 2>&1 &
    sleep 2
    
    # 检查是否启动成功
    if curl -s http://localhost:18799/health > /dev/null 2>&1; then
      log "✅ Service started successfully"
    else
      log "❌ Failed to start service"
    fi
  else
    # 定期检查健康
    HEALTH=$(curl -s http://localhost:18799/health 2>/dev/null)
    if [[ "$HEALTH" == *"ok"* ]]; then
      log "✅ Heartbeat OK"
    else
      log "⚠️ Unhealthy, restarting..."
      pkill -f "node signer.cjs"
      sleep 1
    fi
  fi
  
  sleep 30  # 每30秒检查一次
done
