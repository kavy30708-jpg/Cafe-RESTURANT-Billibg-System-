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

async function testBrowserLogin() {
    console.log('--- EXECUTING BROWSER LOGIN FLOW TEST FOR kavy30708@gmail.com ---');

    // Step 1: Render Login Page & Extract CSRF Token
    let pageRes = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
    const csrfTokenMatch = pageRes.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : '';

    console.log(`[1] Login Page HTML Rendered: HTTP ${pageRes.statusCode}`);
    console.log(`[2] Extracted Session Cookie: ${pageRes.cookie ? 'YES' : 'NO'}`);
    console.log(`[3] Extracted CSRF Token: ${csrfToken ? 'YES' : 'NO'}`);

    // Step 2: Simulate Browser Form Submission
    const email = 'kavy30708@gmail.com';
    const pass = 'password123';
    const payload = `_token=${encodeURIComponent(csrfToken)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(pass)}`;

    let loginRes = await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(payload)
        }
    }, payload, pageRes.cookie);

    console.log(`[4] Browser Form Submit HTTP Status: ${loginRes.statusCode}`);
    console.log(`[5] Browser Response Location: ${loginRes.headers.location}`);

    // Step 3: Follow Redirect to /dashboard with Auth Session Cookie
    if (loginRes.statusCode === 302 && loginRes.headers.location.includes('/dashboard')) {
        let dashRes = await request({
            hostname: '127.0.0.1',
            port: 9000,
            path: '/dashboard',
            method: 'GET'
        }, null, loginRes.cookie);

        console.log(`[6] Dashboard Access Status: HTTP ${dashRes.statusCode}`);
        const isDashboardLoaded = dashRes.statusCode === 200 && dashRes.body.includes('RestroMind');
        console.log(`[7] Browser Login Flow Final Verification: ${isDashboardLoaded ? 'PASS' : 'FAIL'}`);
    } else {
        console.log('[7] Browser Login Flow Final Verification: FAIL');
    }

    console.log('--- BROWSER LOGIN FLOW TEST COMPLETED ---');
}

testBrowserLogin();
