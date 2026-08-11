"use client";

import { useState } from "react";
import {
  createWalletClient,
  custom,
  parseEther,
} from "viem";
import { arbitrumSepolia } from "viem/chains";
import { GrantFlowABI } from "./lib/GrantFlowABI";

const CONTRACT_ADDRESS =
  "0xfBd9b9295a48AD390bcD4a803647eD244CdEE2c3" as `0x${string}`;

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const [txHash, setTxHash] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  async function connectWallet() {
    try {
      setError(null);

      if (!window.ethereum) {
        setError("MetaMask no está instalado.");
        return;
      }

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      const [address] = await walletClient.requestAddresses();

      setAccount(address);
    } catch (err) {
      console.error(err);
      setError("No se pudo conectar la wallet.");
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

      if (!account) {
        setError("Primero conecta tu wallet.");
        return;
      }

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

      setIsCreating(true);

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "createGrant",
        args: [
          recipient as `0x${string}`,
          parseEther(amount),
        ],
        account: account as `0x${string}`,
        chain: arbitrumSepolia,
      });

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
