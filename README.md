# LendingProtocolV2 — Chainlink-Integrated Lending & Borrowing Protocol

A collateralized lending and borrowing protocol built on Ethereum, extending an earlier lending protocol project with real-world oracle integration, automated risk management, and testnet deployment. This project covers deposits, collateralized borrowing, interest accrual, Chainlink-powered price feeds with staleness protection, automated liquidation via Chainlink Automation, and an emergency pause mechanism.

Status: work in progress. This README is updated as each contract and its tests are completed.

## What This Project Covers

This is a follow-up to an earlier, simpler lending protocol (mock price oracle, manual liquidation, local-only deployment). This version replaces the simplified pieces with production-style patterns:

- **Real Chainlink Price Feeds** — collateral and debt are valued using live (or realistically simulated) oracle data instead of an admin-set mock price
- **Stale Price Protection** — price data older than a defined threshold is rejected rather than trusted blindly
- **Chainlink Automation** — liquidatable positions are detected and liquidated automatically via `checkUpkeep`/`performUpkeep`, instead of relying on a third party to call `liquidate()` manually
- **Emergency Pause** — critical functions (borrow, liquidate) can be paused by an admin if an oracle or market issue is detected
- **Testnet Deployment** — deployed and verified on Sepolia, not just a local Hardhat network

## Architecture

```
                 Chainlink Price Feed
                          |
                          v
   User ──────────► LendingPool
                          |
                    Health Factor
                          |
              ┌───────────┴───────────┐
              |                       |
          HF >= 1                 HF < 1
              |                       |
            Safe              Liquidatable
                                      |
                                      v
                         Chainlink Automation
                                      |
                                      v
                              performUpkeep()
                                      |
                                      v
                                 liquidate()
```

## Difference from the Previous Version

| | V1 (earlier project) | V2 (this project) |
|---|---|---|
| Price source | Admin-set mock price | Chainlink price feed (with local mock aggregator for testing) |
| Price validation | None | Staleness check, zero/negative price rejection |
| Liquidation | Manual (anyone calls `liquidate()`) | Automated via Chainlink Automation |
| Safety controls | Basic require checks | Adds emergency pause on critical functions |
| Deployment target | Local Hardhat network only | Local network for testing + Sepolia testnet |

## Test Coverage

| Contract | Tests |
|----------|-------|
| MockTokenA / MockTokenB | planned |
| PriceOracle | planned |
| InterestRateModel | planned |
| LendingPool | planned |
| Automation (Upkeep) | planned |
- **Total: 0 tests so far — updated as each contract lands**

## Tech Stack

- **Solidity** ^0.8.20
- **OpenZeppelin** — ERC20, ReentrancyGuard, Pausable
- **Chainlink Contracts** — `AggregatorV3Interface`, Chainlink Automation
- **Chainlink Local** — mock aggregator for local/unit testing
- **Hardhat** — development, testing, local and Sepolia deployment
- **Ethers.js** v6 — contract interaction and testing
- **Chai** — assertion library for the test suite

## Contracts

### MockTokenA.sol / MockTokenB.sol
Simple ERC20 tokens used as the pool's supported assets in local tests and deployment.

### PriceOracle.sol
Wraps a Chainlink `AggregatorV3Interface` price feed.

**Planned features:**
- `getPrice()` — reads `latestRoundData()`, rejects zero/negative prices and stale data older than a defined threshold
- `getDecimals()` — exposes the feed's decimal precision for correct price scaling

### InterestRateModel.sol
Carried over from the earlier project: simple time-based interest accrual on borrowed positions.

### LendingPool.sol
Core contract: deposits, collateral, borrowing, repayment. Extended from the earlier version to:
- Read prices from the Chainlink-backed `PriceOracle` instead of an admin-set mock
- Support pausing of critical functions during an emergency

### Upkeep / Automation contract
Planned. Implements Chainlink Automation's `checkUpkeep`/`performUpkeep` interface to scan for liquidatable positions and trigger `liquidate()` without manual intervention.

## Core Concepts

- **Collateral** — tokens deposited by a borrower to secure a loan.
- **Debt** — the amount a borrower owes, growing over time via interest.
- **LTV (Loan-to-Value)** — the maximum percentage of collateral value a user can borrow against.
- **Health Factor** — a ratio representing how safe a borrower's position is. Below 1, a position becomes liquidatable.
- **Stale Price** — oracle data that hasn't been updated recently enough to be trusted; rejected rather than used.
- **Upkeep** — a Chainlink Automation job that periodically checks contract state and triggers an on-chain action when a condition is met.

## Installation

```bash
git clone https://github.com/yaren1999/LendingProtocolV2
cd LendingProtocolV2
npm install
```

## Run Tests

```bash
npx hardhat compile
npx hardhat test
```

## Roadmap

- [ ] `PriceOracle`: Chainlink integration + stale-price check
- [ ] `LendingPool`: migrate from mock oracle to Chainlink-backed `PriceOracle`
- [ ] Pausable: emergency stop on critical functions
- [ ] Automation contract: `checkUpkeep` / `performUpkeep`
- [ ] Full local test suite (Hardhat + Chai)
- [ ] Sepolia deployment
- [ ] Contract verification on Etherscan
- [ ] Security review pass (reentrancy, access control, oracle edge cases)

## Explicitly Out of Scope (v2)

- Governance / DAO
- Flash loans
- Multi-chain deployment
- Upgradeable proxy architecture
- Full multi-reserve architecture
- Cross-chain messaging (CCIP)

## Project Status

🔄 Architecture defined, contracts in progress

## Author

Yaren — Junior Blockchain Developer
Isparta / Istanbul, Turkey