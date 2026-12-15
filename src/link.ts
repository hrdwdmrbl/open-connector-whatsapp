#!/usr/bin/env node
import qrcode from "qrcode-terminal";
import { getWhatsappBaileysStatus } from "./runtime.ts";

let lastQrCode: string | null = null;
let lastStatus = "";

console.log("Starting local WhatsApp Baileys session.");
console.log("Scan the QR code below from WhatsApp > Settings > Linked devices.");

async function poll(): Promise<void> {
  const status = await getWhatsappBaileysStatus();
  const currentStatus = typeof status.status === "string" ? status.status : "unknown";
  if (currentStatus !== lastStatus) {
    console.log(`Baileys status: ${currentStatus}`);
    lastStatus = currentStatus;
  }

  const qrCode = typeof status.qrCode === "string" ? status.qrCode : null;
  if (qrCode && qrCode !== lastQrCode) {
    qrcode.generate(qrCode, { small: true });
    lastQrCode = qrCode;
  }

  if (status.lastError) {
    console.error(`Baileys error: ${String(status.lastError)}`);
  }

  setTimeout(() => {
    void poll();
  }, 1_000);
}

void poll();
