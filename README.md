# Astro Wallet - Full-Stack Web3 Wallet

A complete non-custodial Web3 wallet ecosystem inspired by Trust Wallet.

## Project Structure

- `frontend-nextjs/`: Premium Next.js web application.
- `mobile-flutter/`: Cross-platform mobile app using Flutter.
- `smart-contracts/`: Solidity contracts and Hardhat environment.
- `hardhat-scripts/`: Independent deployment and interaction scripts.

## Quick Start

### 1. Smart Contracts
```bash
cd smart-contracts
npm install
npx hardhat compile
```

### 2. Web Frontend
```bash
cd frontend-nextjs
npm install
npm run dev
```

### 3. Mobile App
```bash
cd mobile-flutter
flutter pub get
flutter run
```

## Features

- **Multi-Chain Support**: Ethereum Mainnet, Sepolia, and Goerli.
- **BIP-39 Mnemonics**: Secure 12-word recovery phrase.
- **Premium UI**: Dark mode, glassmorphism, and smooth animations.
- **Secure Storage**: Native secure storage on mobile, local encryption-ready on web.
- **Token Management**: Track ETH and ERC-20 token balances.

## Environment Variables

Create a `.env` file in `smart-contracts/` and `frontend-nextjs/`:

```env
SEPOLIA_RPC_URL=your_infura_url
PRIVATE_KEY=your_deployer_private_key
```

## Security Note

This is a production-inspired architecture. Always encrypt mnemonics with a user password before storing them in any local persistence layer.
