/**
 * 企业微信智能表格 API 类型定义
 */

export enum FieldType {
  TEXT = 'FIELD_TYPE_TEXT',
  NUMBER = 'FIELD_TYPE_NUMBER',
  SINGLE_SELECT = 'FIELD_TYPE_SINGLE_SELECT',
  MULTI_SELECT = 'FIELD_TYPE_MULTI_SELECT',
  DATE_TIME = 'FIELD_TYPE_DATE_TIME',
  USER = 'FIELD_TYPE_USER',
  URL = 'FIELD_TYPE_URL',
  EMAIL = 'FIELD_TYPE_EMAIL',
  PHONE = 'FIELD_TYPE_PHONE',
  CHECKBOX = 'FIELD_TYPE_CHECKBOX',
  PROGRESS = 'FIELD_TYPE_PROGRESS',
  ATTACHMENT = 'FIELD_TYPE_ATTACHMENT',
  LOCATION = 'FIELD_TYPE_LOCATION',
  CURRENCY = 'FIELD_TYPE_CURRENCY',
  RATING = 'FIELD_TYPE_RATING',
}

export interface FieldDefinition {
  field_title: string;
  field_type: FieldType;
  field_id?: string;
  property?: { [key: string]: any };
}

export interface TextCellValue {
  type: 'text';
  text: string;
}

export interface NumberCellValue {
  type: 'number';
  num: number;
}

export interface DateCellValue {
  type: 'date';
  date: number;
}

export interface UserCellValue {
  type: 'user';
  user_id: string;
}

export interface UrlCellValue {
  type: 'url';
  link: string;
  text?: string;
}

export type CellValue = TextCellValue | NumberCellValue | DateCellValue | UserCellValue | UrlCellValue;

export interface SheetRecord {
  record_id: string;
  values: { [key: string]: CellValue[] };
  created_by?: string;
  created_time?: number;
  updated_by?: string;
  updated_time?: number;
}

export interface Sheet {
  sheet_id: string;
  sheet_name: string;
  field_count: number;
  record_count: number;
  fields: FieldDefinition[];
}

export interface Document {
  docid: string;
  name: string;
  create_time: number;
  update_time: number;
  creator: string;
  sheets: Sheet[];
}

export interface WecomConfig {
  corpId: string;
  corpSecret: string;
  webhookKey?: string;
  defaultDocid?: string;
}

export interface WecomError {
  errcode: number;
  errmsg: string;
}

export class WecomApiError extends Error {
  public code: number;
  
  constructor(message: string, code: number = -1) {
    super(message);
    this.name = 'WecomApiError';
    this.code = code;
  }
}

export interface WebhookMarkdownMessage {
  msgtype: 'markdown';
  markdown: {
    content: string;
  };
}

export interface WebhookNewsMessage {
  msgtype: 'news';
  news: {
    articles: Array<{
      title: string;
      description: string;
      url: string;
      picurl?: string;
    }>;
  };
}

export interface WebhookTemplateCardMessage {
  msgtype: 'template_card';
  template_card: {
    card_type: string;
    source: {
      desc: string;
    };
    main_title: {
      title: string;
      desc: string;
    };
    emphasis_content?: {
      title: string;
      desc: string;
    };
    card_action?: {
      type: number;
      url: string;
    };
  };
}

export type WebhookMessage = WebhookMarkdownMessage | WebhookNewsMessage | WebhookTemplateCardMessage;
