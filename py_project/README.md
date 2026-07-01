# Python 文生图自动化工作流项目 (Python T2I Automated Workflow)

这是一个模块化、高度可扩展的 Python 自动化文生图工作流系统。项目包含了自动化执行、提示词优化、风格预设、图片后处理（如水印和缩放）以及批量生成等完整功能。

## 📁 项目结构 (Project Structure)
本项目的模块化结构如下，包含 10 个以上文件：
- `main.py` - 项目统一入口，支持命令行交互和自动化工作流调用。
- `requirements.txt` - Python 依赖包。
- `config/`
  - `__init__.py`
  - `settings.py` - 全局配置（如路径、默认分辨率、重试机制、API 密钥加载）。
  - `styles.py` - 内置丰富的画风预设模版。
- `core/`
  - `__init__.py`
  - `generator.py` - 核心生成器类，封装了 Google GenAI 客户端（Image & Text）。
  - `workflow.py` - 工作流引擎核心，控制步骤的顺序和状态流转。
  - `processor.py` - 图片处理器，使用 Pillow 进行分辨率调整和最终输出格式化。
- `workflows/`
  - `__init__.py`
  - `basic_flow.py` - 基础工作流：单张优化生成 -> 基础后处理。
  - `batch_flow.py` - 批量工作流：读取文本列表 -> 批量并行生成 -> 自动归档。
- `utils/`
  - `__init__.py`
  - `helpers.py` - 工具函数（日志记录、文件名清理、环境检查等）。
  - `watermark.py` - 水印添加工具。
- `data/`
  - `batch_prompts.txt` - 批量生成的输入提示词文件。

## 🚀 快速开始 (Quick Start)

### 1. 安装依赖 (Install Dependencies)
使用 pip 安装项目所需依赖：
```bash
pip install -r requirements.txt
```

### 2. 配置环境变量 (Configure Environment)
在项目根目录创建 `.env` 文件，并填写您的 Gemini API 密钥：
```env
GEMINI_API_KEY="您的Gemini_API密钥"
```

### 3. 运行自动化工作流 (Run Workflows)

#### 运行基础自动化生成 (优化提示词 -> 自动渲染 -> 自动添加水印 -> 保存)：
```bash
python main.py --prompt "一头穿西装的熊猫在星巴克喝咖啡" --style "cinematic" --watermark "@PandaAI"
```

#### 运行批量自动化工作流：
编辑 `data/batch_prompts.txt`，添加多行提示词，然后运行：
```bash
python main.py --mode batch --input data/batch_prompts.txt --style "anime"
```
