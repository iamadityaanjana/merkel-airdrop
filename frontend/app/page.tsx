import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, Database } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Home() {
    return (
        <div className="flex flex-col h-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-white flex-grow overflow-hidden">
                <div className="p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-white flex flex-col justify-center space-y-6">
                    <div className="space-y-2">
                        <h1 className="text-5xl lg:text-7xl font-bold tracking-tighter leading-none uppercase">
                            Gas<br />Efficient<br />Drops
                        </h1>
                        <p className="text-sm font-mono text-gray-400 max-w-md">
                            // DISTRIBUTE ERC-20 TOKENS<br />
                            // MINIMAL GAS COSTS<br />
                            // MERKLE TREE VERIFICATION
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <Button asChild size="default" className="text-sm border border-white hover:bg-white hover:text-black transition-all uppercase font-bold tracking-widest">
                            <Link href="/create">
                                Initiate Drop
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="default" className="text-sm border border-white hover:bg-white hover:text-black transition-all uppercase font-bold tracking-widest">
                            <Link href="/claim">
                                Claim Tokens
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="grid grid-rows-3 h-full">
                    <div className="border-b border-white p-6 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                        <Zap className="w-8 h-8 text-white group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                            <h3 className="text-lg font-bold uppercase mb-1">Gas Optimized</h3>
                            <p className="font-mono text-xs text-gray-400">
                                Uses Merkle proofs to verify eligibility, shifting storage costs off-chain.
                            </p>
                        </div>
                    </div>
                    <div className="border-b border-white p-6 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                        <ShieldCheck className="w-8 h-8 text-white group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                            <h3 className="text-lg font-bold uppercase mb-1">Secure & Trustless</h3>
                            <p className="font-mono text-xs text-gray-400">
                                Verified by smart contracts. No centralized authority controls the distribution.
                            </p>
                        </div>
                    </div>
                    <div className="p-6 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                        <Database className="w-8 h-8 text-white group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                            <h3 className="text-lg font-bold uppercase mb-1">Off-Chain Data</h3>
                            <p className="font-mono text-xs text-gray-400">
                                Large whitelists are stored on Supabase, keeping on-chain footprint minimal.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 shrink-0">
                <div className="p-4 border-r border-white text-center">
                    <div className="text-2xl font-bold mb-1">100%</div>
                    <div className="font-mono text-[10px] uppercase text-gray-500">Decentralized</div>
                </div>
                <div className="p-4 border-r border-white text-center">
                    <div className="text-2xl font-bold mb-1">0</div>
                    <div className="font-mono text-[10px] uppercase text-gray-500">Server Costs</div>
                </div>
                <div className="p-4 border-r border-white text-center">
                    <div className="text-2xl font-bold mb-1">~50k</div>
                    <div className="font-mono text-[10px] uppercase text-gray-500">Gas Saved</div>
                </div>
                <div className="p-4 text-center">
                    <div className="text-2xl font-bold mb-1">∞</div>
                    <div className="font-mono text-[10px] uppercase text-gray-500">Scalability</div>
                </div>
            </div>
        </div>
    );
}
