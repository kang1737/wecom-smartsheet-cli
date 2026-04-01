/**
 * init 命令 - 初始化配置
 */

import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { CredentialsManager } from '../config/credentials';

export async function initCommand(): Promise<void> {
  console.log(chalk.blue.bold('\n🔧 企业微信智能表格 CLI - 配置初始化\n'));

  const credentials = new CredentialsManager();
  const existingConfig = credentials.getConfig();

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'botId',
      message: '请输入 Bot ID:',
      default: existingConfig?.botId,
      validate: (input) => input.length > 0 || 'Bot ID 不能为空',
    },
    {
      type: 'password',
      name: 'botSecret',
      message: '请输入 Bot Secret:',
      mask: '*',
      default: existingConfig?.botSecret,
      validate: (input) => input.length > 0 || 'Bot Secret 不能为空',
    },
    {
      type: 'input',
      name: 'webhookKey',
      message: '请输入 Webhook Key (可选):',
      default: existingConfig?.webhookKey || '',
    },
    {
      type: 'input',
      name: 'defaultDocid',
      message: '请输入默认文档 ID (可选):',
      default: existingConfig?.defaultDocid || '',
    },
  ]);

  const spinner = ora('正在保存配置...').start();

  try {
    credentials.saveConfig({
      botId: answers.botId,
      botSecret: answers.botSecret,
      webhookKey: answers.webhookKey || undefined,
      defaultDocid: answers.defaultDocid || undefined,
    });

    spinner.succeed('配置保存成功');
    console.log(chalk.gray(`\n配置文件位置: ${credentials.getConfigPath()}`));
    console.log(chalk.green('\n✅ 初始化完成! 现在可以使用其他命令了。\n'));
  } catch (error: any) {
    spinner.fail('配置保存失败');
    console.log(chalk.red(error.message));
    process.exit(1);
  }
}
