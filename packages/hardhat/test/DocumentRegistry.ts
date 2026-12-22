import { expect } from "chai";
import { ethers } from "hardhat";

describe("DocumentRegistry", function () {
  const hash = ethers.sha256(ethers.toUtf8Bytes("DocProof 1"));
  const changed = ethers.sha256(ethers.toUtf8Bytes("DocProof 2"));

  async function setup() {
    const [alice, bob] = await ethers.getSigners();
    const registry = await ethers.deployContract("DocumentRegistry");
    await registry.waitForDeployment();
    return { registry, alice, bob };
  }

  it("stores the sender, block time and first record number", async function () {
    const { registry, alice } = await setup();
    const tx = await registry.registerDocument(hash);
    const receipt = await tx.wait();
    const block = await ethers.provider.getBlock(receipt!.blockNumber);
    const record = await registry.getDocument(hash);
    expect(record.registrant).to.equal(alice.address);
    expect(record.registeredAt).to.equal(block!.timestamp);
    expect(record.number).to.equal(1);
    expect(await registry.getDocumentsCount()).to.equal(1);
  });

  it("emits DocumentRegistered with all four arguments", async function () {
    const { registry, bob } = await setup();
    const tx = await registry.connect(bob).registerDocument(hash);
    const record = await registry.getDocument(hash);
    await expect(tx).to.emit(registry, "DocumentRegistered").withArgs(hash, bob.address, record.registeredAt, 1);
  });

  it("rejects a duplicate from either account and keeps the original", async function () {
    const { registry, alice, bob } = await setup();
    await registry.registerDocument(hash);
    await expect(registry.registerDocument(hash)).to.be.revertedWith("Already registered");
    await expect(registry.connect(bob).registerDocument(hash)).to.be.revertedWith("Already registered");
    expect((await registry.getDocument(hash)).registrant).to.equal(alice.address);
    expect(await registry.getDocumentsCount()).to.equal(1);
  });

  it("rejects a zero hash", async function () {
    const { registry } = await setup();
    await expect(registry.registerDocument(ethers.ZeroHash)).to.be.revertedWith("Empty hash");
    expect(await registry.getDocumentsCount()).to.equal(0);
  });

  it("distinguishes two versions and assigns consecutive numbers", async function () {
    const { registry, bob } = await setup();
    await registry.registerDocument(hash);
    expect((await registry.connect(bob).getDocument(changed)).number).to.equal(0);
    await registry.connect(bob).registerDocument(changed);
    expect((await registry.getDocument(changed)).number).to.equal(2);
    expect(await registry.getDocumentsCount()).to.equal(2);
  });
});
