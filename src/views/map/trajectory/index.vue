<template>
  <div class="track-container">
    <div class="basic-table-form-container">
      <BasicForm @register="registerForm" @submit="handleSubmit" @reset="handleSubmit" />
    </div>
    <div class="map-container">
      <div id="container"></div>
      <!--悬浮-->
      <div class="control-contanier">
        <!-- 播放 -->
        <div class="control-contanier-btn" @click="startAnimation">
          <div class="play-icon"></div>
          <div>播放</div>
        </div>
        <!-- 暂停 -->
        <div class="control-contanier-btn" @click="pauseAnimation">
          <div class="pause-icon"></div>
          <div>暂停</div>
        </div>
        <!-- 继续播放 -->
        <div class="control-contanier-btn" @click="resumeAnimation">
          <div class="resume-icon"></div>
          <div>继续</div>
        </div>
        <!-- 停止 -->
        <!-- <div class="control-contanier-btn" @click="stopAnimation">
          <div class="stop-icon"></div>
          <div>停止</div>
        </div> -->
      </div>
      <!-- table轨迹列表 -->
      <div class="table-container">
        <BasicTable @register="registerTable" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { nextTick, onMounted, reactive, ref, unref } from 'vue';
  import deviceIcon from '/@/assets/icons/device_icon.jpg';
  // import { FloatButton, SelectProps } from 'ant-design-vue';
  // import { PlayCircleFilled, PauseCircleFilled, RightCircleFilled, StopFilled } from '@ant-design/icons-vue';
  import { BasicForm, useForm } from '@/components/Form';
  import AMapLoader from '@amap/amap-jsapi-loader';
  import { BasicTable } from '/@/components/Table';
  import { useListPage } from '/@/hooks/system/useListPage';
  import { BasicColumn } from '/@/components/Table';
  import { useRoute } from 'vue-router';
  import { locationList } from '../map.api';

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
  //表单
  const [registerForm, { setFieldsValue }] = useForm({
    schemas: [
      {
        field: 'deviceCode',
        component: 'Input',
        label: '设备编号',
        componentProps: {
          disabled: true,
        },
      },
      {
        field: 'fieldTime',
        component: 'RangePicker',
        label: '设备运行时间',
        componentProps: { valueType: 'Date', showTime: true, format: 'YYYY-MM-DD HH:mm:ss' },
      },
    ],
    layout: 'inline',
    submitButtonOptions: { text: '开始回放', preIcon: '' },
  });

  const contorlType = ref('play');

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

  // 搜索
  const handleSubmit = (values) => {
    setFieldsValue({
      deviceCode: route.query.deviceCode,
    });
    locationListApi(values);
  };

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
      // 添加轨迹
      addPolyline();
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

  // 清除marker
  const clearMarker = () => {
    if (marker) {
      marker.setMap(null);
      marker = null;
    }
  };

  const addPolyline = () => {
    polyline = new AMap.Polyline({
      map,
      path: lineArr,
      showDir: true,
      strokeColor: '#4C90FA', //线颜色
      strokeOpacity: 1, //线透明度
      strokeWeight: 7, //线宽
      strokeStyle: 'dashed', //线样式
    });
  };

  function startAnimation() {
    contorlType.value = 'play';
    setProps({
      dataSource: [],
      scroll: { y: 180 },
    });
    marker.moveAlong(lineArr, {
      // 每一段的时长
      duration: 1000, //可根据实际采集时间间隔设置
      // JSAPI2.0 是否延道路自动设置角度在 moveAlong 里设置
      autoRotation: true,
    });
  }

  function pauseAnimation() {
    contorlType.value = 'pause';
    marker.pauseMove();
  }

  function resumeAnimation() {
    contorlType.value = 'resume';
    marker.resumeMove();
  }

  function stopAnimation() {
    marker.stopMove();
  }

  // 获取轨迹
  const locationListApi = async (params, type?: string) => {
    const { fieldTime } = params;
    const data = await locationList({
      deviceCode: route.query.deviceCode,
      startTime: fieldTime ? fieldTime[0] : '',
      endTime: fieldTime ? fieldTime[1] : '',
    });
    lineArr = data.map((item) => {
      return [item.longitude, item.latitude];
    });
    if (!type) {
      // 停止播放
      stopAnimation();
      if (lineArr?.length) {
        // 更新地图中心点 marker位置 轨迹
        marker.setPosition(lineArr[0]);
        map.setCenter(lineArr[0]);
        polyline.show();
        polyline.setPath(lineArr);
      } else {
        // 隐藏轨迹
        polyline.hide();
      }
    }
  };

  onMounted(async () => {
    await locationListApi({}, 'init');
    initMap();
    setFieldsValue({
      deviceCode: route.query.deviceCode,
    });
  });
</script>

<style lang="less" scoped>
  .active-btn {
    .play-icon {
      background: url(@/assets/images/play_active.png) no-repeat;
      background-size: 100% 100%;
      width: 0.16rem;
      height: 0.2rem;
    }
    .pause-icon {
      background: url(@/assets/images/pause_active.png) no-repeat;
      background-size: 100% 100%;
      width: 0.16rem;
      height: 0.19rem;
    }
    .resume-icon {
      background: url(@/assets/images/resume_active.png) no-repeat;
      background-size: 100% 100%;
      width: 0.12rem;
      height: 0.2rem;
    }
    .stop-icon {
      background: url(@/assets/images/stop_active.png) no-repeat;
      background-size: 100% 100%;
      width: 0.22rem;
      height: 0.22rem;
    }
  }
  .track-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .basic-table-form-container {
    // height: 60px;
    padding: 26px 20px;
    background-color: #ffffff;

    .table-page-search-submitButtons {
      display: block;
      margin-bottom: 24px;
      white-space: nowrap;
    }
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
  .control-contanier {
    position: absolute;
    right: 0.28rem;
    top: 0.28rem;
    &-btn {
      background: #ffffff;
      border-radius: 0.08rem;
      padding: 0.12rem 0 0.05rem 0;
      width: 0.52rem;
      height: 0.64rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.1rem;
      cursor: pointer;
      .play-icon {
        background: url(@/assets/images/play.png) no-repeat;
        background-size: 100% 100%;
        width: 0.16rem;
        height: 0.2rem;
      }
      .pause-icon {
        background: url(@/assets/images/pause.png) no-repeat;
        background-size: 100% 100%;
        width: 0.16rem;
        height: 0.19rem;
      }
      .resume-icon {
        background: url(@/assets/images/resume.png) no-repeat;
        background-size: 100% 100%;
        width: 0.12rem;
        height: 0.2rem;
      }
      .stop-icon {
        background: url(@/assets/images/stop.png) no-repeat;
        background-size: 100% 100%;
        width: 0.22rem;
        height: 0.22rem;
      }
      > div {
        font-size: 0.16rem;
        line-height: 0.21rem;
        color: #666666;
      }
      &:hover {
        background: @primary-color;
        box-shadow: 0px 2px 8px 0px rgba(153, 153, 153, 0.45);
        > div {
          color: #ffffff;
        }
        .active-btn;
      }
    }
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
