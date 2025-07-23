import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";
import { getTenantList } from './alarm.api';

// import { defHttp } from '/@/utils/http/axios';
// import { rules } from "/@/utils/helper/validator";

const status =  {
  0: '待处理',
  1: '处理中',
  2: '已处理',
}

export const columns: BasicColumn[] = [
  {
    title: '告警原因',
    dataIndex: 'alarmDesc',
    width: 200,
  },
  {
    title: '告警等级',
    dataIndex: 'alarmLevel',
    width: 180,
    customRender: ({ record }) => {
      return render.renderDict(record.alarmLevel, 'alarm_level');
    }
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 100,
    customRender: ({ record }) => {
      return status[record.status];
    },
  },
  {
    title: '告警时间',
    dataIndex: 'createTime',
    width: 180,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'tenant',
    label: '租户',
    component: 'ApiSelect',
    componentProps: {
        api: getTenantList,
        params: {
          // id: 1,
          pageSize: 9999,
        },
        // filterOption: false, // 不可以本地搜索
        showSearch: true, // 支持搜索
        resultField: 'records',
        labelField: 'name',
        valueField: 'id',
        // not request untill to select
        immediate: false,
        onChange: (e) => {
          console.log('selected:', e);
        },
        // atfer request callback
        onOptionsChange: (options) => {
          console.log('get options', options.length, options);
        },
        onSearch: (val, val1) => {
          console.log('search', val);
          // fetchOptions(val);
        }
      },
  },
  {
    field: 'alarmLevel',
    label: '报警等级',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'alarm_level',
    }
  },
  // 0初始状态  1处理中 2已处理
  {
    field: 'status',
    component: 'Select',
    label: '状态',
    componentProps: {
      options: [
        { label: '待处理', value: 0 },
        { label: '处理中', value: 1 },
        { label: '已处理', value: 2 },
      ],
    },
  },
  {
    field: 'fieldTime',
    component: 'RangePicker',
    label: '时间',
    componentProps: {
      valueType: 'Date',
       showTime: true,
    },
  },
];

