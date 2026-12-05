// Armazenamento local por perfil. Cada perfil tem seu próprio prefixo de chaves;
// a API de um perfil nunca lê, lista ou apaga chaves de outro.
// Limite honesto: isolamento lógico no mesmo aparelho, não proteção contra quem tem acesso ao aparelho.

import { CHAVE } from '../curso.js';

const ROOT = `${CHAVE}:v1`; // cada central tem a sua (ver src/curso.js)
const ID_RE = /^[a-z0-9]{6,32}$/;

export function memoryBackend() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    keys: () => [...m.keys()],
  };
}

export function localStorageBackend(ls = globalThis.localStorage) {
  return {
    getItem: (k) => ls.getItem(k),
    setItem: (k, v) => ls.setItem(k, v),
    removeItem: (k) => ls.removeItem(k),
    keys: () => Object.keys(ls),
  };
}

function novoId() {
  const a = new Uint8Array(8);
  globalThis.crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 12);
}

export function createStore(backend) {
  const read = (k, def) => { const v = backend.getItem(k); if (v == null) return def; try { return JSON.parse(v); } catch { return def; } };
  const write = (k, v) => backend.setItem(k, JSON.stringify(v));

  function perfil(id) {
    if (!ID_RE.test(id)) throw new Error('Perfil inválido');
    const prefix = `${ROOT}:p:${id}:`;
    return {
      id,
      get: (key, def = null) => read(prefix + key, def),
      set: (key, val) => write(prefix + key, val),
      remove: (key) => backend.removeItem(prefix + key),
      keys: () => backend.keys().filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)),
      clear: () => { for (const k of backend.keys()) if (k.startsWith(prefix)) backend.removeItem(k); },
    };
  }

  return {
    perfis: () => read(`${ROOT}:perfis`, []),
    criarPerfil(nome) {
      const id = novoId();
      const lista = read(`${ROOT}:perfis`, []);
      lista.push({ id, nome: String(nome).slice(0, 40), criadoEm: new Date().toISOString() });
      write(`${ROOT}:perfis`, lista);
      return id;
    },
    removerPerfil(id) {
      perfil(id).clear();
      write(`${ROOT}:perfis`, read(`${ROOT}:perfis`, []).filter((p) => p.id !== id));
      if (read(`${ROOT}:atual`, null) === id) backend.removeItem(`${ROOT}:atual`);
    },
    renomear(id, nome) {
      write(`${ROOT}:perfis`, read(`${ROOT}:perfis`, []).map((p) => (p.id === id ? { ...p, nome: String(nome).slice(0, 40) } : p)));
    },
    atual: () => read(`${ROOT}:atual`, null),
    selecionar: (id) => write(`${ROOT}:atual`, id),
    perfil,
  };
}
