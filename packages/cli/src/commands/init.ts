/**
 * mockplus-mcp init 命令
 * 初始化项目配置
 */

import { getDefaultConfig, writeConfig, generateMCPClientConfig, readConfig } from '../utils/config-file.js';
import * as fs from 'fs';
import * as path from 'path';

export function initCommand(projectDir: string = process.cwd()): void {
  console.log('🚀 初始化 Mockplus MCP 项目配置...\n');

  const configPath = path.join(projectDir, '.mockplus-mcp.json');
  if (fs.existsSync(configPath)) {
    console.log('⚠️  .mockplus-mcp.json 已存在，当前配置:');
    const existing = readConfig(projectDir);
    console.log(JSON.stringify(existing, null, 2));
    console.log('\n如需重新生成，请删除现有文件后重试。');
    return;
  }

  const config = getDefaultConfig();
  writeConfig(config, projectDir);

  console.log('\n📋 当前配置:');
  console.log(`   框架:        ${config.codeGen.framework}`);
  console.log(`   样式方案:     ${config.codeGen.styleLibrary}`);
  console.log(`   TypeScript:  ${config.codeGen.typescript}`);
  console.log(`   图片格式:     ${config.output.imageFormat}`);
  console.log(`   图片倍率:     ${config.output.imageScale}x`);

  console.log('\n📎 MCP 客户端配置示例:\n');
  console.log(generateMCPClientConfig());

  console.log('\n🔑 下一步: 配置摹客账号（首次使用必须）');
  console.log('   MOCKPLUS_USERNAME=邮箱或手机号');
  console.log('   MOCKPLUS_PASSWORD=登录密码');
  console.log('');
  console.log('   验证联通: mockplus-mcp login test');

  console.log('\n✨ 初始化完成！运行 `mockplus-mcp serve` 启动服务。');
}
