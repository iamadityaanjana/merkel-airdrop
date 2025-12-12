const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("Starting deployment...\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

    // Deploy MockERC20 (for testing purposes)
    console.log("Deploying MockERC20 token...");
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const token = await MockERC20.deploy(
        "Airdrop Token",
        "AIRDROP",
        "1000000" // 1 million tokens
    );
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    console.log("MockERC20 deployed to:", tokenAddress);

    // Deploy MerkleAirdrop
    console.log("Deploying MerkleAirdrop contract...");
    const MerkleAirdrop = await ethers.getContractFactory("MerkleAirdrop");

    // Initial root (can be updated later)
    // Using a dummy root for deployment
    const tempMerkleRoot = "0x0000000000000000000000000000000000000000000000000000000000000000";

    const airdrop = await MerkleAirdrop.deploy(tokenAddress, tempMerkleRoot);
    await airdrop.waitForDeployment();
    const airdropAddress = await airdrop.getAddress();
    console.log("MerkleAirdrop deployed to:", airdropAddress);

    // Fund the airdrop contract
    console.log("Funding airdrop contract...");
    const fundAmount = ethers.parseEther("10000");
    const tx = await token.transfer(airdropAddress, fundAmount);
    await tx.wait();
    console.log("Funded airdrop with 10,000 tokens");

    // Verify balances
    const airdropBalance = await token.balanceOf(airdropAddress);
    console.log("Airdrop contract balance:", ethers.formatEther(airdropBalance), "tokens");

    // Save deployment info
    const network = await ethers.provider.getNetwork();
    const deploymentInfo = {
        network: network.name,
        token: {
            address: tokenAddress,
            name: "Airdrop Token",
            symbol: "AIRDROP"
        },
        airdrop: {
            address: airdropAddress,
            merkleRoot: tempMerkleRoot
        },
        timestamp: new Date().toISOString()
    };

    const deploymentPath = path.join(__dirname, "../deployments");
    if (!fs.existsSync(deploymentPath)) {
        fs.mkdirSync(deploymentPath, { recursive: true });
    }

    fs.writeFileSync(
        path.join(deploymentPath, "latest.json"),
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("Deployment info saved to deployments/latest.json");

    console.log("=".repeat(60));
    console.log("DEPLOYMENT COMPLETE");
    console.log("Network:          ", network.name);
    console.log("Token Address:    ", tokenAddress);
    console.log("Airdrop Address:  ", airdropAddress);
    console.log("Merkle Root:      ", tempMerkleRoot);
    console.log("=".repeat(60));

    console.log("\nNEXT STEPS:");
    console.log("1. Generate your Merkle tree with real user data");
    console.log("2. Update the Merkle root using: setMerkleRoot(newRoot)");
    console.log("3. Verify contracts on Etherscan:");
    console.log(`   npx hardhat verify --network sepolia ${tokenAddress} "Airdrop Token" "AIRDROP" 1000000`);
    console.log(`   npx hardhat verify --network sepolia ${airdropAddress} ${tokenAddress} ${tempMerkleRoot}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
