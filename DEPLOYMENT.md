# 部署说明

## Vercel 部署环境变量配置

在部署到 Vercel 之前，需要在 Vercel 项目设置中配置以下环境变量：

### 必需的环境变量

1. **OPENAI_API_KEY**
   - 描述：OpenAI API 密钥
   - 获取方式：访问 https://platform.openai.com/api-keys
   - 在 Vercel 中的配置位置：项目设置 → Environment Variables

### 配置步骤

1. 登录 Vercel 账户
2. 找到你的项目
3. 点击项目进入详情页
4. 点击 "Settings" 标签
5. 在左侧菜单中找到 "Environment Variables"
6. 点击 "Add New" 按钮
7. 填写以下信息：
   - **Name**: `OPENAI_API_KEY`
   - **Value**: 你的 OpenAI API key
   - **Environment**: 选择 Production, Preview, Development（建议全选）
8. 点击 "Save" 保存

### 验证配置

配置完成后，重新部署项目。如果配置正确，API 应该能够正常工作。

### 常见问题

**错误信息**: "OpenAI or Azure OpenAI API key not found"

**解决方案**:

1. 检查 Vercel 环境变量是否正确配置
2. 确保环境变量名称完全匹配：`OPENAI_API_KEY`
3. 确保选择了正确的环境（Production/Preview/Development）
4. 重新部署项目

### 安全注意事项

- 永远不要将真实的 API key 提交到 Git 仓库
- 使用环境变量来存储敏感信息
- 定期轮换 API key
- 监控 API 使用情况
