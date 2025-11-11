import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
    import PocketBase from "pocketbase"

export const load: PageServerLoad = async ({ params }) => {
        return params;
};