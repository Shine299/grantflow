import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("GrantFlow", async function () {
  const { viem } = await network.create();

  it("Should create a grant correctly", async function () {
    const grantFlow = await viem.deployContract("GrantFlow");

    const [creator, recipient] = await viem.getWalletClients();

    const totalAmount = 1000000000000000000n;

    await grantFlow.write.createGrant(
      [
        recipient.account.address,
        totalAmount,
      ],
      {
        account: creator.account,
        value: totalAmount,
      },
    );

    const grant = await grantFlow.read.grants([0n]);

    assert.equal(
      grant[0].toLowerCase(),
      creator.account.address.toLowerCase(),
    );

    assert.equal(
      grant[1].toLowerCase(),
      recipient.account.address.toLowerCase(),
    );

    assert.equal(grant[2], totalAmount);
    assert.equal(grant[3], true);

    assert.equal(await grantFlow.read.grantCount(), 1n);
  });
});