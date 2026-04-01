/**
 * read 命令 - 读取智能表格
 */

import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs';
import ExcelJS from 'exceljs';
import { SmartsheetAPI } from '../api/smartsheet';
import { CredentialsManager } from '../config/credentials';
import { Formatter } from '../utils/formatter';
import { ErrorHandler } from '../utils/errorHandler';

interface ReadOptions {
  sheet?: string;
  fields?: boolean;
  records?: boolean;
  format?: 'table' | 'json' | 'excel';
  output?: string;
}

export async function readCommand(docid: string | undefined, options: ReadOptions): Promise<void> {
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
  const spinner = ora('正在读取文档...').start();

  try {
    const result = await api.readDocument(targetDocid, options.sheet);
    spinner.succeed('文档读取成功');

    const format = options.format || 'table';
    const sheet = result.sheets[0];
    const records = result.records;

    if (options.fields) {
      console.log(chalk.blue.bold('\n📋 字段信息\n'));
      console.log(Formatter.formatFields(sheet.fields));
      return;
    }

    if (format === 'json') {
      const output = { document: result.document, fields: sheet.fields, records };
      console.log(Formatter.formatJson(output));
      return;
    }

    if (format === 'excel' && options.output) {
      await exportToExcel(sheet.fields, records, options.output);
      console.log(chalk.green(`\n✅ 已导出到: ${options.output}\n`));
      return;
    }

    console.log(Formatter.formatDocumentInfo(result.document));
    console.log(chalk.blue.bold('📋 字段列表\n'));
    console.log(Formatter.formatFields(sheet.fields));
    console.log(chalk.blue.bold('\n📊 数据记录\n'));
    console.log(Formatter.formatTable(records, sheet.fields));
    console.log(chalk.gray(`\n共 ${records.length} 条记录\n`));
  } catch (error: any) {
    spinner.fail('读取失败');
    console.log(chalk.red(ErrorHandler.handle(error)));
    process.exit(1);
  }
}

async function exportToExcel(fields: any[], records: any[], outputPath: string): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');

  const headerRow = worksheet.addRow(fields.map(f => f.field_title));
  headerRow.font = { bold: true };

  records.forEach((record) => {
    const row = fields.map((field) => {
      const values = record.values[field.field_title] || [];
      return Formatter.formatCellValue(values);
    });
    worksheet.addRow(row);
  });

  worksheet.columns.forEach((column) => {
    column.width = 20;
  });

  await workbook.xlsx.writeFile(outputPath);
}
