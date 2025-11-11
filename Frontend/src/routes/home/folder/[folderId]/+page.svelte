<script lang="ts">
  import { getContext } from "svelte";
  import PocketBase, { type RecordModel } from "pocketbase";
  import {
    folderContextKey,
    memberContextKey,
    type MemberContextType,
  } from "$lib/context";
  import type { FolderContextType } from "$lib/context";
  import type { PageProps } from "./$types";
  import { currentUser, user } from "$lib/pocketbase";
  import { get, writable } from "svelte/store";

  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
  let { data }: PageProps = $props();

  // Get the folders store from the context
  const { folders } = getContext<FolderContextType>(folderContextKey);
  // Get the folder by params
  let currentFolder = $derived($folders.find((s) => s.id === data.folderId));
  const { membersList } = getContext<MemberContextType>(memberContextKey);

  let userList: RecordModel[] = $state([]);
  $effect(() => {
    const fetchUsers = async () => {
      if ($membersList.length === 0) {
        userList = [];
        return;
      }

      const userIds = $membersList.map((member) => member.userId);
      console.log(userIds);

      const fetchedData = await pb.collection("users").getFullList({
        filter: userIds.map((id) => `id = '${id}'`).join(" || "),
      });
      console.log("fetched" + fetchedData);
      userList = fetchedData;
    };

    fetchUsers();
  });

  let fileList: RecordModel[] = $state([]);
  const fetchFiles = async () => {
    const filesList = await pb.collection("files").getFullList({
      filter: `folderId = "${currentFolder!.id}"`,
    });
    fileList = filesList;
  };
  $effect(() => {
    fetchFiles();
  });
  //Form
  let isCreateFile = $state(false);

  let fileName = $state("");
  let fileThumbnail = $state(null);
  let fileContent = $state(null);
  function openPopup() {
    isCreateFile = true;
  }

  function closePopup() {
    isCreateFile = false;
    fileName = "";
    fileThumbnail = null;
  }

  async function createHandleFile() {
    if (!fileName.trim()) {
      alert("Please enter a folder name.");
      return;
    }
    const formData = new FormData();
    formData.append("name", fileName);

    if (fileThumbnail) {
      formData.append("thumbnail", fileThumbnail[0]);
    }
    formData.append("content", fileContent![0]);
    formData.append("folderId", currentFolder!.id);
    formData.append("ownerId", user!.id);

    try {
      const newRecord = await pb.collection("files").create(formData);
      console.log("New Folder Created: ", newRecord);

      await fetchFiles();
      closePopup();
    } catch (error) {
      console.error("Error creating file:", error);
      alert("Failed to create file. Check the console for details.");
    }
  }
  let isAddUser = $state(false);
  let email = $state("");
  function addingUser() {
    isAddUser = true;
  }
  function closeAddingUser() {
    isAddUser = false;
  }

  async function addUser() {
    if (!email.trim()) {
      // Bug 1: Your alert message is wrong
      alert("Please enter an email address.");
      return;
    }

    let record; // Define record here so it's in the outer scope

    try {
      // Bug 2: Your filter syntax is incorrect.
      // It should be `email = '...'`, not `email= '...'`
      // Also, trim the email to avoid spaces.
      const filter = `email = '${email.trim()}'`;
      console.log("Checking email: [", email.trim(), "]");
      // This is the line that was crashing
      record = await pb.collection("users").getFirstListItem(filter, {
        expand: "relField1,relField2.subRelField",
      });
    } catch (error: any) {
      // This 'catch' block will now handle the 404
      if (error.status === 404) {
        alert("User not found. Please check the email and try again.");
      } else {
        // It was a different error (e.g., network, server down)
        console.error("Error finding user:", error);
        alert("An error occurred while searching for the user.");
      }
      return; // Stop the function
    }

    // If we get here, 'record' was found successfully
    const formData = new FormData();
    formData.append("folderId", data.folderId);
    formData.append("userId", record.id);

    isAddUser = false; // This is fine

    try {
      const newRecord = await pb.collection("folder_member").create(formData);
      console.log("New Member Added: ", newRecord);

      // Bug 3: You are calling the wrong function to close the popup
      // closePopup(); // This is for the "Create File" modal
      closeAddingUser(); // This is the correct one
    } catch (error) {
      console.error("Error adding member:", error);
      alert("Failed to add member. Check the console for details.");
    }
  }
  function test() {
    console.log(userList);
  }
