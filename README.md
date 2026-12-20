# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/TonyWanders/log-secret-redactor-20261220/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/TonyWanders/log-secret-redactor-20261220/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

`main.ts` scrubs API keys, email addresses and 16-digit card numbers from
raw log text, in that exact order, leaving every other byte untouched. It
reads `/input/<id>.in` and writes `/output/<id>.out`, falling back to
stdin/stdout for local testing.

The plain three-regex version spends most of its time in the email pass,
which backtracks over every word in the log. This entry instead scans for
`@` characters and expands outward: the local part is the maximal run of
local characters before the `@`, and the domain ends at the rightmost dot
followed by at least two letters, which is exactly what the brief's email
regex selects. Keys and cards keep tight regexes. Working in latin1 keeps
a one-to-one byte mapping, so non-ASCII UTF-8 bytes pass through unchanged.

All four kit examples match the reference output byte for byte. On the
1.8 MB practice log the redaction itself takes about 13 ms locally,
against about 75 ms for the three plain regex passes.
