# Active liveness challenge sequences: generate and verify

Random challenge order and a time limit per step: the part of active liveness that is not computer vision, ready to plug into any detector.

## What problem does this solve?

A recorded video of someone blinking passes a fixed 'please blink' check forever. Random challenges in a random order, each with a time limit, make a replay much harder, and the server can regenerate the same sequence from a seed to verify what the client reports. The detector for each action can be anything. This handles the sequencing and the timing.

## The rules it applies

- `make_challenges(n, seed)` draws n different actions from a pool using a small seeded generator (mulberry32), so the same seed gives the same sequence in Python and in JavaScript.
- `verify_sequence` walks the requested challenges in order and looks for the matching observed action after the previous one.
- Each step has to arrive within a timeout of the previous step (5 seconds by default), and an action observed out of order does not count.
- The result says whether it passed, how many steps were completed and where it failed.

## Getting started

Needs Node 18 or newer, no dependencies. From the repository folder:

```bash
cd liveness-challenge-sequence-js
npm test
```

## Example

```js
import { makeChallenges } from "./src/index.js";

const result = makeChallenges(3, 42);
console.log(result);
```

Result:

```json
{
  "ok": true,
  "error": null,
  "challenges": [
    "look_down",
    "look_up",
    "open_mouth"
  ]
}
```

Or from the command line:

```bash
node bin/cli.js 3 42
```

## Before you rely on it

- Derive the seed from the session on the server and never let the client pick it.
- The seeded generator is for reproducibility, not for secrecy. Do not use it where the order must be unpredictable to someone who knows the seed.
- This checks that actions were reported in the right order. It does not check that a human performed them. Use a detector, and ideally a passive liveness model, for that.

---

## When you outgrow this

FaceOnLive's liveness detection SDK provides passive anti-spoofing, which pairs well with a challenge sequence like this one.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## Checking it works

Run `node --test`. The cases in `test/cases.json` come from published examples where those exist and from hand-checked values otherwise.

## License

MIT, see [LICENSE](LICENSE).
