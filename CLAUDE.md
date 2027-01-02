# amlin.ai

Static HTML, served by GitHub Pages from `main`.

## Never write AI-sounding copy

This is the owner's standing rule for every word a visitor can read: pages,
buttons, small print, page titles, descriptions, alt text, and text set by
JavaScript. It applies to one-line edits too. Small print is where it goes
wrong most often.

Write the way you would say it to a person who asked. Read each line aloud
before you commit it. If nobody would say it, rewrite it.

**Use whole sentences.** Clipped fragments joined by commas or full stops are
the most common problem on this site.

| Don't write | Write |
|---|---|
| Free, on the App Store in the US. | You can download it for free from the US App Store. |
| Free to start. macOS 14 or later. | It's free to start and runs on Macs with Apple silicon and macOS 14 or later. |
| Prices in USD. Cancel anytime. | Prices are in US dollars, and you can cancel anytime. |
| Mac and iPhone, yes. Windows, no. | It works on iPhone but not on Windows. |

Short labels are fine where a label belongs: buttons, headings, table cells,
and lists of what a plan includes.

**Don't use:**

- em dashes or en dashes
- "not X, but Y", "it's not just X", "X, not Y" or "No X. No Y. Just Z."
- groups of three added for rhythm
- a short punchy line to finish a paragraph
- hype words: seamless, effortless, powerful, robust, elevate, unlock, unleash,
  empower, supercharge, streamline, leverage, delve, game-changing, cutting-edge
- praise for the product in place of what it does

Say what the product does in plain words, and use the same name for a feature
everywhere. Quotes from real people stay exactly as they gave them.

## Before you commit a copy change

1. Run `python3 scripts/check-copy.py`. It catches dashes, hype words and the
   fragment patterns above. Passing doesn't prove the copy is good.
2. Read every line you added or changed against this rule.

If the owner flags a new kind of bad line, fix it everywhere on the site, add
it to the table above, and add a pattern to the script when one can catch it.
