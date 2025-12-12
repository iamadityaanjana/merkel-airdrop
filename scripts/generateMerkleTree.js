const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

/**
 * Generates a Merkle tree from a list of addresses and amounts
 */

// Helper function to hash a leaf (must match contract's hashing)
function hashLeaf(address, amount) {
    // First hash: keccak256(abi.encode(address, amount))
    const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
        ["address", "uint256"],
        [address, amount]
    );
    const firstHash = ethers.keccak256(encoded);

    // Second hash: keccak256(bytes.concat(firstHash))
    return ethers.keccak256(firstHash);
}

// Helper function to create a Merkle tree
function createMerkleTree(claims) {
    const leaves = claims.map((claim) => hashLeaf(claim.address, claim.amount));

    // Simple Merkle tree implementation
    let currentLevel = leaves;
    const tree = [leaves]; // Store all levels for proof generation

    while (currentLevel.length > 1) {
        const nextLevel = [];
        for (let i = 0; i < currentLevel.length; i += 2) {
            if (i + 1 < currentLevel.length) {
                const left = currentLevel[i];
                const right = currentLevel[i + 1];
                const combined = left < right
                    ? ethers.keccak256(ethers.concat([left, right]))
                    : ethers.keccak256(ethers.concat([right, left]));
                nextLevel.push(combined);
            } else {
                nextLevel.push(currentLevel[i]);
            }
        }
        tree.push(nextLevel);
        currentLevel = nextLevel;
    }

    return {
        root: currentLevel[0],
        leaves: leaves,
        tree: tree,
        getProof: function (leaf) {
            let proof = [];
            let index = this.leaves.indexOf(leaf);

            for (let levelIndex = 0; levelIndex < this.tree.length - 1; levelIndex++) {
                const level = this.tree[levelIndex];
                const isRightNode = index % 2 === 1;
                const siblingIndex = isRightNode ? index - 1 : index + 1;

                if (siblingIndex < level.length) {
                    proof.push(level[siblingIndex]);
                }

                index = Math.floor(index / 2);
            }

            return proof;
        }
    };
}

/**
 * Main function to generate Merkle tree and proofs
 */
async function generateMerkleData(inputFile, outputDir) {
    console.log("🌳 Merkle Tree Generator\n");
    console.log("Reading input file:", inputFile);

    // Read the input file
    const rawData = fs.readFileSync(inputFile, "utf8");
    const claimData = JSON.parse(rawData);

    console.log(`Found ${claimData.length} addresses\n`);

    // Validate and sanitize data
    const sanitizedClaims = claimData.map((claim, index) => {
        // Validate address
        if (!ethers.isAddress(claim.address)) {
            throw new Error(`Invalid address at index ${index}: ${claim.address}`);
        }

        // Checksum the address
        const checksummedAddress = ethers.getAddress(claim.address);

        // Parse amount (supports both string and number)
        let amount;
        if (typeof claim.amount === "string") {
            // If it's already in wei (no decimal point), use as is
            if (!claim.amount.includes(".")) {
                amount = BigInt(claim.amount);
            } else {
                // Parse as ether and convert to wei
                amount = ethers.parseEther(claim.amount);
            }
        } else {
            // Assume it's a number in ether
            amount = ethers.parseEther(claim.amount.toString());
        }

        return {
            address: checksummedAddress,
            amount: amount.toString(),
        };
    });

    console.log("✅ Data sanitized and validated");

    // Create Merkle tree
    console.log("Building Merkle tree...");
    const merkleTree = createMerkleTree(
        sanitizedClaims.map(c => ({ address: c.address, amount: BigInt(c.amount) }))
    );

    console.log("✅ Merkle tree built");
    console.log("Merkle Root:", merkleTree.root);

    // Generate proofs for each address
    console.log("\nGenerating proofs...");
    const proofs = {};

    sanitizedClaims.forEach((claim) => {
        const leaf = hashLeaf(claim.address, BigInt(claim.amount));
        const proof = merkleTree.getProof(leaf);

        proofs[claim.address] = {
            amount: claim.amount,
            proof: proof,
        };
    });

    console.log("✅ Proofs generated");

    // Create output directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Save merkle root
    const rootData = {
        merkleRoot: merkleTree.root,
        totalAddresses: sanitizedClaims.length,
        totalAmount: sanitizedClaims.reduce(
            (sum, claim) => sum + BigInt(claim.amount),
            BigInt(0)
        ).toString(),
        generatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(
        path.join(outputDir, "merkle-root.json"),
        JSON.stringify(rootData, null, 2)
    );

    // Save proofs
    fs.writeFileSync(
        path.join(outputDir, "merkle-proofs.json"),
        JSON.stringify(proofs, null, 2)
    );

    // Save sanitized claims
    fs.writeFileSync(
        path.join(outputDir, "sanitized-claims.json"),
        JSON.stringify(sanitizedClaims, null, 2)
    );

    console.log("\n✅ Files saved to:", outputDir);
    console.log("   - merkle-root.json");
    console.log("   - merkle-proofs.json");
    console.log("   - sanitized-claims.json");

    console.log("\n📋 Summary:");
    console.log("   Merkle Root:", merkleTree.root);
    console.log("   Total Addresses:", sanitizedClaims.length);
    console.log("   Total Amount:", ethers.formatEther(rootData.totalAmount), "tokens");

    console.log("\n🚀 Next Steps:");
    console.log("   1. Deploy your contract (or use existing deployment)");
    console.log("   2. Call setMerkleRoot() with the root hash above");
    console.log("   3. Fund the contract with tokens");
    console.log("   4. Use merkle-proofs.json in your frontend");
}

// Example usage
if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.length < 1) {
        console.log("Usage: node generateMerkleTree.js <input-file> [output-dir]");
        console.log("\nExample:");
        console.log("  node scripts/generateMerkleTree.js data/airdrop-list.json data/merkle");
        console.log("\nInput file format (JSON):");
        console.log("  [");
        console.log('    { "address": "0x123...", "amount": "100" },');
        console.log('    { "address": "0x456...", "amount": "200.5" }');
        console.log("  ]");
        console.log("\nAmount can be:");
        console.log("  - A number (treated as ether): 100");
        console.log('  - A string with decimals (treated as ether): "100.5"');
        console.log('  - A string without decimals (treated as wei): "100000000000000000000"');
        process.exit(1);
    }

    const inputFile = args[0];
    const outputDir = args[1] || "data/merkle";

    generateMerkleData(inputFile, outputDir)
        .then(() => {
            console.log("\n✅ Done!");
            process.exit(0);
        })
        .catch((error) => {
            console.error("\n❌ Error:", error.message);
            process.exit(1);
        });
}

module.exports = { generateMerkleData, createMerkleTree, hashLeaf };
