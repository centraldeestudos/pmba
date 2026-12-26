"""Monta as videoaulas a partir dos roteiros curtos em scripts/videoaula/roteiros/<lote>.txt.

Gera as falas (roteiros.json, lido por gravar.py) e as cenas (src/videoaulas/<lote>.js).
Uso: python3 scripts/videoaula/montar.py [lote ...]     (sem lote: todos)
--rascunho grava as cenas em videos/rascunho/ (fora do app e do git): use enquanto a voz não estiver gravada.

Formato de cada vídeo, uma linha por item:
  # id|título|b ou d        dupla: b = beto e lara; d = davi e maya
  g: / x:                   falas da aluna (gancho e segunda dúvida)
  n: 1: 2: 3:               falas do professor
  q: r: q: r:               pergunta e resposta, duas vezes
  A linha|linha|resposta|cor
  S item; item              item = tipo+cor texto@fala:palavra (f ficha, t texto, l rótulo=valor; a azul, d débito, c crédito, o certo)
  X linha|linha@palavra
  O tela|*certa|errada|explicação@palavra da resposta
  Z frase|frase|frase       resumo
"""
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI))
CORES = {'a': 'azul', 'd': 'deb', 'c': 'cre', 'o': 'ok'}
# Matéria que aparece no canto do vídeo, pelo começo do id da aula.
MATERIAS = {'port': 'Português', 'rlm': 'Raciocínio Lógico', 'mat': 'Matemática', 'est': 'Estatística', 'ing': 'Inglês', 'info': 'Informática', 'ti': 'Tecnologia', 'dados': 'Dados e IA', 'etic': 'Ética',
  'prev': 'Previdenciário', 'const': 'Constitucional', 'dcon': 'Constitucional', 'adm': 'Administrativo', 'dadm': 'Administrativo', 'dpen': 'Penal', 'dpm': 'Penal Militar', 'dhum': 'Direitos Humanos', 'igua': 'Igualdade',
  'trib': 'Tributário', 'ltri': 'Tributos federais', 'adua': 'Aduaneiro', 'comex': 'Comércio Exterior', 'aud': 'Auditoria', 'cont': 'Contabilidade', 'gest': 'Administração', 'adp': 'Adm. Pública', 'fin': 'Finanças', 'econ': 'Economia',
  'hist': 'História', 'geog': 'Geografia', 'atua': 'Atualidades', 'cnat': 'Ciências', 'lsau': 'Leg. da Saúde', 'odg': 'Odontologia', 'cden': 'Odontologia', 'cgmed': 'Medicina', 'clin': 'Clínica Médica', 'emer': 'Emergência',
  'odpe': 'Odontopediatria', 'endt': 'Endodontia', 'urol': 'Urologia', 'gine': 'Ginecologia', 'gast': 'Gastro', 'derm': 'Dermatologia', 'psiq': 'Psiquiatria', 'endc': 'Endocrinologia', 'ofta': 'Oftalmologia'}
