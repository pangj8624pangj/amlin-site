#!/usr/bin/env python3
"""Flag AI-sounding copy on the site. The rule itself is in CLAUDE.md."""
import glob
import html
import os
import re
import sys

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

HYPE = (r"seamless(ly)?|effortless(ly)?|powerful|robust|elevate|unlock|unleash|empower|"
        r"supercharge|streamline|leverage|delve|game-chang\w+|cutting-edge|revolutioni[sz]e")
RULES = [
    ("dash", r"[\u2013\u2014]"),
    ("hype word", rf"\b({HYPE})\b"),
    ("fragment", r"(^|[.!?] )Free(,| to start\.| on the)"),
    ("fragment", r"(^|[.!?] )(macOS|iOS) \d+ or later\b[^.]{0,20}\.?$"),
    ("fragment", r"(^|[.!?] )(Cancel anytime|Prices in \w+|No \w+( \w+)? (needed|required))\."),
    ("fragment", r"\b\w+, (yes|no)\. \w+, (yes|no)\."),
    ("No X. No Y.", r"(^|[.!?] )No [^.!?]{1,30}\. No [^.!?]{1,30}\."),
    ("not X but Y", r"\b(not just|not only|isn['\u2019]t just|more than just)\b"),
]
INLINE = r"</?(a|b|br|code|em|i|span|strong|u)\b[^>]*>"

# Real quotes stay as given. Table cells and demos hold labels and sample text.
SKIP = r"<(script|style|svg|blockquote|table|figure)\b.*?</\1>"


def lines(path):
    src = open(path, encoding="utf-8").read()
    if path.endswith(".js"):
        src = re.sub(r"/\*.*?\*/|^\s*//.*$", "", src, flags=re.S | re.M)
        return [m[1] for m in re.findall(r"(['\"`])((?:(?!\1)[^\\\n]|\\.)*)\1", src) if " " in m[1]]
    meta = re.findall(r'(?:name="description"|property="og:\w+"|name="twitter:\w+") content="([^"]*)"', src)
    meta += re.findall(r"<title>(.*?)</title>", src, flags=re.S) + re.findall(r'\balt="([^"]+)"', src)
    meta += re.findall(r'"text":\s*"((?:[^"\\]|\\.)*)"', src)
    body = re.sub(r"<!--.*?-->", "", src[src.find("<body"):], flags=re.S)
    body = re.sub(SKIP, "<p>", body, flags=re.S)
    body = re.sub(r"<br\s*/?>", " ", body)
    return meta + re.split(r"<[^>]+>", re.sub(INLINE, "", body))


bad = 0
for path in sorted(glob.glob("*.html")) + ["get-app.js", "home.js", "features.js", "consent.js"]:
    for raw in dict.fromkeys(lines(path)):
        text = re.sub(r"\s+", " ", html.unescape(raw)).strip()
        for name, pattern in RULES:
            if re.search(pattern, text, flags=re.I if name == "hype word" else 0):
                bad += 1
                print(f"{path}: {name}: {text[:160]}")
print(f"{bad} problem(s)" if bad else "No problems found. Now read your lines aloud.")
sys.exit(1 if bad else 0)
