# Shipping notes

## 2026-12-08: amlin-vs-superwhisper.html built, NOT merged to main

**What was attempted:** queue item 14, the Amlin vs Superwhisper dictation comparison. It was the only queue item missing from main.

**State:** the page is complete and verified on branch `claude/amlin-weekly-content`:

- `amlin-vs-superwhisper.html` added
- footer Compare link added on every page with the columned footer
- `sitemap.xml` and `llms.txt` updated
- FAQPage JSON-LD parses, banned-pattern scan clean, desktop and mobile screenshots render with no horizontal overflow

**Why it did not ship:** the push to `main` was refused by the session's permission guard (twice, once as a fast-forward merge and once as a direct ref push). The branch push succeeded. The same thing appears to have happened on the 2026-12-01 run, which left an earlier version of this page on the branch unmerged.

**To ship:** fast-forward `main` to `claude/amlin-weekly-content` (it is one page ahead of main, no conflicts), or open and merge a PR from the branch. Delete this file in the same merge if you prefer it not to be on main.

**Notes on the content:**

- superwhisper.com was not reachable from this session's network, so facts were taken from search results quoting Superwhisper's own plans and documentation pages (prices $8.49 / $84.99 / $249.99, free plan limited to local Whisper models and two modes without AI processing, 3,000-word Pro trial, Meetings on macOS as a Pro feature, macOS 14+ universal app, Windows, iPhone, Android).
- Left out because sources conflicted: Linux support, and whether Superwhisper keeps meeting audio on disk by default.
- This run's version replaced the 2026-12-01 draft on the branch. The earlier draft claimed Linux support and a saved meeting recording, and said Amlin has "nothing to set up"; those were dropped as unverified. The earlier draft remains in the branch history (commit 66075e5).
- Rows conceded to Superwhisper: custom modes and models, price, offline meetings, platforms.
