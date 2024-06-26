import { type ServerLoad, redirect } from '@sveltejs/kit';

export const load: ServerLoad = () => {
	redirect(301, '/settings/interface');
};
