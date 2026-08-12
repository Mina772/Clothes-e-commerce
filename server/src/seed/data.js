'use strict';

/**
 * Deterministic seed dataset for local development and demos.
 */
const categories = [
  { name: 'Men', description: "Men's fashion & clothing", sortOrder: 1 },
  { name: 'Women', description: "Women's fashion & clothing", sortOrder: 2 },
  { name: 'Kids', description: 'Kids clothing', sortOrder: 3 },
  { name: 'Accessories', description: 'Bags, belts and more', sortOrder: 4 },
];

const subcategories = [
  { name: 'T-Shirts', parent: 'Men' },
  { name: 'Jeans', parent: 'Men' },
  { name: 'Jackets', parent: 'Men' },
  { name: 'Dresses', parent: 'Women' },
  { name: 'Tops', parent: 'Women' },
  { name: 'Skirts', parent: 'Women' },
];

const brands = [
  { name: 'Aurora', description: 'Modern minimalist apparel' },
  { name: 'Northline', description: 'Premium denim & outerwear' },
  { name: 'Velvet & Co', description: 'Elegant womenswear' },
  { name: 'Rookie', description: 'Playful kidswear' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const COLORS = [
  { color: 'Black', colorHex: '#111111' },
  { color: 'White', colorHex: '#f8f8f8' },
  { color: 'Navy', colorHex: '#1f2a44' },
  { color: 'Olive', colorHex: '#5b6236' },
];

const IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
  'https://images.unsplash.com/photo-1520975916090-3105956dac38?w=800',
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800',
];

const productBlueprints = [
  { title: 'Essential Cotton Tee', category: 'Men', subcategory: 'T-Shirts', brand: 'Aurora', gender: 'men', basePrice: 24.99, discountPercent: 10 },
  { title: 'Slim Fit Denim Jeans', category: 'Men', subcategory: 'Jeans', brand: 'Northline', gender: 'men', basePrice: 69.99, discountPercent: 0 },
  { title: 'Quilted Bomber Jacket', category: 'Men', subcategory: 'Jackets', brand: 'Northline', gender: 'men', basePrice: 129.99, discountPercent: 15 },
  { title: 'Floral Summer Dress', category: 'Women', subcategory: 'Dresses', brand: 'Velvet & Co', gender: 'women', basePrice: 89.99, discountPercent: 20 },
  { title: 'Ribbed Knit Top', category: 'Women', subcategory: 'Tops', brand: 'Velvet & Co', gender: 'women', basePrice: 39.99, discountPercent: 0 },
  { title: 'Pleated Midi Skirt', category: 'Women', subcategory: 'Skirts', brand: 'Aurora', gender: 'women', basePrice: 54.99, discountPercent: 5 },
  { title: 'Kids Graphic Hoodie', category: 'Kids', subcategory: null, brand: 'Rookie', gender: 'kids', basePrice: 34.99, discountPercent: 0 },
  { title: 'Leather Crossbody Bag', category: 'Accessories', subcategory: null, brand: 'Aurora', gender: 'unisex', basePrice: 79.99, discountPercent: 10 },
];

const coupons = [
  { code: 'WELCOME10', description: '10% off your first order', type: 'percentage', value: 10, minOrderAmount: 0, maxDiscount: 30, perUserLimit: 1 },
  { code: 'FASHION20', description: '20% off orders over $150', type: 'percentage', value: 20, minOrderAmount: 150, maxDiscount: 60, perUserLimit: 2 },
  { code: 'FREESHIP', description: '$10 flat discount', type: 'fixed', value: 10, minOrderAmount: 50, perUserLimit: 5 },
];

module.exports = { categories, subcategories, brands, coupons, productBlueprints, SIZES, COLORS, IMAGES };
