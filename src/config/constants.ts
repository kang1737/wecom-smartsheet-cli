/**
 * 常量定义
 */

import { FieldType } from '../api/types';

export const FIELD_TYPE_OPTIONS = [
  { name: '文本', value: FieldType.TEXT },
  { name: '数字', value: FieldType.NUMBER },
  { name: '单选', value: FieldType.SINGLE_SELECT },
  { name: '多选', value: FieldType.MULTI_SELECT },
  { name: '日期时间', value: FieldType.DATE_TIME },
  { name: '用户', value: FieldType.USER },
  { name: 'URL', value: FieldType.URL },
  { name: '邮箱', value: FieldType.EMAIL },
  { name: '手机号', value: FieldType.PHONE },
  { name: '复选框', value: FieldType.CHECKBOX },
  { name: '进度', value: FieldType.PROGRESS },
];

export const DEFAULT_FIELD_COUNT = 5;
export const API_TIMEOUT = 30000;
export const DEFAULT_RECORD_LIMIT = 1000;
export const DOC_URL_PREFIX = 'https://work.weixin.qq.com/wework_admin/frame';
