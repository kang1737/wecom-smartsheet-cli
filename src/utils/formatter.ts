/**
 * 数据格式化工具
 */

import Table from 'cli-table3';
import chalk from 'chalk';
import { SheetRecord, FieldDefinition } from '../api/types';

export class Formatter {
  static formatTable(records: SheetRecord[], fields: FieldDefinition[]): string {
    if (records.length === 0) {
      return chalk.yellow('没有数据');
    }

    const table = new Table({
      head: fields.map(f => chalk.cyan(f.field_title)),
      style: { head: [], border: ['gray'] },
    });

    records.forEach(record => {
      const row = fields.map(field => {
        const values = record.values[field.field_title] || [];
        return this.formatCellValue(values);
      });
      table.push(row);
    });

    return table.toString();
  }

  static formatCellValue(values: any[]): string {
    if (!values || values.length === 0) {
      return chalk.gray('-');
    }

    return values.map(v => {
      if (v.type === 'text') return v.text;
      if (v.type === 'number') return String(v.num);
      if (v.type === 'date') return new Date(v.date * 1000).toLocaleDateString('zh-CN');
      if (v.type === 'user') return `@${v.user_id}`;
      if (v.type === 'url') return v.link;
      return JSON.stringify(v);
    }).join(', ');
  }

  static formatFields(fields: FieldDefinition[]): string {
    const table = new Table({
      head: [chalk.cyan('字段名'), chalk.cyan('字段类型'), chalk.cyan('字段ID')],
      style: { head: [], border: ['gray'] },
    });

    fields.forEach(field => {
      table.push([
        field.field_title,
        field.field_type.replace('FIELD_TYPE_', ''),
        field.field_id || '-',
      ]);
    });

    return table.toString();
  }

  static formatJson(data: any): string {
    return JSON.stringify(data, null, 2);
  }

  static formatDocumentInfo(doc: any): string {
    return `
${chalk.bold('文档名称:')} ${doc.name || doc.doc_info?.name}
${chalk.bold('文档ID:')} ${doc.docid || doc.doc_info?.docid}
${chalk.bold('创建时间:')} ${new Date((doc.create_time || doc.doc_info?.create_time) * 1000).toLocaleString('zh-CN')}
`;
  }
}
