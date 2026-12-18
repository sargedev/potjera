import { fail, redirect } from '@sveltejs/kit';
import { getRoom } from '../../../ws-server.js';
import type { Actions } from './$types';

export const actions: Actions = {
	connect: async ({ request }) => {
		const data = await request.formData();
		const code = String(data.get('code') ?? '').trim().toUpperCase();

		if (!getRoom(code)) {
			return fail(404, { error: 'No session with that code.' });
		}
		redirect(303, `/display/${code}`);
	}
};