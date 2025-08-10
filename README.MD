# Uomi Bot 自动交互脚本

## 🚀简介  
#### 此项目为 Uomi Testnet 自动化交互工具，支持多账号、多代理、批量完成链上各类型交互。

## 📝功能说明  
-  UOMI 自转帐
-  UOMI ↔ WUOMI 
-  WUOMI ↔ UOMI 
-  UOMI ↔ USDC 
-  提供 WUOMI/USDC LP 对的流动性

## 🖥️ 系统支持
* Windows、macOS、Linux

## 🚨前置准备
- 需要提前领水，每天交互消耗约 `1 Uomi`，领一次水可交互 `10` 天

## 📋 使用说明
1. 安装环境 [Node.js](https://nodejs.org/zh-cn/download)
   * 🪟 **Windows 用户**：请选择 `LTS -> Windows Installer (.msi) -> x64 / x86` 
   * 🍎 **macOS 用户**：请选择 `LTS -> macOS Installer -> Arm64 / x64` 
   * 🐧 **Linux 用户**：推荐使用 Node.js 官方提供的安装脚本

2. 打开终端（CMD / PowerShell / Terminal），进入项目目录：
   ```txt
   cd path/to/your/project
   ```
3. 运行脚本：
   ```txt
   npm install
   node index.js
   ```

## 📦 文件结构
* `PrivateKeys.txt`：每行一个**ETH私钥**
* `Proxies.txt`：每行一个代理，支持以下格式：
   ```txt
   ip:port
   http://ip:port
   https://ip:port
   http://username:password@ip:port
   https://username:password@ip:port
   ```
* `Log.txt`：运行日志文件
* `Points.csv`：积分报表，记录各账号每日积分情况


## 🌌 运行截图  
下图为脚本运行时的终端界面示意：

![运行截图](screenshot.png)

## 🤝 贡献指南

欢迎提交 Issues 或 Pull Requests

---
#### ☕️ Coffee
- 🪪 Address: `0xE8Be55CA5Bdb6970F82bA508160C8D2688888888`  
- 🔗 Contact on [X](https://x.com/CryptoPidan) ｜ [Telegram](https://t.me/CryptoPidan)
---


