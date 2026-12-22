import { bytesToHex } from "viem";

// В реестр передаются только 32 байта хеша. Имя и содержимое остаются в браузере.
export async function hashFile(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return bytesToHex(new Uint8Array(digest));
}
