-- Create table for airdrops
CREATE TABLE public.airdrops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    token_address TEXT NOT NULL,
    contract_address TEXT NOT NULL,
    merkle_root TEXT NOT NULL,
    chain_id INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create table for entries (whitelist)
CREATE TABLE public.entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    airdrop_id UUID NOT NULL REFERENCES public.airdrops(id) ON DELETE CASCADE,
    address TEXT NOT NULL,
    amount TEXT NOT NULL,
    proof JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create index for faster lookups
CREATE INDEX idx_entries_address ON public.entries(address);
CREATE INDEX idx_entries_airdrop_id ON public.entries(airdrop_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.airdrops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

-- Create policies (Public read access)
CREATE POLICY "Enable read access for all users" ON public.airdrops FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.entries FOR SELECT USING (true);

-- Create policies (Public insert access for demo purposes - in production, restrict this!)
CREATE POLICY "Enable insert access for all users" ON public.airdrops FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable insert access for all users" ON public.entries FOR INSERT WITH CHECK (true);
