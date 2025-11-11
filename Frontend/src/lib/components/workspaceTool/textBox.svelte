<script lang="ts">
  import { onMount } from "svelte";

  let {
    pb,
    id,
    content = $bindable(),
    position = $bindable(),
    zoomScale,
    type,
  } = $props();
  //   let textBoxContent = $state(content)
  //   let textBoxPosition = $state(position)
  let debounceTimer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => {
    console.log(position);
  });
  $effect(() => {
    let currentContent = content;

    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(async () => {
      // console.log("Saving to database:", currentContent);
      try {
        const record = await pb.collection("component").update(id, {
          content: currentContent,
        });
        // console.log("Save successful!", record);
      } catch (err) {
        console.error("Failed to save:", err);
      }
    }, 500); // Wait 500ms after the last keystroke
  });

  let isDragging = $state(false);
  let currentMouse = $state({ x: 0, y: 0 });
  let initialElementPos = $state({ x: 0, y: 0 });
  function handleMouseDown(event: MouseEvent) {
    if (event.button === 0) {
      isDragging = true;
      initialElementPos = { x: position.x, y: position.y };
      currentMouse = { x: event.clientX, y: event.clientY };
      event.preventDefault();
    }
  }
  function handleMouseMove(event: MouseEvent) {
    if (isDragging) {
      event.preventDefault();
      let speed = 1.15 / zoomScale;
      position.x += -event.movementX * speed;
      position.y += event.movementY * speed;
    }
  }
  async function handleMouseUp(event: MouseEvent) {
    if (event.button === 0) {
      isDragging = false;
      // console.log("from textbox" + position.x + "," + position.y);
      event.preventDefault();
      const record = await pb.collection("component").update(id, {
        position: position,
      });
    }
  }
  async function handleMouseLeave(event: MouseEvent) {
    isDragging = false;
    event.preventDefault();
    const record = await pb.collection("component").update(id, {
      position: position,
    });
  }
  function autoResize(node: HTMLTextAreaElement) {
    // TypeScript now knows 'node' is a textarea element and has properties
    // like scrollHeight, style, addEventListener, etc.

    function resize() {
      node.style.height = "auto";
      node.style.height = `${node.scrollHeight + 2}px`;
    }

    resize();

    node.addEventListener("input", resize);

    return {
      destroy() {
        node.removeEventListener("input", resize);
      },
    };
  }
  function handleonClick(event: MouseEvent): void {
    const clickedElement = event.currentTarget as HTMLTextAreaElement;

    if (clickedElement && typeof clickedElement.focus === "function") {
      clickedElement.focus();
    }
  }
</script>

{#if type == "TextBox"}
  <div
    role="button"
    tabindex="0"
    {id}
    class="draggable absolute h-fit w-fit flex text-black bg-[#e3eeff]/75 p-3 border-blue-100 border-2 overflow-hidden z-1"
    style:right="{position.x}px"
    style:top="{position.y}px"
    onmousedown={handleMouseDown}
    onmouseup={handleMouseUp}
    onmousemove={handleMouseMove}
    onmouseleave={handleMouseLeave}
  >
    <textarea
      id="textBoxContent"
      rows="5"
      cols="40"
      onclick={handleonClick}
      use:autoResize
      bind:value={content}
      class="w-full h-full border-white text-black"
    ></textarea>
  </div>
{:else if type == "StickyNote"}
  <div
    role="button"
    tabindex="0"
    {id}
    class="draggable absolute  flex text-black bg-yellow-200 p-1  overflow-hidden z-1"
    style:right="{position.x}px"
    style:top="{position.y}px"
    onmousedown={handleMouseDown}
    onmouseup={handleMouseUp}
    onmousemove={handleMouseMove}
    onmouseleave={handleMouseLeave}
  >
    <textarea
      id="textBoxContent"
      rows="5"
      cols="40"
      onclick={handleonClick}
      use:autoResize
      bind:value={content}
      class="border-white text-black"
    ></textarea>
  </div>
{/if}

<style>
  textarea {
    overflow: hidden; /* Hides the scrollbar */
    resize: none; /* Prevents manual user resizing */
    min-height: 2.5em; /* Ensures a minimum starting size */
    padding: 8px; /* Example padding */
  }
</style>
