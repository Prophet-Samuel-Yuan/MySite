import os, re, glob
d = '/Users/mr.samuel/Documents/GitHub/MySite/content/notes'

def fm(p):
    t = open(p, encoding='utf-8').read()
    m = re.match(r'^---\n(.*?)\n---\n', t, re.S)
    meta = dict(l.split(':', 1) for l in m.group(1).split('\n') if ':' in l)
    return meta, t[m.end():]

def cnt(b):
    return [len(re.findall(p, b, re.M)) for p in
            [r'^## ', r'^- ', r'^1\. ', r'\*\*', r'\]\(http', r'^\|', r'<details', r'^> ']]

slugs = sorted({os.path.basename(p).split('.')[0] for p in glob.glob(d + '/*.md')})
problems = []
for s in slugs:
    parts = {lang: fm(f'{d}/{s}.{lang}.md') for lang in ['ja', 'en', 'zh'] if os.path.exists(f'{d}/{s}.{lang}.md')}
    ja = parts['ja'][0]
    for lang, (meta, body) in parts.items():
        for k in ('date', 'notion_id', 'notion_edited'):
            if meta.get(k) != ja.get(k):
                problems.append(f'{s}.{lang}: {k} mismatch')
        if not meta.get('title', '').strip():
            problems.append(f'{s}.{lang}: empty title')
        cj, cl = cnt(parts['ja'][1]), cnt(body)
        if cj != cl:
            problems.append(f'{s}.{lang}: structure differs ja={cj} {lang}={cl}')
    print(s, '→', ', '.join(f"{l}:{len(parts[l][1])}" for l in ['ja', 'en', 'zh'] if l in parts))

print('\nPROBLEMS:' if problems else '\nall consistent')
for p in problems:
    print(' ', p)
