// Piloto de demonstração: joga leituras inteiras sozinho, pelos mesmos botões que uma pessoa usa. Só existe na construção de prova.
import type { App } from '../src/app/app';
const VOLTA = ['tres-gong-acao', 'cruz-celta-bunning', 'tres-quick-insight'];
export function criarPiloto(app: App) {
  let prox = 0, volta = 0, frases = 0; const bts = () => [...document.querySelectorAll<HTMLElement>('dialog[open] button, #app button')].filter((b) => b.offsetParent && !(b as HTMLButtonElement).disabled && b.getAttribute('aria-disabled') !== 'true');
  const toca = (...t: string[]) => { for (const x of t) { const b = bts().find((b) => (b.innerText || b.getAttribute('aria-label') || '').trim().startsWith(x)); if (b) { b.scrollIntoView({ block: 'nearest' }); b.click(); return true; } } return false; };
  const passo = (): number => {
    if (app.ocupado) return 500; if (document.querySelector('dialog[open]')) { toca('Começar', 'Recolher', 'Abrir esta', 'Fechar'); return 1200; }
    const r = location.hash.replace(/^#\//, '').split('/')[0] || 'inicio'; if (r === 'inicio') { location.hash = '#/tiragem/' + VOLTA[volta++ % VOLTA.length]; frases = 0; return 2600; } if (r === 'tiragem') { toca('Usar esta'); return 1800; } if (r === 'preparo') { toca('Pegar o baralho'); return 1600; }
    if (r !== 'mesa') { location.hash = '#/inicio'; return 2500; } if (toca('Embaralhar')) return 900; if (toca('Dispor')) return 1500; if (toca('Abrir a', 'Abrir o', 'Abrir ')) return 7500;
    if (toca('Ver a mesa inteira')) return 4000; const f = [...document.querySelectorAll<HTMLElement>('.sintese button.frase, .sintese [data-frase]')]; if (!f.length) { toca('Síntese'); return 2500; } if (frases < Math.min(3, f.length)) { f[frases].scrollIntoView({ block: 'center' }); f[frases++].click(); return 6500; } location.hash = '#/inicio'; return 3500;
  };
  return () => { const t = performance.now(); if (t < prox) return; prox = t + 800; try { prox = t + passo(); } catch (e) { console.warn('piloto', e); } };
}
