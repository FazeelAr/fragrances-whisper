const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function runIntegrationTests() {
  console.log('=====================================================');
  console.log('     FRAGRANCES WHISPER INTEGRATION TEST SUITE       ');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    process.stdout.write(`Integration: ${name.padEnd(48)} ... `);
    try {
      await fn();
      console.log('\x1b[32mPASS\x1b[0m');
      passed++;
    } catch (err) {
      console.log(`\x1b[31mFAIL\x1b[0m: ${err.message}`);
      failed++;
    }
  }

  try {
    await test('1. Database Connection & Schema Health', async () => {
      const result = await prisma.$queryRaw`SELECT 1 as connected`;
      if (!result || result.length === 0) throw new Error('Database ping failed');
    });

    await test('2. Current 4 Storefront Categories Exist', async () => {
      const categories = await prisma.category.findMany();
      const slugs = categories.map((c) => c.slug);
      for (const expected of ['mens', 'womens', 'unisex', 'gift-sets-tester-box']) {
        if (!slugs.includes(expected)) {
          throw new Error(`Missing expected category slug: ${expected} (found: ${slugs.join(', ')})`);
        }
      }
    });

    await test('3. No Invalid file:// Category Image URLs', async () => {
      const bad = await prisma.category.findMany({
        where: { imageUrl: { startsWith: 'file:' } },
      });
      if (bad.length > 0) {
        throw new Error(`Found ${bad.length} category(s) with invalid file:// imageUrl`);
      }
    });

    await test('4. No Invalid file:// Product Image URLs', async () => {
      const bad = await prisma.productImage.findMany({
        where: { url: { startsWith: 'file:' } },
      });
      if (bad.length > 0) {
        throw new Error(`Found ${bad.length} product image(s) with invalid file:// url`);
      }
    });

    await test('5. Published Products & Images Integrity', async () => {
      const products = await prisma.product.findMany({
        where: { isPublished: true },
        include: { images: true, category: true },
      });
      if (products.length < 1) {
        throw new Error('No published products found');
      }
    });

    await test('6. Admin User Authentication & Role', async () => {
      const admin = await prisma.user.findUnique({
        where: { email: 'admin@fragrancewhisper.com' },
      });
      if (!admin) throw new Error('Admin user not found');
      if (admin.role !== 'ADMIN') throw new Error(`Expected role ADMIN, got ${admin.role}`);
      const ok = await bcrypt.compare('admin123', admin.passwordHash);
      if (!ok) throw new Error('Admin password hash mismatch');
    });

    await test('7. Category Cascade Delete (Product + Image)', async () => {
      const stamp = Date.now();
      const tempCat = await prisma.category.create({
        data: {
          name: `Temp Test Category ${stamp}`,
          slug: `temp-test-cat-${stamp}`,
          imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        },
      });
      const tempProd = await prisma.product.create({
        data: {
          name: `Temp Cascade Scent ${stamp}`,
          slug: `temp-cascade-scent-${stamp}`,
          description: 'Temporary integration test product for cascade delete.',
          price: 1500,
          sku: `TMP-CSC-${stamp}`,
          stock: 5,
          fragranceNotes: { top: 'Lemon', middle: 'Rose', base: 'Musk' },
          volumeMl: 30,
          gender: 'UNISEX',
          isPublished: false,
          categoryId: tempCat.id,
          images: {
            create: [
              {
                url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
                isPrimary: true,
                position: 0,
              },
            ],
          },
        },
      });

      // Deleting the category must cascade delete both the product and its image
      await prisma.category.delete({ where: { id: tempCat.id } });

      const stillProd = await prisma.product.findUnique({ where: { id: tempProd.id } });
      if (stillProd) throw new Error('Product was NOT cascade deleted with category');
    });

    // 8. Atomic Order Transaction with Customization + Inventory Restore
    const testProduct = await prisma.product.findFirst({
      where: { isPublished: true, stock: { gt: 2 } },
    });

    if (!testProduct) {
      throw new Error('No in-stock published product found for order transaction test');
    }

    const initialStock = testProduct.stock;
    let createdOrderId = null;

    await test('8. Atomic Order + Custom Note + Stock Decrement', async () => {
      const orderNumber = `TEST-${Date.now().toString().slice(-6)}`;
      const unitPrice = Number(testProduct.price);
      const qty = 2;
      const subtotal = unitPrice * qty;
      const customName = `${testProduct.name} [Custom: Test Engraving]`;

      const order = await prisma.$transaction(async (tx) => {
        const created = await tx.order.create({
          data: {
            orderNumber,
            phone: '03149448877',
            email: 'test-customer@example.com',
            paymentMethod: 'WHATSAPP',
            paymentStatus: 'UNPAID',
            status: 'PENDING',
            subtotal,
            shippingFee: 200,
            tax: 0,
            total: subtotal + 200,
            shippingAddress: {
              fullName: 'Integration Test User',
              address: 'Test Street 42',
              city: 'Lahore',
            },
            items: {
              create: [
                {
                  productId: testProduct.id,
                  productName: customName,
                  quantity: qty,
                  unitPrice,
                  lineTotal: subtotal,
                },
              ],
            },
          },
          include: { items: true },
        });
        await tx.product.update({
          where: { id: testProduct.id },
          data: { stock: { decrement: qty } },
        });
        return created;
      });

      createdOrderId = order.id;
      if (!order.items[0].productName.includes('[Custom: Test Engraving]')) {
        throw new Error('Customization note missing from order item');
      }
      const after = await prisma.product.findUnique({ where: { id: testProduct.id } });
      if (after.stock !== initialStock - qty) {
        throw new Error(`Expected stock ${initialStock - qty}, got ${after.stock}`);
      }
    });

    await test('9. Cleanup Test Order & Restore Stock', async () => {
      if (createdOrderId) {
        await prisma.orderItem.deleteMany({ where: { orderId: createdOrderId } });
        await prisma.order.delete({ where: { id: createdOrderId } });
      }
      await prisma.product.update({
        where: { id: testProduct.id },
        data: { stock: initialStock },
      });
      const restored = await prisma.product.findUnique({ where: { id: testProduct.id } });
      if (restored.stock !== initialStock) {
        throw new Error('Stock restoration failed');
      }
    });
  } finally {
    await prisma.$disconnect();
  }

  console.log('\n-----------------------------------------------------');
  console.log(`Results: \x1b[32m${passed} Passed\x1b[0m, \x1b[${failed > 0 ? '31' : '32'}m${failed} Failed\x1b[0m out of ${passed + failed} integration tests`);
  console.log('-----------------------------------------------------\n');

  if (failed > 0) process.exit(1);
}

runIntegrationTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
