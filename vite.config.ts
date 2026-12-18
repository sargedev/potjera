import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';
import type { Server } from 'node:http';
import { attachWebSocketServer } from './ws-server.js';

const websocket: Plugin = {
	name: 'websocket-server',
	configureServer(server) {
		if (server.httpServer) attachWebSocketServer(server.httpServer as Server);
	},
	configurePreviewServer(server) {
		attachWebSocketServer(server.httpServer as Server);
	}
};

export default defineConfig({
	plugins: [tailwindcss(), sveltekit({ adapter: adapter() }), websocket]
});