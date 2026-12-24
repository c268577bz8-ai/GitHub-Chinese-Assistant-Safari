# GitHub 中文助手 · Safari 临时测试版 1.1.0

GitHub 中文助手是一款用于 Safari 的 GitHub 界面汉化扩展。它使用本地词典将常见界面文字原位显示为中文，部分按钮和链接可悬停查看英文。

覆盖仓库、Issues、Pull requests、Actions、设置、搜索、通知、Gist 和 Copilot 等常见界面。当前为 1.1.0 临时测试版。

[下载 Safari 临时测试包](downloads/GitHub-Chinese-Assistant-Safari-Test-v1.1.0.zip)

## 不用 Xcode，直接在 Mac 上测试

需要 macOS 上的 Safari 18.4 或更高版本（较老版本可能没有此入口）。

先停用旧版本，避免两个版本同时修改页面。

1. 在 Safari 菜单中打开 **Safari → 设置 → 高级**，开启“显示网页开发者功能”（Show features for web developers）。
2. 在 Safari 设置中选择 **开发者**（Developer），点击 **添加临时扩展…**（Add Temporary Extension…）。如果需要认证，请按 Safari 的提示确认。只加载你信任的这个插件，不要加载来源未知的未签名扩展。
3. 选择 `GitHub-Chinese-Assistant-Safari-Test-v1.1.0.zip`；如果 Safari 不接受 ZIP，解压后选择直接包含 `manifest.json` 的文件夹。
4. 在设置的“扩展”中启用 GitHub 中文助手；只允许访问 `github.com` 和你确实需要的 `gist.github.com`。
5. 打开或刷新 GitHub 页面：试试 Issues、Pull requests、Settings、Copilot 等界面。点 Safari 工具栏的插件图标可以暂停或恢复翻译。

临时扩展仅用于开发测试，退出 Safari 或 24 小时后会被移除。再次测试时重新加载 ZIP 即可。永久安装依然需要另行打包及签名流程。

Apple 官方说明：https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension

## 1.1.0 使用说明

- 中文在原位置显示，按钮内不再追加第二行。部分按钮和链接悬停半秒可查看英文。已有网页提示的控件优先保留页面提示。关闭工具栏开关可恢复原文。
- 本地词典包含 932 条记录，覆盖仓库、问题、合并请求、工作流、设置、搜索、通知、Gist 和 Copilot 等常用界面。支持部分带数量和时间的文字、搜索框提示、动态加载控件。
- 仅申请原有的本地存储和两个站点的访问权限，不调用在线翻译服务。尽量避开代码、文件名、Markdown 正文、评论和用户输入。遇到误译或操作异常可暂停翻译并刷新页面。
- 已在 macOS WKWebView 上用模拟控件和五份公开页面静态快照检查翻译与恢复。未在 Safari 中安装或验证登录态页面。词典外文案、部分拆分文本和特殊控件可能仍显示英文，少数固定宽度控件仍可能截断。

## 文件结构

| 路径 | 用途 |
| --- | --- |
| `downloads/` | Safari 临时测试包 |
| `manifest.json` | 扩展清单，与 `src/` 保持同级 |
| `src/content/` | 页面内容脚本 |
| `src/popup/` | 插件弹窗 |
| `src/translation/` | 翻译相关文件 |
| `README.md` | 项目介绍和使用说明 |
