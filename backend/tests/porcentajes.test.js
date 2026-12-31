import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parteDe } from '../../frontend/src/utils/format.js';

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/src');

/** Cada `parte:` de una cifra del panel, con el archivo donde está. */
const partes = readdirSync(FRONTEND, { recursive: true })
  .filter((archivo) => archivo.endsWith('.jsx'))
  .flatMap((archivo) => {
    const codigo = readFileSync(path.join(FRONTEND, archivo), 'utf8');
    return [...codigo.matchAll(/\bparte: ([^\n]+)/g)].map(([, valor]) => [archivo, valor]);
  });

describe('Porcentajes del panel', () => {
  it('cada uno sale de su propio total', () => {
    expect(parteDe(7, 163)).toBeCloseTo(0.0429, 4);
    expect(parteDe('315.00', 9240)).toBeCloseTo(0.0341, 4);
    expect(parteDe(3, 3)).toBe(1);
  });

  it('sin total es cero y nunca pasa del 100 %', () => {
    expect(parteDe(0, 0)).toBe(0);
    expect(parteDe(5, 0)).toBe(0);
    expect(parteDe(5, null)).toBe(0);
    expect(parteDe(12, 10)).toBe(1);
    expect(parteDe(-1, 10)).toBe(0);
  });

  it('las partes de un mismo total suman el 100 %', () => {
    const [confirmados, pendientes, rechazados] = [156, 7, 0];
    const total = confirmados + pendientes + rechazados;
    const suma = [confirmados, pendientes, rechazados].reduce((s, n) => s + parteDe(n, total), 0);
    expect(suma).toBeCloseTo(1, 10);
  });

  it('ninguna cifra del panel lleva un porcentaje escrito a mano', () => {
    expect(partes.length).toBeGreaterThan(40);
    const sinTotal = partes.filter(([, v]) => !v.startsWith('parteDe(') && !v.startsWith('cercano?.avance'));
    expect(sinTotal).toEqual([]);
  });
});
