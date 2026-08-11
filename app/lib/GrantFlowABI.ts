export const GrantFlowABI = [
  {
    inputs: [
      {
        internalType: "address",
        name: "recipient",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "totalAmount",
        type: "uint256",
      },
    ],
    name: "createGrant",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;


