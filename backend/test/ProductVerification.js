import { expect } from "chai";
import hre from "hardhat";

describe("ProductVerification", function () {
    let contract, owner, addr1, addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await hre.ethers.getSigners();
        const ProductVerification = await hre.ethers.getContractFactory("ProductVerification");
        contract = await ProductVerification.deploy();
    });

    it("Should register and verify a product", async function () {
        const details = "Rolex Submariner #12345";
        const productId = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(details));

        await contract.registerProduct(productId, details);

        const product = await contract.verifyProduct(productId);
        expect(product.isRegistered).to.be.true;
        expect(product.details).to.equal(details);
        expect(product.manufacturer).to.equal(owner.address);
    });

    it("Should allow admin to add manufacturer", async function () {
        await contract.addManufacturer(addr1.address);
        
        const details = "Louis Vuitton Bag #678";
        const productId = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(details));

        await contract.connect(addr1).registerProduct(productId, details);
        const product = await contract.verifyProduct(productId);
        
        expect(product.isRegistered).to.be.true;
    });

    it("Should prevent unauthorized registration", async function () {
        const details = "Fake Product";
        const productId = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(details));

        await expect(
            contract.connect(addr2).registerProduct(productId, details)
        ).to.be.revertedWith("Only authorized manufacturers can call this");
    });
});
