import ContourMenu, { MenuSection } from '../dist/contour-menu';
const sections: MenuSection[] = [{id:'start', title:'Início', items:[{id:'home',label:'Home',icon:'home'}]}];
const menu = new ContourMenu('#menu', {sections, appearance:{style:'curve',side:'both',colors:{active:'#123456'}}});
menu.on('select', event => console.log(event.item?.label));
menu.setAppearance({texture:'grid',icons:'duotone'}).setFilter('Home').refresh();
menu.select('home', {emit:false});
menu.destroy();