</script>

<main class="flex flex-col h-screen w-full">
  <div class="fixed bottom-6 right-6">
    <button
      class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 aspect-square rounded-full transition-colors"
      onclick={openPopup}
    >
      +
    </button>
  </div>
  <!-- <div class=""> -->
  {#if currentFolder}
    <div id="" class="relative h-3/10 w-full">
      <img
        src={pb.files.getURL(currentFolder, currentFolder.thumbnail, {
          thumb: "300x300",
        })}
        alt={currentFolder.name}
        class="w-full h-full object-cover"
      />
      <div id="Name&Member" class="flex place-content-between items-center">
        <h1 class="text-2xl font-bold p-4 m-2">{currentFolder.name}</h1>
        <div class="flex flex-row gap-2 m-4">
          <button class="w-10 h-10 rounded-full bg-[#89909c]" onclick={addingUser}
            >+</button
          >
          {#if membersList}
            {#each userList as user (user.id)}
              <img
                class="rounded-full w-10 h-10"
                src={pb.files.getURL(user, user.avatar, { thumb: "100x100" })}
                alt={user.name}
              />
            {/each}
          {/if}
        </div>
      </div>
      <div id="files" class="flex m-5">
        <ul class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {#each fileList as file (file.id)}
            <a href="/home/folder/{currentFolder.id}/{file.id}">
              <li
                class="relative w-48 h-48 rounded-xl overflow-hidden shadow-lg"
              >
                <img
                  src={pb.files.getURL(file, file.thumbnail, {
                    thumb: "300x300",
                  })}
                  alt={file.name}
                  class="w-full h-full object-cover"
                />

                <div
                  class="absolute bottom-0 left-0 w-full bg-black/70 text-white px-3 py-2 flex justify-between items-center"
                >
                  <span class="text-sm font-semibold truncate">{file.name}</span
                  >
                  <span class="text-sm font-semibold truncate">FILE</span>
                </div>
              </li>
            </a>
          {/each}
        </ul>
      </div>
    </div>
  {:else}
    <p class="p-4">Loading file or file not found...</p>
  {/if}
  <!-- </div> -->

  {#if isCreateFile}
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
          <h2 class="text-2xl font-semibold text-black">New File</h2>
          <button
            class="text-gray-500 hover:text-gray-800 text-2xl font-bold"
            onclick={closePopup}>&times;</button
          >
        </div>
        <form onsubmit={createHandleFile}>
          <div class="mb-4">
            <label
              for="name"
              class="block text-gray-700 text-sm font-bold mb-2"
            >
              File Name
            </label>
            <input
              type="text"
              id="name"
              bind:value={fileName}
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
              bind:files={fileThumbnail}
              accept="image/*"
              class="block w-full text-sm text-slate-500
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-full file:border-0
                     file:text-sm file:font-semibold
                     file:bg-violet-50 file:text-violet-700
                     hover:file:bg-violet-100"
            />
          </div>
          <div class="mb-6">
            <label
              for="content"
              class="block text-gray-700 text-sm font-bold mb-2"
            >
              Content
            </label>
            <input
              type="file"
              id="content"
              bind:files={fileContent}
              accept="image/*, .pdf"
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
            Create File
          </button>
        </form>
      </div>
    </div>
  {/if}

  {#if isAddUser}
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
          if (e.key === "Enter") closeAddingUser();
        }}
      >
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-semibold text-black">New File</h2>
          <button
            class="text-gray-500 hover:text-gray-800 text-2xl font-bold"
            onclick={closeAddingUser}>&times;</button
          >
        </div>
        <form onsubmit={addUser}>
          <div class="mb-4">
            <label
              for="name"
              class="block text-gray-700 text-sm font-bold mb-2"
            >
              Email
            </label>
            <input
              type="text"
              id="email"
              bind:value={email}
              placeholder="e.g., Summer Vacation Photos"
              class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            class="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Add user
          </button>
        </form>
      </div>
    </div>
  {/if}
</main>
