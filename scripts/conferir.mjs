// Conferência antes de publicar. Uso:
//   npm run conferir                     testa uma cópia limpa do que está no commit (é o que vai para o ar)
//   npm run conferir -- --online <url>   abre o site publicado e testa as telas
//   node scripts/conferir.mjs --instalar liga a trava: "git push" só passa se a conferência passar
// Abre um Chrome sem janela, com perfil temporário: não mexe no progresso de ninguém.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, chmodSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:net';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const APP = existsSync(join(RAIZ, 'sefaz/src/app.js')) ? 'sefaz/' : '';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8' });
const problemas = []; const falta = (m) => { problemas.push(m); console.log(`  ✗ ${m}`); };
const args = process.argv.slice(2);

if (args[0] === '--instalar') {
  mkdirSync(join(RAIZ, '.githooks'), { recursive: true });
  const h = join(RAIZ, '.githooks/pre-push');
  writeFileSync(h, '#!/bin/sh\n# Trava de publicação: só envia se a conferência passar.\nunset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE\ncd "$(dirname "$0")/.." && exec node scripts/conferir.mjs\n'); chmodSync(h, 0o755);
  git('config', 'core.hooksPath', '.githooks'); console.log('Trava ligada: todo "git push" passa pela conferência.'); process.exit(0);
}

const portaLivre = () => new Promise((ok) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });
const CHROMES = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);

