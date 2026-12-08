"use client";

import React, { useState } from "react";
import { ShieldCheck, Search, AlertTriangle, CheckCircle2 } from "lucide-react";

const CHAIN_RPCS: Record<string, string> = {
  ethereum: "https://ethereum-rpc.publicnode.com",
  base: "https://base-rpc.publicnode.com",
  arbitrum: "https://arbitrum-one-rpc.publicnode.com",
  optimism: "https://optimism-rpc.publicnode.com",
  polygon: "https://polygon-bor-rpc.publicnode.com",
  "injective-evm": "https://sentry.evm-rpc.injective.network",
};

const ERC1967_IMPL_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function rpcCall(rpcUrl: string, method: string, params: unknown[]) {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || "JSON-RPC error");
  return data.result;
}

export default function Web3WalletAuditTool() {
  const [address, setAddress] = useState("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");
  const [chain, setChain] = useState("ethereum");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<{
    address: string;
    chain: string;
    accountType: "EOA" | "Contract";
    balanceEth: string;
    nonce: number;
    bytecodeBytes: number;
    isProxy: boolean;
    implementation: string | null;
    gasGwei: string;
    latestBlock: number;
  } | null>(null);

  const runAudit = async () => {
    const addr = address.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
      setError("Invalid EVM address (expected 0x followed by 40 hex characters).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const rpc = CHAIN_RPCS[chain];
      const [balHex, nonceHex, codeHex, blockHex, gasHex] = await Promise.all([
        rpcCall(rpc, "eth_getBalance", [addr, "latest"]),
        rpcCall(rpc, "eth_getTransactionCount", [addr, "latest"]),
        rpcCall(rpc, "eth_getCode", [addr, "latest"]),
        rpcCall(rpc, "eth_blockNumber", []),
        rpcCall(rpc, "eth_gasPrice", []),
      ]);
      const hasCode = Boolean(codeHex && codeHex !== "0x");
      let impl: string | null = null;
      if (hasCode) {
        const slotHex: string = await rpcCall(rpc, "eth_getStorageAt", [addr, ERC1967_IMPL_SLOT, "latest"]);
        const tail = (slotHex || "").slice(-40);
        if (tail.length === 40 && tail !== "0".repeat(40)) {
          impl = `0x${tail}`;
        }
      }
      const wei = BigInt(balHex || "0x0");
      const eth = Number(wei) / 1e18;
      setAudit({
        address: addr,
        chain,
        accountType: hasCode ? "Contract" : "EOA",
        balanceEth: eth.toFixed(6),
        nonce: parseInt(nonceHex || "0x0", 16),
        bytecodeBytes: hasCode ? (codeHex.length - 2) / 2 : 0,
        isProxy: Boolean(impl),
        implementation: impl,
        gasGwei: (parseInt(gasHex || "0x0", 16) / 1e9).toFixed(3),
        latestBlock: parseInt(blockHex || "0x0", 16),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "RPC audit failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
        <ShieldCheck className="w-4 h-4" />
        <span>Read-only JSON-RPC Audit (Zero private keys · Powered by Darkshanu/web3-agent-skills)</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="0x... EVM wallet or contract address"
          className="flex-1 rounded-xl bg-black/40 border border-white/10 px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
        />
        <select
          value={chain}
          onChange={(e) => setChain(e.target.value)}
          className="rounded-xl bg-black/50 border border-white/10 px-3 py-2.5 text-xs text-white"
        >
          {Object.keys(CHAIN_RPCS).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={runAudit}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2"
        >
          <Search className="w-3.5 h-3.5" />
          {loading ? "Auditing..." : "Audit Address"}
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}

      {audit && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">Account Type</div>
            <div className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {audit.accountType}
            </div>
          </div>
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">Native Balance</div>
            <div className="text-base font-bold text-cyan-400 mt-1">{audit.balanceEth}</div>
          </div>
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">Nonce / Bytecode</div>
            <div className="text-base font-bold text-white mt-1">{audit.nonce} / {audit.bytecodeBytes} B</div>
          </div>
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">Latest Block</div>
            <div className="text-sm font-mono font-bold text-white mt-1">#{audit.latestBlock.toLocaleString()}</div>
          </div>
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">Gas Price</div>
            <div className="text-sm font-bold text-blue-400 mt-1">{audit.gasGwei} Gwei</div>
          </div>
          <div className="glass p-4 rounded-2xl border border-white/10">
            <div className="text-[10px] opacity-50 uppercase">ERC-1967 Proxy</div>
            <div className="text-xs font-mono text-white/90 mt-1 truncate">
              {audit.isProxy ? audit.implementation : "None detected"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
