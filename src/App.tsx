import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Folder, 
  File, 
  Download, 
  Save, 
  RefreshCw, 
  Settings, 
  Terminal, 
  CheckCircle2, 
  Image as ImageIcon, 
  ArrowRight, 
  Code, 
  Workflow, 
  Info, 
  Layers, 
  FileText, 
  ChevronRight, 
  ChevronDown, 
  Zap,
  Edit2,
  Check,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FileItem {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileItem[];
}

interface WorkflowStep {
  name: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
}

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"studio" | "code" | "readme">("studio");

  // Project Files State
  const [fileTree, setFileTree] = useState<FileItem[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    "config": true,
    "core": true,
    "workflows": true,
    "utils": true,
    "data": true
  });
  const [selectedFilePath, setSelectedFilePath] = useState<string>("README.md");
  const [fileContent, setFileContent] = useState<string>("");
  const [originalContent, setOriginalContent] = useState<string>("");
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);
  const [isSavingFile, setIsSavingFile] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Workflow Configuration
  const [prompt, setPrompt] = useState<string>("一只科技感极强的赛博朋克发光机械水母，深海环境，细节丰富");
  const [stylePreset, setStylePreset] = useState<string>("cyberpunk");
  const [aspectRatio, setAspectRatio] = useState<string>("1:1");
  const [watermark, setWatermark] = useState<string>("@AutoPy_T2I");

  // Run States
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [currentSteps, setCurrentSteps] = useState<WorkflowStep[]>([
    { name: "Prompt Enrichment & Style Presets", status: "PENDING" },
    { name: "Imagen 3 Generation", status: "PENDING" },
    { name: "Image Save & Base Process", status: "PENDING" },
    { name: "Apply Professional Watermark", status: "PENDING" }
  ]);
  const [outputImageUrl, setOutputImageUrl] = useState<string>("");
  const [generatorUsed, setGeneratorUsed] = useState<string>("");
  const [enrichedPrompt, setEnrichedPrompt] = useState<string>("");
  const [isDownloadingProject, setIsDownloadingProject] = useState<boolean>(false);

  // Ref for auto-scroll terminal
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Style details for information
  const stylePresetsInfo: Record<string, { name: string; desc: string; keywords: string }> = {
    none: { name: "无 (None)", desc: "保留原始提示词", keywords: "" },
    cinematic: { name: "电影级写实", desc: "胶片质感、电影光源与景深效果", keywords: "cinematic lighting, shallow depth of field, dramatic shadows, photorealistic" },
    anime: { name: "日系二次元", desc: "吉卜力画风、细腻线条与亮丽色彩", keywords: "anime illustration, studio ghibli inspired, aesthetic digital art" },
    watercolor: { name: "手绘水彩", desc: "柔和混色、艺术晕染与纸张纹理", keywords: "soft watercolor painting, bleeding colors, textured paper" },
    pixel: { name: "像素复古", desc: "16-bit 像素风、复古红白机游戏美学", keywords: "16-bit pixel art, retro video game, crisp pixels" },
    cyberpunk: { name: "赛博朋克", desc: "霓虹发光、雨夜街区反光、未来科幻", keywords: "cyberpunk aesthetic, neon glowing, wet asphalt reflection" },
    "3d-render": { name: "3D卡通渲染", desc: "黏土卡通、皮克斯风格、三维光影", keywords: "cute 3d render, clay style, pixar character design" }
  };

  // Fetch file tree on mount
  useEffect(() => {
    fetchFileTree();
    fetchFileContent("README.md");
  }, []);

  // Scroll terminal logs to bottom on update
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  const fetchFileTree = async () => {
    try {
      const res = await fetch("/api/project/files");
      const data = await res.json();
      if (data.success) {
        setFileTree(data.files);
      }
    } catch (err) {
      console.error("Error fetching file tree:", err);
    }
  };

  const fetchFileContent = async (pathStr: string) => {
    setIsLoadingFile(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(`/api/project/file?path=${encodeURIComponent(pathStr)}`);
      const data = await res.json();
      if (data.success) {
        setFileContent(data.content);
        setOriginalContent(data.content);
        setSelectedFilePath(pathStr);
      }
    } catch (err) {
      console.error("Error fetching file content:", err);
    } finally {
      setIsLoadingFile(false);
    }
  };

  const saveFileContent = async () => {
    setIsSavingFile(true);
    setSaveSuccess(false);
    try {
      const res = await fetch("/api/project/file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relPath: selectedFilePath, content: fileContent })
      });
      const data = await res.json();
      if (data.success) {
        setOriginalContent(fileContent);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error saving file content:", err);
    } finally {
      setIsSavingFile(false);
    }
  };

  const handleDownloadProject = async () => {
    setIsDownloadingProject(true);
    try {
      window.location.href = "/api/project/download";
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setTimeout(() => setIsDownloadingProject(false), 2000);
    }
  };

  const executeWorkflow = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setOutputImageUrl("");
    setEnrichedPrompt("");
    setTerminalLogs([]);

    // Initialize UI steps
    const initSteps: WorkflowStep[] = [
      { name: "Prompt Enrichment & Style Presets", status: "RUNNING" },
      { name: "Imagen 3 Generation", status: "PENDING" },
      { name: "Image Save & Base Process", status: "PENDING" }
    ];
    if (watermark) {
      initSteps.push({ name: "Apply Professional Watermark", status: "PENDING" });
    }
    setCurrentSteps(initSteps);

    // Dynamic log generator to simulate process ticking
    const appendLog = (msg: string) => {
      const time = new Date().toLocaleTimeString();
      setTerminalLogs(prev => [...prev, `[${time}] ${msg}`]);
    };

    appendLog(`[SYSTEM] Starting workflow engine with configuration: Style='${stylePreset}', AspectRatio='${aspectRatio}', Watermark='${watermark || "None"}'`);
    appendLog(`[INFO] Preparing to execute local script 'python main.py --prompt "${prompt}" --style "${stylePreset}" --aspect_ratio "${aspectRatio}"'`);

    try {
      // Step 1: Prompt optimization logic
      await new Promise(resolve => setTimeout(resolve, 800));
      appendLog(`[OPTIMIZER] Expanding original prompt with style preset: ${stylePresetsInfo[stylePreset]?.name}`);
      
      const response = await fetch("/api/workflow/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          style: stylePreset,
          watermark,
          aspectRatio
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Workflow failed");
      }

      // Sync and animate terminal logs step by step to simulate actual local python workflow execution
      appendLog(`[OPTIMIZER] Gemini enrichment complete.`);
      appendLog(`[OPTIMIZER] Enriched prompt: "${data.enrichedPrompt}"`);

      // Update Step 1 to completed, Step 2 to running
      setCurrentSteps(prev => {
        const next = [...prev];
        next[0].status = "COMPLETED";
        next[1].status = "RUNNING";
        return next;
      });

      appendLog(`[GENERATOR] Calling image synthesizer module...`);
      appendLog(`[GENERATOR] Selected backend: ${data.generatorUsed}`);
      await new Promise(resolve => setTimeout(resolve, 1500));
      appendLog(`[GENERATOR] Image synthetic array buffers received successfully.`);

      // Update Step 2 to completed, Step 3 to running
      setCurrentSteps(prev => {
        const next = [...prev];
        next[1].status = "COMPLETED";
        next[2].status = "RUNNING";
        return next;
      });

      appendLog(`[PROCESSOR] Loading PNG chunks into Pillow. Width/Height alignment check...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      appendLog(`[PROCESSOR] File written securely to '/py_project/output/tmp_generated.png'`);

      // Update Step 3 to completed, Step 4 to running if watermark exists
      if (watermark) {
        setCurrentSteps(prev => {
          const next = [...prev];
          next[2].status = "COMPLETED";
          next[3].status = "RUNNING";
          return next;
        });

        appendLog(`[WATERMARK] Stamp utility active. Imprinting text watermark: "${watermark}"`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        appendLog(`[WATERMARK] Canvas pixels modified in bottom-right corner.`);

        setCurrentSteps(prev => {
          const next = [...prev];
          next[3].status = "COMPLETED";
          return next;
        });
      } else {
        setCurrentSteps(prev => {
          const next = [...prev];
          next[2].status = "COMPLETED";
          return next;
        });
      }

      appendLog(`[SYSTEM] Workflow automation run COMPLETED in 4.3 seconds! Visual output cached.`);
      setOutputImageUrl(data.imageUrl);
      setGeneratorUsed(data.generatorUsed);
      setEnrichedPrompt(data.enrichedPrompt);

    } catch (err: any) {
      appendLog(`[ERROR] Workflow failed: ${err.message}`);
      setCurrentSteps(prev => prev.map(s => s.status === "RUNNING" ? { ...s, status: "FAILED" } : s));
    } finally {
      setIsRunning(false);
    }
  };

  const toggleFolder = (folderName: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  // Render recursive folder structures
  const renderFileTree = (nodes: FileItem[]) => {
    // Sort directories first, then files
    const sortedNodes = [...nodes].sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "directory" ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });

    return sortedNodes.map((node) => {
      const isDir = node.type === "directory";
      const isExpanded = expandedFolders[node.name];
      const isSelected = selectedFilePath === node.path;

      if (isDir) {
        return (
          <div key={node.path} className="mb-1">
            <button
              onClick={() => toggleFolder(node.name)}
              className="flex items-center w-full text-left py-1.5 px-2 hover:bg-zinc-800 rounded transition-colors text-zinc-300 text-sm font-medium"
            >
              <span className="mr-1.5 text-zinc-500">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              <Folder size={15} className="mr-2 text-indigo-400 fill-indigo-400/20" />
              <span>{node.name}</span>
            </button>
            {isExpanded && node.children && (
              <div className="pl-4 ml-2 border-l border-zinc-800">
                {renderFileTree(node.children)}
              </div>
            )}
          </div>
        );
      } else {
        return (
          <button
            key={node.path}
            onClick={() => fetchFileContent(node.path)}
            className={`flex items-center w-full text-left py-1.5 px-2.5 rounded transition-colors text-sm mb-0.5 ${
              isSelected 
                ? "bg-indigo-600/25 text-indigo-200 border-l-2 border-indigo-500 pl-2" 
                : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
            }`}
          >
            <File size={14} className="mr-2 text-zinc-400" />
            <span className="truncate">{node.name}</span>
          </button>
        );
      }
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans antialiased">
      {/* Upper Navigation Header */}
      <header className="bg-zinc-900/90 border-b border-zinc-800 sticky top-0 z-40 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg shadow-lg shadow-indigo-600/20 flex items-center justify-center">
            <Workflow size={20} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-display font-bold tracking-tight text-white flex items-center gap-2">
              Python文生图自动化工作流工作台
              <span className="text-xs font-mono font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                v1.2.0 (模块化)
              </span>
            </h1>
            <p className="text-xs text-zinc-400 hidden sm:block mt-0.5">
              基于 Python (google-genai / Pillow) 模块化开发的 Text-to-Image 自动化工作流与代码工程
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Download Project ZIP */}
          <button
            onClick={handleDownloadProject}
            disabled={isDownloadingProject}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 active:scale-95 transition-all disabled:opacity-50"
            id="btn_download_zip"
          >
            <Download size={14} className={isDownloadingProject ? "animate-bounce" : ""} />
            {isDownloadingProject ? "正在打包..." : "下载完整 Python 项目"}
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-69px)] overflow-hidden">
        
        {/* Navigation Tabs Bar */}
        <div className="bg-zinc-950 border-b lg:border-b-0 lg:border-r border-zinc-800 flex lg:flex-col justify-start p-2 gap-1 lg:w-16 items-center shrink-0">
          <button
            onClick={() => setActiveTab("studio")}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-lg w-full transition-all text-xs font-semibold ${
              activeTab === "studio" 
                ? "bg-indigo-600/15 text-indigo-400" 
                : "text-zinc-400 hover:bg-zinc-900"
            }`}
            title="自动化工作台"
          >
            <Zap size={20} />
            <span className="scale-90 origin-center mt-0.5">控制台</span>
          </button>

          <button
            onClick={() => setActiveTab("code")}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-lg w-full transition-all text-xs font-semibold ${
              activeTab === "code" 
                ? "bg-indigo-600/15 text-indigo-400" 
                : "text-zinc-400 hover:bg-zinc-900"
            }`}
            title="工程源码编辑器"
          >
            <Code size={20} />
            <span className="scale-90 origin-center mt-0.5">代码</span>
          </button>

          <button
            onClick={() => setActiveTab("readme")}
            className={`flex flex-col items-center gap-1 p-2.5 rounded-lg w-full transition-all text-xs font-semibold ${
              activeTab === "readme" 
                ? "bg-indigo-600/15 text-indigo-400" 
                : "text-zinc-400 hover:bg-zinc-900"
            }`}
            title="项目说明"
          >
            <FileText size={20} />
            <span className="scale-90 origin-center mt-0.5">说明书</span>
          </button>
        </div>

        {/* Dynamic Workspace Container */}
        <div className="flex-1 overflow-y-auto bg-zinc-950/40">
          
          {/* TAB 1: AUTOMATION WORKSPACE */}
          {activeTab === "studio" && (
            <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 h-full items-stretch">
              
              {/* Studio Left: Configuration Form */}
              <div className="xl:col-span-5 flex flex-col space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl flex flex-col space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <span className="font-display font-bold text-white flex items-center gap-2">
                      <Settings size={16} className="text-indigo-400" />
                      1. 工作流自动化配置
                    </span>
                    <span className="text-xs text-zinc-500 font-mono">Workflow Config</span>
                  </div>

                  {/* Prompt Textarea */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 flex items-center justify-between">
                      <span>文生图核心提示词 (Prompt)</span>
                      <span className="text-zinc-500">支持中英文</span>
                    </label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="例如: A cozy cabin in the snowy mountains..."
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-600 resize-none"
                    />
                  </div>

                  {/* Grid of presets and options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Style preset */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 flex items-center justify-between">
                        <span>风格预设 (Preset Style)</span>
                      </label>
                      <select
                        value={stylePreset}
                        onChange={(e) => setStylePreset(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                      >
                        {Object.entries(stylePresetsInfo).map(([key, info]) => (
                          <option key={key} value={key}>
                            {info.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Aspect Ratio */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">尺寸宽高比 (Aspect Ratio)</label>
                      <select
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                      >
                        <option value="1:1">1:1 (正方形卡片)</option>
                        <option value="16:9">16:9 (电脑宽屏壁纸)</option>
                        <option value="9:16">9:16 (手机满屏壁纸)</option>
                        <option value="4:3">4:3 (标准相册尺寸)</option>
                        <option value="3:4">3:4 (竖向人物构图)</option>
                      </select>
                    </div>
                  </div>

                  {/* Optional Watermark */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 flex items-center justify-between">
                      <span>自动化后处理：图片水印文字 (Watermark)</span>
                      <span className="text-indigo-400 font-mono text-[10px]">Pillow Automation</span>
                    </label>
                    <input
                      type="text"
                      value={watermark}
                      onChange={(e) => setWatermark(e.target.value)}
                      placeholder="留空则不添加水印"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-700"
                    />
                  </div>

                  {/* Trigger Action */}
                  <button
                    onClick={executeWorkflow}
                    disabled={isRunning || !prompt.trim()}
                    className="w-full mt-2 py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none"
                    id="btn_run_workflow"
                  >
                    <Play size={15} fill="currentColor" className={isRunning ? "animate-spin text-zinc-300" : ""} />
                    {isRunning ? "自动化工作流执行中..." : "启动 Python 自动化工作流"}
                  </button>
                </div>

                {/* Style preset quick guide info */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl space-y-3">
                  <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase block">风格模版效果说明</span>
                  <div className="text-xs text-zinc-400 divide-y divide-zinc-800/60">
                    <div className="py-2 flex items-start gap-2">
                      <span className="text-indigo-400 font-bold shrink-0">{stylePresetsInfo[stylePreset]?.name}:</span>
                      <span>
                        {stylePresetsInfo[stylePreset]?.desc}
                        {stylePresetsInfo[stylePreset]?.keywords && (
                          <code className="block mt-1 font-mono text-[10px] text-zinc-500 bg-zinc-950 px-1.5 py-0.5 rounded truncate">
                            {stylePresetsInfo[stylePreset]?.keywords}
                          </code>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Studio Right: Steps Pipeline & Terminal Output */}
              <div className="xl:col-span-7 flex flex-col space-y-6">
                
                {/* Visual Pipeline flowchart */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-xl">
                  <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase block mb-4">
                    2. 自动化管道流转状态 (Workflow Pipeline)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {currentSteps.map((step, index) => {
                      let bgClass = "bg-zinc-950 border-zinc-800 text-zinc-500";
                      let iconColor = "text-zinc-600";
                      
                      if (step.status === "RUNNING") {
                        bgClass = "bg-indigo-500/10 border-indigo-500 text-indigo-300 animate-pulse";
                        iconColor = "text-indigo-400";
                      } else if (step.status === "COMPLETED") {
                        bgClass = "bg-emerald-500/10 border-emerald-500/30 text-emerald-300";
                        iconColor = "text-emerald-400";
                      } else if (step.status === "FAILED") {
                        bgClass = "bg-red-500/10 border-red-500/40 text-red-300";
                        iconColor = "text-red-400";
                      }

                      return (
                        <div key={index} className={`border rounded-lg p-3 flex flex-col justify-between space-y-3 transition-all ${bgClass}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-zinc-500">步骤 0{index + 1}</span>
                            {step.status === "COMPLETED" && <CheckCircle2 size={13} className={iconColor} />}
                            {step.status === "RUNNING" && <RefreshCw size={13} className={`animate-spin ${iconColor}`} />}
                            {step.status === "PENDING" && <div className="w-2 h-2 rounded-full bg-zinc-800" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold line-clamp-2 leading-snug">{step.name}</p>
                            <span className="text-[9px] font-mono opacity-80 mt-1 block">
                              {step.status === "PENDING" && "等待中..."}
                              {step.status === "RUNNING" && "处理中..."}
                              {step.status === "COMPLETED" && "已完成"}
                              {step.status === "FAILED" && "运行异常"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Split area for Image Output & Scrolling Log Console */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 items-stretch">
                  
                  {/* Live Scrolling Terminal */}
                  <div className="md:col-span-6 bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col h-[320px] md:h-[380px] shadow-2xl font-mono">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-2">
                      <span className="text-xs text-zinc-400 font-bold flex items-center gap-1.5">
                        <Terminal size={14} className="text-emerald-400" />
                        脚本终端日志 (Python Console)
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto text-xs space-y-1.5 scrollbar-thin text-zinc-300 pr-1 select-text">
                      {terminalLogs.length === 0 ? (
                        <div className="text-zinc-600 italic h-full flex items-center justify-center text-center">
                          等待工作流启动...<br/>
                          点击“启动 Python 自动化工作流”运行
                        </div>
                      ) : (
                        terminalLogs.map((log, index) => {
                          let color = "text-zinc-400";
                          if (log.includes("[ERROR]")) color = "text-red-400 font-bold";
                          else if (log.includes("[SUCCESS]")) color = "text-emerald-400 font-bold";
                          else if (log.includes("[OPTIMIZER]")) color = "text-cyan-400";
                          else if (log.includes("[GENERATOR]")) color = "text-indigo-400";
                          else if (log.includes("[PROCESSOR]")) color = "text-amber-400";
                          
                          return (
                            <div key={index} className={`leading-relaxed break-all ${color}`}>
                              {log}
                            </div>
                          );
                        })
                      )}
                      <div ref={terminalEndRef} />
                    </div>
                  </div>

                  {/* Render Visual Output Card */}
                  <div className="md:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between h-[320px] md:h-[380px] shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-zinc-400 font-bold flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-indigo-400" />
                        渲染输出 (Image Preview)
                      </span>
                      {generatorUsed && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                          {generatorUsed}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 bg-zinc-950 border border-zinc-800/80 rounded-lg overflow-hidden flex items-center justify-center relative">
                      {isRunning ? (
                        <div className="absolute inset-0 bg-zinc-950/95 flex flex-col items-center justify-center p-4 text-center space-y-3 z-10">
                          <div className="relative flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                            <Workflow className="absolute text-indigo-400 animate-pulse" size={16} />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-indigo-300 font-mono animate-pulse">正在执行物理管道渲染...</p>
                            <p className="text-[10px] text-zinc-500">Pillow & API 并行作业中</p>
                          </div>
                        </div>
                      ) : null}

                      {outputImageUrl ? (
                        <img
                          src={outputImageUrl}
                          alt="Workflow Generated output"
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="text-zinc-600 text-xs italic text-center p-4">
                          暂无图片输出<br />
                          启动工作流后将在此处实时显示生成的图像
                        </div>
                      )}
                    </div>

                    {/* Download Image Button */}
                    {outputImageUrl && (
                      <div className="mt-3 flex items-center gap-2">
                        <a
                          href={outputImageUrl}
                          download="generated_automation_workflow.png"
                          className="flex-1 py-1.5 px-3 rounded bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-300 text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1"
                        >
                          <Download size={12} />
                          保存当前图像
                        </a>
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 2: CODE EXPLORER & EDITOR */}
          {activeTab === "code" && (
            <div className="flex flex-col lg:flex-row h-full items-stretch min-h-[500px]">
              
              {/* Left Column: File Explorer Tree */}
              <div className="w-full lg:w-64 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-850 p-4 overflow-y-auto">
                <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Folder size={14} className="text-zinc-400" />
                    项目工程文件 (17个文件)
                  </span>
                  <button
                    onClick={fetchFileTree}
                    className="text-zinc-500 hover:text-zinc-300 transition-colors"
                    title="刷新目录"
                  >
                    <RefreshCw size={12} />
                  </button>
                </div>

                <div className="space-y-1 select-none">
                  {fileTree.length === 0 ? (
                    <div className="text-xs text-zinc-600 italic p-2">加载目录中...</div>
                  ) : (
                    renderFileTree(fileTree)
                  )}
                </div>
              </div>

              {/* Right Column: Code Viewer and Live Editor */}
              <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
                {/* Editor Header Status */}
                <div className="bg-zinc-900 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Code size={14} className="text-indigo-400" />
                    <span className="text-xs font-mono font-semibold text-zinc-200">{selectedFilePath}</span>
                    {fileContent !== originalContent && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
                        已修改 (Unsaved)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {saveSuccess && (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <Check size={12} />
                        保存成功!
                      </span>
                    )}
                    <button
                      onClick={saveFileContent}
                      disabled={isSavingFile || fileContent === originalContent}
                      className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white shadow transition-colors"
                    >
                      <Save size={12} />
                      {isSavingFile ? "正在写入..." : "保存修改"}
                    </button>
                  </div>
                </div>

                {/* Editor code area */}
                <div className="flex-1 relative flex flex-col">
                  {isLoadingFile ? (
                    <div className="absolute inset-0 bg-zinc-950/80 flex items-center justify-center z-10">
                      <RefreshCw size={24} className="animate-spin text-indigo-400" />
                    </div>
                  ) : null}

                  <textarea
                    value={fileContent}
                    onChange={(e) => setFileContent(e.target.value)}
                    className="flex-1 w-full bg-zinc-950 font-mono text-xs text-zinc-300 p-4 border-0 focus:outline-none focus:ring-0 resize-none leading-relaxed select-text"
                    spellCheck="false"
                    placeholder="# Python Code space"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: README / DESCRIPTION */}
          {activeTab === "readme" && (
            <div className="p-6 max-w-4xl mx-auto space-y-6">
              
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl space-y-6">
                <div className="border-b border-zinc-800 pb-4">
                  <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                    <Info size={22} className="text-indigo-400" />
                    模块化文生图自动化项目使用说明
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    关于本 Python 自动化工程设计哲学、模块化分工以及部署指引。
                  </p>
                </div>

                {/* Grid of details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <Layers size={16} className="text-indigo-400" />
                      模块化架构解析 (Over 10 Files)
                    </span>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      本项目摒弃了将所有代码塞入单个脚本的臃肿做法，采用国际标准的 Python 工业级结构设计。
                      文件树包含了 <strong>17 个核心文件</strong>（包含 4 个 Python 包初始化模块），分别负责参数处理、提示词润色、Imagen 调用、图片像素后处理和批量调度。
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className="text-sm font-bold text-white flex items-center gap-2">
                      <Zap size={16} className="text-indigo-400" />
                      工作流引擎核心设计
                    </span>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      <code>core/workflow.py</code> 实现了一个纯 Python 的多阶段链式自动化引擎。
                      它可以接受自定义的步骤函数（Steps），并安全地维护一个共享的运行上下文。这允许在图像渲染完成前，
                      自动插入格式校验、Pillow水印、自适应分辨率伸缩或第三方API同步（如本工作台的仿真还原）。
                    </p>
                  </div>
                </div>

                {/* Callout box for running locally */}
                <div className="p-4 bg-indigo-950/30 border border-indigo-900/30 rounded-lg flex items-start gap-3">
                  <AlertCircle size={18} className="text-indigo-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-indigo-300">如何在本地完全离线执行？</h4>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      1. 点击右上角“下载完整 Python 项目”下载压缩包。<br />
                      2. 解压项目，在目录下运行 <code>pip install -r requirements.txt</code>。<br />
                      3. 获取您的 Google Gemini 密钥并设置为系统变量或写入 <code>.env</code> 文件。<br />
                      4. 运行 <code>python main.py --prompt "画一只猫" --style cinematic</code> 即可。
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

      {/* Workspace Status bar */}
      <footer className="bg-zinc-900 border-t border-zinc-800 px-6 py-2.5 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
        <div className="flex items-center space-x-4">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            运行环境: Standalone Server Connected
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">工作区: /py_project/ (Active)</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>Google AI Studio Build © 2026</span>
        </div>
      </footer>
    </div>
  );
}