async function telas(url, { online = false } = {}) {
  const chrome = CHROMES.find((c) => existsSync(c));
  if (!chrome) return falta('Não achei o Google Chrome para testar as telas.');
  const perfil = mkdtempSync(join(tmpdir(), 'conferir-chrome-')); const porta = await portaLivre();
  const p = spawn(chrome, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 60 && !t; i += 1) { await espera(250); t = await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json()).catch(() => null); }
    if (!t) return falta('O Chrome não abriu.');
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let n = 0; const pend = {}; const erros = []; const envios = []; const origem = new URL(url).origin; let rota = '';
    const cmd = (method, params = {}) => new Promise((r) => { n += 1; pend[n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (pend[m.id]) { pend[m.id](m.result ?? { erro: m.error }); delete pend[m.id]; return; }
      if (m.method === 'Runtime.exceptionThrown') erros.push(`${rota}: ${(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 220)}`);
      if (m.method === 'Network.responseReceived' && m.params.response.url.startsWith(origem) && m.params.response.status >= 400) erros.push(`${rota}: arquivo não encontrado ${m.params.response.url}`);
      // Nada sai do computador durante o teste: formulário e contagem são respondidos aqui.
      if (m.method === 'Fetch.requestPaused') { if (m.params.request.url.includes('formResponse')) envios.push(m.params.request.postData || ''); cmd('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200, body: '' }); }
    };
    const ev = async (x) => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300)); return r.result?.value; };
    const ate = async (x, ms = 15000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await ev(x).catch(() => false)) return true; await espera(80); } return false; };
    await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Network.enable');
    await cmd('Fetch.enable', { patterns: [{ urlPattern: '*docs.google.com/forms*' }, { urlPattern: '*goatcounter.com*' }, { urlPattern: '*gc.zgo.at*' }] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    rota = 'abertura'; const a0 = Date.now(); await cmd('Page.navigate', { url });
    if (!await ate(`!!document.getElementById('nome')`, 25000)) { falta(`O app não abriu. ${erros.join(' | ')}`); return; }
    console.log(`  Abriu em ${((Date.now() - a0) / 1000).toFixed(1)} s`);
    await ev(`(()=>{const n=document.getElementById('nome');n.value='Teste';n.dispatchEvent(new Event('input',{bubbles:true}));[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Começar').click()})()`);
    await espera(400);
    for (let k = 0; k < 20; k += 1) { const f = await ev(`(()=>{if(!location.hash.includes('boas'))return true;const ks=new Set([...document.querySelectorAll('[data-act=bvEscolha]')].map(b=>b.dataset.k));for(const k of ks){const g=()=>[...document.querySelectorAll('[data-act=bvEscolha]')].filter(b=>b.dataset.k===k);if(!g().some(b=>b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-checked')==='true'))g()[0].click()}document.querySelector('[data-act=bvFim],[data-act=bvSeguir]')?.click();return false})()`); if (f) break; await espera(150); }
    if (!await ate(`!location.hash.includes('boas')`, 2000)) falta('Não passei das boas-vindas.');

    // Segue os links do próprio app e abre cada tela uma vez.
    const todas = online ? [] : await ev(`import('./src/data/aulas.js').then(m=>m.AULAS.flatMap(a=>['#/aula/'+a.id,...(a.topico?['#/vespera/'+a.topico]:[])]))`);
    const fila = [...new Set(['#/hoje', ...todas])]; const vistas = new Set(fila); let abertas = 0; const inicio = Date.now(); let lenta = ['', 0];
    while (fila.length) {
      rota = fila.shift(); const a = Date.now();
      const r = await ev(`(async()=>{const alvo=${JSON.stringify(rota)};document.querySelectorAll('dialog').forEach(d=>d.remove());if(location.hash!==alvo){const p=new Promise(r=>addEventListener('hashchange',r,{once:true}));location.hash=alvo;await Promise.race([p,new Promise(r=>setTimeout(r,1500))])}await new Promise(r=>setTimeout(r,0));const m=document.getElementById('main');return{ruim:/Algo deu errado/.test(m.querySelector('h1')?.textContent||'')?m.innerText.slice(0,240):'',vazia:m.innerText.trim().length<20,larga:document.documentElement.scrollWidth>innerWidth+2,lixo:(m.innerText.match(/\\bundefined\\b|\\[object Object\\]|\\bNaN\\b/)||[])[0]||'',links:[...document.querySelectorAll('a[href^="#/"]')].map(x=>x.getAttribute('href'))}})()`);
      abertas += 1; const ms = Date.now() - a; if (ms > lenta[1]) lenta = [rota, ms];
      if (r.ruim) falta(`Tela quebrada ${rota}: ${r.ruim.replace(/\s+/g, ' ')}`);
      else if (r.vazia) falta(`Tela vazia ${rota}`);
      if (r.larga) falta(`Tela passa da largura do celular: ${rota}`);
      if (r.lixo && !/^#\/(aula|banco|busca)/.test(rota)) falta(`Texto "${r.lixo}" aparece em ${rota}`);
      for (const l of r.links) if (!vistas.has(l) && vistas.size < (online ? 60 : 900)) { vistas.add(l); fila.push(l); }
    }
    console.log(`  ${abertas} telas abertas em ${((Date.now() - inicio) / 1000).toFixed(0)} s (a mais lenta: ${lenta[0]}, ${lenta[1]} ms)`);

    // Responde uma questão e testa o "Reportar erro".
    rota = 'responder questão';
    const comQuestao = [...vistas].filter((l) => l.startsWith('#/aula/')).slice(0, 3); let fez = false;
    for (const l of comQuestao) {
      await ev(`location.hash=${JSON.stringify(l)}`); await espera(300);
      if (!await ev(`!!document.querySelector('form[data-form=responder]')`)) continue;
      fez = true;
      await ev(`(()=>{const f=document.querySelector('form[data-form=responder]');f.querySelector('[name=alt]').checked=true;f.querySelector('[name=conf]').checked=true;f.requestSubmit()})()`);
      if (!await ate(`!!document.querySelector('.alts-review')`, 4000)) falta('Respondi uma questão e a correção não apareceu.');
      await ev(`document.querySelector('.alts-review').closest('section').querySelector('[data-reportar]').click()`);
      await ev(`(()=>{const d=document.getElementById('reportar');d.querySelector('[type=submit]').click();if(!d.querySelector('[data-erro=tipo]').textContent)throw new Error('aceitou aviso sem tipo');d.querySelector('[value=gabarito]').checked=true;d.querySelector('textarea').value='teste';d.querySelector('[type=submit]').click()})()`);
      if (!await ate(`/obrigado/i.test(document.getElementById('reportar')?.innerText||'')`, 4000) || !envios.length) falta('O "Reportar erro" não enviou.');
      break;
    }
    if (!fez && comQuestao.length) falta('Não achei questão para responder nas primeiras aulas.');

    // Offline: o app precisa abrir sem internet.
    rota = 'offline';
    if (await ate(`(async()=>!!(await navigator.serviceWorker?.getRegistration())?.active)()`, 25000)) {
      await espera(800); await cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
      const antes = erros.length; await cmd('Page.navigate', { url: `${url}#/hoje` }); await cmd('Page.reload');
      await espera(500); if (!await ate(`!document.querySelector('.loading')&&document.getElementById('main').innerText.length>100`, 12000)) falta('Sem internet, o app não abriu.');
      erros.length = antes; // fontes e contagem falham sem internet: é esperado
    } else falta('O modo sem internet não ligou.');
    [...new Set(erros)].slice(0, 20).forEach((x) => falta(`Erro em ${x}`));
  } catch (e) { falta(`O teste das telas parou: ${e.message}`); } finally { p.kill(); await espera(600); rmSync(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); }
}

async function quantidade(base) {
  const cfg = JSON.parse(readFileSync(join(base, 'scripts/conferir.json'), 'utf8')); const por = {};
  const app = readFileSync(join(base, APP, 'src/app.js'), 'utf8'); const mod = (f) => import(pathToFileURL(join(base, APP, 'src/data', f)));
  const { DISCIPLINAS } = await mod(APP ? 'edital-2022.js' : 'edital.js');
  const listas = [...app.matchAll(/^import \{([^}]*)\} from '\.\/data\/([^']+)'/gm)]; const ids = new Set();
  for (const [, nomes, f] of listas) { const m = await mod(f); for (const nome of nomes.split(',').map((x) => x.trim().split(' ')[0])) if (/^QUESTOES/.test(nome) || nome === 'LOTES_EXTRA') for (const q of [m[nome]].flat(3).flatMap((x) => x?.questoes || [x])) if (q?.id && q.disciplina && !ids.has(q.id)) { ids.add(q.id); por[q.disciplina] = (por[q.disciplina] || 0) + 1; } }
  for (const d of DISCIPLINAS) { const min = cfg.excecoes?.[d.id] ?? cfg.minimoPorMateria; if ((por[d.id] || 0) < min) falta(`${d.nome}: ${por[d.id] || 0} questões; o mínimo é ${min}.`); }
  console.log(`  ${ids.size} questões; menor matéria: ${Math.min(...DISCIPLINAS.map((d) => por[d.id] || 0))}`);
}

