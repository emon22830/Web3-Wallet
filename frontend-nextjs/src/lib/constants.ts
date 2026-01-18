export const CONTRACT_ADDRESSES = {
    WALLET_TOKEN: process.env.NEXT_PUBLIC_WALLET_TOKEN_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    MULTI_SIG: process.env.NEXT_PUBLIC_MULTI_SIG_ADDRESS || '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
};

export const TOKEN_LIST = [
    {
        name: 'Ethereum',
        symbol: 'ETH',
        icon: 'diamond',
        coingeckoId: 'ethereum',
    },
    {
        name: 'AstroToken',
        symbol: 'AST',
        icon: 'star',
        address: CONTRACT_ADDRESSES.WALLET_TOKEN,
    }
];
