import { ethers } from 'ethers';
import CryptoJS from 'crypto-js';

// --- Types ---
export interface WalletAccount {
    address: string;
    privateKey: string;
    index: number;
}

export interface NetworkConfig {
    name: string;
    chainId: number;
    rpcUrl: string;
    symbol: string;
    isTestnet: boolean;
}

// --- Constants ---
export const NETWORKS: NetworkConfig[] = [
    {
        name: 'Ethereum Mainnet',
        chainId: 1,
        rpcUrl: process.env.NEXT_PUBLIC_MAINNET_RPC || 'https://cloudflare-eth.com',
        symbol: 'ETH',
        isTestnet: false,
    },
    {
        name: 'Sepolia Testnet',
        chainId: 11155111,
        rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC || 'https://rpc.sepolia.org',
        symbol: 'ETH',
        isTestnet: true,
    },
];

// --- Core Web3 Functions ---

/**
 * Generates a new BIP-39 mnemonic phrase.
 */
export function generateMnemonic(): string {
    const entropy = ethers.randomBytes(16); // 128 bits for 12 words
    return ethers.Mnemonic.fromEntropy(entropy).phrase;
}

/**
 * Creates a wallet from a mnemonic phrase.
 */
export function createWalletFromMnemonic(mnemonic: string, index: number = 0): WalletAccount {
    const path = `m/44'/60'/0'/0/${index}`;
    const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic, undefined, path);
    return {
        address: hdNode.address,
        privateKey: hdNode.privateKey,
        index,
    };
}

/**
 * Encrypts sensitive data using a user passphrase.
 */
export function encryptData(data: string, passphrase: string): string {
    return CryptoJS.AES.encrypt(data, passphrase).toString();
}

/**
 * Decrypts sensitive data using a user passphrase.
 */
export function decryptData(encryptedData: string, passphrase: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, passphrase);
    return bytes.toString(CryptoJS.enc.Utf8);
}

/**
 * Fetches ETH balance for an address.
 */
export async function getBalance(address: string, provider: ethers.Provider): Promise<string> {
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
}

/**
 * Sends ETH to another address.
 */
export async function sendTransaction(
    privateKey: string,
    to: string,
    amount: string,
    provider: ethers.Provider,
    gasLimit?: bigint,
    maxFeePerGas?: bigint,
    maxPriorityFeePerGas?: bigint
): Promise<ethers.TransactionResponse> {
    const wallet = new ethers.Wallet(privateKey, provider);
    const tx = {
        to,
        value: ethers.parseEther(amount),
        gasLimit: gasLimit,
        maxFeePerGas: maxFeePerGas,
        maxPriorityFeePerGas: maxPriorityFeePerGas,
    };
    return await wallet.sendTransaction(tx);
}

/**
 * Estimates gas for a transaction.
 */
export async function estimateGas(
    privateKey: string,
    to: string,
    amount: string,
    provider: ethers.Provider
) {
    const wallet = new ethers.Wallet(privateKey, provider);
    const tx = {
        to,
        value: ethers.parseEther(amount),
    };
    const estimate = await provider.estimateGas(tx);
    const feeData = await provider.getFeeData();

    return {
        estimate,
        maxFeePerGas: feeData.maxFeePerGas,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas,
    };
}
/**
 * Fetches ERC20 token balance.
 */
export async function getTokenBalance(address: string, tokenAddress: string, provider: ethers.Provider): Promise<string> {
    const abi = ["function balance(address account) view returns (uint256)"];
    // Wait, the standard is balanceOff
    const abiCorrect = ["function balanceOf(address account) view returns (uint256)", "function decimals() view returns (uint8)"];
    const contract = new ethers.Contract(tokenAddress, abiCorrect, provider);
    try {
        const [balance, decimals] = await Promise.all([
            contract.balanceOf(address),
            contract.decimals()
        ]);
        return ethers.formatUnits(balance, decimals);
    } catch (err) {
        console.error("Error fetching token balance:", err);
        return "0.00";
    }
}
