import { NextResponse } from 'next/server';
import { createMerkleTree } from '@/lib/merkle';
import { ethers } from 'ethers';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { entries } = body;

        if (!entries || !Array.isArray(entries)) {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }

        // Format entries
        const formattedEntries = entries.map((entry: any) => ({
            address: ethers.getAddress(entry.address),
            amount: entry.amount.toString(),
        }));

        // Generate tree
        const merkleTree = createMerkleTree(formattedEntries);

        return NextResponse.json({
            merkleRoot: merkleTree.root
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
