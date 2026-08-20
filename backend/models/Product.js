/**
 * Product model (SCAFFOLD).
 * Field shapes mirror /data/products.json so the frontend's demo
 * data and a real DB-backed API return identical JSON.
 *
 * With a real database (e.g. PostgreSQL via Prisma/Sequelize), this
 * file would define the schema instead of a plain shape comment:
 *
 *   Product { id, sku, name, categoryId, price, compareAtPrice,
 *             material, description, tags[], createdAt, updatedAt }
 *   ProductImage { id, productId, url, sortOrder }
 *   ProductVariant { id, productId, size, color, stock }
 */
module.exports = {
  shape: {
    id: 'string', sku: 'string', name: 'string', category: 'string',
    price: 'number', compareAtPrice: 'number|null', colors: 'string[]',
    sizes: 'string[]', stock: 'Record<size, number>', material: 'string',
    description: 'string', tags: 'string[]', images: 'string[]'
  }
};
