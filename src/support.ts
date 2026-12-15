import { ProviderRequestError } from "@oomol-lab/open-connector/provider";

export function providerInputError(message: string) {
  return new ProviderRequestError(400, message);
}

function isAbortLikeError(error: unknown) {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

export async function runProviderRequest<T>(
  { signal, label, timeoutMs = 30_000 }: { signal?: AbortSignal; label: string; timeoutMs?: number },
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const active = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    active.throwIfAborted();
    return await run(active);
  } catch (error) {
    if (error instanceof ProviderRequestError) throw error;
    if (active.aborted || isAbortLikeError(error)) throw new ProviderRequestError(504, `${label} request timed out`);
    throw new ProviderRequestError(502, `${label} request failed`);
  }
}
