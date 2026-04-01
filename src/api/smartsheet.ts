/**
 * 企业微信智能表格 API 封装
 */

import axios, { AxiosInstance } from 'axios';
import {
  Document,
  FieldDefinition,
  SheetRecord,
  Sheet,
  WecomError,
  WecomApiError,
} from './types';

const WECOM_API_BASE = 'https://qyapi.weixin.qq.com/cgi-bin';

export class SmartsheetAPI {
  private corpId: string;
  private corpSecret: string;
  private accessToken: string | null = null;
  private tokenExpireTime: number = 0;
  private client: AxiosInstance;

  constructor(corpId: string, corpSecret: string) {
    this.corpId = corpId;
    this.corpSecret = corpSecret;
    this.client = axios.create({
      baseURL: WECOM_API_BASE,
      timeout: 30000,
    });
}

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpireTime - 300000) {
      return this.accessToken;
    }

    try {
      const response = await this.client.get('/gettoken', {
        params: {
          corpid: this.corpId,
          corpsecret: this.corpSecret,
        },
      });

      const data = response.data as WecomError & { access_token: string; expires_in: number };
      
      if (data.errcode !== 0) {
        throw new WecomApiError(`获取token失败: ${data.errmsg}`, data.errcode);
      }

      this.accessToken = data.access_token;
      this.tokenExpireTime = Date.now() + data.expires_in * 1000;
      
      return this.accessToken;
    } catch (error: any) {
      throw new WecomApiError(`获取access_token失败: ${error.message}`, -1);
    }
  }

  async createDocument(name: string, fields?: FieldDefinition[]): Promise<string> {
    const token = await this.getAccessToken();
    
    const requestBody: any = { name };
    if (fields && fields.length > 0) {
      requestBody.fields = fields;
    }

    const response = await this.client.post(
      `/wedoc/create_doc?access_token=${token}`,
      requestBody
    );

    const data = response.data as WecomError & { docid: string };
    
    if (data.errcode !== 0) {
      throw new WecomApiError(`创建文档失败: ${data.errmsg}`, data.errcode);
    }

    return data.docid;
  }

  async readDocument(docid: string, sheetId?: string): Promise<{
    document: Document;
    sheets: Sheet[];
    records: SheetRecord[];
  }> {
    const token = await this.getAccessToken();

    const docResponse = await this.client.post(
      `/wedoc/get_doc_base_info?access_token=${token}`,
      { docid }
    );

    const docData = docResponse.data as WecomError & {
      doc_info: Document;
    };

    if (docData.errcode !== 0) {
      throw new WecomApiError(`获取文档信息失败: ${docData.errmsg}`, docData.errcode);
    }

    const sheetsResponse = await this.client.post(
      `/wedoc/smartsheet/get_fields?access_token=${token}`,
      { docid, sheet_id: sheetId }
    );

    const sheetsData = sheetsResponse.data as WecomError & {
      sheet: Sheet;
    };

    if (sheetsData.errcode !== 0) {
      throw new WecomApiError(`获取字段信息失败: ${sheetsData.errmsg}`, sheetsData.errcode);
    }

    const recordsResponse = await this.client.post(
      `/wedoc/smartsheet/get_records?access_token=${token}`,
      { docid, sheet_id: sheetId, limit: 1000 }
    );

    const recordsData = recordsResponse.data as WecomError & {
      records: SheetRecord[];
      total: number;
    };

    if (recordsData.errcode !== 0) {
      throw new WecomApiError(`获取记录失败: ${recordsData.errmsg}`, recordsData.errcode);
    }

    return {
      document: docData.doc_info,
      sheets: [sheetsData.sheet],
      records: recordsData.records || [],
    };
  }

  async addFields(docid: string, fields: FieldDefinition[], sheetId?: string): Promise<void> {
    const token = await this.getAccessToken();

    const response = await this.client.post(
      `/wedoc/smartsheet/add_fields?access_token=${token}`,
      { docid, sheet_id: sheetId, fields }
    );

    const data = response.data as WecomError;
    
    if (data.errcode !== 0) {
      throw new WecomApiError(`添加字段失败: ${data.errmsg}`, data.errcode);
    }
  }

  async addRecord(docid: string, values: { [key: string]: any[] }, sheetId?: string): Promise<string> {
    const token = await this.getAccessToken();

    const response = await this.client.post(
      `/wedoc/smartsheet/add_records?access_token=${token}`,
      { docid, sheet_id: sheetId, records: [{ values }] }
    );

    const data = response.data as WecomError & {
      records: Array<{ record_id: string }>;
    };

    if (data.errcode !== 0) {
      throw new WecomApiError(`添加记录失败: ${data.errmsg}`, data.errcode);
    }

    return data.records[0].record_id;
  }

  async addRecords(docid: string, records: Array<{ values: { [key: string]: any[] } }>, sheetId?: string): Promise<string[]> {
    const token = await this.getAccessToken();

    const response = await this.client.post(
      `/wedoc/smartsheet/add_records?access_token=${token}`,
      { docid, sheet_id: sheetId, records }
    );

    const data = response.data as WecomError & {
      records: Array<{ record_id: string }>;
    };

    if (data.errcode !== 0) {
      throw new WecomApiError(`批量添加记录失败: ${data.errmsg}`, data.errcode);
    }

    return data.records.map(r => r.record_id);
  }

  async updateRecord(docid: string, recordId: string, values: { [key: string]: any[] }, sheetId?: string): Promise<void> {
    const token = await this.getAccessToken();

    const response = await this.client.post(
      `/wedoc/smartsheet/update_records?access_token=${token}`,
      { docid, sheet_id: sheetId, records: [{ record_id: recordId, values }] }
    );

    const data = response.data as WecomError;
    
    if (data.errcode !== 0) {
      throw new WecomApiError(`更新记录失败: ${data.errmsg}`, data.errcode);
    }
  }

  async deleteRecords(docid: string, recordIds: string[], sheetId?: string): Promise<void> {
    const token = await this.getAccessToken();

    const response = await this.client.post(
      `/wedoc/smartsheet/delete_records?access_token=${token}`,
      { docid, sheet_id: sheetId, record_ids: recordIds }
    );

    const data = response.data as WecomError;
    
    if (data.errcode !== 0) {
      throw new WecomApiError(`删除记录失败: ${data.errmsg}`, data.errcode);
    }
  }
}
