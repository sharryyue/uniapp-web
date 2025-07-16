import { defHttp } from '/@/utils/http/axios';


/**
 * 告警查询
 * @param params
 */
export const getAlarmList = (params) => {
  return defHttp.get({ url: '/alarmInfo/list', params });
};

/**
 * 查询租户列表
 * @param params
 */
export const getTenantList = (params) => {
  return defHttp.get({ url: '/sys/tenant/list', params });
};
