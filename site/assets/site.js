(()=>{
'use strict';
const $=id=>document.getElementById(id);
let toastTimer=0;
function notify(message){const el=$('site-status');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3000)}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function copy(text,name='contour-exemplo.txt',type='text/plain'){try{if(!navigator.clipboard||!window.isSecureContext)throw new Error('clipboard');await navigator.clipboard.writeText(text);notify('Código copiado.')}catch{download(text,name,type);notify('Arquivo baixado.')}}
function safeJSON(value){return JSON.stringify(value,null,2).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')}
const heroSections=[{id:'hero-start',title:'COMECE AQUI',items:[{id:'hero-intro',icon:'compass',label:'Visão geral'},{id:'hero-principles',icon:'layers',label:'Fundamentos'}]},{id:'hero-library',title:'BIBLIOTECA',items:[{id:'hero-components',icon:'puzzle',label:'Componentes',children:[{id:'hero-actions',icon:'bolt',label:'Ações e comandos',children:[{id:'hero-buttons',icon:'button',label:'Botões'},{id:'hero-icons',icon:'sparkle',label:'Ícones'}]},{id:'hero-forms',icon:'form',label:'Formulários'}]}]}];
const tr=window.I18N?I18N.t:text=>text;
const isDark=()=>document.documentElement.dataset.theme==='dark';
const heroColors={light:{text:'#65765d',line:'#d4dfcb',accent:'#648552',active:'#eaf2df',outside:'#dce9d0',canvas:'#ffffff'},dark:{text:'#c3d4bd',canvas:'#121a16',line:'#3b4b3a',accent:'#a7d58c',active:'#243421',outside:'#1d2b1b',inside:'#162019',texture:'#5f7559'}};
const quickColors={light:{},dark:{text:'#cfe0d7',canvas:'#111a17',line:'#365046',accent:'#7be0b8',active:'#173a30',outside:'#1a2e27',inside:'#14221d',texture:'#4f6c61'}};
const heroMenu=new ContourMenu('#hero-menu',{sections:window.I18N?I18N.sections(heroSections):heroSections,selectedId:'hero-buttons',expandedIds:['hero-components','hero-actions'],appearance:{style:'curve',width:260,fontSize:13,indent:12,background:'wash',backgroundStrength:40,icons:'duotone',colors:heroColors[isDark()?'dark':'light'],motion:'smooth'},onSelect:({item})=>{if(!item)return;$('hero-page-title').textContent=item.label;$('hero-breadcrumb').textContent=item.id==='hero-intro'?'Comece aqui':'Componentes';$('hero-page-copy').textContent=({'hero-intro':'Uma estrutura clara para explorar cada detalhe.','hero-principles':'Fundamentos visuais que conectam a interface.','hero-buttons':'Ações claras para interfaces que fluem.','hero-icons':'Pequenos sinais que orientam o caminho.','hero-forms':'Entrada de dados com organização e consistência.'})[item.id]||'Um lugar para cada parte da sua interface.'}});
for(const button of document.querySelectorAll('[data-hero-style]'))button.addEventListener('click',()=>{heroMenu.setAppearance({style:button.dataset.heroStyle}).replay();for(const other of document.querySelectorAll('[data-hero-style]'))other.setAttribute('aria-pressed',String(other===button))});
const quickSections=[{id:'docs',title:'DOCUMENTAÇÃO',items:[{id:'intro',icon:'compass',label:'Introdução'},{id:'guides',icon:'book',label:'Guias',children:[{id:'setup',icon:'download',label:'Instalação'},{id:'api',icon:'code',label:'Referência da API'}]}]}];
const quickOptions={sections:window.I18N?I18N.sections(quickSections):quickSections,selectedId:'intro',expandedIds:['guides'],appearance:{style:'curve',side:'both',width:260,icons:'outline'}};
const quickAppearance=()=>({...quickOptions.appearance,colors:{...ContourMenu.defaults.colors,...quickColors[isDark()?'dark':'light']}});
const codeText={
 pt:{id:'meu-menu',title:'DOCUMENTAÇÃO',intro:'Introdução',guides:'Guias',setup:'Instalação',api:'Referência da API'},
 en:{id:'my-menu',title:'DOCUMENTATION',intro:'Introduction',guides:'Guides',setup:'Installation',api:'API reference'}
};
// O código mostrado acompanha a escolha de ícones do exemplo.
function exampleCode(lang){const t=codeText[lang],mode=quickOptions.appearance.icons,icon=name=>mode==='none'?'':`, icon: '${name}'`;return`const items = [
  { id: 'intro', label: '${t.intro}'${icon('compass')} },
  { id: 'guides', label: '${t.guides}'${icon('book')}, children: [
    { id: 'setup', label: '${t.setup}'${icon('download')} },
    { id: 'api', label: '${t.api}'${icon('code')} }
  ]}
];

const menu = new ContourMenu('#${t.id}', {
  sections: [{ id: 'docs', title: '${t.title}', items }],
  expandedIds: ['guides'],
  selectedId: 'intro',
  appearance: { style: 'curve', side: 'both', width: 260, icons: '${mode}' }
});`}
const english=window.I18N&&I18N.lang==='en';
const jsCode=()=>exampleCode(english?'en':'pt');
const htmlCode=english?'<div id="my-menu"></div>\n<script src="./contour-menu.js"><'+'/script>\n\n<!-- Then run the JavaScript from the example. -->':'<div id="meu-menu"></div>\n<script src="./contour-menu.js"><'+'/script>\n\n<!-- Depois, execute o JavaScript do exemplo. -->';
let currentCode='js',quickMenu;
function syntax(code,target){target.replaceChildren();const pattern=/(\/\/[^\n]*|'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|\b(?:const|new|let|function|return|import|from|true|false|null)\b|\b\d+(?:\.\d+)?\b)/g;let position=0;for(const match of code.matchAll(pattern)){target.append(document.createTextNode(code.slice(position,match.index)));const token=match[0],span=document.createElement('span');span.className=token.startsWith('//')?'code-comment':/^['"]/.test(token)?'code-string':/^\d/.test(token)?'code-number':'code-keyword';span.textContent=token;target.append(span);position=match.index+token.length}target.append(document.createTextNode(code.slice(position)))}
function showCode(id){currentCode=id;for(const button of document.querySelectorAll('[data-code-tab]'))button.setAttribute('aria-selected',String(button.dataset.codeTab===id));$('quick-code').setAttribute('aria-labelledby','code-tab-'+id);syntax(id==='js'?jsCode():htmlCode,$('quick-code-content'));$('quick-code-caption').textContent=id==='js'?'Inicialize depois de carregar contour-menu.js.':'Coloque os arquivos na mesma pasta do seu projeto.'}
for(const button of document.querySelectorAll('[data-code-tab]'))button.addEventListener('click',()=>showCode(button.dataset.codeTab));
function runExample(showToast=false){if(quickMenu)quickMenu.destroy();$('quick-selection').textContent=tr('Introdução');quickMenu=new ContourMenu('#quick-menu',{...quickOptions,appearance:quickAppearance(),onSelect:({item})=>$('quick-selection').textContent=item?.label||tr('Nenhum'),onToggle:({selectedId})=>{if(selectedId==='guides')$('quick-selection').textContent=tr('Guias')}});if(showToast){quickMenu.replay();notify('Exemplo reiniciado.')}}
$('quick-run').addEventListener('click',()=>runExample(true));$('quick-copy').addEventListener('click',()=>copy(currentCode==='js'?jsCode():htmlCode,currentCode==='js'?'contour-exemplo.js':'contour-exemplo.html',currentCode==='js'?'text/javascript':'text/html'));
$('download-quick-example').addEventListener('click',()=>{const html='<!doctype html>\n<html lang="pt-BR">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Contour — exemplo funcional</title>\n<style>body{margin:28px;background:#f8fbf5;font:14px Arial;color:#59764d}#meu-menu{width:max-content;border:1px solid #dce6d1;border-radius:10px;overflow:hidden}#selecionado{margin-top:16px}</style>\n<div id="meu-menu"></div>\n<p id="selecionado">Introdução</p>\n'+ContourSite.sdkScript()+'\n<script>\nconst menu = new ContourMenu("#meu-menu", '+safeJSON(quickOptions)+');\nmenu.on("select", ({ item }) => { document.getElementById("selecionado").textContent = item?.label || "Nenhum"; });\n<'+'/script>\n</html>';download(html,'contour-exemplo-completo.html','text/html');notify('Exemplo completo baixado. Funciona offline.')});
showCode('js');runExample();
for(const button of document.querySelectorAll('[data-icons]'))button.addEventListener('click',()=>{quickOptions.appearance.icons=button.dataset.icons;if(quickMenu)quickMenu.setAppearance({icons:button.dataset.icons});for(const other of document.querySelectorAll('[data-icons]'))other.setAttribute('aria-pressed',String(other===button));if(currentCode==='js')showCode('js')});
window.addEventListener('contour:theme',()=>{const mode=isDark()?'dark':'light';heroMenu.setAppearance({colors:{...ContourMenu.defaults.colors,...heroColors[mode]}});if(quickMenu)quickMenu.setAppearance({colors:quickAppearance().colors})});
let navFrame=0;function updateNav(){navFrame=0;let active='produto';for(const id of ['produto','como-funciona','exemplo','studio'])if($(id).getBoundingClientRect().top<=130)active=id;for(const link of document.querySelectorAll('.site-links a')){if(link.getAttribute('href')==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}window.addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(updateNav)},{passive:true});updateNav();
})();
