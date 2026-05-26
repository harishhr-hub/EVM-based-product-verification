# Blockchain Product Verification

A decentralized product verification proof-of-concept built with:
- **Solidity / Hardhat** backend smart contract in `backend/`
- **React + Vite** frontend in `frontend/`
- **Ethers.js** integration for Ethereum wallet interaction
- **Perceptual hashing** verification using an image hash (`imagePHash`)

## Project Overview

This app allows authorized manufacturers to register products on-chain and then lets users verify product authenticity.

### Smart Contract Features
- `ProductVerification.sol` stores registered product records
- Admin can add authorized manufacturers
- Authorized manufacturers can register products by ID, details, and image perceptual hash
- Anyone can verify product metadata
- Image-based authenticity check uses Hamming distance on 64-bit perceptual hashes

### Frontend Features
- Product registration panel for manufacturers
- Product verification panel for users
- Connects to Ethereum via wallet provider

## Repository Structure

- `backend/`
  - Hardhat project
  - `contracts/ProductVerification.sol`
  - `test/ProductVerification.js`
  - `hardhat.config.js`
- `frontend/`
  - React + Vite app
  - `src/components/RegisterProduct.jsx`
  - `src/components/VerifyProduct.jsx`
  - `src/utils/ethereum.js`
  - `src/utils/phash.js`
- `dataset/`
  - Placeholder dataset files and helper commands

## Getting Started

### 1. Install dependencies

From the repository root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Run the backend tests

```bash
cd backend
npx hardhat test
```

### 3. Start the frontend

```bash
cd frontend
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173`).

## Notes

- The smart contract constructor makes the deployer both the admin and an authorized manufacturer for convenience.
- The verification function includes a fuzzy image hash comparison threshold to tolerate minor image differences.
- Hardhat is configured for local development and testing.

## Recommended Workflow

1. Deploy contracts locally with Hardhat.
2. Register a manufacturer account via the contract.
3. Register a product with a unique product ID.
4. Use the frontend verify workflow to check the product and image authenticity.

## License

This project does not include a license defined in the root repository.
