<template>
  <div class="jeecg-basic-table-form-container">
    <a-form ref="formRef" :model="queryParam" :label-col="labelCol" :wrapper-col="wrapperCol">
      <a-row :gutter="24">
        <a-col :lg="6">
          <a-form-item label="车牌号">
            <a-select
              v-model:value="queryParam.carId"
              show-search
              placeholder="Select a car"
              style="width: 200px"
              :options="options"
              :filter-option="filterOption"
              @focus="handleFocus"
              @blur="handleBlur"
              @change="handleChange"
            ></a-select>
          </a-form-item>
        </a-col>
        <a-col :lg="6">
          <a-form-item label="行驶时间">
            <a-range-picker
              v-model:value="queryParam.rangeTime"
              :presets="rangePresets"
              show-time
              style="width: 400px"
              format="YYYY-MM-DD HH:mm:ss"
              :placeholder="['Start Time', 'End Time']"
              @change="onRangeChange"
              @ok="onRangeOk"
            />
          </a-form-item>
        </a-col>
        <span style="float: left; overflow: hidden; margin-left: 300px" class="table-page-search-submitButtons">
          <a-col :lg="6">
            <a-button type="primary" preIcon="ant-design:search-outlined">查询</a-button>
          </a-col>
        </span>
      </a-row>
    </a-form>
  </div>
  <div id="container"></div>
  <!--悬浮-->
  <FloatButton type="primary" @click="startAnimation" :style="{ right: '172px' }">
    <template #icon>
      <PlayCircleFilled />
    </template>
  </FloatButton>
  <FloatButton type="primary" @click="pauseAnimation" :style="{ right: '124px' }">
    <template #icon>
      <PauseCircleFilled />
    </template>
  </FloatButton>
  <FloatButton type="primary" @click="resumeAnimation" :style="{ right: '76px' }">
    <template #icon>
      <RightCircleFilled />
    </template>
  </FloatButton>
  <FloatButton type="primary" @click="stopAnimation">
    <template #icon>
      <StopFilled />
    </template>
  </FloatButton>
</template>

<script setup lang="ts">
  import { nextTick, onMounted, reactive, ref } from 'vue';
  import { useScript } from '/@/hooks/web/useScript';
  import energyCar from '/@/assets/icons/car.png';
  import { FloatButton, SelectProps } from 'ant-design-vue';
  import { PlayCircleFilled, PauseCircleFilled, RightCircleFilled, StopFilled } from '@ant-design/icons-vue';
  import dayjs, { Dayjs } from 'dayjs';

  const options = ref<SelectProps['options']>([
    { value: '苏FC1172', label: '苏FC1172' },
    { value: '沪AH9D02', label: '沪AH9D02' },
    { value: '苏FC1171', label: '苏FC1171' },
    { value: '京AC3D06', label: '京AC3D06' },
  ]);
  const rangePresets = ref([
    { label: 'Last 7 Days', value: [dayjs().add(-7, 'd'), dayjs()] },
    { label: 'Last 14 Days', value: [dayjs().add(-14, 'd'), dayjs()] },
    { label: 'Last 30 Days', value: [dayjs().add(-30, 'd'), dayjs()] },
    { label: 'Last 90 Days', value: [dayjs().add(-90, 'd'), dayjs()] },
  ]);
  const handleChange = (value: string) => {
    console.log(`selected ${value}`);
  };
  const handleBlur = () => {
    console.log('blur');
  };
  const handleFocus = () => {
    console.log('focus');
  };
  const filterOption = (input: string, option: any) => {
    return option.value.toLowerCase().indexOf(input.toLowerCase()) >= 0;
  };

  const value = ref<string | undefined>('京AC3D06');

  const A_MAP_URL = 'https://webapi.amap.com/maps?v=2.0&key=06313eb9c6563b674a8fd789db0692c3';
  const { toPromise } = useScript({ src: A_MAP_URL });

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

  async function initMap() {
    await toPromise();
    await nextTick();

    const AMap = (window as any).AMap;

    AMap.plugin('AMap.MoveAnimation', function () {
      var map = new AMap.Map('container', {
        resizeEnable: true,
        center: [116.397428, 39.90923],
        zoom: 13,
      });

      marker = new AMap.Marker({
        map: map,
        position: [116.478935, 39.997761],
        icon: energyCar,
        offset: new AMap.Pixel(-24, -24),
        label: {
          direction: 'top',
          // offset: new AMap.Pixel(10, 0),  //设置文本标注偏移量
          content: "<div class='info'>京AC3D06</div>", //设置文本标注内容
        },
      });

      // 绘制轨迹
      var polyline = new AMap.Polyline({
        map: map,
        path: lineArr,
        showDir: true,
        strokeColor: '#28F', //线颜色
        // strokeOpacity: 1,     //线透明度
        strokeWeight: 6, //线宽
        // strokeStyle: "solid"  //线样式
      });

      marker.on('moving', function (e) {
        polyline.setPath(e.passedPath);
        map.setCenter(e.target.getPosition(), true);
      });

      map.setFitView();
    });
  }

  function startAnimation() {
    marker.moveAlong(lineArr, {
      // 每一段的时长
      duration: 500, //可根据实际采集时间间隔设置
      // JSAPI2.0 是否延道路自动设置角度在 moveAlong 里设置
      autoRotation: true,
    });
  }

  function pauseAnimation() {
    marker.pauseMove();
  }

  function resumeAnimation() {
    marker.resumeMove();
  }

  function stopAnimation() {
    marker.stopMove();
  }

  const onRangeChange = (value: [Dayjs, Dayjs], dateString: [string, string]) => {
    console.log('Selected Time: ', value);
    console.log('Formatted Selected Time: ', dateString);
  };

  const onRangeOk = (value: [Dayjs, Dayjs]) => {
    console.log('onOk: ', value);
  };

  //-----自定义查询----begin--------
  const formElRef = ref();
  const labelCol = reactive({
    xs: { span: 24 },
    sm: { span: 7 },
  });
  const wrapperCol = reactive({
    xs: { span: 24 },
    sm: { span: 16 },
  });
  const queryParam = reactive({
    carId: '京AC3D06',
    rangeTime: [dayjs().add(-1, 'd'), dayjs()],
  });

  onMounted(() => {
    initMap();
  });
</script>

<style lang="less" scoped>
  .jeecg-basic-table-form-container {
    height: 60px;
    padding: 10px 6px;
    background-color: #ffffff;

    .table-page-search-submitButtons {
      display: block;
      margin-bottom: 24px;
      white-space: nowrap;
    }
  }

  #container {
    height: 100%;
    width: 100%;
  }
</style>
