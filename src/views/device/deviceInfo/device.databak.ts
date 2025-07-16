import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";
// import { rules } from "/@/utils/helper/validator";

const status =  {
  1: '未销售',
  2: '已销售',
}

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
    title: '设备型号',
    dataIndex: 'deviceType',
    width: 180,
    customRender: ({ text }) => {
      return render.renderDict(text, 'device_type');
    },
  },
  {
    title: '规格',
    dataIndex: 'deviceRule',
    width: 180,
  },
  {
    title: '支持协议',
    dataIndex: 'protocol',
    width: 180,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 100,
    customRender: ({ text }) => {
      return status[text];
    },
  }
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'deviceCode',
    label: '设备编号',
    component: 'Input',
    colProps: { span: 8 },
  },
  {
    field: 'deviceType',
    label: '设备类型',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'device_type',
    }
  },
  // {
  //   field: 'status',
  //   label: '状态',
  //   component: 'Select',
  //   componentProps: {
  //     options: [
  //       { label: '正常', value: 1 },
  //       { label: '冻结', value: 0 },
  //     ],
  //   },
  //   colProps: { span: 8 },
  // },
];

export const formSchema: FormSchema[] = [
  {
    field: 'deviceCode',
    label: '设备编号',
    component: 'Input',
    ifShow: ({ values }) => {
      return !!values.id;
    },
    slot: 'code',
  },
  {
    field: 'deviceName',
    label: '设备名称',
    component: 'Input',
    required: true,
  },
  {
    field: 'deviceType',
    label: '设备类型',
    component: 'JDictSelectTag',
    required: true,
    componentProps: {
      dictCode:'device_type',
    }
  },
  {
    field: 'deviceRule',
    label: '规格',
    required: true,
    component: 'Input',
  },
  {
    field: 'protocol',
    label: '协议',
    required: true,
    component: 'Input'
  },
  {
    field: 'status',
    label: '状态',
    component: 'RadioButtonGroup',
    defaultValue: 1,
    componentProps: {
      options: [
        { label: '正常', value: 1 },
        { label: '冻结', value: 0 },
      ],
    },
  },
];

