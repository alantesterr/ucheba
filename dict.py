# Собирает src/cpp/dict.txt -> data/cpp-dict.json (словарь «лупы»)
import io, json, re
W, P = {}, {}
for ln in io.open('src/cpp/dict.txt', encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#') or '=' not in ln: continue
    k, v = ln.split('=', 1); k = k.strip().lower(); v = v.strip()
    tr, note = (v.split('|', 1) + [''])[:2]
    val = [tr.strip()] + ([note.strip()] if note.strip() else [])
    (P if ' ' in k or '-' in k else W).setdefault(k, val)
json.dump({'w': W, 'p': P}, io.open('data/cpp-dict.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('слов', len(W), 'фраз', len(P))
