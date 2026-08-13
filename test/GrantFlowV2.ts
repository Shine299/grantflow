import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { getAddress, parseEther } from "viem";

describe("GrantFlowV2", async () => {
  const { viem } = await network.create();

  it("Should create a grant with ETH correctly", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    const hash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({ hash });

    const grant = await grantFlow.read.grants([0n]);

    assert.equal(getAddress(grant[0]), getAddress(creator.account.address));

    assert.equal(getAddress(grant[1]), getAddress(recipient.account.address));
    assert.equal(grant[2], parseEther("0.1"));
    assert.equal(grant[3], 0n);
    assert.equal(grant[4], true);
  });

  it("Should add a milestone correctly", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    // Crear grant de 0.1 ETH
    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    // Agregar milestone de 0.04 ETH
    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "Deliver first project milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    // Leer el milestone #0
    const milestone = await grantFlow.read.getMilestone([0n, 0n]);

    assert.equal(milestone[0], "Deliver first project milestone");

    assert.equal(milestone[1], parseEther("0.04"));

    assert.equal(milestone[2], false);
    assert.equal(milestone[3], false);
  });

  it("Should reject milestones that exceed the grant amount", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    // Grant de 0.1 ETH
    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    // Primer milestone: 0.06 ETH
    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.06"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    // Segundo milestone: 0.05 ETH
    // 0.06 + 0.05 = 0.11 ETH > 0.1 ETH
    await assert.rejects(async () => {
      await grantFlow.write.addMilestone([
        0n,
        "Second milestone",
        parseEther("0.05"),
      ]);
    }, /Milestones exceed grant amount/);
  });
  it("Should approve a milestone correctly", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    // Crear Grant de 0.1 ETH
    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    // Agregar milestone de 0.04 ETH
    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    // Aprobar milestone #0
    const approveHash = await grantFlow.write.approveMilestone([0n, 0n]);

    await publicClient.waitForTransactionReceipt({
      hash: approveHash,
    });

    // Leer milestone
    const milestone = await grantFlow.read.getMilestone([0n, 0n]);

    assert.equal(milestone[0], "First milestone");
    assert.equal(milestone[1], parseEther("0.04"));
    assert.equal(milestone[2], true);
    assert.equal(milestone[3], false);
  });
  it("Should release an approved milestone to the recipient", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    // Crear Grant de 0.1 ETH
    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    // Agregar milestone de 0.04 ETH
    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    // Aprobar milestone
    const approveHash = await grantFlow.write.approveMilestone([0n, 0n]);

    await publicClient.waitForTransactionReceipt({
      hash: approveHash,
    });

    // Balance del recipient antes de liberar
    const balanceBefore = await publicClient.getBalance({
      address: recipient.account.address,
    });

    // Liberar milestone
    const releaseHash = await grantFlow.write.releaseMilestone([0n, 0n]);

    const releaseReceipt = await publicClient.waitForTransactionReceipt({
      hash: releaseHash,
    });

    // Balance después
    const balanceAfter = await publicClient.getBalance({
      address: recipient.account.address,
    });

    // El recipient debe haber recibido exactamente 0.04 ETH
    assert.equal(balanceAfter - balanceBefore, parseEther("0.04"));

    // El milestone debe estar marcado como liberado
    const milestone = await grantFlow.read.getMilestone([0n, 0n]);

    assert.equal(milestone[2], true);
    assert.equal(milestone[3], true);

    // El Grant debe registrar el monto liberado
    const grant = await grantFlow.read.grants([0n]);

    assert.equal(grant[3], parseEther("0.04"));
  });
  it("Should prevent non-creators from approving milestones", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    // Intentar aprobar usando el recipient en lugar del creator
    const recipientGrantFlow = await viem.getContractAt(
      "GrantFlowV2",
      grantFlow.address,
      {
        client: {
          wallet: recipient,
        },
      },
    );

    await assert.rejects(async () => {
      await recipientGrantFlow.write.approveMilestone([0n, 0n]);
    }, /Not grant creator/);
  });
  it("Should prevent non-creators from releasing milestones", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    const approveHash = await grantFlow.write.approveMilestone([0n, 0n]);

    await publicClient.waitForTransactionReceipt({
      hash: approveHash,
    });

    // Conectar el contrato usando la wallet del recipient
    const recipientGrantFlow = await viem.getContractAt(
      "GrantFlowV2",
      grantFlow.address,
      {
        client: {
          wallet: recipient,
        },
      },
    );

    await assert.rejects(async () => {
      await recipientGrantFlow.write.releaseMilestone([0n, 0n]);
    }, /Not grant creator/);
  });
  it("Should prevent releasing a milestone twice", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    const milestoneHash = await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);

    await publicClient.waitForTransactionReceipt({
      hash: milestoneHash,
    });

    const approveHash = await grantFlow.write.approveMilestone([0n, 0n]);

    await publicClient.waitForTransactionReceipt({
      hash: approveHash,
    });

    // Primera liberación: debe funcionar
    const releaseHash = await grantFlow.write.releaseMilestone([0n, 0n]);

    await publicClient.waitForTransactionReceipt({
      hash: releaseHash,
    });

    // Segunda liberación: debe fallar
    await assert.rejects(async () => {
      await grantFlow.write.releaseMilestone([0n, 0n]);
    }, /Milestone already released/);
  });

  it("Should track the allocated amount and milestone count", async () => {
    const publicClient = await viem.getPublicClient();
    const [creator, recipient] = await viem.getWalletClients();

    const grantFlow = await viem.deployContract("GrantFlowV2");

    const createHash = await grantFlow.write.createGrant(
      [recipient.account.address, parseEther("0.1")],
      {
        value: parseEther("0.1"),
      },
    );

    await publicClient.waitForTransactionReceipt({
      hash: createHash,
    });

    await grantFlow.write.addMilestone([
      0n,
      "First milestone",
      parseEther("0.04"),
    ]);
    await grantFlow.write.addMilestone([
      0n,
      "Second milestone",
      parseEther("0.06"),
    ]);

    const milestoneCount = await grantFlow.read.getMilestoneCount([0n]);
    assert.equal(milestoneCount, 2n);

    const grant = await grantFlow.read.grants([0n]);
    assert.equal(grant[4], true);
    assert.equal(grant[5], parseEther("0.1"));
  });
});
