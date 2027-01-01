# Probability SDK

> [!WARNING]
> **Alpha.** The plugin URL format and document types may change without notice.
> Pin the SDK revision you test with your game.

[Probability](https://probability.nz) plugins receive their project and
relay addresses in the URL fragment. Play only launches plugins on tables
with a configured sync server. The SDK exports one synchronous
parser and three TypeScript types with no runtime dependencies.

```ts
import { parseHashProps, type Project, type Game, type Piece } from '@probability-nz/sdk';

const { doc, sync, delegation } = parseHashProps(location.hash);
```

- `doc` is the project URL with the `automerge:` prefix. The parser checks
  the ID format. The plugin's document library verifies the checksum.
- `sync` contains relay URLs in order, or an empty array for a local table.
  Bare hosts use `wss://`. Plain `ws://` is limited to localhost and 127.0.0.1.
  Credentials and fragments are rejected.
- `delegation` is an opaque string. An omitted parameter gives `undefined`
  and `delegation=` gives an empty string.

`Project` describes the file index. `Game` describes the raw probability.am
document, keyed by permanent piece IDs. A piece's `at` tuple contains X,
support key and Z in metres relative to the support. A null support means
the table. A null tuple withdraws the branch. Replace whole tuples when
writing. `Game` and `Piece` default to plain strings. Supply a scalar type
such as `Game<ImmutableString>` when working with live Automerge data.

A piece's optional `variant` selects one exact name from the model's
`KHR_materials_variants` extension. For example, set `piece.variant = new
ImmutableString('blue')` on a live Ur gem. Delete the field to restore the
default materials. Other pieces sharing the model keep their selections.

Play recognizes the boolean tags `@garbo-succus/private-play-area` and
`@garbo-succus/ulexite` for private areas and Ulexite pieces.

[Ur’s plugin branch](https://github.com/garbo-succus/ur/tree/prototype/game-plugins) provides its own networking and
game logic. It can consume this checkout directly as `../sdk`.

## Development

Use Node 24.18 and pnpm 12.29. Run `pnpm install --frozen-lockfile`,
`pnpm build`, `pnpm lint` and `pnpm test`.

[Contributing](CONTRIBUTING.md) · [License](LICENSE) · [Credits](NOTICE.md)
