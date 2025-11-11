<script lang="ts">
  let { id, pointPos } = $props();
</script>

<div id={id} class="absolute ">
  <div
    id="point-A"
    class="point absoulute w-[10px] h-[10px] rounded-full bg-blue-200"
    style:top="{pointPos.p1.y}px"
    style:right="{pointPos.p1.x}px"
  ></div>
  <div
    id="point-B"
    class="point absoulute w-[10px] h-[10px] rounded-full bg-blue-200"
    style:top="{pointPos.p2.y}px"
    style:right="{pointPos.p2.x}px"
  ></div>

  <svg>
    <line id="connectorLine" x1={pointPos.p1.x} y1={pointPos.p1.y} x2={pointPos.p2.x} y2={pointPos.p2.y}/>
  </svg>
</div>
