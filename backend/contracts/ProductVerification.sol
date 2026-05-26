// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ProductVerification {
    address public admin;

    struct Product {
        address manufacturer;
        uint256 timestamp;
        string details;
        uint64 imagePHash;
        bool isRegistered;
    }

    mapping(address => bool) public authorizedManufacturers;
    mapping(bytes32 => Product) public products;

    event ManufacturerAdded(address indexed manufacturer);
    event ProductRegistered(bytes32 indexed productId, address indexed manufacturer, string details);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyAuthorized() {
        require(authorizedManufacturers[msg.sender], "Only authorized manufacturers can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
        authorizedManufacturers[msg.sender] = true; // Admin is also a manufacturer for testing convenience
    }

    function addManufacturer(address _manufacturer) external onlyAdmin {
        authorizedManufacturers[_manufacturer] = true;
        emit ManufacturerAdded(_manufacturer);
    }

    function registerProduct(bytes32 _productId, string memory _details, uint64 _imagePHash) external onlyAuthorized {
        require(!products[_productId].isRegistered, "Product already registered");

        products[_productId] = Product({
            manufacturer: msg.sender,
            timestamp: block.timestamp,
            details: _details,
            imagePHash: _imagePHash,
            isRegistered: true
        });


        emit ProductRegistered(_productId, msg.sender, _details);
    }

    function verifyProduct(bytes32 _productId) external view returns (Product memory) {
        require(products[_productId].isRegistered, "Product not found");
        return products[_productId];
    }

    function hammingDistance(uint64 a, uint64 b) public pure returns (uint8) {
        uint64 x = a ^ b;
        uint8 distance = 0;
        while (x > 0) {
            distance += uint8(x & 1);
            x >>= 1;
        }
        return distance;
    }

    function verifyProductByImage(bytes32 _productId, uint64 _userImagePHash) external view returns (bool isAuthentic, uint8 distance, Product memory product) {
        require(products[_productId].isRegistered, "Product not found");
        distance = hammingDistance(products[_productId].imagePHash, _userImagePHash);
        // Set threshold of 10 bits difference (approx 15% difference allowed for slight lighting/angle changes)
        isAuthentic = distance <= 10;
        product = products[_productId];
    }
}
