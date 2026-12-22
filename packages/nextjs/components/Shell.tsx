"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { ArrowRightStartOnRectangleIcon, WalletIcon } from "@heroicons/react/24/outline";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

function Wallet() {
  const { address, chainId } = useAccount();
  const { connectors, connectAsync, isPending } = useConnect();
  const { switchChainAsync } = useSwitchChain();
  const { disconnect } = useDisconnect();
  const [error, setError] = useState("");

  async function connect() {
    setError("");
    try {
      if (!address) {
        const wallet = connectors[0];
        if (!wallet || !(await wallet.getProvider())) {
          setError("Откройте страницу в браузере с расширением MetaMask.");
          return;
        }
        await connectAsync({ connector: wallet });
      } else {
        await switchChainAsync({ chainId: 31337 });
      }
    } catch {
      setError("Проверьте подключение в MetaMask и выберите локальную сеть Hardhat.");
    }
  }

  return (
    <div className="wallet">
      {address && chainId === 31337 ? (
        <button
          className="connected"
          title="Отключить кошелёк"
          onClick={() => {
            disconnect();
            setError("");
          }}
        >
          <i />
          {address.slice(0, 6)}…{address.slice(-4)}
          <ArrowRightStartOnRectangleIcon />
        </button>
      ) : (
        <button onClick={connect} disabled={isPending}>
          <WalletIcon />
          {address ? "Перейти в Hardhat" : isPending ? "Откройте MetaMask" : "Подключить MetaMask"}
        </button>
      )}
      {error && (
        <button role="alert" className="walletError" onClick={() => setError("")}>
          {error} ×
        </button>
      )}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }));
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={client}>
        <header>
          <div className="bar">
            <Link className="brand" href="/">
              <span className="logo" />
              DocProof
            </Link>
            <nav>
              <Link href="/" aria-current={path === "/" ? "page" : undefined}>
                Регистрация
              </Link>
              <Link href="/verify" aria-current={path === "/verify" ? "page" : undefined}>
                Проверка
              </Link>
            </nav>
            <Wallet />
          </div>
        </header>
        <main>{children}</main>
        <footer>
          <span>DocProof · локальный реестр</span>
          <span>Hardhat · Chain ID 31337</span>
        </footer>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
