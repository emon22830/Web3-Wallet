import { ethers } from "hardhat";

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);

    const initialSupply = 1000000; // 1 million tokens
    const WalletToken = await ethers.getContractFactory("WalletToken");
    const token = await WalletToken.deploy(initialSupply);

    await token.waitForDeployment();

    console.log("WalletToken deployed to:", await token.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
