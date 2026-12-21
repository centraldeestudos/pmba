// Recomendação por regras simples e explicáveis. Sempre devolve a justificativa e alternativas.
import { vencidos } from './srs.js';
import { fmtDate, diffDays } from './dates.js';

export function recomendar({ estado, licoes = [], aulas = [], discursivas = [], hoje, fase }) {
  const opcoes = [];
  const due = vencidos(estado.revisoes, hoje);
  const nomeSkill = (skill) => licoes.find((l) => l.skill === skill)?.titulo || aulas.find((a) => a.skill === skill)?.titulo || skill;

  if (due.length) {
    const top = due[0];
    const nome = nomeSkill(top.skill);
    const atraso = diffDays(top.vence, hoje);
    const ts = (estado.tentativas || []).filter((t) => t.skill === top.skill && t.data === top.ultimoEstudo);
    const erro = ts.find((t) => !t.correta);
    const chute = ts.find((t) => t.correta && t.confianca === 'chute');
    const VERBO = { confusao: 'confundiu', interpretacao: 'interpretou de outro modo', desconhecimento: 'ainda não conhecia', calculo: 'errou um cálculo em', tempo: 'ficou sem tempo em' };
    const VERBO_MOTIVO = { nao_sabia: 'ainda não conhecia', atencao: 'errou por desatenção em', pegadinha: 'caiu numa pegadinha de' };
    const verbo = erro ? (VERBO[erro.causa] || VERBO_MOTIVO[erro.motivo] || 'errou') : chute ? 'acertou no chute' : null;
    let motivo;
    if (verbo) motivo = `Recomendado porque você ${verbo} “${nome}” e a revisão está prevista para ${atraso > 0 ? fmtDate(top.vence) : 'hoje'}.`;
    else motivo = `Revisão de “${nome}” prevista para ${atraso > 0 ? fmtDate(top.vence) : 'hoje'} (estudo anterior em ${fmtDate(top.ultimoEstudo)}). Recuperar da memória fortalece a retenção.`;
    opcoes.push({ tipo: 'revisao', titulo: due.length === 1 ? '1 revisão' : `${due.length} revisões`, minutos: Math.max(3, due.length * 3), motivo, href: '#/revisao' });
  }

  // Prioriza aula ou microlição já iniciada e ainda não concluída.
  const aulaAndamento = aulas.find((a) => estado.licoes[a.id]?.status === 'em_andamento' && !estado.licoes[a.id]?.concluidaEm);
  if (aulaAndamento) {
    opcoes.push({ tipo: 'licao', titulo: `Continuar: ${aulaAndamento.titulo}`, minutos: aulaAndamento.duracaoMin || 12, motivo: 'Você parou no meio desta aula. O progresso foi salvo; retome de onde parou.', href: `#/aula/${aulaAndamento.id}` });
  }

  const licAndamento = licoes.find((l) => estado.licoes[l.id]?.status === 'em_andamento' && !estado.licoes[l.id]?.concluidaEm);
  if (licAndamento) {
    opcoes.push({ tipo: 'licao', titulo: `Continuar: ${licAndamento.titulo}`, minutos: licAndamento.duracaoMin || 10, motivo: 'Você parou no meio desta microlição. O progresso foi salvo; dá para continuar da mesma etapa.', href: `#/licao/${licAndamento.id}` });
  }

  // Próxima aula completa não concluída da trilha ativa.
  const proximaAula = aulas.find((a) => !estado.licoes[a.id]?.concluidaEm && a.id !== aulaAndamento?.id);
  if (proximaAula) {
    const concluidas = aulas.filter((a) => estado.licoes[a.id]?.concluidaEm).length;
    opcoes.push({
      tipo: 'licao',
      titulo: proximaAula.titulo,
      minutos: proximaAula.duracaoMin || 12,
      motivo: concluidas === 0
        ? 'Primeira aula da sua trilha: explicação em três camadas, exercício interativo e questões comentadas.'
        : `Próxima aula da sua trilha (${concluidas} de ${aulas.length} concluídas).`,
      href: `#/aula/${proximaAula.id}`,
    });
  }

  const proximaLic = licoes
    .filter((l) => l.status === 'disponivel' && !estado.licoes[l.id]?.concluidaEm && estado.licoes[l.id]?.status !== 'em_andamento')
    .find((l) => (l.preRequisitos || []).every((p) => estado.licoes[p]?.concluidaEm));
  if (proximaLic) {
    opcoes.push({ tipo: 'licao', titulo: proximaLic.titulo, minutos: proximaLic.duracaoMin || 10, motivo: 'Próxima microlição da sequência.', href: `#/licao/${proximaLic.id}` });
  }

  // Sempre oferece minissimulado e discursiva como alternativas (ou principal quando todas as aulas acabam).
  const totalEstudo = aulas.length + licoes.length;
  const todasConcluidas = totalEstudo > 0 && aulas.every((a) => estado.licoes[a.id]?.concluidaEm) && licoes.every((l) => estado.licoes[l.id]?.concluidaEm);
  opcoes.push({ tipo: 'mini', titulo: 'Minissimulado (10 questões)', minutos: 15, motivo: 'Dez questões variadas da sua trilha, sem comentários até o fim, para testar o que já fixou.', href: '#/simulados/mini' });
  const disc = discursivas.find((d) => !(estado.discursivas || []).some((x) => x.discursiva === d.id && x.autoavaliacao)) || discursivas[0];
  if (disc) {
    opcoes.push({
      tipo: 'discursiva',
      titulo: 'Treino de redação',
      minutos: 25,
      motivo: todasConcluidas ? 'Você concluiu as aulas disponíveis. Escrever sobre o conteúdo treina a redação da prova.' : 'Pratique a prova discursiva-redação com rubrica e texto-modelo.',
      href: `#/simulados/discursiva/${disc.id}`,
    });
  }

  const disponivel = fase?.minutos ?? 60;
  const cabe = opcoes.filter((o) => o.minutos <= Math.max(disponivel, 5));
  const principal = (cabe[0] || opcoes[0]) || null;
  const alternativas = opcoes.filter((o) => o !== principal).slice(0, 3);

  return {
    principal,
    alternativas,
    metaReduzida: due.length ? { titulo: 'Meta reduzida: 1 revisão', minutos: 3, href: '#/revisao?reduzida=1' } : (principal ? { titulo: 'Meta reduzida: só a abertura da aula', minutos: 5, href: principal.href } : null),
    semConteudo: !principal,
  };
}
