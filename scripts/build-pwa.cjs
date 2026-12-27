// Lists every file of the app for offline use: node scripts/build-pwa.cjs (after any change, before publishing).
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), root = path.resolve(__dirname, '..'), sha = b => crypto.createHash('sha256').update(b).digest('hex');
const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]), files = ['index.html', 'manifest.webmanifest', ...walk('assets')].sort();
const print = f => sha(fs.readFileSync(path.join(root, f))), isMedia = f => /^assets\/(snd|img)\//.test(f) && f !== 'assets/img/logo.webp', media = files.filter(isMedia).map(f => [f, print(f).slice(0, 10)]), shell = files.filter(f => !isMedia(f));
const version = sha(JSON.stringify([...shell, 'sw.js'].map(f => [f, print(f)])) + JSON.stringify(media)).slice(0, 16);
fs.writeFileSync(path.join(root, 'release.js'), `self.NAMING_RELEASE=${JSON.stringify({ version, shell, media })};\n`); console.log(`What's My Name: ${shell.length} app files, ${media.length} pictures and voices, ${version}`);
