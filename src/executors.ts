import type { ProviderExecutors } from "./types.ts";

import { defineProviderExecutors } from "@oomol-lab/open-connector/provider";
import { whatsappBaileysLocalActionHandlers } from "./runtime.ts";

export const executors: ProviderExecutors = defineProviderExecutors({
  service: "whatsapp_baileys_local",
  handlers: whatsappBaileysLocalActionHandlers,
  createContext(context) {
    return {
      signal: context.signal,
      transitFiles: context.transitFiles,
    };
  },
  fallbackMessage: "Local WhatsApp read failed",
});
