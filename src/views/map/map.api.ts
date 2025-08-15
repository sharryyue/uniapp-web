import { defHttp } from '/@/utils/http/axios';

/**
 * 设备看板
 * @param params
 */
export const getDeviceList = (params) => {
  return defHttp.get({ url: '/locationInfo/list', params });
};

/**
 * 在线离线数量
 * @param params
 */
export const OnOffLineCount = () => {
  return defHttp.get({ url: '/locationInfo/OnOffLineCount' });
};

/**
 * 轨迹回放
 * @param params
 */
export const locationList = (params) => {
  return defHttp.get({ url: '/location/list', params });
};
