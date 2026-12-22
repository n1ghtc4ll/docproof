import { hardhat } from "viem/chains";
import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";

export const wagmiConfig = createConfig({
  chains: [hardhat],
  connectors: [injected({ target: "metaMask" })],
  multiInjectedProviderDiscovery: false,
  transports: { [hardhat.id]: http("http://127.0.0.1:8545") },
  pollingInterval: 2000,
  ssr: true,
});
