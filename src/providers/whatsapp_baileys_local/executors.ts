import type { ProviderExecutors } from "../../core/types.ts";

import { defineProviderExecutors } from "../provider-executors.ts";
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
