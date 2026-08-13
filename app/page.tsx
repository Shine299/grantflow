"use client";

import { useEffect, useState } from "react";
import {
  createWalletClient,
  createPublicClient,
  custom,
  http,
  parseEther,
  formatEther,
  type EIP1193Provider,
} from "viem";
import { arbitrumSepolia } from "viem/chains";
import { GrantFlowABI } from "./lib/GrantFlowABI";
import {
  AddressChip,
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  IconArrowRight,
  IconBolt,
  IconExternal,
  IconLayers,
  IconLock,
  IconLogo,
  IconShield,
  IconTarget,
  IconWallet,
  InputField,
  SectionHeading,
  Spinner,
  Stat,
  Step,
} from "./components/ui";

const CONTRACT_ADDRESS =
  "0x474ffaad302e5dc7aeb0b7f5311aa248a2b0981a" as `0x${string}`;
const ARBITRUM_SEPOLIA_CHAIN_ID = "0x66eee";
const ARBISCAN_URL = "https://sepolia.arbiscan.io";

const publicClient = createPublicClient({
  chain: arbitrumSepolia,
  transport: http(),
});

const ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

/**
 * Convierte errores técnicos en mensajes amigables para el usuario.
 * Solo afecta la presentación; no cambia el manejo de errores del backend.
 */
function userFacingError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const message = err.message ?? "";

    // Mensajes que ya vienen en español y son claros.
    if (/[áéíóúñ¿¡]/i.test(message)) {
      return message;
    }

    if (/user rejected|ACTION_REJECTED|rejected request/i.test(message)) {
      return "Operación rechazada en MetaMask. No se realizó ningún cambio.";
    }

    if (/insufficient funds/i.test(message)) {
      return "Fondos insuficientes en tu wallet para completar la transacción.";
    }

    if (/execution reverted/i.test(message)) {
      return "El smart contract rechazó la operación. Verifica los datos ingresados.";
    }

    if (/MetaMask/i.test(message)) {
      return "Ocurrió un error con MetaMask. Revisa tu wallet e inténtalo de nuevo.";
    }

    if (/failed to fetch|network|ECONNREFUSED|timeout/i.test(message)) {
      return "No se pudo conectar con la red. Verifica tu conexión e inténtalo de nuevo.";
    }
  }

  return fallback;
}

