// Hands out each package as one plain file: createne.studio/open/timbun.js
import { readFileSync } from 'node:fs';
export const getStaticPaths = () => ['timbun', 'balut', 'latih'].map((name) => ({ params: { name } }));
export const GET = ({ params }) => new Response(readFileSync(`packages/${params.name}/index.js`, 'utf8'), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
