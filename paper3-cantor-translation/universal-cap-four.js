// Run with Node.js. Each state is a carry followed by the latest at most K+1 output digits.
const isPalindrome = (word) => word === [...word].reverse().join("");

function nextStates(states, shiftDigit, cap) {
  const next = new Set();
  for (const state of states) {
    const outgoing = Number(state[0]);
    const suffix = state.slice(1);
    for (let digit = 0; digit < 3; digit++) {
      for (let incoming = 0; incoming < 2; incoming++) {
        const input = 3 * outgoing + digit - shiftDigit - incoming;
        if (input !== 0 && input !== 2) continue;
        const extended = suffix + digit;
        if ([cap + 1, cap + 2].some((length) =>
          extended.length >= length && isPalindrome(extended.slice(-length))
        )) continue;
        next.add(String(incoming) + extended.slice(-(cap + 1)));
      }
    }
  }
  return [...next].sort();
}

const initial = ["0", "1"];
const layers = [];
const visited = new Set([initial.join(",")]);
let layer = [initial];
let edges = 0;
while (layer.length) {
  const additions = [];
  for (const states of layer) {
    for (let digit = 0; digit < 3; digit++) {
      edges++;
      const target = nextStates(states, digit, 4);
      if (target.length === 0) throw Error("The cap-four graph reaches the empty set");
      const key = target.join(",");
      if (!visited.has(key)) {
        visited.add(key);
        additions.push(target);
      }
    }
  }
  layers.push(additions.length);
  layer = additions;
}
if (layers.join(",") !== "3,9,27,81,243,336,510,0" ||
    visited.size !== 1210 || edges !== 3630) throw Error("Unexpected graph size");
console.log({ layers, reachableSets: visited.size, edges });

const obstruction = "0000000000001";
const width = obstruction.length;
const modulus = 3 ** width;
const shift = parseInt(obstruction, 3);
let survivors = 0;
for (let index = 0; index < 2 ** width; index++) {
  const input = parseInt(index.toString(2).replaceAll("1", "2"), 3);
  for (let carry = 0; carry < 2; carry++) {
    const output = ((shift + input + carry) % modulus).toString(3).padStart(width, "0");
    const forbidden = [4, 5].some((length) =>
      Array.from({ length: width - length + 1 }, (_, start) =>
        output.slice(start, start + length)
      ).some(isPalindrome)
    );
    if (!forbidden) survivors++;
  }
}
if (survivors !== 0) throw Error("The cap-three obstruction did not hold");
console.log({ obstruction, survivors });
