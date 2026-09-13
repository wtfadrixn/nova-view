# Nova View — visualizador e editor local

## Começar

Extraia o pacote inteiro e execute start.bat no Windows ou start.sh no macOS/Linux. É necessário Python 3 ou Node.js. Abra http://localhost:5583. Para acesso pelo celular e instalação, publique a pasta completa em hospedagem HTTPS, como Vercel.

## Recursos

- Visualização e conversão de PDF, DOCX, XLSX e XLS.
- Edição de células no Excel, edição simplificada de texto Word e anotações/rotação de PDF.
- Salvar no original com confirmação e permissão nos navegadores compatíveis.
- Salvar como e renomear uma cópia nos demais casos.
- Nova logo, layout responsivo e botão de instalação.
- Processamento local; integração Google Drive removida. Nenhuma API Google é necessária.

Leia EDICAO-E-PERMISSOES.md antes de editar documentos importantes: edição Word não preserva o layout, imagens ou tabelas; recursos avançados do Excel também podem ser perdidos. O PDF permite anotações, não edição do texto existente.

## Instalar e abrir com

Use Instalar Nova View no cabeçalho. Se o navegador não oferecer o diálogo nativo, o botão mostra orientações. As opções do sistema operacional, como abrir sempre com um app, dependem do navegador e do dispositivo. Consulte Abrir com / permissões dentro do aplicativo.

## Publicação e offline

Mantenha todos os arquivos juntos, incluindo vendor/, logo.png, editing.js, design.css, index.html, manifest.webmanifest e service-worker.js. Após a primeira abertura por HTTPS/localhost e conclusão do cache, leitores e editores podem funcionar offline. O computador não precisa permanecer ligado após a publicação na Vercel.

Os documentos ficam em memória. Salve antes de fechar. O aplicativo não oferece backup automático ou sincronização na nuvem.

## Testes desta versão

Testados no Edge automatizado: leitura dos três tipos de documento, troca de abas, CSV, alterações serializadas em XLSX/DOCX/PDF, anotação e rotação PDF, download, layout móvel e reabertura offline. Permissão negada/concedida, bloqueio de conflito externo e cópia renomeada foram testados com referências de arquivo simuladas. Instalação e menus do sistema em dispositivos físicos não foram testados.
