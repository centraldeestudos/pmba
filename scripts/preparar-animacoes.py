# Transforma os vídeos da turma (gerados na OpenArt a partir da foto de frente, começando e terminando na mesma pose)
# em animações WebP com fundo transparente, e atualiza o mapa src/data/animacoes-turma.js.
#
# Uso: python scripts/preparar-animacoes.py videos/turma-anim/beto-falar.mp4 [outros.mp4 ...]
#      (o nome do arquivo é <personagem>-<movimento>.mp4)
# Precisa de: ffmpeg, Pillow, numpy, opencv-python-headless, rembg (modelo isnet-general-use).
import sys, os, json, glob, subprocess, tempfile
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'turma', 'anim')
META = os.path.join(RAIZ, 'scripts', 'animacoes-meta.json')
MAPA = os.path.join(RAIZ, 'src', 'data', 'animacoes-turma.js')
FPS, ALT = 10, 300
PULAR = {'clara-falar': 3}  # quadros do começo e do fim com defeito (ex.: reflexo no chão) que ficam de fora
ses = None


def mascara(im):
    m = np.array(remove(im, session=ses, only_mask=True))
    m[m < 100] = 0  # tira sombras e reflexos meio transparentes (o “fantasma” no chão)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 128).astype(np.uint8))
    if n > 1:  # fica só com a figura (e pedaços grandes dela), sem sujeira solta
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); keep = np.zeros_like(m)
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] >= 0.03 * st[big, cv2.CC_STAT_AREA]: keep[lab == i] = 1
        m = (m * keep).astype(np.uint8)
    return Image.fromarray(m)


def processar(video):
    pid, mov = os.path.splitext(os.path.basename(video))[0].split('-', 1)
    d = tempfile.mkdtemp()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', f'fps={FPS}', f'{d}/f%03d.png'], check=True)
    quadros = []
    for f in sorted(glob.glob(f'{d}/f*.png')):
        im = Image.open(f).convert('RGB'); im.putalpha(mascara(im)); quadros.append(im)
    k = PULAR.get(f'{pid}-{mov}', 0)
    if k: quadros = quadros[k:-k]
    caixas = [q.getbbox() for q in quadros]
    x0 = min(b[0] for b in caixas); y0 = min(b[1] for b in caixas); x1 = max(b[2] for b in caixas); y1 = max(b[3] for b in caixas)
    b0 = caixas[0]  # o 1º quadro é a pose parada (a mesma imagem do app)
    uw, uh = x1 - x0, y1 - y0
    meta = {
        'e': round(uh / (b0[3] - b0[1]), 4),                 # altura da animação ÷ altura do personagem parado
        'cx': round(((b0[0] + b0[2]) / 2 - x0) / uw, 4),      # centro do personagem parado, em fração da largura
        'b': round((y1 - b0[3]) / uh, 4),                      # quanto a animação passa do pé do personagem parado
        'ms': len(quadros) * round(1000 / FPS),
    }
    w = round(uw * ALT / uh)
    quadros = [q.crop((x0, y0, x1, y1)).resize((w, ALT), Image.LANCZOS) for q in quadros]
    os.makedirs(SAIDA, exist_ok=True)
    out = os.path.join(SAIDA, f'{pid}-{mov}.webp')
    quadros[0].save(out, save_all=True, append_images=quadros[1:], duration=round(1000 / FPS), loop=0, quality=72, method=6)
    print(f'{pid}-{mov}: {len(quadros)} quadros, {w}x{ALT}, {os.path.getsize(out) // 1024} KB', meta)
    return pid, mov, meta


if __name__ == '__main__':
    ses = new_session('isnet-general-use')
    tudo = json.load(open(META)) if os.path.exists(META) else {}
    for v in sys.argv[1:]:
        pid, mov, meta = processar(v)
        tudo.setdefault(pid, {})[mov] = meta
    json.dump(tudo, open(META, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
    with open(MAPA, 'w') as f:
        f.write('// Gerado por scripts/preparar-animacoes.py. Não edite à mão.\n')
        f.write('// ANIM[id][movimento] = { e: escala da altura, cx: centro do personagem parado (fração da largura),\n')
        f.write('//   b: sobra abaixo do pé (fração da altura), ms: duração }. Arquivo: turma/anim/<id>-<movimento>.webp\n')
        f.write('export const ANIM = ' + json.dumps(tudo, ensure_ascii=False, sort_keys=True) + ';\n')
