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

async function testLogins() {
    console.log('====================================================');
    console.log('TESTING ALL RESTORED MODULE 1 ACCOUNTS AUTHENTICATION');
    console.log('====================================================\n');

    const accounts = [
        { email: 'owner@restromind.cafe', pass: 'password123', role: 'RESTAURANT_OWNER' },
        { email: 'kavy30708@gmail.com', pass: 'password123', role: 'RESTAURANT_OWNER' },
        { email: 'vaidikpatel178@gmail.com', pass: 'password123', role: 'RESTAURANT_OWNER' },
        { email: 'manager@restromind.cafe', pass: 'password123', role: 'BRANCH_MANAGER' },
        { email: 'pos@restromind.cafe', pass: 'password123', role: 'POS_OPERATOR' },
        { email: 'kitchen@restromind.cafe', pass: 'password123', role: 'KITCHEN_STAFF' },
    ];

    for (const acc of accounts) {
        let r1 = await request({ hostname: '127.0.0.1', port: 9000, path: '/login', method: 'GET' });
        const csrfMatch = r1.body.match(/name="_token" value="([^"]+)"/);
        const csrfToken = csrfMatch ? csrfMatch[1] : '';

        const payload = `_token=${encodeURIComponent(csrfToken)}&email=${encodeURIComponent(acc.email)}&password=${encodeURIComponent(acc.pass)}`;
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

        const isSuccess = r2.statusCode === 302 && !r2.headers.location.includes('/login');
        console.log(`Email: ${acc.email} (${acc.role}) -> Status: ${r2.statusCode} | Redirect: ${r2.headers.location} | SUCCESS: ${isSuccess}`);
    }

    console.log('\n====================================================');
}

testLogins();
