"""Grava a voz das videoaulas e o tempo de cada palavra (legenda e animação).

Uso:  python scripts/videoaula/gravar.py [id da aula ...]     (sem ids: todas as aulas de roteiros.json)
Vozes: scripts/videoaula/vozes.json. "motor" escolhe entre "edge" (grátis) e "elevenlabs".
ElevenLabs: a chave fica só nas Chaves do Mac (item "elevenlabs-central") ou na variável ELEVENLABS_API_KEY. Para guardar:
  security add-generic-password -U -a "$USER" -s elevenlabs-central -w
--motor=elevenlabs usa esse motor só nesta gravação, sem mudar vozes.json.
Cada fala fica guardada em videos/falas/ (fora do git): fala que não mudou não é gravada nem cobrada de novo.
"voz" numa fala é o texto como se fala (siglas, nomes estrangeiros), com o mesmo número de palavras de "texto", que vai na legenda.
--conta mostra quantos caracteres seriam gravados, sem gastar nada.
"""
import asyncio, base64, hashlib, json, os, subprocess, sys, urllib.error, urllib.request

PAUSA, INICIO, FINAL = 0.28, 0.35, 2.6
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI))
CACHE = os.path.join(RAIZ, 'videos', 'falas'); APP = RAIZ
VOZES = json.load(open(os.path.join(AQUI, 'vozes.json'), encoding='utf-8')); MOTOR = next((a[8:] for a in sys.argv[1:] if a.startswith('--motor=')), VOZES['motor'])

GASTO = []  # (letras, créditos cobrados) de cada fala gravada no ElevenLabs


def chave_eleven():
    if os.environ.get('ELEVENLABS_API_KEY'): return os.environ['ELEVENLABS_API_KEY']
    r = subprocess.run(['security', 'find-generic-password', '-s', 'elevenlabs-central', '-w'], capture_output=True, text=True)
    return r.stdout.strip() or sys.exit('Falta a chave do ElevenLabs (veja o começo deste arquivo).')


def base(quem, texto):
    voz = VOZES[MOTOR].get(quem)
    if not voz: sys.exit(f'Falta a voz de "{quem}" em vozes.json ({MOTOR}).')
    chave = json.dumps([MOTOR, VOZES[MOTOR].get('modelo'), voz, texto], ensure_ascii=False)
    return voz, os.path.join(CACHE, hashlib.sha256(chave.encode()).hexdigest()[:20])


async def edge(voz, texto, mp3):
    import edge_tts
    palavras = []
    with open(mp3, 'wb') as saida:
        async for c in edge_tts.Communicate(texto, boundary='WordBoundary', **voz).stream():
            if c['type'] == 'audio': saida.write(c['data'])
            elif c['type'] == 'WordBoundary': palavras.append([c['offset'] / 1e7, (c['offset'] + c['duration']) / 1e7, c['text']])
    return palavras


def palavras_dos_caracteres(texto, al):
    """Junta o tempo de cada letra em tempo de palavra."""
    saida, atual = [], None
    for ch, a, b in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if ch.isspace():
            if atual: saida.append(atual)
            atual = None
        elif atual: atual[1] = b; atual[2] += ch
        else: atual = [a, b, ch]
    if atual: saida.append(atual)
    if len(saida) != len(texto.split()): raise ValueError(f'tempos não batem com o texto: {texto}')
    return saida


def eleven(voz, texto, mp3):
    chave = chave_eleven()
    corpo = json.dumps({'text': texto, 'model_id': VOZES[MOTOR]['modelo'], 'language_code': 'pt'}).encode()
    pedido = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps', corpo, {'xi-api-key': chave, 'Content-Type': 'application/json'})
    try: resposta = urllib.request.urlopen(pedido, timeout=120)
    except urllib.error.HTTPError as e: sys.exit(f'ElevenLabs respondeu {e.code}: {e.read().decode()[:400]}')
    GASTO.append((len(texto), resposta.headers.get('character-cost')))
    r = json.load(resposta)
    open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
    return palavras_dos_caracteres(texto, r['alignment'])


