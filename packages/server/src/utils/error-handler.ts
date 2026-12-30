/**
 * 统一错误处理
 */

import { logger } from './logger.js';

/** Mockplus MCP 自定义错误 */
export class MockplusMCPError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'MockplusMCPError';
  }
}

/** API 调用错误 */
export class MockplusError extends MockplusMCPError {
  constructor(message: string, code: string = 'API_ERROR') {
    super(message, code);
    this.name = 'MockplusError';
  }
}

/** 账号未配置错误 */
export class CredentialsNotConfiguredError extends MockplusMCPError {
  constructor() {
    super(
      '账号未配置。请设置环境变量：\n' +
        '  MOCKPLUS_USERNAME=摹客账号（邮箱或手机号）\n' +
        '  MOCKPLUS_PASSWORD=摹客密码\n',
      'CREDENTIALS_NOT_CONFIGURED'
    );
    this.name = 'CredentialsNotConfiguredError';
  }
}

/** URL 无效错误 */
export class InvalidUrlError extends MockplusMCPError {
  constructor(url: string) {
    super(
      `无效的摹客 URL: ${url}\n` +
        '请提供 app.mockplus.cn 开头的设计稿链接\n' +
        '格式: https://app.mockplus.cn/app/{APP_ID}/develop/design/{PAGE_ID}',
      'INVALID_URL'
    );
    this.name = 'InvalidUrlError';
  }
}

/** 将错误转为用户友好的 MCP Tool 返回内容 */
export function formatErrorForMcp(err: unknown): { content: Array<{ type: 'text'; text: string }> } {
  if (err instanceof MockplusMCPError) {
    logger.error(`[${err.code}] ${err.message}`);
    return {
      content: [{ type: 'text', text: `错误 [${err.code}]: ${err.message}` }],
    };
  }

  logger.error('未知错误:', err);
  const message = err instanceof Error ? err.message : String(err);
  return {
    content: [{ type: 'text', text: `未知错误: ${message}` }],
  };
}
