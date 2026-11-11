import { createStaticServer } from './http-server.mjs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./dist/', import.meta.url));
createStaticServer(root).listen(Number(process.env.PORT || 4178), '127.0.0.1', () => console.log('Local: http://127.0.0.1:' + (process.env.PORT || 4178)));
