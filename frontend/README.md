# Merkle Airdrop Frontend

Minimal, black & white interface for the Merkle Airdrop system.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create `.env.local` with the following:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
   NEXT_PUBLIC_ENABLE_MAINNET=false
   ```

3. **Supabase Setup**
   - Create a new Supabase project.
   - Run the SQL query in `../supabase_schema.sql` in the Supabase SQL Editor.
   - Copy the URL and Anon Key to `.env.local`.

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Features

- **Create Airdrop**: Upload JSON list, generate Merkle root, and save deployment details.
- **Claim Tokens**: Connect wallet, check eligibility, and claim tokens on-chain.
- **Verify**: Check eligibility for any address without connecting wallet.
- **Minimal UI**: Clean black and white aesthetic with mobile responsiveness.

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- RainbowKit + Wagmi + Viem
- Supabase (PostgreSQL)
