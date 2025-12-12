const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MerkleAirdrop", function () {
    let merkleAirdrop;
    let token;
    let owner;
    let addr1;
    let addr2;
    let addr3;
    let addrs;
    let merkleTree;
    let merkleRoot;
    let claimData;

    // Helper function to hash a leaf (must match contract's hashing)
    function hashLeaf(address, amount) {
        // First hash: keccak256(abi.encode(address, amount))
        const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
            ["address", "uint256"],
            [address, amount]
        );
        const firstHash = ethers.keccak256(encoded);

        // Second hash: keccak256(bytes.concat(firstHash))
        // This matches: keccak256(bytes.concat(keccak256(abi.encode(msg.sender, amount))))
        return ethers.keccak256(firstHash);
    }

    // Helper function to create a simple Merkle tree (for testing)
    function createMerkleTree(claims) {
        const leaves = claims.map((claim) => hashLeaf(claim.address, claim.amount));

        // Simple Merkle tree implementation for testing
        let currentLevel = leaves;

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
            currentLevel = nextLevel;
        }

        return {
            root: currentLevel[0],
            leaves: leaves,
            getProof: function (leaf) {
                let proof = [];
                let index = this.leaves.indexOf(leaf);
                let level = this.leaves;

                while (level.length > 1) {
                    const nextLevel = [];
                    for (let i = 0; i < level.length; i += 2) {
                        if (i + 1 < level.length) {
                            const left = level[i];
                            const right = level[i + 1];

                            if (i === index || i + 1 === index) {
                                proof.push(i === index ? right : left);
                            }

                            const combined = left < right
                                ? ethers.keccak256(ethers.concat([left, right]))
                                : ethers.keccak256(ethers.concat([right, left]));
                            nextLevel.push(combined);

                            if (i === index || i + 1 === index) {
                                index = Math.floor(i / 2);
                            }
                        } else {
                            nextLevel.push(level[i]);
                            if (i === index) {
                                index = Math.floor(i / 2);
                            }
                        }
                    }
                    level = nextLevel;
                }

                return proof;
            }
        };
    }

    // Helper function to get proof for an address
    function getProof(tree, address, amount) {
        const leaf = hashLeaf(address, amount);
        return tree.getProof(leaf);
    }

    beforeEach(async function () {
        // Get signers
        [owner, addr1, addr2, addr3, ...addrs] = await ethers.getSigners();

        // Deploy MockERC20
        const MockERC20 = await ethers.getContractFactory("MockERC20");
        token = await MockERC20.deploy("Test Token", "TEST", 1000000);
        await token.waitForDeployment();

        // Create claim data
        claimData = [
            { address: addr1.address, amount: ethers.parseEther("100") },
            { address: addr2.address, amount: ethers.parseEther("200") },
            { address: addr3.address, amount: ethers.parseEther("300") },
        ];

        // Create Merkle tree
        merkleTree = createMerkleTree(claimData);
        merkleRoot = merkleTree.root;

        // Deploy MerkleAirdrop
        const MerkleAirdrop = await ethers.getContractFactory("MerkleAirdrop");
        merkleAirdrop = await MerkleAirdrop.deploy(
            await token.getAddress(),
            merkleRoot
        );
        await merkleAirdrop.waitForDeployment();

        // Fund the airdrop contract
        const totalAmount = ethers.parseEther("1000");
        await token.transfer(await merkleAirdrop.getAddress(), totalAmount);
    });

    describe("Deployment", function () {
        it("Should set the correct token address", async function () {
            expect(await merkleAirdrop.token()).to.equal(await token.getAddress());
        });

        it("Should set the correct Merkle root", async function () {
            expect(await merkleAirdrop.merkleRoot()).to.equal(merkleRoot);
        });

        it("Should set the correct owner", async function () {
            expect(await merkleAirdrop.owner()).to.equal(owner.address);
        });

        it("Should not be paused initially", async function () {
            expect(await merkleAirdrop.paused()).to.equal(false);
        });

        it("Should revert if token address is zero", async function () {
            const MerkleAirdrop = await ethers.getContractFactory("MerkleAirdrop");
            await expect(
                MerkleAirdrop.deploy(ethers.ZeroAddress, merkleRoot)
            ).to.be.revertedWithCustomError(merkleAirdrop, "ZeroAddress");
        });
    });

    describe("Claiming", function () {
        it("Should allow valid claim", async function () {
            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            await expect(
                merkleAirdrop.connect(addr1).claim(claim.amount, proof)
            )
                .to.emit(merkleAirdrop, "Claimed")
                .withArgs(addr1.address, claim.amount);

            expect(await token.balanceOf(addr1.address)).to.equal(claim.amount);
            expect(await merkleAirdrop.hasClaimed(addr1.address)).to.equal(true);
        });

        it("Should allow multiple different users to claim", async function () {
            // First user claims
            const claim1 = claimData[0];
            const proof1 = getProof(merkleTree, claim1.address, claim1.amount);
            await merkleAirdrop.connect(addr1).claim(claim1.amount, proof1);

            // Second user claims
            const claim2 = claimData[1];
            const proof2 = getProof(merkleTree, claim2.address, claim2.amount);
            await merkleAirdrop.connect(addr2).claim(claim2.amount, proof2);

            expect(await token.balanceOf(addr1.address)).to.equal(claim1.amount);
            expect(await token.balanceOf(addr2.address)).to.equal(claim2.amount);
        });

        it("Should reject invalid proof", async function () {
            const claim = claimData[0];
            const wrongProof = getProof(merkleTree, claimData[1].address, claimData[1].amount);

            await expect(
                merkleAirdrop.connect(addr1).claim(claim.amount, wrongProof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "InvalidProof");
        });

        it("Should reject claim with wrong amount", async function () {
            const claim = claimData[0];
            const wrongAmount = ethers.parseEther("999");
            const proof = getProof(merkleTree, claim.address, claim.amount);

            await expect(
                merkleAirdrop.connect(addr1).claim(wrongAmount, proof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "InvalidProof");
        });

        it("Should reject double claim", async function () {
            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            // First claim succeeds
            await merkleAirdrop.connect(addr1).claim(claim.amount, proof);

            // Second claim fails
            await expect(
                merkleAirdrop.connect(addr1).claim(claim.amount, proof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "AlreadyClaimed");
        });

        it("Should reject claim for non-whitelisted address", async function () {
            const nonWhitelistedAddr = addrs[0];
            const fakeAmount = ethers.parseEther("100");
            const fakeProof = getProof(merkleTree, claimData[0].address, claimData[0].amount);

            await expect(
                merkleAirdrop.connect(nonWhitelistedAddr).claim(fakeAmount, fakeProof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "InvalidProof");
        });

        it("Should reject claim with zero amount", async function () {
            const proof = getProof(merkleTree, claimData[0].address, claimData[0].amount);

            await expect(
                merkleAirdrop.connect(addr1).claim(0, proof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "ZeroAmount");
        });

        it("Should reject claim when paused", async function () {
            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            await merkleAirdrop.pause();

            await expect(
                merkleAirdrop.connect(addr1).claim(claim.amount, proof)
            ).to.be.revertedWithCustomError(merkleAirdrop, "ContractPaused");
        });
    });

    describe("Merkle Root Update", function () {
        it("Should allow owner to update Merkle root", async function () {
            const newClaimData = [
                { address: addrs[0].address, amount: ethers.parseEther("500") },
            ];
            const newTree = createMerkleTree(newClaimData);
            const newRoot = newTree.root;

            await expect(merkleAirdrop.setMerkleRoot(newRoot))
                .to.emit(merkleAirdrop, "MerkleRootUpdated")
                .withArgs(newRoot);

            expect(await merkleAirdrop.merkleRoot()).to.equal(newRoot);
        });

        it("Should reject non-owner updating Merkle root", async function () {
            const newRoot = ethers.hexlify(ethers.randomBytes(32));

            await expect(
                merkleAirdrop.connect(addr1).setMerkleRoot(newRoot)
            ).to.be.revertedWithCustomError(merkleAirdrop, "OwnableUnauthorizedAccount");
        });

        it("Should allow claims with new root after update", async function () {
            // Create new claim data
            const newClaimData = [
                { address: addrs[0].address, amount: ethers.parseEther("500") },
            ];
            const newTree = createMerkleTree(newClaimData);
            const newRoot = newTree.root;

            // Update root
            await merkleAirdrop.setMerkleRoot(newRoot);

            // Claim with new proof
            const proof = getProof(newTree, addrs[0].address, ethers.parseEther("500"));
            await merkleAirdrop.connect(addrs[0]).claim(ethers.parseEther("500"), proof);

            expect(await token.balanceOf(addrs[0].address)).to.equal(
                ethers.parseEther("500")
            );
        });
    });

    describe("Token Withdrawal", function () {
        it("Should allow owner to withdraw tokens", async function () {
            const withdrawAmount = ethers.parseEther("100");
            const initialBalance = await token.balanceOf(owner.address);

            await expect(merkleAirdrop.withdrawTokens(withdrawAmount))
                .to.emit(merkleAirdrop, "TokensWithdrawn")
                .withArgs(owner.address, withdrawAmount);

            expect(await token.balanceOf(owner.address)).to.equal(
                initialBalance + withdrawAmount
            );
        });

        it("Should reject non-owner withdrawing tokens", async function () {
            const withdrawAmount = ethers.parseEther("100");

            await expect(
                merkleAirdrop.connect(addr1).withdrawTokens(withdrawAmount)
            ).to.be.revertedWithCustomError(merkleAirdrop, "OwnableUnauthorizedAccount");
        });

        it("Should reject withdrawal of zero amount", async function () {
            await expect(
                merkleAirdrop.withdrawTokens(0)
            ).to.be.revertedWithCustomError(merkleAirdrop, "ZeroAmount");
        });
    });

    describe("Pause Functionality", function () {
        it("Should allow owner to pause", async function () {
            await expect(merkleAirdrop.pause())
                .to.emit(merkleAirdrop, "Paused")
                .withArgs(true);

            expect(await merkleAirdrop.paused()).to.equal(true);
        });

        it("Should allow owner to unpause", async function () {
            await merkleAirdrop.pause();

            await expect(merkleAirdrop.unpause())
                .to.emit(merkleAirdrop, "Paused")
                .withArgs(false);

            expect(await merkleAirdrop.paused()).to.equal(false);
        });

        it("Should reject non-owner pausing", async function () {
            await expect(
                merkleAirdrop.connect(addr1).pause()
            ).to.be.revertedWithCustomError(merkleAirdrop, "OwnableUnauthorizedAccount");
        });

        it("Should allow claims after unpause", async function () {
            await merkleAirdrop.pause();
            await merkleAirdrop.unpause();

            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            await expect(
                merkleAirdrop.connect(addr1).claim(claim.amount, proof)
            ).to.emit(merkleAirdrop, "Claimed");
        });
    });

    describe("View Functions", function () {
        it("Should return correct contract balance", async function () {
            const balance = await merkleAirdrop.getContractBalance();
            expect(balance).to.equal(ethers.parseEther("1000"));
        });

        it("Should verify valid proof", async function () {
            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            const isValid = await merkleAirdrop.verifyProof(
                claim.address,
                claim.amount,
                proof
            );
            expect(isValid).to.equal(true);
        });

        it("Should reject invalid proof in verification", async function () {
            const claim = claimData[0];
            const wrongProof = getProof(merkleTree, claimData[1].address, claimData[1].amount);

            const isValid = await merkleAirdrop.verifyProof(
                claim.address,
                claim.amount,
                wrongProof
            );
            expect(isValid).to.equal(false);
        });
    });

    describe("Gas Optimization", function () {
        it("Should use reasonable gas for claim", async function () {
            const claim = claimData[0];
            const proof = getProof(merkleTree, claim.address, claim.amount);

            const tx = await merkleAirdrop.connect(addr1).claim(claim.amount, proof);
            const receipt = await tx.wait();

            // Gas should be well under 100k for a claim
            expect(receipt.gasUsed).to.be.lessThan(100000n);
        });
    });
});
