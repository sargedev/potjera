import { redirect } from '@sveltejs/kit';
import { getRoomByAdminToken } from '../../../ws-server.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	const room = getRoomByAdminToken(cookies.get('admin_token') ?? '');
	if (!room) redirect(303, '/');
	return { code: room.code };
};