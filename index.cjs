'use strict';
const fs = require('node:fs');

function chainId(raw) {
  if (typeof raw !== 'string' || raw.length > 86 ||
      !/^(?:0x[1-9a-f][0-9a-f]{0,63}|(?:eip155:)?[1-9][0-9]{0,77})$/i.test(raw)) {
    throw new Error('Use a positive decimal, 0x hex or eip155 chain ID without padding or whitespace.');
  }
  const id = BigInt(raw.replace(/^eip155:/i, ''));
  if (id >= (1n << 256n)) throw new Error('Chain ID exceeds 256 bits.');
  return id;
}

function check(expected, observed) {
  const a = chainId(expected), b = chainId(observed);
  const label = id => id + ' (0x' + id.toString(16) + ')';
  if (a !== b) {
    throw new Error('Network mismatch: expected ' + label(a) + ', observed ' + label(b) +
      '. Check the RPC and target at https://chainfold.top/check/?observed=' + b);
  }
  return { 'chain-id': String(a), hex: '0x' + a.toString(16) };
}

if (require.main === module) {
  try {
    const result = check(process.env.INPUT_EXPECTED, process.env.INPUT_OBSERVED);
    if (process.env.GITHUB_OUTPUT) {
      fs.appendFileSync(process.env.GITHUB_OUTPUT,
        Object.entries(result).map(([k, v]) => k + '=' + v + '\n').join(''));
    }
    console.log('Chainfold: matched chain ' + result['chain-id'] + ' (' + result.hex + ').');
  } catch (error) {
    console.error('::error::' + (error.code ? 'Could not write runner outputs.' : error.message));
    process.exitCode = 1;
  }
}
module.exports = { check };
