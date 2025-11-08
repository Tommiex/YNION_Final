<script lang="ts">
  import PocketBase, { type RecordModel } from "pocketbase";
  const pb = new PocketBase(import.meta.env.VITE_POCKETBASE);
  import ToolsSidebar from "$lib/components/tools-sidebar.svelte";
  import { getContext, onMount, setContext } from "svelte";
  import {
    createComponentKey,
    type createComponentContextType,
  } from "$lib/context";

  import type { PageProps } from "./$types";
  import Arrow from "$lib/components/workspaceTool/arrow.svelte";
  import TextBox from "$lib/components/workspaceTool/textBox.svelte";
  let { data }: PageProps = $props();
  let pdfURL: string = $state("");
  let recordsComponent: RecordModel[] = $state([]);
  let recordsArrow: RecordModel[] = $state([]);
  let recordsImage: RecordModel[] = $state([]);
  onMount(async () => {
    const files = await pb.collection("files").getOne(data.fileId);
    pdfURL = pb.files.getURL(files, files.content);
    // console.log("pdf: " + pdfURL);
    // console.log("name: " + name);
    // console.log("File Id from [fileID]: " + data.fileId);
    // console.log("Folder Id from [fileID]: " + data.folderId);
    const filterFileId = `fileId = '${data.fileId}'`;
    recordsComponent = await pb.collection("component").getFullList({
      filter: filterFileId,
    });
    recordsArrow = await pb.collection("component_arrow").getFullList({
      filter: filterFileId,
    });
    recordsImage = await pb.collection("component_image").getFullList({
      filter: filterFileId,
    });

    console.log(recordsImage);
  });

  //initial document
  const WORKSPACE_SIZE = 4000;
  let documentPos = $state({ x: 1500, y: -1500 });
  let workspaceSize = $state(WORKSPACE_SIZE);
  //Event
  let isPanning = false;
  let mouseClientPos = $state({ x: 1500, y:1500  });

  let isZooming = false;
  let zoomScale = $state(1);
  let zoomRate = 0.1;
  async function onpointermove(event: { clientX: number; clientY: number }) {
    mouseClientPos.x = event.clientX;
    mouseClientPos.y = event.clientY;
  }

  function handleMouseDown(event: MouseEvent) {
    if (event.button === 1) {
      isPanning = true;
      event.preventDefault();
    }
  }

  function handleMouseMove(event: MouseEvent) {
    if (isPanning) {
      documentPos.x += -event.movementX;
      documentPos.y += event.movementY;
      // console.log("mX = " + documentPos.x + " mY = " + documentPos.y);
    }
  }

  function handleMouseUp(event: MouseEvent) {
    if (event.button === 1) {
      isPanning = false;
      console.log(documentPos)
      event.preventDefault();
    }
  }
  function handleMouseScroll(event: WheelEvent) {
    event.preventDefault();
    if (isZooming) {
      if (event.deltaY > 0) {
        zoomScale -= zoomRate;
        if (zoomScale < 0.3) {
          zoomScale = 0.3;
        }
      }

      if (event.deltaY < 0) {
        zoomScale += zoomRate;
      }
      // console.log("control: " + zoomScale);
    }
  }
  function handleGlobalKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey) {
      isZooming = true;
      // console.log("Control True");
    }
  }
  function handleGlobalKeyUp(event: KeyboardEvent) {
    if (!event.ctrlKey) {
      isZooming = false;
      // console.log("Control False");
    }
  }

  //TODO: write update component by check in DB find component not in workspace
  async function updateWs(updateType: string) {
    const filterFileId = `fileId = '${data.fileId}'`;
    if (updateType == "TextBox" || updateType == "StickyNote") {
      recordsComponent = await pb.collection("component").getFullList({
        filter: filterFileId,
      });
    } else if (updateType == "Arrow") {
      recordsArrow = await pb.collection("component_arrow").getFullList({
        filter: filterFileId,
      });
    } else if (updateType == "Image") {
      recordsImage = await pb.collection("component_image").getFullList({
        filter: filterFileId,
      });
    }
  }

  setContext<createComponentContextType>(createComponentKey, {
    updateWorkspace: updateWs,
  });
</script>

<svelte:window onkeydown={handleGlobalKeyDown} onkeyup={handleGlobalKeyUp} />
<main class=" absolute flex flex-row h-full w-full pt-0">
  <ToolsSidebar {pb} {data} mousePosition={mouseClientPos} />

  <div class=" relative  overflow-hidden whitespace-nowrap">
    <div
      role="button"
      tabindex="0"
      class="scrollArea overflow-hidden whitespace-nowrap"
      style:height="{workspaceSize}px"
      style:width="{workspaceSize}px"
     
      {onpointermove}
      onmousedown={handleMouseDown}
      onmousemove={handleMouseMove}
      onmouseup={handleMouseUp}
      onwheel={handleMouseScroll}
      id="workspace"
    >
      <div
        class="document absolute"
        style:transform="matrix3d({zoomScale},0,0,0,0,{zoomScale},0,0,0,0,{zoomScale},0,{-documentPos.x},{documentPos.y},0,1)"
        style:height="{workspaceSize}px"
      style:width="{workspaceSize}px"
      
      
      >
        {#each recordsArrow as item (item.id)}          
          <Arrow id={item.id} pointPos={item.pointPos}/>
        {/each}
        {#each recordsComponent as item (item.id)}         
            <TextBox zoomScale={zoomScale} pb={pb} id={item.id} bind:content={item.content} bind:position={item.position} type={item.type}/>
        {/each}
        <img alt="file image" src={pdfURL} class=" absolute h-[1600] w-[900px]" 
       style:top="1500px"
      style:right="1500px"
        />
        <div class="absolute fixed top-1500 -right-1500 text-blue-200">Somebody</div>
      </div>
    </div>
  </div>
</main>

<style>
  #workspace {
    --spacing: 10px;
  }
</style>
