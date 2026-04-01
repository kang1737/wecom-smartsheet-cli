/**
 * 企业微信群机器人 Webhook API
 */

import axios from 'axios';
import { WebhookMessage, WecomError, WecomApiError } from './types';

export class WebhookAPI {
  private webhookUrl: string;

  constructor(webhookKey: string) {
    this.webhookUrl = `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=${webhookKey}`;
  }

  async sendMarkdown(content: string): Promise<void> {
    const message: WebhookMessage = {
      msgtype: 'markdown',
      markdown: { content },
    };
    await this.sendMessage(message);
  }

  async sendNews(articles: Array<{
    title: string;
    description: string;
    url: string;
    picurl?: string;
  }>): Promise<void> {
    const message: WebhookMessage = {
      msgtype: 'news',
      news: { articles },
    };
    await this.sendMessage(message);
  }

  async sendTemplateCard(options: {
    title: string;
    desc: string;
    url: string;
    emphasisTitle?: string;
    emphasisDesc?: string;
  }): Promise<void> {
    const message: WebhookMessage = {
      msgtype: 'template_card',
      template_card: {
        card_type: 'text_notice',
        source: { desc: '智能表格通知' },
        main_title: { title: options.title, desc: options.desc },
        ...(options.emphasisTitle && {
          emphasis_content: { title: options.emphasisTitle, desc: options.emphasisDesc || '' },
        }),
        card_action: { type: 1, url: options.url },
      },
    };
    await this.sendMessage(message);
  }

  private async sendMessage(message: WebhookMessage): Promise<void> {
    const response = await axios.post(this.webhookUrl, message);
    const data = response.data as WecomError;

    if (data.errcode !== 0) {
      throw new WecomApiError(`发送消息失败: ${data.errmsg}`, data.errcode);
    }
  }

  async sendDocumentNotification(docid: string, docName: string, message?: string): Promise<void> {
    const content = message || '文档有新更新，请查看';
    await this.sendMarkdown(
      `## 📊 智能表格通知\n\n**文档名称:** ${docName}\n**通知内容:** ${content}\n\n> 时间: ${new Date().toLocaleString('zh-CN')}`
    );
  }
}
