# Em-dash sweep over visible site copy. Dry run by default; --write applies.
import re, sys, os, json
WRITE = '--write' in sys.argv
ROOTS = ['src', 'public/llms.txt']
SKIP_EXT = {'.css', '.json', '.svg', '.webp', '.png', '.jpg', '.mjs'}
SKIP_PATH = ('src/assets/',)
def files():
    for root in ROOTS:
        if os.path.isfile(root): yield root; continue
        for dp, _, fs in os.walk(root):
            for f in fs:
                p = os.path.join(dp, f)
                if os.path.splitext(f)[1] in SKIP_EXT or p.startswith(SKIP_PATH): continue
                yield p
def is_comment_line(line):
    s = line.lstrip()
    return s.startswith(('//', '*', '/*', '<!--', '#'))
def code_comment_start(line):
    # position of a trailing // comment (not inside a URL like https://)
    for m in re.finditer(r'//', line):
        i = m.start()
        if i > 0 and line[i-1] == ':': continue
        return i
    return None
def fix(seg):
    # 1. paired asides " — X — " → ", X, "
    seg = re.sub(r' — ([^—]{1,80}?) — ', r', \1, ', seg)
    # 2. quote attribution "” — Name" → "” · Name"
    seg = re.sub(r'(”|") — ', r'\1 · ', seg)
    # 3. leading dash attribution at string start: "— Name" → "Name"
    seg = re.sub(r'([\'"`>])— ', r'\1', seg)
    # 4. separator in titles/labels: "X™ — Y" or "Word — Capital" inside short <title>/title=/eyebrow strings handled below; generic " — " → ", "
    seg = seg.replace(' — ', ', ')
    # 5. unspaced "a—b" → "a, b"
    seg = re.sub(r'(\S)—(\S)', r'\1, \2', seg)
    seg = seg.replace('—', ', ')
    return seg
report = []; changed_files = 0; total = 0
for p in files():
    try: txt = open(p, encoding='utf-8').read()
    except Exception: continue
    if '—' not in txt: continue
    out_lines = []; file_changed = False
    for ln, line in enumerate(txt.split('\n'), 1):
        if '—' not in line or is_comment_line(line): out_lines.append(line); continue
        c = code_comment_start(line)
        head, tail = (line[:c], line[c:]) if c is not None else (line, '')
        if '—' not in head: out_lines.append(line); continue
        # title-ish contexts: "<title>", title=", title: ', eyebrow/label children → use ": " / " · " instead of comma
        titleish = bool(re.search(r'<title>|\btitle[=:]\s*["\']|defaultTitle|Eyebrow|rd-eyebrow|Label\b|rd-label|<h1|<h2|<h3|h1Accent|h1:|eyebrow:', head))
        new = head
        if titleish:
            new = re.sub(r' — ([^—]{1,80}?) — ', r', \1, ', new)
            new = re.sub(r'(™|\w) — (?=[A-Z0-9“"])', r'\1: ', new)   # "BoardMatch™ — Win…" → "BoardMatch™: Win…"
            new = fix(new)
        else:
            new = fix(head)
        total += head.count('—')
        report.append(f"{p}:{ln}{'  [title]' if titleish else ''}\n   - {head.strip()[:230]}\n   + {new.strip()[:230]}")
        out_lines.append(new + tail); file_changed = True
    if file_changed:
        changed_files += 1
        if WRITE: open(p, 'w', encoding='utf-8').write('\n'.join(out_lines))
open('/tmp/emdash-review.txt', 'w').write('\n'.join(report))
print(f"visible em dashes: {total} in {changed_files} files ({'WRITTEN' if WRITE else 'dry run'}); review: /tmp/emdash-review.txt")
