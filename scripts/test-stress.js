const http = require('http');

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const TARGET_PATHS = [
  '/',
  '/products',
  '/products?gender=MALE',
  '/products?gender=FEMALE',
  '/categories/mens',
  '/categories/womens',
  '/categories/unisex',
  '/cart',
  '/login',
  '/api/auth/session',
];

function hitEndpoint(path) {
  const start = Date.now();
  return new Promise((resolve) => {
    const url = new URL(path, BASE_URL);
    const req = http.request(
      url,
      {
        method: 'GET',
        timeout: 20000,
        headers: { 'User-Agent': 'FragrancesWhisper-StressTest/1.0' },
      },
      (res) => {
        res.resume(); // drain response body
        res.on('end', () => {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 400,
            statusCode: res.statusCode,
            durationMs: Date.now() - start,
            path,
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, statusCode: 0, durationMs: Date.now() - start, path, error: 'TIMEOUT' });
    });
    req.on('error', (err) => {
      resolve({ ok: false, statusCode: 0, durationMs: Date.now() - start, path, error: err.message });
    });
    req.end();
  });
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

async function runWave(label, concurrency, totalRequests) {
  const results = [];
  let nextIdx = 0;
  const waveStart = Date.now();

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= totalRequests) break;
      const path = TARGET_PATHS[i % TARGET_PATHS.length];
      results.push(await hitEndpoint(path));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  const totalTimeSec = (Date.now() - waveStart) / 1000;

  const durations = results.map((r) => r.durationMs).sort((a, b) => a - b);
  const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
  const errors = results.filter((r) => !r.ok);
  const statusCounts = {};
  for (const r of results) {
    statusCounts[r.statusCode] = (statusCounts[r.statusCode] || 0) + 1;
  }

  console.log(`\nWave: ${label} (${concurrency} concurrent, ${totalRequests} total requests)`);
  console.log(`  Duration   : ${totalTimeSec.toFixed(2)}s  |  Throughput: ${(totalRequests / totalTimeSec).toFixed(1)} req/s`);
  console.log(`  Latency ms : min=${durations[0]}  p50=${percentile(durations, 50)}  avg=${avg.toFixed(0)}  p95=${percentile(durations, 95)}  p99=${percentile(durations, 99)}  max=${durations[durations.length - 1]}`);
  console.log(`  Statuses   : ${JSON.stringify(statusCounts)}`);
  console.log(`  Errors     : ${errors.length} (${((errors.length / totalRequests) * 100).toFixed(1)}%)`);

  return { errors, totalRequests };
}

async function main() {
  console.log('=====================================================');
  console.log('       FRAGRANCES WHISPER STRESS TEST SUITE          ');
  console.log(`       Target: ${BASE_URL}`);
  console.log('=====================================================');

  // Warmup single hit to homepage
  await hitEndpoint('/');

  const waves = [
    await runWave('Light Load', 10, 30),
    await runWave('Medium Load', 20, 40),
    await runWave('Heavy Burst', 35, 70),
  ];

  const totalErrors = waves.reduce((sum, w) => sum + w.errors.length, 0);
  const totalReqs = waves.reduce((sum, w) => sum + w.totalRequests, 0);

  console.log('\n-----------------------------------------------------');
  console.log(`Overall: ${totalReqs - totalErrors}/${totalReqs} succeeded, ${totalErrors} failed`);
  console.log('-----------------------------------------------------\n');

  if (totalErrors > 0) {
    const sample = waves.flatMap((w) => w.errors).slice(0, 5);
    console.log('Sample errors:', sample);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
