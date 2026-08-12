'use strict';

const request = require('supertest');
const app = require('../src/app');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

const api = '/api/v1';

async function makeProduct() {
  const category = await Category.create({ name: 'Men' });
  return Product.create({
    title: 'Test Tee',
    description: 'A great test t-shirt for unit testing',
    category: category._id,
    basePrice: 25,
    variants: [{ sku: 'SKU-1', size: 'M', color: 'Black', price: 25, stock: 10 }],
  });
}

describe('Products', () => {
  it('lists published products with pagination meta', async () => {
    await makeProduct();
    const res = await request(app).get(`${api}/products`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
    expect(res.body.meta.total).toBe(1);
  });

  it('fetches a product by slug', async () => {
    const p = await makeProduct();
    const res = await request(app).get(`${api}/products/${p.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Test Tee');
    expect(res.body.data.finalPrice).toBeDefined();
  });

  it('returns 404 for unknown product', async () => {
    const res = await request(app).get(`${api}/products/does-not-exist`);
    expect(res.status).toBe(404);
  });

  it('requires auth to create a product', async () => {
    const res = await request(app).post(`${api}/products`).send({});
    expect(res.status).toBe(401);
  });
});
