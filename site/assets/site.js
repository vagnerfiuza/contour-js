(()=>{
'use strict';
const $=id=>document.getElementById(id);
let toastTimer=0;
function notify(message){const el=$('site-status');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3000)}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function copy(text,name='contour-exemplo.txt',type='text/plain'){try{if(!navigator.clipboard||!window.isSecureContext)throw new Error('clipboard');await navigator.clipboard.writeText(text);notify('Código copiado.')}catch{download(text,name,type);notify('Arquivo baixado.')}}
function safeJSON(value){return JSON.stringify(value,null,2).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')}
const heroSections=[{id:'hero-start',title:'COMECE AQUI',items:[{id:'hero-intro',label:'Visão geral'},{id:'hero-principles',label:'Fundamentos'}]},{id:'hero-library',title:'BIBLIOTECA',items:[{id:'hero-components',label:'Componentes',children:[{id:'hero-actions',label:'Ações e comandos',children:[{id:'hero-buttons',label:'Botões'},{id:'hero-icons',label:'Ícones'}]},{id:'hero-forms',label:'Formulários'}]}]}];
const heroMenu=new ContourMenu('#hero-menu',{sections:heroSections,selectedId:'hero-buttons',expandedIds:['hero-components','hero-actions'],appearance:{style:'curve',width:260,fontSize:13,indent:12,background:'wash',backgroundStrength:40,colors:{text:'#65765d',line:'#d4dfcb',accent:'#648552',active:'#eaf2df',outside:'#dce9d0'},motion:'smooth'},onSelect:({item})=>{if(!item)return;$('hero-page-title').textContent=item.label;$('hero-breadcrumb').textContent=item.id==='hero-intro'?'Comece aqui':'Componentes';$('hero-page-copy').textContent=({'hero-intro':'Uma estrutura clara para explorar cada detalhe.','hero-principles':'Fundamentos visuais que conectam a interface.','hero-buttons':'Ações claras para interfaces que fluem.','hero-icons':'Pequenos sinais que orientam o caminho.','hero-forms':'Entrada de dados com organização e consistência.'})[item.id]||'Um lugar para cada parte da sua interface.'}});
for(const button of document.querySelectorAll('[data-hero-style]'))button.addEventListener('click',()=>{heroMenu.setAppearance({style:button.dataset.heroStyle}).replay();for(const other of document.querySelectorAll('[data-hero-style]'))other.setAttribute('aria-pressed',String(other===button))});
const quickOptions={sections:[{id:'docs',title:'DOCUMENTAÇÃO',items:[{id:'intro',label:'Introdução'},{id:'guides',label:'Guias',children:[{id:'setup',label:'Instalação'},{id:'api',label:'Referência da API'}]}]}],selectedId:'intro',expandedIds:['guides'],appearance:{style:'curve',side:'both',width:260}};
const jsCode=`const items = [
  { id: 'intro', label: 'Introdução' },
  { id: 'guides', label: 'Guias', children: [
    { id: 'setup', label: 'Instalação' },
    { id: 'api', label: 'Referência da API' }
  ]}
];

const menu = new ContourMenu('#meu-menu', {
  sections: [{ id: 'docs', title: 'DOCUMENTAÇÃO', items }],
  expandedIds: ['guides'],
  selectedId: 'intro',
  appearance: { style: 'curve', side: 'both', width: 260 }
});`;
const htmlCode='<div id="meu-menu"></div>\n<script src="./contour-menu.js"><'+'/script>\n\n<!-- Depois, execute o JavaScript do exemplo. -->';
let currentCode='js',quickMenu;
function syntax(code,target){target.replaceChildren();const pattern=/(\/\/[^\n]*|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b(?:const|new|let|function|return|import|from|true|false|null)\b|\b\d+(?:\.\d+)?\b)/g;let position=0;for(const match of code.matchAll(pattern)){target.append(document.createTextNode(code.slice(position,match.index)));const token=match[0],span=document.createElement('span');span.className=token.startsWith('//')?'code-comment':/^['"]/.test(token)?'code-string':/^\d/.test(token)?'code-number':'code-keyword';span.textContent=token;target.append(span);position=match.index+token.length}target.append(document.createTextNode(code.slice(position)))}
function showCode(id){currentCode=id;for(const button of document.querySelectorAll('[data-code-tab]'))button.setAttribute('aria-selected',String(button.dataset.codeTab===id));$('quick-code').setAttribute('aria-labelledby','code-tab-'+id);syntax(id==='js'?jsCode:htmlCode,$('quick-code-content'));$('quick-code-caption').textContent=id==='js'?'Inicialize depois de carregar contour-menu.js.':'Coloque os arquivos na mesma pasta do seu projeto.'}
for(const button of document.querySelectorAll('[data-code-tab]'))button.addEventListener('click',()=>showCode(button.dataset.codeTab));
function runExample(showToast=false){if(quickMenu)quickMenu.destroy();$('quick-selection').textContent='Introdução';quickMenu=new ContourMenu('#quick-menu',{...quickOptions,onSelect:({item})=>$('quick-selection').textContent=item?.label||'Nenhum',onToggle:({selectedId})=>{if(selectedId==='guides')$('quick-selection').textContent='Guias'}});if(showToast){quickMenu.replay();notify('Exemplo reiniciado.')}}
$('quick-run').addEventListener('click',()=>runExample(true));$('quick-copy').addEventListener('click',()=>copy(currentCode==='js'?jsCode:htmlCode,currentCode==='js'?'contour-exemplo.js':'contour-exemplo.html',currentCode==='js'?'text/javascript':'text/html'));
$('download-quick-example').addEventListener('click',()=>{const html='<!doctype html>\n<html lang="pt-BR">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Contour — exemplo funcional</title>\n<style>body{margin:28px;background:#f8fbf5;font:14px Arial;color:#59764d}#meu-menu{width:max-content;border:1px solid #dce6d1;border-radius:10px;overflow:hidden}#selecionado{margin-top:16px}</style>\n<div id="meu-menu"></div>\n<p id="selecionado">Introdução</p>\n'+ContourSite.sdkScript()+'\n<script>\nconst menu = new ContourMenu("#meu-menu", '+safeJSON(quickOptions)+');\nmenu.on("select", ({ item }) => { document.getElementById("selecionado").textContent = item?.label || "Nenhum"; });\n<'+'/script>\n</html>';download(html,'contour-exemplo-completo.html','text/html');notify('Exemplo completo baixado. Funciona offline.')});
showCode('js');runExample();
const docButtons=[...document.querySelectorAll('[data-doc]')],docPanels=[...document.querySelectorAll('[data-doc-panel]')];
function showDoc(id){for(const button of docButtons){button.setAttribute('aria-selected',String(button.dataset.doc===id));button.tabIndex=button.dataset.doc===id?0:-1}for(const panel of docPanels)panel.hidden=panel.dataset.docPanel!==id;$('docs-body').scrollTop=0}
for(const button of docButtons)button.addEventListener('click',()=>showDoc(button.dataset.doc));
$('docs-search').addEventListener('input',event=>{const query=event.target.value.toLocaleLowerCase('pt-BR');let first=null;for(const button of docButtons){const panel=$('doc-panel-'+button.dataset.doc),match=(button.textContent+' '+panel.textContent).toLocaleLowerCase('pt-BR').includes(query);button.hidden=!match;if(match&&!first)first=button.dataset.doc}$('docs-empty').hidden=!!first;if(first)showDoc(first);else for(const panel of docPanels)panel.hidden=true});
$('docs-nav').addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;const visible=docButtons.filter(button=>!button.hidden),index=visible.indexOf(document.activeElement);if(index<0)return;event.preventDefault();const target=event.key==='Home'?visible[0]:event.key==='End'?visible.at(-1):visible[(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+visible.length)%visible.length];showDoc(target.dataset.doc);target.focus()});
for(const pre of document.querySelectorAll('.doc-panel pre')){const code=pre.querySelector('code'),button=document.createElement('button');button.type='button';button.className='doc-copy';button.textContent='Copiar';button.setAttribute('aria-label','Copiar exemplo de código');button.addEventListener('click',()=>copy(code?code.textContent:pre.textContent,'contour-documentacao.txt'));pre.append(button)}
showDoc('install');
let navFrame=0;function updateNav(){navFrame=0;let active='produto';for(const id of ['produto','como-funciona','exemplo','studio','documentacao'])if($(id).getBoundingClientRect().top<=130)active=id;for(const link of document.querySelectorAll('.site-links a')){if(link.getAttribute('href')==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}window.addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(updateNav)},{passive:true});updateNav();
})();
