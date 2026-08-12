"use client";

import { useEffect, useState } from "react";
import {
  createWalletClient,
  createPublicClient,
  custom,
  http,
  parseEther,
  formatEther,
} from "viem";
import { arbitrumSepolia } from "viem/chains";
import { GrantFlowABI } from "./lib/GrantFlowABI";

const CONTRACT_ADDRESS =
  "0xeac49746e66571899fa584ad4a0bd69a6e71ffea" as `0x${string}`;
  const publicClient = createPublicClient({
  chain: arbitrumSepolia,
  transport: http(),
});

export default function Home() {

  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [grant, setGrant] = useState<{
  id: bigint;
  creator: string;
  recipient: string;
  totalAmount: bigint;
  releasedAmount: bigint;
  active: boolean;
} | null>(null);
const [isApprovingMilestone, setIsApprovingMilestone] =
  useState<bigint | null>(null);

const [isLoadingGrant, setIsLoadingGrant] = useState(false);
const [milestones, setMilestones] = useState<
  {
    id: bigint;
    description: string;
    amount: bigint;
    approved: boolean;
    released: boolean;
  }[]
>([]);

const [isLoadingMilestones, setIsLoadingMilestones] = useState(false);
const [milestoneDescription, setMilestoneDescription] = useState("");
const [milestoneAmount, setMilestoneAmount] = useState("");
const [isAddingMilestone, setIsAddingMilestone] = useState(false);

  /**
   * Escuchar cambios de cuenta en MetaMask.
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setAccount(null);
      } else {
        setAccount(accounts[0] as `0x${string}`);
      }

      setError(null);
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);

    return () => {
      window.ethereum?.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
    };
  }, []);

  /**
   * Escuchar cambios de red.
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleChainChanged = () => {
      setError(null);
    };

    window.ethereum.on("chainChanged", handleChainChanged);
    

    return () => {
      window.ethereum?.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, []);

  /**
   * Cambiar MetaMask a Arbitrum Sepolia.
   */
  async function switchToArbitrumSepolia() {
    if (!window.ethereum) {
      throw new Error("MetaMask no está instalado.");
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [
          {
            chainId: "0x66eee",
          },
        ],
      });
    } catch (err: any) {
      // La red no está agregada en MetaMask.
      if (err?.code === 4902) {
        throw new Error(
          "Arbitrum Sepolia no está agregada en MetaMask. Agrégala primero."
        );
      }

      // Usuario rechazó el cambio.
      if (err?.code === 4001) {
        throw new Error(
          "Debes aceptar el cambio a Arbitrum Sepolia en MetaMask."
        );
      }

      throw err;
    }
  }

  /**
   * Conectar wallet.
   */
  async function connectWallet() {
    try {
      setError(null);

      if (!window.ethereum) {
        setError("MetaMask no está instalado.");
        return;
      }

      // Primero aseguramos la red correcta.
      await switchToArbitrumSepolia();

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      // Obtener la cuenta actualmente seleccionada.
      const [address] = await walletClient.requestAddresses();

      setAccount(address);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("No se pudo conectar la wallet.");
      }
    }
  }

  /**
   * Crear Grant.
   */
  async function loadGrant(grantId: bigint) {
  try {
    setIsLoadingGrant(true);
    setError(null);

    const result = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: GrantFlowABI,
      functionName: "grants",
      args: [grantId],
    });

    setGrant({
  id: grantId,
  creator: result[0],
  recipient: result[1],
  totalAmount: result[2],
  releasedAmount: result[3],
  active: result[4],
});
await loadMilestones(grantId);
  } catch (err) {
    console.error(err);

    if (err instanceof Error) {
      setError(`No se pudo leer el grant: ${err.message}`);
    } else {
      setError("No se pudo leer el grant.");
    }
  } finally {
    setIsLoadingGrant(false);
  }
}
async function loadMilestones(grantId: bigint) {
  try {
    setIsLoadingMilestones(true);
    setError(null);

    const grantData = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: GrantFlowABI,
      functionName: "grants",
      args: [grantId],
    });

    const milestoneCount = grantData[5];

    const loadedMilestones: {
      id: bigint;
      description: string;
      amount: bigint;
      approved: boolean;
      released: boolean;
    }[] = [];

    for (let i = 0n; i < milestoneCount; i++) {
      const milestone = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "getMilestone",
        args: [grantId, i],
      });

      loadedMilestones.push({
        id: i,
        description: milestone[0],
        amount: milestone[1],
        approved: milestone[2],
        released: milestone[3],
      });
    }

    setMilestones(loadedMilestones);
  } catch (err) {
    console.error(err);

    if (err instanceof Error) {
      setError(
        `No se pudieron cargar los milestones: ${err.message}`
      );
    } else {
      setError("No se pudieron cargar los milestones.");
    }
  } finally {
    setIsLoadingMilestones(false);
  }
}
  async function createGrant() {
    try {
      setError(null);
      setTxHash(null);

      if (!window.ethereum) {
        setError("MetaMask no está instalado.");
        return;
      }

      setIsCreating(true);

      // Asegurar Arbitrum Sepolia.
      await switchToArbitrumSepolia();

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      /**
       * IMPORTANTE:
       * Obtener la cuenta directamente de MetaMask
       * justo antes de enviar la transacción.
       */
      const [currentAccount] =
        await walletClient.requestAddresses();

      setAccount(currentAccount);

      if (!recipient) {
        setError("Ingresa la dirección del beneficiario.");
        return;
      }

      if (!/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
        setError("La dirección del beneficiario no es válida.");
        return;
      }

      if (!amount || Number(amount) <= 0) {
        setError("Ingresa un monto válido.");
        return;
      }

      const parsedAmount = parseEther(amount);

      /**
       * Enviar createGrant().
       *
       * El contrato recibe ETH mediante msg.value.
       */
      const gasPrice = await publicClient.getGasPrice();

const hash = await walletClient.writeContract({
  address: CONTRACT_ADDRESS,
  abi: GrantFlowABI,
  functionName: "createGrant",
  args: [
    recipient as `0x${string}`,
    parsedAmount,
  ],
  account: currentAccount,
  chain: arbitrumSepolia,
  value: parsedAmount,
  maxFeePerGas: gasPrice * 2n,
  maxPriorityFeePerGas: gasPrice,
});

setTxHash(hash);

// Esperar a que la transacción sea confirmada en Arbitrum Sepolia
await publicClient.waitForTransactionReceipt({
  hash,
});

// Obtener el número actual de grants
const count = await publicClient.readContract({
  address: CONTRACT_ADDRESS,
  abi: GrantFlowABI,
  functionName: "grantCount",
});

// El último grant creado tiene ID count - 1
const newGrantId = count - 1n;

// Leer el grant directamente desde el smart contract
await loadGrant(newGrantId);

      setTxHash(hash);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("No se pudo crear el grant.");
      }
    } finally {
      setIsCreating(false);
    }
  }
  async function addMilestone() {
  try {
    setError(null);

    if (!window.ethereum) {
      setError("MetaMask no está instalado.");
      return;
    }

    if (!grant) {
      setError("Primero debes crear o cargar un grant.");
      return;
    }

    if (!milestoneDescription.trim()) {
      setError("Ingresa una descripción para el milestone.");
      return;
    }

    if (
      !milestoneAmount ||
      Number(milestoneAmount) <= 0
    ) {
      setError("Ingresa un monto válido para el milestone.");
      return;
    }

    const parsedAmount = parseEther(milestoneAmount);

    if (parsedAmount > grant.totalAmount - grant.releasedAmount) {
      setError(
        "El monto del milestone supera los fondos disponibles del grant."
      );
      return;
    }

    setIsAddingMilestone(true);

    await switchToArbitrumSepolia();

    const walletClient = createWalletClient({
      chain: arbitrumSepolia,
      transport: custom(window.ethereum),
    });

    const [currentAccount] =
      await walletClient.requestAddresses();

    setAccount(currentAccount);

    const gasPrice = await publicClient.getGasPrice();

    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESS,
      abi: GrantFlowABI,
      functionName: "addMilestone",
      args: [
        grant.id,
        milestoneDescription.trim(),
        parsedAmount,
      ],
      account: currentAccount,
      chain: arbitrumSepolia,
      maxFeePerGas: gasPrice * 2n,
      maxPriorityFeePerGas: gasPrice,
    });

    setTxHash(hash);

    await publicClient.waitForTransactionReceipt({
      hash,
    });
    await loadMilestones(grant.id);

    setMilestoneDescription("");
    setMilestoneAmount("");

    await loadGrant(grant.id);

  } catch (err) {
    console.error(err);

    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("No se pudo agregar el milestone.");
    }
  } finally {
    setIsAddingMilestone(false);
  }
}

