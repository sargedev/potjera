import { WebSocketServer } from 'ws';
import { randomBytes, randomUUID } from 'node:crypto';

// Maximum number of players per session. The admin and displays don't count.
export const MAX_PLAYERS = 4;

// No 0/O/1/I so codes are easy to read out loud
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * @typedef {'admin' | 'player' | 'display'} Role
 * @typedef {{
 *   code: string,
 *   adminToken: string,
 *   admin: import('ws').WebSocket | null,
 *   players: Set<import('ws').WebSocket>,
 *   displays: Set<import('ws').WebSocket>
 * }} Room
 */

// Vite and SvelteKit load this file as separate module instances in dev,
// so the room store lives on globalThis to be shared between them.
const g = /** @type {any} */ (globalThis);
/** @type {Map<string, Room>} */
const rooms = (g.__rooms ??= new Map());

export function createRoom() {
	let code = '';
	do {
		code = Array.from(randomBytes(5), (b) => ALPHABET[b % ALPHABET.length]).join('');
	} while (rooms.has(code));

	/** @type {Room} */
	const room = {
		code,
		adminToken: randomUUID(),
		admin: null,
		players: new Set(),
		displays: new Set()
	};
	rooms.set(code, room);
	return room;
}

/** @param {string} code */
export function getRoom(code) {
	return rooms.get(code.trim().toUpperCase());
}

/** @param {Room} room */
export function isFull(room) {
	return room.players.size >= MAX_PLAYERS;
}

/** @param {string} token */
export function getRoomByAdminToken(token) {
	for (const room of rooms.values()) if (room.adminToken === token) return room;
}

/**
 * @param {Room} room
 * @param {object} message
 */
function broadcast(room, message) {
	const data = JSON.stringify(message);
	for (const ws of [room.admin, ...room.players, ...room.displays]) {
		if (ws?.readyState === 1) ws.send(data);
	}
}

/** @param {Room} room */
function presence(room) {
	broadcast(room, {
		type: 'presence',
		players: room.players.size,
		max: MAX_PLAYERS,
		displays: room.displays.size,
		adminOnline: !!room.admin
	});
}

/** @param {Room} room */
function closeRoom(room) {
	broadcast(room, { type: 'closed' });
	for (const ws of [room.admin, ...room.players, ...room.displays]) ws?.close();
	rooms.delete(room.code);
}

/** @param {import('node:http').IncomingMessage} req */
function adminTokenFrom(req) {
	const match = /(?:^|;\s*)admin_token=([^;]+)/.exec(req.headers.cookie ?? '');
	return match ? decodeURIComponent(match[1]) : null;
}

/**
 * @param {import('ws').WebSocket} ws
 * @param {Room} room
 * @param {Role} role
 */
function onConnection(ws, room, role) {
	if (role === 'admin') {
		const previous = room.admin;
		room.admin = ws;
		previous?.close();
	} else if (role === 'player') {
		room.players.add(ws);
	} else {
		room.displays.add(ws);
	}
	presence(room);

	ws.on('message', (raw) => {
		let msg;
		try {
			msg = JSON.parse(raw.toString());
		} catch {
			return;
		}
		if (role === 'admin' && msg.type === 'close') closeRoom(room);
	});

	ws.on('close', () => {
		if (role === 'admin') {
			if (room.admin === ws) room.admin = null;
		} else {
			room.players.delete(ws);
			room.displays.delete(ws);
		}
		presence(room);
	});
}

/** @param {import('node:http').Server} httpServer */
export function attachWebSocketServer(httpServer) {
	const flagged = /** @type {any} */ (httpServer);
	if (flagged.__wsAttached) return;
	flagged.__wsAttached = true;

	const wss = new WebSocketServer({ noServer: true });

	httpServer.on('upgrade', (req, socket, head) => {
		const url = new URL(req.url ?? '/', 'http://localhost');
		// Ignore everything but /ws so Vite's own HMR socket keeps working
		if (url.pathname !== '/ws') return;

		const room = getRoom(url.searchParams.get('code') ?? '');
		if (!room) {
			socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
			socket.destroy();
			return;
		}

		// The role is requested explicitly, so the admin can open /display in the
		// same browser without that connection being treated as the admin.
		const requested = url.searchParams.get('role');
		/** @type {Role} */
		const role = requested === 'admin' ? 'admin' : requested === 'display' ? 'display' : 'player';

		if (role === 'admin' && adminTokenFrom(req) !== room.adminToken) {
			socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
			socket.destroy();
			return;
		}

		wss.handleUpgrade(req, socket, head, (ws) => {
			// Checked here, synchronously with adding the player, so two players
			// connecting at once can't both take the last slot
			if (role === 'player' && isFull(room)) {
				ws.close(4001, 'Session full');
				return;
			}
			onConnection(ws, room, role);
		});
	});
}