# Como se fala (a legenda mostra a escrita normal).
DITO = {'ICMS': 'í-cê-ême-ésse', 'IPVA': 'í-pê-vê-á', 'ITD': 'í-tê-dê', 'Sepromi': 'Seprômi', 'Seppir': 'Sepír', 'Herzberg': 'Rértsberg', 'Maslow': 'Máslou', 'caput': 'cáput', 'INSS': 'í-ene-ésse-ésse', 'CAT': 'cát', 'MEI': 'méi'}
# Palavras estrangeiras escritas como um brasileiro lê: a voz não muda de língua no meio da frase.
DITO |= {'BPC': 'bê-pê-cê', 'CPF': 'cê-pê-éfe', 'CNPJ': 'cê-ene-pê-jóta', 'PIB': 'píbi', 'URV': 'u-érre-vê', 'STJ': 'ésse-tê-jóta', 'STF': 'ésse-tê-éfe', 'OSCIP': 'oscípi', 'ONU': 'ônu', 'COP': 'cópi', 'CIF': 'cífi', 'FOB': 'fóbi', 'Recof': 'recófi', 'DNS': 'dê-ene-ésse', 'DHCP': 'dê-agá-cê-pê', 'SMTP': 'ésse-ême-tê-pê', 'POP': 'pópi', 'IMAP': 'imápi', 'SQL': 'ésse-quê-éle', 'NoSQL': 'nou-ésse-quê-éle', 'RAM': 'rã', 'PSA': 'pê-ésse-á', 'HPV': 'agá-pê-vê', 'TSH': 'tê-ésse-agá', 'pH': 'pê-agá', 'Backup': 'Becápi', 'backup': 'becápi', 'Web': 'Uébi', 'phishing': 'fíchin', 'Worm': 'Uôrmi', 'Shift': 'Chífti', 'Delete': 'Delíti', 'delete': 'delíti', 'Windows': 'Uíndous', 'Word': 'Uôrdi', 'Control': 'Contrôu', 'Linux': 'Línucs', 'Cide': 'Cídi', 'drawback': 'dróu-béqui', 'antidumping': 'antidâmpin', 'dumping': 'dâmpin', 'trading': 'trêidin', 'Hedge': 'Rédji', 'nudge': 'nâdji', 'kit': 'quíti', 'link': 'línqui', 'Parquet': 'Parquê', 'Git': 'Guíti', 'GitHub': 'Guíti-râbi', 'Python': 'Páiton', 'where': 'uér', 'having': 'révin', 'Taylor': 'Têilor', 'Mayo': 'Mêio', 'Fayol': 'Faiól', 'Weber': 'Vêber', 'Smith': 'Smíti', 'Kennedy': 'Quénedi', 'Greenwich': 'Grínuitch', 'Unesco': 'Unésco', 'Crohn': 'Crôn', 'Giffen': 'Guífen', 'Guillain-Barré': 'Guilã-Barrê', 'must': 'mâsti', 'Must': 'Mâsti', 'should': 'xúdi', 'Should': 'Xúdi', 'may': 'mêi', 'May': 'Mêi', 'Can': 'Quén', 'can': 'quén', "Mustn't": 'Mâssenti', "don't": 'dounti', 'Whose': 'Rúz', 'Hardly': 'Rárdli', 'however': 'rauéver', 'However': 'Rauéver', 'therefore': 'dérfor', 'Therefore': 'Dérfor', 'Moreover': 'Morôuver', 'eventually': 'ivéntuali', 'Eventually': 'Ivéntuali', 'actually': 'ákituali', 'Actually': 'Ákituali', 'currently': 'cârrentli', 'duty': 'diúti', 'always': 'óueis', 'sometimes': 'sâmtaims', 'they': 'dêi', 'it': 'íti', 'this': 'díss', 'pretend': 'priténdi', 'Pretend': 'Priténdi', 'Push': 'Púchi', 'Attend': 'Aténdi', 'Unless': 'Anléss', 'solved': 'sólvidi', 'was': 'uóz', 'Was': 'Uóz', 'information': 'informêichon', 'Information': 'Informêichon', 'hour': 'áuer', 'importer': 'impórter', 'paid': 'pêidi', 'team': 'tími', 'The': 'Dâ', 'He': 'Rí', 'go': 'gôu', 'is': 'iz'}
erros = []


def so(p): return re.sub(r'[^\w]|_', '', p.lower())
def limpo(h): return re.sub(r'<[^>]+>', ' ', h)
def largura(txt, tam): return len(limpo(txt)) * tam * 0.425


def acha(falas, ref, onde):
    f, *resto = ref.split(':'); t = next((x['texto'] for x in falas if x['id'] == f), None)
    if t is None: erros.append(f'{onde}: fala {f} não existe'); return ref
    if resto:
        n = int(resto[1]) if len(resto) > 1 else 1
        if [so(w) for w in t.split()].count(so(resto[0])) < n: erros.append(f'{onde}: “{resto[0]}” não está em “{t}”')
        resto[0] = so(resto[0])
    return ':'.join([f, *resto])


