/**
 * notify 命令 - 发送通知
 */

import chalk from 'chalk';
import ora from 'ora';
import { SmartsheetAPI } from '../api/smartsheet';
import { WebhookAPI } from '../api/webhook';
import { CredentialsManager } from '../config/credentials';
import { ErrorHandler } from '../utils/errorHandler';
import { DOC_URL_PREFIX } from '../config/constants';

interface NotifyOptions {
  webhook?: string;
  message?: string;
  template?: 'markdown' | 'news' | 'template';
}

export async function notifyCommand(docid: string | undefined, options: NotifyOptions): Promise<void> {
  const credentials = new CredentialsManager();
  const config = credentials.getConfig();

  if (!config) {
    console.log(chalk.red('请先运行 wecom-sheet init 进行初始化'));
    process.exit(1);
  }

  const targetDocid = docid || config.defaultDocid;
  if (!targetDocid) {
    console.log(chalk.red('请提供文档ID 或配置默认文档ID'));
    process.exit(1);
  }

  const webhookKey = options.webhook || config.webhookKey;
  if (!webhookKey) {
    console.log(chalk.red('请提供 Webhook Key (--webhook 或配置中设置)'));
    process.exit(1);
  }

  const api = new SmartsheetAPI(config.corpId, config.corpSecret);
  const webhookApi = new WebhookAPI(webhookKey);
  const spinner = ora('正在发送通知...').start();

  try {
    const result = await api.readDocument(targetDocid);
    const docName = result.document.name || '智能表格';

    const template = options.template || 'markdown';
    const customMessage = options.message;

    switch (template) {
      case 'markdown':
        await webhookApi.sendMarkdown(
          `## 📊 智能表格通知\n\n**文档名称:** ${docName}\n**文档ID:** ${targetDocid}\n${customMessage ? `\n**消息:** ${customMessage}\n` : ''}\n> 时间: ${new Date().toLocaleString('zh-CN')}\n\n[点击查看文档](${DOC_URL_PREFIX})`
        );
        break;

      case 'news':
        await webhookApi.sendNews([
          {
            title: `📊 ${docName}`,
            description: customMessage || '智能表格有更新,请查看',
            url: DOC_URL_PREFIX,
          },
        ]);
        break;

      case 'template':
        await webhookApi.sendTemplateCard({
          title: docName,
          desc: customMessage || '智能表格通知',
          url: DOC_URL_PREFIX,
          emphasisTitle: '点击查看',
          emphasisDesc: '文档详情',
        });
        break;
    }

    spinner.succeed('通知发送成功');
    console.log(chalk.gray(`\n接收者: 群机器人`));
    console.log(chalk.gray(`模板: ${template}\n`));
  } catch (error: any) {
    spinner.fail('发送失败');
    console.log(chalk.red(ErrorHandler.handle(error)));
    process.exit(1);
  }
}
