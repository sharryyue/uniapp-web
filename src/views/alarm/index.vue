<template>
    <div>
      <BasicTable @register="registerTable" :rowSelection="rowSelection">
        <template #tableTitle>
            <a-button v-if="selectedRowKeys.length > 0" >批量处理
            </a-button>
        </template>
        <template #action="{ record }">
          <TableAction :actions="getActions(record)" />
        </template>
        <template #bodyCell="{ column, text }">
            <template v-if="column.dataIndex === 'name'">
              <a>{{ text }}</a>
          </template>
        </template>
      </BasicTable>
    </div>
  </template>
  <script lang="ts" name="system-obd" setup>
    import { BasicTable, TableAction } from '/@/components/Table';
    // import { useModal } from '/@/components/Modal';
    import { getAlarmList } from './alarm.api';
    import { columns, searchFormSchema } from './alarm.data';
    import { useListPage } from '/@/hooks/system/useListPage';
    // const [registerModal, { openModal }] = useModal();
    // 列表页面公共参数、方法
    const { tableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '告警信息',
        api: getAlarmList,
        columns,
        formConfig: {
          schemas: searchFormSchema,
          fieldMapToTime: [['fieldTime', ['beginDate', 'endDate'], 'YYYY-MM-DD']], // 时间字段组件转换
        },

        actionColumn:{
          width: 150,
          fixed:'right'
        }
      },
    });
    const [registerTable, { reload }, { rowSelection, selectedRowKeys }] = tableContext;
    /**
     * 操作列定义
     * @param record
     */
    function getActions(record) {
      return [
        {
          label: '处理',
          // onClick: handleEdit.bind(null, record),
        }
      ];
    }

    /**
     * 批量删除事件
     */
    // async function batchHandleDelete() {
    //   await batchDeleteTenant({ ids: selectedRowKeys.value }, handleSuccess);
    // }
  </script>
