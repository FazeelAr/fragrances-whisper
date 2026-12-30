const assert = require('node:assert/strict');
const { z } = require('zod');

// Mirror schemas & helpers for isolated fast Node unit testing (no server/DB needed)
const imageUrlSchema = z
  .string()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('/') ||
      val.startsWith('data:image/'),
    'Must be a valid image URL, relative path, or uploaded image.'
  )
  .optional()
  .nullable();

const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().optional().nullable(),
  imageUrl: imageUrlSchema,
});

const addToCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(100),
  customization: z.string().max(500).optional(),
});

const productFilterSchema = z.object({
  categorySlug: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'UNISEX']).optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest', 'featured', 'best_seller']).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function getCartTotals(items, shippingFee = 200, freeThreshold = 5000) {
  const subtotal = items.reduce((sum, i) => sum + Number(i.priceAtAdd) * i.quantity, 0);
  const shipping = subtotal >= freeThreshold ? 0 : shippingFee;
  const tax = 0;
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

function runUnitTests() {
  console.log('=====================================================');
  console.log('         FRAGRANCES WHISPER UNIT TEST SUITE          ');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    process.stdout.write(`Unit: ${name.padEnd(50)} ... `);
    try {
      fn();
      console.log('\x1b[32mPASS\x1b[0m');
      passed++;
    } catch (err) {
      console.log(`\x1b[31mFAIL\x1b[0m: ${err.message}`);
      failed++;
    }
  }

  test('Category accepts https imageUrl', () => {
    const r = categorySchema.safeParse({
      name: "Men's",
      slug: 'mens',
      imageUrl: 'https://images.unsplash.com/photo-123.jpg',
    });
    assert.equal(r.success, true);
  });

  test('Category accepts relative local imageUrl', () => {
    const r = categorySchema.safeParse({
      name: "Women's",
      slug: 'womens',
      imageUrl: '/images/col-womens.jpg',
    });
    assert.equal(r.success, true);
  });

  test('Category accepts uploaded data:image base64', () => {
    const r = categorySchema.safeParse({
      name: 'Unisex',
      slug: 'unisex',
      imageUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    });
    assert.equal(r.success, true);
  });

  test('Category rejects file:// local disk path', () => {
    const r = categorySchema.safeParse({
      name: 'Bad Cat',
      slug: 'bad-cat',
      imageUrl: 'file:///C:/Users/test/image.png',
    });
    assert.equal(r.success, false);
  });

  test('Category rejects javascript: URL', () => {
    const r = categorySchema.safeParse({
      name: 'XSS Cat',
      slug: 'xss-cat',
      imageUrl: 'javascript:alert(1)',
    });
    assert.equal(r.success, false);
  });

  test('Category rejects uppercase/spaces in slug', () => {
    const r = categorySchema.safeParse({ name: 'Test', slug: 'Bad Slug!' });
    assert.equal(r.success, false);
  });

  test('Cart schema accepts valid customization note', () => {
    const r = addToCartSchema.safeParse({
      productId: 'prod-123',
      quantity: 2,
      customization: 'Name: Aisha | Note: Happy Birthday!',
    });
    assert.equal(r.success, true);
  });

  test('Cart schema rejects customization over 500 chars', () => {
    const r = addToCartSchema.safeParse({
      productId: 'prod-123',
      quantity: 1,
      customization: 'a'.repeat(501),
    });
    assert.equal(r.success, false);
  });

  test('Cart schema rejects zero or negative quantity', () => {
    assert.equal(addToCartSchema.safeParse({ productId: 'p1', quantity: 0 }).success, false);
    assert.equal(addToCartSchema.safeParse({ productId: 'p1', quantity: -3 }).success, false);
  });

  test('Cart schema rejects quantity above 100', () => {
    assert.equal(addToCartSchema.safeParse({ productId: 'p1', quantity: 101 }).success, false);
  });

  test('Product filter accepts best_seller sort', () => {
    const r = productFilterSchema.safeParse({ gender: 'MALE', sort: 'best_seller' });
    assert.equal(r.success, true);
    assert.equal(r.data.page, 1);
  });

  test('Product filter rejects invalid gender', () => {
    assert.equal(productFilterSchema.safeParse({ gender: 'KIDS' }).success, false);
  });

  test('slugify formats product and category names cleanly', () => {
    assert.equal(slugify("Men's Luxury Oud!"), 'mens-luxury-oud');
    assert.equal(slugify('Gift Sets / Tester Box'), 'gift-sets-tester-box');
  });

  test('Cart totals charge 200 PKR shipping below 5000', () => {
    const t = getCartTotals([{ priceAtAdd: '2499', quantity: 2 }]);
    assert.equal(t.subtotal, 4998);
    assert.equal(t.shipping, 200);
    assert.equal(t.total, 5198);
  });

  test('Cart totals waive shipping at 5000 PKR threshold', () => {
    const t = getCartTotals([{ priceAtAdd: '2500', quantity: 2 }]);
    assert.equal(t.subtotal, 5000);
    assert.equal(t.shipping, 0);
    assert.equal(t.total, 5000);
  });

  console.log('\n-----------------------------------------------------');
  console.log(`Results: \x1b[32m${passed} Passed\x1b[0m, \x1b[${failed > 0 ? '31' : '32'}m${failed} Failed\x1b[0m out of ${passed + failed} unit tests`);
  console.log('-----------------------------------------------------\n');

  if (failed > 0) process.exit(1);
}

runUnitTests();