def tela(itens, falas, onde):
    """Distribui os itens de cima para baixo, no espaço de 40 a 735."""
    prontos = []
    for item in itens:
        corpo, ref = item.strip().rsplit('@', 1); tipo, cor, txt = corpo[0], CORES[corpo[1]], corpo[3:]
        f, *resto = ref.split(':'); f = {'1': 'a1', '2': 'a2', '3': 'a3'}.get(f, f); q = acha(falas, ':'.join([f, *resto]), onde)
        if tipo == 'f':
            if largura(txt, 56) > 815: erros.append(f'{onde}: ficha comprida: {txt}')
            alt = 104
        elif tipo == 'l':
            if largura(txt, 58) > 800: erros.append(f'{onde}: linha comprida: {txt}')
            alt = 92
        else:
            tam = min(64, int(850 / max(1, len(limpo(txt)) * 0.425))); alt = int(tam * 1.05)
            if tam < 40: erros.append(f'{onde}: texto comprido: {txt}')
        prontos.append((tipo, cor, txt, q, alt))
    gap = min(48, max(14, (695 - sum(p[4] for p in prontos)) // (len(prontos) + 1)))
    total = sum(p[4] for p in prontos) + gap * (len(prontos) - 1)
    if total > 700: erros.append(f'{onde}: tela cheia demais')
    y = 40 + max(0, (640 - total) // 3); saida = []
    for tipo, cor, txt, q, alt in prontos:
        if tipo == 'f': saida.append(['f', 60, y, 840, cor, txt, q])
        elif tipo == 'l': rot, val = txt.split('='[0], 1) if txt.count('=') == 1 else txt.rsplit('=', 1); saida.append(['l', y, rot.strip(), val.strip(), cor, q])
        else: saida.append(['t', y, int(alt / 1.05), cor, txt, q])
        y += alt + gap
    return {'de': saida[0][-1].split(':')[0], 'itens': saida}


def video(bloco, materia):
    cab, *linhas = [l for l in bloco.strip().split('\n') if l.strip()]
    vid, titulo, dupla = cab.split('|'); prof, aluna = ('beto', 'lara') if dupla == 'b' else ('davi', 'maya')
    falas, telas, nq, nr = [], [], 0, 0
    for l in linhas:
        m = re.match(r'([gnxqr123]): (.+)', l)
        if not m: telas.append((l[0], l[2:])); continue
        k, t = m.groups(); fala = {'id': {'g': 'gancho', 'n': 'nao', 'x': 'ex', '1': 'a1', '2': 'a2', '3': 'a3'}.get(k), 'quem': aluna if k in 'gx' else prof, 'texto': t}
        if k == 'q': nq += 1; fala['id'] = f'q{nq}'; fala['depois'] = 0.8
        if k == 'r': nr += 1; fala['id'] = f'r{nr}'; fala['depois'] = 0.5
        if re.search(r'\d', t): erros.append(f'{vid}: número em algarismo na fala: {t}')
        dito = re.sub(r'\b(' + '|'.join(DITO) + r')\b', lambda x: DITO[x.group(1)], t)
        if dito != t: fala['voz'] = dito
        falas.append(fala)
    if falas[-1]['id'] != 'r2': erros.append(f'{vid}: faltam falas')
    ult = max(i for i, f in enumerate(falas) if f['id'] in ('a1', 'a2', 'a3')); falas[ult]['depois'] = 0.5
    falas += [{'id': 'ufa', 'quem': aluna, 'texto': 'Agora eu entendi!'}, {'id': 'fim', 'quem': prof, 'texto': 'Então treine essa aula na Central de Estudos.'}]
    atos, n = [], 0
    for tipo, corpo in telas:
        p = corpo.split('|')
        if tipo == 'A':
            for x in p[:2]:
                if largura(x, 84) > 880: erros.append(f'{vid}: abertura comprida: {x}')
            tam = min(190, int(860 / (len(p[2]) * 0.5)), 190)
            atos.append({'de': 'gancho', 'itens': [['t', 130, 84, 'azul', p[0], 'gancho'], ['t', 270, 84, 'cre' if p[3] != 'cre' else 'deb', p[1], 'gancho'], ['t', 450, tam, p[3], p[2], 'nao']]})
        elif tipo == 'S': atos.append(tela(re.split(r';\s+', corpo), falas, vid))
        elif tipo == 'X':
            b, w = p[1].rsplit('@', 1); atos.append({'de': 'ex', 'itens': [['t', 180, min(90, int(860 / (len(p[0]) * .425))), 'azul', p[0], 'ex'], ['t', 320, min(90, int(860 / (len(b) * .425))), 'cre', b, acha(falas, f'ex:{w}', vid)]]})
        elif tipo == 'O':
            n += 1; ops = p[1:3]; certa = 0 if ops[0].startswith('*') else 1
            if sum(o.startswith('*') for o in ops) != 1: erros.append(f'{vid}: marque uma certa')
            ops = [o.lstrip('*') for o in ops]; exp, w = p[3].rsplit('@', 1)
            for o in ops:
                if max(len(x) for x in o.split()) > 17 or len(o) > 34: erros.append(f'{vid}: opção comprida: {o}')
            ops = [f'<span style="font-size:{int(370 / (max(len(x) for x in o.split()) * .46))}px">{o}</span>' if max(len(x) for x in o.split()) > 13 else o for o in ops]
            for x in p[0].split('<br>'):
                if largura(x, 70) > 890: erros.append(f'{vid}: pergunta comprida: {x}')
            for x in exp.split('<br>'):
                if largura(x, 54) > 880: erros.append(f'{vid}: explicação comprida: {x}')
            quando = acha(falas, f'r{n}:{w}', vid)
            pergunta = next(f['texto'] for f in falas if f['id'] == f'q{n}').replace('Agora, a pegadinha. ', '')
            atos.append({'de': f'q{n}', 'pergunta': {'id': f'p{n}', 'texto': pergunta, 'tela': p[0], 'opcoes': ops, 'certa': certa, 'resposta': f'r{n}', 'explica': exp, 'quando': quando}})
        elif tipo == 'Z':
            for x in p:
                if largura(x, 56) > 735: erros.append(f'{vid}: resumo comprido: {x}')
            atos.append({'de': 'ufa', 'itens': [['f', 100, 70 + 160 * i, 760, c, x, q] for i, (x, c, q) in enumerate(zip(p, ('deb', 'cre', 'ok'), ('ufa', 'ufa:agora', 'ufa:entendi')))]})
    if n != 2 or [t for t, _ in telas if t in 'AXZ'] != ['A', 'X', 'Z']: erros.append(f'{vid}: faltam telas')
    dupla_js = [{'id': 'lara', 'x': 280, 'altura': 540}, {'id': 'beto', 'x': 750, 'altura': 620}] if dupla == 'b' else [{'id': 'maya', 'x': 270, 'altura': 500}, {'id': 'davi', 'x': 750, 'altura': 610}]
    return vid, {'materia': materia, 'titulo': titulo, 'falas': falas}, {'personagens': dupla_js, 'atos': atos}


def main():
    caminho = os.path.join(AQUI, 'roteiros.json'); roteiros = json.load(open(caminho, encoding='utf-8')) if os.path.exists(caminho) else {}
    lotes = [a for a in sys.argv[1:] if not a.startswith('--')] or sorted(f[:-4] for f in os.listdir(os.path.join(AQUI, 'roteiros')) if f.endswith('.txt')); saidas = {}
    for lote in lotes:
        blocos = re.split(r'\n(?=# )', '\n' + open(os.path.join(AQUI, 'roteiros', lote + '.txt'), encoding='utf-8').read())
        cenas = {}
        for b in blocos:
            if not b.strip(): continue
            vid, roteiro, cena = video(b.strip()[2:], MATERIAS[re.sub('^cfoa-', '', b.strip()[2:]).split('-')[0]]); roteiros[vid] = roteiro; cenas[vid] = cena
        saidas[lote] = cenas
    if erros: print('\n'.join(erros)); sys.exit(f'{len(erros)} erro(s): nada foi gravado.')
    json.dump(roteiros, open(caminho, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    destino = os.path.join(RAIZ, *(('videos', 'rascunho') if '--rascunho' in sys.argv else ('src', 'videoaulas'))); os.makedirs(destino, exist_ok=True)
    for lote, cenas in saidas.items():
        with open(os.path.join(destino, lote + '.js'), 'w', encoding='utf-8') as s:
            s.write(f'// Gerado por scripts/videoaula/montar.py a partir de roteiros/{lote}.txt. Não editar à mão.\nexport const ATOS = {{\n')
            for vid, c in cenas.items(): s.write(f'  {json.dumps(vid)}: {json.dumps(c, ensure_ascii=False, separators=(",", ":"))},\n')
            s.write('};\n')
        print(lote, len(cenas), 'vídeos')

if __name__ == '__main__': main()
