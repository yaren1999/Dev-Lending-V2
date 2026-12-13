// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract PriceOracle {

    AggregatorV3Interface public priceFeed;
    uint256 public constant STALE_THRESHOLD = 3600;   

    constructor(address _priceFeed) {
        priceFeed = AggregatorV3Interface(_priceFeed);
    }

    function getPrice() external view returns (uint256) {
        (
            ,
            int256 answer,
            ,
            uint256 updatedAt,

        ) = priceFeed.latestRoundData();

        require(answer > 0, "Gecersiz fiyat verisi");
        require(block.timestamp - updatedAt <= STALE_THRESHOLD, "Fiyat verisi bayat");

        return uint256(answer);
    }

    function getDecimals() external view returns (uint8) {
        return priceFeed.decimals();
    }
}