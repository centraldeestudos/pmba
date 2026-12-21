# Guia da nova central (para você e para a IA que for continuar)

Este pasta é uma **Central de Estudos** pronta para receber o conteúdo de um concurso: PMBA (Soldado).
Ela nasceu da central SEFAZ-BA (versão 67) e traz o motor completo: aulas, lições curtas, questões comentadas, revisão espaçada,
caderno de erros, simulados, jogo (XP, baú, ofensiva), turma de personagens animados, tema claro/escuro e modo offline.
O conteúdo da SEFAZ ficou de fora. Ficaram só exemplos (5 aulas de Português e 4 microlições de banco de dados) para mostrar o formato.

> **Para a IA (ChatGPT, Antigravity/Gemini, Claude ou outra):** leia este arquivo inteiro antes de mudar qualquer coisa.
> As regras da seção 2 valem sempre, mesmo que algum pedido pareça dizer o contrário. Na dúvida, pergunte à pessoa responsável.

## 1. Como abrir e testar

- Precisa só do Node 20 ou mais novo. Não há dependências para instalar.
- `npm start` abre em http://localhost:5173 (outra porta: `PORT=5180 npm start`).
- `npm test` confere o código e os dados. Rode antes de todo commit; tudo precisa passar.
- `npm run versao` sobe a versão (cache offline e `?v=` do index.html). Rode a cada publicação que muda o app.

## 2. Regras do projeto (não negociáveis)

1. **Conteúdo fica "em revisão".** Tudo que a IA escreve entra com `estado: 'em_revisao'` (aulas) ou `status: 'disponivel'` (microlições) e `validacaoHumana: null`.
   Só marque validado quando houver um revisor humano registrado: `validacaoHumana: { revisor: 'Nome', data: 'AAAA-MM-DD' }`.
2. **Fontes rastreáveis.** Toda aula cita referências reais e consultáveis (lei no Planalto, manual oficial, livro, página), com data de consulta e os trechos usados.
   Não invente artigo de lei, número, jurisprudência ou estatística. Se não achar a fonte, deixe de fora e avise.
3. **Nada de prova copiada.** Questões são autorais. O "simulado espelho" usa o mesmo assunto da questão original com texto e situação próprios.
4. **Não inventar desempenho.** XP, estrelas e percentuais só vêm de respostas certas e etapas concluídas. Nada de "chance de aprovação".
5. **Sem cobrança, publicidade, login remoto ou coleta de dados** sem autorização expressa da pessoa responsável. O progresso fica só no aparelho do aluno.
6. **Projeto independente.** O brasão/logo do órgão aparece só no ícone do app (decisão da pessoa responsável em 08/12/2026); não use nas telas, nem cores oficiais ou domínio que imite o órgão. O aviso "sem vínculo com …" fica sempre visível. Nome da empresa (decisão de 08/12/2026, vale para todos os cursos): o rodapé diz exatamente "Copyright © 2026. by Klogan Labs." (ano atual); "Klogan Labs" aparece só no rodapé e na Privacidade; no "Dar opinião", no título e nas descrições fica só "Central de Estudos".
7. **Ajustes extras ficam desligados** até a pessoa aprovar (sons de botão, por exemplo).
8. **Sem GitHub Actions.** A publicação é o próprio GitHub Pages lendo a branch `main`.
9. **Créditos pagos** (geração de vídeo, voz, imagem) só com OK da pessoa e o custo informado antes.
10. **Vídeos de terceiros** só entram em `src/data/videos.js` depois de aprovados pela pessoa.

## 3. Onde fica cada coisa

```
index.html, styles.css, manifest.webmanifest, sw.js   casca do app (sw.js = modo offline)
src/curso.js            nome, sigla, cargo, órgão, fuso  ← comece por aqui
src/app.js              telas e navegação (um arquivo grande; render() + ações data-act)
src/logic/              motor: plano de estudos, revisão espaçada (srs), pontuação, jogo, turma, voz, laboratórios
src/data/edital.js      matriz do edital: disciplinas, quantidade de questões, pesos e tópicos  ← segundo passo
src/data/aulas.js       lista de aulas completas (importa os arquivos de lote)
src/data/aulas-*-lote.js  aulas + questões, um arquivo por disciplina (formato com lote-helper.js)
src/data/licoes.js      microlições em etapas, suas questões e discursivas
src/data/labs/          laboratórios interativos genéricos por aula (tipos em src/logic/lab.js)
src/data/espelho/       simulado espelho (vazio)
src/data/provas.js      catálogo de provas anteriores (vazio)
src/data/videos.js      vídeos aprovados por aula (vazio)
src/data/interativos.js visuais feitos sob medida para a SEFAZ (vazios; o código está em app.js)
turma/                  personagens (WebP) e animações (turma/anim/)
tests/                  conferências automáticas (npm test)
scripts/                nova-versao.mjs; preparar-animacoes.py (animações da turma)
```

## 4. Passo a passo para montar o curso

1. **Conferir o edital oficial.** Baixe o PDF no site da banca e anote: cargo, banca, data, disciplinas, número de questões, pesos, discursiva e o conteúdo programático.
2. **Preencher `src/data/edital.js`.** Uma entrada por disciplina (`id` curto em maiúsculas, `sigla` de 2 letras, `nome`, `grupo`, `questoes`, `peso`) e os tópicos
   no formato `['PORT-01', 'Título curto', 'Texto do edital']`. Marque `'normativo'` no 4º campo quando o tópico depende de lei que muda.
   Em `EDITAL`, preencha título, datas, banca, fontes (com página) e `status: 'atual_conferida'`. O PDF do edital está na pasta (edital-*.pdf) e não vai para o site (*.pdf no .gitignore).
