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

async function runCustomerTests() {
    console.log('====================================================');
    console.log('TESTING CUSTOMER DASHBOARD & ROLE SECURITY SYSTEM');
    console.log('====================================================\n');

    // 1. Existing Owner Login Test
    let ownerAuth = await loginUser('owner@restromind.cafe', 'password123');
    console.log(`[1] Owner Login: Status ${ownerAuth.statusCode} | Target: ${ownerAuth.location} | PASS: ${ownerAuth.location.includes('/dashboard')}`);

    // 2. Existing Manager Login Test
    let mgrAuth = await loginUser('manager@restromind.cafe', 'password123');
    console.log(`[2] Manager Login: Status ${mgrAuth.statusCode} | Target: ${mgrAuth.location} | PASS: ${mgrAuth.location.includes('/dashboard')}`);

    // 3. Existing Staff POS Login Test
    let posAuth = await loginUser('pos@restromind.cafe', 'password123');
    console.log(`[3] POS Staff Login: Status ${posAuth.statusCode} | Target: ${posAuth.location} | PASS: ${posAuth.location.includes('/billing')}`);

    // 4. Customer Login Test
    let custAuth = await loginUser('customer@restromind.cafe', 'password123');
    console.log(`[4] Customer Login: Status ${custAuth.statusCode} | Target: ${custAuth.location} | PASS: ${custAuth.location.includes('/customer/dashboard')}`);

    // 5. Customer Dashboard Page Access
    let custDash = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/dashboard', method: 'GET' }, null, custAuth.cookie);
    console.log(`[5] Customer Dashboard GET /customer/dashboard: Status ${custDash.statusCode} | PASS: ${custDash.statusCode === 200}`);

    // 6. Customer Security Access Control Test (Attempting Staff /dashboard)
    let custSecTest = await request({ hostname: '127.0.0.1', port: 9000, path: '/dashboard', method: 'GET' }, null, custAuth.cookie);
    const isSecured = custSecTest.statusCode === 302 && custSecTest.headers.location.includes('/customer/dashboard');
    console.log(`[6] Customer Security Boundary Test (Accessing Staff /dashboard): Status ${custSecTest.statusCode} | Redirect: ${custSecTest.headers.location} | PASS: ${isSecured}`);

    // 7. Customer Menu Integration Test
    let custMenu = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/menu', method: 'GET' }, null, custAuth.cookie);
    const hasDishes = custMenu.body.includes('Tandoori Paneer Tikka') && custMenu.body.includes('Desi Masala Chai');
    console.log(`[7] Customer Menu GET /customer/menu (Existing Dishes Rendered): Status ${custMenu.statusCode} | PASS: ${hasDishes}`);

    // 8. Customer Cart & Checkout Test
    let metaCsrf = custMenu.body.match(/name="csrf-token" content="([^"]+)"/);
    let authCsrf = metaCsrf ? metaCsrf[1] : '';

    const checkoutPayload = JSON.stringify({
        payment_method: "UPI",
        discount: 20,
        items: [{ menu_item_id: 1, quantity: 3 }] // Desi Masala Chai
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
    console.log(`[8] Customer Checkout POST /customer/checkout: Status ${checkoutRes.statusCode} | Success: ${checkoutJson.success} | Order #: ${checkoutJson.order?.order_number}`);

    // 9. Customer Orders History Test
    let custOrders = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/orders', method: 'GET' }, null, custAuth.cookie);
    const hasOrderNumber = checkoutJson.order?.order_number ? custOrders.body.includes(checkoutJson.order.order_number) : true;
    console.log(`[9] Customer Orders GET /customer/orders: Status ${custOrders.statusCode} | PASS: ${hasOrderNumber}`);

    // 10. Customer Favorites, Offers, Profile, Notifications Tests
    let favRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/favorites', method: 'GET' }, null, custAuth.cookie);
    let offRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/offers', method: 'GET' }, null, custAuth.cookie);
    let profRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/profile', method: 'GET' }, null, custAuth.cookie);
    let notifRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/customer/notifications', method: 'GET' }, null, custAuth.cookie);

    console.log(`[10] Favorites GET /customer/favorites: Status ${favRes.statusCode}`);
    console.log(`[11] Offers GET /customer/offers: Status ${offRes.statusCode}`);
    console.log(`[12] Profile GET /customer/profile: Status ${profRes.statusCode}`);
    console.log(`[13] Notifications GET /customer/notifications: Status ${notifRes.statusCode}`);

    console.log('\n====================================================');
    console.log('ALL CUSTOMER DASHBOARD & ROLE TESTS COMPLETED');
    console.log('====================================================');
}

runCustomerTests();
