<script lang="ts">
  import { onMount } from "svelte";
  import PocketBase from "pocketbase";

  // --- 1. PocketBase Setup ---
  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);

  // --- 2. State Management ---
  // Holds the list of folders fetched from the database
  import type { RecordModel } from "pocketbase";
  import { page } from "$app/stores";
  import { currentUser } from "$lib/pocketbase";
  import { get } from "svelte/store";
  import { getContext } from "svelte";
  import { folderContextKey } from "$lib/context";
  import type { FolderContextType } from "$lib/context";
  // import type { PageProps } from "./$types";

  let user = get(currentUser);

  let folderName = $state("");
  let folderThumbnail = $state(null);

  // Fetch the initial list when the component mounts

  const { folders, refreshFolders } =
    getContext<FolderContextType>(folderContextKey);

  let isCreateFolder = $state(false);
  function openPopup() {
    isCreateFolder = true;
  }

  function closePopup() {
    isCreateFolder = false;
    folderName = "";
    folderThumbnail = null;
  }

  // Handles the creation of a new folder
  async function handleCreateFolder() {
    console.log("Fromasdasd");
    if (!folderName.trim()) {
      alert("Please enter a folder name.");
      return;
    }
    // We use FormData because we are uploading a file
    const formData = new FormData();
    formData.append("name", folderName);

    // Append the file only if one is selected
    if (folderThumbnail) {
      formData.append("thumbnail", folderThumbnail[0]);
    }
    if (user == null) {
      alert("You must be logged in to create a folder.");
      return; // Stop the function if the user is not logged in
    }
    formData.append("ownerId", user.id);

    try {
      // Create the new record in the 'folders' collection
      const newRecord = await pb.collection("folders").create(formData);
      console.log("New Folder Created:", newRecord);

      const memberData = new FormData();
      memberData.append("folderId", newRecord.id);
      memberData.append("userId", get(currentUser)!.id);
      const newMemberOfCreatedFolder = await pb
        .collection("folder_member")
        .create(memberData);
      console.log(
        "new:",
        newRecord.id,
        " new memberships",
        newMemberOfCreatedFolder
      );

      // Refresh the list to show the new folder
      await refreshFolders();

      // Close the popup
      closePopup();
    } catch (error) {
      console.error("Error creating folder:", error);
      alert("Failed to create folder. Check the console for details.");
    }
  }

  async function test() {
    console.log("Is pb instance valid?", pb.authStore.isValid);
    console.log("Auth model:", pb.authStore.model);
    console.log($folders);
    const resultList = await pb.collection("folders").getFullList({});
    console.log(resultList);
  }
</script>

<main class=" flex flex-col h-full w-full p-2">
  <div class="fixed bottom-6 right-6">
    <button
      class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 aspect-square rounded-full transition-colors"
      onclick={openPopup}
    >
      +
    </button>
  </div>

  {#if $folders.length > 0}
    <ul class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
      {#each $folders as folder (folder.id)}
        <a href="/home/folder/{folder.id}">
          <li class="relative w-48 h-48 rounded-xl overflow-hidden shadow-lg">
            <img
              src={pb.files.getURL(folder, folder.thumbnail, {
                thumb: "300x300",
              })}
              alt={folder.name}
              class="w-full h-full object-cover"
            />

            <div
              class="absolute bottom-0 left-0 w-full bg-black/70 text-white px-3 py-2 flex justify-between items-center"
            >
              <span class="text-sm font-semibold truncate">{folder.name}</span>
              <span
                class="ml-2 bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded"
                >Active</span
              >
            </div>
          </li>
        </a>
      {/each}
    </ul>
  {:else}
    <p class="text-gray-500">No folders found. Create your first one!</p>
  {/if}

  {#if isCreateFolder}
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

        <form onsubmit={handleCreateFolder}>
          <div class="mb-4">
            <label
              for="name"
              class="block text-gray-700 text-sm font-bold mb-2"
            >
              Folder Name
            </label>
            <input
              type="text"
              id="name"
              bind:value={folderName}
              placeholder="e.g., Summer Vacation Photos"
              class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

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
              bind:files={folderThumbnail}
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
