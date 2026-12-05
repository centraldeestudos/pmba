# Pedido inicial para o Antigravity (Central PMBA)

## Como começar
1. Abra o Antigravity → **Open Folder** → `CENTRAL DE ESTUDOS GERAL/CENTRAL DE ESTUDOS PMBA`.
2. O edital já está na pasta: `edital-pmba.pdf`.
3. Cole a mensagem abaixo no agente.

## Mensagem para colar

> Você vai continuar sozinho um projeto pronto: a Central de Estudos PMBA (app de estudos para concurso, HTML + JavaScript, sem build), que já está publicado em https://centraldeestudos.github.io/pmba/.
> 1. Leia o GUIA-NOVA-CENTRAL.md inteiro e siga as regras dele sempre (conteúdo "em revisão", fontes reais, nada de prova copiada, nada de cobrança ou publicidade, sem GitHub Actions).
> 2. Leia o edital-pmba.pdf, confira o cargo em src/curso.js (está "Soldado") e preencha src/data/edital.js com disciplinas, número de questões, pesos e tópicos. Troque o campo "edital" de src/curso.js por 'Matriz do edital'. Não escreva nas telas que o edital é antigo nem o ano dele (o título oficial fica só em "Sobre e fontes"). Me mostre antes de seguir.
> 3. Depois, escreva as aulas uma disciplina por vez, no formato de src/data/aulas-port-lote.js, com pelo menos 3 questões comentadas por aula. Apague os exemplos que não pertencerem ao edital.
> 4. A cada etapa: `npm test` (tudo precisa passar), `npm start` para conferir no navegador, e então publique: `npm run versao`, `git add -A`, `git commit -m "vN: o que mudou"`, `git push`.

O PDF do edital não vai para o site (*.pdf já está no .gitignore).
