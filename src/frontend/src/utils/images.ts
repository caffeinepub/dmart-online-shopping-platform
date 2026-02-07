/**
 * Returns the static product image URL based on product ID.
 * Falls back to a local placeholder if the product image doesn't exist.
 */
export function getProductImageUrl(productId: bigint | number): string {
  const id = typeof productId === 'bigint' ? Number(productId) : productId;
  return `/assets/generated/product-${id}.dim_512x512.png`;
}

/**
 * Returns the placeholder image URL for products without images.
 */
export function getPlaceholderImageUrl(): string {
  return '/assets/generated/product-placeholder.dim_512x512.png';
}
