const http = require('http');

function request(options, postData = null, cookie = '') {
    return new Promise((resolve, reject) => {
        if (cookie) {
            options.headers = options.headers || {};
            options.headers['Cookie'] = cookie;
        }
        const req = http.request(options, (res) => {
            let data = '';
            let newCookie = cookie;
            if (res.headers['set-cookie']) {
                newCookie = res.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
            }
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, headers: res.headers, body: data, cookie: newCookie });
            });
        });
        req.on('error', reject);
        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

async function testPOSBilling() {
    console.log('--- TESTING POS BILLING FLOW WITH RESTORED MODULE 1 ITEM ---');

    // 1. Authenticate session as kavy30708@gmail.com
    let r1 = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
    const csrfTokenMatch = r1.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : '';

    const loginPayload = `_token=${encodeURIComponent(csrfToken)}&email=kavy30708%40gmail.com&password=Kavypatel3070D`;
    let r2 = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(loginPayload)
        }
    }, loginPayload, r1.cookie);

    console.log(`[1] Auth Session Created: HTTP ${r2.statusCode} | Cookie: ${r2.cookie ? 'YES' : 'NO'}`);

    // 2. Load POS Billing Terminal UI Page & Extract Authenticated CSRF Token
    let billingPage = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/dashboard/billing',
        method: 'GET'
    }, null, r2.cookie);

    console.log(`[2] GET /dashboard/billing UI Load Status: HTTP ${billingPage.statusCode}`);

    const metaCsrfMatch = billingPage.body.match(/name="csrf-token" content="([^"]+)"/);
    const authCsrfToken = metaCsrfMatch ? metaCsrfMatch[1] : csrfToken;

    const hasAlpineScript = billingPage.body.includes('alpinejs@3.x.x/dist/cdn.min.js');
    console.log(`[3] Correct Alpine.js Script Included: ${hasAlpineScript ? 'YES' : 'NO'}`);

    const hasMenuItems = billingPage.body.includes('Tandoori Paneer Tikka');
    console.log(`[4] Module 1 Items Rendered on POS Terminal: ${hasMenuItems ? 'YES' : 'NO'}`);

    // 3. Post Checkout Generation Order with Tandoori Paneer Tikka (Item ID: 5, Qty: 2, Price: 220, Discount: 40)
    const checkoutData = JSON.stringify({
        order_type: "DINE_IN",
        payment_method: "UPI",
        discount: 40,
        items: [{ menu_item_id: 5, quantity: 2 }]
    });

    let checkoutRes = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/dashboard/billing/generate',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(checkoutData),
            'X-CSRF-TOKEN': authCsrfToken
        }
    }, checkoutData, r2.cookie);

    console.log(`[5] POST /dashboard/billing/generate Status: HTTP ${checkoutRes.statusCode}`);
    let json = {};
    try { json = JSON.parse(checkoutRes.body); } catch(e){}

    console.log(`[6] Checkout API Response Success: ${json.success ? 'YES' : 'NO'}`);
    console.log(`[7] Invoice Number: ${json.invoice?.invoice_number}`);
    console.log(`[8] Grand Total: ₹${json.invoice?.grand_total}`);
    console.log(`[9] Order Saved in DB: ${json.order?.id ? 'YES' : 'NO'}`);

    console.log('--- POS BILLING TEST COMPLETED ---');
}

testPOSBilling();
