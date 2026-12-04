export interface ApplicationProductSource {
  id: string;
  name: string;
  brand?: string | null;
  unit?: string | null;
  expiry_date?: string | null;
}

export interface ApplicationPurchaseSource {
  product_id: string;
  manufacturer?: string | null;
  lot_number?: string | null;
  expiry_date?: string | null;
  purchase_date?: string | null;
  created_at?: string | null;
}

export function latestProductPurchase(
  productId: string,
  purchases: readonly ApplicationPurchaseSource[],
): ApplicationPurchaseSource | undefined {
  return purchases
    .filter((purchase) => purchase.product_id === productId)
    .sort((a, b) => {
      const byPurchaseDate = (b.purchase_date ?? '').localeCompare(a.purchase_date ?? '');
      return byPurchaseDate || (b.created_at ?? '').localeCompare(a.created_at ?? '');
    })[0];
}

/** A compra mais recente fornece lote/validade; o cadastro cobre dados ausentes. */
export function resolveApplicationProductDetails(
  product: ApplicationProductSource,
  purchases: readonly ApplicationPurchaseSource[],
) {
  const latest = latestProductPurchase(product.id, purchases);
  return {
    product_id: product.id,
    product_name_snapshot: product.name,
    manufacturer_snapshot: latest?.manufacturer || product.brand || '',
    lot_number: latest?.lot_number || '',
    expiration_date: latest?.expiry_date || product.expiry_date || '',
    unit: product.unit || 'ml',
  };
}
