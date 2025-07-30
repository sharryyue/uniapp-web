<template>
  <Card title="3D柱状图" :loading="loading">
    <div ref="chartRef" :style="{ width, height }"></div>
  </Card>
</template>
<script lang="ts" setup>
  import { Ref, ref, watch } from 'vue';
  import { Card } from 'ant-design-vue';
  import type { PropType } from 'vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  const props = defineProps({
    loading: Boolean,
    width: {
      type: String as PropType<string>,
      default: '100%',
    },
    height: {
      type: String as PropType<string>,
      default: '300px',
    },
  });
  const chartRef = ref<HTMLDivElement | null>(null);
  const { setOptions, echarts } = useECharts(chartRef as Ref<HTMLDivElement>);

  const CubeLeft = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0,
    },
    buildPath: function (ctx, shape) {
      const xAxisPoint = shape.xAxisPoint;
      const c0 = [shape.x, shape.y];
      const c1 = [shape.x - 9, shape.y - 7]; //左上角
      const c2 = [xAxisPoint[0] - 9, xAxisPoint[1] - 10]; //右上角
      const c3 = [xAxisPoint[0], xAxisPoint[1]];
      ctx.moveTo(c0[0], c0[1]).lineTo(c1[0], c1[1]).lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).closePath();
    },
  });
  const CubeRight = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0,
    },
    buildPath: function (ctx, shape) {
      const xAxisPoint = shape.xAxisPoint;
      const c1 = [shape.x, shape.y];
      const c2 = [xAxisPoint[0], xAxisPoint[1]];
      const c3 = [xAxisPoint[0] + 18, xAxisPoint[1] - 2]; //右下
      const c4 = [shape.x + 18, shape.y - 1];
      ctx.moveTo(c1[0], c1[1]).lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).lineTo(c4[0], c4[1]).closePath();
    },
  });
  const CubeTop = echarts.graphic.extendShape({
    shape: {
      x: 0,
      y: 0,
    },
    buildPath: function (ctx, shape) {
      const c1 = [shape.x, shape.y];
      const c2 = [shape.x + 18, shape.y - 1]; //右下
      const c3 = [shape.x + 9, shape.y - 8]; //右上
      const c4 = [shape.x - 9, shape.y - 7];
      ctx.moveTo(c1[0], c1[1]).lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).lineTo(c4[0], c4[1]).closePath();
    },
  });
  echarts.graphic.registerShape('CubeLeft', CubeLeft);
  echarts.graphic.registerShape('CubeRight', CubeRight);
  echarts.graphic.registerShape('CubeTop', CubeTop);
  const VALUE = [180, 380, 780];
  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        return;
      }
      setOptions({
        tooltip: {
          show: true,
          // trigger: 'axis',
          // formatter: (params) => {
          //   return `${params[0].name}<br/>${params[0].marker} ${params[0].seriesName} ${params[0].value}<br/>${params[1].marker} ${params[1].seriesName} ${params[1].value}`;
          // },
          // axisPointer: {
          //   type: 'cross',
          //   crossStyle: {
          //     color: '#999',
          //   },
          // },
        },
        backgroundColor: '#012366',
        grid: {
          left: '5%',
          right: 0,
          bottom: '3%',
          top: '20%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: ['1月', '2月', '3月'], //数据
          axisLabel: {
            color: '#DEDEDE',
          },
          axisLine: {
            show: true,
            lineStyle: {
              type: 'dashed', //线的类型 虚线
            },
          },
          axisTick: false,
        },
        // title: {
        //   text: '333',
        // },
        yAxis: {
          min: 0, //最小
          max: 800, //最大
          interval: 200, //相差
          name: '次', //名称
          nameTextStyle: {
            align: 'center',
            padding: [0, 0, 0, -30],
          },
          type: 'value',
          axisLine: {
            //坐标轴样式
            show: false, //不显示
          },
          axisLabel: {
            color: '#DEDEDE',
          },
          splitLine: {
            //分隔辅助线
            lineStyle: {
              type: 'dashed', //线的类型 虚线0
              opacity: 0.2, //透明度
            },
          },
        },
        series: [
          {
            type: 'custom',
            renderItem: (params, api) => {
              const location = api.coord([api.value(0), api.value(1)]);
              return {
                type: 'group',
                children: [
                  {
                    type: 'CubeLeft',
                    shape: {
                      api,
                      xValue: api.value(0),
                      yValue: api.value(1),
                      x: location[0],
                      y: location[1],
                      xAxisPoint: api.coord([api.value(0), 0]),
                    },
                    style: {
                      fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {
                          //左侧面
                          offset: 0,
                          color: 'rgba(0, 109, 171,0.5)',
                        },
                        {
                          offset: 1,
                          color: 'rgba(0, 109, 171,0.2)',
                        },
                      ]),
                    },
                  },
                  {
                    type: 'CubeRight',
                    shape: {
                      api,
                      xValue: api.value(0),
                      yValue: api.value(1),
                      x: location[0],
                      y: location[1],
                      xAxisPoint: api.coord([api.value(0), 0]),
                    },
                    style: {
                      fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {
                          offset: 0,
                          color: 'rgba(1, 160, 249,1)',
                        },
                        {
                          offset: 1,
                          color: 'rgba(0, 109, 171,0.5)',
                        },
                      ]),
                    },
                  },
                  {
                    type: 'CubeTop',
                    shape: {
                      api,
                      xValue: api.value(0),
                      yValue: api.value(1),
                      x: location[0],
                      y: location[1],
                      xAxisPoint: api.coord([api.value(0), 0]),
                    },
                    style: {
                      fill: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {
                          offset: 0,
                          color: 'rgba(0, 109, 171,0.5)',
                        },
                        {
                          offset: 1,
                          color: 'rgba(0, 109, 171,0.5)',
                        },
                      ]),
                    },
                  },
                ],
              };
            },
            data: VALUE,
          },
        ],
      });
      // setOptions({
      //   tooltip: {
      //     trigger: 'item',
      //   },
      //   legend: {
      //     bottom: '1%',
      //     left: 'center',
      //   },
      //   series: [
      //     {
      //       color: ['#5ab1ef', '#b6a2de', '#67e0e3', '#2ec7c9'],
      //       name: '设备接入类型',
      //       type: 'pie',
      //       radius: ['40%', '70%'],
      //       avoidLabelOverlap: false,
      //       itemStyle: {
      //         borderRadius: 10,
      //         borderColor: '#fff',
      //         borderWidth: 2,
      //       },
      //       label: {
      //         show: false,
      //         position: 'center',
      //       },
      //       emphasis: {
      //         label: {
      //           show: true,
      //           fontSize: '12',
      //           fontWeight: 'bold',
      //         },
      //       },
      //       labelLine: {
      //         show: false,
      //       },
      //       data: [
      //         { value: 1048, name: '直连设备' },
      //         { value: 735, name: '网关' },
      //         { value: 580, name: '子设备' },
      //       ],
      //       animationType: 'scale',
      //       animationEasing: 'exponentialInOut',
      //       animationDelay: function () {
      //         return Math.random() * 100;
      //       },
      //     },
      //   ],
      // });
    },
    { immediate: true }
  );
</script>
