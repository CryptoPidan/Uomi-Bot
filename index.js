const request = require('./request');
const { ethers } = require('ethers');
const fs = require('fs');
const accounts = [];

process.on('uncaughtException', (error) => {
  showMsg(`未捕获的异常: ${error.message}`, 3);
  showMsg(`堆栈信息: ${error.stack}`, 3);
});
process.on('unhandledRejection', (reason, promise) => {
  showMsg(`未处理的Promise拒绝: ${reason}`, 3);
  showMsg(`Promise: ${promise}`, 3);
});
class Account {
  constructor(index, wallet, proxyConfig, userAgent) {
    this.index = index;
    this.wallet = wallet;
    this.proxyConfig = proxyConfig;
    this.userAgent = userAgent;
    this.failTime = 0;
    this.nextExecutionTime = new Date();
  }
}
function showMsg(message, logLevel) {
  const logFile = 'Log.txt';
  const timestamp = new Date().toLocaleString();
  const logText = `${timestamp} - ${message}\n`;

  let color, prefix;
  switch (logLevel) {
    case 1:
      color = '\x1b[32m'; // 绿色
      prefix = '🟢   ';
      break;
    case 2:
      color = '\x1b[33m'; // 黄色
      prefix = '🟡   ';
      break;
    case 3:
      color = '\x1b[31m'; // 红色
      prefix = '🔴   ';
      break;
    default:
      color = '\x1b[37m'; // 白色
      prefix = '⚪   ';
  }
  console.log(color + prefix + message + '\x1b[0m');
  fs.appendFileSync(logFile, logText);
}
function generateUserAgent() {
  const revisionVersion = Math.floor(Math.random() * 8000) + 1;
  const tailVersion = Math.floor(Math.random() * 150) + 1;
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.${revisionVersion}.${tailVersion} Safari/537.36`;
}
function parseProxyUrl(proxyUrl) {
  let proxyConfig = null;
  if (proxyUrl && proxyUrl.trim() !== '') {
    if (proxyUrl.startsWith('socks')) {
      showMsg(`不支持的代理协议: ${proxyUrl}`, 3);
      return null;
    }
    // 如果代理地址没有协议前缀，则默认使用 http 协议
    if (!proxyUrl.startsWith('http')) {
      proxyUrl = 'http://' + proxyUrl;
    }

    try {
      const url = new URL(proxyUrl);
      proxyConfig = {
        url: proxyUrl,
        protocol: url.protocol.replace(':', ''), // 移除冒号
        host: url.hostname,
        port: url.port ? parseInt(url.port) : (url.protocol === 'https:' ? 443 : 80)
      };

      if (url.username && url.password) {
        proxyConfig.auth = {
          username: url.username,
          password: url.password
        };
      } else {
        proxyConfig.auth = null;
      }
    } catch (parseError) {
      showMsg(`解析代理URL失败: ${proxyUrl} (${parseError.message})`, 3);
      proxyConfig = null;
    }
  }
  return proxyConfig;
}
async function loadConfigFiles() {
  if (!fs.existsSync("PrivateKeys.txt"))
    fs.closeSync(fs.openSync("PrivateKeys.txt", 'w'));
  const privateKeys = fs.readFileSync("PrivateKeys.txt", 'utf-8').split(/\r?\n/).filter(line => line.trim() !== '');
  if (!fs.existsSync("Proxies.txt"))
    fs.closeSync(fs.openSync("Proxies.txt", 'w'));
  const proxies = fs.readFileSync("Proxies.txt", 'utf-8').split(/\r?\n/).filter(line => line.trim() !== '');
  const provider = new ethers.JsonRpcProvider("https://finney.uomi.ai", { chainId: 4386, name: "Uomi" });
  for (let i = 0; i < privateKeys.length; i++) {
    try {
      const index = i + 1;
      const wallet = new ethers.Wallet(privateKeys[i], provider);
      const proxyConfig = parseProxyUrl(proxies[i]);
      const userAgent = generateUserAgent();
      accounts.push(new Account(index, wallet, proxyConfig, userAgent));
    } catch (error) {
      showMsg(`无效的私钥 / 代理信息:${i} (${error.message})`, 3);
      continue;
    }
  }
  if (privateKeys.length == 0) {
    showMsg('未填写私钥，程序即将退出！！！', 3);
    setTimeout(() => process.exit(0), 5000);
    process.exit(0);
  }
  if (accounts.length == 0) {
    showMsg('账号或代理信息初始化失败，程序即将退出！！！', 3);
    setTimeout(() => process.exit(0), 5000);
    process.exit(0);
  }
  showMsg(`已加载 ${accounts.length} 条私钥`, 1);
  const proxyCount = accounts.filter(x => x.proxyConfig).length;
  showMsg(`已加载 ${proxyCount} 条代理`, proxyCount > 0 ? 1 : 2);
}
function recordPoints(account, pointsData) {
  const csvFile = 'Points.csv';
  const today = new Date();
  const todayStr = `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()}`;
  let rows = [];
  let header = ['Index'];
  let indexMap = {};
  try {
    if (fs.existsSync(csvFile)) {
      const content = fs.readFileSync(csvFile, 'utf-8');
      const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length > 0) {
        header = lines[0].split(',');
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',');
          rows.push(cols);
          indexMap[cols[0]] = i - 1;
        }
      }
    }
  } catch (err) {
    showMsg(`记录积分失败，csv文件被打开或占用: ${err.message}`, 3);
    return;
  }
  let dateIdx = header.indexOf(todayStr);
  if (dateIdx === -1) {
    header.push(todayStr);
    for (let row of rows) {
      row.push('');
    }
    dateIdx = header.length - 1;
  }
  while (header.length > 31) {
    header.splice(1, 1);
    for (let row of rows) {
      row.splice(1, 1);
    }
    dateIdx--;
  }
  const idxStr = String(account.index);
  if (indexMap.hasOwnProperty(idxStr)) {
    rows[indexMap[idxStr]][dateIdx] = pointsData;
  } else {
    let newRow = Array(header.length).fill('');
    newRow[0] = idxStr;
    newRow[dateIdx] = pointsData;
    rows.push(newRow);
    indexMap[idxStr] = rows.length - 1;
  }
  try {
    const lines = [header.join(',')].concat(rows.map(row => row.join(',')));
    fs.writeFileSync(csvFile, lines.join('\n'), 'utf-8');
  } catch (err) {
    showMsg(`记录积分失败，csv文件被打开或占用: ${err.message}`, 3);
  }
}
async function script(account) {
  showMsg("当前时间: " + new Date().toLocaleString(), 0);
  showMsg("当前执行账号: " + account.index + " - " + account.wallet.address, 0);
  const ipResult = await request.getProxyInfo(account);
  showMsg(`代理信息: ${ipResult}`, 1);


  const balance = await account.wallet.provider.getBalance(account.wallet.address);
  showMsg(`UOMI余额: ${ethers.formatEther(balance)} UOMI`, 1);
  if(ethers.formatEther(balance)<0.001)
  {
    showMsg(`UOMI余额小于0.001: ${ethers.formatEther(balance)} UOMI，跳过交互`,2);
    return
  }
    
  const transferResult = await request.transfer(account.wallet);
  showMsg(`转账结果: ${transferResult}`, 1);

  for (let i = 0; i < 2; i++) {
    const UOMIswapWUOMIResult = await request.UOMIswapWUOMI(account.wallet);
    showMsg(`UOMIswapWUOMI 结果: ${UOMIswapWUOMIResult}`, 1);
    const WUOMIswapUOMIResult = await request.WUOMIswapUOMI(account.wallet);
    showMsg(`WUOMIswapUOMI 结果: ${WUOMIswapUOMIResult}`, 1);
    const UOMIswapUSDCResult = await request.UOMIswapUSDC(account.wallet);
    showMsg(`UOMIswapUSDC 结果: ${UOMIswapUSDCResult}`, 1);
    const AddLiquidityResult = await request.AddLiquidity(account.wallet);
    showMsg(`AddLiquidity 结果: ${AddLiquidityResult}`, 1);
  }

  const nonce = await account.wallet.provider.getTransactionCount(account.wallet.address);
  showMsg(`当前账户nonce: ${nonce}`, 1);

  showMsg(`总交互: ${nonce}`, 1);
  recordPoints(account, `${nonce}`);
}
(async () => {
  await loadConfigFiles();
  showMsg('配置加载完成，开始执行任务...', 1);
  while (true) {
    for (const account of accounts) {
      const now = new Date();
      if (now >= account.nextExecutionTime) {
        try {
          await script(account);
          // 设置下次执行时间：1445分钟后
          account.nextExecutionTime = new Date(now.getTime() + 1445 * 60 * 1000);
          account.failTime = 0;
        } catch (error) {
          if (account.failTime < 15) {
            account.failTime += 1;
          }
          // 指数退避：2^failTime 秒后重试,最大15次,即 546分钟
          const delaySeconds = Math.pow(2, account.failTime);
          account.nextExecutionTime = new Date(now.getTime() + delaySeconds * 1000);
          showMsg(`执行异常(第${account.failTime}次): ${error.message}`, 3);
        }
      }
      await new Promise(res => setTimeout(res, 1000));
    }
  }
})();