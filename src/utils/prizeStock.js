// `allowed-prize-types` reports the same hasStock for every service, while
// `prize/types-with-subtypes` is per service. This merge only ever turns stock
// off: the type flag rules, and when it is missing the subtypes decide.
export function mergeServiceStock(products, serviceTypes) {
  if (!Array.isArray(serviceTypes)) return products;
  const byTypeId = new Map(
    serviceTypes.map((type) => [Number(type.prizeTypeId), type]),
  );

  return products.map((product) => {
    const serviceType = byTypeId.get(Number(product.prizeTypeId));
    if (!serviceType) return product;

    const serviceSubtypes = serviceType.subtypes ?? [];
    const typeHasStock =
      serviceType.hasStock ??
      (serviceSubtypes.length === 0 ||
        serviceSubtypes.some((subtype) => subtype.hasStock !== false));
    const emptySubtypeIds = new Set(
      serviceSubtypes
        .filter((subtype) => subtype.hasStock === false)
        .map((subtype) => Number(subtype.id)),
    );

    return {
      ...product,
      hasStock: typeHasStock === false ? false : product.hasStock,
      subtypes:
        product.subtypes &&
        product.subtypes.map((subtype) =>
          typeHasStock === false || emptySubtypeIds.has(Number(subtype.id))
            ? { ...subtype, hasStock: false }
            : subtype,
        ),
    };
  });
}
