'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { NetworkConfig, NETWORKS, WalletAccount, createWalletFromMnemonic } from '@/lib/web3';
import { ethers } from 'ethers';

interface WalletContextType {
    mnemonic: string | null;
    accounts: WalletAccount[];
    activeAccount: WalletAccount | null;
    currentNetwork: NetworkConfig;
    provider: ethers.JsonRpcProvider;
    isLoading: boolean;
    error: string | null;
    setNetwork: (network: NetworkConfig) => void;
    setActiveAccount: (account: WalletAccount) => void;
    createWallet: (mnemonic: string) => void;
    importWallet: (mnemonic: string) => void;
    sendTransaction: (to: string, amount: string) => Promise<ethers.TransactionResponse>;
    logout: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [mnemonic, setMnemonic] = useState<string | null>(null);
    const [accounts, setAccounts] = useState<WalletAccount[]>([]);
    const [activeAccount, setActiveAccount] = useState<WalletAccount | null>(null);
    const [currentNetwork, setCurrentNetwork] = useState<NetworkConfig>(NETWORKS[1]); // Default to Sepolia
    const [provider, setProvider] = useState<ethers.JsonRpcProvider>(
        new ethers.JsonRpcProvider(NETWORKS[1].rpcUrl)
    );
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load wallet from localStorage on mount
    useEffect(() => {
        const savedMnemonic = localStorage.getItem('wallet_mnemonic');
        if (savedMnemonic) {
            // Note: In a real app, this would be encrypted and require a password
            setMnemonic(savedMnemonic);
            const mainAccount = createWalletFromMnemonic(savedMnemonic, 0);
            setAccounts([mainAccount]);
            setActiveAccount(mainAccount);
        }
        setIsLoading(false);
    }, []);

    // Update provider when network changes
    useEffect(() => {
        setProvider(new ethers.JsonRpcProvider(currentNetwork.rpcUrl));
    }, [currentNetwork]);

    const createWallet = (newMnemonic: string) => {
        setMnemonic(newMnemonic);
        const mainAccount = createWalletFromMnemonic(newMnemonic, 0);
        setAccounts([mainAccount]);
        setActiveAccount(mainAccount);
        localStorage.setItem('wallet_mnemonic', newMnemonic);
    };

    const importWallet = (importedMnemonic: string) => {
        try {
            if (!ethers.Mnemonic.isValidMnemonic(importedMnemonic)) {
                throw new Error('Invalid mnemonic phrase');
            }
            createWallet(importedMnemonic);
        } catch (err) {
            const error = err as Error;
            setError(error.message);
        }
    };

    const sendTransaction = async (to: string, amount: string) => {
        if (!activeAccount) throw new Error('No active account');
        const wallet = new ethers.Wallet(activeAccount.privateKey, provider);
        const tx = await wallet.sendTransaction({
            to,
            value: ethers.parseEther(amount),
        });
        return tx;
    };

    const logout = () => {
        setMnemonic(null);
        setAccounts([]);
        setActiveAccount(null);
        localStorage.removeItem('wallet_mnemonic');
    };

    const value = {
        mnemonic,
        accounts,
        activeAccount,
        currentNetwork,
        provider,
        isLoading,
        error,
        setNetwork: setCurrentNetwork,
        setActiveAccount,
        createWallet,
        importWallet,
        sendTransaction,
        logout,
    };

    return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (context === undefined) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};
