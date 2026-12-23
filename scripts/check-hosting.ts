/** Checks a running application from outside: `npm run docker:check -- http://localhost:3000`. */
const [origin = 'http://localhost:3000'] = process.argv.slice(2);

interface ICheck {
  path: string;
  status: number;
  /** Text that the answer must contain. */
  text?: string;
  header?: [name: string, value: string];
}

const PAGE = '<app-root>';
const page = await (await fetch(origin)).text();
const script = /src="(main-[^"]+\.js)"/.exec(page)?.[1] ?? 'main.js';

const CHECKS: readonly ICheck[] = [
  { path: '/', status: 200, text: PAGE, header: ['cache-control', 'no-cache'] },
  { path: `/${script}`, status: 200, header: ['cache-control', 'max-age=31536000'] },
  { path: '/', status: 200, header: ['x-frame-options', 'DENY'] },
  // A page inside the application, as after a reload.
  { path: '/view/account-list-view', status: 200, text: PAGE },
  { path: '/missing.js', status: 404 },
  { path: '/api/v1/menu', status: 401, text: '"code":401' },
  { path: '/api/v1/unknown', status: 401 },
  { path: '/docs', status: 404 },
  { path: '/docs/swagger/', status: 404 },
];

let failures = 0;
for (const { path, status, text = '', header } of CHECKS) {
  const response = await fetch(`${origin}${path}`, { redirect: 'manual' });
  const body = await response.text();
  const value = header === undefined ? undefined : response.headers.get(header[0]);
  const isOk = response.status === status && body.includes(text) && value === header?.[1];
  if (!isOk) failures += 1;
  console.log(`${isOk ? 'ok    ' : 'FAILED'} ${path}: ${response.status} ${value ?? ''}`);
}
process.exitCode = failures === 0 ? 0 : 1;
