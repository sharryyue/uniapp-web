import { BasicColumn, FormSchema } from '/@/components/Table';
import { render } from "/@/utils/common/renderUtils";

export const columns: BasicColumn[] = [
  {
    title: '公司名称',
    dataIndex: 'name',
    width: 200,
  },
  {
    title: '联系电话',
    dataIndex: 'tel',
    width: 180,
  },
  {
    title: '联系人',
    dataIndex: 'userName',
    width: 180,
  },
];

export const searchSchema: FormSchema[] = [
  {
    field: 'userName',
    label: '联系人',
    component: 'Input',
  },
  {
    field: 'companyName',
    label: '公司名称',
    component: 'Input',
  },
  {
    field: 'tel',
    label: '联系电话',
    component: 'Input',
  }
];

export const tenantColumns: BasicColumn[] = [{
    title: '公司名称',
    dataIndex: 'name',
  },
  {
    title: '联系电话',
    dataIndex: 'id',
  },
  {
    title: '联系人',
    dataIndex: 'userName',
}]

export const deviceColumns: BasicColumn[] = [{
    title: '设备编号',
    dataIndex: 'deviceCode',
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
  },
  {
    title: '设备型号',
    dataIndex: 'deviceType',
    customRender: ({ text }) => {
      return render.renderDict(text, 'device_type');
    },
}]


export const searchFormSchema: FormSchema[] = [
  {
    field: 'deviceCode',
    label: '设备编号',
    labelWidth: 100,
    component: 'Input',
    colProps: { xxl: 8 },
  },
  {
    field: 'deviceType',
    label: '设备类型',
    component: 'JDictSelectTag',
    labelWidth: 100,
    componentProps: {
      dictCode:'device_type',
    },
    colProps: { xxl: 8 },
  },
  {
    field: 'status',
    label: '状态',
    component: 'Input',
    show: false,
    defaultValue: '1'
  }
];


