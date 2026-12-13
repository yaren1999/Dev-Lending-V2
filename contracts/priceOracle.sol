// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract PriceOracle {

    mapping(address => AggregatorV3Interface) public priceFeeds;
    uint256 public constant STALE_THRESHOLD = 3600;

    function setPriceFeed(address _token, address _feed) external {
        priceFeeds[_token] = AggregatorV3Interface(_feed);
    }

    function getPrice(address _token) external view returns (uint256) {
        AggregatorV3Interface feed = priceFeeds[_token];
        require(address(feed) != address(0), "Bu token icin feed tanimli degil");

        (
            ,
            int256 answer,
            ,
            uint256 updatedAt,

        ) = feed.latestRoundData();

        require(answer > 0, "Gecersiz fiyat verisi");
        require(block.timestamp - updatedAt <= STALE_THRESHOLD, "Fiyat verisi bayat");

        return uint256(answer);
    }

    function getDecimals(address _token) external view returns (uint8) {
        return priceFeeds[_token].decimals();
    }
}