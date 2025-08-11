const fs = require('fs');
const axios = require('axios');
const { ethers } = require('ethers');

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
async function getProxyInfo(account) {
    try {
        const response = await axios.get("https://ip-api.io/json", {
            proxy: account.proxyConfig || false
        });
        const locationInfo = response.data;
        //showMsg(`代理信息: ${locationInfo.ip} - ${locationInfo.countryName} - ${locationInfo.city}`, 1);
        return locationInfo.ip + " - " + locationInfo.countryName + " - " + locationInfo.city;
    } catch (error) {
        showMsg(`获取IP信息失败: ${error.message || error}`, 3);
    }
}
async function transfer(wallet) {
    try {
        // 随机金额 0.0001-0.0005
        const rawAmount = Math.random() * (0.0005 - 0.0001) + 0.0001;
        const amount = parseFloat(rawAmount.toFixed(5));
        // 将金额转换为Wei
        const amountInWei = ethers.parseEther(amount.toString());
        // 构建交易
        const transaction = {
            from: wallet.address,
            to: wallet.address, // 发送到自己的地址
            value: amountInWei,
            gasLimit: null,
        };
        // 估算gas并放大1.5倍gasLimit
        const estimatedGas = await wallet.provider.estimateGas(transaction);
        const gasLimit = estimatedGas * BigInt(3) / BigInt(2);
        transaction.gasLimit = gasLimit;
        // 发送交易
        const txResponse = await wallet.sendTransaction(transaction);
        await txResponse.wait(1, 60000);
        return txResponse.hash;
    } catch (e) {
        showMsg(`转账异常: ${e.message || e}`, 3);
    }
}
async function UOMIswapWUOMI(wallet) {
    try {
        const WUOMI_ADDRESS = '0x5fca78e132df589c1c799f906dc867124a2567b2';
        const transaction = {
            from: wallet.address,
            to: WUOMI_ADDRESS,
            value: ethers.parseEther('0.0003'),
            data: '0xd0e30db0',
            gasLimit: null,
        };
        const estimatedGas = await wallet.provider.estimateGas(transaction);
        const gasLimit = estimatedGas * BigInt(3) / BigInt(2);
        transaction.gasLimit = gasLimit;
        const txResponse = await wallet.sendTransaction(transaction);
        await txResponse.wait(1, 60000);
        return txResponse.hash;
    } catch (e) {
        showMsg(`UOMIswapWUOMI异常: ${e.message || e}`, 3);
    }
}
async function WUOMIswapUOMI(wallet) {
    try {
        const WUOMI_ADDRESS = '0x5fca78e132df589c1c799f906dc867124a2567b2';
        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const amount = ethers.parseEther('0.0001');
        const encodedParams = abiCoder.encode(
            ['uint256'],
            [amount]
        );
        const calldata = '0x2e1a7d4d' + encodedParams.slice(2);
        // 构建交易
        const transaction = {
            from: wallet.address,
            to: WUOMI_ADDRESS,
            data: calldata,
            gasLimit: null,
        };
        const estimatedGas = await wallet.provider.estimateGas(transaction);
        const gasLimit = estimatedGas * BigInt(3) / BigInt(2);
        transaction.gasLimit = gasLimit;
        const txResponse = await wallet.sendTransaction(transaction);
        await txResponse.wait(1, 60000);
        return txResponse.hash;
    } catch (e) {
        showMsg(`WUOMIswapUOMI异常: ${e.message || e}`, 3);
    }
}
async function UOMIswapUSDC(wallet) {
    try {
        const ROUTER_ADDRESS = '0x197EEAd5Fe3DB82c4Cd55C5752Bc87AEdE11f230';
        const WUOMI_ADDRESS = '0x5fca78e132df589c1c799f906dc867124a2567b2';
        const USDC_ADDRESS = '0xAA9C4829415BCe70c434b7349b628017C59EC2b1';

        const deadline = Math.floor(Date.now() / 1000) + 600;
        const path = ethers.solidityPacked(['address', 'uint24', 'address'], [WUOMI_ADDRESS, 3000, USDC_ADDRESS]);
        const amountWei = ethers.parseEther('0.0001');
        const inputs = [
            ethers.AbiCoder.defaultAbiCoder().encode(
                ['address', 'uint256'],
                [ROUTER_ADDRESS, amountWei]
            ),
            ethers.AbiCoder.defaultAbiCoder().encode(
                ['address', 'uint256', 'uint256', 'bytes', 'bool'],
                [
                    wallet.address,
                    amountWei,
                    1,
                    path,
                    false
                ]
            )
        ];
        value = amountWei;
        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const selector = '0x3593564c';
        const encodedParams = abiCoder.encode(
            ['bytes', 'bytes[]', 'uint256'],
            ["0x0b00", inputs, deadline]
        );
        const calldata = selector + encodedParams.slice(2);

        // 构建交易
        const transaction = {
            from: wallet.address,
            to: ROUTER_ADDRESS,
            value: amountWei,
            data: calldata,
            gasLimit: null
        };
        const estimatedGas = await wallet.provider.estimateGas(transaction);
        const gasLimit = estimatedGas * BigInt(3) / BigInt(2);
        transaction.gasLimit = gasLimit;
        const txResponse = await wallet.sendTransaction(transaction);
        await txResponse.wait(1, 60000);
        return txResponse.hash;
    } catch (e) {
        showMsg(`UOMIswapUSDC异常: ${e.message || e}`, 3);
    }
}
async function approve(wallet, token, spender, amount) {
    try {
        const ERC20_ABI = [
            "function allowance(address owner, address spender) view returns (uint256)",
            "function approve(address spender, uint256 amount) returns (bool)"
        ];
        const contract = new ethers.Contract(token, ERC20_ABI, wallet);
        const owner = wallet.address;
        const allowance = await contract.allowance(owner, spender);

        // 放大授权额度100倍
        const amountInWei = ethers.parseEther(amount.toString());
        const approveAmount = amountInWei * 100n;

        if (allowance >= amountInWei) {
            return;
        }
        const tx = await contract.approve(spender, approveAmount);
        await tx.wait();
        return tx.hash;
    } catch (e) {
        showMsg(`approve异常: ${e.message || e}`, 3);
    }
}
async function AddLiquidity(wallet) {
    try {
        const ROUTER_ADDRESS = '0x906515dc7c32ab887c8b8dce6463ac3a7816af38';
        const WUOMI_ADDRESS = '0x5fca78e132df589c1c799f906dc867124a2567b2';
        const USDC_ADDRESS = '0xAA9C4829415BCe70c434b7349b628017C59EC2b1';

        await approve(wallet, WUOMI_ADDRESS, ROUTER_ADDRESS, '5');
        await approve(wallet, USDC_ADDRESS, ROUTER_ADDRESS, '5');

        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        
        // 设置mint参数
        const fee = 3000; 
        const amount0Desired = ethers.parseEther("0.0001");
        const amount1Desired = ethers.parseEther("0.00003316");
        const deadline = Math.floor(Date.now() / 1000) + 600;
        const tickLower = -887220; 
        const tickUpper = 887220;  
        const functionSelector = '0x88316456'; 
        
        // 直接编码mint参数
        const encodedParams = abiCoder.encode(
            ['tuple(address,address,uint24,int24,int24,uint256,uint256,uint256,uint256,address,uint256)'],
            [[
                WUOMI_ADDRESS,           // token0
                USDC_ADDRESS,            // token1
                fee,                     // fee
                tickLower,               // tickLower
                tickUpper,               // tickUpper
                amount0Desired,          // amount0Desired
                amount1Desired,          // amount1Desired
                0,                       // amount0Min
                0,                       // amount1Min
                wallet.address,          // recipient
                deadline                 // deadline
            ]]
        );
        
        const calldata = functionSelector + encodedParams.slice(2); 
        
        // 构建交易
        const transaction = {
            from: wallet.address,
            to: ROUTER_ADDRESS,
            data: calldata,
            gasLimit: null,
        };
        
        // 估算gas并放大1.5倍gasLimit
        const estimatedGas = await wallet.provider.estimateGas(transaction);
        const gasLimit = estimatedGas * BigInt(3) / BigInt(2);
        transaction.gasLimit = gasLimit;
        
        // 发送交易
        const txResponse = await wallet.sendTransaction(transaction);
        await txResponse.wait(1, 60000);
        return txResponse.hash;
    } catch (e) {
        showMsg(`AddLiquidity异常: ${e.message || e}`, 3);
    }
}

module.exports = {
    getProxyInfo,
    transfer,
    UOMIswapWUOMI,
    WUOMIswapUOMI,
    UOMIswapUSDC,
    AddLiquidity,
};
