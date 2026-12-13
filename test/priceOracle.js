const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PriceOracle Testleri", function () {
    let MockAggregator, mockAggregator;
    let PriceOracle, priceOracle;

    beforeEach(async function () {
        MockAggregator = await ethers.getContractFactory("MockV3Aggregator");
        mockAggregator = await MockAggregator.deploy(8, 200000000000);   

        PriceOracle = await ethers.getContractFactory("PriceOracle");
        priceOracle = await PriceOracle.deploy(mockAggregator.target);
    });

    it("Gecerli fiyati dogru dondurmeli", async function () {
        expect(await priceOracle.getPrice()).to.equal(200000000000);
    });

    it("Bayat fiyat (stale) ise revert etmeli", async function () {
        await ethers.provider.send("evm_increaseTime", [3700]);   
        await ethers.provider.send("evm_mine");

        await expect(priceOracle.getPrice()).to.be.revertedWith("Fiyat verisi bayat");
    });

    
    it("Negatif/sifir fiyat ise revert etmeli", async function () {
        await mockAggregator.updateAnswer(0);

        await expect(priceOracle.getPrice()).to.be.revertedWith("Gecersiz fiyat verisi");
    });
});