export type RemoteConfig = {
  /** Full address of the remote's remoteEntry.js file. */
  entry: string;
  /** Screens the remote exposes, for example './CartScreen'. */
  screens: readonly string[];
};

export type RemotesConfig = Record<string, RemoteConfig>;

declare const __DEV__: boolean;

function check(name: string, entry: string) {
  if (!/^https:\/\//.test(entry) && !/^http:\/\/(localhost|10\.0\.2\.2)[:/]/.test(entry)) {
    throw new Error(`Porthole: remote "${name}" must use https (http is allowed for localhost only).`);
  }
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
    const dev = typeof __DEV__ !== 'undefined' && __DEV__ ? options.devEntries?.[name as keyof T] : undefined;
    const entry = dev ?? remote.entry;
    check(name, entry);
    out[name] = { ...remote, entry };
  }
  return Object.freeze(out) as T;
}
