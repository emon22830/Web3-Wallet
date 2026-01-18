# Blockchain Configuration Guide

To run this project without errors, you need to set up your API keys and a testing account. Follow these steps:

## 1. Get an RPC URL (The "Internet" for Blockchain)
You need a bridge to connect your app to the Ethereum network.
- Go to [Alchemy](https://www.alchemy.com/) or [Infura](https://www.infura.io/).
- Create a free account.
- Create an "App" or "Project".
- Selection "Ethereum" and then the **Sepolia** network.
- Copy the **HTTPS URL**. It will look like `https://eth-sepolia.g.alchemy.com/v2/...`
- Paste this into your `.env` files.

## 2. Get a Test Private Key
You need an account to "sign" transactions and pay for gas.
- Open MetaMask.
- **IMPORTANT**: Create a "New Account" inside MetaMask just for development. Never use your main account.
- Switch to the **Sepolia Test Network** (you may need to enable "Show test networks" in settings).
- Click on the three dots -> "Account Details" -> "Export Private Key".
- Paste this into `smart-contracts/.env`.

## 3. Get Free Test ETH (Faucet)
Since you are on a testnet, you don't need real money, but you do need "Test ETH" to pay for gas.
- Copy your Public Address (starts with 0x...).
- Visit a faucet like:
  - [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
  - [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)
- Paste your address and request the ETH. It should arrive in a few minutes.

## 4. Setup Summary
1. Rename `smart-contracts/.env.example` to `smart-contracts/.env` and fill the values.
2. Rename `frontend-nextjs/.env.local.example` to `frontend-nextjs/.env.local` and fill the values.
3. Start the project!
