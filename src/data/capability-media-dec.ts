import releases from '../../data/models.json';
import type { CapabilityId, CapabilityModel, CapabilityStatus } from './capability-types';

// In this group each row has one source. Prefer model documentation when the
// timeline links to a different product or to an earlier release announcement.
type Facts = Partial<Record<CapabilityId, string | [CapabilityStatus, string]>>;
function specialist(
  id: string,
  entry: string,
  note: string,
  facts: Facts,
  sourceLabel?: string,
  sourceUrl?: string,
): CapabilityModel {
  const release = releases.find(model => model.id === id);
  if (!release) throw new Error('图鉴缺少时间线记录 ' + id);
  const capabilities: CapabilityModel['capabilities'] = {};
  for (const key of Object.keys(facts) as CapabilityId[]) {
    const fact = facts[key];
    if (!fact) continue;
    const [status, detail] = typeof fact === 'string' ? ['native' as const, fact] : fact;
    capabilities[key] = {
      status, detail, checkedAt: '2026-12-13',
      source: sourceUrl ?? release.url,
      sourceLabel: sourceLabel ?? release.org + ' · 官方说明',
    };
  }
  return { id, name: release.name, org: release.org, kind: 'specialist', entry, note, capabilities };
}

function gptImage(edition: 'sunburst' | 'flare', note: string) {
  return specialist('gpt-image-2-6-' + edition, 'OpenAI Image API', note, {
    image: '按文字和参考图生成或编辑图片，可用标记指明修改位置，也可输出 SVG 和动态 GIF。',
    text: ['unsupported', '文字仅作输入，输出为图片。'],
    'audio-in': ['unsupported', '模型卡明确不接收音频。'],
    'audio-out': ['unsupported', '模型卡明确不生成音频。'],
    'video-in': ['unsupported', '模型卡明确不接收视频。'],
    video: ['unsupported', '模型卡明确不生成视频。动态 GIF 属于图片格式。'],
  }, 'OpenAI · 模型卡');
}

const runway = 'Runway · 产品更新日志';
const runwayDev = 'Runway · 开发者日志';
const runwayDevUrl = 'https://docs.dev.runwayml.com/changelog/';
const bailian = '阿里云百炼 · 模型上架记录';
const qwenCloud = 'QwenCloud · 模型发布日志';

