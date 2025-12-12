const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function generateWallets() {
    const wallets = [];
    const exportData = [];

    console.log("Generating 5 test wallets...\n");
    console.log("---------------------------------------------------------");
    console.log("INDEX | ADDRESS                                    | AMOUNT");
    console.log("---------------------------------------------------------");

    for (let i = 0; i < 5; i++) {
        const wallet = ethers.Wallet.createRandom();
        const amount = Math.floor(Math.random() * 900) + 100; // Random amount between 100 and 1000
        const amountWei = ethers.parseEther(amount.toString());

        wallets.push({
            address: wallet.address,
            privateKey: wallet.privateKey,
            amount: amountWei.toString()
        });

        exportData.push({
            address: wallet.address,
            amount: amountWei.toString()
        });

        console.log(`${i + 1}     | ${wallet.address} | ${amount} (${ethers.formatEther(amountWei)})`);
    }

    console.log("---------------------------------------------------------\n");

    // Save public data for airdrop (address + amount)
    const outputPath = path.join(__dirname, "../test-wallets.json");
    fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));
    console.log(`✅ Saved recipient list to: ${outputPath}`);

    // Save private keys for testing claims
    const secretsPath = path.join(__dirname, "../test-wallets-secrets.json");
    fs.writeFileSync(secretsPath, JSON.stringify(wallets, null, 2));
    console.log(`🔑 Saved private keys to: ${secretsPath} (DO NOT SHARE)`);

    console.log("\nTo use this data:");
    console.log("1. Upload 'test-wallets.json' in the Create Airdrop page");
    console.log("2. Or use it with the generateMerkleTree.js script");
}

generateWallets().catch(console.error);
