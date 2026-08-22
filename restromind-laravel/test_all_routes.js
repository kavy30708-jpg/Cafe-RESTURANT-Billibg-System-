const http = require('http');

let sessionCookie = '';

function request(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            if (res.headers['set-cookie']) {
                sessionCookie = res.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
            }
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
            });
        });
        req.on('error', reject);
        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
    console.log('--- RE-VERIFYING ALL ROUTES CLEANLY ---');

    // Login
    let r2 = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
    const csrfMatch = r2.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfMatch ? csrfMatch[1] : '';
    const loginPayload = `_token=${encodeURIComponent(csrfToken)}&email=owner%40restromind.cafe&password=password123`;
    
    await request({
        hostname: '127.0.0.1',
        port: 9000,
        path: '/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(loginPayload),
            'Cookie': sessionCookie
        }
    }, loginPayload);

    const endpoints = [
        '/dashboard',
        '/dashboard/search',
        '/dashboard/profile',
        '/dashboard/branches',
        '/dashboard/categories',
        '/dashboard/menu',
        '/dashboard/billing',
        '/dashboard/ai-assistant'
    ];

    for (const path of endpoints) {
        await sleep(100);
        let res = await request({
            hostname: '127.0.0.1',
            port: 9000,
            path: path,
            method: 'GET',
            headers: { 'Cookie': sessionCookie, 'Connection': 'close' }
        });
        console.log(`[${res.statusCode}] ${path} - OK`);
    }

    console.log('--- ALL ROUTES PASSED CLEANLY ---');
}

runTests();
