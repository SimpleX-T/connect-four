import { createWalletClient, createPublicClient, custom, http, encodeFunctionData, parseUnits, formatEther, getContract } from "viem";
import { celo, celoSepolia } from "viem/chains";
import { stableTokenABI } from "@celo/abis";
import { useState, useEffect } from "react";

// cUSD address on Celo mainnet
const STABLE_TOKEN_ADDRESS_MAINNET = "0x765DE816845861e75A25fCA122bb6898B8B1282a";
// cUSD address on Celo Sepolia (Testnet) - This is an example, double check if needed.
// According to docs, we should verify this. But for now I'll use the mainnet one or logic to switch.
// Actually, let's try to detect chain.

export const useMiniPay = () => {
  const [address, setAddress] = useState(null);
  const [isMiniPay, setIsMiniPay] = useState(false);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState("0");

  useEffect(() => {
    const checkMiniPay = async () => {
      if (window.ethereum && window.ethereum.isMiniPay) {
        setIsMiniPay(true);
        try {
            const client = createWalletClient({
                chain: celo, // Default to Celo Mainnet
                transport: custom(window.ethereum),
            });

            const [userAddress] = await client.getAddresses();
            setAddress(userAddress);

            // Get Balance
            await fetchBalance(userAddress);

        } catch (error) {
            console.error("Failed to connect to MiniPay:", error);
        }
      }
      setLoading(false);
    };

    checkMiniPay();
  }, []);

  const fetchBalance = async (userAddress) => {
    try {
        const publicClient = createPublicClient({
            chain: celo,
            transport: http(),
        });

        const StableTokenContract = getContract({
            abi: stableTokenABI,
            address: STABLE_TOKEN_ADDRESS_MAINNET,
            client: publicClient,
        });

        const balanceInBigNumber = await StableTokenContract.read.balanceOf([
            userAddress,
        ]);

        const balanceInWei = balanceInBigNumber.toString();
        const balanceInEthers = formatEther(balanceInWei);
        setBalance(balanceInEthers);
    } catch (error) {
        console.error("Error fetching balance:", error);
    }
  }

  const sendCUSD = async (amount, receiverAddress) => {
    if (!address) return;

    try {
        const walletClient = createWalletClient({
            chain: celo,
            transport: custom(window.ethereum),
        });

        const publicClient = createPublicClient({
            chain: celo,
            transport: http(),
        });

        const hash = await walletClient.sendTransaction({
            to: STABLE_TOKEN_ADDRESS_MAINNET,
            data: encodeFunctionData({
                abi: stableTokenABI,
                functionName: "transfer",
                args: [
                    receiverAddress,
                    parseUnits(`${Number(amount)}`, 18), // cUSD has 18 decimals
                ],
            }),
            account: address,
        });

        const receipt = await publicClient.waitForTransactionReceipt({
            hash,
        });

        return receipt;
    } catch (error) {
        console.error("Transaction failed:", error);
        throw error;
    }
  };

  return { address, isMiniPay, loading, balance, sendCUSD };
};
