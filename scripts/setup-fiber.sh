#!/bin/bash
# NeuroWallet Pro - Fiber 安装脚本

echo "=== 安装 Fiber 节点 ==="

# 1. 下载 Fiber
curl -sSL https://raw.githubusercontent.com/toastmanAu/fiber-installer/master/install.sh | bash

# 2. 配置
export FIBER_PASSWORD="neuro123"

# 3. 启动
systemctl start fiber

echo "=== Fiber 安装完成 ==="
echo "RPC: 127.0.0.1:8227"
echo "状态: systemctl status fiber"
