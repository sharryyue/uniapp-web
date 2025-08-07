<template>
  <div class="track-container">
    <div class="map-container">
      <div id="container"></div>
      <!-- table轨迹列表 -->
      <div class="table-container">
        <BasicTable @register="registerTable" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, unref } from 'vue';
  import deviceIcon from '/@/assets/icons/device_icon.jpg';
  import AMapLoader from '@amap/amap-jsapi-loader';
  import { BasicTable } from '/@/components/Table';
  import { useListPage } from '/@/hooks/system/useListPage';
  import { BasicColumn } from '/@/components/Table';
  import { useRoute } from 'vue-router';

  interface tableDataType {
    lat: number;
    lng: number;
    index: number;
  }
  declare let AMap: any;
  const route = useRoute();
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
  // 地图
  let map: any = null;
  const aMapKey = import.meta.env.VITE_A_MAP_KEY;
  var polyline;
  var marker,
    lineArr = [
      [116.478935, 39.997761],
      [116.478939, 39.997825],
      [116.478912, 39.998549],
      [116.478912, 39.998549],
      [116.478998, 39.998555],
      [116.478998, 39.998555],
      [116.479282, 39.99856],
      [116.479658, 39.998528],
      [116.480151, 39.998453],
      [116.480784, 39.998302],
      [116.480784, 39.998302],
      [116.481149, 39.998184],
      [116.481573, 39.997997],
      [116.481863, 39.997846],
      [116.482072, 39.997718],
      [116.482362, 39.997718],
      [116.483633, 39.998935],
      [116.48367, 39.998968],
      [116.484648, 39.999861],
    ];

  const initMap = () => {
    AMapLoader.load({
      key: aMapKey,
      version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
      plugins: ['AMap.MoveAnimation'], // 需要使用的的插件列表，如比例尺'AMap.Scale'等
    }).then((AMap) => {
      map = new AMap.Map('container', {
        //设置地图容器id
        zoom: 10, //初始化地图级别
        // maxZoom: 14, // 设置最大层级
        // zooms:[4,18],
        //初始化地图中心点位置
        center: lineArr[0],
      });
      // 添加标记点
      addMarker();
      marker.on('moving', function (e) {
        // polyline.setPath(e.passedPath);
        map.setCenter(e.target.getPosition(), true);
        tableData.value.unshift({
          lng: e.target.getPosition().lng,
          lat: e.target.getPosition().lat,
          index: unref(tableData).length + 1,
        });
        setProps({
          dataSource: unref(tableData),
          scroll: { y: 120 },
        });
      });
      map.setFitView(null, false, [100, 240, 100, 100]);
    });
  };

  // 添加标记点
  const addMarker = () => {
    marker = new AMap.Marker({
      icon: deviceIcon,
      position: lineArr[0],
      offset: new AMap.Pixel(-16.5, -26),
    });
    map.add(marker);
    // setTimeout(() => {
    //   startAnimation();
    // }, 1000);
  };

  onMounted(() => {
    initMap();
  });
</script>

<style lang="less" scoped>
  .track-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  :deep(.amap-markers) {
    .amap-icon {
      width: 0.35rem !important;
      height: 0.35rem !important;
      img {
        height: 100%;
        width: 100%;
      }
    }
  }

  .map-container {
    flex: 1;
    position: relative;
  }
  #container {
    // height: calc(100vh - 60px);
    flex: 1;
    height: 100%;
    // height: 100vh;
    width: 100%;
  }
  .table-container {
    position: absolute;
    bottom: 0.2rem;
    // width: 100%;
    left: 0.2rem;
    right: 0.2rem;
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
</style>
