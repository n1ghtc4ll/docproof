import { HardhatUserConfig, task } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";
import "@typechain/hardhat";
import "hardhat-deploy";
import "hardhat-deploy-ethers";
import generateTsAbis from "./scripts/generateTsAbis";

const config: HardhatUserConfig = {
  solidity: { version: "0.8.30", settings: { optimizer: { enabled: true, runs: 200 } } },
  defaultNetwork: "localhost",
  namedAccounts: { deployer: { default: 0 } },
  networks: {
    hardhat: { chainId: 31337 },
    localhost: { url: "http://127.0.0.1:8545", chainId: 31337 },
  },
};

// После деплоя Scaffold-ETH 2 передаёт адрес и ABI в Next.js.
task("deploy").setAction(async (args, hre, runSuper) => {
  await runSuper(args);
  await generateTsAbis(hre);
});

export default config;
