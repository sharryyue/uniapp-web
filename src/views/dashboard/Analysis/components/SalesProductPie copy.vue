<template>
  <Card title="设备告警率" :loading="loading">
    <div ref="chartRef" :style="{ width, height }"></div>
  </Card>
</template>
<script lang="ts" setup>
  import { Ref, ref, watch } from 'vue';
  import { Card } from 'ant-design-vue';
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
  const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>, 'default', 'svg');
  const optionsData = [
    {
      name: '自用',
      value: 40,
      number: 5,
      itemStyle: {
        color: '#2DCEA3',
      },
    },
    {
      name: '公交',
      value: 40,
      number: 10,
      itemStyle: {
        color: '#2D97E8',
      },
    },
    {
      name: '单位内部专用',
      value: 40,
      number: 15,
      itemStyle: {
        color: '#DAD467',
      },
    },
    {
      name: '城市公交',
      value: 40,
      number: 20,
      itemStyle: {
        color: 'red',
      },
    },
  ];

  // 生成模拟 3D 饼图的配置项
  function getPie3D(pieData, internalDiameterRatio) {
    let series: any = [];
    let sumValue = 0;
    let startValue = 0;
    let endValue = 0;
    let legendData: any = [];
    let k = typeof internalDiameterRatio !== 'undefined' ? (1 - internalDiameterRatio) / (1 + internalDiameterRatio) : 1 / 3;

    // 为每一个饼图数据，生成一个 series-surface 配置
    for (let i = 0; i < pieData.length; i++) {
      sumValue += pieData[i].value;

      let seriesItem: any = {
        name: typeof pieData[i].name === 'undefined' ? `series${i}` : pieData[i].name,
        type: 'surface',
        parametric: true,
        wireframe: {
          show: false,
        },
        pieData: pieData[i],
        pieStatus: {
          selected: false,
          hovered: false,
          k: 1 / 10,
        },
      };

      if (typeof pieData[i].itemStyle != 'undefined') {
        let itemStyle: any = {};

        typeof pieData[i].itemStyle.color != 'undefined' ? (itemStyle.color = pieData[i].itemStyle.color) : null;
        typeof pieData[i].itemStyle.opacity != 'undefined' ? (itemStyle.opacity = pieData[i].itemStyle.opacity) : null;

        seriesItem.itemStyle = itemStyle;
      }
      series.push(seriesItem);
    }

    // 使用上一次遍历时，计算出的数据和 sumValue，调用 getParametricEquation 函数，
    // 向每个 series-surface 传入不同的参数方程 series-surface.parametricEquation，也就是实现每一个扇形。
    for (let i = 0; i < series.length; i++) {
      endValue = startValue + series[i].pieData.value;

      series[i].pieData.startRatio = startValue / sumValue;
      series[i].pieData.endRatio = endValue / sumValue;
      series[i].parametricEquation = getParametricEquation(
        series[i].pieData.startRatio,
        series[i].pieData.endRatio,
        false,
        false,
        k,
        series[i].pieData.value
      );

      startValue = endValue;

      legendData.push(series[i].name);
    }
    return series;
  }
  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        return;
      }
      let series = getPie3D(optionsData, 0.6);
      series.push({
        name: 'pie2d',
        type: 'pie',
        // label: {
        //   opacity: 1,
        // },
        label: {
          opacity: 1,
          show: true,
          position: 'outside',
          padding: [30, -160],
          formatter: function (optionsData) {
            console.log('optionsData', optionsData);
            return (
              '{name|' + optionsData.name + '}' + '{vlaueA|' + optionsData.value + '亿元' + '}' + ' {value|' + optionsData.percent.toFixed(0) + '%}'
            );
          },
          rich: {
            name: {
              fontSize: 20,
              color: '#ffffff',
              padding: [-40, 0, 0, 0],
            },
            value: {
              fontSize: 20,
              color: '#ffffff',
              padding: [-40, 0, 0, 0],
            },
            vlaueA: {
              fontSize: 20,
              color: '#2CEDCD',
              padding: [-40, 0, 0, 10],
            },
          },
          textStyle: {
            color: '#fff',
            fontSize: 28,
          },
        },
        labelLine: {
          normal: {
            length: 30,
            length2: 150,
            lineStyle: {
              // color: '#e6e6e6'
              width: 1,
            },
          },
        },
        startAngle: 300, //起始角度，支持范围[0, 360]。
        clockwise: false, //饼图的扇区是否是顺时针排布。上述这两项配置主要是为了对齐3d的样式
        radius: ['10%', '30%'],
        center: ['50%', '50%'],
        data: optionsData,
        itemStyle: {
          opacity: 0,
        },
      });
      setOptions({
        legend: {
          show: false,
          tooltip: {
            show: true,
          },
          orient: 'vertical',
          data: ['景区', '购物', '娱乐', '交通', '住宿', '餐饮'],
          top: 'center',
          itemGap: 55,
          itemWidth: 24,
          itemHeight: 14,
          // itemRadius: 20,
          right: '12%',
          // textStyle: {
          //   color: '#fff',

          //   fontSize: 12,
          //   rich: {
          //     name: {
          //       // width: '45%',
          //       fontSize: 28,
          //       color: '#B0D8DF',
          //       fontFamily: 'Source Han Sans CN',
          //     },
          //     value: {
          //       width: 46,
          //       fontSize: 28,
          //       padding: [0, 0, 0, 5],
          //       color: '#fff',
          //       fontFamily: 'Source Han Sans CN',
          //     },
          //     A: {
          //       fontSize: 24,
          //       color: '#B0D8DF',
          //       fontFamily: 'Source Han Sans CN',
          //     },
          //     rate: {
          //       width: 60,
          //       fontSize: 28,
          //       padding: [0, 5, 0, 10],
          //       color: '#10DD24',
          //       fontFamily: 'Source Han Sans CN',
          //     },
          //     B: {
          //       fontSize: 24,
          //       color: '#B0D8DF',
          //       fontFamily: 'Source Han Sans CN',
          //     },
          //   },
          // },
          // formatter: function (name) {
          //   let total = 0;
          //   let target;
          //   for (let i = 0; i < optionsData.length; i++) {
          //     total += optionsData[i].value;
          //     if (optionsData[i].name === name) {
          //       target = optionsData[i].value;
          //     }
          //   }
          //   let arr = [
          //     '{name|' + name + '}',
          //     '{value|' + target + '}{A|亿元}',
          //     // "{rate|" + ((target / total) * 100).toFixed(1) + "}{B|%}",
          //   ];
          //   return arr.join('  ');
          // },
        },
        tooltip: {
          show: true,
          trigger: 'item',
          confine: true,
          backgroundColor: 'rgba(64, 180, 176, 0.6)',
          borderColor: 'rgba(64, 180, 176, 0.6)',
          textStyle: {
            color: 'rgba(255, 255, 255, 1)',
            fontSize: 24,
          },
          // formatter: "消费<br>{a}：{b}亿元",
          formatter: (params) => {
            if (params.seriesName !== 'mouseoutSeries' && params.seriesName !== 'pie2d') {
              return `${
                params.seriesName
              }<br/><span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${
                params.color
              };"></span>${12 + '亿元'}`;
            }
          },
        },
        animation: true,

        title: {
          // x: "center",
          top: '20',
          textStyle: {
            color: '#fff',
            fontSize: 22,
          },
        },
        backgroundColor: '#092B35',
        // labelLine: {
        //   show: true,
        //   length: 30,
        //   length2: 140,
        //   lineStyle: {
        //     width: 4,
        //   },
        // },

        xAxis3D: {
          min: -1,
          max: 1,
        },
        yAxis3D: {
          min: -1,
          max: 1,
        },
        zAxis3D: {
          min: -1,
          max: 1,
        },
        grid3D: {
          show: false,
          boxHeight: 18, // 高度
          left: '26%',
          // top: -40,
          width: '50%',
          // environment: "rgba(255,255,255,0)",
          viewControl: {
            distance: 240,
            alpha: 35, // 绕y轴旋转的角度 视觉倾斜角度
            beta: 70,
            autoRotate: false, // 自动旋转
            rotateSensitivity: 1,
            zoomSensitivity: 0,
            panSensitivity: 0,
          },
        },
        series: series,

        //   tooltip: {
        //     trigger: 'item',
        //   },

        //   series: [
        //     {
        //       name: '设备告警率',
        //       type: 'pie',
        //       radius: '80%',
        //       center: ['50%', '50%'],
        //       color: ['#ffcc33', '#ffff00', '#ff3333', '#67e0e3'],
        //       data: [
        //         { value: 274, name: '重要告警' },
        //         { value: 310, name: '普通告警' },
        //         { value: 400, name: '紧急告警' },
        //         { value: 500, name: '正常' },
        //       ].sort(function (a, b) {
        //         return a.value - b.value;
        //       }),
        //       roseType: 'radius',
        //       animationType: 'scale',
        //       animationEasing: 'exponentialInOut',
        //       animationDelay: function () {
        //         return Math.random() * 400;
        //       },
        //     },
        //   ],
      });
    },
    { immediate: true }
  );

  function getParametricEquation(startRatio, endRatio, isSelected, isHovered, k, h) {
    // 计算
    let midRatio = (startRatio + endRatio) / 2;

    let startRadian = startRatio * Math.PI * 2;
    let endRadian = endRatio * Math.PI * 2;
    let midRadian = midRatio * Math.PI * 2;

    // 如果只有一个扇形，则不实现选中效果。
    // if (startRatio === 0 && endRatio === 1) {
    //     isSelected = false;
    // }
    isSelected = false;
    // 通过扇形内径/外径的值，换算出辅助参数 k（默认值 1/3） 设置了扇形内径占外径的比例
    k = typeof k !== 'undefined' ? k : 1 / 3;

    // 计算选中效果分别在 x 轴、y 轴方向上的位移（未选中，则位移均为 0）
    let offsetX = isSelected ? Math.sin(midRadian) * 0.1 : 0;
    let offsetY = isSelected ? Math.cos(midRadian) * 0.1 : 0;
    // 向下移动
    // offsetX += 0.5;

    // 计算高亮效果的放大比例（未高亮，则比例为 1）
    let hoverRate = isHovered ? 1.05 : 1;

    // 返回曲面参数方程
    return {
      u: {
        min: -Math.PI,
        max: Math.PI * 3,
        step: Math.PI / 32,
      },

      v: {
        min: 0,
        max: Math.PI * 2,
        step: Math.PI / 20,
      },

      x: function (u, v) {
        if (u < startRadian) {
          return offsetX + Math.cos(startRadian) * (1 + Math.cos(v) * k) * hoverRate;
        }
        if (u > endRadian) {
          return offsetX + Math.cos(endRadian) * (1 + Math.cos(v) * k) * hoverRate;
        }
        return offsetX + Math.cos(u) * (1 + Math.cos(v) * k) * hoverRate;
      },

      y: function (u, v) {
        if (u < startRadian) {
          return offsetY + Math.sin(startRadian) * (1 + Math.cos(v) * k) * hoverRate;
        }
        if (u > endRadian) {
          return offsetY + Math.sin(endRadian) * (1 + Math.cos(v) * k) * hoverRate;
        }
        return offsetY + Math.sin(u) * (1 + Math.cos(v) * k) * hoverRate;
      },

      z: function (u, v) {
        if (u < -Math.PI * 0.5) {
          return Math.sin(u);
        }
        if (u > Math.PI * 2.5) {
          return Math.sin(u) * h * 0.1;
        }
        return Math.sin(v) > 0 ? 1 * h * 0.1 : -1;
      },
    };
  }
</script>
