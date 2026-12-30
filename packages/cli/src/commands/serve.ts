/**
 * mockplus-mcp serve 命令
 * 启动 MCP Server (通过 @magina000/mockplus-mcp-server 依赖启动)
 */

import { readConfig } from '../utils/config-file.js';
import { startServer, VERSION as SERVER_VERSION } from '@magina000/mockplus-mcp-server';

export async function serveCommand(): Promise<void> {
  const config = readConfig();

  const banner = (msg: string) => console.error(msg);

  banner(`🔌 启动 Mockplus MCP Server v${SERVER_VERSION}...`);
  banner(`   数据源: HTTP API (app.mockplus.cn)`);
  banner(`   框架: ${config.codeGen.framework}`);
  banner(`   样式: ${config.codeGen.styleLibrary}`);
  banner('');

  if (process.env.MOCKPLUS_USERNAME && process.env.MOCKPLUS_PASSWORD) {
    banner('✅ 已检测到 MOCKPLUS_USERNAME / MOCKPLUS_PASSWORD');
  } else {
    banner('💡 提示: 未完整设置 MOCKPLUS_USERNAME / MOCKPLUS_PASSWORD');
    banner('   MOCKPLUS_USERNAME=你的摹客账号');
    banner('   MOCKPLUS_PASSWORD=你的摹客密码');
    banner('');
  }

  try {
    await startServer();
  } catch (err) {
    console.error('\n❌ 启动失败:', (err as Error).message);
    process.exit(1);
  }
}
