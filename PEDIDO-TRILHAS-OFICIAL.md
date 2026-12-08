# Pedido: trilhas de Oficial dentro da Central PMBA

> Para a IA que continua esta central (Antigravity/Gemini, ChatGPT ou Claude). Leia antes o GUIA-NOVA-CENTRAL.md: as regras da seção 2 valem aqui também.
> Faça isto **depois** que a base de Soldado estiver de pé (edital, aulas e questões).

## A ideia

A central PMBA tem um curso base (**Soldado**) e quatro trilhas de Oficial, **dentro do mesmo app** (mesmo endereço /pmba/, mesma chave `cde-pmba`):

| Trilha | Edital (na pasta, fora do site) | Quem pode fazer | Prova objetiva |
|---|---|---|---|
| **CFO-PM** (Oficial PM) | edital-cfo-pm-bm.pdf, Quadro 03 | Ensino médio, concurso aberto | 80 questões: Português 20, Inglês 5, Ciências Humanas 20, Matemática 10, Informática 5, Direito 20; + Redação. Mínimo 60 pontos e nenhuma disciplina zerada. |
| **CFO-BM** (Oficial Bombeiro) | edital-cfo-pm-bm.pdf, Quadro 04 | Ensino médio, concurso aberto | 80 questões: Português 20, Inglês 5, Ciências Humanas e Naturais 25, Matemática 15, Informática 5, Direito 10; + Redação. Mesmo mínimo. |
| **CFOA** (Oficial Auxiliar) | edital-cfoa.pdf | **Só para quem já é praça da PMBA** (antiguidade ou avaliação de desempenho) | 80 questões: Português 15, D. Constitucional 10, Direitos Humanos 10, D. Administrativo 10, D. Penal 10, D. Penal Militar 10, História do Brasil 5, Geografia do Brasil 5, Atualidades 5; + Redação (20 pontos). Mínimo 40 nas objetivas. |
| **CFO-Saúde** (1º Tenente médico/odontólogo) | edital-cfo-saude.pdf (Instituto AOCP) | Médicos e odontólogos | 80 questões: Português 15, Legislação 10, Igualdade Racial e de Gênero 10, Conhecimentos Gerais da área médica 15, Específicos 30 (peso 2); + Discursiva. Mínimo 70. |

Confira os números no PDF antes de gravar em `src/data/` (Anexos II e III do CFO-PM/BM; Anexo II do CFOA; Anexo I da Saúde).
**Não escreva "edital antigo" nem o ano nas telas** (o título oficial com o ano fica só em "Sobre e fontes").

## Reaproveitar a base de Soldado

- Cada tópico do edital de Oficial aponta para a aula de Soldado que já cobre o assunto (Português, Direito, História, Geografia, Informática…). Só escreva aula nova para o que falta (Inglês, Matemática do nível CFO, Ciências Naturais do BM, Direito Penal Militar, Igualdade Racial e de Gênero, Legislação da Saúde).
- Na Saúde, cubra **só a parte comum** (Português, Legislação, Igualdade, Conhecimentos Gerais). Os Conhecimentos Específicos de cada especialidade ficam fora por enquanto; o app avisa isso com clareza.
- Estrutura sugerida: `src/data/trilhas.js` com `{ id: 'cfo-pm' | 'cfo-bm' | 'cfoa' | 'cfo-saude', nome, edital, disciplinas: [{ id, nome, questoes, peso, topicos: [...] }] }`, cada tópico com `aulas: ['id-da-aula-de-soldado']` ou a aula nova. O plano de estudos, os simulados e o ciclo usam a trilha escolhida no perfil.

## Como o aluno chega a uma trilha de Oficial

1. **Pelo caminho do Soldado (com bônus):** quando o aluno conclui **50% do conteúdo de Soldado** (etapas concluídas de verdade, sem contar visualização), abre o **Desafio Oficial**: um simulado difícil de 20 questões das disciplinas em comum. Acertou 70% ou mais: ganha o **bônus de desconto** para a trilha de Oficial. Pode refazer depois de 3 dias.
2. **Direto (sem bônus):** no menu "Trilhas de Oficial", o aluno escolhe CFO-PM, CFO-BM, CFOA ou Saúde e entra direto, mas **sem o bônus**.
3. No **CFOA**, mostrar antes de entrar: "Este processo é só para quem já é praça da PMBA."

## Enquanto a cobrança estiver DESLIGADA (agora)

- **Não há cobrança nem bloqueio.** As trilhas abrem para todos; o Desafio aparece e, se o aluno passar, a tela diz "Você conquistou o bônus de Oficial. Ele vale quando os planos pagos começarem."
- O bônus fica salvo **só como lembrança no aparelho** (`bonusOficial: { data, nota }`). **Não é um cupom válido**: qualquer pessoa pode mexer no armazenamento do navegador. Quando houver login e pagamento, o cupom de verdade será emitido e conferido **no servidor**, nunca no app.
- Nada de preço, Pix ou cartão nas telas até a pessoa responsável aprovar.

## Regras de sempre

- Conteúdo novo entra "em revisão" (`validacaoHumana: null`), com fontes reais (lei no Planalto/Legislação estadual da Bahia, com data de consulta).
- XP e estrelas só por acertos. Nada de "chance de aprovação".
- Sem brasão, logotipo ou cores oficiais da PM/BM.
- Rodapé: "Copyright © 2026. by Klogan Labs." (o nome da empresa só no rodapé e na Privacidade).
- Antes de publicar: `npm test`, `npm run versao`, commit e `git push`.
