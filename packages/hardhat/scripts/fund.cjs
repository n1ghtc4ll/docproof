// Выдача 1 учебного ETH с первого аккаунта локального узла Hardhat.
const { JsonRpcProvider, isAddress, parseEther, ZeroAddress } = require("ethers");

async function main() {
  const address = process.argv[2];
  if (!isAddress(address) || address === ZeroAddress) {
    throw Error("Укажите публичный адрес аккаунта MetaMask (0x и 40 символов).");
  }
  const provider = new JsonRpcProvider("http://127.0.0.1:8545");
  try {
    const network = await provider.getNetwork();
    const version = await provider.send("web3_clientVersion", []);
    if (network.chainId !== 31337n || !/hardhat/i.test(version)) {
      throw Error("Ожидалась локальная сеть Hardhat 31337.");
    }
    const sender = await provider.getSigner(0);
    const tx = await sender.sendTransaction({ to: address, value: parseEther("1") });
    await tx.wait();
    console.log("Начислен 1 тестовый ETH в сети Hardhat на адрес", address);
  } finally {
    provider.destroy();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
