const test = require('node:test');
const assert = require('node:assert/strict');
const { check } = require('./index.cjs');
const { spawnSync } = require('node:child_process');

test('decimal, hex and CAIP-2, including integers larger than Number.MAX_SAFE_INTEGER', () => {
  assert.deepEqual(check('eip155:8453', '0x2105'), { 'chain-id': '8453', hex: '0x2105' });
  assert.equal(check('9007199254740993', '0x20000000000001').hex, '0x20000000000001');
});
test('a different network cannot pass the gate', () => {
  for (const [a,b] of [['84532', '0x2105'], ['10', '0x10'], ['1', '10']])
    assert.throws(() => check(a,b), /Network mismatch/);
});
test('reject malformed or ambiguous values without printing them', () => {
  for (const value of [undefined, '', '0', '01', '-1', '0x01', '1e3', '1.0', '1\n', '0x', '1::warning::', String(2n ** 256n)])
    assert.throws(() => check('1',value));
  const run = spawnSync(process.execPath, [require.resolve('./index.cjs')], {
    env: { ...process.env, INPUT_EXPECTED:'1', INPUT_OBSERVED:'secret-do-not-log', GITHUB_OUTPUT:'' }, encoding:'utf8'
  });
  assert.equal(run.status, 1);
  assert.doesNotMatch(run.stderr, /secret-do-not-log/);
});
