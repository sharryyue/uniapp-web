<template>
  <div class="track-container">
    <div class="map-container">
      <div id="container"></div>
      <!-- table轨迹列表 -->
      <div class="table-container" ref="tableRef">
        <BasicTable @register="registerTable" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, unref, onBeforeUnmount } from 'vue';
  import deviceIcon from '/@/assets/icons/device_icon.jpg';
  import AMapLoader from '@amap/amap-jsapi-loader';
  import { BasicTable } from '/@/components/Table';
  import { useListPage } from '/@/hooks/system/useListPage';
  import { BasicColumn } from '/@/components/Table';
  import { useRoute } from 'vue-router';
  import mqtt from 'mqtt';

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
  const tableRef = ref<HTMLElement | null>(null);
  const rect = ref<any>(null);
  const { tableContext: tenantTableContext } = useListPage({
    designScope: 'track',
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
  // mqtt
  let client: any = null;
  const MQTT_IP = import.meta.env.VITE_MQTT_HOST; //mqtt地址端口
  const MQTT_OPTIONS = {
    connectTimeout: 5000, //连接超时时间
    clientId: new Date().getTime().toString(), //客户端id
    clean: false,
  };

  // 地图
  let map: any = null;
  const aMapKey = import.meta.env.VITE_A_MAP_KEY;
  var polyline;
  let marker = null as any;
  let point = [];
  let currentPoint: any = [];
  //   let passedPath = [point];
  let passedPath: Array<[string, string]> = [];
  //地图移动
  let mapMoveFlag = false;

  const initMap = () => {
    AMapLoader.load({
      key: aMapKey,
      version: '2.0', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
      plugins: ['AMap.MoveAnimation'], // 需要使用的的插件列表，如比例尺'AMap.Scale'等
    }).then((AMap) => {
      map = new AMap.Map('container', {
        //设置地图容器id
        zoom: 16, //初始化地图级别
        // maxZoom: 14, // 设置最大层级
        // zooms:[4,18],
        //初始化地图中心点位置
        center: [route.query.lng, route.query.lat],
      });
      // 添加标记点
      addMarker();
      // 添加线条
      polyline = new AMap.Polyline({
        map,
        strokeColor: '#4C90FA', //线颜色
        strokeOpacity: 1, //线透明度
        strokeWeight: 7, //线宽
        strokeStyle: 'dashed',
      });
      // 监听marker移动
      marker.on('moving', function (e) {
        // console.log(e);
        // polyline.setPath(e.passedPath);
        // map.setCenter(e.target.getPosition(), true);

        tableData.value.unshift({
          lng: e.target.getPosition().lng,
          lat: e.target.getPosition().lat,
          index: unref(tableData).length + 1,
        });
        // TODO 这边需要重新计算一下高度
        rect.value = tableRef.value?.getBoundingClientRect();
        setProps({
          dataSource: unref(tableData),
          scroll: { y: 120 },
        });
      });
      // 监听地图移动
      map.on('movestart', function () {
        mapMoveFlag = true;
      });
      map.on('moveend', function () {
        setTimeout(() => {
          mapMoveFlag = false;
        }, 1000);
      });

      map.setFitView(null, false, [100, 240, 100, 100]);
    });
  };

  // 添加标记点
  const addMarker = () => {
    marker = new AMap.Marker({
      icon: deviceIcon,
      position: [route.query.lng, route.query.lat],
      offset: new AMap.Pixel(-16.5, -26),
    });
    map.add(marker);
  };

  // 判断marker是否在视图中
  const isMarkerInView = () => {
    const viewportBounds = map.getBounds(); // 获取当前视图的经纬度范围
    const markerPosition = marker.getPosition(); // 获取marker的经纬度
    const pixel = map.lngLatToContainer(markerPosition);
    const { y, height } = unref(rect);
    // 底部table
    return pixel.y < y - height && viewportBounds.contains(markerPosition); // 判断marker是否在范围内
  };

  // 计算两个坐标点之间的插值点（线性插值）
  const getIntermediatePoint = (startLat, startLng, endLat, endLng, progress) => {
    return {
      latitude: startLat + (endLat - startLat) * progress,
      longitude: startLng + (endLng - startLng) * progress,
    };
  };
  // 计算角度
  const getRotationAngle = (startLat, startLng, endLat, endLng) => {
    // 将经纬度转换为弧度
    const lat1 = (startLat * Math.PI) / 180;
    const lat2 = (endLat * Math.PI) / 180;
    const lng = ((endLng - startLng) * Math.PI) / 180;

    // 使用球面三角公式计算
    const y = Math.sin(lng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng);
    const θ = Math.atan2(y, x);

    // 将弧度转换为0-360度的角度
    return ((θ * 180) / Math.PI + 360) % 360;
  };
  // 当收到新坐标时，启动动画逐帧更新位置
  const startMoveAnimation = (newLat, newLng) => {
    console.log(newLat, newLng);
    const duration = 1000; // 动画时长（毫秒）
    const startTime = Date.now();
    const pos = marker.getPosition();
    const startLat = pos.lat;
    const startLng = pos.lng;

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1); // 计算进度 0~1

      // 计算中间点
      const point = getIntermediatePoint(startLat, startLng, newLat, newLng, progress);

      // 计算角度
      const angle = getRotationAngle(startLat, startLng, newLat, newLng);

      // 更新 Marker 位置
      marker.setPosition([point.longitude, point.latitude]);
      marker.setAngle(angle);

      //   marker.moveTo([point.longitude, point.latitude]);
      passedPath = passedPath.concat([[point.longitude, point.latitude]]);
      polyline.setPath(passedPath);
      // 继续动画直到完成
      if (progress < 1) {
        setTimeout(animate, 16);
      }
    };

    animate();
  };
  let interval = null as any;
  const loadMqtt = () => {
    client = mqtt.connect(MQTT_IP, MQTT_OPTIONS);
    client.on('connect', () => {
      // 这里可以订阅多个主题
      client.subscribe([`satelcom/phone/${route.query.deviceCode}`], () => {
        console.log(`订阅了主题`);
      });
    });
    client.on('message', (topicPath, message) => {
      if (message) {
        // console.log('收到消息', JSON.parse(message.toString('utf-8')));
        const data = JSON.parse(message.toString('utf-8'));
        const { longitude, latitude } = data;
        currentPoint = [longitude, latitude];
        startMoveAnimation(currentPoint[1], currentPoint[0]);

        const isInView = isMarkerInView();
        if (!isInView && !mapMoveFlag) {
          map.setCenter(currentPoint);
        }
      }
    });
  };
  onMounted(() => {
    const { lng, lat } = route.query;
    if (lng && lat) {
      initMap();
      rect.value = tableRef.value?.getBoundingClientRect();
      // mqtt更新设备状态以及经纬度
      currentPoint = [route.query?.longitude, route.query?.latitude];
      loadMqtt();
      //     interval = setInterval(() => {
      //       currentPoint = [currentPoint[0] - 0.0001, currentPoint[1] + 0.0001];
      //       startMoveAnimation(currentPoint[1], currentPoint[0]);

      //       const isInView = isMarkerInView();
      //       console.log(isInView);
      //       if (!isInView && !mapMoveFlag) {
      //         map.setCenter(currentPoint);
      //       }
      //     }, 1000);
      //
    }
  });
  onBeforeUnmount(() => {
    clearInterval(interval);
    interval = null; // 关闭mqtt
    client?.end();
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