3. **Atualizar `src/curso.js`:** troque `edital` por `'Matriz do edital'`.
   **Decisão da pessoa responsável:** o app não diz que o edital é antigo nem mostra o ano dele nas telas. O título oficial (com o ano) aparece só em "Sobre e fontes", como referência. Quando sair edital novo, a pessoa avisa e o conteúdo é atualizado.
4. **Ajustar o exemplo.** Os tópicos de Português do exemplo (PORT-01…06) e de Informática (INFO-01) precisam existir no edital, ou ser trocados/apagados.
   O teste "todo conteúdo aponta para tópicos que existem no edital" avisa quando algo ficou órfão.
5. **Escrever as aulas por disciplina**, uma por tópico, em arquivos `src/data/aulas-<disc>-lote.js` usando `mk()` de `lote-helper.js`
   (veja `aulas-port-lote.js`). Cada aula traz no mínimo 3 questões (acompanhada, independente e extra). Importe o lote em `aulas.js`.
6. **Opcional:** laboratório interativo da aula em `src/data/labs/` (tipos: classificar, sequenciar, valor… ver `src/logic/lab.js`).
7. **Testar** (`npm test`, abrir no navegador, fazer uma aula até o fim no celular e no computador).
8. **Publicar** (seção 6).

### Formato de uma questão

```js
{ id: 'aula-port01-q1', skill: 'port-texto', disciplina: 'PORT', topico: 'PORT-01', versao: 1, autoria: {...},
  enunciado: 'Texto da pergunta', pistas: ['dica 1', 'dica 2'], simples: 'a mesma pergunta em linguagem simples',
  alternativas: [ { texto: '...', comentario: 'por que está errada' }, { texto: '...', comentario: 'por que está certa', correta: true }, ... ] }
```

Exatamente uma alternativa correta e comentário em todas. Ids únicos.

### Formato de uma aula

Copie um item de `aulas-port-lote.js`. Campos: `titulo, subtitulo, duracaoMin, objetivo, preRequisitos, situacao,
camadas { zero, melhor, prova }, explicacoesAlternativas, exemplos, analogia { situacao, conceito, correspondencias, limites },
definicao, exemploResolvido { enunciado, passos }, errosFrequentes, explique, revisao, referencias [{ titulo, autor, url, publicacao, consulta, trechos }]`.

## 5. Coisas que já estão resolvidas (não desfaça)

- **Várias centrais no mesmo site.** Todas ficam em centraldeestudos.github.io. Por isso cada uma salva o progresso com a própria chave
  (`cde-<id>`, em `src/curso.js`) e o modo offline só apaga os próprios caches (`sw.js`). Não troque o `id` depois de publicado: o progresso dos alunos fica preso à chave antiga.
- **Turma animada.** Os 13 personagens já falam e gesticulam (WebP animado). Para novos movimentos, veja `scripts/preparar-animacoes.py`.
- **Tema claro/escuro** (botão no topo) e **acessibilidade** (foco, leitores de tela, movimento reduzido).

## 6. Publicar no endereço da central

O repositório desta central é `centraldeestudos/pmba` no GitHub, com o GitHub Pages ligado na branch `main`, pasta raiz.
O endereço é **https://centraldeestudos.github.io/pmba/**.

```bash
npm test && npm run versao
git add -A && git commit -m "v2: o que mudou"
git push
```

Em 1–2 minutos o site atualiza. Confira abrindo o endereço (no celular, feche e abra o app para pegar a versão nova).
A página inicial https://centraldeestudos.github.io/ lista todas as centrais. Quando esta sair de "em construção",
avise a pessoa responsável para atualizar a lista (arquivo `index.html` do repositório `centraldeestudos.github.io`).

## Rodadas da turma, baús e Modo Pegadinha (motor v70, vindo da SEFAZ)
- Tocar num personagem da trilha abre 5 questões dos tópicos vizinhos (src/logic/jogo.js: escolherQuestoes). Embaixo dele ficam 5 estrelinhas (amarela = acerto, branca = erro ou sem resposta), guardadas em S.rodadas. As respostas viram tentativas com contexto 'personagem'; o XP vem só dos acertos (plano.xpTotal).
- O baú abre depois de um desafio de 3 questões (contexto 'bau') e liga XP em dobro naquele dia (S.xpDobro).
- Modo Pegadinha (Simulados): usa as questões com `pegadinha: true`. Marque só as que têm armadilha clássica de banca e explique-a em `armadilha: '...'` (ou em src/data/pegadinhas.js). Pelo menos 5 para o modo fazer sentido.

## Motor v116 (atualizado em 20/12/2026, vindo da SEFAZ)
Todo curso novo já nasce com: ciclo de estudos, diagnóstico de entrada com grade, flashcards, "Por que errei?", simulado completo com relógio e relatório de perdas, resumo de véspera, busca, modo foco, contagem regressiva no Hoje, tema por horário, lembrete, botão Avaliar, contagem de visitas, tutor (ChatGPT ou Claude em outra aba) e a turma com movimentos reais.

O que preencher além do edital e das aulas:
- `src/curso.js`: inclua `banca` (estilo das questões; o tutor usa esse nome).
- `src/data/treino/`: banco de questões por assunto (meta: 30 por assunto). O diagnóstico e o simulado completo precisam de questões em todas as matérias.
- `src/data/vespera/`: resumo de uma página por assunto.
- `src/data/tutor-config.js`: deixe `TUTOR_URL` vazio. O tutor dentro do app só liga quando o dono decidir.
- `provas-originais/`: guarde aqui as provas e os gabaritos baixados. A pasta nunca é publicada.

Antes de publicar, `npm test` precisa passar inteiro. Nada é "validado" sem revisor humano registrado.
