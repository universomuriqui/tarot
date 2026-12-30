// Palco: tudo o que a mesa sabe fazer. Há dois: o de três dimensões e o de imagens (sem WebGL, ou por escolha).
// O palco nunca decide carta nenhuma: recebe a mesa pronta e mostra.
export interface CartaPosta { casa: string; id: string; inv: boolean; x: number; y: number; rot: number; aberta: boolean; rotulo: string; curto?: string; num?: string }
export interface Realce { casa: string; x: number; y: number; r: number }
export interface Marca { casa: string; num: string; nome: string; x: number; y: number; rot: number }
export type Vista = 'inicio' | 'sentada' | 'topo';
export interface Margens { e: number; t: number; d: number; b: number }
export interface Qualidade { automatica?: boolean; nivel: 'alta' | 'media' | 'economica'; movimento: boolean }
export interface EventosPalco { carta: (casa: string) => void; monte: () => void; leque: (i: number, toque: boolean) => void; vazio: () => void; mexeu?: () => void; moveu?: (casa: string, x: number, y: number) => void; perdeu?: () => void }
export interface Palco {
  readonly tipo: '3d' | '2d'; readonly el: HTMLElement;
  qualidade(q: Qualidade): void; margens(m: Margens): void; cadeira(lado: 0 | 1): void;
  limpar(): void; monte(n: number, rotulo?: string): void;
  embaralhar(): Promise<void>; previaCorte(n: number | null): void; cortar(n: number): Promise<void>;
  leque(total: number | null, tomadas?: number[]): void; apontar(i: number | null): void;
  marcas(cs: Marca[] | null): void; arrastavel(sim: boolean): void;
  dispor(cartas: CartaPosta[], animado: boolean): Promise<void>; revelar(casa: string, animado?: boolean): Promise<void>; rotular(casa: string, rotulo: string): void;
  vista(v: Vista): void; aproximar(casa: string | null): void; ampliar(f: number): void; ampliacao(): number;
  trazer(casas: string[] | null): Promise<void>; realcar(r: Realce[] | null, fio?: boolean): void; girar(casa: string): void;
  preparar(id: string): void; viver(casa: string, reduzido?: { x: number; y: number; r: number }[]): Promise<void>; parar(): void; congelar(casa: string, p: number): void;
  /** quantas velas acesas na borda da mesa: uma por resposta da conversa */
  velas?(n: number): void;
  /** marca de leve a carta que o método pede agora */
  proxima?(casa: string | null): void;
  /** leva a luz de carta em carta, na ordem da resposta */
  costurar?(casas: string[] | null): void;
  /** a chama cresce e diminui devagar, para quem quiser respirar junto antes de embaralhar */
  respirar?(ciclos: number, diz: (fase: 'dentro' | 'fora' | 'fim', i: number) => void): Promise<void>; pararRespiro?(): void;
  descartar(): void;
}
export const LARG = 0.7, ALT = 1.2; // decímetros
/** a casa atravessada por cima de outra: o número dela vai para a ponta, para não cobrir o de baixo */
export const cruza = (k: Marca, l: Marca[]) => Math.abs((((k.rot % 180) + 180) % 180) - 90) < 45 && l.some((o) => o !== k && Math.abs(o.x - k.x) < 0.2 && Math.abs(o.y - k.y) < 0.2);
export interface Base { x: number; z: number; ry: number; camada: number }
/** posição física de cada carta e a altura em que ela repousa sobre as que já estavam na mesa */
export function assentar(cs: CartaPosta[]): Base[] {
  const r: (Base & { a: [number, number, number, number] })[] = []; for (const c of cs) { const deit = Math.abs(((c.rot % 180) + 180) % 180 - 90) < 45, w = (deit ? ALT : LARG) / 2 - 0.02, h = (deit ? LARG : ALT) / 2 - 0.02, x = c.x * LARG, z = -c.y * ALT, a: [number, number, number, number] = [x - w, z - h, x + w, z + h]; let k = 0; for (const b of r) if (b.a[0] < a[2] && b.a[2] > a[0] && b.a[1] < a[3] && b.a[3] > a[1]) k = Math.max(k, b.camada + 1); r.push({ x, z, ry: (c.rot * Math.PI) / 180 + (c.inv ? Math.PI : 0), camada: k, a }); }
  return r;
}
