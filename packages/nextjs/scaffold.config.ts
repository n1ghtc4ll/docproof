import { hardhat } from "viem/chains";

const scaffoldConfig = {
  targetNetworks: [hardhat],
  pollingInterval: 2000,
  alchemyApiKey: "",
} as const;

export default scaffoldConfig;
