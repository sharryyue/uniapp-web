<template>
  <a-drawer
    v-model:open="open"
    :root-style="{ color: 'blue' }"
    style="color: red"
    title="车辆信息"
    placement="right"
    :get-container="false"
    size="large"
  >
    <a-tabs v-model:activeKey="activeKey" centered type="card">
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
        <a-card title="燃油消耗过高" hoverable>
          <p>
            一般原因是滤清器堵塞进气不畅，冷却温度过高或过低，点火正时、配气相位或怠速调整不正确，发动机及主要零件磨损失效，气缸压力过低，油、气路管道及接头破漏，电控系统各传感器、接头及线路故障或ECU及连接器故障。
          </p>
        </a-card>
        <a-card title="动力性差" hoverable>
          <p>表现为起动困难、难于提速、难于超车。</p>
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
  </a-drawer>
</template>

<script lang="ts">
  import { ExclamationCircleFilled, PieChartFilled, QuestionCircleFilled } from '@ant-design/icons-vue';
  import { defineComponent, onMounted, ref } from 'vue';

  const open = ref(false);

  export default defineComponent({
    props: {
      activeKey: {},
    },
    setup() {
      onMounted(() => {
        console.log(carId);
      });
    },
  });

  console.log(props);
</script>

<style scoped lang="less"></style>
