import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHashProps } from '../src/index.ts';

const id = '48QSMdYoCU6WT3fKmMjvq2rwkkTo';

test('expands relay hosts and preserves explicit URLs and order', () => {
  const query = new URLSearchParams({ doc: id });
  query.append('sync', 'relay.example:8443/path?token=a%2Bb');
  query.append('sync', 'ws://127.0.0.1:2000');
  query.append('sync', 'wss://example.org');
  assert.deepEqual(parseHashProps('#' + query), {
    doc: 'automerge:' + id,
    sync: [
      'wss://relay.example:8443/path?token=a%2Bb',
      'ws://127.0.0.1:2000',
      'wss://example.org',
    ],
    delegation: undefined,
  });
});

test('preserves empty and opaque delegation strings without requiring a relay', () => {
  for (const delegation of ['', 'a+b/c?x=1&y=2#test']) {
    const props = parseHashProps(
      new URLSearchParams({ doc: id, delegation }).toString(),
    );
    assert.equal(props.delegation, delegation);
    assert.deepEqual(props.sync, []);
  }
});

test('rejects malformed and duplicate projects and invalid encoding', () => {
  for (const hash of [
    '',
    '#doc=',
    '#doc=bad',
    '#doc=' + 'a'.repeat(32),
    '#doc=' + id + '&doc=' + id,
    '#doc=' + id + '&sync=host%ZZ',
  ])
    assert.throws(() => parseHashProps(hash));
});

test('rejects malformed, credentialed and insecure remote relays', () => {
  for (const sync of [
    '',
    'https://example.org',
    'ws://example.org',
    'user@host',
    'host/#fragment',
    'host:99999',
  ])
    assert.throws(
      () => parseHashProps('#doc=' + id + '&sync=' + encodeURIComponent(sync)),
      /Invalid sync URL/,
    );
});
