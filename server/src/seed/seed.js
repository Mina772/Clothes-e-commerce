'use strict';

/* eslint-disable no-console */
const mongoose = require('mongoose');
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { ROLES } = require('../config/rbac');

const User = require('../models/User');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');

const data = require('./data');

async function clearAll() {
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Brand.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    Wishlist.deleteMany({}),
    Notification.deleteMany({}),
  ]);
}

function buildVariants(basePrice) {
  const variants = [];
  data.SIZES.forEach((size) => {
    data.COLORS.forEach((c) => {
      variants.push({
        sku: `SKU-${size}-${c.color.slice(0, 2).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
        barcode: String(Math.floor(Math.random() * 1e12)),
        size,
        color: c.color,
        colorHex: c.colorHex,
        price: basePrice,
        compareAtPrice: Math.round(basePrice * 1.2 * 100) / 100,
        stock: Math.floor(Math.random() * 40) + 5,
      });
    });
  });
  return variants;
}

async function seed() {
  await connectDB();
  console.log('Connected. Clearing collections...');
  await clearAll();

  // Users
  const [admin, manager, customer] = await User.create([
    { name: 'Site Admin', email: 'admin@fashionstore.com', password: 'Admin@1234', role: ROLES.ADMIN, isEmailVerified: true },
    { name: 'Store Manager', email: 'manager@fashionstore.com', password: 'Manager@1234', role: ROLES.MANAGER, isEmailVerified: true },
    {
      name: 'Jane Customer',
      email: 'customer@fashionstore.com',
      password: 'Customer@1234',
      role: ROLES.CUSTOMER,
      isEmailVerified: true,
      addresses: [
        {
          label: 'Home', fullName: 'Jane Customer', phone: '+1 555 0100',
          line1: '123 Market St', city: 'San Francisco', state: 'CA',
          postalCode: '94103', country: 'US', isDefault: true,
        },
      ],
    },
  ]);
  console.log('Seeded users (admin/manager/customer).');

  // Categories & subcategories
  const catMap = {};
  for (const c of data.categories) {
    // eslint-disable-next-line no-await-in-loop
    catMap[c.name] = await Category.create(c);
  }
  for (const s of data.subcategories) {
    // eslint-disable-next-line no-await-in-loop
    const sub = await Category.create({ name: s.name, parent: catMap[s.parent]._id });
    catMap[`${s.parent}/${s.name}`] = sub;
  }
  console.log('Seeded categories & subcategories.');

  // Brands
  const brandMap = {};
  for (const b of data.brands) {
    // eslint-disable-next-line no-await-in-loop
    brandMap[b.name] = await Brand.create(b);
  }
  console.log('Seeded brands.');

  // Products
  const products = [];
  for (let i = 0; i < data.productBlueprints.length; i += 1) {
    const bp = data.productBlueprints[i];
    const images = [data.IMAGES[i % data.IMAGES.length], data.IMAGES[(i + 1) % data.IMAGES.length]].map((url) => ({ url, alt: bp.title }));
    // eslint-disable-next-line no-await-in-loop
    const product = await Product.create({
      title: bp.title,
      description: `${bp.title} — crafted from premium materials for everyday comfort and style. Designed by ${bp.brand}.`,
      summary: `${bp.title} by ${bp.brand}`,
      category: catMap[bp.category]._id,
      subcategory: bp.subcategory ? catMap[`${bp.category}/${bp.subcategory}`]._id : null,
      brand: brandMap[bp.brand]._id,
      gender: bp.gender,
      material: 'Cotton blend',
      tags: [bp.category.toLowerCase(), bp.gender, bp.brand.toLowerCase()],
      images,
      basePrice: bp.basePrice,
      discountPercent: bp.discountPercent,
      variants: buildVariants(bp.basePrice),
      isFeatured: i < 4,
      isPublished: true,
    });
    products.push(product);
  }
  console.log(`Seeded ${products.length} products.`);

  // Coupons
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  await Coupon.create(data.coupons.map((c) => ({ ...c, expiresAt })));
  console.log('Seeded coupons.');

  // A sample delivered order + review for the customer
  const p = products[0];
  const variant = p.variants[0];
  const subtotal = Math.round(variant.price * 2 * 100) / 100;
  const order = await Order.create({
    user: customer._id,
    items: [
      {
        product: p._id, variantId: variant._id, sku: variant.sku, title: p.title,
        image: p.images[0].url, size: variant.size, color: variant.color,
        price: variant.price, quantity: 2,
      },
    ],
    shippingAddress: {
      fullName: 'Jane Customer', phone: '+1 555 0100', line1: '123 Market St',
      city: 'San Francisco', state: 'CA', postalCode: '94103', country: 'US',
    },
    pricing: { subtotal, discount: 0, shipping: 9.99, tax: Math.round(subtotal * 0.08 * 100) / 100, total: Math.round((subtotal + 9.99 + subtotal * 0.08) * 100) / 100 },
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    status: 'delivered',
    deliveredAt: new Date(),
  });

  await Review.create({
    product: p._id, user: customer._id, rating: 5,
    title: 'Love it!', comment: 'Great quality and perfect fit.', isVerifiedPurchase: true,
  });

  await Wishlist.create({ user: customer._id, products: [products[1]._id, products[3]._id] });

  console.log(`Seeded sample order ${order.orderNumber}, review and wishlist.`);

  console.log('\n✅ Seed complete. Demo accounts:');
  console.log('   admin@fashionstore.com    / Admin@1234');
  console.log('   manager@fashionstore.com  / Manager@1234');
  console.log('   customer@fashionstore.com / Customer@1234');
}

async function destroy() {
  await connectDB();
  await clearAll();
  console.log('🗑️  All collections cleared.');
}

(async () => {
  try {
    if (process.argv.includes('--destroy')) {
      await destroy();
    } else {
      await seed();
    }
    await disconnectDB();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
})();
