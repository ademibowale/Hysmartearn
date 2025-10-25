// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";

contract PriceConsumer {
    AggregatorV3Interface internal priceFeed;

    /**
     * Network: Mainnet (example)
     * Aggregator: ETH/USD
     * Address: 0x... (replace with network-specific)
     */
    constructor(address _priceFeed) {
        priceFeed = AggregatorV3Interface(_priceFeed);
    }

    function getLatestPrice() public view returns (int) {
        (
            , 
            int price,
            ,
            ,

        ) = priceFeed.latestRoundData();
        return price;
    }
}
