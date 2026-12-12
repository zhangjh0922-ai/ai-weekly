import type { CapabilityEvidence, CapabilityModel, CapabilityStatus } from './capability-types';

function fact(source: string, sourceLabel: string) {
  return (status: CapabilityStatus, detail: string): CapabilityEvidence =>
    ({ status, detail, source, sourceLabel, checkedAt: '2026-12-13' });
}

const google = (id: string) => fact('https://aistudio.google.com/docs/models/' + id, 'Google · 模型规格');
const cu = fact('https://aistudio.google.com/docs/computer-use', 'Google · Computer use');
const gUpdates = fact('https://aistudio.google.com/docs/changelog', 'Google · API 更新日志');
const ai = (tool: string) => fact('https://platform.claude.com/docs/en/agents-and-tools/tool-use/' + tool, 'Anthropic · 工具说明');
const release = fact('https://www.anthropic.com/claude-fable-and-mythos-5-2', 'Anthropic · Fable 与 Mythos 5.2 公告');

function claude52(edition: 'Fable' | 'Mythos'): CapabilityModel {
  const model = edition.toLowerCase() + '-5-2';
  const spec = fact('https://platform.claude.com/docs/en/models/' + model + '/overview', 'Anthropic · Claude ' + edition + ' 5.2');
  return {
    id: 'claude-' + model, name: 'Claude ' + edition + ' 5.2', kind: 'general', org: 'Anthropic',
    entry: edition === 'Fable' ? 'Claude API / Claude' : 'Claude API · 需机构验证',
    note: '两款型号共享底层模型。Mythos 需机构验证，Fable 面向更广泛的用户。工具的可用范围还受平台配置限制。',
    capabilities: {
      text: spec('native', '上下文约 100 万 token，常规同步请求最多输出 128K。'),
      vision: spec('native', '图片可作为输入，回答以文字返回。'),
      code: release('native', '理解与修改代码，可用于软件迁移和多步工程任务。'),
      search: ai('web-search-tool')('tool', '可通过网页搜索工具检索资料并返回引用。'),
      files: ai('code-execution-tool')('tool', '在代码执行沙箱中分析上传数据并生成文件。'),
      tools: fact('https://platform.claude.com/docs/en/models/overview', 'Anthropic · 模型概览')('native', '可提出工具调用，执行由客户端或服务端完成。'),
      browser: ai('browser-use-tool')('tool', '支持浏览器工具，可导航、填表和点击，需接入对应执行环境。'),
      computer: ai('computer-use-tool')('tool', '通过电脑工具集接收屏幕信息并提出动作，客户端执行操作。'),
    },
  };
}

function gemini4(edition: 'Carbon' | 'Hydrogen' | 'Neon', entry: string, note: string): CapabilityModel {
  const id = 'gemini-4-' + edition.toLowerCase();
  const spec = google(id);
  return {
    id, name: 'Gemini 4 ' + edition, kind: 'general', org: 'Google DeepMind', entry, note,
    capabilities: {
      text: spec('native', '输入输出共享约 100 万 token 的上下文，普通同步输出默认上限为 65,536。'),
      vision: spec('native', '可以输入图片并获得文字分析。'),
      'video-in': spec('native', '可接收视频，默认静态处理，也支持按需查看片段。'),
      'audio-in': spec('native', '可结合音频内容输出文字回答。'),
      'audio-out': spec('unsupported', '模型卡明确不支持生成音频。'),
      image: spec('unsupported', '模型卡明确不支持图片生成，应用中的生图功能需另外调用模型。'),
      video: spec('unsupported', '该接口只输出文字，不能直接生成视频。'),
      code: spec('native', '可以生成、理解和修改代码，执行时还需运行环境。'),
      files: spec('native', '可读 PDF、Office 和 OpenDocument 文件。修改并导出文件需要另接工具。'),
      search: spec('tool', '可接入 Google 搜索，用网络资料支撑回答。'),
      tools: spec('native', '支持函数调用，可以按需检索工具。'),
      browser: cu('tool', '根据页面截图提出浏览器动作，应用负责导航、点击或输入。'),
      computer: cu('tool', '支持桌面电脑操作，需由客户端提供屏幕与执行环境。'),
    },
  };
}

export const claudeGeminiModels: CapabilityModel[] = [
  claude52('Fable'),
  claude52('Mythos'),
  gemini4('Carbon', '付费 API / Gemini Ultra', '11 月 10 日扩大开放。侧重长时间软件工程与复杂推理，11 月推广价已结束。'),
  gemini4('Neon', '付费 API / Gemini Pro、Ultra', '重点是复杂工程与知识工作中的响应速度，支持四档思考强度。'),
  gemini4('Hydrogen', 'Gemini 应用 / API 含免费层', '适合日常编程和多步骤任务。不同账号的免费额度与地区限制有别。'),
];

