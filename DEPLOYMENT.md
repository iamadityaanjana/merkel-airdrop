# Sepolia Testnet Deployment Guide

This guide walks you through deploying the Merkle Airdrop contracts to Sepolia testnet.

## Prerequisites

- [ ] Node.js and npm installed
- [ ] MetaMask or another Ethereum wallet
- [ ] Sepolia ETH for gas fees

## Step 1: Get Sepolia ETH

You need Sepolia ETH to pay for deployment gas fees.

**Faucets:**
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)
- [QuickNode Sepolia Faucet](https://faucet.quicknode.com/ethereum/sepolia)

**Amount needed:** ~0.05 Sepolia ETH should be sufficient

## Step 2: Set Up RPC Provider

You need a Sepolia RPC endpoint. Choose one:

### Option A: Alchemy (Recommended)
1. Go to [Alchemy](https://www.alchemy.com/)
2. Create a free account
3. Create a new app on Sepolia network
4. Copy the HTTPS URL

### Option B: Infura
1. Go to [Infura](https://www.infura.io/)
2. Create a free account
3. Create a new project
4. Copy the Sepolia endpoint URL

### Option C: Public RPC (Not recommended for production)
```
https://rpc.sepolia.org
```

## Step 3: Configure Environment

1. **Copy the environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file:**
   ```bash
   # Your wallet private key (NEVER share this!)
   PRIVATE_KEY=your_private_key_here
   
   # Sepolia RPC URL from Step 2
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   
   # Etherscan API key (for verification)
   ETHERSCAN_API_KEY=your_etherscan_api_key
   ```

3. **Get your private key:**
   - In MetaMask: Settings → Security & Privacy → Show Private Key
   - ⚠️ **NEVER share or commit this key!**

4. **Get Etherscan API key:**
   - Go to [Etherscan](https://etherscan.io/)
   - Create account and generate API key
   - This is for contract verification (optional but recommended)

## Step 4: Deploy Contracts

Run the deployment script:

```bash
npm run deploy:sepolia
```

**Expected output:**
```
Starting deployment...
Deploying contracts with account: 0x...
Account balance: 0.05 ETH

Deploying MockERC20 token...
MockERC20 deployed to: 0x...

Deploying MerkleAirdrop contract...
MerkleAirdrop deployed to: 0x...

Funding airdrop contract with 100000.0 tokens...
Airdrop contract funded successfully

 Deployment info saved to: deployments/latest.json
```

**Save these addresses!** You'll need them for the next steps.

## Step 5: Verify Contracts on Etherscan

Make your contracts readable on Etherscan:

```bash
npm run verify:sepolia
```

**Expected output:**
```
Verifying contracts from deployment:
 MockERC20 verified successfully
 MerkleAirdrop verified successfully

View your contracts on Etherscan:
Token:    https://sepolia.etherscan.io/address/0x...
Airdrop:  https://sepolia.etherscan.io/address/0x...
```

Now anyone can read your contract code on Etherscan!

## Step 6: Generate Merkle Tree

Create your airdrop list in JSON format:

```json
[
  {
    "address": "0x1234567890123456789012345678901234567890",
    "amount": "100"
  },
  {
    "address": "0x0987654321098765432109876543210987654321",
    "amount": "250.5"
  }
]
```

Save as `data/my-airdrop.json`, then generate the Merkle tree:

```bash
node scripts/generateMerkleTree.js data/my-airdrop.json data/merkle
```

**Output:**
```
 Merkle Tree Generator
Found 2 addresses
 Merkle tree built
Merkle Root: 0x...

 Summary:
   Merkle Root: 0x...
   Total Addresses: 2
   Total Amount: 350.5 tokens
```

**Save the Merkle Root!** You'll need it in the next step.

## Step 7: Update Contract with Real Merkle Root

The contract was deployed with a temporary root. Update it with your real Merkle root:

### Option A: Using Etherscan (Easiest)

1. Go to your MerkleAirdrop contract on Sepolia Etherscan
2. Click "Contract" → "Write Contract"
3. Click "Connect to Web3" and connect MetaMask
4. Find `setMerkleRoot` function
5. Paste your Merkle root from Step 6
6. Click "Write" and confirm transaction

### Option B: Using Hardhat Console

```bash
npx hardhat console --network sepolia
```

Then in the console:
```javascript
const MerkleAirdrop = await ethers.getContractFactory("MerkleAirdrop");
const airdrop = await MerkleAirdrop.attach("YOUR_AIRDROP_ADDRESS");
await airdrop.setMerkleRoot("YOUR_MERKLE_ROOT");
```

## Step 8: Test a Claim

Test that claims work correctly:

1. **Get a test address and proof** from `data/merkle/merkle-proofs.json`
2. **Use Etherscan Write Contract:**
   - Go to your contract on Etherscan
   - Click "Write Contract"
   - Find `claim` function
   - Enter amount and proof array
   - Click "Write" and confirm

3. **Verify the claim:**
   - Check `hasClaimed` for the address (should be `true`)
   - Check token balance of the address

## Troubleshooting

### "Insufficient funds" error
- You need more Sepolia ETH
- Visit a faucet and request more

### "Invalid proof" error
- Make sure you updated the Merkle root (Step 7)
- Verify the proof matches the address and amount
- Check that the address hasn't already claimed

### "Transaction failed" error
- Check that the contract has enough tokens
- Verify the Merkle root is set correctly
- Make sure the contract isn't paused

### Contract not verified
- Check your Etherscan API key in `.env`
- Try running verification again: `npm run verify:sepolia`
- Manually verify on Etherscan if needed

## Next Steps

 **Contracts deployed and verified**
 **Merkle tree generated**
 **Test claim successful**

Now you can:
1. Build a frontend for users to claim (Phase 3)
2. Share the contract address with eligible users
3. Monitor claims on Etherscan

## Important Notes

> [!WARNING]
> **This is a testnet deployment!**
> - Sepolia tokens have no real value
> - Use this to test before mainnet
> - Test thoroughly with multiple users

> [!IMPORTANT]
> **Before Mainnet:**
> - Get a professional security audit
> - Test all edge cases
> - Verify gas costs are acceptable
> - Have an emergency plan

## Useful Links

- **Sepolia Etherscan:** https://sepolia.etherscan.io/
- **Sepolia Faucet:** https://sepoliafaucet.com/
- **Alchemy:** https://www.alchemy.com/
- **Hardhat Docs:** https://hardhat.org/docs

---

**Need help?** Check the main [README.md](file:///Users/adityaanjana/Desktop/merkel-airdrop/README.md) for more information.
