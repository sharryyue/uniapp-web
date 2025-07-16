import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";
import { rules } from "/@/utils/helper/validator";

export const columns: BasicColumn[] = [
  {
    title: '设备编号',
    dataIndex: 'deviceCode',
    width: 200,
  },
  {
    title: 'OBD类型',
    dataIndex: 'obdType',
    width: 180,
    customRender: ({ text }) => {
      return render.renderDict(text, 'obd_type');
    },
  },
  {
    title: '检测时间',
    dataIndex: 'createTime',
    width: 180,
  }
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'deviceCode',
    label: '设备编号',
    component: 'Input',
  },
  {
    field: 'OBDType',
    label: 'OBD类型',
    component: 'JDictSelectTag',
    componentProps: {
      dictCode:'obd_type',
    }
  },
  {
    field: 'fieldTime',
    component: 'RangePicker',
    label: '时间',
    componentProps: {
      valueType: 'DateTime',
      showTime: true,
    },
  },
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

