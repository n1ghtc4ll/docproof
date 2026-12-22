import type { DeployFunction } from "hardhat-deploy/types";

const deployRegistry: DeployFunction = async ({ deployments, getNamedAccounts }) => {
  const { deployer } = await getNamedAccounts();
  await deployments.deploy("DocumentRegistry", { from: deployer, args: [], log: true });
};

export default deployRegistry;
deployRegistry.tags = ["DocumentRegistry"];
