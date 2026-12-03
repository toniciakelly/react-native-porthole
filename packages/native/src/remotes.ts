export type RemoteConfig = {
  /** Full address of the remote's remoteEntry.js file. */
  entry: string;
  /** Screens the remote exposes, for example './CartScreen'. */
  screens: readonly string[];
};

export type RemotesConfig = Record<string, RemoteConfig>;

declare const __DEV__: boolean;

/**
 * Lower-cases the scheme and host of an address. Host names are not case
 * sensitive, and WebViews report them in lower case, so comparing a mixed-case
 * name (for example "My-Mac.local") against them would wrongly fail.
 */
export function normalizeEntry(entry: string): string {
  return entry.replace(/^([a-z][a-z0-9+.-]*:\/\/[^/]*)/i, (m) => m.toLowerCase());
}

const isDev = () => typeof __DEV__ !== 'undefined' && __DEV__;

// This device itself. Harmless in any build, and what simulators use.
const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?\//i;
// Another computer on the local network, for example a Mac on the same Wi-Fi.
const LOCAL_NETWORK = /^http:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[a-z0-9-]+\.local)(:\d+)?\//i;

function check(name: string, entry: string) {
  if (/^https:\/\//.test(entry) || LOCALHOST.test(entry)) return;
  // Plain http to the local network is allowed in development builds only.
  if (isDev() && LOCAL_NETWORK.test(entry)) return;
  throw new Error(`Porthole: remote "${name}" must use https. Plain http to the local network is allowed in development builds only.`);
}

/**
 * Registers remotes at BUILD time. The names and addresses are fixed inside
 * the app binary, so only these addresses can ever be loaded. The screen's
 * code is still downloaded when the app runs.
 *
 * `devEntries` lets a developer point a remote at a local server. It is
 * ignored in release builds, so a shipped app can never be redirected.
 */
export function defineRemotes<const T extends RemotesConfig>(
  remotes: T,
  options: { devEntries?: Partial<Record<keyof T, string>> } = {},
): T {
  const out: Record<string, RemoteConfig> = {};
  for (const [name, remote] of Object.entries(remotes)) {
    const dev = isDev() ? options.devEntries?.[name as keyof T] : undefined;
    const entry = normalizeEntry(dev ?? remote.entry);
    check(name, entry);
    out[name] = { ...remote, entry };
  }
  return Object.freeze(out) as T;
}
