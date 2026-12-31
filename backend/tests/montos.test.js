import { describe, expect, it } from 'vitest';
import { montoLegible } from '../src/utils/money.js';
import {
  formatearBs,
  formatearBsCorto,
  formatearEntero,
  formatearMonto,
  montosLegibles
} from '../../frontend/src/utils/format.js';

const CASOS = [
  ['0', '0,00'],
  ['0.5', '0,50'],
  ['999.99', '999,99'],
  ['5215.00', '5.215,00'],
  [1234567.8, '1.234.567,80'],
  [null, '0,00']
];

describe('Montos al estilo boliviano', () => {
  it.each(CASOS)('%s se escribe %s igual en la web y en los avisos', (valor, texto) => {
    expect(formatearMonto(valor)).toBe(texto);
    expect(montoLegible(valor)).toBe(texto);
    expect(formatearBs(valor)).toBe(`Bs\u00a0${texto}`);
  });

  it('la forma corta quita los centavos solo cuando son cero', () => {
    expect(formatearBsCorto('1775.00')).toBe('Bs\u00a01.775');
    expect(formatearBsCorto('12.50')).toBe('Bs\u00a012,50');
  });

  it('los enteros llevan punto de miles', () => {
    expect(formatearEntero(1440)).toBe('1.440');
    expect(formatearEntero(80)).toBe('80');
  });

  it('corrige los montos de avisos ya guardados y no toca los actuales', () => {
    expect(montosLegibles('Tu pago de Bs 1200.50 en «Rifa».')).toBe('Tu pago de Bs\u00a01.200,50 en «Rifa».');
    expect(montosLegibles('Tu pago de Bs 1.200,50.')).toBe('Tu pago de Bs 1.200,50.');
  });
});
