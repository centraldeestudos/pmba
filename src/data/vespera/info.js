// Resumo de véspera — INFO. Montado a partir das aulas e questões do app. Em revisão.
export const VESPERA_INFO = {
  "INFO-01": {
    "cai": [
      "A pegadinha favorita de bancas: `=SOMA(A1:A3)` soma 3 células; `=SOMA(A1;A3)` soma apenas 2!",
      "No Word em português, `Ctrl+B` salva e `Ctrl+N` aplica negrito; no LibreOffice Writer, `Ctrl+S` salva e `Ctrl+B` aplica negrito.",
      "O símbolo `$` em planilhas trava linha/coluna, não indica moeda.",
      "**Equivalências e extensões padrão:** Word (`.docx`) ↔ **LibreOffice Writer** (`.odt`); Excel (`.xlsx`) ↔ **LibreOffice Calc** (`.ods`); PowerPoint (`.pptx`) ↔ **LibreOffice Impress** (`.odp`).",
      "**Planilhas (Excel e Calc):** fórmulas começam com `=`. Operador `:` indica **intervalo contínuo** (`A1:A5` = de A1 até A5); `;` indica **células separadas** (`A1;A5` = apenas A1 e A5).",
      "**Funções clássicas:** `SOMA`, `MÉDIA`, `MÁXIMO`, `MÍNIMO`, `SE(teste; verdadeiro; falso)` e `CONT.SE`.",
      "**Referência relativa × absoluta:** `A1` é relativa (muda ao copiar a fórmula para outra linha/coluna). `$B$1` é **absoluta** (o cifrão `$` trava coluna e linha). `$B1` ou `B$1` são mistas.",
      "**Apresentações (PowerPoint / Impress):** `F5` inicia a apresentação do início; `Shift+F5` inicia do slide atual; `Esc` encerra."
    ],
    "numeros": [
      "Word (.docx) ↔ Writer (.odt); Excel (.xlsx) ↔ Calc (.ods); PowerPoint (.pptx) ↔ Impress (.odp).",
      "Intervalo: \":\" (até) × \";\" (e).",
      "Cifrão ($): fixa coluna/linha na cópia de fórmulas.",
      "F5: inicia apresentação do 1º slide (PowerPoint e Impress)."
    ],
    "pegadinhas": [
      "**Erro comum:** confundir \":\" com \";\" em fórmulas de planilha. **Certo:** \":\" inclui tudo no meio; \";\" pega só as células listadas.",
      "**Erro comum:** achar que Ctrl+S salva no Word em português. **Certo:** No Word PT-BR, Salvar é Ctrl+B (Ctrl+S sublinha); no Writer, Ctrl+S salva.",
      "**Erro comum:** achar que \"$\" na fórmula formata em reais. **Certo:** Na fórmula, \"$\" trava a referência da célula.",
      "**Alternativa errada:** \"Calc (.odt), Writer (.ods) e Base (.odp)\". Trocou Writer e Calc, e Base é banco de dados."
    ],
    "base": [
      "Suporte Microsoft — Atalhos e aplicativos Office / Windows — Atalhos do Windows e do Microsoft Office (Word, Excel, PowerPoint); referências absolutas e relativas em planilhas.",
      "Documentação Oficial do LibreOffice — LibreOffice Writer, Calc e Impress; formatos ODF (.odt, .ods, .odp) e atalhos."
    ]
  },
  "INFO-02": {
    "cai": [
      "`Shift + Delete` = exclusão direta sem Lixeira.",
      "`Win + L` bloqueia o computador; `Win + E` abre o Explorador; `Win + D` exibe a Área de Trabalho.",
      "Linux diferencia maiúsculas/minúsculas (`A.txt` ≠ `a.txt`); Windows não.",
      "**Windows 7/10:** sistema proprietário da Microsoft, organizado em unidades (`C:`, `D:`), Área de Trabalho, Barra de Tarefas, Menu Iniciar e Explorador de Arquivos.",
      "**Linux:** sistema de código aberto (software livre, núcleo *kernel* Linux), multiusuário e multitarefa; sua estrutura de diretórios parte de uma única raiz (`/`) e diferencia maiúsculas de minúsculas (*case-sensitive*: `Doc.txt` ≠ `doc.txt`).",
      "**Lixeira no Windows:** arquivos apagados com `Delete` no disco local vão para a Lixeira (podem ser restaurados); com `Shift + Delete`, são excluídos **sem passar pela Lixeira**. Arquivos apagados de **pendrive/rede** também não vão para a Lixeira.",
      "**Nomes de arquivos no Windows:** não podem conter os 9 caracteres reservados: ` / : * ? \" < > |`. O Windows não diferencia maiúsculas de minúsculas no nome do arquivo.",
      "Assinale a alternativa que apresenta um nome de arquivo INVÁLIDO no sistema operacional Windows: **ocorrencia:01.txt**."
    ],
    "numeros": [
      "Caracteres proibidos em nomes no Windows: \\ / : * ? \" < > |.",
      "Shift + Delete: exclui sem enviar à Lixeira.",
      "Linux: código aberto, raiz \"/\", case-sensitive."
    ],
    "pegadinhas": [
      "**Erro comum:** achar que arquivo apagado de pendrive vai para a Lixeira. **Certo:** No Windows, exclusão em mídia removível (pendrive) não vai para a Lixeira.",
      "**Erro comum:** achar que Ctrl+Alt+Del abre direto o Gerenciador de Tarefas no Windows 10. **Certo:** Abre uma tela de opções; quem abre direto é Ctrl+Shift+Esc.",
      "**Erro comum:** esquecer que o Linux diferencia maiúsculas de minúsculas. **Certo:** No Linux, \"Foto.jpg\" e \"foto.jpg\" podem existir na mesma pasta.",
      "**Alternativa errada:** \"apenas a tecla Delete\". No disco local, Delete envia o arquivo para a Lixeira."
    ],
    "base": [
      "Suporte Microsoft — Atalhos e aplicativos Office / Windows — Atalhos do Windows e do Microsoft Office (Word, Excel, PowerPoint); referências absolutas e relativas em planilhas.",
      "Wikipédia em português — “Microsoft Windows” — Estrutura de arquivos, Lixeira e atalhos."
    ]
  },
  "INFO-03": {
    "cai": [
      "Mnemônico de e-mail: **S**MTP = **S**ua Mensagem Tá Partindo (envio); POP3/IMAP = recebimento.",
      "Intranet usa a **mesma tecnologia/protocolos** da Internet, mudando o acesso (restrito).",
      "Quem está em `Cco` vê os destinatários de `Para` e `Cc`, mas ninguém vê quem está em `Cco`.",
      "**Internet:** rede pública mundial baseada em TCP/IP. **Intranet:** rede **privada** de uma organização que usa os mesmos protocolos da Internet (HTTP, TCP/IP), restrita a usuários autorizados. **Extranet:** extensão controlada da intranet para parceiros externos.",
      "**Correio eletrônico:** `Para` (destinatário principal), `Cc` (Com Cópia — todos veem), **`Cco` (Com Cópia Oculta** — esconde os endereços dos demais destinatários). Protocolos: **SMTP** (envio), **POP3** (baixa e geralmente remove do servidor) e **IMAP** (sincroniza mantendo no servidor).",
      "**Computação em nuvem:** acesso sob demanda via internet a armazenamento, servidores e aplicativos, sem precisar instalar tudo localmente (ex.: Google Drive, OneDrive, iCloud).",
      "**Web e segurança:** `HTTP` (transferência de páginas sem criptografia) × **`HTTPS`** (com criptografia TLS/SSL, cadeado no navegador). `DNS` traduz nomes de domínio (`gov.br`) em endereços IP."
    ],
    "numeros": [
      "Intranet: rede corporativa privada com protocolos da Internet.",
      "SMTP: envio de e-mail; POP3/IMAP: recebimento de e-mail.",
      "Cco: oculta endereços dos demais destinatários."
    ],
    "pegadinhas": [
      "**Erro comum:** achar que a intranet usa protocolos diferentes da Internet. **Certo:** Usa os mesmos protocolos (TCP/IP, HTTP/HTTPS); a diferença é o acesso restrito.",
      "**Erro comum:** confundir SMTP (envio) com POP3/IMAP (recebimento). **Certo:** SMTP só envia; POP3 e IMAP recebem.",
      "**Erro comum:** achar que HTTPS garante que o site é honesto. **Certo:** HTTPS garante criptografia na conexão, não a idoneidade do dono do site.",
      "**Alternativa errada:** \"IaaS (Infraestrutura como Serviço)\". IaaS fornece máquinas virtuais, redes e armazenamento bruto."
    ],
    "base": [
      "Wikipédia em português — “Intranet” — Conceito, uso dos protocolos TCP/IP e distinção em relação à Internet e extranet.",
      "Wikipédia em português — “Correio eletrônico” — Campos Para, Cc, Cco; protocolos SMTP, POP3 e IMAP."
    ]
  }
};
