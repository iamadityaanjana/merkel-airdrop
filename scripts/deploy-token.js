const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("🚀 Starting Token Deployment...\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

    // 1. Deploy Token
    console.log("Deploying MockERC20 token...");
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const token = await MockERC20.deploy(
        "Merkle Token", // Name
        "MKL",          // Symbol
        1000000         // Initial supply (1M)
    );
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();

    console.log("\n✅ Token Deployed Successfully!");
    console.log("------------------------------------------------");
    console.log("Token Address:", tokenAddress);
    console.log("Name:         Merkle Token");
    console.log("Symbol:       MKL");
    console.log("Supply:       1,000,000");
    console.log("------------------------------------------------");

    // Save to file for easy access
    const info = {
        address: tokenAddress,
        deployer: deployer.address,
        deployedAt: new Date().toISOString()
    };

    const outputPath = path.join(__dirname, "../token-deployment.json");
    fs.writeFileSync(outputPath, JSON.stringify(info, null, 2));
    console.log(`\nSaved deployment info to: ${outputPath}`);

    console.log("\n👉 NEXT STEP:");
    console.log("Copy the 'Token Address' above and paste it into the Create Airdrop page.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
