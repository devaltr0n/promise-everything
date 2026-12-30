"""Reads Promise Everything's public Steam leaderboard and writes scores.json for the website. No key, no login.
   python fetch_scores.py <out.json>
Steam gives places and Steam IDs; the names come from the players' public profile pages. Steam holds
score x 10 + difficulty (0 relaxed, 1 standard, 2 hard), as core/legacy_board.gd in the game packs it."""
import json, re, sys, time, urllib.request
import xml.etree.ElementTree as ET

BOARD = "https://steamcommunity.com/stats/5774950/leaderboards/22183510/?xml=1&start=1&end=30"
PROFILE = "https://steamcommunity.com/profiles/%s/?xml=1"
DIFFS = ["Relaxed", "Standard", "Hard"]
SHOWN = 10
NO_NAME = "A President"
HIDDEN = re.compile("[\x00-\x1f\x7f-\x9f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]")

def get(url):
    r = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (leaderboard reader)"})
    with urllib.request.urlopen(r, timeout=20) as f:
        return ET.fromstring(f.read())

def unpack(v):
    """None for a number no presidency can have."""
    if v < 10 or v > 1002 or v % 10 >= len(DIFFS):
        return None
    return v // 10, DIFFS[v % 10]

def clean(n):
    n = HIDDEN.sub("", n or "").strip()
    return n[:32] if n and n != "[unknown]" else NO_NAME

def rows(root):
    out = []
    for e in root.iter("entry"):
        got = unpack(int(e.findtext("score", "0")))
        if got:
            out.append({"id": e.findtext("steamid", ""), "score": got[0], "difficulty": got[1]})
    return out[:SHOWN]

def main(out):
    root = get(BOARD)
    if root.find("error") is not None or root.find("entries") is None:
        sys.exit("Steam gave no board: " + (root.findtext("error") or "no entries"))   # the last scores.json stays
    top = []
    for i, r in enumerate(rows(root)):
        try:
            name = clean(get(PROFILE % r["id"]).findtext("steamID"))
        except Exception:
            name = NO_NAME
        top.append({"place": i + 1, "name": name, "score": r["score"], "difficulty": r["difficulty"]})   # no Steam IDs on the site
        time.sleep(1)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"top": top}, f, ensure_ascii=False, indent=1)
    print(len(top), "presidents")

if __name__ == "__main__":
    main(sys.argv[1])
