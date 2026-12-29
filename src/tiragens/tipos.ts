// Tiragem: definição executável e versionada de um método de leitura.
import type { Subconjunto } from '../jogo/sorteio.ts';

/** função da casa para o motor de leitura */
export type Papel =
  | 'sig' | 'sit' | 'inf' | 'rec' | 'obs' | 'ori' | 'des' | 'pas' | 'prox' | 'base' | 'ideal'
  | 'eu' | 'outro' | 'ent' | 'dese' | 'tema' | 'area' | 'tempo' | 'narra' | 'resp' | 'vinc' | 'opA' | 'opB' | 'sint';
export interface Casa {
  id: string; nome: string; pergunta: string;
  x: number; y: number; // x em larguras de carta, y em alturas, y para cima
  rot: number; // 90 = atravessada (não é inversão)
  papel: Papel; cruza?: string; sobre?: string; quem?: 'A' | 'B';
}
export type TipoRel = 'tensao' | 'eixo' | 'tempo' | 'par' | 'grupo';
export interface Relacao { casas: string[]; tipo: TipoRel; leitura: string; da: 'fonte' | 'jogo'; peso: number }
export type Significador = 'nao' | 'antes' | 'depois' | 'escolhida' | 'sorteada-no-fim';
export type Processo =
  | 'simples' | 'pilhas' | 'wirth' | 'soma-sem-devolver' | 'waite42' | 'waite35' | 'orsini' | 'papus-rapido' | 'papus-elaborado'
  | 'mathers1' | 'mathers2' | 'mathers3' | 'ootk' | 'mellet' | 'vorel' | 'landis' | 'meg' | 'casal';
export type Intencao = 'geral' | 'escolha' | 'vinculos' | 'tempo' | 'si' | 'simnao' | 'panorama' | 'dia' | 'mudanca' | 'historico';
export interface Tiragem {
  id: string; versao: number; familia: string; cod: string; nome: string; resumo: string;
  autor: string; obra: string; ano: string; fonte: string; localizador: string; escola: string; linhagem: string; historica: boolean;
  finalidade: string; limites: string; intencoes: Intencao[]; nivel: 1 | 2 | 3; minutos: [number, number];
  cartas: number; subconjunto: Subconjunto | 'naipe+maiores' | 'separados'; processo: Processo; etapas: string[];
  preparacao: string; corte: string; cortes: number; inversoes: { fonte: string; padrao: boolean };
  significador: Significador; significadorTexto: string; significadorCasa?: string;
  casas: Casa[]; ordem: { por: string[]; virar: string; ler: string[] };
  relacoes: Relacao[]; procedimento: string[]; regras: string[]; encerramento: string;
  divergencias: string[]; adaptacoes: string[]; lacunas: string[]; desenho: 'fonte' | 'nosso';
}
