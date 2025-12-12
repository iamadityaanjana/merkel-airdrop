'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Upload, Check, AlertCircle, Copy, ArrowRight, Loader2, Terminal } from 'lucide-react';
import { ethers } from 'ethers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';

export default function CreatePage() {
    const { isConnected } = useAccount();
    const [step, setStep] = useState(1);
    const [file, setFile] = useState<File | null>(null);
    const [entries, setEntries] = useState<any[]>([]);
    const [name, setName] = useState('');
    const [tokenAddress, setTokenAddress] = useState('');
    const [contractAddress, setContractAddress] = useState('');
    const [merkleRoot, setMerkleRoot] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const uploadedFile = e.target.files?.[0];
        if (!uploadedFile) return;

        setFile(uploadedFile);
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                if (!Array.isArray(json)) throw new Error('File must be a JSON array');
                setEntries(json);
                setError('');
            } catch (err) {
                setError('Invalid JSON file');
                setFile(null);
            }
        };
        reader.readAsText(uploadedFile);
    };

    const generateRoot = async () => {
        if (!entries.length) return;
        setLoading(true);
        try {
            const response = await fetch('/api/airdrops/generate-root', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ entries }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setMerkleRoot(data.merkleRoot);
            setStep(2);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const saveAirdrop = async () => {
        if (!contractAddress) {
            setError('Contract address is required');
            return;
        }
        setLoading(true);
        try {
            const response = await fetch('/api/airdrops/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    tokenAddress,
                    contractAddress,
                    chainId: 11155111, // Default to Sepolia for now
                    entries,
                }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setStep(3);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            {/* Sidebar / Progress */}
            <div className="lg:col-span-3 border-r border-white p-6 space-y-6 bg-black flex flex-col">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold uppercase leading-none">Initialize<br />Protocol</h1>
                    <p className="font-mono text-[10px] text-gray-500">// DEPLOYMENT SEQUENCE</p>
                </div>

                <div className="space-y-px bg-white border border-white flex-grow lg:flex-grow-0">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className={`p-3 flex items-center gap-3 transition-colors ${step === i ? 'bg-white text-black' : 'bg-black text-gray-500'}`}
                        >
                            <div className="font-mono font-bold text-base">0{i}</div>
                            <div className="uppercase font-bold tracking-wider text-xs">
                                {i === 1 ? 'Upload Data' : i === 2 ? 'Deploy Contract' : 'Verification'}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="font-mono text-[10px] text-gray-500 space-y-1 pt-4 border-t border-white/20 mt-auto">
                    <p>STATUS: {loading ? 'PROCESSING...' : 'IDLE'}</p>
                    <p>NETWORK: SEPOLIA</p>
                    <p>GAS: ~LOW</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-9 p-6 lg:p-12 bg-black overflow-auto">
                <div className="max-w-xl mx-auto">
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="font-mono text-[10px] uppercase text-gray-500">Airdrop Identifier</label>
                                    <Input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="ENTER_NAME"
                                        className="text-base h-12 uppercase"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="font-mono text-[10px] uppercase text-gray-500">Token Contract Address</label>
                                    <Input
                                        value={tokenAddress}
                                        onChange={(e) => setTokenAddress(e.target.value)}
                                        placeholder="0x..."
                                        className="text-base h-12 font-mono"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="font-mono text-[10px] uppercase text-gray-500">Recipient Data (JSON)</label>
                                    <div className="border border-white border-dashed p-8 text-center hover:bg-white/5 transition-all relative group cursor-pointer">
                                        <input
                                            type="file"
                                            accept=".json"
                                            onChange={handleFileUpload}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="space-y-2">
                                            <Terminal className="w-6 h-6 mx-auto text-gray-500 group-hover:text-white transition-colors" />
                                            <div className="space-y-1 font-mono text-xs">
                                                <p className="uppercase">
                                                    {file ? file.name : "Drag_Drop_JSON"}
                                                </p>
                                                <p className="text-gray-500 text-[10px]">
                                                    // OR CLICK TO BROWSE
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    {entries.length > 0 && (
                                        <div className="flex items-center gap-2 text-green-500 font-mono text-[10px] border border-green-500 p-2">
                                            <Check className="w-3 h-3" />
                                            <span>DATA_LOADED: {entries.length} ENTRIES</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {error && (
                                <div className="border border-red-500 p-3 text-red-500 font-mono text-[10px] flex items-center gap-2 uppercase">
                                    <AlertCircle className="w-3 h-3" /> Error: {error}
                                </div>
                            )}

                            <Button
                                onClick={generateRoot}
                                disabled={!name || !tokenAddress || !entries.length || loading}
                                size="default"
                                className="w-full h-12 text-base border border-white hover:bg-white hover:text-black uppercase font-bold tracking-widest"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        COMPUTING...
                                    </>
                                ) : (
                                    <>
                                        GENERATE ROOT
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                            <div className="border border-white p-6 space-y-3">
                                <h3 className="font-bold text-base flex items-center gap-2 uppercase">
                                    <Terminal className="w-4 h-4" />
                                    Merkle Root Generated
                                </h3>
                                <div className="flex items-center gap-2 bg-white/5 p-3 border border-white/20 font-mono text-xs break-all group">
                                    <span className="text-gray-300">{merkleRoot}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => navigator.clipboard.writeText(merkleRoot)}
                                        className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hover:text-black h-8 w-8"
                                    >
                                        <Copy className="w-3 h-3" />
                                    </Button>
                                </div>
                                <p className="font-mono text-[10px] text-gray-500 uppercase">
                                    // DEPLOY CONTRACT WITH THIS ROOT<br />
                                    // PASTE ADDRESS BELOW
                                </p>
                            </div>

                            <div className="space-y-1">
                                <label className="font-mono text-[10px] uppercase text-gray-500">Deployed Contract Address</label>
                                <Input
                                    value={contractAddress}
                                    onChange={(e) => setContractAddress(e.target.value)}
                                    placeholder="0x..."
                                    className="text-base h-12 font-mono"
                                />
                            </div>

                            <Button
                                onClick={saveAirdrop}
                                disabled={!contractAddress || loading}
                                size="default"
                                className="w-full h-12 text-base border border-white hover:bg-white hover:text-black uppercase font-bold tracking-widest"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        SAVING...
                                    </>
                                ) : (
                                    'FINALIZE DEPLOYMENT'
                                )}
                            </Button>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 py-8 border border-white p-8">
                            <div className="w-16 h-16 border border-white rounded-none flex items-center justify-center mx-auto mb-6">
                                <Check className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-2xl font-bold tracking-tight uppercase">System Active</h2>
                                <p className="font-mono text-xs text-gray-400 uppercase">
                                    Airdrop deployment successful.<br />
                                    Ready for distribution.
                                </p>
                            </div>
                            <div className="pt-6">
                                <Button
                                    onClick={() => window.location.href = '/claim'}
                                    size="default"
                                    className="h-12 px-8 text-base border border-white hover:bg-white hover:text-black uppercase font-bold tracking-widest"
                                >
                                    Proceed to Claim
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
