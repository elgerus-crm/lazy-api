import { text } from 'node:stream/consumers';

import { buildHookOutput } from './plan-summary.ts';

console.log(JSON.stringify(buildHookOutput(await text(process.stdin), new Date())));
