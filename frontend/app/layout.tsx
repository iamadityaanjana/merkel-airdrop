import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import '@rainbow-me/rainbowkit/styles.css';
import { Providers } from "@/components/Providers";
import Link from "next/link";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: '--font-grotesk' });
const spaceMono = Space_Mono({ weight: ['400', '700'], subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
    title: "Merkle Airdrop",
    description: "Gas-efficient token distribution",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${spaceGrotesk.variable} ${spaceMono.variable} font-sans bg-black text-white h-screen flex flex-col overflow-hidden selection:bg-white selection:text-black`}>
                <Providers>
                    <header className="border-b border-white bg-black shrink-0 z-50">
                        <div className="max-w-7xl mx-auto flex items-stretch h-14">
                            <Link href="/" className="flex items-center px-6 border-r border-white text-lg font-bold tracking-tighter hover:bg-white hover:text-black transition-colors uppercase">
                                MerkleDrop
                            </Link>
                            <nav className="flex-1 flex justify-end">
                                <Link href="/create" className="flex items-center px-6 border-l border-white text-xs font-mono font-bold hover:bg-white hover:text-black transition-colors uppercase">Create</Link>
                                <Link href="/claim" className="flex items-center px-6 border-l border-white text-xs font-mono font-bold hover:bg-white hover:text-black transition-colors uppercase">Claim</Link>
                                <Link href="/verify" className="flex items-center px-6 border-l border-white text-xs font-mono font-bold hover:bg-white hover:text-black transition-colors uppercase">Verify</Link>
                            </nav>
                        </div>
                    </header>
                    <main className="flex-grow w-full max-w-7xl mx-auto border-x border-white overflow-auto scrollbar-hide">
                        {children}
                    </main>
                    <footer className="border-t border-b border-white bg-black text-center py-2 text-[10px] font-mono uppercase tracking-widest w-full max-w-7xl mx-auto border-x shrink-0">
                        System Status: Online | Merkle Airdrop &copy; {new Date().getFullYear()}
                    </footer>
                </Providers>
            </body>
        </html>
    );
}
