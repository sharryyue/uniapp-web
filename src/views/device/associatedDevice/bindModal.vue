  <template>
    <div>
      <BasicModal v-bind="$attrs" @register="registerModal" :title="title" @ok="handleSubmit" @cancel="handleCancel" width="700px">
        <!-- 租户信息 -->
        <BasicTable @register="registerTenanTable" />
        <!-- 添加设备 -->
        <a-button v-if="showAddBtn" type="primary"  @click="handleAdd" style="margin-left: 15px">添加设备</a-button>
        <a-button v-if="rowSelection.selectedRowKeys?.length"  @click="handleBatchDelete" style="margin-left: 15px">批量删除</a-button>
        <!-- 已绑定设备 @selection-change="change" -->
        <BasicTable @register="registerTable" :rowSelection="rowSelection">
          <template #action="{ record }">
            <TableAction :actions="getActions(record)" />
          </template>
        </BasicTable>
        <!-- 选择设备 -->
        <BasicModal v-bind="$attrs" @register="registerSelectDeviceModal" title="选择设备" @ok="handleSelectDevice" @cancel="handleCancel" width="800px">
          <BasicTable @register="registerDeviceTable" :rowSelection="deviceRowSelection" />
        </BasicModal>
      </BasicModal>
    </div>
  </template>
  <script lang="ts" setup>
    import { ref, computed, unref } from 'vue';
    import { BasicModal, useModalInner, useModal } from '/@/components/Modal';
    import { BasicTable, TableAction } from '/@/components/Table';
    import { tenantColumns, deviceColumns, searchFormSchema } from './device.data';
    import { getDeviceList, companyDevicelist, addCompanyDevice, deleteCompanyDevice } from '../device.api';
    import { useListPage } from '/@/hooks/system/useListPage';
    import { useMessage } from '/@/hooks/web/useMessage';

    const { createMessage, createConfirm } = useMessage();
    // Emits声明
    const emit = defineEmits(['register', 'success']);
    const isUpdate = ref(true);
    const dataSource = ref<Recordable[any]>([]);
    const showAddBtn = ref(false);
    // 已选择设备列表初次加载
    const firstLoad = ref(true);
    const firstDeviceLoad = ref(true);
    // 租户信息table
    const { tableContext: tenantTableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '',
        columns: tenantColumns,
        showActionColumn: false, // 是否显示操作列
        showTableSetting: false, // 是否显示表格设置
        pagination: false, // 是否分页
        dataSource: []
      },
    });
    const [registerTenanTable, {setProps}] = tenantTableContext;
    // 已绑定设备table
    const { tableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '',
        columns: deviceColumns,
        showTableSetting: false, // 是否显示表格设置
        formConfig: {},
        api: companyDevicelist
      },
    });
    const [registerTable,{ reload, setProps: setBindProps }, { rowSelection, selectedRowKeys }] = tableContext;
    // console.log(tableContext, 'tableContext')

    // 设备弹窗
    const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
      // 设置基本信息
      dataSource.value = data?.record
      setProps({
        dataSource: [data?.record]
      })
      // 已选择的设备列表
      setBindProps({
        beforeFetch: (params) => {
          params.companyId = data?.record?.id
        }
      })
      // 加载列表
      !unref(firstLoad) && reload();
      selectedRowKeys.value = []
      setModalProps({ confirmLoading: false });
      showAddBtn.value = true;
    });

    // 选择设备弹窗列表
    const { tableContext: deviceTableContext } = useListPage({
      designScope: 'vehicle-model',
      tableProps: {
        title: '',
        columns: deviceColumns,
        showActionColumn: false, // 是否显示操作列
        showTableSetting: false, // 是否显示表格设置
        api: getDeviceList,
        formConfig: {
          showResetButton: false, // 是否显示重置按钮
          schemas: searchFormSchema,
        },
        rowKey: 'deviceCode',
        // rowSelection: {
        //   selectedRowKeys: [1001]
        // }
      },
    });
    const [registerDeviceTable, {reload: reloadDeviceTable, getForm}, { rowSelection: deviceRowSelection, selectedRowKeys: deviceSelectedRowKeys }] = deviceTableContext;
    // 选择设备弹窗
    const [registerSelectDeviceModal, { openModal, closeModal: closeDeviceModal }] = useModal();

    // const [registerSelectDeviceModal, { setModalProps: setDeviceModalProps, closeModal: closeDeviceModal }] = useModalInner(async (data) => {
    //   console.log(data, 'data33333')
    //   setDeviceProps({
    //     beforeFetch: (params) => {
    //       console.log(params, 'data111')
    //           params.status = 1
    //         }
    //       })
    //   setModalProps({ confirmLoading: false });
    // });

    //设置标题
    const title = computed(() => (!unref(isUpdate) ? '新增设备信息' : '编辑设备信息'));
    //表单提交事件
    function handleSubmit(v) {
      closeModal();
    }
    // 取消
    const handleCancel = () => {
      firstLoad.value = false;
      firstDeviceLoad.value = false;
    }
    /**
     * 操作列定义
     * @param record
     */
    function getActions(record) {
      return [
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

    // change
    // const change = ({keys, rows}) => {
    //   console.log('selected', keys, rows);
    // }

    // 添加设备
    const handleAdd =  () => {
      openModal();
      setTimeout(async() => {
        // 不是第一次加载的时候 清空搜索框 重新加载数据
        if (!firstDeviceLoad.value) {
          await getForm()?.resetFields();
          reloadDeviceTable();
        }
      }, 350)

      // setTimeout(async() => {
        // 默认选中
        // const res = await getDeviceInfolist({})
        // deviceSelectedRowKeys.value = [1001]
      // })
    }

    // 确认添加设备
    const handleSelectDevice = async () => {
      await saveDevice();
      createMessage.success('添加成功');
      handleCancel();
      closeDeviceModal();
      reload()
    }

    // 添加绑定设备
    const saveDevice = () => {
      const {id, name} = unref(dataSource);
      return addCompanyDevice({
          companyId: id,
          companyName: name,
          deviceCodeList: deviceSelectedRowKeys.value.join(',')
      })
    }
    // 批量删除
    const handleBatchDelete = () => {
      createConfirm({
        iconType: 'warning',
        title: '删除',
        content: '是否确认删除',
        onOk: async () => {
          deleteBindDevice(selectedRowKeys.value.join(','))
        }
      })
    }
    // 删除绑定设备
    const handleDelete = async (record) => {
      deleteBindDevice(record.id)
    }

    // 删除
    const deleteBindDevice = async (ids) => {
      await deleteCompanyDevice({ ids });
      createMessage.success('删除成功');
      reload();
    }
  </script>
