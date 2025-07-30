<template>
  <div>
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <!-- <a-button preIcon="ant-design:plus-outlined" type="primary" @click="handleAdd" style="margin-right: 5px">新增</a-button> -->
        <a-button preIcon="ant-design:plus-outlined" type="primary" @click="handleAdd" style="margin-right: 5px">批量生成设备编号</a-button>
        <!-- <j-upload-button type="primary" preIcon="ant-design:import-outlined" @click="onImportXls">导入</j-upload-button> -->
        <!-- <a-dropdown v-if="selectedRowKeys.length > 0">
            <template #overlay>
              <a-menu>
                <a-menu-item key="1" @click="batchHandleDelete">
                  <Icon icon="ant-design:delete-outlined"></Icon>
                  删除
                </a-menu-item>
              </a-menu>
            </template>
            <a-button
              >批量操作
              <Icon icon="mdi:chevron-down"></Icon>
            </a-button>
          </a-dropdown> -->
      </template>
      <template #action="{ record }">
        <TableAction :actions="getActions(record)" :dropDownActions="getDropDownActions(record)" />
      </template>
      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'name'">
          <a>{{ text }}</a>
        </template>
      </template>
    </BasicTable>
    <vehicleModal @register="registerModal" @success="reload" />
  </div>
</template>
<script lang="ts" name="system-vehicleModel" setup>
  import { ref, unref } from 'vue';
  import { BasicTable, TableAction } from '/@/components/Table';
  import { useModal } from '/@/components/Modal';
  import { getDeviceList } from '../device.api';
  import { columns, searchFormSchema } from './device.data';
  import vehicleModal from './infoModal.vue';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { useListPage } from '/@/hooks/system/useListPage';

  const { createMessage } = useMessage();
  const [registerModal, { openModal }] = useModal();

  // 列表页面公共参数、方法
  const { tableContext, onImportXls } = useListPage({
    designScope: 'vehicle-model',
    tableProps: {
      title: '设备信息',
      api: getDeviceList,
      columns,
      formConfig: {
        schemas: searchFormSchema,
        // fieldMapToTime: [['fieldTime', ['beginDate', 'endDate'], 'YYYY-MM-DD HH:mm:ss']], // 时间字段组件转换
      },
      actionColumn: {
        width: 200,
        fixed: 'right',
      },
    },
  });
  const [registerTable, { reload }] = tableContext;
  /**
   * 操作列定义
   * @param record
   */
  function getActions(record) {
    return [
      {
        label: '生成二维码',
        // onClick: handleEdit.bind(null, record),
      },
      {
        label: '删除',
        danger: true,
        // onClick: handleEdit.bind(null, record),
      },
    ];
  }
  /**
   * 更多
   */
  function getDropDownActions(record) {
    return [
      {
        label: '生成二维码3',
        // onClick: handleEdit.bind(null, record),
      },
      {
        label: '生成二维码4',
        // onClick: handleEdit.bind(null, record),
      },
      {
        label: '生成二维码5',
        // onClick: handleEdit.bind(null, record),
      },
    ];
  }

  /**
   * 新增事件
   */
  function handleAdd() {
    openModal(true, {
      isUpdate: false,
    });
  }
</script>
