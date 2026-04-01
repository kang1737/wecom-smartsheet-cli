#!/usr/bin/env node
/**
 * 企业微信智能表格 CLI 工具
 * 主入口文件
 */

import { Command } from 'commander';
import chalk from 'chalk';
import * as dotenv from 'dotenv';

dotenv.config();

import { initCommand } from './commands/init';
import { createCommand } from './commands/create';
import { readCommand } from './commands/read';
import { editCommand } from './commands/edit';
import { notifyCommand } from './commands/notify';

const VERSION = '1.0.0';

const program = new Command();

program
  .name('wecom-sheet')
  .version(VERSION)
  .description('企业微信智能表格 CLI 工具')
  .option('-v, --verbose', '显示详细输出')
  .hook('preAction', (thisCommand) => {
    if (thisCommand.opts().verbose) {
      process.env.LOG_LEVEL = 'debug';
    }
  });

program
  .command('init')
  .description('初始化配置')
  .action(async () => {
    await initCommand();
  });

program
  .command('create <name>')
  .description('创建智能表格')
  .option('-f, --fields <json>', 'JSON 格式的字段定义')
  .option('-i, --interactive', '交互式创建字段')
  .action(async (name, options) => {
    await createCommand(name, options);
  });

program
  .command('read [docid]')
  .description('读取智能表格')
  .option('-s, --sheet <sheetId>', '指定子表 ID')
  .option('--fields', '仅显示字段信息')
  .option('--records', '显示记录数据')
  .option('-f, --format <format>', '输出格式 (table|json|excel)')
  .option('-o, --output <file>', '输出到文件 (用于 excel 格式)')
  .action(async (docid, options) => {
    await readCommand(docid, options);
  });

program
  .command('edit [docid]')
  .description('编辑智能表格')
  .option('-a, --action <action>', '操作类型 (add-field|add-record|update-record|delete-record)')
  .option('-s, --sheet <sheetId>', '子表 ID')
  .option('-d, --data <json>', '操作数据 (JSON 格式)')
  .option('--file <path>', '从文件读取数据')
  .action(async (docid, options) => {
    await editCommand(docid, options);
  });

program
  .command('notify [docid]')
  .description('发送文档通知')
  .option('-w, --webhook <key>', 'Webhook key')
  .option('-m, --message <msg>', '自定义消息')
  .option('-t, --template <type>', '消息模板 (markdown|news|template)', 'markdown')
  .action(async (docid, options) => {
    await notifyCommand(docid, options);
  });

program.on('--help', () => {
  console.log('');
  console.log(chalk.gray('示例:'));
  console.log(chalk.white('  $ wecom-sheet init'));
  console.log(chalk.white('  $ wecom-sheet create "项目进度表" -i'));
  console.log(chalk.white('  $ wecom-sheet read doc_xxx'));
  console.log(chalk.white('  $ wecom-sheet edit doc_xxx --action add-record --data \'{"values":{...}}\''));
  console.log(chalk.white('  $ wecom-sheet notify doc_xxx --webhook xxx'));
  console.log('');
});

program.parse(process.argv);
