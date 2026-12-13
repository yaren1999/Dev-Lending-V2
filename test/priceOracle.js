const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PriceOracle Testleri", function () {
    let MockAggregator, mockAggregatorA, mockAggregatorB;
    let PriceOracle, priceOracle;
    let owner, stranger;
    let fakeTokenA, fakeTokenB;

    beforeEach(async function () {
        [owner, stranger] = await ethers.getSigners();

        
        fakeTokenA = owner.address;   
        fakeTokenB = stranger.address;

        MockAggregator = await ethers.getContractFactory("MockV3Aggregator");
        mockAggregatorA = await MockAggregator.deploy(8, 200000000000);   
        mockAggregatorB = await MockAggregator.deploy(8, 100000000);      

        PriceOracle = await ethers.getContractFactory("PriceOracle");
        priceOracle = await PriceOracle.deploy();
    });

    describe("setPriceFeed Testleri", function () {

        it("Feed dogru kaydedilmeli", async function () {
            await priceOracle.setPriceFeed(fakeTokenA, mockAggregatorA.target);

            expect(await priceOracle.priceFeeds(fakeTokenA)).to.equal(mockAggregatorA.target);
        });
    });

    describe("getPrice Testleri", function () {

        it("Feed tanimlanmamis token icin revert etmeli", async function () {
            await expect(
                priceOracle.getPrice(fakeTokenA)
            ).to.be.revertedWith("Bu token icin feed tanimli degil");
        });

        it("Dogru feed'den dogru fiyati dondurmeli", async function () {
            await priceOracle.setPriceFeed(fakeTokenA, mockAggregatorA.target);

            expect(await priceOracle.getPrice(fakeTokenA)).to.equal(200000000000);
        });

        it("Farkli tokenlar farkli fiyat dondurmeli (karismamali)", async function () {
            await priceOracle.setPriceFeed(fakeTokenA, mockAggregatorA.target);
            await priceOracle.setPriceFeed(fakeTokenB, mockAggregatorB.target);

            expect(await priceOracle.getPrice(fakeTokenA)).to.equal(200000000000);
            expect(await priceOracle.getPrice(fakeTokenB)).to.equal(100000000);
        });

        it("Bayat fiyat (stale) ise revert etmeli", async function () {
            await priceOracle.setPriceFeed(fakeTokenA, mockAggregatorA.target);

            await ethers.provider.send("evm_increaseTime", [3700]);
            await ethers.provider.send("evm_mine");

            await expect(
                priceOracle.getPrice(fakeTokenA)
            ).to.be.revertedWith("Fiyat verisi bayat");
        });

        it("Negatif/sifir fiyat ise revert etmeli", async function () {
            await priceOracle.setPriceFeed(fakeTokenA, mockAggregatorA.target);
            await mockAggregatorA.updateAnswer(0);

            await expect(
                priceOracle.getPrice(fakeTokenA)
            ).to.be.revertedWith("Gecersiz fiyat verisi");
        });
    });
});