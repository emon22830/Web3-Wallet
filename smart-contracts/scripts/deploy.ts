import { ethers } from "hardhat";

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("====================================================");
    console.log("Deploying contracts with the account:", deployer.address);
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance));
    console.log("====================================================");

    // 1. Deploy WalletToken
    const initialSupply = 1000000; // 1 million tokens
    const WalletToken = await ethers.getContractFactory("WalletToken");
    console.log("Deploying WalletToken...");
    const token = await WalletToken.deploy(initialSupply);
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    console.log("WalletToken deployed to:", tokenAddress);

    // 2. Deploy MultiSigWallet
    const owners = [deployer.address];
    const numConfirmationsRequired = 1;
    const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
    console.log("Deploying MultiSigWallet...");
    const multiSig = await MultiSigWallet.deploy(owners, numConfirmationsRequired);
    await multiSig.waitForDeployment();
    const multiSigAddress = await multiSig.getAddress();
    console.log("MultiSigWallet deployed to:", multiSigAddress);

    console.log("====================================================");
    console.log("Deployment Summary:");
    console.log("WalletToken:", tokenAddress);
    console.log("MultiSigWallet:", multiSigAddress);
    console.log("====================================================");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
