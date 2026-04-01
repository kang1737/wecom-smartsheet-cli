/**
 * create 命令 - 创建智能表格
 */

import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { SmartsheetAPI } from '../api/smartsheet';
import { CredentialsManager } from '../config/credentials';
import { FIELD_TYPE_OPTIONS } from '../config/constants';
import { Validator } from '../utils/validator';
import { ErrorHandler } from '../utils/errorHandler';
import { FieldType, FieldDefinition } from '../api/types';

interface CreateOptions {
  fields?: string;
  interactive?: boolean;
}

export async function createCommand(name: string, options: CreateOptions): Promise<void> {
  const credentials = new CredentialsManager();
  const config = credentials.getConfig();

  if (!config) {
    console.log(chalk.red('请先运行 wecom-sheet init 进行初始化'));
    process.exit(1);
  }

  const api = new SmartsheetAPI(config.corpId, config.corpSecret);
  let fields: FieldDefinition[] = [];

  if (options.interactive) {
    fields = await interactiveFieldDefinition();
  } else if (options.fields) {
    try {
      const parsed = Validator.parseJson<FieldDefinition[]>(options.fields);
      parsed.forEach(f => Validator.validateFieldDefinition(f));
      fields = parsed;
    } catch (error: any) {
      console.log(chalk.red(`字段定义无效: ${error.message}`));
      process.exit(1);
    }
  }

  const spinner = ora('正在创建智能表格...').start();

  try {
    const docid = await api.createDocument(name, fields);
    spinner.succeed('智能表格创建成功');
    
    console.log(chalk.green(`\n📄 文档名称: ${name}`));
    console.log(chalk.gray(`文档ID: ${docid}`));
    if (fields.length > 0) {
      console.log(chalk.gray(`字段数量: ${fields.length}`));
    }
    console.log(chalk.blue(`\n使用以下命令操作文档:`));
    console.log(chalk.white(`  wecom-sheet read ${docid}`));
    console.log(chalk.white(`  wecom-sheet edit ${docid} --action add-record\n`));
  } catch (error: any) {
    spinner.fail('创建失败');
    console.log(chalk.red(ErrorHandler.handle(error)));
    process.exit(1);
  }
}

async function interactiveFieldDefinition(): Promise<FieldDefinition[]> {
  const fields: FieldDefinition[] = [];
  let addMore = true;

  console.log(chalk.blue('\n📝 定义字段 (交互式)\n'));

  while (addMore) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'fieldTitle',
        message: '字段名称:',
        validate: (input) => input.length > 0 || '字段名称不能为空',
      },
      {
        type: 'list',
        name: 'fieldType',
        message: '字段类型:',
        choices: FIELD_TYPE_OPTIONS,
      },
      {
        type: 'confirm',
        name: 'continue',
        message: '继续添加字段?',
        default: false,
      },
    ]);

    fields.push({
      field_title: answers.fieldTitle,
      field_type: answers.fieldType,
    });

    addMore = answers.continue;
  }

  if (fields.length > 0) {
    console.log(chalk.gray(`\n已定义 ${fields.length} 个字段:`));
    fields.forEach((f, i) => {
      console.log(chalk.gray(`  ${i + 1}. ${f.field_title} (${f.field_type.replace('FIELD_TYPE_', '')})`));
    });
  }

  return fields;
}
