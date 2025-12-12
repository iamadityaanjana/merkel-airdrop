const { ethers } = require("hardhat");

async function main() {
    const tokenAddress = process.env.TOKEN_ADDRESS;
    const merkleRoot = process.env.MERKLE_ROOT;

    if (!tokenAddress || !merkleRoot) {
        console.log("❌ Error: Missing environment variables");
        console.log("Usage: TOKEN_ADDRESS=0x... MERKLE_ROOT=0x... npx hardhat run scripts/deploy-airdrop.js --network sepolia");
        process.exit(1);
    }

    console.log("🚀 Starting Airdrop Deployment...\n");
    console.log("Token Address:", tokenAddress);
    console.log("Merkle Root:  ", merkleRoot);

    const [deployer] = await ethers.getSigners();
    console.log("\nDeploying with account:", deployer.address);

    // 1. Deploy Airdrop Contract
    console.log("\nDeploying MerkleAirdrop contract...");
    const MerkleAirdrop = await ethers.getContractFactory("MerkleAirdrop");
    const airdrop = await MerkleAirdrop.deploy(tokenAddress, merkleRoot);
    await airdrop.waitForDeployment();
    const airdropAddress = await airdrop.getAddress();

    console.log("\n✅ Airdrop Contract Deployed!");
    console.log("Address:", airdropAddress);

    // 2. Fund the Contract
    console.log("\nFunding contract with 10,000 tokens...");
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    const token = MockERC20.attach(tokenAddress);

    const fundAmount = ethers.parseEther("10000");
    const tx = await token.transfer(airdropAddress, fundAmount);
    console.log("Transfer tx hash:", tx.hash);
    await tx.wait();

    console.log("✅ Contract Funded!");

    console.log("\n------------------------------------------------");
    console.log("Airdrop Address:", airdropAddress);
    console.log("------------------------------------------------");
    console.log("\n👉 NEXT STEP:");
    console.log("Paste this 'Airdrop Address' into the Create Airdrop page to finalize.");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
