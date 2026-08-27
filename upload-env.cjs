const fs = require('fs');
const cp = require('child_process');

const envContent = fs.readFileSync('.env', 'utf8');
const lines = envContent.split('\n');

for (const line of lines) {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const splitIndex = trimmed.indexOf('=');
    const key = trimmed.substring(0, splitIndex);
    const value = trimmed.substring(splitIndex + 1);
    
    console.log(`Adding ${key}...`);
    try {
      cp.execSync(`npx vercel env rm ${key} production --yes`, { stdio: 'ignore' });
    } catch(e) {}
    try {
      cp.execSync(`echo ${value} | npx vercel env add ${key} production`, { stdio: 'inherit' });
    } catch(e) {
      console.error(`Failed to add ${key}`);
    }
  }
}
console.log('Done uploading envs.');
