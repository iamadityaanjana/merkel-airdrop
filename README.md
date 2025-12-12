# Merkle Airdrop Dispenser

A decentralized, gas-efficient airdrop system built on Ethereum. This project uses Merkle Trees to verify token eligibility off-chain, minimizing on-chain storage costs and allowing for scalable token distribution.

## Overview

The Merkle Airdrop Dispenser allows an admin to create an airdrop by providing a list of eligible addresses and amounts. A Merkle tree is generated off-chain, and only the Merkle Root is stored on the smart contract. Users can then claim their tokens by providing a cryptographic proof (Merkle Proof) which verifies their inclusion in the tree.

**Key Features:**
- **Gas Efficiency:** Verification logic is executed on-chain using Merkle proofs, avoiding expensive storage of user lists.
- **Security:** Built with OpenZeppelin standard contracts (Ownable, ReentrancyGuard).
- **Flexibility:** Supports multiple airdrop rounds by updating the Merkle root.
- **Full Stack:** Includes minimal, modern Next.js frontend for easy interaction.

## Project Structure

- `contracts/`: Solidity smart contracts.
- `frontend/`: Next.js web application for claiming tokens.
- `scripts/`: Deployment and utility scripts.
- `test/`: Hardhat tests.
- `data/`: JSON files for generating Merkle trees.

## Prerequisites

- Node.js (v18 or later recommended)
- NPM or Yarn
- An Ethereum wallet (e.g., MetaMask)
- API Key from an RPC provider (Alchemy, Infura, etc.) for deployment.

## Setup Instructions

### 1. Installation

Clone the repository and install dependencies for both the root project (Hardhat) and the frontend.

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and provide your configuration:
- `SEPOLIA_RPC_URL`: Your RPC endpoint URL.
- `PRIVATE_KEY`: The private key of the account deploying the contracts.
- `ETHERSCAN_API_KEY`: (Optional) For verifying contracts on Etherscan.

### 3. Compilation

Compile the smart contracts:

```bash
npx hardhat compile
```

## Usage Guide

### Phase 1: Smart Contract Deployment

1.  **Deploy to Testnet (Sepolia):**

    ```bash
    npx hardhat run scripts/deploy.js --network sepolia
    ```

    This script will:
    - Deploy a Mock ERC20 token (for testing).
    - Deploy the MerkleAirdrop contract.
    - Fund the Airdrop contract.
    - Save deployment artifacts to `deployments/latest.json`.

2.  **Verify Contracts (Optional):**

    If you provided an Etherscan API key, the script output will provide commands to verify your contracts.

### Phase 2: Generating the Merkle Tree

1.  **Prepare Data:**
    Ensure you have a JSON file (e.g., `data/sample-airdrop.json`) with the list of eligible users:
    ```json
    [
      { "address": "0xUser1...", "amount": "100" },
      { "address": "0xUser2...", "amount": "50" }
    ]
    ```

2.  **Generate Tree:**
    Run the generation script:
    ```bash
    node scripts/generateMerkleTree.js data/sample-airdrop.json
    ```
    This will output the **Merkle Root**.

3.  **Update Contract:**
    Use the `setMerkleRoot` function on your deployed contract to set this new root. You can do this via Etherscan or a custom script.

### Phase 3: Frontend Client

1.  **Configure Frontend:**
    The frontend reads deployment data. Ensure `frontend/` is configured to point to your deployed contract addresses if not automatically handled by shared config.

2.  **Run Development Server:**
    ```bash
    cd frontend
    npm run dev
    ```

3.  **Claim Tokens:**
    - Open `http://localhost:3000`.
    - Connect your wallet.
    - If eligible, you will see a "Claim" button.
    - Approve the transaction to receive your tokens.

## Testing

Run the full suite of smart contract tests:

```bash
npx hardhat test
```

## License

MIT
