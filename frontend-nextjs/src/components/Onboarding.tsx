'use client';

import React, { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { generateMnemonic } from '@/lib/web3';
import { Shield, Import, Star } from 'lucide-react';

export const Onboarding: React.FC = () => {
    const { createWallet, importWallet } = useWallet();
    const [step, setStep] = useState<'welcome' | 'create' | 'import'>('welcome');
    const [tempMnemonic, setTempMnemonic] = useState('');
    const [importInput, setImportInput] = useState('');

    const handleCreateNew = () => {
        const m = generateMnemonic();
        setTempMnemonic(m);
        setStep('create');
    };

    const confirmCreate = () => {
        createWallet(tempMnemonic);
    };

    const handleImport = () => {
        importWallet(importInput);
    };

    if (step === 'welcome') {
        return (
            <div className="flex flex-col items-center justify-center space-y-8 pt-12">
                <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20 rotate-12">
                    <Star className="w-12 h-12 text-white" fill="currentColor" />
                </div>

                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold tracking-tight">Astro Wallet</h1>
                    <p className="text-slate-400">The most secure way to explore Web3.</p>
                </div>

                <div className="w-full space-y-4 pt-8">
                    <button onClick={handleCreateNew} className="btn-primary w-full flex items-center justify-center space-x-2">
                        <Shield className="w-5 h-5" />
                        <span>Create a new wallet</span>
                    </button>

                    <button onClick={() => setStep('import')} className="btn-secondary w-full flex items-center justify-center space-x-2">
                        <Import className="w-5 h-5" />
                        <span>Import existing wallet</span>
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'create') {
        return (
            <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-bold">Your Mnemonic Phrase</h2>
                <p className="text-slate-400 text-sm">Write down these 12 words and keep them safe. NEVER share them with anyone.</p>

                <div className="grid grid-cols-3 gap-3">
                    {tempMnemonic.split(' ').map((word, i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-center">
                            <span className="text-slate-500 text-xs block">{i + 1}</span>
                            <span className="font-mono text-sm">{word}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
                    <p className="text-amber-500 text-xs">If you lose these words, you will lose access to your funds forever.</p>
                </div>

                <button onClick={confirmCreate} className="btn-primary w-full"> I&apos;ve written it down </button>
                <button onClick={() => setStep('welcome')} className="text-slate-400 text-sm w-full">Back</button>
            </div>
        );
    }

    if (step === 'import') {
        return (
            <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-bold">Import Wallet</h2>
                <p className="text-slate-400 text-sm">Enter your 12-word mnemonic phrase below.</p>

                <textarea
                    className="w-full h-32 input-field font-mono text-sm"
                    placeholder="word1 word2 word3..."
                    value={importInput}
                    onChange={(e) => setImportInput(e.target.value)}
                />

                <button onClick={handleImport} className="btn-primary w-full">Import Wallet</button>
                <button onClick={() => setStep('welcome')} className="text-slate-400 text-sm w-full">Back</button>
            </div>
        );
    }

    return null;
};
