import { describe, expect, it } from 'vitest';
import { resolveApplicationProductDetails } from '../productApplicationDetails';

describe('dados do produto na ficha', () => {
  it('usa fabricante, lote e validade da compra mais recente', () => {
    const result = resolveApplicationProductDetails(
      { id: 'p', name: 'Toxina', brand: 'Marca antiga', unit: 'ml', expiry_date: '2026-01-01' },
      [
        { product_id: 'p', manufacturer: 'Fabricante antigo', lot_number: 'A1', purchase_date: '2026-01-01' },
        { product_id: 'p', manufacturer: 'Fabricante atual', lot_number: 'B2', expiry_date: '2027-02-03', purchase_date: '2026-02-01' },
      ],
    );
    expect(result).toMatchObject({ manufacturer_snapshot: 'Fabricante atual', lot_number: 'B2', expiration_date: '2027-02-03' });
  });
  it('usa marca e validade do cadastro quando a compra não informa esses dados', () => {
    const result = resolveApplicationProductDetails(
      { id: 'p', name: 'Gel', brand: 'Marca cadastrada', expiry_date: '2027-05-01' },
      [{ product_id: 'p', lot_number: 'LOTE-9', purchase_date: '2026-01-01' }],
    );
    expect(result).toMatchObject({ manufacturer_snapshot: 'Marca cadastrada', lot_number: 'LOTE-9', expiration_date: '2027-05-01' });
  });
  it('não reutiliza o lote de uma compra antiga quando a mais recente não tem lote', () => {
    const result = resolveApplicationProductDetails(
      { id: 'p', name: 'Produto' },
      [{ product_id: 'p', lot_number: 'ANTIGO', purchase_date: '2026-01-01' }, { product_id: 'p', purchase_date: '2026-02-01' }],
    );
    expect(result.lot_number).toBe('');
  });
});
