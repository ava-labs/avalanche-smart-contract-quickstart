import { task } from "hardhat/config"
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers"
import { BigNumber } from "ethers"
import "@nomiclabs/hardhat-waffle"

/**
 * Network Forking Logic
 * Forking allows you to mirror the state of Fuji or Mainnet onto your local Hardhat network.
 * This is critical for testing interactions with existing DeFi protocols (Trader Joe, Pangolin, etc.)
 * without spending real AVAX.
 */
const FORK_FUJI = false
const FORK_MAINNET = false

const forkingData = FORK_FUJI ? {
  url: 'https://api.avax-test.network/ext/bc/C/rpc',
} : FORK_MAINNET ? {
  url: 'https://api.avax.network/ext/bc/C/rpc'
} : undefined

[Image of Ethereum Mainnet Forking mechanism with Hardhat]

// --- Custom Hardhat Tasks ---

task("accounts", "Prints the list of accounts", async (args, hre): Promise<void> => {
  const accounts: SignerWithAddress[] = await hre.ethers.getSigners()
  accounts.forEach((account: SignerWithAddress): void => {
    console.log(account.address)
  })
})

task("balances", "Prints the list of AVAX account balances", async (args, hre): Promise<void> => {
  const accounts: SignerWithAddress[] = await hre.ethers.getSigners()
  for(const account of accounts){
    const balance: BigNumber = await hre.ethers.provider.getBalance(account.address);
    // Formatting: Converts wei to human-readable AVAX string
    const balanceInAvax = hre.ethers.utils.formatEther(balance);
    console.log(`${account.address}: ${balanceInAvax} AVAX`);
  }
})

[Image of Avalanche C-Chain, P-Chain, and X-Chain architecture]

export default {
  /**
   * Multi-Compiler Support: Allows compatibility with various protocol standards 
   * (e.g., Uniswap V2 requires older Solidity versions).
   */
  solidity: {
    compilers: [
      { version: "0.5.16" },
      { version: "0.6.12" },
      { version: "0.7.6" },
      { version: "0.8.20" } // Modernized version with gas optimizations
    ]
  },
  networks: {
    hardhat: {
      gasPrice: 225000000000,
      chainId: !forkingData ? 43112 : undefined,
      forking: forkingData
    },
    local: {
      url: 'http://localhost:9650/ext/bc/C/rpc',
      gasPrice: 225000000000,
      chainId: 43112,
      // Security: Hardcoded private keys are for LOCAL development only.
      accounts: [
        "0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027",
        "0x7b4198529994b0dc604278c99d153cfd069d594753d471171a1d102a10438e07"
      ]
    },
    fuji: {
      url: 'https://api.avax-test.network/ext/bc/C/rpc',
      gasPrice: 225000000000,
      chainId: 43113,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    },
    mainnet: {
      url: 'https://api.avax.network/ext/bc/C/rpc',
      gasPrice: 225000000000,
      chainId: 43114,
      accounts: process.env.MAINNET_PRIVATE_KEY ? [process.env.MAINNET_PRIVATE_KEY] : []
    }
  }
}
