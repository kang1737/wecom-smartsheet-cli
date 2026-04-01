/**
 * edit 命令 - 编辑智能表格
 */

import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs';
import { SmartsheetAPI } from '../api/smartsheet';
import { CredentialsManager } from '../config/credentials';
import { Validator } from '../utils/validator';
import { ErrorHandler } from '../utils/errorHandler';
import { FieldDefinition } from '../api/types';

interface EditOptions {
  action: 'add-field' | 'add-record' | 'update-record' | 'delete-record';
  sheet?: string;
  data?: string;
  file?: string;
}

export async function editCommand(docid: string | undefined, options: EditOptions): Promise<void> {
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

  const api = new SmartsheetAPI(config.corpId, config.corpSecret);
  const spinner = ora('正在处理...').start();

  try {
    switch (options.action) {
      case 'add-field':
        await handleAddField(api, targetDocid, options, spinner);
        break;
      case 'add-record':
        await handleAddRecord(api, targetDocid, options, spinner);
        break;
      case 'update-record':
        await handleUpdateRecord(api, targetDocid, options, spinner);
        break;
      case 'delete-record':
        await handleDeleteRecord(api, targetDocid, options, spinner);
        break;
      default:
        spinner.fail('未知操作类型');
        process.exit(1);
    }
  } catch (error: any) {
    spinner.fail('操作失败');
    console.log(chalk.red(ErrorHandler.handle(error)));
    process.exit(1);
  }
}

async function handleAddField(
  api: SmartsheetAPI,
  docid: string,
  options: EditOptions,
  spinner: any
): Promise<void> {
  const data = loadData(options);
  
  if (!data || !data.fields) {
    spinner.fail('请提供字段定义 (--data 或 --file)');
    process.exit(1);
  }

  const fields: FieldDefinition[] = data.fields;
  fields.forEach(f => Validator.validateFieldDefinition(f));

  await api.addFields(docid, fields, options.sheet);
  spinner.succeed(`字段添加成功: ${fields.map(f => f.field_title).join(', ')}`);
}

async function handleAddRecord(
  api: SmartsheetAPI,
  docid: string,
  options: EditOptions,
  spinner: any
): Promise<void> {
  const data = loadData(options);

  if (!data) {
    spinner.fail('请提供记录数据 (--data 或 --file)');
    process.exit(1);
  }

  if (data.values) {
    Validator.validateRecordData(data);
    const recordId = await api.addRecord(docid, data.values, options.sheet);
    spinner.succeed(`记录添加成功: ${recordId}`);
  } else if (data.records) {
    const recordIds = await api.addRecords(docid, data.records, options.sheet);
    spinner.succeed(`批量添加成功: ${recordIds.length} 条记录`);
  } else {
    spinner.fail('记录数据格式无效');
    process.exit(1);
  }
}

async function handleUpdateRecord(
  api: SmartsheetAPI,
  docid: string,
  options: EditOptions,
  spinner: any
): Promise<void> {
  const data = loadData(options);

  if (!data || !data.record_id || !data.values) {
    spinner.fail('请提供 record_id 和 values');
    process.exit(1);
  }

  Validator.validateRecordData(data);
  await api.updateRecord(docid, data.record_id, data.values, options.sheet);
  spinner.succeed(`记录更新成功: ${data.record_id}`);
}

async function handleDeleteRecord(
  api: SmartsheetAPI,
  docid: string,
  options: EditOptions,
  spinner: any
): Promise<void> {
  const data = loadData(options);

  if (!data || (!data.record_id && !data.record_ids)) {
    spinner.fail('请提供 record_id 或 record_ids');
    process.exit(1);
  }

  const recordIds = data.record_ids || [data.record_id];
  await api.deleteRecords(docid, recordIds, options.sheet);
  spinner.succeed(`记录删除成功: ${recordIds.length} 条`);
}

function loadData(options: EditOptions): any {
  if (options.file) {
    try {
      const content = fs.readFileSync(options.file, 'utf-8');
      return JSON.parse(content);
    } catch (error: any) {
      console.log(chalk.red(`无法读取文件: ${error.message}`));
      process.exit(1);
    }
  }

  if (options.data) {
    return Validator.parseJson(options.data);
  }

  return null;
}
