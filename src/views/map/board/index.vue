<template>
  <div class="device-manage flex">
    <div class="device-manage-left pr-0.8">
      <div class="device-status flex">
        <div class="device-status-item flex-col all">
          <div class="count">20</div>
          <div>全部</div>
        </div>
        <div class="device-status-item flex-col online">
          <div class="count">34</div>
          <div>在线</div>
        </div>
        <div class="space"></div>
        <div class="device-status-item flex flex-col outline">
          <div class="count">12</div>
          <div class="position-relative">离线<InfoCircleOutlined class="position-absolute right--0.8" /></div>
        </div>
      </div>
      <div class="search-box">
        <a-input v-model:value="name" placeholder="设备名称">
          <template #prefix>
            <img src="@/assets/images/search.png" style="width: 0.15rem; height: 0.15rem" alt="" />
          </template>
          <template #suffix>
            <a-button type="primary">搜索</a-button>
          </template>
        </a-input>
      </div>
      <div class="search-list">
        <a-tree checkable :tree-data="treeData" :defaultExpandAll="treeData.length">
          <!-- <template #title0010><span style="color: #1890ff">sss</span></template> -->
          <template #title="scope">
            <template v-if="scope.class === 'first-level'">
              {{ scope.title }}
            </template>
            <template v-else>
              <div class="flex flex-justify-between">
                <span style="flex: 1; padding-right: 0.1rem">{{ scope.title }}</span>
                <span :class="['status', scope.status === 1 ? 'online' : 'offline']">{{ scope.status === 1 ? '在线' : '离线' }}</span>
              </div>
            </template>
          </template>
        </a-tree>
      </div>
    </div>
    <div class="page-space"></div>
    <div class="device-manage-right pr-0.8 pl-0.8 flex-1">
      <div ref="mapContanier" style="width: 100%; height: 100%"></div>
      <!-- 设备列表 -->
      <div class="table-container">
        <BasicTable @register="registerTable" />
      </div>
      <!-- 设备详情 -->
      <div :class="['device-info', { 'device-info-show': showDeviceInfo }]" v-click-outside="handleClose">
        <div class="device-info-title"> 设备详情 </div>
        <div class="device-info-content">
          <div class="device-info-btn">
            <a-button type="primary" ghost class="mr-0.48" @click="handlePlay">轨迹回放</a-button>
            <a-button type="primary" ghost>设备追踪</a-button>
          </div>
          <div class="device-info-content-title">基本信息</div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">设备编号：</div>
            <div class="device-info-content-item-value">2024081510505664114882</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">速度：</div>
            <div class="device-info-content-item-value">120km/h</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">定位方式：</div>
            <div class="device-info-content-item-value">北斗+卫星</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">上传时间：</div>
            <div class="device-info-content-item-value">2025-07-04 12:01:01</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">位置：</div>
            <div class="device-info-content-item-value">南通市崇川区紫琅路18号</div>
          </div>
          <div class="space"></div>
          <div class="device-info-content-title">OBD信息</div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">总里程：</div>
            <div class="device-info-content-item-value">1111km</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">油量：</div>
            <div class="device-info-content-item-value">120km/h</div>
          </div>
          <div class="device-info-content-item">
            <div class="device-info-content-item-label">电压：</div>
            <div class="device-info-content-item-value">12v</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { ref, nextTick, unref, onMounted } from 'vue';
  import { InfoCircleOutlined, UserOutlined } from '@ant-design/icons-vue';
  import { TreeDataItem } from 'ant-design-vue/es/tree/Tree';
  import AMapLoader from '@amap/amap-jsapi-loader';
  import vClickOutside from '/@/directives/clickOutside';
  import deviceIcon from '/@/assets/icons/device_icon.jpg';
  import faultIcon from '/@/assets/icons/device_fault.jpg';
  import { BasicTable } from '/@/components/Table';
  import { useListPage } from '/@/hooks/system/useListPage';
  import { BasicColumn } from '/@/components/Table';
  import { useRouter } from 'vue-router';

  interface tableDataType {
    lat: number;
    lng: number;
    index: number;
  }
  const router = useRouter();
  // 选中设备列表
  const tableColumns: BasicColumn[] = [
    {
      title: '序号',
      dataIndex: 'index',
      width: 120,
    },
    // {
    //   title: '设备编号',
    //   dataIndex: 'name',
    // },
    {
      title: '速度',
      dataIndex: 'id',
    },
    {
      title: '用户',
      dataIndex: 'userName',
    },
    {
      title: '经度',
      dataIndex: 'lng',
    },
    {
      title: '纬度',
      dataIndex: 'lat',
    },
  ];
  const markerClick = ref(false);
  const tableData = ref<tableDataType[]>([]);
  const { tableContext: tenantTableContext } = useListPage({
    designScope: 'trajectory',
    tableProps: {
      title: '',
      columns: tableColumns,
      showActionColumn: false, // 是否显示操作列
      showTableSetting: false, // 是否显示表格设置
      pagination: false, // 是否分页
      dataSource: [],
      scroll: { y: 180 },
      // showIndexColumn: true,
    },
  });
  const [registerTable, { setProps }] = tenantTableContext;
  declare let AMap: any;
  const name = ref<string>('');
  const mapContanier = ref<HTMLElement | null>(null);
  // 设备列表
  const treeData = ref<TreeDataItem[]>([
    {
      title: '南通星讯科技股份有限公司',
      key: '0-0',
      class: 'first-level',
      children: [
        {
          title: '这是名称',
          key: '0-0-0',
          status: 2,
        },
        {
          title: '这是名称',
          key: '0-0-1',
          status: 1,
          // children: [{ key: '0-0-1-0', slots: { title: 'title0010' } }],
          // children: [{ key: '0-0-1-0', slots: { title: 'title0010' } }],
        },
      ],
    },
    {
      title: '南通迅海科技股份有限公司',
      class: 'first-level',
      key: '0-1',
      children: [
        {
          title: '这是名称这是名称这是名称这是名称这是名称',
          key: '0-1-0',
          status: 1,
        },
        {
          title: 'parent 1-1',
          key: '0-1-1',
          status: 2,
          // children: [{ key: '0-1-1-0', slots: { title: 'title0010' } }],
        },
      ],
    },
  ]);
  let map = null as any;
  const initMap = () => {
    AMapLoader.load({
      key: import.meta.env.VITE_A_MAP_KEY,
      version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
      plugins: ['AMap.MoveAnimation'], // 需要使用的的插件列表，如比例尺'AMap.Scale'等
    }).then((AMap) => {
      map = new AMap.Map(mapContanier.value, {
        //设置地图容器id
        zoom: 10, //初始化地图级别
        // maxZoom: 14, // 设置最大层级
        // zooms:[4,18],
        //初始化地图中心点位置
        center: [120.864608, 31.327739],
      });
      addMarkers();
    });
  };
  // 添加标记点
  const addMarkers = () => {
    const marker = new AMap.Marker({
      icon: '',
      position: new AMap.LngLat(120.864608, 31.327739),
      label: {
        direction: 'center',
        // offset: new AMap.Pixel(10, 0),  //设置文本标注偏移量
        content: `<div class='blinking'><img src='${faultIcon}' /></div>`,
      },
    });
    marker.on('click', () => {
      console.log('marker click');
      markerClick.value = true;
      showDeviceInfo.value = true;
    });
    map.add(marker);
  };
  onMounted(() => {
    initMap();
  });

  // 轨迹回放
  const handlePlay = () => {
    router.push({ path: '/map/trajectory', query: { code: 1 } });
  };
  // 是否展示详情
  const showDeviceInfo = ref<boolean>(false);
  // 关闭弹窗
  const handleClose = () => {
    if (unref(markerClick)) {
      markerClick.value = false;
    } else {
      showDeviceInfo.value = false;
    }
  };
