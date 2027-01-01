/** Probability plugin URL and document types. @packageDocumentation */

/** A live piece. Replace placement and rotation tuples as units. */
export interface Piece<Scalar = string> {
  /** X and Z in metres relative to the support key. A null tuple withdraws the branch. */
  at: [number, Scalar | null, number] | null;
  rotation?: [number, number, number];
  size?: [number, number, number];
  fixed?: boolean;
  tags?: Record<string, boolean>;
  src?: Scalar;
  /** Exact glTF KHR_materials_variants name. Omit for the default materials. */
  variant?: Scalar;
  decal?: { src: Scalar };
  importSource?: Scalar;
}

/** Raw probability.am document, keyed by permanent piece IDs. */
export type Game<Scalar = string> = {
  '@patchwork': { type: 'probability' };
  title?: string;
  pieces: Record<string, Piece<Scalar>>;
};

/** Project file index. Plugins can extend this with their own stored fields. */
export type Project = {
  docs: { name: string; url: string }[];
};

function relay(hint: string) {
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(hint) ? hint : 'wss://' + hint;
  const url = URL.parse(address);
  if (
    !url ||
    !/^wss?:\/\/[^/?#@\\\s]+(?:[/?][^#\\\s]*)?$/i.test(address) ||
    (url.protocol === 'ws:' &&
      !['localhost', '127.0.0.1'].includes(url.hostname))
  )
    throw Error('Invalid sync URL.');
  return address;
}

// Base58Check encodes 16- or 32-byte IDs with four checksum bytes.
const projectId =
  /^(?:[1-9A-HJ-NP-Za-km-z]{20,28}|[1-9A-HJ-NP-Za-km-z]{36,50})(?:\/[^#\s]*)?(?:#[1-9A-HJ-NP-Za-km-z|]*)?$/;

/**
 * Parse Play's plugin fragment. The document library verifies the ID checksum.
 * @throws If the project or relay URL is malformed.
 */
export function parseHashProps(hash: string) {
  const raw = hash.replace(/^#/, '');
  decodeURIComponent(raw);
  const params = new URLSearchParams(raw);
  const [id, extra] = params.getAll('doc');
  if (!id || extra !== undefined || !projectId.test(id))
    throw Error('Missing or invalid project URL.');
  // Play currently requires a relay. A future local MessagePort handshake
  // will likely follow Tiny Patchwork's getRepoChannel() outside this parser.
  // https://github.com/inkandswitch/patchwork-system/blob/bfeb85aa24cee6a4d9573a4604bbd73964480ed3/sites/tiny-patchwork/src/main.ts#L72-L76
  const sync = params.getAll('sync').map(relay);
  const delegation = params.get('delegation') ?? undefined;
  return { doc: `automerge:${id}` as const, sync, delegation };
}
