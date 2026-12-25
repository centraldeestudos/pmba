// Desenha o cartão de progresso (1080 × 1350) no próprio aparelho. Nada é enviado: quem decide compartilhar é o aluno.
export function desenharCartao(d, { nome, curso, endereco }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'); const F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const fundo = x.createLinearGradient(0, 0, 1080, 1350); fundo.addColorStop(0, '#0f5a82'); fundo.addColorStop(1, '#0a2f47');
  x.fillStyle = fundo; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#f2b705'; x.fillRect(0, 0, 1080, 18);
  const txt = (t, y, tam, { cor = '#fff', peso = 700, px = 540, max = 920, al = 'center' } = {}) => {
    x.textAlign = al; x.fillStyle = cor;
    let k = tam; do { x.font = `${peso} ${k}px ${F}`; k -= 2; } while (x.measureText(t).width > max && k > 20);
    x.fillText(t, px, y);
  };
  txt('Central de Estudos', 120, 58); txt(curso, 178, 36, { cor: '#bfe0f2', peso: 500 });
  // medalha da patente
  x.fillStyle = '#c99500'; x.beginPath(); x.arc(540, 410, 160, 0, 7); x.fill();
  x.fillStyle = '#f2b705'; x.beginPath(); x.arc(540, 410, 140, 0, 7); x.fill();
  x.fillStyle = '#4a3200'; x.beginPath();
  for (let i = 0; i < 10; i += 1) { const r = i % 2 ? 40 : 94; const a = -Math.PI / 2 + (i * Math.PI) / 5; x[i ? 'lineTo' : 'moveTo'](540 + r * Math.cos(a), 414 + r * Math.sin(a)); }
  x.closePath(); x.fill();
  if (nome) txt(nome, 665, 56);
  txt(d.patente.nome, 760, 92, { cor: '#f2b705', peso: 800 });
  txt(`Patente ${d.patente.nivel} de 10`, 815, 34, { cor: '#bfe0f2', peso: 500 });
  const cx = [[d.ofensiva, d.ofensiva === 1 ? 'dia seguido' : 'dias seguidos'], [d.xp, 'XP'], [d.questoes, 'questões feitas'], [d.conquistas, 'conquistas']];
  cx.forEach(([v, r], i) => {
    const px = i % 2 ? 555 : 85; const py = 870 + Math.floor(i / 2) * 165;
    x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(px, py, 440, 145, 26); x.fill();
    txt(Number(v).toLocaleString('pt-BR'), py + 75, 64, { px: px + 220, max: 400, peso: 800 }); txt(r, py + 120, 32, { px: px + 220, max: 400, peso: 500, cor: '#dbeef8' });
  });
  txt('Vem estudar também:', 1262, 32, { cor: '#bfe0f2', peso: 500 }); txt(endereco, 1308, 36);
  return c;
}
