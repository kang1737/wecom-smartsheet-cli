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
      name: 'corpId',
      message: '请输入企业ID (corpid):',
      default: existingConfig?.corpId,
      validate: (input) => input.length > 0 || '企业ID不能为空',
    },
    {
      type: 'input',
      name: 'corpSecret',
      message: '请输入应用Secret:',
      default: existingConfig?.corpSecret,
      validate: (input) => input.length > 0 || 'Secret不能为空',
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
      corpId: answers.corpId,
      corpSecret: answers.corpSecret,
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
