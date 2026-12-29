// navegador persistente para provas: node ferramentas/navegador.mjs <pasta-de-perfil>
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, userDataDir: process.argv[2], debuggingPort: 9333, args: ['--ignore-gpu-blocklist', '--use-angle=d3d11', '--force-high-performance-gpu', '--hide-scrollbars', '--disk-cache-size=20000000', '--remote-allow-origins=*', '--disable-component-update', '--disable-background-networking', '--disable-sync', '--disable-features=msEdgeOnRampFRE,OptimizationHints,Translate', '--no-first-run'] });
console.log('pronto', b.wsEndpoint()); await new Promise(() => {});
