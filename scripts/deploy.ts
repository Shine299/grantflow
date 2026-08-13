import { network } from "hardhat";

const { viem } = await network.create();

console.log("Deploying GrantFlowV2...");

const grantFlow = await viem.deployContract("GrantFlowV2");

console.log("GrantFlowV2 deployed to:", grantFlow.address);
