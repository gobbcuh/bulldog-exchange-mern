export function usesSizeInventory(product) {
  return Boolean(
    product?.has_sizes &&
      Array.isArray(product.size_stock) &&
      product.size_stock.length > 0
  );
}

export function getStockForSize(product, size = "") {
  if (usesSizeInventory(product)) {
    const stock = product.size_stock.find(
      (entry) => entry.size === size
    )?.stock;
    return Number.isSafeInteger(stock) ? stock : 0;
  }

  const stock = Number(product?.stock);
  return Number.isSafeInteger(stock) ? stock : 0;
}

export function getQuantityInCart(
  cart,
  productId,
  size,
  sizeSpecific
) {
  return cart
    .filter(
      (item) =>
        item.productId === productId &&
        (!sizeSpecific || item.size === size)
    )
    .reduce((total, item) => total + item.quantity, 0);
}
