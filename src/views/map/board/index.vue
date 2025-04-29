<template>
  <div ref="wrapRef" :style="{ height, width }"></div>
  <a-drawer v-model:open="open" :root-style="{ color: 'blue' }" style="color: red" :title="title" placement="right" size="large">
    <a-tabs centered type="card">
      <a-tab-pane key="1">
        <template #tab>
          <span>
            <PieChartFilled />
            OBD
          </span>
        </template>
        <a-descriptions bordered :column="2">
          <a-descriptions-item label="累计行驶里程">520公里</a-descriptions-item>
          <a-descriptions-item label="累计行驶时间">26.33小时</a-descriptions-item>
          <a-descriptions-item label="累计碳排放">139.69千克</a-descriptions-item>
          <a-descriptions-item label="综合油耗">14.45升/百公里</a-descriptions-item>
          <a-descriptions-item label="累计激烈驾驶">4.6次/百公里</a-descriptions-item>
        </a-descriptions>
      </a-tab-pane>
      <a-tab-pane key="2">
        <template #tab>
          <span>
            <ExclamationCircleFilled />
            故障信息
          </span>
        </template>
        <a-alert message="具体故障以现场专业维修人员为准" type="warning" show-icon />
        <a-card title="P0715 - 输入轴速度传感器故障" hoverable>
          <template #extra>
            <img style="width: 28px" :src="aiImage" alt="ai助手" @click="showChildrenDrawer(1)" />
          </template>
          <p>表示变速器输入轴速度传感器出现故障，可能导致变速器换挡异常、动力传递不畅等问题。</p>
        </a-card>
        <a-card title="P0171 - 系统（空燃比）太稀（第 1 排）" hoverable>
          <template #extra>
            <img style="width: 28px" :src="aiImage" alt="ai助手" @click="showChildrenDrawer(2)" />
          </template>
          <p>意味着发动机的空燃比过稀，可能是由于空气流量传感器故障、喷油嘴堵塞、氧传感器故障或进气系统漏气等原因引起。</p>
        </a-card>

        <a-card title="U0121 - 与防抱死刹车系统（ABS）控制模块失去通信" hoverable>
          <template #extra>
            <img style="width: 28px" :src="aiImage" alt="ai助手" @click="showChildrenDrawer(3)" />
          </template>
          <p>当安全气囊系统与 ABS 控制模块之间的通信出现问题时会出现此故障码，可能影响车辆的安全系统协同工作。</p>
        </a-card>
      </a-tab-pane>
      <a-tab-pane key="3">
        <template #tab>
          <span>
            <QuestionCircleFilled />
            救援信息
          </span>
        </template>
        <a-card title="国家救援" hoverable>
          <p>水上遇险求救电话：12395</p>
          <p>森林火警电话：95119</p>
        </a-card>
        <a-card title="蓝天救援" hoverable>
          <p>全国救援热线：4000019958</p>
        </a-card>
      </a-tab-pane>
    </a-tabs>

    <a-drawer v-model:open="childrenDrawer" :title="secondTitle" width="500">
      <template #extra>
        <img style="width: 32px" :src="doubao" alt="豆包" />
      </template>
      <a-spin :spinning="spinning" size="large">
        <div class="content">
          <div class="msgArea">
            <chatText :text="text"></chatText>
          </div>
        </div>
      </a-spin>
    </a-drawer>
  </a-drawer>
