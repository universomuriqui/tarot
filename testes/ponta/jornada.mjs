// Prova de jornada voluntária em viewport móvel. Conteúdo inteiramente fictício.
import { abrir } from '../../ferramentas/passeio.mjs';
const o = await abrir({w:390,h:844,toque:true,caminho:'?semente=7',ajustes:{palco:'2d',movimento:'nao',mudo:true}}), p=o.p;
const falhas=[];let ok=0;const c=(nome,v)=>v?ok++:falhas.push(nome), ev=(f,...x)=>p.evaluate(f,...x);
const preencher=async (seletor,valor)=>{await ev((q,v)=>{const e=document.querySelector(q);if(!e)throw Error(q);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},seletor,valor);};
try {
 await o.ate(()=>!!window.app?.palco);
 await o.toca('Começar uma leitura'); await o.toca('Ir direto às cartas');
 await ev(()=>location.hash='#/tiragem/tres-quick-insight'); await o.dorme(100); await o.toca('Usar esta');await o.toca('Pegar o baralho');await o.toca('Embaralhar');await o.livre();await o.toca('Dispor');await o.livre();await o.toca('Abrir todas');await o.livre();
 const cartas=await ev(()=>JSON.stringify(window.app.s.mesas.map(m=>m.postas)));
 await o.toca('Minha');await o.toca('Guardar no diário');await ev(()=>location.hash='#/diario');await o.dorme(200);
 c('registro aparece sem criar histórico automaticamente',await ev(()=>!!document.querySelector('.jornada')&&!document.querySelector('.jornada-lista')));
 await o.toca('Acompanhar a reflexão'); await o.toca('Registrar uma mudança');
 await preencher('dialog textarea:nth-of-type(1)','Ontem conversei com minha equipe.');
 await ev(()=>{const e=document.querySelector('dialog select');e.value='mudou';e.dispatchEvent(new Event('change',{bubbles:true}));});
 await o.toca('Guardar retorno'); await o.toca('Acompanhar a reflexão');
 c('novo retorno aparece na linha de tempo',await ev(()=>/Ontem conversei/.test(document.querySelector('.jornada-lista')?.textContent??'')));
 c('sem rolagem horizontal',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('#folha').scrollWidth<=document.querySelector('#folha').clientWidth+1));
 await p.reload();await o.ate(()=>!!window.app?.palco);await o.toca('Acompanhar a reflexão');
 c('persistência local',await ev(()=>/Ontem conversei/.test(document.querySelector('.jornada-lista')?.textContent??'')));
 await o.toca('Revisitar com estes acontecimentos');await o.dorme(300);
 c('relato permanece editável para confirmação',await ev(()=>document.querySelector('.conte textarea')?.value==='Ontem conversei com minha equipe.'));
 c('a tiragem original não mudou',cartas===await ev(()=>JSON.stringify(window.app.s.mesas.map(m=>m.postas))));
 c('nenhum envio remoto',await ev(()=>performance.getEntriesByType('resource').every(x=>x.name.startsWith(location.origin)||x.name.startsWith('data:')||x.name.startsWith('blob:'))));
} catch(e){falhas.push(String(e.stack??e).slice(0,600));} if(o.erros.length)falhas.push(...o.erros.slice(0,2));console.log(JSON.stringify({prova:'jornada mobile',ok,falhas}));await o.fim();process.exitCode=falhas.length?1:0;
