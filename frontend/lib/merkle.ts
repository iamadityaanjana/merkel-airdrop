import { ethers } from "ethers";

// Helper function to hash a leaf (must match contract's hashing)
export function hashLeaf(address: string, amount: string) {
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
export function createMerkleTree(claims: { address: string; amount: string }[]) {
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
        getProof: function (leaf: string) {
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
