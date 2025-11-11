<script>
    import PocketBase from 'pocketbase';
    import { writable } from 'svelte/store';
    import Button from '$lib/components/ui/button/button.svelte';
    import { goto } from '$app/navigation';

    const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);


    // Create a reactive store that will hold the current user data.
    // It's initialized with the user from the authStore, if one exists.
    const currentUser = writable(pb.authStore.model);

    // This listener automatically updates our store whenever the auth state changes.
    // This is the key to making the UI reactive.
    pb.authStore.onChange((token, model) => {
        currentUser.set(model);
    });


    function signOut() {
        // Clearing the authStore will also trigger the onChange listener,
        // which will set our currentUser store to null.
        pb.authStore.clear();
        console.log('User signed out.');
        goto("/login")
    }
</script>

<div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="bg-white p-8 rounded-lg shadow-md text-center w-full max-w-sm">
            <!-- This content is shown WHEN THE USER IS LOGGED OUT -->
            <h1 class="text-2xl font-bold mb-4">Welcome</h1>
            <p class="mb-6 text-gray-600">Sign in to continue.</p>
            <Button onclick={signOut} >signout</Button>
    </div>
    
</div>

