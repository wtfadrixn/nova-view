# Edição e permissões

O Google Drive foi removido. Nenhuma chave de API é necessária.

## Abrir e editar

Abra arquivos pelo botão Adicionar arquivo ou Escolher arquivos. Em navegadores compatíveis, isso mantém uma referência ao arquivo para permitir salvamento autorizado. Arquivos arrastados, compartilhados e selecionados pelo seletor tradicional podem permitir apenas salvar uma cópia.

- **Excel (XLSX/XLS):** escolha uma aba e o endereço da célula, carregue o valor e aplique a alteração. Fórmulas começam com `=` e são recalculadas pelo Excel, não pelo Nova View. Macros, gráficos e formatação avançada podem não ser preservados.
- **Word (DOCX):** edição simplificada de texto. Ao aplicar, gera parágrafos novos e não preserva estilos, imagens, tabelas ou outros elementos do documento anterior. Prefira salvar uma cópia.
- **PDF:** permite acrescentar uma anotação de texto e girar uma página. Não altera o texto já existente. Anotações usam uma fonte padrão; nem todos os caracteres Unicode são aceitos. PDFs protegidos podem não permitir edição. Coordenadas são medidas na página antes da rotação.

Aplicar altera apenas a versão em memória. O marcador de alterações não salvas permanece até a gravação. Ao fechar um arquivo alterado, o app pede confirmação. O aviso ao fechar a aba depende do navegador; não há recuperação automática após encerramento forçado.

## Salvar e renomear

- **Salvar no original:** disponível quando o navegador fornece uma referência gravável. Primeiro mostra uma confirmação no app e depois solicita permissão de leitura e escrita ao navegador. O navegador pode lembrar permissões concedidas; a confirmação do app continua sendo exigida. Uma recusa não grava nada.
- Antes de sobrescrever, o app compara o conteúdo atual no dispositivo com a versão aberta. Se houver uma alteração externa, orienta a salvar uma cópia. Essa verificação não equivale a um bloqueio do arquivo contra outros programas.
- **Salvar como:** escolhe um destino ou solicita um download, conforme o navegador. No seletor nativo, escolher outro arquivo existente pode substituí-lo após a confirmação do navegador. Escolher o mesmo original é bloqueado; use o botão específico.
- **Renomear cópia:** escolhe o nome de uma nova cópia; não renomeia nem apaga o arquivo anterior no dispositivo.
- **Baixar original:** recupera os bytes originalmente abertos na sessão, antes da edição.

Não é solicitado acesso irrestrito ao dispositivo. A gravação direta usa File System Access quando disponível, em contexto seguro e mediante ação do usuário. Em navegadores sem esse recurso, use as cópias baixadas.

## Abrir com

O manifesto registra PDF, DOCX, XLSX e XLS. Após instalação, Chrome/Edge em sistemas desktop compatíveis podem associar esses formatos ao Nova View. O sistema operacional controla associação padrão e menus de escolha; a página não pode forçar “sempre” ou “apenas uma vez”. No Android, a integração disponível é compartilhar com a PWA instalada. No iPhone/iPad, use o seletor dentro do app.

Para garantir a experiência nativa “Abrir com” em todos os dispositivos Android, seria necessário um aplicativo Android com integração própria. A hospedagem na Vercel, sozinha, não fornece essa capacidade.

## Publicação

Publique toda a pasta, inclusive editing.js, design.css e vendor. O cache foi atualizado para incluir a biblioteca de edição PDF. Não é necessário servidor de dados ou Google Drive. O uso offline depende de a instalação do cache terminar com sucesso.

