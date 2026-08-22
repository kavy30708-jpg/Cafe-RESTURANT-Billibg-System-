const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const pkg = { name: 'psr/http-client', url: 'https://codeload.github.com/php-fig/http-client/tar.gz/refs/tags/1.0.3', target: 'vendor/psr/http-client' };

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            if (response.statusCode === 302 || response.statusCode === 301) {
                return downloadFile(response.headers.location, dest).then(resolve).catch(reject);
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => reject(err));
        });
    });
}

async function installPsrHttpClient() {
    const targetDir = path.join(__dirname, pkg.target);
    const tarPath = path.join(__dirname, 'vendor', `psr-http-client.tar.gz`);
    const parentDir = path.dirname(targetDir);
    if (!fs.existsSync(parentDir)) fs.mkdirSync(parentDir, { recursive: true });
    await downloadFile(pkg.url, tarPath);
    fs.mkdirSync(targetDir, { recursive: true });
    execSync(`tar -xzf "${tarPath}" -C "${targetDir}" --strip-components=1`);
    if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);
    console.log('[SUCCESS] psr/http-client installed!');
}

installPsrHttpClient();
