// Configuração do curso. Numa central nova, o que muda está aqui e em src/data/ (edital e conteúdo).
// Não coloque aqui nada que imite o órgão (brasão, logotipo, nome de domínio): o projeto é independente.
export const CURSO = {
  id: 'pmba',                         // curto, minúsculo, sem espaço. É o endereço (/pmba/) e a chave do progresso salvo.
  sigla: 'PMBA',                   // aparece no topo: "Curso: PMBA · cargo"
  cargo: 'Soldado',
  orgao: 'a Polícia Militar da Bahia',                   // usado no aviso "sem vínculo com ..."
  edital: 'Edital ainda não cadastrado', // rótulo curto da matriz em uso (ex.: "Edital 2025 · conferido em 10/01/2026")
  fuso: 'America/Bahia',                // fuso usado para "hoje" e para a saudação
};

// Cada central tem a própria chave no navegador: as centrais ficam no mesmo site (centraldeestudos.github.io)
// e dividem o mesmo armazenamento. Chaves diferentes impedem que o progresso de uma apague o da outra.
export const CHAVE = `cde-${CURSO.id}`;
