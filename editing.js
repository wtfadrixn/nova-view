const MAX_FILE_BYTES = 200 * 1024 * 1024;
'use strict';
const supportedFileTypes=[{description:'Documentos',accept:{'application/pdf':['.pdf'],'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['.docx'],'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx'],'application/vnd.ms-excel':['.xls']}}];
async function chooseLocalFiles(){
  if(!window.showOpenFilePicker){fileInput.click();return;}
  try{
    const handles=await window.showOpenFilePicker({multiple:true,types:supportedFileTypes});
    for(const handle of handles){
      const file=await handle.getFile();
      if(!file.size || file.size>MAX_FILE_BYTES || !['pdf','docx','xlsx','xls'].includes(extOf(file.name))){showToast('Escolha PDF, DOCX, XLSX ou XLS com conteúdo e até 200 MB.');continue;}
      addRecord(file.name,extOf(file.name),await file.arrayBuffer(),handle);
    }
  }catch(e){if(e.name!=='AbortError')showToast('Não foi possível abrir o seletor de arquivos. Tente novamente.');}
}
function fileDialog(title,body){
  const d=document.createElement('dialog');d.className='file-dialog';
  d.innerHTML='<form method="dialog" class="dialog-heading"><h2></h2><button aria-label="Fechar">×</button></form><div class="dialog-body"></div>';
  d.querySelector('h2').textContent=title;d.querySelector('.dialog-body').innerHTML=body;
  d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();return d;
}
function showFileHelp(){
  fileDialog('Abrir com Nova View e permissões',`<p>Instale o app para registrá-lo como visualizador nos sistemas compatíveis.</p><p><strong>Windows, macOS e ChromeOS:</strong> depois de instalar pelo Chrome ou Edge, procure Nova View no menu “Abrir com” do arquivo. A definição como padrão depende do sistema.</p><p><strong>Android:</strong> compartilhe o arquivo com o Nova View instalado. Uma PWA não pode garantir o menu nativo “sempre” ou “apenas uma vez”. No iPhone/iPad, use o botão de abrir arquivos dentro do app.</p><p><strong>Permissão para alterar:</strong> é solicitada ao salvar no original, somente para o arquivo escolhido. Não pedimos acesso geral às suas pastas. Em navegadores sem gravação direta, salve uma cópia e escolha onde guardá-la.</p><p>“Renomear cópia” muda o nome da nova cópia. O arquivo anterior permanece no dispositivo.</p>`);
}
function showIOSInstallGuide(){
  const d=fileDialog('Instalar no iPhone ou iPad',`<div class="ios-install-brand"><img src="logo.png" width="64" height="64" alt="Logo Nova View"><strong>Nova View na sua Tela de Início</strong></div><ol class="ios-install-steps"><li>Abra este site no <strong>Safari</strong>. Se estiver dentro do WhatsApp ou de outro app, copie o link abaixo e cole no Safari.</li><li>Toque em <strong>Compartilhar</strong> — o quadrado com uma seta para cima. Dependendo da versão do Safari, ele fica dentro do menu <strong>Mais (…)</strong>.</li><li>Escolha <strong>Adicionar à Tela de Início</strong>. Se não aparecer, role a lista e procure em <strong>Editar Ações</strong>.</li><li>Se aparecer a opção <strong>Abrir como App da Web</strong>, deixe-a ativada. Depois toque em <strong>Adicionar</strong>.</li></ol><p>Pronto: abra o Nova View pelo ícone na Tela de Início. Não é necessário baixar pela App Store.</p><label>Link do aplicativo<input id="iosAppLink" readonly></label><button id="copyIOSLink" class="primary-action">Copiar link</button>`);
  const url=location.origin+location.pathname;d.querySelector('#iosAppLink').value=url;
  d.querySelector('#copyIOSLink').onclick=async()=>{try{await navigator.clipboard.writeText(url);d.querySelector('#copyIOSLink').textContent='Link copiado';}catch(e){d.querySelector('#iosAppLink').select();showToast('Toque e segure no link para copiar.');}};
}
function attachFileActions(rec){
  const toolbar=viewerArea.querySelector('.toolbar-controls');if(!toolbar)return;
  const full=document.createElement('button');full.textContent='Tela cheia';full.onclick=enterReadingMode;toolbar.prepend(full);
  for(const [label,action] of [['Editar',()=>editFile(rec)],['Salvar no original',()=>confirmSaveOriginal(rec)],['Salvar como…',()=>saveCopy(rec)],['Renomear cópia',()=>renameCopy(rec)]]){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=action;toolbar.append(b);
    if(label==='Salvar no original'){b.disabled=!rec.handle || !rec.dirty;b.title=rec.handle?'Grava após confirmação e permissão':'Abra pelo botão Adicionar arquivo em um navegador compatível para gravar no original';}
  }
  if(rec.dirty){const status=document.createElement('span');status.className='unsaved-label';status.textContent='● Alterações não salvas';toolbar.append(status);}
}
function renameCopy(rec){
  const d=fileDialog('Renomear e salvar uma cópia',`<p>O arquivo anterior será mantido. Escolha um nome para a nova cópia.</p><label>Nome do arquivo<input id="copyName" autocomplete="off"></label><button id="renameSave" class="primary-action">Salvar cópia</button>`);
  const input=d.querySelector('input');input.value=rec.name;
  d.querySelector('#renameSave').onclick=()=>{
    const name=input.value.trim();
    if(!name || /[<>:"/\\|?*\x00-\x1f]/.test(name) || extOf(name)!==rec.ext){showToast('Use um nome válido e mantenha a extensão .'+rec.ext);return;}
    saveCopy(rec,name).then(ok=>{if(ok)d.close();});
  };
}
async function saveCopy(rec,name=rec.name){
  try{
    if(window.showSaveFilePicker){
      const handle=await window.showSaveFilePicker({suggestedName:name,types:supportedFileTypes});
      if(extOf(handle.name)!==rec.ext){showToast('Mantenha a extensão .'+rec.ext+' ao salvar.');return false;}
      if(rec.handle && await handle.isSameEntry(rec.handle)){showToast('Para substituir este arquivo, use Salvar no original.');return false;}
      const writer=await handle.createWritable();
      try{await writer.write(rec.buffer);await writer.close();}catch(e){await writer.abort().catch(()=>{});throw e;}
      rec.handle=handle;rec.name=handle.name;rec.sourceBuffer=rec.buffer;rec.dirty=false;
      if(state.activeId===rec.id)openFile(rec.id);else renderFileList();
      showToast('Cópia salva. O arquivo anterior foi preservado.');
    }else{
      downloadBlob(new Blob([rec.buffer]),name);
      showToast('Download solicitado. Confira a cópia na pasta de downloads. As alterações permanecem marcadas até você confirmar o arquivo.');
    }
    return true;
  }catch(e){if(e.name!=='AbortError')showToast('Não foi possível salvar: '+escapeHtml(e.message));return false;}
}
function confirmSaveOriginal(rec){
  if(!rec.handle){showToast('Este navegador não deu acesso de gravação ao original. Use Salvar como.');return;}
  const warning=rec.ext==='docx'?'A edição de texto Word gera um documento simplificado: estilos, imagens e tabelas originais não serão preservados.':(rec.ext==='xls'||rec.ext==='xlsx')?'Recursos avançados da planilha, como macros, gráficos e formatação, podem não ser preservados.':'As anotações e rotações serão incorporadas ao PDF.';
  const d=fileDialog('Permitir alteração do arquivo?',`<p>Você está prestes a substituir <strong>${escapeHtml(rec.name)}</strong>.</p><p>${warning}</p><p>Para manter o original intacto, feche esta janela e use Salvar como.</p><button id="allowWrite" class="primary-action">Permitir e salvar no original</button>`);
  d.querySelector('#allowWrite').onclick=async e=>{
    const btn=e.currentTarget;btn.disabled=true;
    try{
      if(await rec.handle.requestPermission({mode:'readwrite'})!=='granted'){showToast('Permissão negada. O arquivo não foi alterado.');return;}
      const current=new Uint8Array(await (await rec.handle.getFile()).arrayBuffer()), expected=new Uint8Array(rec.sourceBuffer);
      if(current.length!==expected.length || !current.every((v,i)=>v===expected[i])){showToast('O original mudou fora do app. Salve uma cópia para não sobrescrever essas mudanças.',10000);return;}
      const writer=await rec.handle.createWritable();
      try{await writer.write(rec.buffer);await writer.close();}catch(err){await writer.abort().catch(()=>{});throw err;}
      rec.sourceBuffer=rec.buffer;rec.dirty=false;d.close();
      if(state.activeId===rec.id)openFile(rec.id);else renderFileList();showToast('Arquivo salvo com sua autorização.');
    }catch(err){showToast('Não foi possível gravar. Suas alterações continuam no app.');}
    finally{btn.disabled=false;}
  };
}
function commitEdit(rec,buffer){
  rec.renderTask?.cancel();rec.pdfDoc?.destroy();rec.pdfDoc=null;rec.loadingTask=null;rec.sheets=null;rec.workbook=null;rec._wb=null;
  rec.buffer=buffer instanceof ArrayBuffer?buffer:buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength);
  rec.dirty=true;
  if(state.activeId===rec.id)openFile(rec.id);else renderFileList();
  showToast('Alteração aplicada no app. Use Salvar no original ou Salvar como para gravar.');
}
async function editFile(rec){
  try{
    if(rec.ext==='docx'){
      const result=await mammoth.extractRawText({arrayBuffer:rec.buffer.slice(0)});
      const d=fileDialog('Editar texto do Word',`<p>Editor de texto simplificado. Ao aplicar, imagens, tabelas e formatação serão substituídas por parágrafos. O arquivo no dispositivo só muda se você salvar.</p><label>Texto do documento<textarea id="wordText" rows="14"></textarea></label><button class="primary-action" id="applyEdit">Aplicar texto</button>`);
      d.querySelector('textarea').value=result.value;
      d.querySelector('#applyEdit').onclick=async e=>{
        e.currentTarget.disabled=true;
        try{const doc=new docx.Document({sections:[{children:d.querySelector('textarea').value.split('\n').map(t=>new docx.Paragraph(t))}]});const blob=await docx.Packer.toBlob(doc);commitEdit(rec,await blob.arrayBuffer());d.close();}catch(err){showToast('Não foi possível aplicar o texto.');d.querySelector('#applyEdit').disabled=false;}
      };
    }else if(rec.ext==='xlsx'||rec.ext==='xls'){
      const wb=XLSX.read(rec.buffer.slice(0),{type:'array',cellFormula:true,cellStyles:true});
      const d=fileDialog('Editar célula da planilha',`<p>Escolha a aba e a célula. Digite um valor ou uma fórmula começando com =. Fórmulas são recalculadas pelo Excel ao abrir o arquivo salvo.</p><label>Aba<select id="editSheet"></select></label><div class="edit-row"><label>Célula<input id="cellAddress" value="A1" placeholder="A1"></label><button id="loadCell">Carregar célula</button></div><label>Valor ou fórmula<input id="cellValue"></label><p class="edit-note">Macros, gráficos e formatação avançada podem não ser preservados na gravação. Prefira salvar uma cópia.</p><button class="primary-action" id="applyEdit">Aplicar célula</button>`);
      const select=d.querySelector('select');wb.SheetNames.forEach((name,i)=>{const o=new Option(name,String(i));select.add(o);});select.value=String(rec.activeSheet||0);
      function location(){const address=d.querySelector('#cellAddress').value.trim().toUpperCase();if(!/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(address))throw Error('Informe uma célula válida, como A1.');const pos=XLSX.utils.decode_cell(address);if(pos.c>16383||pos.r>1048575)throw Error('Célula fora dos limites do Excel.');return {sheet:wb.Sheets[wb.SheetNames[Number(select.value)]],address,pos};}
      function load(){try{const {sheet,address}=location();const c=sheet[address];d.querySelector('#cellValue').value=c?.f?'='+c.f:c?.v??'';}catch(e){showToast(escapeHtml(e.message));}}
      d.querySelector('#loadCell').onclick=load;select.onchange=load;load();
      d.querySelector('#applyEdit').onclick=()=>{
        try{const {sheet,address,pos}=location();const value=d.querySelector('#cellValue').value;const cell={...(sheet[address]||{})};delete cell.w;delete cell.f;delete cell.h;
          if(value.startsWith('=')){if(value.length===1)throw Error('Informe a fórmula após =.');cell.f=value.slice(1);cell.t='n';delete cell.v;}
          else if(value!=='' && /^-?\d+(\.\d+)?$/.test(value)){cell.t='n';cell.v=Number(value);}else{cell.t='s';cell.v=value;}
          sheet[address]=cell;const range=XLSX.utils.decode_range(sheet['!ref']||address);range.s.r=Math.min(range.s.r,pos.r);range.s.c=Math.min(range.s.c,pos.c);range.e.r=Math.max(range.e.r,pos.r);range.e.c=Math.max(range.e.c,pos.c);sheet['!ref']=XLSX.utils.encode_range(range);
          const buffer=XLSX.write(wb,{type:'array',bookType:rec.ext==='xls'?'biff8':'xlsx'});commitEdit(rec,buffer);d.close();
        }catch(err){showToast(escapeHtml(err.message));}
      };
    }else if(rec.ext==='pdf'){
      const d=fileDialog('Anotar ou girar PDF',`<p>Adicione texto à página escolhida ou gire-a. O texto existente do PDF não é editado.</p><div class="edit-row"><label>Página<input id="editPage" type="number" min="1" value="${rec.pageNum}" max="${rec.numPages}"></label><label>Girar<select id="rotation"><option value="0">Manter</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label></div><label>Anotação (opcional)<input id="pdfNote" maxlength="120" placeholder="Digite uma anotação curta"></label><div class="edit-row"><label>Posição X (pontos)<input id="noteX" type="number" min="0" value="36"></label><label>Distância do topo (pontos)<input id="noteY" type="number" min="16" value="48"></label></div><button class="primary-action" id="applyEdit">Aplicar ao PDF</button>`);
      d.querySelector('#applyEdit').onclick=async e=>{
        const btn=e.currentTarget;btn.disabled=true;
        try{const pdf=await PDFLib.PDFDocument.load(rec.buffer.slice(0));const idx=Number(d.querySelector('#editPage').value)-1;if(!Number.isInteger(idx)||idx<0||idx>=pdf.getPageCount())throw Error('Página inválida.');const page=pdf.getPage(idx);const note=d.querySelector('#pdfNote').value;
          if(note){const x=Number(d.querySelector('#noteX').value),top=Number(d.querySelector('#noteY').value);const font=await pdf.embedFont(PDFLib.StandardFonts.Helvetica);if(!Number.isFinite(x)||!Number.isFinite(top)||x<0||top<16||top>page.getHeight()||x+font.widthOfTextAtSize(note,12)>page.getWidth())throw Error('A anotação deve caber na página. Ajuste o texto e a posição.');page.drawText(note,{x,y:page.getHeight()-top,size:12,font,color:PDFLib.rgb(.05,.25,.55)});}
          const rotation=Number(d.querySelector('#rotation').value);page.setRotation(PDFLib.degrees((page.getRotation().angle+rotation)%360));commitEdit(rec,await pdf.save());d.close();
        }catch(err){showToast('Não foi possível aplicar: '+escapeHtml(err.message),10000);btn.disabled=false;}
      };
    }
  }catch(err){showToast('Não foi possível abrir o editor: '+escapeHtml(err.message));}
}
window.addEventListener('beforeunload',event=>{if(typeof state!=='undefined' && state.files.some(f=>f.dirty)){event.preventDefault();event.returnValue='';}});

function updateReadingPages(){
  const bar=document.querySelector('.reading-bar');if(!bar)return;
  const rec=state.files.find(f=>f.id===state.activeId);
  bar.querySelector('.reading-pages').hidden=rec?.ext!=='pdf';
  bar.querySelector('.reading-pages').style.display=rec?.ext==='pdf'?'flex':'none';
  bar.querySelector('[data-page="prev"]').disabled=!rec||rec.pageNum<=1;
  bar.querySelector('[data-page="next"]').disabled=!rec||rec.pageNum>=rec.numPages;
  bar.querySelector('.reading-count').textContent=rec?.ext==='pdf'?`${rec.pageNum} / ${rec.numPages}`:'';
}
function redrawReadingPdf(){
  const rec=state.files.find(f=>f.id===state.activeId);
  if(rec?.pdfDoc)requestAnimationFrame(()=>drawPdfPage(rec));
}
async function enterReadingMode(){
  if(!document.querySelector('.reading-bar')){
    const bar=document.createElement('div');bar.className='reading-bar';
    bar.innerHTML='<button class="exit-reading">Sair da tela cheia</button><div class="reading-pages"><button data-page="prev" aria-label="Página anterior">‹</button><span class="reading-count"></span><button data-page="next" aria-label="Próxima página">›</button></div>';
    document.body.append(bar);bar.querySelector('.exit-reading').onclick=exitReadingMode;
    bar.querySelectorAll('[data-page]').forEach(btn=>btn.onclick=()=>{const rec=state.files.find(f=>f.id===state.activeId);if(!rec?.pdfDoc)return;rec.pageNum=Math.max(1,Math.min(rec.numPages,rec.pageNum+(btn.dataset.page==='next'?1:-1)));drawPdfPage(rec);viewerArea.scrollTop=0;updateReadingPages();});
  }
  document.body.classList.add('reading-mode');viewerArea.scrollTop=0;updateReadingPages();redrawReadingPdf();
  try{if(document.documentElement.requestFullscreen && !document.fullscreenElement)await document.documentElement.requestFullscreen();}catch(e){/* Reading mode remains available when native fullscreen is unsupported. */}
  document.querySelector('.exit-reading').focus();
}
async function exitReadingMode(){
  document.body.classList.remove('reading-mode');
  if(document.fullscreenElement)try{await document.exitFullscreen();}catch(e){}
  redrawReadingPdf();
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.classList.remove('reading-mode');redrawReadingPdf();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && document.body.classList.contains('reading-mode'))exitReadingMode();});

