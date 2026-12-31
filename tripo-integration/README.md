# Tripo AI 接入

本项目使用 Tripo API v3，API Key 只从环境变量读取。

## 配置

设置环境变量：

`TRIPO_API_KEY=tsk_your_api_key`

全球站地址：`https://openapi.tripo3d.ai/v3`

中国站地址：`https://openapi.tripo3d.com/v3`

## 设计工作流

室内设计 Skill 使用 Tripo 生成家具、灯具、装饰构件和软装资产。生成的模型应先独立检查比例、原点、拓扑和材质，再导入 SketchUp 主模型。

不要将 API Key 写入浏览器代码、SketchUp Ruby 文件或 GitHub 仓库。
