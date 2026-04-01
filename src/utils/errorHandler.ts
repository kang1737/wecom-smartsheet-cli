/**
 * 错误处理工具
 */

import { WecomApiError } from '../api/types';

export class ErrorHandler {
  static handle(error: any): string {
    if (error instanceof WecomApiError) {
      return this.handleWecomError(error);
    }
    if (error instanceof Error) {
      return `错误: ${error.message}`;
    }
    return `未知错误: ${String(error)}`;
  }

  private static handleWecomError(error: WecomApiError): string {
    const errorMessages: Record<number, string> = {
      40001: '凭证无效,请检查 Bot ID 和 Secret',
      40014: '不合法的 access_token',
      42001: 'access_token 已过期',
      45009: '接口调用超过限制',
      600001: '文档不存在或无权限访问',
      600002: '文档已删除',
      600003: '文档权限不足',
      600004: '文档操作失败',
    };

    return errorMessages[error.code] || error.message;
  }

  static getSuggestion(error: any): string {
    if (error instanceof WecomApiError) {
      if (error.code === 40001) {
        return '建议: 运行 wecom-sheet init 重新配置凭证';
      }
      if (error.code === 600001 || error.code === 600003) {
        return '建议: 确保使用机器人创建的文档,或检查文档权限';
      }
    }
    return '建议: 检查参数是否正确,或联系管理员';
  }
}