</template>
<script lang="ts">
  import { PieChartFilled, ExclamationCircleFilled, QuestionCircleFilled } from '@ant-design/icons-vue';
  import { defineComponent, ref, nextTick, unref, onMounted } from 'vue';
  import { useScript } from '/@/hooks/web/useScript';
  import normalCar from '/@/assets/icons/normal-car.png';
  import breakdownCar from '/@/assets/icons/breakdown-car.png';
  import offlineCar from '/@/assets/icons/offline-car.png';
  import doubao from '/@/assets/icons/doubao.png';
  import aiImage from '@/views/dashboard/ai/components/aide/images/ai.png';
  import ChatText from '@/views/super/airag/aiapp/chat/chatText.vue';

  const A_MAP_URL = 'https://webapi.amap.com/maps?v=2.0&key=06313eb9c6563b674a8fd789db0692c3';

  export default defineComponent({
    name: 'AMap',
    computed: {
      aiImage() {
        return aiImage;
      },
      doubao() {
        return doubao;
      },
    },
    components: { ChatText, PieChartFilled, ExclamationCircleFilled, QuestionCircleFilled },
    props: {
      width: {
        type: String,
        default: '100%',
      },
      height: {
        type: String,
        default: '100%',
      },
    },
    setup() {
      const open = ref(false);
      const title = ref('车辆信息');
      const wrapRef = ref<HTMLDivElement | null>(null);
      const { toPromise } = useScript({ src: A_MAP_URL });
      const childrenDrawer = ref<boolean>(false);
      const text = ref('');
      const secondTitle = ref('');
      const spinning = ref<boolean>(false);

      async function initMap() {
        await toPromise();
        await nextTick();

        const wrapEl = unref(wrapRef);
        if (!wrapEl) return;
        const AMap = (window as any).AMap;
        const map = new AMap.Map(wrapEl, {
          zoom: 12,
          center: [116.478935, 39.997761],
          viewMode: '3D',
        });

        //查询当前用户汽车最新位置
        const lnglats = [
          [116.400532, 39.927662],
          [116.426834, 39.938561],
          [116.487919, 40.101371],
        ];
        const markers = [];

        //初始化一个信息体
        /* var infoWindow = new AMap.InfoWindow({
anchor: "top-left",
});*/

        for (let i = 0; i < lnglats.length; i++) {
          const lnglat = lnglats[i];
          // 创建点实例
          const marker = new AMap.Marker({
            position: new AMap.LngLat(lnglat[0], lnglat[1]),
            icon: normalCar,
            title: '经度: ' + lnglat[0] + ' 纬度：' + lnglat[1],
            label: {
              direction: 'top',
              // offset: new AMap.Pixel(10, 0),  //设置文本标注偏移量
              content: "<div class='info'>苏FC" + Math.ceil(lnglat[0]) + i + '</div>', //设置文本标注内容
            },
            extData: {
              id: i + 1,
            },
          });

          marker.on('click', function (e) {
            console.log(e);
            console.log(open);
            open.value = true;
            title.value = 'Lat : ' + lnglat[0] + ' , Lon ：' + lnglat[1];
          });

          markers.push(marker);
        }

        // 创建离线实例
        const offlineMarker = new AMap.Marker({
          position: new AMap.LngLat(116.629061, 40.021548),
          icon: offlineCar,
          title: '经度: 116.629061 纬度：40.021548',
          label: {
            direction: 'top',
            // offset: new AMap.Pixel(10, 0),  //设置文本标注偏移量
            content: '<div>【离线】' + '<br>' + '沪AH9D02</div>', //设置文本标注内容
          },
        });
        offlineMarker.on('click', function (e) {
          /*          infoWindow.setContent(content.join("<br>"));
infoWindow.open(map, e.lnglat);*/
          console.log(e);
          console.log(open);
          open.value = true;
          title.value = 'Lat : 116.629061 , Lon ：40.021548';
        });
        markers.push(offlineMarker);

        // 创建故障实例
        const breakdownMarker = new AMap.Marker({
          position: new AMap.LngLat(116.265714, 40.03746),
          icon: breakdownCar,
          title: '经度: 116.265714 纬度：40.03746',
          label: {
            direction: 'top',
            // offset: new AMap.Pixel(10, 0),  //设置文本标注偏移量
            content: "<div class='blinking'>【故障】" + '<br>' + '京AC3D06</div>', //设置文本标注内容
          },
        });
        breakdownMarker.on('click', function (e) {
          /*          infoWindow.setContent(content.join("<br>"));infoWindow.open(map, e.lnglat);*/
          console.log(e);
          console.log(open);
          open.value = true;
          title.value = 'Lat : 116.265714 , Lon ：40.03746';
        });
        markers.push(breakdownMarker);

        // 将点添加到地图
        map.add(markers);
      }

      onMounted(() => {
        initMap();
      });

      const showChildrenDrawer = (code) => {
        childrenDrawer.value = true;
        text.value = '';
        spinning.value = true;
        if (code === 1) {
          secondTitle.value = '汽车故障码P0715的解决方法有哪些？';
        } else if (code === 2) {
          secondTitle.value = '汽车故障码P0171的解决方法有哪些？';
        } else if (code === 3) {
          secondTitle.value = '汽车故障码U0121的解决方法有哪些？';
        }
        setTimeout(() => {
          spinning.value = false;
          if (code === 1) {
            text.value =
              '汽车故障码P0715表示输入轴速度传感器故障，以下是一些常见的解决方法：\n' +
              '1. **检查传感器连接线路**：查看输入轴速度传感器的插头是否松动、脱落或损坏，线路是否有破损、断路或短路的情况。如果发现线路问题，需要修复或更换受损的线路部分；若是插头松动，要重新插紧并确保接触良好。\n' +
              '2. **清洁传感器**：传感器表面的污垢、金属碎屑等可能会影响其正常工作。可以使用干净的布或专用清洁剂小心地清洁传感器头部，去除杂质，但要注意避免损坏传感器。\n' +
              '3. **检查传感器安装间隙**：输入轴速度传感器的安装间隙需要符合规定要求。如果间隙过大或过小，都可能导致传感器信号不准确。可使用塞尺等工具检查安装间隙，并按照维修手册的标准进行调整。\n' +
              '4. **更换传感器**：如果经过检查，发现传感器本身存在故障，如内部电路损坏、元件老化等，那么需要更换新的输入轴速度传感器。在更换时，要确保使用与车辆型号匹配的原厂或优质配件。\n' +
              '5. **检查变速器油液**：油液的品质和液位对传感器的工作也有影响。若油液变质、过脏或液位过低，可能会使传感器受到污染或无法正常散热，进而引发故障。因此，要检查变速器油液的状况，必要时更换油液，并确保液位在正常范围内。\n' +
              '6. **检查变速器内部部件**：若上述方法都无法解决问题，可能是变速器内部的齿轮、轴等部件出现磨损或损坏，影响了输入轴速度传感器的信号采集。这种情况下，需要对变速器进行拆解检查，修复或更换损坏的内部部件。\n\n' +
              '在解决P0715故障码时，建议先查阅车辆的维修手册，了解具体的故障诊断流程和标准。如果对维修操作不熟悉，最好由专业的汽车维修技术人员进行检修，以确保故障得到准确、彻底的排除。';
          } else if (code === 2) {
            text.value =
              '汽车故障码P0171表示系统（空燃比）太稀（第1排），以下是一些常见的解决方法：\n' +
              '1. **检查空气流量传感器**：空气流量传感器用于测量进入发动机的空气量，如果该传感器故障或脏污，可能会导致发动机控制单元接收到错误的空气流量信号，从而使空燃比失调。可以使用专业诊断工具检查传感器的输出信号是否正常，如有问题则需更换空气流量传感器；如果是传感器脏污，可使用专用的清洗剂进行清洁。\n' +
              '2. **清洁或更换喷油嘴**：喷油嘴堵塞会导致燃油喷射不均匀或不畅，使进入气缸的燃油量减少，进而造成空燃比过稀。可使用喷油嘴清洗剂对喷油嘴进行清洗，若清洗后仍无法解决问题，可能需要更换喷油嘴。\n' +
              '3. **检查氧传感器**：氧传感器用于监测排气中的氧含量，以反馈信息给发动机控制单元来调整空燃比。如果氧传感器故障，会使发动机控制单元无法准确控制空燃比。需检查氧传感器的工作状态，如有故障则进行更换。\n' +
              '4. **检查进气系统漏气**：进气系统漏气会使额外的空气进入发动机，导致空燃比过稀。要仔细检查进气管道、节气门体、进气歧管等部位是否有漏气现象，如有漏气，需修复或更换损坏的部件。\n' +
              '5. **检查燃油系统**：燃油泵故障、燃油滤清器堵塞或燃油压力调节器故障都可能导致燃油供应不足，引起空燃比过稀。使用燃油压力表检查燃油系统压力是否正常，若压力异常，根据具体情况更换燃油泵、燃油滤清器或燃油压力调节器。\n' +
              '6. **检查发动机冷却液温度传感器**：冷却液温度传感器故障可能会使发动机控制单元接收到错误的发动机温度信号，从而影响喷油量的计算，导致空燃比异常。需检查该传感器的工作情况，如有故障应及时更换。\n\n' +
              '在解决故障码P0171时，建议使用专业的汽车诊断设备进行全面检测和分析，以准确找出故障原因并进行针对性修复。修复后，需要使用诊断设备清除故障码，并进行路试，以确保故障已彻底排除，发动机恢复正常运行。';
          } else if (code === 3) {
            text.value =
              '汽车故障码U0121表示与防抱死刹车系统（ABS）控制模块失去通信，以下是一些常见的解决方法：\n' +
              '1. **检查线路连接**\n' +
              '    - 仔细查看车辆各控制模块（包括ABS控制模块和与它通信的相关模块）之间的连接线束，检查是否有插头松动、脱落、氧化或针脚弯曲等情况。如果发现插头问题，需重新插好插头，清理氧化部位，并修复弯曲的针脚，确保连接牢固。\n' +
              '    - 检查线束是否有破损、断裂或短路现象。若发现线束损坏，需要修复或更换受损的线束部分，修复时要注意对线束进行正确的绝缘处理。\n' +
              '2. **检查模块电源和接地**\n' +
              '    - 使用万用表检查ABS控制模块的电源供应是否正常。确保模块的电源线能够提供稳定的电压，一般车辆的工作电压在12V左右（不同车型可能略有差异）。如果电压异常，需要追溯电源线路，查找保险丝是否熔断、继电器是否故障或其他电源相关部件是否有问题，并进行相应的更换或修复。\n' +
              '    - 检查ABS控制模块的接地线路是否良好。接地不良可能导致模块工作异常，用万用表检查接地电阻，应接近0欧姆。若接地电阻过大，需要清理接地端子的氧化物，紧固接地螺栓，确保接地良好。\n' +
              '3. **检查ABS控制模块**\n' +
              '    - 如果线路连接和电源接地都正常，可能是ABS控制模块本身出现故障。可以使用专业的汽车诊断设备对ABS控制模块进行诊断，查看是否有内部故障代码或异常数据。有些情况下，模块可能只是软件程序出现错误，可以尝试对模块进行软件升级或重新编程，看是否能解决问题。\n' +
              '    - 如果确定ABS控制模块硬件损坏，例如芯片故障、电容损坏等，则需要更换新的ABS控制模块。更换后，需要使用诊断设备对新模块进行初始化设置和匹配，使其与车辆的其他系统正常通信。\n' +
              '4. **检查其他相关模块**\n' +
              '    - U0121故障码可能不仅仅是ABS控制模块的问题，还可能与其他与ABS系统通信的模块有关，如发动机控制模块、车身控制模块等。使用诊断设备检查这些相关模块是否有故障代码存储，若有，需要根据具体故障码进行相应的检修。\n' +
              '    - 确保各模块的软件版本兼容且符合车辆的要求。有时，模块软件版本不匹配可能导致通信故障，需要对相关模块的软件进行更新或降级处理，以实现正常通信。\n\n' +
              '在解决U0121故障码时，需要仔细排查各个可能的原因，按照先易后难的顺序进行检查和修复。如果对车辆维修不熟悉，建议前往专业的汽车维修店或4S店进行检修，以确保问题得到准确解决。';
          }
        }, 1000);
      };

      return {
        wrapRef,
        open,
        title,
        childrenDrawer,
        showChildrenDrawer,
        text,
        spinning,
        secondTitle,
      };
    },
  });
</script>
<style>
  @keyframes blink {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  .blinking {
    color: #b62324;
    font-weight: bold;
    animation: blink 1s linear infinite;
  }

  .content {
    .msgArea {
      display: flex;
    }
  }
</style>
