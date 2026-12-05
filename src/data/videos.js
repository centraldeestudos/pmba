// Vídeos aprovados por aula: { '<id da aula>': { youtube: '<id de 11 caracteres>', titulo, canal } }.
// Só entram vídeos aprovados pela pessoa responsável.
export const VIDEOS = {};
export const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
export function videoDaAula(id) { const v = VIDEOS[id]; return v && ID_YOUTUBE.test(v.youtube) ? v : null; }
