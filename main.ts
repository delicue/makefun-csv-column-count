import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputNames = readdirSync("/input");
let inName = "";
for (let i = 0; i < inputNames.length; i++) {
  const name = inputNames[i];
  if (name.endsWith(".in")) {
    inName = name;
    break;
  }
}

const id = inName.slice(0, -3);
const buf = readFileSync("/input/" + inName);
const len = buf.length;

// 500,000 lines * 6 bytes covers the largest legal answer.
const out = Buffer.allocUnsafe(3_000_016);
let outPos = 0;
let inQuotes = false;
let fields = 1;

for (let i = 0; i < len; i++) {
  const b = buf[i];
  if (b === 0x0a) {
    if (fields < 10) {
      out[outPos++] = 48 + fields;
    } else {
      let n = fields;
      let digits = 2;
      if (n >= 10000) digits = 5;
      else if (n >= 1000) digits = 4;
      else if (n >= 100) digits = 3;
      let q = outPos + digits;
      while (n > 0) {
        q--;
        out[q] = 48 + (n % 10);
        n = (n / 10) | 0;
      }
      outPos += digits;
    }
    out[outPos++] = 0x0a;
    inQuotes = false;
    fields = 1;
  } else if (b === 0x22) {
    if (inQuotes && i + 1 < len && buf[i + 1] === 0x22) {
      i++;
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === 0x2c && !inQuotes) {
    fields++;
  }
}

writeFileSync("/output/" + id + ".out", out.subarray(0, outPos));
