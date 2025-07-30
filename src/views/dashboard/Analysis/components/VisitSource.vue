<template>
  <Card title="设备接入类型" :loading="loading">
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
  const { setOptions, echarts } = useECharts(chartRef as Ref<HTMLDivElement>, 'default', 'svg');
  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        return;
      }
      setOptions({
        backgroundColor: '#0F224C',
        series: [
          // 中间水球
          {
            name: '预估量',
            type: 'liquidFill',
            radius: '60%',
            center: ['50%', '50%'],
            backgroundStyle: {
              color: 'transparent',
            },
            data: [0.5, 0.5],
            amplitude: 20, //水波振幅
            label: {
              //标签设置
              position: ['50%', '45%'],
              formatter: '50%', //显示文本,
              color: '#fff', //文本颜色,
              fontSize: '52px', //文本字号,
            },
            outline: {
              borderDistance: 3, //边框距离
              itemStyle: {
                borderWidth: 2,
                borderColor: {
                  type: 'linear',
                  x: 1,
                  y: 0,
                  x2: 0,
                  y2: 0,
                  colorStops: [
                    {
                      offset: 0,
                      color: '#007DFF',
                    },
                    {
                      offset: 0.6,
                      color: 'rgba(45, 67, 114, 1)',
                    },
                    {
                      offset: 1,
                      color: 'rgba(45, 67, 114, 1)',
                    },
                  ],
                  globalCoord: false,
                },
              },
            },
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
                {
                  offset: 1,
                  color: 'rgba(31, 222, 225, 1)',
                },
                {
                  offset: 0.85,
                  color: '#007DFF80',
                },
                {
                  offset: 0.35,
                  color: '#004a99',
                },
                {
                  offset: 0,
                  color: 'rgba(31, 222, 225, 1)',
                },
              ]),
            },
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
