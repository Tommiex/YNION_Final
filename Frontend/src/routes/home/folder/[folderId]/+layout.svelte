<script lang="ts">
  import PocketBase, {type RecordModel } from "pocketbase";
  import { error } from "@sveltejs/kit";
  import type { PageServerLoad } from "./$types";
  import { setContext} from "svelte"
  import { writable } from "svelte/store"
  import { currentUser } from "$lib/pocketbase"
  import { memberContextKey} from "$lib/context"
  import { page } from "$app/stores"
  let {children } = $props();

  let  folderId = $derived($page.params.folderId);

  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
  let param = {};
  export const load: PageServerLoad = async ({ params }) => {
    console.log(params)
    return params;

    error(404, "Not found");
  };
  
 const membersList = writable<RecordModel[]>([])
  async function refreshMembers(){
    const user = $currentUser;
    if (!user) {
      membersList.set([]);
      return;
    }

    const folder_memberList = await pb.collection("folder_member").getFullList({
        filter: `folderId = "${folderId}"`
    })
    
    console.log("From Refreshmember", folder_memberList)
    if(folder_memberList.length === 0){
      membersList.set([])
      return;
    }
    membersList.set(folder_memberList);
  }

  $effect(() =>{
    refreshMembers();
  })
  setContext(memberContextKey, {
    membersList: membersList,
    refreshMembers: refreshMembers,
  })
  
// console.log("say hello from layout: " , members)

</script>
{@render children()}
