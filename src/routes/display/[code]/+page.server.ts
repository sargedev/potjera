import { redirect } from '@sveltejs/kit';
import { getRoom } from '../../../../ws-server.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const room = getRoom(params.code);
	if (!room) redirect(303, '/display');
	return { code: room.code };
};