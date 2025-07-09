<template>
    <div>
        <!-- register传出的参数 tableAction -->
      <BasicTable @register="registerTable" :rowSelection="rowSelection">
        <template #tableTitle>
          <!-- <a-button preIcon="ant-design:plus-outlined" type="primary" @click="handleAdd" style="margin-right: 5px">新增</a-button> -->
          <a-dropdown v-if="selectedRowKeys.length > 0">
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
          </a-dropdown>
        </template>
        <template #action="{ record }">
          <TableAction :actions="getActions(record)" />
        </template>
        <template #form-type="{ model, field }">
          <a-select
            ref="select"
            v-model:value="model[field]"
          >
            <a-select-option value="jack">Jack</a-select-option>
            <a-select-option value="lucy">Lucy</a-select-option>
            <a-select-option value="Yiminghe">yiminghe</a-select-option>
          </a-select>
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
    import { getTenantList, deleteTenant, batchDeleteTenant, invitationUserJoin } from '../device.api';
    import { columns, searchFormSchema } from './vehicle.data';
    import vehicleModal from './vehicleModal.vue';
    import { useMessage } from '/@/hooks/web/useMessage';
    import { useListPage } from '/@/hooks/system/useListPage';
    // import TenantInviteUserModal from './components/TenantInviteUserModal.vue';
    // import TenantUserModal from './components/TenantUserList.vue';
    // import TenantPackList from './pack/TenantPackList.vue';
    // import TenantRecycleBinModal from './components/TenantRecycleBinModal.vue';

    const { createMessage } = useMessage();
    const [registerModal, { openModal }] = useModal();

    // 列表页面公共参数、方法
    const { tableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '车型管理',
        api: getTenantList,
        columns,
        formConfig: {
          schemas: searchFormSchema,
          fieldMapToTime: [['fieldTime', ['beginDate', 'endDate'], 'YYYY-MM-DD HH:mm:ss']],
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
          label: '编辑',
          onClick: handleEdit.bind(null, record),
        },
        {
          label: '删除',
          popConfirm: {
            title: '是否确认删除',
            placement: 'left',
            confirm: handleDelete.bind(null, record),
          },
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

    /**
     * 编辑事件
     */
    function handleEdit(record) {
      openModal(true, {
        record,
        isUpdate: true,
      });
    }

    /**
     * 删除事件
     */
    async function handleDelete(record) {
      await deleteTenant({ id: record.id }, handleSuccess);
    }

    /**
     * 批量删除事件
     */
    async function batchHandleDelete() {
      await batchDeleteTenant({ ids: selectedRowKeys.value }, handleSuccess);
    }

  </script>
