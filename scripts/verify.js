const { run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("Starting contract verification...\n");

    // Load latest deployment info
    const latestPath = path.join(__dirname, "..", "deployments", "latest.json");

    if (!fs.existsSync(latestPath)) {
        console.error("❌ No deployment found. Please deploy contracts first.");
        process.exit(1);
    }

    const deploymentInfo = JSON.parse(fs.readFileSync(latestPath, "utf8"));
    const { MockERC20, MerkleAirdrop } = deploymentInfo.contracts;

    console.log("Verifying contracts from deployment:");
    console.log("Token Address:   ", MockERC20.address);
    console.log("Airdrop Address: ", MerkleAirdrop.address);
    console.log();

    // Verify MockERC20
    console.log("Verifying MockERC20...");
    try {
        await run("verify:verify", {
            address: MockERC20.address,
            constructorArguments: [
                MockERC20.name,
                MockERC20.symbol,
                MockERC20.totalSupply,
            ],
        });
        console.log("✅ MockERC20 verified successfully");
    } catch (error) {
        if (error.message.includes("Already Verified")) {
            console.log("✅ MockERC20 already verified");
        } else {
            console.error("❌ Error verifying MockERC20:", error.message);
        }
    }

    console.log();

    // Verify MerkleAirdrop
    console.log("Verifying MerkleAirdrop...");
    try {
        await run("verify:verify", {
            address: MerkleAirdrop.address,
            constructorArguments: [
                MerkleAirdrop.tokenAddress,
                MerkleAirdrop.merkleRoot,
            ],
        });
        console.log("✅ MerkleAirdrop verified successfully");
    } catch (error) {
        if (error.message.includes("Already Verified")) {
            console.log("✅ MerkleAirdrop already verified");
        } else {
            console.error("❌ Error verifying MerkleAirdrop:", error.message);
        }
    }

    console.log("\n✅ Verification complete!");
    console.log("\nView your contracts on Etherscan:");
    console.log(`Token:    https://sepolia.etherscan.io/address/${MockERC20.address}`);
    console.log(`Airdrop:  https://sepolia.etherscan.io/address/${MerkleAirdrop.address}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
