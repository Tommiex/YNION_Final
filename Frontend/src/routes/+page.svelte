<script>
  import { goto } from '$app/navigation';
    import PocketBase from 'pocketbase';
  import { onMount } from 'svelte';
    import { writable } from 'svelte/store';
    import { get } from 'svelte/store';
	  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
    const currentUser = writable(pb.authStore.model);

    onMount(async () => {
        if(get(currentUser) != null && pb.authStore.isValid){
            goto("/home")
        }else{
            goto("/login")
        }
    })

</script>