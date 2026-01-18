import { expect } from "chai";
import { ethers } from "hardhat";

describe("WalletToken", function () {
    it("Should deploy with correct initial supply", async function () {
        const initialSupply = 1000000;
        const WalletToken = await ethers.getContractFactory("WalletToken");
        const [owner] = await ethers.getSigners();

        const token = await WalletToken.deploy(initialSupply);
        await token.waitForDeployment();

        const ownerBalance = await token.balanceOf(owner.address);
        expect(await token.totalSupply()).to.equal(ownerBalance);
    });

    it("Should allow owner to mint new tokens", async function () {
        const initialSupply = 1000000;
        const WalletToken = await ethers.getContractFactory("WalletToken");
        const [owner, otherAccount] = await ethers.getSigners();

        const token = await WalletToken.deploy(initialSupply);
        await token.waitForDeployment();

        await token.mint(otherAccount.address, 500);
        expect(await token.balanceOf(otherAccount.address)).to.equal(500);
    });
});
