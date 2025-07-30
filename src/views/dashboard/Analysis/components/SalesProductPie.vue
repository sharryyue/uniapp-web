<template>
  <Card title="设备告警率" :loading="loading">
    <div ref="chartRef" :style="{ width, height }"></div>
  </Card>
</template>
<script lang="ts" setup>
  import { Ref, ref, watch } from 'vue';
  import { Card } from 'ant-design-vue';
  import { useECharts } from '/@/hooks/web/useECharts';
  import type { LegendComponentOption } from 'echarts';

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
      number: 40,
      value: 5,
      itemStyle: {
        color: '#5DB5F4',
      },
    },
    {
      name: '公交',
      number: 60,
      value: 10,
      itemStyle: {
        color: '#44964E',
      },
    },
    {
      name: '单位内部专用',
      number: 40,
      value: 15,
      itemStyle: {
        color: '#E4BF6D',
      },
    },
    {
      name: '城市公交',
      number: 40,
      value: 20,
      itemStyle: {
        color: '#F1F8FE',
      },
    },
  ];

  // 生成模拟 3D 饼图的配置项
  function getPie3D(pieData, internalDiameterRatio) {
    let series: any = [];
    let legendData: LegendComponentOption[] = [];
    let ringSize: number[][] = [];
    let sum: number = 0;
    let levelSum: number = 0;
    let k = typeof internalDiameterRatio !== 'undefined' ? (1 - internalDiameterRatio) / (1 + internalDiameterRatio) : 1 / 3;
    for (let i = 0; i < pieData.length; i++) {
      sum += pieData[i].value;
    }
    for (let i = 0; i < pieData.length; i++) {
      if (i == 0) {
        ringSize.push([0, Number(Number(pieData[i].value) / Number(sum.toFixed(2)))]);
        levelSum = Number(Number(pieData[i].value) / Number(sum.toFixed(2)));
      } else if (i == pieData.length - 1) {
        ringSize.push([levelSum, 1]);
      } else {
        ringSize.push([levelSum, levelSum + Number(Number(pieData[i].value) / Number(sum.toFixed(2)))]);
        levelSum = levelSum + Number(Number(pieData[i].value) / Number(sum.toFixed(2)));
      }
    }
    // console.log(ringSize);
    // 为每一个饼图数据，生成一个 series-surface 配置
    for (let i = 0; i < pieData.length; i++) {
      let seriesItem: any = {
        name: typeof pieData[i].name === 'undefined' ? `series${i}` : pieData[i].name,
        value: typeof pieData[i].number === 'undefined' ? `series${i}` : pieData[i].number,
        type: 'surface',
        parametric: true,
        wireframe: {
          show: false,
        },
        pieData: pieData[i],
        pieStatus: {
          selected: false,
          hovered: false,
          k,
        },
      };

      if (typeof pieData[i].itemStyle != 'undefined') {
        let itemStyle: any = {};

        typeof pieData[i].itemStyle.color != 'undefined' ? (itemStyle.color = pieData[i].itemStyle.color) : null;
        typeof pieData[i].itemStyle.opacity != 'undefined' ? (itemStyle.opacity = pieData[i].itemStyle.opacity) : null;

        seriesItem.itemStyle = itemStyle;
      }
      seriesItem.label = {
        formatter: '{a|{a}}{abg|}\n{hr|}\n  {b|{b}：}{c}  {per|{d}%}  ',
        // backgroundColor: '#eee',
        borderColor: '#aaa',
        borderWidth: 1,
        borderRadius: 4,
        rich: {
          a: {
            color: '#999',
            lineHeight: 22,
            align: 'center',
          },
          hr: {
            borderColor: '#aaa',
            width: '100%',
            borderWidth: 0.5,
            height: 0,
          },
          b: {
            fontSize: 16,
            lineHeight: 33,
          },
          per: {
            color: '#eee',
            // backgroundColor: '#334455',
            padding: [2, 4],
            borderRadius: 2,
          },
        },
      };
      series.push(seriesItem);
    }
    for (let i = 0; i < series.length; i++) {
      series[i].pieData.startRatio = ringSize[i][0];
      series[i].pieData.endRatio = ringSize[i][1];
      series[i].parametricEquation = getParametricEquation(
        series[i].pieData.startRatio,
        series[i].pieData.endRatio,
        false,
        false,
        k,
        series[i].pieData.number
      );
      legendData.push(series[i].name);
    }

    // 补充一个透明的圆环，用于支撑高亮功能的近似实现。
    series.push({
      name: 'mouseoutSeries',
      type: 'surface',
      parametric: true,
      wireframe: {
        show: false,
      },
      itemStyle: {
        opacity: 0,
      },
      parametricEquation: {
        u: {
          min: 0,
          max: Math.PI * 2,
          step: Math.PI / 20,
        },
        v: {
          min: 0,
          max: Math.PI,
          step: Math.PI / 20,
        },
        x: function (u, v) {
          return Math.sin(v) * Math.sin(u) + Math.sin(u);
        },
        y: function (u, v) {
          return Math.sin(v) * Math.cos(u) + Math.cos(u);
        },
        z: function (u, v) {
          return Math.cos(v) > 0 ? 0.1 : -0.1;
        },
      },
    });
    return series;
  }
  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        return;
      }
      let series = getPie3D(optionsData, 0.7);
      series.push({
        name: 'pie2d',
        type: 'pie',
        label: {
          // opacity: 1,
          show: true,
          position: 'outside',
          // padding: [30, -80],
          formatter: function (optionsData) {
            // console.log('optionsData', optionsData);
            return ' {value|' + optionsData.percent.toFixed(0) + '%}';
            // return '{name|' + optionsData.name + '}' + ' {value|' + optionsData.percent.toFixed(0) + '%}';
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
              // padding: [-40, 0, 0, 0],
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
            length2: 60,
            lineStyle: {
              // color: '#e6e6e6'
              width: 1,
            },
          },
        },
        startAngle: 270, //起始角度，支持范围[0, 360]。
        clockwise: false, //饼图的扇区是否是顺时针排布。上述这两项配置主要是为了对齐3d的样式
        radius: ['40%', '40%'],
        center: ['50%', '50%'],
        data: optionsData,
        itemStyle: {
          opacity: 1,
        },
      });
      setOptions({
        backgroundColor: '#0F224C',
        title: [
          {
            top: '40%',
            left: 'center',
            text: '2222',
            textStyle: {
              color: '#fff',
              fontSize: 22,
              fontWeight: 'bold',
            },
          },
          {
            left: 'center',
            top: '50%',
            text: '还款总额',
            textStyle: {
              color: '#fff',
              fontSize: 22,
              fontWeight: 400,
            },
          },
        ],
        tooltip: {
          formatter: (params) => {
            if (params.seriesName !== 'mouseoutSeries') {
              return `${
                params.seriesName
              }<br/><span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${
                params.color
              };"></span>${series[params.seriesIndex].pieData.value}`;
            }
          },
        },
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
          // left: 'center',
          // top: 20,
          show: false,
          boxHeight: 5,
          viewControl: {
            //3d效果可以放大、旋转等，可查看官方配置
            alpha: 40,
            beta: 90,
            rotateSensitivity: 0,
            zoomSensitivity: 0,
            panSensitivity: 0,
            autoRotate: false,
          },
          //后处理特效可以为画面添加高光、景深、环境光遮蔽（SSAO）、调色等效果。可以让整个画面更富有质感。
          // 设置会影响背景颜色
          // postEffect: {
          //   // 配置这项会出现锯齿，请自己去查看官方配置有办法解决
          //   enable: true,
          // bloom: {
          //   enable: true,
          //   bloomIntensity: 0.1,
          // },
          //   SSAO: {
          //     enable: false,
          //     quality: 'medium',
          //     radius: 2,
          //   },
          // },
        },
        series: series,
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
    k = typeof k !== 'undefined' ? k : 1 / 4;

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
