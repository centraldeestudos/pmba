// Vídeos aprovados por aula: { '<id da aula>': { youtube: '<id de 11 caracteres>', titulo, canal } }.
// Só entram vídeos aprovados pela pessoa responsável.
export const VIDEOS = {};
export const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
export function videoDaAula(id) { const v = VIDEOS[id]; return v && ID_YOUTUBE.test(v.youtube) ? v : null; }

// Videoaulas interativas, desenhadas pelo app (motor em logic/videoaula.js). São as mesmas da SEFAZ: '<aula daqui>': ['<lote>', '<videoaula>'].
const doLote = ([lote, id]) => async () => {
  const [{ ATOS }, { linha }, { criarCena }] = await Promise.all([import(`../videoaulas/${lote}.js`), import(`../videoaulas/linha/${id}.js`), import('../logic/cena-kit.js')]);
  return { CENA: criarCena({ aula: id, linha, ...ATOS[id] }) };
};
const CENAS = {
  'dcon-01-principios-direitos': ['const', 'const-01-direitos'],
  'dcon-02-estado-adm': ['const', 'const-05-adm-publica'],
  'dcon-03-militares-seguranca': ['const', 'const-07-seguranca'],
};
export const AULAS_COM_CENA = Object.keys(CENAS);
export const cenaDaAula = (id) => (CENAS[id] ? doLote(CENAS[id]) : null);
