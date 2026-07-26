const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const outRoot =
  process.env.RESPONSIVE_AUDIT_OUT ||
  path.join(root, 'responsive-audit-out');
const port = Number(process.env.RESPONSIVE_AUDIT_PORT || 5188);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const viewports = [
  { name: 'mobile-320', width: 320, height: 760 },
  { name: 'mobile-360', width: 360, height: 780 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-landscape', width: 844, height: 390 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'tablet-1024', width: 1024, height: 768 },
  { name: 'desktop-1366', width: 1366, height: 900 },
];

const scenarios = [
  { name: 'landing', hash: '#/' },
  { name: 'booking-service', hash: '#/booking' },
  {
    name: 'booking-barber',
    hash: '#/booking',
    run: async (page) => {
      await page.locator('.select-grid .opt').first().click();
      await page.getByRole('button', { name: /Lanjut/ }).click();
    },
  },
  {
    name: 'booking-schedule',
    hash: '#/booking',
    run: async (page) => {
      await page.locator('.select-grid .opt').first().click();
      await page.getByRole('button', { name: /Lanjut/ }).click();
      await page.locator('.opt-any-barber').click();
      await page.getByRole('button', { name: /Lanjut Pilih Jadwal/ }).click();
    },
  },
  { name: 'admin-login', hash: '#/admin' },
  {
    name: 'admin-booking',
    hash: '#/admin',
    run: async (page) => {
      await page.locator('#pin').fill('1234');
      await page.getByRole('button', { name: 'Masuk' }).click();
    },
  },
  {
    name: 'admin-services',
    hash: '#/admin',
    run: async (page) => {
      await page.locator('#pin').fill('1234');
      await page.getByRole('button', { name: 'Masuk' }).click();
      await page.getByRole('button', { name: /Layanan/ }).click();
    },
  },
  {
    name: 'admin-barbers',
    hash: '#/admin',
    run: async (page) => {
      await page.locator('#pin').fill('1234');
      await page.getByRole('button', { name: 'Masuk' }).click();
      await page.getByRole('button', { name: /Barber/ }).click();
    },
  },
  {
    name: 'admin-reports',
    hash: '#/admin',
    run: async (page) => {
      await page.locator('#pin').fill('1234');
      await page.getByRole('button', { name: 'Masuk' }).click();
      await page.getByRole('button', { name: /Laporan/ }).click();
    },
  },
  { name: 'review-empty', hash: '#/review' },
  {
    name: 'review-found',
    hash: '#/review?code=KM-UYJD3',
    run: async (page) => {
      await page.evaluate(() => {
        const booking = {
          id: 'bk_review_audit',
          code: 'KM-UYJD3',
          serviceIds: ['s8'],
          barberId: 'b1',
          date: toISO(new Date()),
          time: '11:00',
          name: 'Audit Review',
          phone: '081234567899',
          email: '',
          note: '',
          status: 'selesai',
          createdAt: Date.now(),
          rating: null,
          review: '',
          ratedAt: null,
        };
        store.bookings = store.bookings.filter((item) => item.code !== booking.code);
        store.bookings.push(booking);
        saveStore();
        renderReview();
      });
      await page.waitForTimeout(150);
    },
  },
];

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const pathname = decodeURIComponent(url.pathname);
    const filePath = path.resolve(root, pathname === '/' ? 'index.html' : pathname.slice(1));

    if (!filePath.startsWith(root)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'content-type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function evaluate(page, viewport) {
  return page.evaluate(({ viewport }) => {
    const allowedScrollContainers = [
      '.date-scroll',
      '.stepper',
      '.result-gallery',
      '.admin-side',
      '.table-scroll',
      '.nav-links',
    ];

    const isVisible = (el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    };

    const isAllowedScrollContent = (el) =>
      allowedScrollContainers.some((selector) => el.closest(selector));

    const label = (el) =>
      (el.getAttribute('aria-label') || el.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 90);

    const all = [...document.querySelectorAll('body *')].filter(isVisible);
    const pageOverflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth;
    const offscreen = all
      .filter((el) => !isAllowedScrollContent(el))
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return { el, rect };
      })
      .filter(({ rect }) => rect.left < -1 || rect.right > window.innerWidth + 1)
      .slice(0, 12)
      .map(({ el, rect }) => ({
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className : '',
        text: label(el),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      }));

    const textOverflow = all
      .filter((el) => !isAllowedScrollContent(el))
      .filter((el) => {
        const style = getComputedStyle(el);
        return style.overflowX === 'visible' && el.scrollWidth > el.clientWidth + 1;
      })
      .slice(0, 12)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className : '',
        text: label(el),
        clientWidth: el.clientWidth,
        scrollWidth: el.scrollWidth,
      }));

    const touchTargetIssues =
      viewport.width <= 768
        ? [...document.querySelectorAll('a, button, input, select, textarea, [onclick]')]
            .filter(isVisible)
            .filter((el) => !el.disabled && !el.closest('[aria-hidden="true"]'))
            .map((el) => ({ el, rect: el.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width < 44 || rect.height < 44)
            .slice(0, 12)
            .map(({ el, rect }) => ({
              tag: el.tagName.toLowerCase(),
              className: typeof el.className === 'string' ? el.className : '',
              text: label(el),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            }))
        : [];

    const avatarRatioIssues = [...document.querySelectorAll('.avatar')]
      .filter(isVisible)
      .map((el) => ({ el, rect: el.getBoundingClientRect() }))
      .filter(({ rect }) => Math.abs(rect.width - rect.height) > 1)
      .slice(0, 12)
      .map(({ el, rect }) => ({
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className : '',
        text: label(el),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }));

    const overlapIssues = [];
    const important = all.filter((el) => {
      const tag = el.tagName.toLowerCase();
      return tag === 'a' || tag === 'button' || tag === 'input' || tag === 'textarea' || el.matches('.btn,.slot,.date-chip,.opt,.tab,.bk,.card,.panel');
    });

    for (let i = 0; i < important.length; i += 1) {
      const a = important[i];
      const ar = a.getBoundingClientRect();
      for (let j = i + 1; j < important.length; j += 1) {
        const b = important[j];
        if (a.contains(b) || b.contains(a)) continue;
        const br = b.getBoundingClientRect();
        const x = Math.max(0, Math.min(ar.right, br.right) - Math.max(ar.left, br.left));
        const y = Math.max(0, Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top));
        if (x > 6 && y > 6) {
          overlapIssues.push({
            a: `${a.tagName.toLowerCase()}.${typeof a.className === 'string' ? a.className : ''}`.slice(0, 80),
            b: `${b.tagName.toLowerCase()}.${typeof b.className === 'string' ? b.className : ''}`.slice(0, 80),
            area: Math.round(x * y),
          });
          if (overlapIssues.length >= 8) break;
        }
      }
      if (overlapIssues.length >= 8) break;
    }

    return {
      pageOverflow,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      offscreen,
      textOverflow,
      touchTargetIssues,
      avatarRatioIssues,
      overlapIssues,
    };
  }, { viewport });
}