export const mediaSpecialists: CapabilityModel[] = [
  // 翻译和限定任务
  specialist('hy-mt3', '腾讯混元 / 开放权重', '提供 1.8B、7B 和 30B-A3B 三档，定位于文本翻译。', {
    text: '覆盖 102 种语言，可指定译文术语和格式。这里仅确认翻译任务。',
  }),
  specialist('qwen-decision-model', 'QwenCloud', '按给定条件输出分类和评分，适合重复判断同一类材料。', {
    vision: '可依据图片内容完成指定的分类或判断任务。',
  }, qwenCloud),
  specialist('sing-vl-s1-27b', '百灵 / 开放权重', '结合文字、结构化数据和图像在给定选项中作出判断。', {
    vision: '最多可结合四张图片作出选择，适用范围以模型卡中的决策任务为准。',
  }),
  // 语音、转写与配音
  specialist('gpt-live-1-1', 'OpenAI Live API', '可在说话时继续听用户补充要求。复杂任务可以交给后端处理。', {
    text: '实时会话也能接收和返回文字。',
    'audio-in': '接收实时语音，可边说边听，并转写不同口音的发言。',
    'audio-out': '以语音回应，支持多语言连续交谈。',
    tools: '支持函数调用。具体执行和额外推理由应用后端处理。',
    vision: ['unsupported', '接口不接收图片。'],
    image: ['unsupported', '接口不生成图片。'],
    'video-in': ['unsupported', '接口不接收视频。'],
    video: ['unsupported', '接口不生成视频。'],
  }, 'OpenAI · Live 模型卡', 'https://developers.openai.com/api/docs/models/gpt-live-1.1'),
  specialist('qwen-audio-3-1-understanding', 'QwenCloud 北京 / 新加坡', '适合整理多人访谈，能区分谁在何时发言。实际姓名仍需核对。', {
    'audio-in': '可按说话人转写对话，也可以回答有关语音、环境声和音乐的问题。',
  }, qwenCloud),
  specialist('qwen-audio-3-1-live', 'QwenCloud', '后台查询进行时，用户仍可以继续提问或补充条件。', {
    'audio-in': '持续接收对话中的语音，即使后台任务仍在进行。',
    'audio-out': '可以继续交谈，并在后台返回结果时用语音告知用户。',
  }, qwenCloud),
  specialist('qwen-audio-3-1-captioner', '阿里云百炼 · 北京', '用于给录音中的对话和背景声音加标注。', {
    'audio-in': '记录发言人和时间点，识别音乐、音效和环境声，并区分人声与背景音。',
  }, bailian),
  specialist('search-asr', '官方权重 / 配套检索工具', '遇到少见的人名、机构名时，可结合外部资料核实拼写。', {
    'audio-in': '根据录音转写语句，重点处理不常见的专有名词。',
    search: ['tool', '通过外接搜索工具查找候选拼写，部署时需要配置检索服务。'],
  }, 'FunAudioLLM · Search-ASR 模型卡'),
  specialist('cohere-transcribe-2', 'Cohere API / 开放权重', '做访谈稿时可以按时间戳回听，核对引语。', {
    'audio-in': '自动识别语言，支持逐词时间戳，可选保留口语原貌或整理表达。',
  }),
  specialist('cohere-transcribe-2-nano', '开放权重 / 自行部署', '4.5 亿参数版本，适合在资源有限的设备上运行。', {
    'audio-in': '可在本地将录音转成文字，适用于离线听写。',
  }),
  specialist('mai-transcribe-2-5', 'Microsoft Foundry / Microsoft Labs', '可先提供参会者姓名和术语表，减少同音词混淆。', {
    'audio-in': '转写 65 种语言的音频，支持区分发言人，最多接收一万个关键词提示。',
  }),
  specialist('mai-realtime-1', 'MAI Labs / Microsoft Foundry 受限预览', '面向实时语音对话，可按场景指定角色和语气。', {
    'audio-in': '实时接收和理解用户口述的请求。',
    'audio-out': '直接用语音回应，能按提示调整说话风格。',
  }),
  specialist('dragon-copilot-transcribe', 'Dragon Copilot', '基于 MAI Transcribe 2 的行业专用版本。', {
    'audio-in': '在 Dragon Copilot 中将医患对话转写为文字。',
  }),
  specialist('longcat-audiodit2', '开放权重 · AR 2.5B', '这里列的是分块自回归版本，项目还提供另一种生成方案。', {
    'audio-out': '根据文字合成语音，采用分块自回归的方式生成音频。',
  }, '美团 LongCat · 语音模型卡'),
  specialist('seed-audio-1-5', '即梦网页版 / 剪映专业版', '可将对白、音效和环境声分轨输出，方便后期单独调整音量。', {
    'audio-out': '可用 30 多种语言为视频配音，按原片的说话时段调整句长和停顿。',
  }, '字节跳动 Seed · 发布说明', 'https://seed.bytedance.com/zh/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production'),

  // 图片生成与编辑，参考图本身不计作通用图片理解。
  gptImage('sunburst', '适合复杂的画面构图和细节修改，可调节生成复杂度。'),
  gptImage('flare', '适合先试几版构图，再根据反馈快速修改。'),
  specialist('seedream-5-5', '即梦网页版 / 豆包', '面向连续编辑，重点是多次修改后保留画面中未指定改动的细节。', {
    image: '按文字或参考图生成和编辑图片，可继续多轮调整，也可直接生成透明或半透明素材。',
  }),
  specialist('seedream-5-5-layers', 'Runway 付费版', '把合成图拆开，便于在编辑器里逐层调整。', {
    image: '将已有图片拆为背景和透明 PNG 图层，可单独移动或替换元素。',
  }, runway),
  specialist('minimax-h3-image', 'MiniMax API / 开放权重', '可用托管接口，也可以下载模型自行运行。', {
    image: '支持文生图与修改已有图片，可配合提示词扩写功能。',
  }, 'MiniMax · H3 Image 模型卡', 'https://huggingface.co/MiniMaxAI/MiniMax-H3-Image'),
  specialist('kling-4-0-image', 'Runway 付费版', '这里收录可灵的静态图片型号，视频型号另列。', {
    image: '可用文字和最多 10 张参考图生成静态图像，提供 2K、4K、8K 三档分辨率。',
  }, runway),
  specialist('ming-image-0-2-design', '蚂蚁百灵 API', '面向商品主图、界面设计稿和空间效果图。', {
    image: '可以根据文字生成设计图，也可以提交已有图片继续编辑。',
  }, '蚂蚁百灵 · API 更新日志'),
  specialist('unlimited-svg', '百度官方项目演示', '将图标、插画等位图重绘为便于后续修改的矢量图。', {
    image: '从图像重建 SVG 路径和图层，编辑前建议检查分层结果。',
  }, '百度 · Unlimited-SVG 模型卡'),
  specialist('vidu-i2-5-fos', '阿里云百炼 · 北京', '适合需要透明背景或多张候选图的工作。', {
    image: '支持参考图生成与编辑，可指定尺寸、输出格式和出图数量。',
  }, bailian),
  specialist('vidu-i2-5-solis', '阿里云百炼 · 北京', '可从参考图出发，尝试不同版本的设计。', {
    image: '支持文生图、参考图生成和编辑，可输出透明背景。',
  }, bailian),
  specialist('ideogram-4-6', 'Ideogram API', '可在多轮调整中用蒙版限定修改区域。', {
    image: '生成时最多提供 5 张参考图，精细编辑可指定蒙版。最高分辨率随质量档位变化。',
  }),
  specialist('ideogram-4-6-dev', '开放权重 / 本地部署', '约 93 亿参数的图像编辑版本。商用需查看权重授权条款。', {
    image: '用文字指定修改区域或对象，可在本地连续编辑同一张图片。',
  }),
  specialist('flux-3-1-image', 'BFL API', '可选择快速试稿或精细出图，支持多张参考图。', {
    image: '通过文字、参考图和蒙版生成或修改图片，可限定要改动的区域。',
  }),
  specialist('mai-image-2-7', 'Microsoft Foundry 公开预览', '可连续调整颜色、材质和物体的位置。', {
    image: '根据文字生成图片或编辑已有图片，可生成透明背景。',
  }),
  specialist('mai-image-2-7-flash', 'MAI Labs Canvas / Microsoft Foundry 公开预览', '用于批量出图和快速试稿，也是 MAI Labs 交互画布使用的版本。', {
    image: '支持快速生成、连续修改和透明背景输出。',
  }),

  // 视频生成，参考音轨或同步配乐不计作独立的语音能力。
  specialist('flux-3-1-video', 'BFL API', '可以用不同素材分别指定人物外观、动作和配乐。', {
    video: '支持文字或图片生成带声音的视频，也可以在已有视频里替换主体或调整构图。',
  }),
  specialist('happywan', 'Runway Dev', '可指定起止画面，也可以给已有视频续写镜头。', {
    video: '支持文生视频、首尾帧、多种参考素材和视频延长，单段 2 至 45 秒，最高 1080p。',
  }, runwayDev, runwayDevUrl),
  specialist('happywan-prime', 'Runway Dev', 'HappyWan 的快速档。标准版和快速档的计费方式有差别。', {
    video: '支持首尾帧、图像与音视频参考、编辑和续写，单段 2 至 45 秒，最高 1080p。',
  }, runwayDev, runwayDevUrl),
  specialist('vidu-q4-preview', '阿里云百炼 · 北京', '有图生视频和多参考图生成两种入口。', {
    video: '参考模式可用 1 至 15 张图片，单段 3 至 16 秒，最高 4K。',
  }, bailian),
  specialist('pixverse-v6-max', '阿里云百炼 · 北京', '可从文字或图片生成带声音的短片。', {
    video: '单段最长 15 秒，支持 360p 至 1080p 多档输出。',
  }, bailian),
  specialist('seedance-2-5-flash', 'Runway Dev', '适合快速试镜头，可把配乐和画面素材一同作为参考。', {
    video: '用文字、图片或音视频参考生成 4 至 30 秒的视频，提供 480p 和 720p。',
  }, runwayDev, runwayDevUrl),
  specialist('longcat-video-avatar-1-6', '官方权重 / 开源项目', '由现成的音频驱动人物表情和动作。', {
    video: '生成人物说话的画面，让口型、表情和肢体动作跟随输入的音频。',
  }, '美团 LongCat · 项目说明'),

  // 编程
  specialist('mai-code-2', 'GitHub Copilot', '适合涉及多个文件的代码修改、调试和前端实现。', {
    code: '可理解项目内不同文件的关联，修改代码或编写仪表盘、可视化页面。',
  }),
  specialist('mai-code-2-flash', 'GitHub Copilot / Microsoft Foundry 受限预览', '侧重日常开发中频繁的小改动。', {
    code: '可解释代码、定位局部改动并完成常规修复。',
  }),
];