export default function Home() {
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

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
  const [isApprovingMilestone, setIsApprovingMilestone] = useState<
    bigint | null
  >(null);

  const [isReleasingMilestone, setIsReleasingMilestone] = useState<
    bigint | null
  >(null);
  const [grantIdInput, setGrantIdInput] = useState("");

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

  const isCorrectChain = chainId === ARBITRUM_SEPOLIA_CHAIN_ID;

  // Validaciones visuales en vivo (solo presentación).
  const recipientError =
    recipient.length > 0 && !ADDRESS_REGEX.test(recipient)
      ? "Ingresa una dirección válida (0x + 40 caracteres)."
      : null;
  const amountError =
    amount.length > 0 &&
    (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
      ? "Ingresa un monto mayor a cero."
      : null;

  /**
   * Escuchar cambios de cuenta en MetaMask.
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setAccount(null);
        setGrant(null);
        setMilestones([]);
      } else {
        setAccount(accounts[0] as `0x${string}`);
      }

      setError(null);
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
    };
  }, []);

  /**
   * Escuchar cambios de red.
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleChainChanged = (newChainId: string) => {
      setChainId(newChainId);
      setError(null);
    };

    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  /**
   * Leer la red actual (solo lectura) para mostrar el badge de red.
   */
  useEffect(() => {
    if (!window.ethereum) return;

    window.ethereum
      .request({ method: "eth_chainId" })
      .then((id) => setChainId(id as string))
      .catch(() => undefined);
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
            chainId: ARBITRUM_SEPOLIA_CHAIN_ID,
          },
        ],
      });
    } catch (err) {
      const code = (err as { code?: number })?.code;

      // La red no está agregada en MetaMask.
      if (code === 4902) {
        throw new Error(
          "Arbitrum Sepolia no está agregada en tu MetaMask. Agrégala primero.",
        );
      }

      // Usuario rechazó el cambio.
      if (code === 4001) {
        throw new Error(
          "Debes aceptar el cambio a Arbitrum Sepolia en MetaMask.",
        );
      }

      throw err;
    }
  }

  /**
   * Conectar wallet.
   */
  async function connectWallet() {
    setIsConnecting(true);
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
        setError(userFacingError(err, "No se pudo conectar la wallet."));
      } else {
        setError("No se pudo conectar la wallet.");
      }
    } finally {
      setIsConnecting(false);
    }
  }

  /**
   * Desconectar wallet (solo estado local de la interfaz).
   */
  function disconnect() {
    setAccount(null);
    setGrant(null);
    setMilestones([]);
    setTxHash(null);
    setError(null);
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
        setError(userFacingError(err, "No se pudo leer el grant."));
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

      const milestoneCount = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "getMilestoneCount",
        args: [grantId],
      });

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
        setError(userFacingError(err, "No se pudieron cargar los milestones."));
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
      const [currentAccount] = await walletClient.requestAddresses();

      setAccount(currentAccount);

      if (!recipient) {
        setError("Ingresa la dirección del beneficiario.");
        return;
      }

      if (!ADDRESS_REGEX.test(recipient)) {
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
      const fees = await publicClient.estimateFeesPerGas();

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "createGrant",
        args: [recipient as `0x${string}`, parsedAmount],
        account: currentAccount,
        chain: arbitrumSepolia,
        value: parsedAmount,
        maxFeePerGas: fees.maxFeePerGas,
        maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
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
        setError(userFacingError(err, "No se pudo crear el grant."));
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

      if (!milestoneAmount || Number(milestoneAmount) <= 0) {
        setError("Ingresa un monto válido para el milestone.");
        return;
      }

      const parsedAmount = parseEther(milestoneAmount);

      if (parsedAmount > grant.totalAmount - grant.releasedAmount) {
        setError(
          "El monto del milestone supera los fondos disponibles del grant.",
        );
        return;
      }

      setIsAddingMilestone(true);

      await switchToArbitrumSepolia();

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      const [currentAccount] = await walletClient.requestAddresses();

      setAccount(currentAccount);

      const fees = await publicClient.estimateFeesPerGas();

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "addMilestone",
        args: [grant.id, milestoneDescription.trim(), parsedAmount],
        account: currentAccount,
        chain: arbitrumSepolia,
        maxFeePerGas: fees.maxFeePerGas,
        maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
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
        setError(userFacingError(err, "No se pudo agregar el milestone."));
      } else {
        setError("No se pudo agregar el milestone.");
      }
    } finally {
      setIsAddingMilestone(false);
    }
  }

  async function approveMilestone(grantId: bigint, milestoneId: bigint) {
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

      const [currentAccount] = await walletClient.requestAddresses();

      setAccount(currentAccount);

      if (!grant) {
        setError("No hay un grant seleccionado.");
        return;
      }

      if (currentAccount.toLowerCase() !== grant.creator.toLowerCase()) {
        setError("Solo el creador del grant puede aprobar milestones.");
        return;
      }

      const fees = await publicClient.estimateFeesPerGas();

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "approveMilestone",
        args: [grantId, milestoneId],
        account: currentAccount,
        chain: arbitrumSepolia,
        maxFeePerGas: fees.maxFeePerGas,
        maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
      });

      await publicClient.waitForTransactionReceipt({
        hash,
      });

      await loadGrant(grantId);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(userFacingError(err, "No se pudo aprobar el milestone."));
      } else {
        setError("No se pudo aprobar el milestone.");
      }
    } finally {
      setIsApprovingMilestone(null);
    }
  }

  async function releaseMilestone(grantId: bigint, milestoneId: bigint) {
    try {
      setError(null);
      setIsReleasingMilestone(milestoneId);

      if (!window.ethereum) {
        setError("MetaMask no está instalado.");
        return;
      }

      await switchToArbitrumSepolia();

      const walletClient = createWalletClient({
        chain: arbitrumSepolia,
        transport: custom(window.ethereum),
      });

      const [currentAccount] = await walletClient.requestAddresses();

      setAccount(currentAccount);

      if (!grant) {
        setError("No hay un grant seleccionado.");
        return;
      }

      if (currentAccount.toLowerCase() !== grant.creator.toLowerCase()) {
        setError("Solo el creador del grant puede liberar milestones.");
        return;
      }

      const fees = await publicClient.estimateFeesPerGas();

      const hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: GrantFlowABI,
        functionName: "releaseMilestone",
        args: [grantId, milestoneId],
        account: currentAccount,
        chain: arbitrumSepolia,
        maxFeePerGas: fees.maxFeePerGas,
        maxPriorityFeePerGas: fees.maxPriorityFeePerGas,
      });

      await publicClient.waitForTransactionReceipt({
        hash,
      });

      await loadGrant(grantId);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(userFacingError(err, "No se pudo liberar el milestone."));
      } else {
        setError("No se pudo liberar el milestone.");
      }
    } finally {
      setIsReleasingMilestone(null);
    }
  }

  async function loadGrantById() {
    try {
      setError(null);

      if (!/^\d+$/.test(grantIdInput.trim())) {
        setError("Ingresa un ID de grant válido.");
        return;
      }

      await loadGrant(BigInt(grantIdInput.trim()));
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(userFacingError(err, "No se pudo cargar el grant."));
      } else {
        setError("No se pudo cargar el grant.");
      }
    }
  }

  const releasedPercent =
    grant && grant.totalAmount > 0n
      ? Math.round(Number((grant.releasedAmount * 1000n) / grant.totalAmount)) /
        10
      : 0;

  const isCreator =
    account !== null &&
    grant !== null &&
    account.toLowerCase() === grant.creator.toLowerCase();

  return (
    <main className="min-h-screen bg-[#070709] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#070709]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <button
            type="button"
            onClick={() => scrollToSection("inicio")}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
              <IconLogo className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">GrantFlow</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <NetworkBadge
              connected={account !== null}
              isCorrectChain={isCorrectChain}
            />

            {account ? (
              <>
                <AddressChip
                  address={account}
                  className="hidden sm:inline-flex"
                />
                <Button variant="ghost" size="sm" onClick={disconnect}>
                  Desconectar
                </Button>
              </>
            ) : (
              <Button onClick={connectWallet} loading={isConnecting}>
                Conectar wallet
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="inicio" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-48 left-1/2 h-[500px] w-[760px] -translate-x-1/2 rounded-full bg-indigo-500/[0.07] blur-3xl" />
          <div className="absolute right-0 top-24 h-72 w-72 rounded-full bg-violet-500/[0.04] blur-3xl" />
        </div>

        <div className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300">
              <IconShield className="h-3.5 w-3.5" />
              Confianza programable para el financiamiento
            </p>

            <h1 className="animate-fade-in-up-1 mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Financia proyectos con{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                transparencia verificable
              </span>
            </h1>

            <p className="animate-fade-in-up-2 mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-400">
              GrantFlow usa smart contracts en{" "}
              <span className="text-slate-200">Arbitrum Sepolia</span> para
              liberar los fondos por milestones, solo cuando los hitos acordados
              se cumplen.
            </p>

            {account ? (
              <div className="animate-fade-in-up-3 mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => scrollToSection("crear-grant")}
                >
                  Crear un grant
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => scrollToSection("como-funciona")}
                >
                  ¿Cómo funciona?
                </Button>
              </div>
            ) : (
              <div className="animate-fade-in-up-3 mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={connectWallet}
                  loading={isConnecting}
                >
                  <IconWallet className="h-4 w-4" />
                  {isConnecting ? "Conectando..." : "Conectar wallet"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => scrollToSection("como-funciona")}
                >
                  ¿Cómo funciona?
                </Button>
              </div>
            )}

            {account ? (
              <p className="mt-5 text-sm text-slate-500">
                Wallet conectada:{" "}
                <span className="font-mono text-slate-300">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </span>
              </p>
            ) : (
              <p className="mt-5 text-sm text-slate-500">
                Funciona con MetaMask sobre Arbitrum Sepolia (chain ID 421614).
              </p>
            )}
          </div>
        </div>
      </section>

      {/* APP */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        {/* Alertas globales */}
        <div className="mb-8 space-y-3">
          {error && (
            <Alert
              tone="error"
              title="No se pudo completar"
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {txHash && (
            <Alert
              tone="success"
              title="Transacción confirmada"
              onClose={() => setTxHash(null)}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>GrantFlow registró la operación on-chain.</span>
                <a
                  href={`${ARBISCAN_URL}/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-200"
                >
                  Ver transacción en Arbiscan
                  <IconExternal className="h-3.5 w-3.5" />
                </a>
              </div>
            </Alert>
          )}
        </div>

        {!account ? (
          <DisconnectedState
            onConnect={connectWallet}
            isConnecting={isConnecting}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[420px_1fr] lg:items-start">
            {/* Columna izquierda */}
            <div className="space-y-6">
              {/* Crear grant */}
              <Card id="crear-grant" className="scroll-mt-24 p-6">
                <div className="mb-6">
                  <Badge tone="info">Arbitrum Sepolia</Badge>
                  <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
                    Crear grant
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-slate-400">
                    Define el destinatario y el monto total. Los fondos quedan
                    bloqueados en el smart contract.
                  </p>
                </div>

                <div className="space-y-5">
                  <InputField
                    id="recipient"
                    label="Destinatario"
                    placeholder="0x..."
                    autoComplete="off"
                    spellCheck={false}
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    hint="Dirección de la wallet del beneficiario."
                    error={recipientError}
                  />

                  <InputField
                    id="amount"
                    label="Monto total"
                    type="number"
                    min="0"
                    step="0.001"
                    placeholder="0.10"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    suffix="ETH"
                    error={amountError}
                  />

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={createGrant}
                    loading={isCreating}
                  >
                    {isCreating ? "Confirmando en MetaMask..." : "Crear grant"}
                  </Button>

                  <p className="text-center text-xs leading-5 text-slate-500">
                    Se te pedirá confirmar la transacción en MetaMask.
                  </p>
                </div>
              </Card>

              {/* Cargar grant existente */}
              <Card className="p-6">
                <h3 className="text-base font-semibold text-white">
                  Consultar grant existente
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Ingresa el ID de un grant para leerlo directamente desde
                  Arbitrum Sepolia.
                </p>

                <div className="mt-4 flex items-end gap-3">
                  <div className="flex-1">
                    <InputField
                      id="grant-id"
                      type="number"
                      min="0"
                      placeholder="ID del grant (ej. 0)"
                      value={grantIdInput}
                      onChange={(e) => setGrantIdInput(e.target.value)}
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={loadGrantById}
                    loading={isLoadingGrant}
                  >
                    Cargar
                  </Button>
                </div>
              </Card>
            </div>

            {/* Columna derecha */}
            <div className="space-y-6">
              {isLoadingGrant ? (
                <Card className="p-6">
                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <Spinner />
                    Leyendo el grant desde Arbitrum Sepolia...
                  </div>
                  <div className="mt-5 space-y-4">
                    <div className="skeleton h-4 w-2/3 rounded" />
                    <div className="skeleton h-4 w-1/2 rounded" />
                    <div className="skeleton h-4 w-3/4 rounded" />
                  </div>
                </Card>
              ) : grant ? (
                <>
                  {/* Detalle del grant */}
                  <Card className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
                          Grant on-chain
                        </p>
                        <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
                          Grant #{grant.id.toString()}
                        </h2>
                      </div>

                      <Badge tone={grant.active ? "success" : "neutral"}>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            grant.active ? "bg-emerald-400" : "bg-slate-500"
                          }`}
                        />
                        {grant.active ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <Stat
                        label="Creador"
                        value={<AddressChip address={grant.creator} />}
                      />
                      <Stat
                        label="Destinatario"
                        value={<AddressChip address={grant.recipient} />}
                      />
                      <Stat
                        label="Monto total"
                        value={`${formatEther(grant.totalAmount)} ETH`}
                      />
                      <Stat
                        label="Liberado"
                        value={`${formatEther(grant.releasedAmount)} ETH`}
                        sub={`Restante: ${formatEther(
                          grant.totalAmount - grant.releasedAmount,
                        )} ETH`}
                      />
                    </div>

                    <div className="mt-6">
                      <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                        <span>Fondos liberados</span>
                        <span className="font-medium text-slate-400">
                          {releasedPercent}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-700"
                          style={{ width: `${releasedPercent}%` }}
                        />
                      </div>
                    </div>
                  </Card>

                  {/* Milestones */}
                  <Card className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          Milestones
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-slate-400">
                          Divide el financiamiento en etapas verificables.
                        </p>
                      </div>
                      <Badge tone="info">{milestones.length} definidos</Badge>
                    </div>

                    <div className="mt-6 rounded-xl border border-white/[0.06] bg-slate-950/40 p-5">
                      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-slate-500">
                        Añadir milestone
                      </p>
                      <div className="space-y-4">
                        <InputField
                          id="milestone-description"
                          label="Descripción"
                          placeholder="Ej. MVP completado"
                          value={milestoneDescription}
                          onChange={(e) =>
                            setMilestoneDescription(e.target.value)
                          }
                        />
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                          <div className="flex-1">
                            <InputField
                              id="milestone-amount"
                              label="Monto del milestone"
                              type="number"
                              min="0"
                              step="0.00001"
                              placeholder="0.00005"
                              value={milestoneAmount}
                              onChange={(e) =>
                                setMilestoneAmount(e.target.value)
                              }
                              suffix="ETH"
                            />
                          </div>
                          <Button
                            variant="accent"
                            onClick={addMilestone}
                            loading={isAddingMilestone}
                          >
                            {isAddingMilestone
                              ? "Confirmando..."
                              : "Añadir milestone"}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-white/[0.06] pt-6">
                      {isLoadingMilestones ? (
                        <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-400">
                          <Spinner />
                          Cargando milestones...
                        </div>
                      ) : milestones.length === 0 ? (
                        <EmptyState
                          icon={<IconLayers className="h-8 w-8" />}
                          title="Aún no hay milestones"
                          description="Añade el primer milestone para comenzar a programar los pagos."
                        />
                      ) : (
                        <ul className="space-y-3">
                          {milestones.map((milestone) => (
                            <li
                              key={milestone.id.toString()}
                              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-white/[0.12]"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs text-slate-500">
                                      #{milestone.id.toString()}
                                    </span>
                                    <MilestoneStatus
                                      released={milestone.released}
                                      approved={milestone.approved}
                                    />
                                  </div>
                                  <h4 className="mt-2 text-sm font-medium text-slate-200">
                                    {milestone.description}
                                  </h4>
                                </div>
                                <span className="shrink-0 text-sm font-semibold text-slate-300">
                                  {formatEther(milestone.amount)} ETH
                                </span>
                              </div>

                              <div className="mt-3 flex justify-end">
                                {milestone.released
                                  ? null
                                  : milestone.approved
                                    ? isCreator && (
                                        <Button
                                          size="sm"
                                          variant="accent"
                                          onClick={() =>
                                            releaseMilestone(
                                              grant.id,
                                              milestone.id,
                                            )
                                          }
                                          loading={
                                            isReleasingMilestone ===
                                            milestone.id
                                          }
                                        >
                                          {isReleasingMilestone === milestone.id
                                            ? "Liberando..."
                                            : "Liberar fondos"}
                                        </Button>
                                      )
                                    : isCreator && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            approveMilestone(
                                              grant.id,
                                              milestone.id,
                                            )
                                          }
                                          loading={
                                            isApprovingMilestone ===
                                            milestone.id
                                          }
                                        >
                                          {isApprovingMilestone === milestone.id
                                            ? "Aprobando..."
                                            : "Aprobar milestone"}
                                        </Button>
                                      )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Card>
                </>
              ) : (
                <Card className="p-6">
                  <EmptyState
                    icon={<IconTarget className="h-8 w-8" />}
                    title="Crea o carga un grant para comenzar"
                    description="Completa el formulario para crear un grant o ingresa un ID para consultar uno existente."
                  />
                </Card>
              )}
            </div>
          </div>
        )}
      </section>

      {/* CÓMO FUNCIONA */}
      <section
        id="como-funciona"
        className="border-t border-white/[0.06] py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading
            align="center"
            eyebrow="Cómo funciona"
            title="De la idea al pago, todo on-chain"
            description="GrantFlow convierte el financiamiento en un flujo programable y verificable en cada etapa."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Step
              number="01"
              title="Crea el grant"
              description="Define el destinatario y el monto total del financiamiento en ETH."
            />
            <Step
              number="02"
              title="Bloquea los fondos"
              description="El smart contract retiene los fondos asociados al grant durante todo el proceso."
            />
            <Step
              number="03"
              title="Aprueba el avance"
              description="Cada milestone se aprueba on-chain al cumplir sus condiciones."
            />
            <Step
              number="04"
              title="Libera los pagos"
              description="Los milestones aprobados liberan sus fondos automáticamente al beneficiario."
            />
          </div>

          <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-indigo-400/20 bg-indigo-500/[0.06] p-6 text-center sm:flex-row sm:text-left">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/20">
              <IconShield className="h-5 w-5" />
            </div>
            <p className="text-sm leading-6 text-slate-300">
              Reglas del smart contract:{" "}
              <span className="text-slate-200">
                solo el creador aprueba y libera; cada milestone solo se libera
                una vez; los fondos permanecen bloqueados bajo el contrato.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
                <IconLogo className="h-3.5 w-3.5" />
              </span>
              <span className="font-semibold tracking-tight">GrantFlow</span>
            </div>

            <div className="flex flex-col items-center gap-2 text-xs text-slate-500 sm:flex-row sm:gap-6">
              <span>Red: Arbitrum Sepolia · ID 421614</span>
              <span className="hidden sm:inline">·</span>
              <a
                href={`${ARBISCAN_URL}/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white"
              >
                <span className="font-mono">
                  {CONTRACT_ADDRESS.slice(0, 6)}...{CONTRACT_ADDRESS.slice(-4)}
                </span>
                <IconExternal className="h-3 w-3" />
              </a>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-600">
            Proyecto experimental de Carlos Gamonal para Etherium Lima 2026 
          </p>
        </div>
      </footer>
    </main>
  );
}

/* ---------------------------------------------------------------------------
 * Subcomponentes presentacionales
 * ------------------------------------------------------------------------- */

function NetworkBadge({
  connected,
  isCorrectChain,
}: {
  connected: boolean;
  isCorrectChain: boolean;
}) {
  if (!connected) {
    return (
      <Badge tone="neutral" className="hidden md:inline-flex">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        Arbitrum Sepolia
      </Badge>
    );
  }

  return isCorrectChain ? (
    <Badge tone="success">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      Arbitrum Sepolia
    </Badge>
  ) : (
    <Badge tone="warning">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
      Red incorrecta
    </Badge>
  );
}

function MilestoneStatus({
  released,
  approved,
}: {
  released: boolean;
  approved: boolean;
}) {
  if (released) {
    return <Badge tone="success">Liberado</Badge>;
  }
  if (approved) {
    return <Badge tone="info">Aprobado</Badge>;
  }
  return <Badge tone="warning">Pendiente</Badge>;
}

function DisconnectedState({
  onConnect,
  isConnecting,
}: {
  onConnect: () => void;
  isConnecting: boolean;
}) {
  const features = [
    {
      icon: <IconLock className="h-5 w-5" />,
      title: "Fondos bloqueados",
      description:
        "El ETH queda bajo el control del smart contract hasta su liberación.",
    },
    {
      icon: <IconTarget className="h-5 w-5" />,
      title: "Financiamiento por milestones",
      description:
        "Los fondos se dividen en etapas con montos y estados definidos.",
    },
    {
      icon: <IconBolt className="h-5 w-5" />,
      title: "Pagos programables",
      description:
        "Cada milestone aprobado libera su monto automáticamente al beneficiario.",
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Conecta tu wallet para comenzar
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          GrantFlow funciona sobre{" "}
          <span className="text-slate-200">Arbitrum Sepolia</span> con MetaMask.
          Conecta tu wallet para crear grants, definir milestones y liberar
          fondos de forma verificable.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={onConnect} loading={isConnecting}>
            <IconWallet className="h-4 w-4" />
            {isConnecting ? "Conectando..." : "Conectar wallet"}
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => scrollToSection("como-funciona")}
          >
            Cómo funciona
            <IconArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          ¿No tienes MetaMask? Instala la extensión y vuelve a intentarlo.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300 ring-1 ring-inset ring-indigo-400/20">
              {feature.icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

declare global {
  interface Window {
    ethereum?: EIP1193Provider;
  }
}
