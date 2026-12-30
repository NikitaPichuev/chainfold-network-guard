# Chainfold EVM Network Guard

Stop a release when the intended chain and the ID returned by your RPC disagree.
The action compares two public values locally. No dependencies, network requests, wallet access or secrets.

## Example

Pass the **result** of an existing eth_chainId check, not an RPC URL, credentials or a JSON document.

```yaml
- name: Verify the Base Sepolia target
  id: guard
  uses: NikitaPichuev/chainfold-network-guard@v1.0.0
  with:
    expected: '84532'
    observed: ${{ steps.rpc.outputs.chain_id }}
```

Replace `steps.rpc.outputs.chain_id` with the actual step output. Pin to a reviewed commit SHA in production.
For a first test, use `'0x14a34'` (Base Sepolia) then `'0x2105'` (Base mainnet).
On success the outputs are `chain-id` (decimal) and `hex`. Missing, malformed and different IDs fail the step.
Accepted: positive integers up to 256 bits in decimal, hex or eip155 notation, without zero padding.
This compares identifiers, not endpoint trustworthiness, chain state, or ownership.
Check the observed network in [Chainfold](https://chainfold.top/check/) or [diagnose wallet errors](https://chainfold.top/wallet-errors/).

## Local verification

```sh
node --test guard.test.cjs
INPUT_EXPECTED=10 INPUT_OBSERVED=0xa node index.cjs
```
