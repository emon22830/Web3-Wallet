'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@/context/WalletContext';
import { getBalance, getTokenBalance, NETWORKS } from '@/lib/web3';
import { CONTRACT_ADDRESSES } from '@/lib/constants';
import { Copy, Send, Download, Settings, RefreshCw, Layers, History, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const Dashboard: React.FC = () => {
    const [balance, setBalance] = useState('0.00');
    const [tokenBalance, setTokenBalance] = useState('0.00');
    const [activeTab, setActiveTab] = useState<'tokens' | 'multisig'>('tokens');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showReceive, setShowReceive] = useState(false);
    const [showSend, setShowSend] = useState(false);
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [isSending, setIsSending] = useState(false);
    const { activeAccount, currentNetwork, provider, setNetwork, logout, sendTransaction } = useWallet();

    const fetchBalance = async () => {
        if (activeAccount) {
            setIsRefreshing(true);
            try {
                const [b, tb] = await Promise.all([
                    getBalance(activeAccount.address, provider),
                    getTokenBalance(activeAccount.address, CONTRACT_ADDRESSES.WALLET_TOKEN, provider)
                ]);
                setBalance(parseFloat(b).toFixed(4));
                setTokenBalance(parseFloat(tb).toFixed(2));
            } catch (err) {
                console.error(err);
            } finally {
                setIsRefreshing(false);
            }
        }
    };

    useEffect(() => {
        fetchBalance();
    }, [activeAccount, provider]);

    const copyAddress = () => {
        if (activeAccount) {
            navigator.clipboard.writeText(activeAccount.address);
            alert('Address copied!');
        }
    };

    const handleSend = async () => {
        if (!recipient || !amount) return;
        setIsSending(true);
        try {
            const tx = await sendTransaction(recipient, amount);
            alert(`Transaction sent! Hash: ${tx.hash}`);
            setShowSend(false);
            setRecipient('');
            setAmount('');
            fetchBalance();
        } catch (err) {
            const error = err as Error;
            console.error(error);
            alert(`Error: ${error.message}`);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <select
                    value={currentNetwork.chainId}
                    onChange={(e) => setNetwork(NETWORKS.find(n => n.chainId === Number(e.target.value))!)}
                    className="bg-slate-900 border border-slate-800 rounded-full px-3 py-1 text-xs font-semibold focus:outline-none"
                >
                    {NETWORKS.map(n => (
                        <option key={n.chainId} value={n.chainId}>{n.name}</option>
                    ))}
                </select>

                <button onClick={logout} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                    <Settings className="w-5 h-5 text-slate-400" />
                </button>
            </div>

            {/* Balance Card */}
            <div className="glass-card rounded-[2rem] p-8 text-center space-y-4 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-teal-500"></div>
                <p className="text-slate-400 text-sm font-medium">Main Portfolio</p>
                <div className="space-y-1">
                    <h2 className="text-5xl font-bold tracking-tight">
                        ${(parseFloat(balance) * 2500).toLocaleString()} <span className="text-xl text-slate-500 font-normal">USD</span>
                    </h2>
                    <p className="text-blue-400 font-mono">{balance} {currentNetwork.symbol}</p>
                </div>

                <div className="flex justify-center space-x-8 pt-4">
                    <button onClick={() => setShowSend(true)} className="flex flex-col items-center space-y-2 group">
                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center group-hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20">
                            <Send className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-semibold">Send</span>
                    </button>

                    <button onClick={() => setShowReceive(true)} className="flex flex-col items-center space-y-2 group">
                        <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                            <Download className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-semibold">Receive</span>
                    </button>

                    <button onClick={fetchBalance} className="flex flex-col items-center space-y-2 group">
                        <div className={`w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-slate-700 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}>
                            <RefreshCw className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs font-semibold">Refresh</span>
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-4 border-b border-slate-900 pb-2">
                <button
                    onClick={() => setActiveTab('tokens')}
                    className={`font-semibold pb-2 transition-colors ${activeTab === 'tokens' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-400'}`}
                >
                    Tokens
                </button>
                <button
                    onClick={() => setActiveTab('multisig')}
                    className={`font-semibold pb-2 transition-colors ${activeTab === 'multisig' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-400'}`}
                >
                    MultiSig
                </button>
                <button className="text-slate-500 font-semibold pb-2 hover:text-slate-400">Activity</button>
            </div>

            {/* Content based on active tab */}
            {activeTab === 'tokens' ? (
                <div className="space-y-3">
                    <div className="glass p-4 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
                                <Layers className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                                <p className="font-bold">Ethereum</p>
                                <p className="text-slate-500 text-xs">$2,540.21 <span className="text-green-500">+1.2%</span></p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold">{balance} ETH</p>
                            <p className="text-slate-500 text-xs">${(parseFloat(balance) * 2500).toLocaleString()}</p>
                        </div>
                    </div>

                    <div className={`glass p-4 rounded-2xl flex items-center justify-between ${CONTRACT_ADDRESSES.WALLET_TOKEN === '0x0000000000000000000000000000000000000000' ? 'opacity-50' : ''}`}>
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center">
                                <History className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                                <p className="font-bold">AstroToken</p>
                                <p className="text-slate-500 text-xs">$0.85 <span className="text-red-500">-0.4%</span></p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold">{tokenBalance} AST</p>
                            <p className="text-slate-500 text-xs">${(parseFloat(tokenBalance) * 0.85).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="glass p-8 rounded-3xl text-center space-y-4">
                        <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto">
                            <Layers className="w-8 h-8 text-purple-500" />
                        </div>
                        <h4 className="text-xl font-bold">Multi-Signature Wallet</h4>
                        <p className="text-slate-400 text-sm">
                            Create a secure wallet that requires multiple approvals for any transaction.
                            Perfect for teams and high-security funds.
                        </p>
                        <button className="btn-primary w-full">Deploy New MultiSig</button>
                    </div>
                    <p className="text-xs text-slate-500 text-center uppercase tracking-widest font-bold">Your MultiSig Wallets</p>
                    <div className="text-center py-8 text-slate-600 italic text-sm">
                        No MultiSig wallets found.
                    </div>
                </div>
            )}

            {/* Receive Modal */}
            {showReceive && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
                    <div className="bg-slate-900 w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden border border-slate-800">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-teal-500"></div>
                        <h3 className="text-xl font-bold text-center">Receive ETH</h3>

                        <div className="bg-white p-4 rounded-3xl flex justify-center">
                            <QRCodeSVG value={activeAccount?.address || ''} size={200} />
                        </div>

                        <div className="space-y-2">
                            <p className="text-slate-400 text-xs text-center uppercase tracking-widest font-bold">Your Address</p>
                            <div className="bg-slate-950 p-4 rounded-2xl break-all text-center font-mono text-xs border border-white/5">
                                {activeAccount?.address}
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <button onClick={copyAddress} className="btn-primary flex-1 flex items-center justify-center space-x-2">
                                <Copy className="w-4 h-4" />
                                <span>Copy</span>
                            </button>
                            <button onClick={() => setShowReceive(false)} className="btn-secondary px-6">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Send Modal (Placeholder for logic) */}
            {showSend && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6">
                    <div className="bg-slate-900 w-full max-w-sm rounded-[2.5rem] p-8 space-y-6 relative border border-slate-800">
                        <h3 className="text-xl font-bold">Send Crypto</h3>
                        <input
                            type="text"
                            placeholder="Recipient Address"
                            className="input-field w-full"
                            value={recipient}
                            onChange={(e) => setRecipient(e.target.value)}
                        />
                        <input
                            type="number"
                            placeholder="Amount (ETH)"
                            className="input-field w-full"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                        <div className="bg-slate-800/50 p-4 rounded-2xl space-y-2">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Gas Fee</span>
                                <span className="text-blue-400 font-mono">0.00021 ETH</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Total</span>
                                <span className="font-bold">~ ${(parseFloat(amount || '0') * 2500 + 0.52).toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={handleSend}
                                disabled={isSending}
                                className="btn-primary flex-1 disabled:opacity-50"
                            >
                                {isSending ? 'Sending...' : 'Confirm Send'}
                            </button>
                            <button onClick={() => setShowSend(false)} className="btn-secondary px-6">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
