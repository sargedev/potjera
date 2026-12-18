// Production entry point: pnpm build && node server.js
import http from 'node:http';
import { handler } from './build/handler.js';
import { attachWebSocketServer } from './ws-server.js';

const server = http.createServer(handler);
attachWebSocketServer(server);

const port = process.env.PORT ?? 3000;
server.listen(port, () => console.log(`Listening on http://localhost:${port}`));