async function approveMilestone(
  grantId: bigint,
  milestoneId: bigint
) {
  try {
    setError(null);
    setIsApprovingMilestone(milestoneId);

    if (!window.ethereum) {
      setError("MetaMask no está instalado.");
      return;
    }

    await switchToArbitrumSepolia();

    const walletClient = createWalletClient({
      chain: arbitrumSepolia,
      transport: custom(window.ethereum),
    });

    const [currentAccount] =
      await walletClient.requestAddresses();

    setAccount(currentAccount);

    if (!grant) {
      setError("No hay un grant seleccionado.");
      return;
    }

    if (
      currentAccount.toLowerCase() !==
      grant.creator.toLowerCase()
    ) {
      setError(
        "Solo el creador del grant puede aprobar milestones."
      );
      return;
    }
    const gasPrice = await publicClient.getGasPrice();

const hash = await walletClient.writeContract({
  address: CONTRACT_ADDRESS,
  abi: GrantFlowABI,
  functionName: "approveMilestone",
  args: [grantId, milestoneId],
  account: currentAccount,
  chain: arbitrumSepolia,
  maxFeePerGas: gasPrice * 2n,
  maxPriorityFeePerGas: gasPrice,
});


    await publicClient.waitForTransactionReceipt({
      hash,
    });

    await loadGrant(grantId);
  } catch (err) {
    console.error(err);

    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("No se pudo aprobar el milestone.");
    }
  } finally {
    setIsApprovingMilestone(null);
  }
}
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* NAVBAR */}
      <nav className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="text-xl font-bold">
            GrantFlow
          </div>

          <button
            onClick={connectWallet}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-slate-200"
          >
            {account
              ? `${account.slice(0, 6)}...${account.slice(-4)}`
              : "Connect Wallet"}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-6 inline-block rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300">
              Programmable trust for project funding
            </div>

            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
              Fund projects.
              <br />

              <span className="text-slate-400">
                Release funds by milestones.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
              GrantFlow uses smart contracts to make project funding
              transparent, verifiable and programmable.
            </p>

            <div className="mt-8 flex gap-4">
              <button
                onClick={() => {
                  document
                    .getElementById("create-grant")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="rounded-lg bg-white px-6 py-3 font-semibold text-slate-950 hover:bg-slate-200"
              >
                Create a Grant
              </button>

              <button
                onClick={() => {
                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="rounded-lg border border-slate-700 px-6 py-3 font-semibold hover:bg-slate-900"
              >
                Explore
              </button>
            </div>

            {account && (
              <p className="mt-5 text-sm text-slate-500">
                Connected:{" "}
                <span className="text-slate-300">
                  {account}
                </span>
              </p>
            )}

            {error && (
              <div className="mt-6 rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {txHash && (
              <div className="mt-6 rounded-lg border border-green-900 bg-green-950/30 p-4">
                <p className="text-sm font-semibold text-green-400">
                  Grant transaction submitted successfully.
                </p>

                <p className="mt-2 break-all text-xs text-slate-400">
                  Transaction:
                </p>

                <a
                  href={`https://sepolia.arbiscan.io/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block break-all text-xs text-blue-400 hover:underline"
                >
                  {txHash}
                </a>
              </div>
            )}
            {isLoadingGrant && (
  <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900/70 p-4">
    <p className="text-sm text-slate-400">
      Reading grant from Arbitrum Sepolia...
    </p>
  </div>
)}

{grant && (
  <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
    <div className="mb-5 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500">
          ON-CHAIN GRANT
        </p>

        <h3 className="mt-1 text-xl font-bold">
          Grant #{grant.id.toString()}
        </h3>
      </div>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          grant.active
            ? "bg-green-950 text-green-400"
            : "bg-slate-800 text-slate-400"
        }`}
      >
        {grant.active ? "Active" : "Inactive"}
      </span>
    </div>

    <div className="space-y-4 text-sm">
      <div>
        <p className="text-slate-500">Creator</p>
        <p className="mt-1 break-all text-slate-300">
          {grant.creator}
        </p>
      </div>

      <div>
        <p className="text-slate-500">Recipient</p>
        <p className="mt-1 break-all text-slate-300">
          {grant.recipient}
        </p>
      </div>

      <div>
        <p className="text-slate-500">Total Amount</p>
        <p className="mt-1 text-lg font-semibold text-white">
          {formatEther(grant.totalAmount)} ETH
        </p>
      </div>
    </div>
  </div>
)}
          </div>

          {/* CREATE GRANT */}
          <div
            id="create-grant"
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl"
          >
            <div className="mb-6">
              <p className="text-sm font-medium text-slate-500">
                ARBITRUM SEPOLIA
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Create a Grant
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Create a funding grant for a project recipient.
              </p>
            </div>

            <div className="space-y-5">
              {/* RECIPIENT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Recipient
                </label>

                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="0x..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
              </div>

              {/* AMOUNT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Amount
                </label>

                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.10"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-16 text-sm outline-none transition focus:border-slate-400"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                    ETH
                  </span>
                </div>
              </div>

              {/* BUTTON */}
              <button
                onClick={createGrant}
                disabled={isCreating}
                className="w-full rounded-lg bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCreating
                  ? "Waiting for MetaMask..."
                  : "Create Grant"}
              </button>

              <p className="text-center text-xs leading-5 text-slate-500">
                You will be asked to confirm the transaction
                in MetaMask.
              </p>
              {grant && (
  <div className="mt-8 border-t border-slate-800 pt-8">
    <div className="mb-6">
      <p className="text-sm font-medium text-slate-500">
        GRANT #{grant.id.toString()}
      </p>

      <h3 className="mt-2 text-xl font-bold">
        Add Milestone
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        Define how the grant funds will be released.
      </p>
    </div>

    <div className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Description
        </label>

        <input
          type="text"
          value={milestoneDescription}
          onChange={(e) =>
            setMilestoneDescription(e.target.value)
          }
          placeholder="e.g. MVP completed"
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Milestone Amount
        </label>

        <div className="relative">
          <input
            type="number"
            min="0"
            step="0.00001"
            value={milestoneAmount}
            onChange={(e) =>
              setMilestoneAmount(e.target.value)
            }
            placeholder="0.00005"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-16 text-sm outline-none transition focus:border-slate-400"
          />

          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            ETH
          </span>
        </div>
      </div>

      <button
        onClick={addMilestone}
        disabled={isAddingMilestone}
        className="w-full rounded-lg bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isAddingMilestone
          ? "Waiting for MetaMask..."
          : "Add Milestone"}
      </button>
    </div>
  </div>
)}
{grant && (
  <div className="mt-8 border-t border-slate-800 pt-8">
    <div className="mb-6">
      <p className="text-sm font-medium text-slate-500">
        MILESTONES
      </p>

      <h3 className="mt-2 text-xl font-bold">
        Funding milestones
      </h3>
    </div>

    {isLoadingMilestones ? (
      <p className="text-sm text-slate-400">
        Loading milestones...
      </p>
    ) : milestones.length === 0 ? (
      <p className="text-sm text-slate-500">
        No milestones added yet.
      </p>
    ) : (
      <div className="space-y-4">
        {milestones.map((milestone) => (
          <div
            key={milestone.id.toString()}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Milestone #{milestone.id.toString()}
                </p>

                <h4 className="mt-2 font-semibold">
                  {milestone.description}
                </h4>
              </div>

              <span className="text-sm font-semibold">
                {formatEther(milestone.amount)} ETH
              </span>
            </div>

            <div className="mt-4">
              {milestone.released ? (
  <span className="text-sm text-green-400">
    ✓ Released
  </span>
) : milestone.approved ? (
  <span className="text-sm text-blue-400">
    ✓ Approved
  </span>
) : (
  <div className="flex items-center justify-between gap-4">
    <span className="text-sm text-yellow-400">
      ● Pending approval
    </span>

    {account?.toLowerCase() === grant?.creator.toLowerCase() && (
      <button
        onClick={() => approveMilestone(grant.id, milestone.id)}
        disabled={isApprovingMilestone === milestone.id}
        className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isApprovingMilestone === milestone.id
          ? "Approving..."
          : "Approve Milestone"}
      </button>
    )}
  </div>
)}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-6 pb-24"
      >
        <h2 className="mb-8 text-2xl font-bold">
          How it works
        </h2>

        <div className="grid gap-6 md:grid-cols-4">
          <Step
            number="01"
            title="Create Grant"
            description="Define the recipient and funding amount."
          />

          <Step
            number="02"
            title="Lock Funds"
            description="Funds will be held by the smart contract."
          />

          <Step
            number="03"
            title="Verify"
            description="The team submits evidence for each milestone."
          />

          <Step
            number="04"
            title="Release"
            description="Approved milestones trigger programmable payments."
          />
        </div>
      </section>
    </main>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
      <div className="mb-5 text-sm font-semibold text-slate-500">
        {number}
      </div>

      <h3 className="mb-3 text-lg font-semibold">
        {title}
      </h3>

      <p className="text-sm leading-6 text-slate-400">
        {description}
      </p>
    </div>
  );
}

declare global {
  interface Window {
    ethereum?: any;
  }
}