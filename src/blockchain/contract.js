import { ethers } from "ethers";
import abi from "./CertificateABI";

export const CONTRACT_ADDRESS =
  "0xD0b8e8d9Bcc0754d492506A4f922FF3047d0eBcc";

export async function getReadContract() {
  if (!window.ethereum) throw new Error("Metamask not installed");

  const provider = new ethers.BrowserProvider(window.ethereum);
  return new ethers.Contract(CONTRACT_ADDRESS, abi, provider);
}

export async function getWriteContract() {
  if (!window.ethereum) throw new Error("Metamask not installed");

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
}