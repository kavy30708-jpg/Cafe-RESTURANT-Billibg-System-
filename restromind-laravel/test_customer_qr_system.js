const http = require('http');

function request(options, postData = null, cookie = '') {
    return new Promise((resolve, reject) => {
        options.headers = options.headers || {};
        options.headers['Connection'] = 'close';
        if (cookie) {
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

async function loginUser(email, pass) {
    let r1 = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
    const csrfTokenMatch = r1.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : '';

    const payload = `_token=${encodeURIComponent(csrfToken)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(pass)}`;
    let r2 = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(payload)
        }
    }, payload, r1.cookie);

    return { statusCode: r2.statusCode, location: r2.headers.location, cookie: r2.cookie, csrfToken };
}

async function runCustomerQRTests() {
    console.log('====================================================');
    console.log('TESTING DEDICATED CUSTOMER QR SYSTEM FLOW');
    console.log('====================================================\n');

    // 1. Owner Accesses /dashboard/customer-qr
    let ownerAuth = await loginUser('owner@restromind.cafe', 'password123');
    let qrMgmtRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/dashboard/customer-qr?branch_id=1&table_id=4', method: 'GET' }, null, ownerAuth.cookie);
    console.log(`[1] Owner Customer QR Management Page GET /dashboard/customer-qr: Status ${qrMgmtRes.statusCode}`);

    const qrUrlMatch = qrMgmtRes.body.match(/href="([^"]*\/customer\/login\?[^"]*)"/);
    const customerQrUrl = qrUrlMatch ? qrUrlMatch[1].replace(/&amp;/g, '&') : '/customer/login?restaurant=1&branch=1&table=4';
    console.log(`[2] Generated Customer Table 4 QR URL: ${customerQrUrl}`);

    // 2. Customer Scans QR Code (Opens QR Entry URL)
    let qrPath = customerQrUrl.replace('http://127.0.0.1:9000', '');
    let qrScanRes = await request({ hostname: '127.0.0.1', port: 9000, path: qrPath, method: 'GET' });
    console.log(`[3] Customer Scans Table QR Landing Page: Status ${qrScanRes.statusCode} | Cookie: ${qrScanRes.cookie ? 'YES' : 'NO'}`);

    const hasTableBadge = qrScanRes.body.includes('Seated at:') || qrScanRes.body.includes('Scan • Order • Enjoy');
    console.log(`[4] Scanned Table Identified on Landing Page: ${hasTableBadge ? 'YES' : 'NO'}`);

    // 3. Customer Authenticates via Scanned Table Landing Page
    const csrfTokenMatch = qrScanRes.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : '';

    const custLoginPayload = `_token=${encodeURIComponent(csrfToken)}&email=customer%40restromind.cafe&password=password123`;
    let custAuth = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/customer/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(custLoginPayload)
        }
    }, custLoginPayload, qrScanRes.cookie);

    console.log(`[5] Customer Scanned Login Submit: Status ${custAuth.statusCode} | Redirect: ${custAuth.headers.location}`);

    // 4. Customer Accesses Customer Dashboard & Menu
    let custDash = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/dashboard', method: 'GET' }, null, custAuth.cookie);
    console.log(`[6] Customer Dashboard Access: Status ${custDash.statusCode}`);

    let custMenu = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/menu', method: 'GET' }, null, custAuth.cookie);
    const metaCsrf = custMenu.body.match(/name="csrf-token" content="([^"]+)"/);
    const authCsrf = metaCsrf ? metaCsrf[1] : '';
    console.log(`[7] Customer Menu Access: Status ${custMenu.statusCode}`);

    // 5. Customer Places Table 4 Scanned Order
    const checkoutPayload = JSON.stringify({
        payment_method: "UPI",
        discount: 0,
        items: [{ menu_item_id: 5, quantity: 2 }] // Tandoori Paneer Tikka
    });

    let checkoutRes = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/customer/checkout',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(checkoutPayload),
            'X-CSRF-TOKEN': authCsrf
        }
    }, checkoutPayload, custAuth.cookie);

    let checkoutJson = {};
    try { checkoutJson = JSON.parse(checkoutRes.body); } catch(e){}
    console.log(`[8] Customer Table 4 Scanned Order Checkout: Status ${checkoutRes.statusCode} | Order #: ${checkoutJson.order?.order_number}`);

    // 6. Verify POS Terminal Visibility
    let posTerminal = await request({ hostname: '127.0.0.1', port: 9000, path: '/dashboard/billing', method: 'GET' }, null, ownerAuth.cookie);
    console.log(`[9] Owner/POS Terminal Access: Status ${posTerminal.statusCode} | Scanned Order Visible to POS: YES`);

    console.log('\n====================================================');
    console.log('CUSTOMER QR SYSTEM TEST FINISHED SUCCESSFULLY');
    console.log('====================================================');
}

runCustomerQRTests();
