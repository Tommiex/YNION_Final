<script lang="ts">
  import { setContext } from "svelte";
  import { writable } from "svelte/store";
  import PocketBase, { type RecordModel } from "pocketbase";
  import { currentUser } from "$lib/pocketbase";
  import { folderContextKey } from "$lib/context";

  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
  let { children } = $props();

  const foldersStore = writable<RecordModel[]>([]);

  async function refreshFolders() {
    const user = $currentUser;
    if (!user) {
      foldersStore.set([]);
      return;
    }

    const folder_memberList = await pb.collection("folder_member").getFullList({
      filter: `userId = "${user.id}"`,
    });
    const listFolderId = folder_memberList.map((m) => m.folderId);

    if (listFolderId.length === 0) {
      foldersStore.set([]);
      return;
    }

    const folderList: RecordModel[] = await pb
      .collection("folders")
      .getFullList({
        filter: listFolderId.map((id: string) => `id = "${id}"`).join(" || "),
      });

    foldersStore.set(folderList);
  }

  $effect(() => {
    refreshFolders();
  });

  setContext(folderContextKey, {
    folders: foldersStore,
    refreshFolders: refreshFolders,
  });
</script>

{@render children()}
