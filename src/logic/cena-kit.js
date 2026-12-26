// Molde das videoaulas no padrão “Débito e crédito”: a cena é descrita por atos, e cada item entra na palavra marcada.
// quando = 'fala' (início da fala), 'fala:palavra' ou 'fala:palavra:2' (segunda vez que a palavra aparece).
// Itens: ['t', topo, tamanho, cor, html, quando]                    texto centralizado
//        ['c', esquerda, topo, largura, tamanho, cor, html, quando]  texto numa coluna
//        ['f', esquerda, topo, largura, cor, texto, quando]         ficha colorida
//        ['l', topo, rótulo, valor, cor, quando]                    linha de conta (rótulo e valor)
//        ['b', esquerda, base, largura, altura, cor, texto, quando] bloco que cresce de baixo para cima
// Ato: { de: quando, itens }; ele sai de cena quando o próximo começa.
// Ato de pergunta: { de, pergunta: { id, texto, tela, opcoes: [a, b], certa, resposta, explica, quando } }
const CORES = { azul: 'var(--azul)', deb: 'var(--deb)', cre: 'var(--cre)', ok: 'var(--ok)', cinza: '#5f6670' };
const CSS = `
#folha>div{position:absolute}
.t,.fi,.li,.bl,.opc{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;line-height:1.05}
.t{left:50px;right:50px;text-align:center}
.fi{border-radius:14px;min-height:104px;padding:10px 14px;display:grid;place-items:center;text-align:center;color:#fff;font-size:56px;line-height:1}
.li{left:60px;width:840px;height:92px;display:flex;justify-content:space-between;align-items:center;font-size:58px;border-bottom:5px solid #d4e0ea;white-space:nowrap}
.bl{display:grid;place-items:center;text-align:center;color:#fff;font-size:60px;border-radius:10px;transform-origin:bottom}
.opc{position:absolute;top:400px;width:400px;height:190px;border-radius:18px;border:5px solid var(--azul);display:grid;place-items:center;font-size:62px;line-height:1;color:var(--azul);background:#fff;padding:8px 14px;cursor:pointer}
.opc:disabled{cursor:default}.opc.certa{background:var(--ok);border-color:var(--ok);color:#fff}.opc.errada{border-color:var(--cre);color:var(--cre);text-decoration:line-through}.opc:focus-visible{outline:10px solid #f0a020;outline-offset:4px}`;
const MARCA = '<div id="marca" class="t" style="top:560px"><div style="font-size:84px;color:var(--azul)">Central de Estudos</div><div style="font:600 40px Barlow,system-ui,sans-serif;margin-top:14px">centraldeestudos.github.io</div><div style="font:500 26px Barlow,system-ui,sans-serif;margin-top:24px;color:#5f6670">Copyright © 2026. by Klogan Labs.</div></div>';

function desenhar(id, [tipo, ...r]) {
  if (tipo === 't') return `<div id="${id}" class="t" style="top:${r[0]}px;font-size:${r[1]}px;color:${CORES[r[2]]}">${r[3]}</div>`;
  if (tipo === 'c') return `<div id="${id}" class="t" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;right:auto;font-size:${r[3]}px;color:${CORES[r[4]]}">${r[5]}</div>`;
  if (tipo === 'f') return `<div id="${id}" class="fi" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;background:${CORES[r[3]]}">${r[4]}</div>`;
  if (tipo === 'l') return `<div id="${id}" class="li" style="top:${r[0]}px;color:${CORES[r[3]]}"><span>${r[1]}</span><span>${r[2]}</span></div>`;
  if (tipo === 'b') return `<div id="${id}" class="bl" style="left:${r[0]}px;top:${r[1] - r[3]}px;width:${r[2]}px;height:${r[3]}px;background:${CORES[r[4]]}">${r[5]}</div>`;
  throw new Error(`item desconhecido: ${tipo}`);
}

export function criarCena({ aula, linha, personagens, atos }) {
  const pecas = []; const html = [];
  atos.forEach((ato, i) => {
    (ato.itens || []).forEach((item, k) => { const id = `a${i}i${k}`; pecas.push({ id, ato: i, tipo: item[0], quando: item.at(-1) }); html.push(desenhar(id, item)); });
    const p = ato.pergunta;
    if (p) html.push(`<div id="${p.id}t" class="t" style="top:90px;font-size:70px;color:var(--azul)">${p.tela}</div>`,
      ...p.opcoes.map((o, k) => `<button type="button" id="${p.id}o${k}" class="opc" style="left:${k ? 500 : 60}px">${o}</button>`),
      `<div id="${p.id}q" class="t" style="top:640px;font-size:52px;color:var(--azul)">Toque na sua resposta</div>`,
      `<div id="${p.id}e" class="t" style="top:630px;font-size:54px;color:var(--ok)">${p.explica}</div>`);
  });
  html.push(MARCA);
  return {
    aula, linha, personagens, voz: `videoaulas/${aula}/voz.mp3`, css: CSS, html: html.join('\n'), capa: linha.falas.find((f) => f.id === atos[1].de.split(':')[0]).fim,
    montar({ $, F, L, mostrar, resp }) {
      const instante = (q) => { const [f, palavra, n] = q.split(':'); if (!F[f]) throw new Error(`${aula}: fala ${f}`); return palavra ? F[f].quando(palavra, Number(n || 1)) : F[f].ini; };
      const ini = atos.map((a) => instante(a.de) - 0.1); const fim = (i) => ini[i + 1] ?? 1e9;
      const itens = pecas.map((p) => ({ ...p, de: instante(p.quando) - 0.1, ate: fim(p.ato) }));
      const perguntas = atos.flatMap((a, i) => (a.pergunta ? [{ ...a.pergunta, ato: i, para: F[a.de].fim + 0.25, volta: F[a.pergunta.resposta].ini - 0.05, opcoes: a.pergunta.opcoes.map((o, k) => ({ el: `${a.pergunta.id}o${k}`, certo: k === a.pergunta.certa })) }] : []));
      const professor = personagens.at(-1).id; const aluna = personagens[0].id; const ultima = L.falas.at(-1);
      return {
        perguntas,
        gestos: { [aluna]: perguntas.map((p) => ({ m: 'pensar', ini: p.para - 1.5, fim: p.para })), [professor]: [{ m: 'acenar', ini: ultima.fim + 0.2, fim: L.total + 1 }] },
        setT(t, espera) {
          for (const p of itens) {
            mostrar(p.id, t, p.de, p.ate, p.tipo === 'f' ? { dy: -60 } : p.tipo === 'l' ? { dx: -70, dy: 0 } : p.tipo === 'b' ? { dy: 0, pop: true } : {});
          }
          for (const p of perguntas) {
            const sai = fim(p.ato); const certa = F[p.resposta].ini + 0.05; const op = Math.max(ini[p.ato] + 0.4, p.para - 1.6);
            mostrar(`${p.id}t`, t, ini[p.ato] + 0.1, sai);
            for (const o of p.opcoes) {
              mostrar(o.el, t, op, sai); const ver = t >= certa && t < sai + 0.3;
              $(o.el).classList.toggle('certa', ver && !!o.certo); $(o.el).classList.toggle('errada', ver && !o.certo && resp[p.id] === o.el);
            }
            $(`${p.id}q`).style.visibility = espera === p.id ? 'visible' : 'hidden';
            mostrar(`${p.id}e`, t, instante(p.quando || p.resposta) - 0.1, sai);
          }
          mostrar('marca', t, ultima.ini);
        },
      };
    },
  };
}