async function main() {
  fs.mkdirSync(outRoot, { recursive: true });
  const screenshotsDir = path.join(outRoot, 'screenshots');
  fs.mkdirSync(screenshotsDir, { recursive: true });

  const server = await serve();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const viewport of viewports) {
      for (const scenario of scenarios) {
        const page = await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          isMobile: viewport.width <= 480,
          hasTouch: viewport.width <= 1024,
        });
        const consoleMessages = [];
        page.on('console', (msg) => {
          if (['error', 'warning'].includes(msg.type())) {
            consoleMessages.push({ type: msg.type(), text: msg.text().slice(0, 500) });
          }
        });
        page.on('pageerror', (err) => {
          consoleMessages.push({ type: 'pageerror', text: err.message.slice(0, 500) });
        });

        const name = `${viewport.name}__${scenario.name}`;
        const screenshotPath = path.join(screenshotsDir, `${name}.png`);
        try {
          await page.goto(`http://127.0.0.1:${port}/${scenario.hash}`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(250);
          if (scenario.run) {
            await scenario.run(page);
            await page.waitForTimeout(250);
          }
          const metrics = await evaluate(page, viewport);
          await page.screenshot({ path: screenshotPath, fullPage: true });
          results.push({
            viewport: viewport.name,
            scenario: scenario.name,
            status: 'ok',
            screenshot: screenshotPath,
            consoleMessages,
            ...metrics,
          });
        } catch (error) {
          results.push({
            viewport: viewport.name,
            scenario: scenario.name,
            status: 'error',
            screenshot: null,
            consoleMessages,
            error: error.message,
          });
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const failures = results.filter((result) => {
    if (result.status !== 'ok') return true;
    return (
      result.pageOverflow > 1 ||
      result.offscreen.length ||
      result.textOverflow.length ||
      result.avatarRatioIssues.length ||
      result.consoleMessages.some((msg) => msg.type === 'error' || msg.type === 'pageerror')
    );
  });
  const warnings = results.filter((result) => result.status === 'ok' && (result.touchTargetIssues.length || result.overlapIssues.length));

  const report = {
    generatedAt: new Date().toISOString(),
    root,
    viewports,
    scenarios: scenarios.map((scenario) => scenario.name),
    summary: {
      total: results.length,
      failures: failures.length,
      warnings: warnings.length,
    },
    failures,
    warnings,
    results,
  };

  const reportPath = path.join(outRoot, 'responsive-audit-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ reportPath, summary: report.summary }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
