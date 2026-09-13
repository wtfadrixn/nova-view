# Nova View — revisão

## O que mudou

- Leitores e conversores incluídos em `vendor/`, sem depender de CDN para abrir arquivos.
- PDF com zoom, ajuste à largura e renderização com maior nitidez.
- Correção de disputas entre aberturas assíncronas: um documento anterior não substitui o atual.
- Cancelamento de renderizações de PDF ao navegar rapidamente.
- Download do arquivo original em todos os visualizadores.
- CSV exporta a aba selecionada.
- Mensagens para formatos não suportados, arquivos vazios e arquivos acima de 50 MB na importação local.
- Cartões acessíveis por teclado, botões de remoção e avisos anunciados por leitores de tela.
- Melhor disposição dos cartões em celular e indicação do tamanho do arquivo.
- Remoção de HTML ativo e recursos externos do conteúdo convertido; imagens raster incorporadas do Word são preservadas.
- Cache limitado aos caches versionados do Nova View, correção da navegação offline com parâmetros e do redirecionamento de compartilhamento.
- Manifesto sem associação ao formato `.doc`, que não era suportado, e sem orientação fixa.

## Verificação executada

Testes com Microsoft Edge em modo automatizado: abertura de XLSX com duas abas, seleção de aba, conferência do conteúdo do CSV baixado, abertura de DOCX real, PDF de duas páginas, zoom, navegação e reabertura offline com PDF. Também foram verificados rejeição de formato inválido, remoção de arquivo, filtragem de HTML, largura em celular e ausência de erros JavaScript nos fluxos testados.

## Limites

O Google Drive continua exigindo configuração de credenciais. Instalação e compartilhamento pelo sistema operacional não foram testados em dispositivos físicos. Conversões para PDF e Word não tiveram fidelidade visual validada nesta revisão. As versões das bibliotecas do projeto original foram preservadas; incluí-las localmente não equivale a uma auditoria de suas dependências.

PDF digitalizado exige OCR, que não está incluído. A visualização Word é uma aproximação do conteúdo; links externos e estilos incorporados são removidos. Arquivos ficam em memória e precisam ser abertos novamente após recarregar a página.

## Identidade visual atualizada
Nova logo fornecida pelo usuário aplicada no cabeçalho, tela inicial, favicon e manifesto do app. A imagem original foi preservada em logo.png. Nova folha design.css com cores azul/ciano, cartões de formatos, botão central para abrir arquivos e layout responsivo. O botão de instalação permanece disponível. Ícones de aplicativos já instalados podem depender de atualização do navegador ou reinstalação para refletir a nova identidade.

