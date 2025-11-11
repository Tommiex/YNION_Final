<script lang="ts">
  import {
    Type,
    StickyNote,
    MoveUpRight,
    Image,
    type Icon as IconType,
  } from "@lucide/svelte";
  import { getContext, setContext } from 'svelte';
  import { createComponentKey, type createComponentContextType } from "$lib/context";
  import { user } from "$lib/pocketbase";
  
  const { pb, data, mousePosition} = $props();

  const initialSize = {x: 755,y: 1710}
  type MenuItem = {
    name: string;
    icon: typeof IconType;
    onclick: () => void;
  };


  const menuItems: MenuItem[] = [
    {
      name: "TextBox",
      icon: Type,
      onclick: postCreateComponent,
    },
    {
      name: "StickyNote",
      icon: StickyNote,
      onclick: postCreatePostIt,
    },
    {
      name: "Arrow",
      icon: MoveUpRight,
      onclick: postArrow,
    },
    {
      name: "Image",
      icon: Image,
      onclick: openPopup,
    },
  ];
  const { updateWorkspace } = getContext<createComponentContextType>(createComponentKey);

  async function postCreateComponent() {
    const component = new Object({
      fileId: data.fileId,
      folderId: data.folderId,
      ownerId: user!.id,
      type: "TextBox",
      position: initialSize,
      content: null,
    });
    const record = await pb.collection('component').create(component);
    
    updateWorkspace("TextBox")
    console.log(data.fileId);
  }

  async function postCreatePostIt(){
    const component = new Object({
      fileId: data.fileId,
      folderId: data.folderId,
      ownerId: user!.id,
      type: "StickyNote",
      position: initialSize,
      content: null,
    });
    const record = await pb.collection('component').create(component);
    
    updateWorkspace("StickyNote")
    console.log(data.fileId);
  }

  
  async function postArrow() {
     const component_arrow = new Object({
      fileId: data.fileId,
      folderId: data.folderId,
      ownerId: user!.id,
      type: "Arrow",
      pointPos: {p1: initialSize, p2: {x: 25,y: 100}}
    });
    const record = await pb.collection('component_arrow').create(component_arrow);
    updateWorkspace("Arrow")
  }

  let isImportImage = $state(false);
  let imageImported = $state(null);
  
  async function postImage() {
    const component_image = new Object({
      fileId: data.fileId,
      folderId: data.folderId,
      ownerId: user!.id,
      type: "Image",
      position: initialSize,
      image: imageImported
    });
    const record = await pb.collection('component_image').create(component_image);
    console.log("importImage")
    updateWorkspace("Image")
    isImportImage = false;
  }
  function openPopup() {
    isImportImage = true;
  }
  function closePopup() {
    isImportImage = false;
    imageImported = null;
  }

</script>


<main
  class="relative flex flex-col h-full w-20 pl-2 pr-2  bg-[#080810] justify-center items-center"
>

  <div class="absolute flex flex-col h-fit w-full gap-5 top-1/4 items-center">
    {#each menuItems as item}
      {@const Icon = item.icon}
      <button onclick={item.onclick} id="tools" class="h-fit w-fit">
        <Icon />
      </button>
    {/each}
  </div>
  {#if isImportImage}
    <div
      class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
      role="button"
      tabindex="0"
      aria-label="Close popup"
    >
      <div
        class="bg-white p-6 rounded-lg shadow-xl w-full max-w-md text-left"
        role="dialog"
        aria-modal="true"
        tabindex="0"
        aria-label="Close popup"
        onkeydown={(e) => {
          if (e.key === "Enter") closePopup();
        }}
      >
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-semibold text-black">New Folder</h2>
          <button
            class="text-gray-500 hover:text-gray-800 text-2xl font-bold"
            onclick={closePopup}>&times;</button
          >
        </div>

        <form onsubmit={postImage}>    
          <div class="mb-6">
            <label
              for="thumbnail"
              class="block text-gray-700 text-sm font-bold mb-2"
            >
              Thumbnail (Optional)
            </label>
            <input
              type="file"
              id="thumbnail"
              bind:files={imageImported}
              accept="image/*"
              class="block w-full text-sm text-slate-500
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-violet-50 file:text-violet-700
                     hover:file:bg-violet-100"
            />
          </div>

          <button
            type="submit"
            class="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Create Folder
          </button>
        </form>
      </div>
    </div>
  {/if}
</main>

<style>
  #tools:hover {
    background-color: rgba(255, 255, 255, 0.3); /* Faint white background */
  }
</style>
