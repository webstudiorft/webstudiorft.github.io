import io, os, re, hashlib, urllib.request, pathlib
PAT = re.compile(r'https://cms-toolkit-artifacts\.artlist\.io/[^"\'\s)<>]+')
root = pathlib.Path('.')
changed = False
for f in root.glob('*/**/*'):
    if not f.is_file() or f.suffix.lower() not in ('.html', '.css', '.js', '.json') or '.github' in f.parts:
        continue
    text = f.read_text(encoding='utf-8')
    urls = sorted(set(PAT.findall(text)))
    if not urls:
        continue
    img = root / f.parts[0] / 'img'
    img.mkdir(parents=True, exist_ok=True)
    for u in urls:
        limpio = u.replace('&amp;', '&')
        destino = img / ('portada-' + hashlib.sha1(limpio.split('?')[0].encode()).hexdigest()[:8] + '.webp')
        if not destino.exists():
            with urllib.request.urlopen(limpio, timeout=60) as r:
                datos = r.read()
            from PIL import Image
            im = Image.open(io.BytesIO(datos)).convert('RGB')
            im.thumbnail((2400, 2400))
            im.save(destino, 'WEBP', quality=82, method=4)
        text = text.replace(u, os.path.relpath(destino, f.parent).replace(os.sep, '/'))
    f.write_text(text, encoding='utf-8')
    changed = True
    print('actualizado', f)
print('cambios' if changed else 'sin cambios')
