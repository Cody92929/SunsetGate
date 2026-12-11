import fs from 'node:fs';
const deployment=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
if(deployment.chainId!==61999||!/^0x[0-9a-fA-F]{40}$/.test(deployment.contract))throw new Error('Invalid StudioNet deployment manifest');
fs.writeFileSync('.env.local',`VITE_CONTRACT_ADDRESS=${deployment.contract}\n`);
console.log('Configured public viewing for the recorded StudioNet contract. No signing key is required.');
