import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ethers } from 'ethers';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const chainId = searchParams.get('chainId');

    if (!address) {
        return NextResponse.json({ error: 'Address is required' }, { status: 400 });
    }

    try {
        const checksummedAddress = ethers.getAddress(address);

        // Query entries for this address
        let query = supabase
            .from('entries')
            .select(`
        amount,
        proof,
        airdrops (
          id,
          name,
          token_address,
          contract_address,
          chain_id
        )
      `)
            .eq('address', checksummedAddress);

        // Filter by chainId if provided
        if (chainId) {
            // This is a bit complex with the join, so we'll filter in memory or do a better query
            // For simplicity, let's fetch all and filter
        }

        const { data, error } = await query;

        if (error) {
            return NextResponse.json({ error: 'Database error' }, { status: 500 });
        }

        // Transform data
        const eligibleAirdrops = data
            .map((entry: any) => ({
                airdropId: entry.airdrops.id,
                name: entry.airdrops.name,
                tokenAddress: entry.airdrops.token_address,
                contractAddress: entry.airdrops.contract_address,
                chainId: entry.airdrops.chain_id,
                amount: entry.amount,
                proof: entry.proof,
            }))
            .filter((item) => !chainId || item.chainId.toString() === chainId);

        return NextResponse.json({
            eligible: eligibleAirdrops.length > 0,
            airdrops: eligibleAirdrops
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
