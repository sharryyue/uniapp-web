import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";
import { optionsListApi } from '/@/api/demo/select';

// import { rules } from "/@/utils/helper/validator";

export const columns: BasicColumn[] = [
  {
    title: '设备编号',
    dataIndex: 'deviceCode',
    width: 200,
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    width: 180,
  },
  {
    dataIndex: 'deviceType',
    title: '设备型号',
    width: 150,
    customRender: ({ record }) => {
      return render.renderDict(record.deviceType, 'device_type');
    }
  },
  {
    dataIndex: 'userName',
    title: '用户名称',
    width: 150
  },
  // {
  //   dataIndex: 'trade_dictText2',
  //   title: '支持协议',
  //   width: 150
  // },
  // {
  //   dataIndex: 'trade_dictText3',
  //   title: '状态',
  //   width: 150
  // },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'deviceCode',
    label: '设备编号',
    component: 'Input',
  },
  // {
    // field: 'tenant',
    // label: '租户',
    // component: 'ApiSelect',
    // slot: 'tenant',
    // 不支持api远程搜索
    // 默认不展示全部 支持api远程搜索 输入搜索的vue页面
    // componentProps: {
    //     // more details see /src/components/Form/src/components/ApiSelect.vue
    //     api: optionsListApi,
    //     params: {
    //       // id: 1,
    //     },
    //     // filterOption: false, // 不可以本地搜索
    //     showSearch: true, // 支持搜索
    //     resultField: 'list',
    //     labelField: 'name',
    //     valueField: 'id',
    //     // not request untill to select
    //     immediate: false,
    //     onChange: (e) => {
    //       console.log('selected:', e);
    //     },
    //     // atfer request callback
    //     onOptionsChange: (options) => {
    //       console.log('get options', options.length, options);
    //     },
    //     onSearch: (val, val1) => {
    //       console.log('search', val);

    //       // fetchOptions(val);
    //     }
    //   },
  // },
  {
    field: 'deviceType',
    label: '设备类型',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'device_type',
    }
  },
];


