<template>
  <span :class="`${prefixCls}__extra-redo`" @click="handleRedo">
    <!-- <SvgIcon name="reload-01"></SvgIcon> -->
    <img src="/src/assets/images/refresh.png" />
    <span style="margin-left: 2px">刷新</span>
  </span>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { useDesign } from '/@/hooks/web/useDesign';
  import { useTabs } from '/@/hooks/web/useTabs';
  import { SvgIcon } from '/@/components/Icon/index';
  export default defineComponent({
    name: 'TabRedo',
    components: { SvgIcon },

    setup() {
      const loading = ref(false);

      const { prefixCls } = useDesign('multiple-tabs-content');
      const { refreshPage } = useTabs();

      async function handleRedo() {
        loading.value = true;
        await refreshPage();
        setTimeout(() => {
          loading.value = false;
          // Animation execution time
        }, 1200);
      }
      return { prefixCls, handleRedo, loading };
    },
  });
</script>
<style lang="less" scoped>
  @prefix-cls: ~'@{namespace}-multiple-tabs-content';

  .@{prefix-cls}__extra-redo {
    border-left: none !important;
    display: flex !important;
    align-items: center;
    width: auto !important;
    padding-right: 0.18rem;
    img {
      width: 0.15rem;
      height: 0.15rem;
      margin-right: 0.05rem;
    }
    span {
      font-size: 0.16rem;
      color: #666666;
    }
  }
</style>
