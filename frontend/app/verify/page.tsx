'use client';

import { useState } from 'react';
import { Search, Loader2, Check, X } from 'lucide-react';
import { ethers } from 'ethers';

export default function VerifyPage() {
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');
    const [searched, setSearched] = useState(false);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!address) return;

        setLoading(true);
        setError('');
        setResult(null);
        setSearched(false);

        try {
            if (!ethers.isAddress(address)) {
                throw new Error('Invalid Ethereum address');
            }

            const response = await fetch(`/api/airdrops/check?address=${address}`);
            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setResult(data);
            setSearched(true);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold">VERIFY ELIGIBILITY</h1>
                <p className="text-gray-400">Check if an address is eligible for any airdrops</p>
            </div>

            <form onSubmit={handleVerify} className="relative">
                <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter wallet address (0x...)"
                    className="w-full bg-transparent border-b border-white/20 py-4 pl-4 pr-12 text-xl focus:border-white outline-none transition-colors font-mono"
                />
                <button
                    type="submit"
                    disabled={loading || !address}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                </button>
            </form>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 text-red-500 flex items-center gap-2 animate-in fade-in">
                    <X className="w-4 h-4" /> {error}
                </div>
            )}

            {searched && result && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    {result.eligible ? (
                        <div className="space-y-4">
                            <div className="bg-green-500/10 border border-green-500/20 p-4 text-green-500 flex items-center gap-2">
                                <Check className="w-5 h-5" /> Address is eligible for {result.airdrops.length} airdrop(s)
                            </div>

                            {result.airdrops.map((airdrop: any) => (
                                <div key={airdrop.airdropId} className="border border-white/10 p-6 bg-white/5">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg">{airdrop.name}</h3>
                                            <p className="text-sm text-gray-400 font-mono mt-1">{airdrop.tokenAddress}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold">{ethers.formatEther(airdrop.amount)}</p>
                                            <p className="text-xs text-gray-500">TOKENS</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white/5 border border-white/10 p-8 text-center">
                            <p className="text-gray-400">No eligible airdrops found for this address.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
