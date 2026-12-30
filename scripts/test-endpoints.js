const http = require('http');

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

function fetchUrl(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const req = http.request(url, {
      method: options.method || 'GET',
      timeout: 15000,
      headers: {
        'User-Agent': 'FragrancesWhisper-Tester/2.0',
        ...(options.headers || {}),
      },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out after 15s'));
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

async function runEndpointTests() {
  console.log('=====================================================');
  console.log('      FRAGRANCES WHISPER ENDPOINT TEST SUITE         ');
  console.log(`      Target: ${BASE_URL}`);
  console.log('=====================================================\n');

  const tests = [
    {
      name: 'Homepage (GET /)',
      path: '/',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Fragrances') && b.includes('30ml Collection'),
    },
    {
      name: 'Product Catalog (GET /products)',
      path: '/products',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Shop All Fragrances'),
    },
    {
      name: "Men's Filter (GET /products?gender=MALE)",
      path: '/products?gender=MALE',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Fragrances'),
    },
    {
      name: "Women's Filter (GET /products?gender=FEMALE)",
      path: '/products?gender=FEMALE',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Fragrances'),
    },
    {
      name: 'Unisex Filter (GET /products?gender=UNISEX)',
      path: '/products?gender=UNISEX',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Fragrances'),
    },
    {
      name: 'Best Seller Sort (GET /products?sort=best_seller)',
      path: '/products?sort=best_seller',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Fragrances'),
    },
    {
      name: "Category: Men's (GET /categories/mens)",
      path: '/categories/mens',
      expectedStatus: [200],
      checkContent: (b) => b.includes("Men's") || b.includes('Men&#x27;s'),
    },
    {
      name: "Category: Women's (GET /categories/womens)",
      path: '/categories/womens',
      expectedStatus: [200],
      checkContent: (b) => b.includes("Women's") || b.includes('Women&#x27;s'),
    },
    {
      name: 'Category: Unisex (GET /categories/unisex)',
      path: '/categories/unisex',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Unisex'),
    },
    {
      name: 'Category: Gift Sets (GET /categories/gift-sets-tester-box)',
      path: '/categories/gift-sets-tester-box',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Gift Sets'),
    },
    {
      name: 'Shopping Cart Page (GET /cart)',
      path: '/cart',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Cart'),
    },
    {
      name: 'Admin Login Portal (GET /login)',
      path: '/login',
      expectedStatus: [200],
      checkContent: (b) => b.includes('Admin') && b.includes('Portal'),
    },
    {
      name: 'Admin Dashboard Auth Guard (GET /admin)',
      path: '/admin',
      expectedStatus: [307, 308, 302],
      checkHeader: (h) => h.location && h.location.includes('/login'),
    },
    {
      name: 'Admin Products Auth Guard (GET /admin/products)',
      path: '/admin/products',
      expectedStatus: [307, 308, 302],
      checkHeader: (h) => h.location && h.location.includes('/login'),
    },
    {
      name: 'Admin Categories Auth Guard (GET /admin/categories)',
      path: '/admin/categories',
      expectedStatus: [307, 308, 302],
      checkHeader: (h) => h.location && h.location.includes('/login'),
    },
    {
      name: 'Admin Orders Auth Guard (GET /admin/orders)',
      path: '/admin/orders',
      expectedStatus: [307, 308, 302],
      checkHeader: (h) => h.location && h.location.includes('/login'),
    },
    {
      name: 'Disabled Sign-Up Route (GET /register -> 404)',
      path: '/register',
      expectedStatus: [404],
    },
    {
      name: 'Unknown Route Check (GET /random-404 -> 404)',
      path: '/random-404',
      expectedStatus: [404],
    },
    {
      name: 'NextAuth CSRF API (GET /api/auth/csrf)',
      path: '/api/auth/csrf',
      expectedStatus: [200],
      checkContent: (b) => b.includes('csrfToken'),
    },
    {
      name: 'NextAuth Session API (GET /api/auth/session)',
      path: '/api/auth/session',
      expectedStatus: [200],
    },
    {
      name: 'Zoomed Rounded Favicon (GET /favicon.png)',
      path: '/favicon.png',
      expectedStatus: [200],
      checkHeader: (h) => (h['content-type'] || '').includes('image/png'),
    },
    {
      name: 'Brand Logo Asset (GET /logo.jpg)',
      path: '/logo.jpg',
      expectedStatus: [200],
      checkHeader: (h) => (h['content-type'] || '').includes('image/jpeg'),
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    process.stdout.write(`Testing: ${test.name.padEnd(56)} ... `);
    try {
      const res = await fetchUrl(test.path);
      const statusOk = test.expectedStatus.includes(res.statusCode);
      const contentOk = test.checkContent ? test.checkContent(res.body) : true;
      const headerOk = test.checkHeader ? test.checkHeader(res.headers) : true;

      if (statusOk && contentOk && headerOk) {
        console.log(`\x1b[32mPASS\x1b[0m (${res.statusCode})`);
        passed++;
      } else {
        console.log(`\x1b[31mFAIL\x1b[0m (Got: ${res.statusCode}, expected: ${test.expectedStatus.join('/')})`);
        failed++;
      }
    } catch (err) {
      console.log(`\x1b[31mERROR\x1b[0m (${err.message})`);
      failed++;
    }
  }

  console.log('\n-----------------------------------------------------');
  console.log(`Results: \x1b[32m${passed} Passed\x1b[0m, \x1b[${failed > 0 ? '31' : '32'}m${failed} Failed\x1b[0m out of ${tests.length} endpoints`);
  console.log('-----------------------------------------------------\n');

  if (failed > 0) process.exit(1);
}

runEndpointTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
