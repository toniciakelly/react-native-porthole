// Points the myDay development build at this computer's network name, so a
// real phone on the same Wi-Fi can load the myTasks web app from it.
// Usage: npm run use-lan            (uses <computer-name>.local)
//        npm run use-lan -- 192.168.1.20
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { hostname } from 'node:os';

let host = process.argv[2];
if (!host) {
  try {
    host = `${execSync('scutil --get LocalHostName', { encoding: 'utf8' }).trim()}.local`;
  } catch {
    host = hostname().endsWith('.local') ? hostname() : `${hostname()}.local`;
  }
}
const entry = `http://${host.toLowerCase()}:4180/remoteEntry.js`;
writeFileSync(new URL('../dev-remote.json', import.meta.url), `${JSON.stringify({ myTasks: entry }, null, 2)}\n`);
console.log(`myDay will load myTasks from ${entry}`);
