import json,html,hashlib
from pathlib import Path
def data(name):return json.loads(Path('data/'+name+'.js').read_text().split('=',1)[1].strip()[:-1])
text=dict(line.split('|',1) for line in Path('tools/dish_text.txt').read_text().splitlines())
assert text==data('dish') and len(text)==369
for r in data('meshi'):
    n=r['n']
    s=html.unescape(Path(f'local/{n:03}.html').read_text())
    assert text[str(n)] in s and r['about'] in s and 'GTM-W9RV5BG6' in s,n
assert '保証できません' in text['49'] and '家庭での加工は危険' in text['62']
assert '別の料理' in text['289'] and '原材料' in text['359']
print('OK 369')
