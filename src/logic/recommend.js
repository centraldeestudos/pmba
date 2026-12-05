// Recomendação por regras simples e explicáveis. Sempre devolve a justificativa e alternativas.
import { vencidos } from './srs.js';
import { fmtDate, diffDays } from './dates.js';

const NOMES_SKILL = { 'bd-pk-fk': 'chave primária e estrangeira', 'bd-cardinalidade': 'cardinalidade e posição da FK' };

export function recomendar({ estado, licoes, discursivas, hoje, fase }) {
  const opcoes = [];
  const due = vencidos(estado.revisoes, hoje);

  if (due.length) {
    const top = due[0];
    const nome = NOMES_SKILL[top.skill] || top.skill;
    const atraso = diffDays(top.vence, hoje);
    // Olha as tentativas do último estudo/revisão dessa habilidade.
    const ts = (estado.tentativas || []).filter((t) => t.skill === top.skill && t.data === top.ultimoEstudo);
    const erro = ts.find((t) => !t.correta);
    const chute = ts.find((t) => t.correta && t.confianca === 'chute');
    const VERBO = { confusao: 'confundiu', interpretacao: 'interpretou de outro modo', desconhecimento: 'ainda não conhecia', calculo: 'errou um cálculo em', tempo: 'ficou sem tempo em' };
    const verbo = erro ? (VERBO[erro.causa] || 'errou') : chute ? 'acertou no chute' : null;
    let motivo;
    if (verbo) motivo = `Recomendado porque você ${verbo} “${nome}” e a revisão está prevista para ${atraso > 0 ? fmtDate(top.vence) : 'hoje'}.`;
    else motivo = `Revisão de “${nome}” prevista para ${atraso > 0 ? fmtDate(top.vence) : 'hoje'} (estudo anterior em ${fmtDate(top.ultimoEstudo)}). Recuperar da memória fortalece a retenção.`;
    opcoes.push({ tipo: 'revisao', titulo: due.length === 1 ? '1 revisão' : `${due.length} revisões`, minutos: Math.max(3, due.length * 3), motivo, href: '#/revisao' });
  }

  const emAndamento = licoes.find((l) => estado.licoes[l.id]?.status === 'em_andamento');
  if (emAndamento) {
    opcoes.push({ tipo: 'licao', titulo: `Continuar: ${emAndamento.titulo}`, minutos: emAndamento.duracaoMin, motivo: 'Você parou no meio desta microlição. O progresso foi salvo; dá para continuar da mesma etapa.', href: `#/licao/${emAndamento.id}` });
  }

  const proxima = licoes
    .filter((l) => l.status === 'disponivel' && !estado.licoes[l.id]?.concluidaEm && estado.licoes[l.id]?.status !== 'em_andamento')
    .find((l) => l.preRequisitos.every((p) => estado.licoes[p]?.concluidaEm));
  if (proxima) {
    const pre = proxima.preRequisitos.length ? ` O pré-requisito (${proxima.preRequisitos.map((p) => licoes.find((x) => x.id === p)?.titulo).join(', ')}) já foi concluído.` : ' É a primeira da sequência de microlições.';
    opcoes.push({ tipo: 'licao', titulo: proxima.titulo, minutos: proxima.duracaoMin, motivo: `Próxima microlição da sequência.${pre}`, href: `#/licao/${proxima.id}` });
  }

  const todasConcluidas = licoes.every((l) => estado.licoes[l.id]?.concluidaEm);
  if (todasConcluidas) {
    const disc = discursivas.find((d) => !estado.discursivas.some((x) => x.discursiva === d.id && x.autoavaliacao));
    if (disc) opcoes.push({ tipo: 'discursiva', titulo: 'Treino de discursiva', minutos: 25, motivo: 'Você concluiu as microlições disponíveis. Escrever sobre o conteúdo treina a parte discursiva da prova.', href: `#/simulados/discursiva/${disc.id}` });
    opcoes.push({ tipo: 'mini', titulo: 'Minissimulado', minutos: 15, motivo: 'Aplicar o conteúdo em sequência, sem comentários até o fim, mostra o que já se sustenta sozinho.', href: '#/simulados/mini' });
  }

  // Respeita o tempo do dia: com pouco tempo, prioriza o que cabe.
  const disponivel = fase?.minutos ?? 60;
  const cabe = opcoes.filter((o) => o.minutos <= Math.max(disponivel, 5));
  const principal = (cabe[0] || opcoes[0]) || null;
  const alternativas = opcoes.filter((o) => o !== principal);

  return {
    principal,
    alternativas,
    metaReduzida: due.length ? { titulo: 'Meta reduzida: 1 revisão', minutos: 3, href: '#/revisao?reduzida=1' } : (principal ? { titulo: 'Meta reduzida: só o objetivo e a explicação', minutos: 5, href: principal.href } : null),
    semConteudo: !principal,
  };
}
