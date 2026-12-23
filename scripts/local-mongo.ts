const DEFAULT_PORT = 27_017;
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

/** The port on which the server expects MongoDB. Throws if the address is on another computer. */
export function readLocalPort(address: string | undefined): number {
  if (address === undefined || address === '') return DEFAULT_PORT;
  const url = URL.canParse(address) ? new URL(address) : undefined;
  // WHY not in the message: the address can contain a password.
  if (url?.protocol !== 'mongodb:' || !LOCAL_HOSTS.includes(url.hostname)) {
    throw new Error('MONGODB_URL in .env is not an address on this computer');
  }
  return url.port === '' ? DEFAULT_PORT : Number(url.port);
}
