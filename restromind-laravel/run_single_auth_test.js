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

async function runTest() {
    console.log('--- PERFORMING SINGLE LOGIN TEST FOR DEBUG LOGGING ---');

    // 1. GET CSRF Token from login page
    let r1 = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
    const csrfMatch = r1.body.match(/name="_token" value="([^"]+)"/);
    const csrfToken = csrfMatch ? csrfMatch[1] : '';

    // 2. Submit Login Request with owner@restromind.cafe and password123
    const payload = `_token=${encodeURIComponent(csrfToken)}&email=owner%40restromind.cafe&password=password123`;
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

    console.log(`HTTP Status: ${r2.statusCode}`);
    console.log(`Redirect Location: ${r2.headers.location}`);
    console.log('--- LOGIN ATTEMPT COMPLETED ---');
}

runTest();
