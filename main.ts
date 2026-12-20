import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Fastest log secret redactor. The brief's three replacements, in order:
// keys, then emails, then cards, byte-for-byte. Working in latin1 keeps a
// one-to-one byte mapping, so non-ASCII UTF-8 bytes pass through untouched
// and every pattern character is ASCII. The email pass is a manual scan
// anchored on '@' (the plain regex backtracks over every word in the log);
// it is equivalent to /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g:
// the local part is the maximal run of local characters before the '@',
// and the domain ends at the rightmost dot that is followed by at least
// two letters, taking all consecutive letters after it, which is exactly
// what the greedy domain part plus backtracking selects.
const LOCAL = new Uint8Array(128);
const DOMAIN = new Uint8Array(128);
const LETTER = new Uint8Array(128);
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-') LOCAL[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-') DOMAIN[c.charCodeAt(0)] = 1;
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz') LETTER[c.charCodeAt(0)] = 1;

function redactEmails(s) {
  let out = '';
  let last = 0;
  let i = 0;
  const n = s.length;
  while ((i = s.indexOf('@', i)) !== -1) {
    let a = i;
    while (a > last) {
      const c = s.charCodeAt(a - 1);
      if (c > 127 || !LOCAL[c]) break;
      a--;
    }
    if (a === i) { i++; continue; }
    let b = i + 1;
    while (b < n) {
      const c = s.charCodeAt(b);
      if (c > 127 || !DOMAIN[c]) break;
      b++;
    }
    let end = -1;
    for (let p = b - 1; p > i + 1; p--) {
      if (s.charCodeAt(p) === 46) {
        const c1 = s.charCodeAt(p + 1);
        const c2 = s.charCodeAt(p + 2);
        if (c1 < 128 && c2 < 128 && LETTER[c1] && LETTER[c2]) {
          end = p + 3;
          while (end < b) {
            const c = s.charCodeAt(end);
            if (c > 127 || !LETTER[c]) break;
            end++;
          }
          break;
        }
      }
    }
    if (end < 0) { i++; continue; }
    out += s.slice(last, a) + '[EMAIL]';
    last = end;
    i = end;
  }
  return out + s.slice(last);
}

// Order matters: an earlier replacement can create or destroy a later
// match, so the three passes run strictly keys, emails, cards.
function redact(s) {
  s = s.replace(/(?:mfk|sk|pk)_[-\w]{12,}/g, '[KEY]');
  s = redactEmails(s);
  s = s.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');
  return s;
}

let files = null;
try { files = readdirSync('/input'); } catch { files = null; }
if (files && files.length) {
  const name = files[0];
  const text = readFileSync('/input/' + name, 'latin1');
  writeFileSync('/output/' + name.replace(/\.in$/, '.out'), redact(text), 'latin1');
} else {
  const text = readFileSync(0, 'latin1');
  process.stdout.write(Buffer.from(redact(text), 'latin1'));
}
