#!/usr/bin/env node
/**
 * mockplus-mcp CLI 入口
 * 摹客 MCP Server 命令行工具
 */

import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { serveCommand } from './commands/serve.js';
import { configShowCommand, configSetCommand } from './commands/config.js';
import { loginStatusCommand, loginTestCommand, loginClearCommand, loginGuideCommand } from './commands/login.js';
import { registerToolCommand } from './commands/tool.js';
import { getCliVersion } from './utils/version.js';

const program = new Command();

program
  .name('mockplus-mcp')
  .description('摹客 MCP Server - 将摹客设计数据接入 AI 编码助手')
  .version(getCliVersion());

program
  .command('init')
  .description('初始化项目配置 (.mockplus-mcp.json)')
  .action(() => {
    initCommand();
  });

program
  .command('serve')
  .description('启动 MCP Server (供 AI 客户端调用)')
  .action(() => {
    serveCommand();
  });

const configCmd = program
  .command('config')
  .description('管理配置文件');

configCmd
  .command('show')
  .description('显示当前配置')
  .action(() => {
    configShowCommand();
  });

configCmd
  .command('set')
  .description('设置配置项')
  .argument('<key>', '配置键（支持点号路径，如 codeGen.framework）')
  .argument('<value>', '配置值')
  .action((key, value) => {
    configSetCommand(key, value);
  });

const loginCmd = program
  .command('login')
  .description('管理摹客账号登录（读取 MOCKPLUS_USERNAME / MOCKPLUS_PASSWORD）');

loginCmd
  .command('status')
  .description('检查账号环境变量和会话缓存状态')
  .action(() => {
    loginStatusCommand();
  });

loginCmd
  .command('test')
  .description('使用环境变量账号登录并验证联通')
  .action(() => {
    loginTestCommand();
  });

loginCmd
  .command('clear')
  .description('清除本地会话缓存')
  .action(() => {
    loginClearCommand();
  });

loginCmd
  .command('guide')
  .description('显示账号登录配置指南')
  .action(() => {
    loginGuideCommand();
  });

registerToolCommand(program);

program.parse();
