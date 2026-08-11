import { network } from "hardhat";

const { viem } = await network.create();

console.log("Deploying GrantFlow...");

const grantFlow = await viem.deployContract("GrantFlow");

console.log("GrantFlow deployed to:", grantFlow.address);
