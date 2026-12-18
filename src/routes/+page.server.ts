import { fail, redirect } from '@sveltejs/kit';
import { ADMIN_PASSWORD } from '$app/env/private';
import { createHash, timingSafeEqual } from 'node:crypto';
import { createRoom, getRoom, isFull } from '../../ws-server.js';
import type { Actions } from './$types';

function safeEqual(a: string, b: string) {
	const hash = (s: string) => createHash('sha256').update(s).digest();
	return timingSafeEqual(hash(a), hash(b));
}

export const actions: Actions = {
	login: async ({ request, cookies }) => {
		const data = await request.formData();
		const password = String(data.get('password') ?? '');

		if (!ADMIN_PASSWORD || !safeEqual(password, ADMIN_PASSWORD)) {
			return fail(401, { loginError: 'Wrong password.' });
		}

		// Logging in starts a new session with its own join code
		const room = createRoom();
		cookies.set('admin_token', room.adminToken, { path: '/', httpOnly: true });
		redirect(303, '/admin');
	},

	join: async ({ request }) => {
		const data = await request.formData();
		const code = String(data.get('code') ?? '').trim().toUpperCase();

		const room = getRoom(code);
		if (!room) {
			return fail(404, { joinError: 'No session with that code.' });
		}
		if (isFull(room)) {
			return fail(409, { joinError: 'This session is full.' });
		}
		redirect(303, `/room/${code}`);
	}
};
