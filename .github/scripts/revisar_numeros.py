import json, re, urllib.request, html, time, pathlib
base = pathlib.Path('.github/whatsapp')
nums = []
for line in (base / 'pedido.txt').read_text().splitlines():
    d = re.sub(r'\D', '', line)
    if len(d) == 12 and d.startswith('52'): d = d[2:]
    if len(d) == 13 and d.startswith('521'): d = d[3:]
    if len(d) == 10 and d not in nums: nums.append(d)
ruta = base / 'resultado.json'
res = json.loads(ruta.read_text()) if ruta.exists() else {}
for d in nums:
    url = f'https://www.whatsapp.com/catalog/521{d}'
    nombre, estado = '', 'sin_respuesta'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'es-MX,es;q=0.9'})
        txt = urllib.request.urlopen(req, timeout=20).read().decode('utf-8', 'ignore')
        m = re.search(r'<title[^>]*>(.*?)</title>', txt, re.S | re.I)
        t = html.unescape(m.group(1)).strip() if m else ''
        m2 = re.search(r"(?:View|Ver)\s+(?:the\s+)?(?:el\s+cat[aá]logo\s+de\s+)?(.+?)(?:['’]s\s+Catalog|\s+en\s+WhatsApp|\s+on\s+WhatsApp)", t, re.I)
        nombre = (m2.group(1) if m2 else '').strip()
        estado = 'whatsapp' if nombre else 'no_confirmado'
        res[d] = {'estado': estado, 'nombre': nombre, 'titulo': t[:160], 'fecha': int(time.time() * 1000)}
    except Exception as e:
        res[d] = {'estado': 'error', 'nombre': '', 'titulo': str(e)[:120], 'fecha': int(time.time() * 1000)}
    time.sleep(1)
ruta.write_text(json.dumps(res, ensure_ascii=False, indent=1))
