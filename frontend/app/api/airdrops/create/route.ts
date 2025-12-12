import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { createMerkleTree, hashLeaf } from '@/lib/merkle';
import { ethers } from 'ethers';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, tokenAddress, contractAddress, chainId, entries } = body;

        if (!name || !tokenAddress || !contractAddress || !entries || !Array.isArray(entries)) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }

        // 1. Generate Merkle Tree
        const formattedEntries = entries.map((entry: any) => ({
            address: ethers.getAddress(entry.address), // Checksum address
            amount: entry.amount.toString(),
        }));

        const merkleTree = createMerkleTree(formattedEntries);
        const root = merkleTree.root;

        // 2. Save Airdrop to Supabase
        const { data: airdrop, error: airdropError } = await supabase
            .from('airdrops')
            .insert({
                name,
                token_address: tokenAddress,
                contract_address: contractAddress,
                merkle_root: root,
                chain_id: chainId,
            })
            .select()
            .single();

        if (airdropError) {
            console.error('Error creating airdrop:', airdropError);
            return NextResponse.json({ error: 'Failed to create airdrop' }, { status: 500 });
        }

        // 3. Generate Proofs and Save Entries
        const entriesToInsert = formattedEntries.map((entry) => {
            const leaf = hashLeaf(entry.address, entry.amount);
            const proof = merkleTree.getProof(leaf);

            return {
                airdrop_id: airdrop.id,
                address: entry.address,
                amount: entry.amount,
                proof: proof,
            };
        });

        // Insert in batches to avoid limits
        const BATCH_SIZE = 100;
        for (let i = 0; i < entriesToInsert.length; i += BATCH_SIZE) {
            const batch = entriesToInsert.slice(i, i + BATCH_SIZE);
            const { error: entriesError } = await supabase
                .from('entries')
                .insert(batch);

            if (entriesError) {
                console.error('Error inserting entries:', entriesError);
                // In a real app, we might want to rollback here
                return NextResponse.json({ error: 'Failed to save entries' }, { status: 500 });
            }
        }

        return NextResponse.json({
            success: true,
            airdropId: airdrop.id,
            merkleRoot: root
        });

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