def dito(f): return f.get('voz', f['texto'])


async def falar(f, vez):
    texto = dito(f); voz, b = base(f['quem'], texto)
    if len(texto.split()) != len(f['texto'].split()): raise ValueError(f'{f["id"]}: "voz" e "texto" com número de palavras diferente')
    if not (os.path.exists(b + '.json') and os.path.exists(b + '.wav')):
        async with vez:
            ps = await edge(voz, texto, b + '.mp3') if MOTOR == 'edge' else await asyncio.to_thread(eleven, voz, texto, b + '.mp3')
        if len(ps) != len(texto.split()): raise ValueError(f'{f["id"]}: {len(ps)} tempos para {len(texto.split())} palavras: {texto}')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', b + '.mp3', '-ar', '48000', '-ac', '1', '-t', str(ps[-1][1] + 0.18), b + '.wav'], check=True)
        json.dump(ps, open(b + '.json', 'w'), ensure_ascii=False)
    return b + '.wav', json.load(open(b + '.json'))


async def gravar(aula, r, vez):
    feitos = await asyncio.gather(*(falar(f, vez) for f in r['falas']))
    t, linhas = INICIO, []
    for f, (_, ps) in zip(r['falas'], feitos):
        fim = t + ps[-1][1]
        linhas.append({**{k: v for k, v in f.items() if k != 'voz'}, 'ini': round(t, 3), 'fim': round(fim, 3), 'palavras': [[round(t + a, 3), round(t + b, 3), w] for a, b, w in ps]})
        t = fim + PAUSA + f.get('depois', 0)
    total = round(t + FINAL, 2)
    pasta = os.path.join(APP, 'videoaulas', aula); os.makedirs(pasta, exist_ok=True)
    fil = ''.join(f"[{k}]adelay={round(l['ini'] * 1000)}[a{k}];" for k, l in enumerate(linhas)) + ''.join(f'[a{k}]' for k in range(len(linhas)))
    fil += f'amix=inputs={len(linhas)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-1.5:LRA=11[o]'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *sum([['-i', w] for w, _ in feitos], []), '-filter_complex', fil, '-map', '[o]', '-ar', '44100', '-ac', '1', '-b:a', '64k', os.path.join(pasta, 'voz.mp3')], check=True)
    linha = {'aula': aula, 'materia': r['materia'], 'titulo': r['titulo'], 'total': total, 'falas': linhas}
    with open(os.path.join(APP, 'src', 'videoaulas', 'linha', aula + '.js'), 'w', encoding='utf-8') as s:
        s.write('// Gerado por scripts/videoaula/gravar.py. Não editar à mão.\nexport const linha = ' + json.dumps(linha, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{aula}: {total:.0f} s')


async def main():
    roteiros = json.load(open(os.path.join(AQUI, 'roteiros.json'), encoding='utf-8'))
    ids = [a for a in sys.argv[1:] if not a.startswith('--')] or list(roteiros); os.makedirs(CACHE, exist_ok=True)
    if '--conta' in sys.argv:
        todas = {(f['quem'], dito(f)) for i in ids for f in roteiros[i]['falas']}
        return print(f'{len(ids)} videoaulas, {sum(len(t) for _, t in todas)} caracteres')
    os.makedirs(os.path.join(APP, 'src', 'videoaulas', 'linha'), exist_ok=True)
    vez = asyncio.Semaphore(4 if MOTOR == 'edge' else 2)
    for i in ids: await gravar(i, roteiros[i], vez)
    if GASTO: print(f'ElevenLabs: {len(GASTO)} falas, {sum(n for n, _ in GASTO)} letras, {sum(int(c or 0) for _, c in GASTO)} créditos informados')

if __name__ == '__main__': asyncio.run(main())
