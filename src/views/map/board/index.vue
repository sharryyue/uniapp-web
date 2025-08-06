<template>
  <div class="device-manage">
    <div class="device-manage-left">
      <div class="device-status flex">
        <div class="device-status-item all">
          <div class="count">20</div>
          <div>全部</div>
        </div>
        <div class="device-status-item online">
          <div class="count">34</div>
          <div>在线</div>
        </div>
        <div class="device-status-item outline">
          <div class="count">12</div>
          <div>离线</div>
        </div>
      </div>
    </div>
    <div class="right-container">
      <div ref="wrapRef"></div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { ref, nextTick, unref, onMounted } from 'vue';
  const A_MAP_URL = 'https://webapi.amap.com/maps?v=2.0&key=d6874c7d8796f5981096e880a2d0cee3';
</script>
<style lang="less" scoped>
  .device-manage {
  }
</style>
