<script lang="ts">
 import * as Sidebar from "$lib/components/ui/sidebar/index.js";
 import AppSidebar from "$lib/components/app-sidebar.svelte";
 let { children } = $props();
 
    
</script>
 
<Sidebar.Provider>
 <AppSidebar />
 <main class="relative flex flex-col relative content-center w-full h-screen ">
  <Sidebar.Trigger class="absolute -ml-1 z-[1]"/>
  {@render children?.()}
 </main>
</Sidebar.Provider>