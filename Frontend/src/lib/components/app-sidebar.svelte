<script lang="ts">
  import * as Sheet from "$lib/components/ui/sheet/index.js";
  import { Button } from "$lib/components/ui/button/index.js";
  import HouseIcon from "@lucide/svelte/icons/house";
  import InboxIcon from "@lucide/svelte/icons/inbox";
  import SettingsIcon from "@lucide/svelte/icons/settings";
  import { LogOut } from "@lucide/svelte";
  import { Menu } from "@lucide/svelte";

  import { page } from "$app/stores";
  import { browser } from "$app/environment";
  import { onMount } from "svelte";
  import PocketBase from "pocketbase";
  import { goto } from "$app/navigation"; 
  import { writable } from "svelte/store";

  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
  const currentUser = writable(pb.authStore.model);

  pb.authStore.onChange((auth) => {
    currentUser.set(pb.authStore.model);
  }, true);
  
  // --- Your Menu Items ---
  const mainNav = [
    { title: "Home", url: "/home", icon: HouseIcon },
    { title: "Folder", url: "/home/folder", icon: InboxIcon },
  ];

  const bottomNav = [{ title: "Settings", url: "#", icon: SettingsIcon }];

  // --- Component Logic ---
  let isDesktop = false;

  onMount(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const update = () => (isDesktop = mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  });

  onMount(() => {
    const unsubscribe = currentUser.subscribe((user) => {
      console.log("Current user:", user);
    });
    return unsubscribe;
  });

  // Helper function for styling active navigation links
  function NavLink({ href }: { href: string }) {
    const active = $page.url.pathname === href;
    return {
      href,
      "data-active": active ? "true" : undefined,
    };
  }

  // Sign out function
  function handleSignOut() {
    // console.log("Before clear:", $currentUser); // need $ to access store value
    pb.authStore.clear();
    // console.log("After clear:", $currentUser);
    goto("/");
  }
</script>

{#if isDesktop}
  <!-- DESKTOP: A static sidebar visible on larger screens -->
  <aside
    class="hidden md:flex flex-col w-52 border-r bg-gray-50 h-screen sticky top-0"
  >
    <div class="p-4 border-b">
      <h2 class="text-xl font-bold">YNION</h2>
    </div>
    <nav class="flex-1 p-4 space-y-2">
      {#each mainNav as item (item.title)}
        <a
          {...NavLink({ href: item.url })}
          class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 data-[active]:bg-blue-100 data-[active]:text-blue-700"
        >
          <svelte:component this={item.icon} class="w-5 h-5" />
          <span>{item.title}</span>
        </a>
      {/each}
    </nav>
    <div class="p-4 border-t space-y-2">
      {#each bottomNav as item (item.title)}
        <a
          {...NavLink({ href: item.url })}
          class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 data-[active]:bg-blue-100 data-[active]:text-blue-700"
        >
          <svelte:component this={item.icon} class="w-5 h-5" />
          <span>{item.title}</span>
        </a>
      {/each}
      <button
        onclick={handleSignOut}
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 text-left"
      >
        <LogOut class="w-5 h-5" />
        <span>Sign Out</span>
      </button>
    </div>
  </aside>
{:else if browser}
  <!-- MOBILE: A slide-out sheet component -->
  <Sheet.Root>
    <Sheet.Trigger>
      <Button
        variant="outline"
        size="icon"
        class="fixed top-4 left-4 z-50 md:hidden"
      >
        <Menu class="w-5 h-5" />
      </Button>
    </Sheet.Trigger>
    <Sheet.Content side="left" class="w-64 p-0">
      <aside class="flex flex-col h-full bg-gray-50">
        <div class="p-4 border-b">
          <h2 class="text-xl font-bold">YNION</h2>
        </div>
        <nav class="flex-1 p-4 space-y-2">
          {#each mainNav as item (item.title)}
            <a
              {...NavLink({ href: item.url })}
              class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 data-[active]:bg-blue-100 data-[active]:text-blue-700"
            >
              <svelte:component this={item.icon} class="w-5 h-5" />
              <span>{item.title}</span>
            </a>
          {/each}
        </nav>
        <div class="p-4 border-t space-y-2">
          {#each bottomNav as item (item.title)}
            <a
              {...NavLink({ href: item.url })}
              class="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 data-[active]:bg-blue-100 data-[active]:text-blue-700"
            >
              <svelte:component this={item.icon} class="w-5 h-5" />
              <span>{item.title}</span>
            </a>
          {/each}
          <button
            onclick={handleSignOut}
            class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-200 text-left"
          >
            <LogOut class="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </Sheet.Content>
  </Sheet.Root>
{/if}
