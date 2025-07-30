<template>
  <span :class="[prefixCls, theme, getIsMobile ? prefixCls + '--mobile' : '']" @click="toggleCollapsed">
    <!-- <MenuUnfoldOutlined v-if="getCollapsed" /> <MenuFoldOutlined v-else />  -->
    <img src="/@/assets/images/menu.png" :class="getCollapsed ? 'rotate' : ''" />
  </span>
</template>
<script lang="ts">
  import { defineComponent } from 'vue';
  import { MenuUnfoldOutlined, MenuFoldOutlined } from '@ant-design/icons-vue';
  import { useMenuSetting } from '/@/hooks/setting/useMenuSetting';
  import { useDesign } from '/@/hooks/web/useDesign';
  import { propTypes } from '/@/utils/propTypes';
  import { useAppInject } from '/@/hooks/web/useAppInject';

  export default defineComponent({
    name: 'HeaderTrigger',
    components: { MenuUnfoldOutlined, MenuFoldOutlined },
    props: {
      theme: propTypes.oneOf(['light', 'dark']),
    },
    setup() {
      const { getCollapsed, toggleCollapsed } = useMenuSetting();
      const { getIsMobile } = useAppInject();
      const { prefixCls } = useDesign('layout-header-trigger');
      return { getCollapsed, toggleCollapsed, prefixCls, getIsMobile };
    },
  });
</script>
<style lang="less" scoped>
  .rotate {
    transform: rotate(180deg);
    margin-left: 22px;
  }

  .satelcom-layout-header--mobile {
    img {
      width: 18px;
      height: 15px;
    }
  }
</style>
