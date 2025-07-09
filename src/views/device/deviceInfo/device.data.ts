import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";
import { rules } from "/@/utils/helper/validator";

export const columns: BasicColumn[] = [
  {
    title: '设备编号',
    dataIndex: 'name',
    width: 200,
  },
  {
    title: '设备名称',
    dataIndex: 'id',
    width: 180,
  },
  {
    title: '设备型号',
    dataIndex: 'id1',
    width: 180,
  },
  {
    title: '规格',
    dataIndex: 'guige',
    width: 180,
  },
  {
    title: '支持协议',
    dataIndex: 'zhichixieyi',
    width: 180,
  },
  {
    title: '状态',
    dataIndex: 'companyLogo',
    width: 100,
    customRender: ({ text }) => {
      if(!text){
        return text;
      }
      return render.renderImage({text});
    },
  }
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: '设备编号',
    component: 'Input',
    colProps: { span: 8 },
  },
  {
    field: 'companySize',
    label: '设备类型',
    component: 'JDictSelectTag',
    componentProps: {
      options: [
        { label: '普通用户', value: 1, key: '1' },
        { label: '上级', value: 2, key: '2' },
      ],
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
  // {
  //   field: 'fieldTime',
  //   component: 'RangePicker',
  //   label: '时间字段',
  //   componentProps: {
  //     valueType: 'Date',
  //   },
  //   colProps: {
  //     span: 8,
  //   },
  // },
];

export const formSchema: FormSchema[] = [
  {
    field: 'code',
    label: '设备编号',
    component: 'Input',
    slot: 'code',
  },
  {
    field: 'name',
    label: '设备名称',
    component: 'Input',
    required: true,
  },
  {
    field: 'id',
    label: '设备类型',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'company_size',
    }
  },
  {
    field: 'guige',
    label: '规格',
    component: 'Input',
  },
  {
    field: 'xieyi',
    label: '协议',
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

