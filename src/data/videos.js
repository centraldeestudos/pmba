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
  'port-01-texto': ['port', 'port-01-texto'],
  'port-02-semantica': ['port', 'port-02-semantica'],
  'port-03-morfologia': ['port', 'port-03-morfologia'],
  'port-04-sintaxe': ['port', 'port-04-sintaxe'],
  'port-05-ortografia-crase': ['port', 'port-05-crase'],
  'port-06-reescrita': ['port', 'port-06-reescrita'],
  'mat-01-conjuntos-seq': ['rlm', 'rlm-06-sequencias'],
  'mat-04-combinatoria-prob': ['rlm', 'rlm-08-contagem'],
  'mat-05-geom-trig': ['rlm', 'rlm-09-geometria'],
  'dadm-01-adm-principios': ['adm', 'adm-01-fundamentos'],
  'dadm-02-poderes-deveres': ['adm', 'adm-05-poderes'],
  'cfoa-dadm-atos': ['adm', 'adm-06-ato'],
  'igua-01-estatuto-const': ['igual', 'igual-03-estatuto'],
  'igua-02-racismo-convencoes': ['igual', 'igual-04-crimes'],
  'igua-03-genero-maria-penha': ['igual', 'igual-07-maria-da-penha'],
};
export const AULAS_COM_CENA = Object.keys(CENAS);
export const cenaDaAula = (id) => (CENAS[id] ? doLote(CENAS[id]) : null);
