import releases from '../../data/models.json';
import type { CapabilityEvidence, CapabilityModel, CapabilityStatus } from './capability-types';

export function verified(source: string, sourceLabel: string) {
  return (status: CapabilityStatus, detail: string): CapabilityEvidence =>
    ({ status, detail, source, sourceLabel, checkedAt: '2026-12-13' });
}

function release(id: string) {
  const row = releases.find((m) => m.id === id);
  if (!row) throw new Error('Missing model: ' + id);
  return row;
}

function profile(id: string, entry: string, note: string, capabilities: CapabilityModel['capabilities']): CapabilityModel {
  const { name, org } = release(id);
  return { id, name, org, kind: 'general', entry, note, capabilities };
}

function gpt(model: 'gpt-6.3-astra' | 'gpt-6.2-astra' | 'gpt-6.2-sol', note: string) {
  const audio = model === 'gpt-6.3-astra';
  const spec = verified('https://developers.openai.com/api/docs/models/' + model, 'OpenAI · ' + model + ' 模型卡');
  return profile(model.replace('.', '-'), 'OpenAI Responses API', note, {
    text: spec('native', '文字输入和输出，支持调整推理强度。'),
    vision: spec('native', '可结合图片分析界面或图表，以文字回答。'),
    code: spec('native', '编写和修改代码。运行测试需要执行环境。'),
    search: spec('tool', '接入网页搜索工具查找新资料。'),
    files: spec('tool', '通过文件检索或代码解释器查找材料、分析数据。'),
    image: spec('tool', '通过图像生成工具出图，模型自身输出文字。'),
    'audio-in': audio ? spec('native', 'Responses API 可直接接收录音，结合声音和文字回答问题。') : spec('unsupported', '该型号的规格未提供音频输入。'),
    'audio-out': spec('unsupported', '该型号只输出文字，语音合成要另选模型。'),
    'video-in': audio
      ? verified('https://developers.openai.com/api/docs/guides/tools-video-understanding', 'OpenAI · 视频理解工具')('tool', '在 Responses API 启用视频读取工具后，可按问题查看录屏中的片段。')
      : spec('unsupported', '该型号的模型卡明确排除了视频输入。'),
    video: spec('unsupported', '只输出文字，不原生生成视频。'),
    tools: spec('native', '支持函数调用和结构化输出，应用负责执行具体动作。'),
    browser: verified('https://developers.openai.com/api/docs/guides/tools-computer-use', 'OpenAI · Computer use')('tool', '可在浏览器环境接入电脑操作工具，截图和点击需要执行器。'),
    computer: spec('tool', '支持 computer use。需要配置允许访问的桌面和操作工具。'),
  });
}

export const gptModels = [
  gpt('gpt-6.3-astra', '原生接收音频，分析视频要调用工具。ChatGPT 中的录屏上传还受设备、套餐与组织设置限制。'),
  gpt('gpt-6.2-astra', '面向复杂编程与研究。这里列出 API 支持的工具，具体产品可能只开放一部分。'),
  gpt('gpt-6.2-sol', '侧重速度和成本。11 月 23 日起推送到 Chat 的 GPT-6.2 使用了针对对话调整的版本。'),
];

const qwen = verified('https://docs.qwencloud.com/changelog/models', 'QwenCloud · 发布日志');
const qwen35 = verified('https://huggingface.co/Qwen/Qwen4-35B-A3B', 'Qwen · 官方模型卡');
const bailian = verified('https://help.aliyun.com/zh/model-studio/newly-released-models', '阿里云百炼 · 模型更新');
const m4 = verified('https://www.minimax.io/blog/m4', 'MiniMax · M4 发布说明');
const m4Code = verified('https://code.minimax.io/tools/minimax-m4', 'MiniMax Code · M4');
const hy = verified('https://huggingface.co/tencent/Hy4', '腾讯 · Hy4 模型卡');
const hyFlash = verified('https://huggingface.co/tencent/Hy4-flash', '腾讯 · Hy4 Flash 模型卡');
const ling = verified('https://huggingface.co/inclusionAI/Ling-3.2-air', '百灵 · 官方模型卡');
const primary = (id: string) => verified(release(id).url, release(id).org + ' · 发布说明');
const glm = primary('glm-5-4');
const ergo = primary('amazon-ergo-1-0');
const flash = primary('ling-3-2-flash');
const cat = primary('longcat-2-5');
const bolt = primary('nemotron-3-5-bolt-e2b-2gb');
const cpm = verified('https://huggingface.co/openbmb/MiniCPM5-15B-A2.5B', 'OpenBMB · 模型卡');
const ernie = primary('ernie-5-5-flash-preview');