if (args[0] === '--online') { console.log('Site publicado'); await telas(args[1], { online: true }); } else {
  const sujo = git('status', '--porcelain').trim(); if (sujo) console.log(`  Aviso: há mudanças fora do commit, que não vão para o ar:\n${sujo.split('\n').slice(0, 8).join('\n')}`);
  const dir = mkdtempSync(join(tmpdir(), 'conferir-')); let serv;
  try {
    execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(RAIZ).href, join(dir, 'c')]); const c = join(dir, 'c');
    console.log('1. Testes na cópia limpa'); try { execFileSync('npm', ['test'], { cwd: c, encoding: 'utf8', stdio: 'pipe' }); console.log('  ok'); } catch (e) { falta(`npm test falhou:\n${String(e.stdout).split('\n').filter((l) => /✖|Error/.test(l)).slice(0, 12).join('\n')}`); }
    console.log('2. Quantidade de questões'); await quantidade(c);
    console.log('3. Telas, celular, offline e "Reportar erro"'); const porta = await portaLivre();
    serv = spawn('node', ['server.mjs'], { cwd: c, env: { ...process.env, PORT: String(porta) }, stdio: 'ignore' }); await espera(500);
    await telas(`http://localhost:${porta}/${APP}`);
  } catch (e) { falta(`A conferência parou: ${e.message}`); } finally { serv?.kill(); rmSync(dir, { recursive: true, force: true }); }
}
console.log(problemas.length ? `\nNÃO PUBLIQUE: ${problemas.length} problema(s).` : '\nTudo certo.');
process.exit(problemas.length ? 1 : 0);