</script>
<style lang="less" scoped>
  @keyframes blink {
    0% {
      scale: 0.75;
    }
    50% {
      scale: 1;
    }
    100% {
      scale: 0.75;
    }
  }
  .device-manage {
    flex: 1;
    width: 100%;
    padding: 0.22rem 0.3rem;
    &-left {
      width: 3rem;
      .device-status {
        padding: 0.18rem 0.22rem 0.22rem 0.22rem;
        align-items: center;
        justify-content: space-between;
        background: url('@/assets/images/page-title-bg.jpg') no-repeat;
        background-size: 100% 100%;
        border-radius: 8px;
        margin-bottom: 0.19rem;
        &-item {
          display: flex;
          flex: 1;
          align-items: center;
          justify-content: center;
          font-size: 0.14rem;
          line-height: 1;
          cursor: pointer;
        }
        .count {
          font-size: 0.18rem;
          font-weight: 500;
          padding-bottom: 0.1rem;
          line-height: 1;
        }
        .all {
          color: @primary-color;
        }
        .online {
          color: #3ebf65;
        }
        .outline {
          color: #d54941;
        }
        .space {
          width: 1px;
          height: 0.15rem;
          background-color: #d54941;
        }
      }
      .search-box {
        margin-bottom: 0.19rem;
        :deep(.ant-input-affix-wrapper) {
          border-radius: 0.04rem;
        }
        :deep(.ant-input) {
          font-size: 0.16rem;
        }
        :deep(button) {
          line-height: 1;
          font-size: 0.13rem;
        }
      }
      .search-list {
        :deep(.first-level) {
          .ant-tree-title {
            color: rgba(0, 0, 0, 0.7);
            font-size: 0.18rem !important;
          }
        }
        :deep(.ant-tree-treenode) {
          align-items: center;
          padding-bottom: 0.2rem;
          width: 2.8rem;
          .ant-tree-switcher {
            display: flex;
            width: 0.24rem;
            align-items: center;
          }
          .anticon-caret-down {
            font-size: 0.16rem;
            color: #000000;
          }
          .ant-tree-checkbox {
            margin: 0;
            margin-right: 0.08rem;
            .ant-tree-checkbox-inner {
              width: 0.15rem;
              height: 0.15rem;
              border-radius: 3px;
              border: 1px solid @primary-color;
            }
          }
          .ant-tree-title {
            color: rgba(0, 0, 0, 0.7);
            font-size: 0.16rem;
          }
          .ant-tree-node-content-wrapper {
            flex: 1;
          }
        }
        .status {
          width: 0.4rem;
          font-size: 0.14rem;
          height: 0.21rem;
          border-radius: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .offline {
          border: 1px solid #d54941;
          color: #d54941;
        }
        .online {
          color: #3ebf65;
          border: 1px solid #3ebf65;
        }
      }
    }
    .page-space {
      height: calc(100% - 0.6rem);
      width: 0.1rem;
      background-color: #f8f8f8;
      margin-top: 0.3rem;
    }
    &-right {
      position: relative;
      :deep(.amap-markers) {
        // .amap-icon {
        //   width: 0.35rem !important;
        //   height: 0.35rem !important;
        //   img {
        //     height: 100%;
        //     width: 100%;
        //   }
        // }
        .amap-marker-label {
          border: none;
          background-color: unset;
          img {
            width: 0.4rem !important;
            height: 0.4rem !important;
            animation: blink 1s infinite;
          }
        }
      }
    }
    .table-container {
      position: absolute;
      bottom: 0.2rem;
      // width: 100%;
      left: 0.4rem;
      right: 0.4rem;
      :deep(.@{namespace}-basic-table-form-container) {
        padding: 0;
      }
      :deep(.ant-table-wrapper) {
        box-shadow: 0px 4px 10px 0px rgba(123, 153, 172, 0.3);
        border-radius: 10px 10px 10px 10px;
        overflow: hidden;

        .ant-table-tbody {
          .ant-table-measure-row + .ant-table-row {
            color: red;
            td {
              color: #f56c6c;
            }
          }
        }
      }
    }
    .device-info {
      position: absolute;
      // width: 3.8rem;
      right: -1000px;
      width: 0;
      // display: none;
      // right: 0.36rem;
      top: 0.18rem;
      background: #ffffff;
      border-radius: 10px;
      overflow: hidden;
      transition: all 0.3s ease-in-out;

      &-title {
        background: @primary-color;
        padding: 0.08rem 0.23rem;
        font-size: 0.18rem;
        color: #ffffff;
        font-weight: 500;
      }
      &-content {
        padding: 0.18rem 0.23rem;
        max-height: 12rem;
        // max-height: 3.6rem;
        overflow: auto;
        &-title {
          font-weight: 500;
          font-size: 0.18rem;
          color: @primary-color;
          padding: 0.14rem 0 0.07rem 0;
          &::before {
            content: '';
            display: inline-block;
            width: 0.06rem;
            height: 0.15rem;
            background: url(@/assets/images/line.png) no-repeat;
            background-size: 100% 100%;
            margin-right: 0.07rem;
          }
        }
        .space {
          width: 100%;
          height: 1px;
          background-color: #e2e3e3;
          margin-top: 0.12rem;
        }
        &-item {
          display: flex;
          margin-bottom: 0.08rem;
          &-label {
            font-size: 0.16rem;
            color: #333333;
            width: 0.8rem;
            text-align: right;
          }
          &-value {
            font-size: 0.16rem;
            color: #666666;
          }
        }
      }
    }
    .device-info-show {
      right: 0.36rem;
      width: 3.8rem;
    }
    /* 滚动条的宽度 */
    // .device-info-content::-webkit-scrollbar {
    //   width: 5px;
    //   height: 12px;
    // }
    /* 滚动条轨道 */
    .device-info-content::-webkit-scrollbar-track {
      background: transparent;
    }
    .device-info-content::-webkit-scrollbar-thumb {
      background: rgba(76, 144, 250, 0.3);
      border-radius: 4px;
      width: 0.05rem;
    }
    // /* 鼠标悬浮在滑块上 */
    // .device-info-content::-webkit-scrollbar-thumb:hover {
    //   background: #555;
    // }
  }
</style>
