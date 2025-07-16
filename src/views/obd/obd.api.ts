import { defHttp } from '/@/utils/http/axios';

/**
 * OBD列表
 * @param params
 */
export const getObdList = (params) => {
  return defHttp.get({ url: '/obdInfo/list', params });
};

