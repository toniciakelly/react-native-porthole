export type RemoteConfig = {
  /** Full address of the remote's remoteEntry.js file. */
  entry: string;
  /** Screens the remote exposes, for example './CartScreen'. */
  screens: readonly string[];
};

export type RemotesConfig = Record<string, RemoteConfig>;

/**
 * Registers remotes at build time. The list is fixed inside the app, so only
 * these addresses can ever be loaded.
 */
export function defineRemotes<const T extends RemotesConfig>(remotes: T): T {
  for (const [name, remote] of Object.entries(remotes)) {
    if (!/^https:\/\//.test(remote.entry) && !/^http:\/\/(localhost|10\.0\.2\.2)[:/]/.test(remote.entry)) {
      throw new Error(`Porthole: remote "${name}" must use https (http is allowed for localhost only).`);
    }
  }
  return remotes;
}
