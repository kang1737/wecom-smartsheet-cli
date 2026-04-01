/**
 * 参数校验工具
 */

import { WecomApiError } from '../api/types';

export class Validator {
  static validateDocId(docid: string): void {
    if (!docid || typeof docid !== 'string') {
      throw new WecomApiError('文档ID不能为空', -1);
    }
    if (!docid.startsWith('doc_')) {
      throw new WecomApiError('文档ID格式无效,应以 doc_ 开头', -1);
    }
  }

  static validateFieldDefinition(field: any): void {
    if (!field.field_title || typeof field.field_title !== 'string') {
      throw new WecomApiError('字段标题不能为空', -1);
    }
    if (!field.field_type) {
      throw new WecomApiError('字段类型不能为空', -1);
    }
  }

  static validateRecordData(data: any): void {
    if (!data || typeof data !== 'object') {
      throw new WecomApiError('记录数据不能为空', -1);
    }
    if (!data.values || typeof data.values !== 'object') {
      throw new WecomApiError('记录值不能为空', -1);
    }
  }

  static parseJson<T>(jsonString: string): T {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      throw new WecomApiError('JSON格式无效', -1);
    }
  }

  static validateWebhookKey(key: string): void {
    if (!key || typeof key !== 'string') {
      throw new WecomApiError('Webhook Key不能为空', -1);
    }
  }
}
