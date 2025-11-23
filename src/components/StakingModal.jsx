import { useState } from "react";
import { useMiniPay } from "../hooks/useMiniPay";
import { motion } from "framer-motion";

function StakingModal({ onStakeComplete, onCancel }) {
  const { address, isMiniPay, balance, sendCUSD } = useMiniPay();
  const [amount, setAmount] = useState("1"); // Default 1 cUSD
  const [opponentAddress, setOpponentAddress] = useState(""); // For P2P demo
  const [status, setStatus] = useState("idle"); // idle, staking, success, error
  const [errorMsg, setErrorMsg] = useState("");

  const handleStake = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setErrorMsg("Please enter a valid amount.");
      return;
    }
    if (!opponentAddress) {
        setErrorMsg("Please enter an opponent address.");
        return;
    }

    setStatus("staking");
    setErrorMsg("");

    try {
      const receipt = await sendCUSD(amount, opponentAddress);
      if (receipt.status === "success") {
        setStatus("success");
        setTimeout(() => {
          onStakeComplete();
        }, 2000);
      } else {
        setStatus("error");
        setErrorMsg("Transaction failed.");
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Transaction failed.");
    }
  };

  if (!isMiniPay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow-2xl">
          <h2 className="mb-4 text-2xl font-bold text-black">Connect MiniPay</h2>
          <p className="text-gray-600">Please open this app in the MiniPay browser to stake funds.</p>
          <button
            onClick={onCancel}
            className="mt-6 rounded-full bg-dark-purple px-6 py-2 font-bold text-white hover:bg-purple-700"
          >
            Continue without Staking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl border-4 border-black"
      >
        <h2 className="mb-2 text-3xl font-bold uppercase text-black">Stake & Play</h2>
        <p className="mb-6 text-gray-600 font-medium">Stake cUSD against your opponent!</p>

        <div className="mb-6 flex flex-col gap-4 text-left">
          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 uppercase">Your Address</label>
            <div className="truncate rounded-lg bg-gray-100 p-3 font-mono text-sm text-gray-500 border-2 border-black">
              {address || "Connecting..."}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 uppercase">Your Balance</label>
            <div className="rounded-lg bg-gray-100 p-3 font-mono text-sm text-gray-500 border-2 border-black">
              {balance} cUSD
            </div>
          </div>

          <div>
             <label className="mb-1 block text-sm font-bold text-gray-700 uppercase">Opponent Address</label>
             <input
                type="text"
                value={opponentAddress}
                onChange={(e) => setOpponentAddress(e.target.value)}
                placeholder="0x..."
                className="w-full rounded-lg border-2 border-black bg-white p-3 font-mono text-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
             />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-700 uppercase">Stake Amount (cUSD)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border-2 border-black bg-white p-3 font-bold text-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
        </div>

        {status === "error" && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-600 border-2 border-red-500 font-bold">
            {errorMsg}
          </div>
        )}

        {status === "success" && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-600 border-2 border-green-500 font-bold">
            Staking Successful! Starting game...
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleStake}
            disabled={status === "staking" || status === "success" || !address}
            className="w-full rounded-full bg-pink-500 py-4 text-xl font-bold text-white shadow-[0_4px_0_0_rgb(150,0,0)] transition-transform active:translate-y-1 active:shadow-none disabled:opacity-50 border-2 border-black uppercase"
          >
            {status === "staking" ? "Processing..." : "Confirm Stake"}
          </button>

          <button
            onClick={onCancel}
            disabled={status === "staking" || status === "success"}
            className="w-full rounded-full bg-yellow-400 py-4 text-xl font-bold text-black shadow-[0_4px_0_0_rgb(200,150,0)] transition-transform active:translate-y-1 active:shadow-none border-2 border-black uppercase"
          >
            Skip Staking
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default StakingModal;