const banana = google('gemini-nano-banana-3');
const live = google('gemini-4-live');
const omni = google('gemini-omni-flash');
const decision = google('gemini-decision-1');
const translate = google('gemini-4-live-translate');
const genie = google('genie-4');

export const googleSpecialists: CapabilityModel[] = [
  {
    id: 'gemini-nano-banana-3', name: 'Gemini Nano Banana 3', kind: 'specialist', org: 'Google DeepMind',
    entry: '付费 Gemini API / Gemini 应用',
    note: '参考图和视频用于创作。应用内的图层、分辨率与导出选项可能不同。',
    capabilities: {
      search: banana('tool', '可以通过 Google 搜索为图片生成提供参考。'),
      image: gUpdates('native', '可编辑图片、生成透明 PNG、拆出 3 至 6 个图层或生成可编辑 SVG。'),
      'audio-out': banana('unsupported', '模型卡明确不支持声音生成。'),
      video: banana('unsupported', '输出只有图像与文字，不能生成视频。'),
      tools: banana('unsupported', '不支持通用函数调用，内置搜索单独列出。'),
    },
  },
  {
    id: 'gemini-4-live', name: 'Gemini 4 Live', kind: 'specialist', org: 'Google DeepMind',
    entry: 'Gemini Live API', note: '面向实时交互，可在快速对话和更深入的后台推理间切换。',
    capabilities: {
      text: live('native', '支持文字输入、输出及推理。'),
      vision: live('native', '支持图片输入。'),
      'video-in': live('native', '可以观察实时视频流并回应。'),
      'audio-in': live('native', '可接收实时音频。'),
      'audio-out': live('native', '可直接返回语音。'),
      image: live('unsupported', '不支持直接生成图片。'),
      video: live('unsupported', '输出为文字和声音，实时视频仅作输入。'),
      tools: live('native', '支持函数调用，更高思考档位可异步调用工具。'),
      search: live('tool', '可以使用 Google 搜索工具。'),
    },
  },
  {
    id: 'gemini-4-live-translate', name: 'Gemini 4 Live Translate', kind: 'specialist', org: 'Google DeepMind',
    entry: 'Gemini Live API', note: '专门用于实时语音翻译，单次会话最长 60 分钟。',
    capabilities: {
      'audio-in': translate('native', '实时接收讲话音频。'),
      'audio-out': translate('native', '可返回翻译后的语音和文字记录。'),
      tools: translate('unsupported', '模型卡明确不支持函数调用。'),
      search: translate('unsupported', '不支持 Google 搜索工具。'),
    },
  },
  {
    id: 'gemini-transcribe-1', name: 'Gemini Transcribe 1', kind: 'specialist', org: 'Google DeepMind',
    entry: 'Gemini API', note: '长录音转文字，开启说话人区分后录音时长上限缩短。',
    capabilities: {
      'audio-in': google('gemini-transcribe-1')('native', '单次最多 8 小时音频。逐字模式支持逐词时间戳和说话人区分，区分说话人时限 15 分钟。'),
    },
  },
  {
    id: 'gemini-transcribe-live-1', name: 'Gemini Transcribe Live 1', kind: 'specialist', org: 'Google DeepMind',
    entry: 'Gemini Live API', note: '边听边转文字，每次连续会话最长 10 分钟。',
    capabilities: {
      'audio-in': google('gemini-transcribe-live-1')('native', '接收流式音频，返回临时和最终文字记录。'),
    },
  },
  {
    id: 'gemini-omni-1-2-flash', name: 'Gemini Omni 1.2 Flash', kind: 'specialist', org: 'Google DeepMind',
    entry: '付费 Gemini API', note: '可用最长 15 秒视频做编辑素材。12 月 10 日起，旧版 Omni 1.1 Flash 请求也由 1.2 处理。',
    capabilities: {
      video: omni('native', '支持单次生成 3 至 15 秒视频，可多轮延长至总计 30 秒。'),
    },
  },
  {
    id: 'genie-4', name: 'Genie 4', kind: 'specialist', org: 'Google DeepMind',
    entry: '付费 Gemini API / Project Genie', note: 'API 实时生成可交互的场景，单次会话最长 120 秒。',
    capabilities: {
      video: genie('native', '实时输出每秒 24 帧的 720p 画面，可用键盘和文字改变场景。'),
    },
  },
  {
    id: 'gemini-decision-1', name: 'Gemini Decision 1', kind: 'specialist', org: 'Google DeepMind',
    entry: 'Decisions API', note: '按提问或给定规则返回分类概率，不输出长篇解答。',
    capabilities: {
      vision: decision('native', '可以对图片提问并取得分类概率。'),
      'video-in': decision('native', '可依据视频回答预设的分类或评分问题。'),
      'audio-in': decision('native', '能对音频做分类判断，此处未确认逐字转写。'),
      files: decision('native', '能按给定规则判断 PDF 内容，不直接导出文档。'),
    },
  },
];
