import { ethers } from "ethers";

// Using localhost Hardhat network for now
const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

// ABI and Address will be updated after deployment
const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const contractABI = [
    "function admin() view returns (address)",
    "function authorizedManufacturers(address) view returns (bool)",
    "function products(bytes32) view returns (address manufacturer, uint256 timestamp, string details, uint64 imagePHash, bool isRegistered)",
    "function addManufacturer(address _manufacturer) external",
    "function registerProduct(bytes32 _productId, string memory _details, uint64 _imagePHash) external",
    "function verifyProduct(bytes32 _productId) view returns (tuple(address manufacturer, uint256 timestamp, string details, uint64 imagePHash, bool isRegistered))",
    "function verifyProductByImage(bytes32 _productId, uint64 _userImagePHash) view returns (bool isAuthentic, uint8 distance, tuple(address manufacturer, uint256 timestamp, string details, uint64 imagePHash, bool isRegistered) product)"
];

export const getContract = async (signer = null) => {
    return new ethers.Contract(contractAddress, contractABI, signer || provider);
};

export const getSigner = async () => {
    if (!window.ethereum) throw new Error("No crypto wallet found. Please install it.");
    await window.ethereum.request({ method: "eth_requestAccounts" });
    const web3Provider = new ethers.BrowserProvider(window.ethereum);
    return await web3Provider.getSigner();
};

export const hashProductDetails = (details) => {
    return ethers.keccak256(ethers.toUtf8Bytes(details));
};
