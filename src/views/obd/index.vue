<template>
    <div>
      <BasicTable @register="registerTable">
        <template #action="{ record }">
          <TableAction :actions="getActions(record)" />
        </template>
        <template #bodyCell="{ column, text }">
            <template v-if="column.dataIndex === 'name'">
              <a>{{ text }}</a>
          </template>
        </template>
      </BasicTable>
      <infoModal @register="registerModal" @success="reload" />
    </div>
  </template>
  <script lang="ts" name="system-obd" setup>
    import { BasicTable, TableAction } from '/@/components/Table';
    import { useModal } from '/@/components/Modal';
    import { getObdList, deleteTenant, batchDeleteTenant, invitationUserJoin } from './obd.api';
    import { columns, searchFormSchema } from './obd.data';
    import infoModal from './infoModal.vue';
    import { useMessage } from '/@/hooks/web/useMessage';
    import { useListPage } from '/@/hooks/system/useListPage';

    const { createMessage } = useMessage();
    const [registerModal, { openModal }] = useModal();

    // 列表页面公共参数、方法
    const { tableContext, onImportXls } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: 'OBD信息',
        api: getObdList,
        columns,
        formConfig: {
          schemas: searchFormSchema,
          fieldMapToTime: [['fieldTime', ['startTime', 'endTime'], 'YYYY-MM-DD HH:mm:ss']], // 时间字段组件转换
        },

        actionColumn:{
          width: 150,
          fixed:'right'
        }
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
          label: '查看详情',
          onClick: handleEdit.bind(null, record),
        }
      ];
    }

    /**
     * 编辑事件
     */
    function handleEdit(record) {
      // openModal(true, {
      //   record,
      //   isUpdate: true,
      // });
    }
  </script>
