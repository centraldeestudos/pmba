// Visual didático em SVG para aulas só de texto: a "ponte" da comparação do dia a dia.
// Cada linha liga o que o aluno já conhece (esquerda) ao conceito da matéria (direita).
// Monta tudo com o conteúdo da própria aula (analogia.correspondencias); nada é inventado.
// As cores vêm das variáveis do tema, então funciona no claro, no escuro e no alto contraste.

const escX = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const limpar = (s) => String(s ?? '').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();

// Quebra o texto em linhas de até `max` caracteres, sem cortar palavras (palavras gigantes são partidas).
export function quebrarLinhas(texto, max = 26) {
  const linhas = [];
  let atual = '';
  for (let p of limpar(texto).split(' ')) {
    while (p.length > max) { if (atual) { linhas.push(atual); atual = ''; } linhas.push(p.slice(0, max - 1) + '-'); p = p.slice(max - 1); }
    if (!atual) atual = p;
    else if ((atual + ' ' + p).length <= max) atual += ' ' + p;
    else { linhas.push(atual); atual = p; }
  }
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [''];
}

export function temPonte(analogia) {
  const c = analogia?.correspondencias;
  return Array.isArray(c) && c.length >= 2 && c.every((par) => Array.isArray(par) && limpar(par[0]) && limpar(par[1]));
}

// Devolve o SVG (string) ou '' quando a aula não tem comparação utilizável.
// estreito: true empilha cada par (para celular); o padrão põe as duas colunas lado a lado.
export function ponteSVG(analogia, { estreito = false } = {}) {
  if (!temPonte(analogia)) return '';
  const pares = analogia.correspondencias;
  const LH = 19, PAD = 12, sfx = estreito ? 'e' : 'l';
  const resumo = pares.map(([e, d]) => `${limpar(e)} corresponde a ${limpar(d)}`).join('; ');
  const titulo = `Ponte entre ${limpar(analogia.situacao) || 'a situação'} e ${limpar(analogia.conceito) || 'o conceito'}`;
  const texto = (ls, x, yTopo, h, cls) => {
    const y0 = yTopo + h / 2 - ((ls.length - 1) * LH) / 2 + 5;
    return `<text class="pt-txt ${cls}" x="${x}" y="${y0}" text-anchor="middle">${ls.map((l, k) => `<tspan x="${x}" dy="${k ? LH : 0}">${escX(l)}</tspan>`).join('')}</text>`;
  };
  const num = (cx, cy, i) => `<circle class="pt-num" cx="${cx}" cy="${cy}" r="13"/><text class="pt-n" x="${cx}" y="${cy + 5}" text-anchor="middle">${i + 1}</text>`;
  let W, H, corpo, cab;
  if (estreito) {
    W = 360; const bw = 336, x = 12, max = 32, SETA = 34, GAP = 22;
    let y = 12;
    corpo = pares.map(([e, d], i) => {
      const le = quebrarLinhas(e, max), ld = quebrarLinhas(d, max);
      const he = le.length * LH + PAD * 2, hd = ld.length * LH + PAD * 2;
      const yd = y + he + SETA;
      const g = `<g class="pt-par" style="--i:${i}">
<rect class="pt-cx pt-e" x="${x}" y="${y}" width="${bw}" height="${he}" rx="12"/>
<path class="pt-linha" d="M${W / 2} ${y + he + 3} V${yd - 6}" marker-end="url(#pt-seta-${sfx})"/>
${num(x + 18, y + he + SETA / 2, i)}
<rect class="pt-cx pt-d" x="${x}" y="${yd}" width="${bw}" height="${hd}" rx="12"/>
${texto(le, W / 2, y, he, 'pt-te')}${texto(ld, W / 2, yd, hd, 'pt-td')}
</g>`;
      y = yd + hd + GAP;
      return g;
    }).join('\n');
    H = y - GAP + 12; cab = '';
  } else {
    W = 640; const colW = 250, xE = 12, xD = W - 12 - colW, GAP = 14, max = 26;
    let y = 46;
    corpo = pares.map(([e, d], i) => {
      const le = quebrarLinhas(e, max), ld = quebrarLinhas(d, max);
      const h = Math.max(le.length, ld.length) * LH + PAD * 2;
      const g = `<g class="pt-par" style="--i:${i}">
<rect class="pt-cx pt-e" x="${xE}" y="${y}" width="${colW}" height="${h}" rx="12"/>
<rect class="pt-cx pt-d" x="${xD}" y="${y}" width="${colW}" height="${h}" rx="12"/>
<path class="pt-linha" d="M${xE + colW + 6} ${y + h / 2} H${xD - 8}" marker-end="url(#pt-seta-${sfx})"/>
${num(W / 2, y + h / 2, i)}
${texto(le, xE + colW / 2, y, h, 'pt-te')}${texto(ld, xD + colW / 2, y, h, 'pt-td')}
</g>`;
      y += h + GAP;
      return g;
    }).join('\n');
    H = y - GAP + 12;
    cab = `<text class="pt-cab" x="${xE + colW / 2}" y="24" text-anchor="middle">NO DIA A DIA</text>
<text class="pt-cab" x="${xD + colW / 2}" y="24" text-anchor="middle">NA MATÉRIA</text>`;
  }
  return `<svg class="ponte-svg ponte-${estreito ? 'estreita' : 'larga'}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="pt-t-${sfx} pt-d-${sfx}" xmlns="http://www.w3.org/2000/svg">
<title id="pt-t-${sfx}">${escX(titulo)}</title><desc id="pt-d-${sfx}">${escX(resumo)}.</desc>
<defs><marker id="pt-seta-${sfx}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="pt-ponta"/></marker></defs>
${cab}
${corpo}
</svg>`;
}
