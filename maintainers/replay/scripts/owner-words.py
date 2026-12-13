#!/usr/bin/env python3
"""Pull what the owner typed out of Claude Code session transcripts, as raw material for .design/owner-words.md.

    python3 owner-words.py <transcript.jsonl> [more.jsonl ...] > owner-messages.txt

Transcripts live under ~/.claude/projects/<project>/<session>.jsonl. Keeps messages a person typed;
drops tool results, system notes, pasted blocks over 1500 characters and anything starting with '<'.
Each message starts with its place and time, [#n YYYY-MM-DDTHH:MM:SS] (n counts the kept messages across all
files, in the order given; the time is the transcript's, when it has one), so the order survives sorting by topic.
Messages are separated by a line '---'. Sorting them into quotes by topic is the next step (see SKILL.md).
"""
import json, sys

idx = 0
for path in sys.argv[1:]:
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                d = json.loads(line)
            except ValueError:
                continue
            if d.get("type") != "user":
                continue
            c = d.get("message", {}).get("content")
            text = " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text") if isinstance(c, list) else (c or "")
            text = text.strip()
            if not text or text.startswith("<") or len(text) > 1500:
                continue
            idx += 1
            ts = (d.get("timestamp") or "")[:19]
            print(f"[#{idx}{' ' + ts if ts else ''}] {text}")
            print("---")
