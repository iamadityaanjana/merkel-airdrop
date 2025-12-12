'use client';

import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Loader2, Check, AlertCircle, Gift } from 'lucide-react';
import { MERKLE_AIRDROP_ABI } from '@/lib/abi';
import { ethers } from 'ethers';

export default function ClaimPage() {
    const { address, isConnected } = useAccount();
    const [loading, setLoading] = useState(false);
    const [airdrops, setAirdrops] = useState<any[]>([]);
    const [selectedAirdrop, setSelectedAirdrop] = useState<any>(null);
    const [error, setError] = useState('');

    // Fetch eligible airdrops when wallet connects
    useEffect(() => {
        if (isConnected && address) {
            fetchEligibleAirdrops(address);
        }
    }, [isConnected, address]);

    const fetchEligibleAirdrops = async (userAddress: string) => {
        setLoading(true);
        try {
            const response = await fetch(`/api/airdrops/check?address=${userAddress}`);
            const data = await response.json();

            if (data.error) throw new Error(data.error);
            setAirdrops(data.airdrops || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
    });

    const handleClaim = () => {
        if (!selectedAirdrop) return;

        writeContract({
            address: selectedAirdrop.contractAddress as `0x${string}`,
            abi: MERKLE_AIRDROP_ABI,
            functionName: 'claim',
            args: [BigInt(selectedAirdrop.amount), selectedAirdrop.proof],
        });
    };

    // Check if already claimed (read from contract)
    const { data: hasClaimed } = useReadContract({
        address: selectedAirdrop?.contractAddress as `0x${string}`,
        abi: MERKLE_AIRDROP_ABI,
        functionName: 'hasClaimed',
        args: [address as `0x${string}`],
        query: {
            enabled: !!selectedAirdrop && !!address,
        }
    });

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold">CLAIM TOKENS</h1>
                <p className="text-gray-400">Connect wallet to check eligibility</p>
            </div>

            <div className="flex justify-center">
                <ConnectButton />
            </div>

            {!isConnected ? (
                <div className="text-center py-12 border border-white/10 bg-white/5">
                    <p className="text-gray-400">Please connect your wallet to continue</p>
                </div>
            ) : loading ? (
                <div className="text-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p className="text-gray-400">Checking eligibility...</p>
                </div>
            ) : airdrops.length === 0 ? (
                <div className="text-center py-12 border border-white/10 bg-white/5">
                    <p className="text-gray-400">No eligible airdrops found for this address.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Available Claims</h2>
                    {airdrops.map((airdrop) => (
                        <div
                            key={airdrop.airdropId}
                            className={`border p-6 transition-all cursor-pointer ${selectedAirdrop?.airdropId === airdrop.airdropId
                                    ? 'border-white bg-white/10'
                                    : 'border-white/10 hover:border-white/30'
                                }`}
                            onClick={() => setSelectedAirdrop(airdrop)}
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg">{airdrop.name}</h3>
                                    <p className="text-sm text-gray-400 font-mono">{airdrop.tokenAddress}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-bold">
                                        {ethers.formatEther(airdrop.amount)} TOKENS
                                    </p>
                                    <p className="text-xs text-gray-500">Amount</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedAirdrop && (
                <div className="border-t border-white/10 pt-8 animate-in fade-in">
                    <div className="bg-white/5 border border-white/10 p-6 space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white text-black flex items-center justify-center">
                                <Gift className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold">Ready to Claim</h3>
                                <p className="text-sm text-gray-400">
                                    You are eligible for {ethers.formatEther(selectedAirdrop.amount)} tokens
                                </p>
                            </div>
                        </div>

                        {hasClaimed ? (
                            <div className="bg-green-500/10 border border-green-500/20 p-4 text-green-500 flex items-center gap-2">
                                <Check className="w-4 h-4" /> You have already claimed these tokens.
                            </div>
                        ) : (
                            <button
                                onClick={handleClaim}
                                disabled={isPending || isConfirming}
                                className="w-full bg-white text-black font-bold py-4 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                            >
                                {isPending || isConfirming ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        {isPending ? 'CONFIRM IN WALLET...' : 'CLAIMING...'}
                                    </>
                                ) : (
                                    'CLAIM TOKENS'
                                )}
                            </button>
                        )}

                        {(writeError || error) && (
                            <div className="bg-red-500/10 border border-red-500/20 p-4 text-red-500 text-sm flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {writeError?.message || error}
                            </div>
                        )}

                        {isConfirmed && (
                            <div className="bg-green-500/10 border border-green-500/20 p-4 text-green-500 flex items-center gap-2">
                                <Check className="w-4 h-4" /> Claim successful! Tokens added to your wallet.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
