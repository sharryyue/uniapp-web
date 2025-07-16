<template>
    <div>
      <!-- register传出的参数 tableAction -->
      <!-- :rowSelection="rowSelection" -->
      <BasicTable @register="registerTable">
        <template #tableTitle>
          <!-- <a-button preIcon="ant-design:plus-outlined" type="primary" @click="handleAdd" style="margin-right: 5px">新增</a-button> -->
          <!-- <a-button>批量解绑</a-button> -->
        </template>
        <template #action="{ record }">
          <TableAction :actions="getActions(record)" />
        </template>
       <!-- 默认不展示全部 支持api远程搜索 输入搜索 -->
        <!-- <template #form-tenant="{ model, field }">
          <ApiSelect
            :api="api"
            showSearch
            v-model:value="model[field]"
            :filterOption="false"
            resultField="records"
            labelField="name"
            valueField="id"
            :immediate="false"
            @search="onSearch"
            :params="{page: 1, size: 9999, ...searchParams}"
          />
        </template> -->
        <template #bodyCell="{ column, text }">
            <template v-if="column.dataIndex === 'name'">
              <a>{{ text }}</a>
          </template>
        </template>
      </BasicTable>
    </div>
  </template>
  <script lang="ts" setup>
    import { computed, ref, unref } from 'vue';
    import { BasicTable, TableAction } from '/@/components/Table';
    import { userDeviceList, userDeviceDel } from '../device.api';
    import { columns, searchFormSchema } from './device.data';
    import { useMessage } from '/@/hooks/web/useMessage';
    import { useListPage } from '/@/hooks/system/useListPage';
    import {  ApiSelect } from '/@/components/Form/index';

    const {createMessage} = useMessage();
    // 默认不展示全部 支持api远程搜索 输入搜索
    const name = ref<string>('');
    const searchParams = computed<Recordable>(() => {
      return {
        name: name.value,
      }
    })
    // const api = computed<Function | null>(() => {
    //   return unref(name) ? getTenantList : null ;
    // });
     // 搜索
    const onSearch = (val) => {
      if (val) {
        name.value = val;
      }
    }


    // 列表页面公共参数、方法
    const { tableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '个人用户关联设备',
        api: userDeviceList,
        columns,
        formConfig: {
          schemas: searchFormSchema,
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
          label: '解绑',
           popConfirm: {
            title: '确定解绑吗?',
            confirm:  handleDel.bind(null, record),
          },
      }];
    }

    // 解绑
    function handleDel(record) {
      const { deviceCode,  deviceName } = record;
      console.log(record)
      const params = {
        deviceCode,
        deviceName
      };
      userDeviceDel(params).then(() => {
        createMessage.success('解绑成功');
        reload();
      });
    }
  </script>