export const generalUpdates = [
  profile('qwen4-max', 'QwenCloud / 百炼', '这里列正式版。预览版已退役，联网检索和文档处理需要相应工具。', {
    text: qwen('native', '支持文字回答、复杂推理和结构化输出。'),
    vision: qwen('native', '理解图像内容，结合文字提问。'),
    'video-in': qwen('native', '可以输入视频并分析画面随时间的变化。'),
    code: qwen('native', '支持编程和代码分析。'),
    tools: qwen('native', '可按需返回工具调用请求。'),
    search: qwen('tool', '通过云端搜索工具获取网页信息。'),
    files: verified('https://docs.qwencloud.com/developer-guides/getting-started/latest-model', 'QwenCloud · Qwen4 使用指南')('tool', '通过文档处理工具读取 PDF。编辑和导出另需应用支持。'),
  }),
  profile('qwen4-35b-a3b', '官方权重 / QwenCloud', '每个 token 约激活 30 亿参数。自行部署时，输入长度和工具执行取决于环境。', {
    text: qwen35('native', '支持长文本推理和对话。'),
    vision: qwen35('native', '可输入图片并结合文字提问。'),
    'video-in': qwen35('native', '能根据视频回答问题，输出为文字。'),
    code: qwen35('native', '可生成代码和处理软件工程问题。'),
    tools: qwen35('native', '支持工具调用，需配套执行环境。'),
  }),
  profile('minimax-m4', 'MiniMax API / MiniMax Code', '可借助工具制作网站、操作软件。用代码渲染场景与直接生成视频分开记录。', {
    text: m4('native', '支持约 100 万 token 上下文，可处理长时间任务。'),
    vision: bailian('native', '可看参考图和界面截图。'),
    'video-in': bailian('native', '百炼列出视频输入，可结合画面理解任务。'),
    code: m4('native', '支持跨文件代码修改、网页制作和程序调试。'),
    files: m4Code('tool', '在授权的代码项目中借助工具读取和修改多个文件。'),
    tools: m4('native', '能规划多步任务并提出工具调用。'),
    browser: m4Code('tool', '在接入浏览器的执行环境中查看网页并进行交互。'),
    computer: m4Code('tool', '连接电脑操作工具后，能根据界面状态提出下一步操作。'),
  }),
  profile('step-5', '阶跃 / 阿里云百炼', '本行记录正式版。预览版有独立的发布时间。', {
    text: bailian('native', '支持长材料分析和复杂推理，上下文约 100 万 token。'),
    vision: bailian('native', '支持图片输入并以文字作答。'),
    'video-in': bailian('native', '可针对视频内容提问。'),
    tools: bailian('native', '支持工具调用，实际动作由应用执行。'),
    code: primary('step-5')('native', '可处理代码和软件工程任务。'),
  }),
  profile('glm-5-4', 'ZCode / 百炼', '可根据界面效果继续改代码。代码的运行和页面预览还需要开发环境。', {
    text: bailian('native', '可处理长文和多步推理。'),
    vision: glm('native', '支持图片输入，可根据渲染结果检查页面。'),
    code: glm('native', '可结合界面反馈修改实现。'),
  }),
  profile('hy4', '腾讯云 ADP / 开放权重', '正式版加入图像理解，适合结合截图的多步任务。', {
    text: hy('native', '可处理长文本并给出文字回答。'),
    vision: hy('native', '能读图和识别屏幕界面。'),
    code: hy('native', '可理解和生成代码。'),
    computer: hy('tool', '根据界面截图规划动作，点击和键入由外部环境执行。'),
  }),
  profile('hy4-flash', '腾讯混元 / 开放权重', '适合日常办公。文件操作取决于宿主应用提供的工具。', {
    text: hyFlash('native', '支持长文输入和文字输出。'),
    vision: hyFlash('native', '可根据图片内容回答问题。'),
    files: primary('hy4-flash')('tool', '可借助工具处理文档和演示文稿。'),
  }),
  profile('ling-3-2-air', '百灵 API / 开放权重', '可结合图文材料与视频，处理长文档和代码相关任务。', {
    text: ling('native', '支持长上下文和多步推理。'),
    vision: ling('native', '能结合图表和文字回答问题。'),
    'video-in': ling('native', '可以理解视频输入。'),
    tools: ling('native', '可在多轮任务中调用工具。'),
    code: ling('native', '支持代码编写与仓库级问题分析。'),
  }),
  profile('ling-3-2-flash', '百灵 API', '面向多模态长任务，支持约 100 万 token 上下文。', {
    text: flash('native', '支持长文本理解和回答。'),
    vision: flash('native', '支持图片输入。'),
    'video-in': flash('native', '可结合视频与文字输入进行推理。'),
  }),
  profile('longcat-2-5', '美团 LongCat / 开放权重', '可结合视觉材料和编程任务工作。', {
    text: cat('native', '能分析和整理多段材料。'),
    vision: cat('native', '可结合视觉信息进行推理。'),
    code: cat('native', '支持代码生成和工程任务。'),
  }),
  profile('ernie-5-5-flash-preview', '文心 · 预览版', '使用后训练预览版的公开说明。Base 面向继续训练，单独收录在时间线。', {
    text: ernie('native', '面向对话和知识任务，支持长文本输入。'),
    code: ernie('native', '可处理编程任务。'),
  }),
  profile('xing4-1-preview', '百炼 · 预览版', '面向长材料分析与企业任务。', {
    text: bailian('native', '支持长文推理和多轮规划。'),
    tools: bailian('native', '可提出工具调用，需配套执行环境。'),
  }),
  profile('amazon-ergo-1-0', 'Amazon Bedrock / 开放权重', '定位长时间编程和反复调用工具的任务。', {
    text: ergo('native', '支持约 100 万 token 上下文，最多输出 128K。'),
    code: ergo('native', '生成和修改项目代码，执行测试需另接工具。'),
    tools: ergo('native', '支持多步工具调用。'),
  }),
  profile('minicpm5-15b-a2-5b', 'OpenBMB / 开放权重', '面向本地运行的稀疏专家模型。启用工具时需要配置对应的调用解析器。', {
    text: cpm('native', '支持中英文对话、长文本与数学推理。'),
    code: cpm('native', '可按要求编写程序。执行代码仍需运行环境。'),
    tools: cpm('native', '可输出工具调用，模型卡提供不同部署环境的配置说明。'),
  }),
  profile('nemotron-3-5-bolt-e2b-2gb', 'NVIDIA / 开放权重', '面向低内存设备的量化文本模型。', {
    text: bolt('native', '可处理多轮对话和文字指令。'),
    tools: bolt('native', '能输出结构化工具调用，动作由应用程序执行。'),
  }),
];
