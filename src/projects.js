export const projects = [
  {
    slug: 'subtitle',
    title: 'Subtitle & Translation',
    coverLines: ['SUBTITLE', '& TRANSLATION'],
    company: 'REDNOTE',
    year: '2026',
    tags: ['AI PRODUCT', 'I18N', 'UX'],
    colors: { cover: '#f0529f', spine: '#b72b69', ink: '#151515', accent: '#f2ffa0', inside: '#fff4da' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: 'Subtitles reached ~800k daily users, but the dark, wide bar and oversized type—often breaking into three lines—covered the video, worst on landscape clips played in portrait.',
        zh: '字幕日打开约 80 万，但过黑过宽的字幕条配大字号、易断三行，遮挡画面，横屏视频竖屏播放时尤甚。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Fix subtitle visuals and switch logic, align web translation with mobile, and add languages to lift overseas consumption.',
        zh: '优化字幕视觉与开关逻辑，对齐 Web 翻译，扩展语种，提升海外消费。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Rebuilt the bar—smaller type and spacing, tighter width, rounded corners, lower opacity, iOS frosted glass—capped subtitles at two lines with better breaks, and moved them below the frame by aspect ratio and screen size.',
        zh: '重做字幕条——缩小字号字距、收窄宽度、加圆角、降低背景浓度并在 iOS 加毛玻璃；限制两行并优化断句；按画幅与屏幕尺寸把字幕移到画面下方。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'Traffic +2.76%, VDAU +2.75%, app time +2.91%, then full launch.',
        zh: '两周实验互动 +5%、VDAU +2%、APP 时长 +3%；一个月后 traffic +2.76%、VDAU +2.75%、APP 时长 +2.91%，随后推全。',
      },
    ],
  },
  {
    slug: 'language',
    title: 'Source Language Model',
    coverLines: ['SOURCE', 'LANGUAGE', 'MODEL'],
    company: 'REDNOTE',
    year: '2026',
    tags: ['AI EVALUATION', 'LANGUAGE', 'MODEL'],
    colors: { cover: '#20272b', spine: '#0c1114', ink: '#f4f1ea', accent: '#71dfbf', inside: '#e6f5ed' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: "The old model only flagged text as mixed and returned a single 'mix' label, with no language breakdown. Active translation and language expansion needed finer source-language recognition.",
        zh: '旧模型只判断文本是否混杂、统一输出 mix，无法区分语种与占比；主动翻译与语种扩展需要更细的源语言识别。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Rework evaluation and product rules to output dominant language, language set and shares.',
        zh: '迭代评测与产品规则，输出主导语种、语种集合与占比。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Built an evaluation set and baseline, switched shares from word to character count, tested 16 languages on dominant language, set and share, and hardened Latin-script detection and English confidence. Added a short-text fallback to one dominant language below a character threshold, split Chinese-note judgment into V1/V2 for production and consumption, and classified hashtags, brands, pinyin, place names and decorative text for semantic filtering.',
        zh: '搭建评测集与基线，占比口径由词数改为字符数，按主导语种、语种集合、占比评测 16 种语言，并强化拉丁语系检测与英语置信度；短文本低于字符阈值时降级为单一主导语种；中文笔记按生产侧与消费侧拆 V1/V2；对 hashtag、品牌名、拼音、地名、装饰字符做语义过滤。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'V3 hit 100% dominant-language and 96% language-set accuracy, meeting the usability bar; the 50-character threshold covered 40% of notes and 80% of comments while limiting fallback scope; the Chinese prompt fix lifted normal Chinese output from 50% to 99.99% across 15,000 samples.',
        zh: 'V3 主导语种准确率 100%、语种集合 96%，达可用标准；50 字符阈值覆盖 40% 笔记与 80% 评论，降级范围可控；中文 prompt 修复后，1.5 万条样本正常输出中文的比例由 50% 升至 99.99%。',
      },
    ],
  },
  {
    slug: 'dubbing',
    title: 'AI Dubbing',
    coverLines: ['AI', 'DUBBING'],
    company: 'REDNOTE',
    year: '2026',
    tags: ['AI DUBBING', 'EVALUATION', 'ANNOTATION'],
    colors: { cover: '#ff785f', spine: '#b84130', ink: '#171717', accent: '#fff1c7', inside: '#fff4e8' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: 'New ASR/TTS models needed both online and offline validation.',
        zh: '新 ASR/TTS 模型还需线上与线下验证。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Build by-stage annotation and scoring, close badcases to fix, and lift pass rates and dubbing completeness without losing naturalness.',
        zh: '设计分环节标注与评分，跟进 badcase 闭环，在保持自然度的前提下提升合格率与配音完整度。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Sampled high-exposure, eligible single-speaker clips and scored ASR, translation and TTS per sentence and per full video. Rewrote translation scoring into three tiers balancing meaning and speed, traced missing dubbing to sentences over 15 seconds, moved ASR segmentation to comma-ending timestamps, split overlong TTS clauses to restore voice and volume, and added English capitalization post-processing.',
        zh: '抽取高曝光、合格的单人口播片段，按 ASR、翻译、TTS 单句与整片拆分评测；翻译改为三档标准，平衡语义与语速；定位配音缺失源于超 15 秒长句，ASR 断句改为逗号结尾时间戳，TTS 长句拆分以还原音色音量，并补英文大小写后处理。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'Clause-level dubbing gaps fell below 0.5%; offline pass rates reached 86.83% for ASR (+17.68pp), 89.11% for translation (+15.53pp) and 64.30% for bilingual TTS (+16.74pp), and the revised standard lifted the excellent rate.',
        zh: '分句配音缺失 badcase 降至 0.5% 以内；线下合格率 ASR 86.83%（+17.68pp）、翻译 89.11%（+15.53pp）、TTS 双语 64.30%（+16.74pp），标准调整后配音模型优秀率提升。',
      },
    ],
  },
  {
    slug: 'image',
    title: 'Image Translation',
    coverLines: ['IMAGE', 'TRANSLATION'],
    company: 'REDNOTE',
    year: '2026',
    tags: ['IMAGE TRANSLATION', 'SOP', 'EVALUATION'],
    colors: { cover: '#4269d8', spine: '#24418e', ink: '#ffffff', accent: '#f4df4d', inside: '#edf1ff' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: 'Image translation broke on unrenderable content—vertical, overlapping, broken, blurred and artistic text—and on complex layouts. Long-text images carry the most value but also the most errors, and the old short-text scoring could not locate model gaps or the next optimization.',
        zh: '图片翻译有竖排、重叠、断续、虚化、艺术字等不可渲染场景，复杂排版也常渲染失真；长文本图片价值最高但错误最多，原有短文本评分定位不了模型差距和优化方向。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Define intent, renderability and high-value rules, and refine long-text hardcase scoring to measure rendering quality and steer model work.',
        zh: '建立意图、可渲染性、高价值规则，细化长文本 hardcase 评分，衡量渲染质量并指引模型优化。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Split intent into strong, weak and none, defined unrenderable and poor-render cases, and flagged high-value content such as travel guides, reviews and film quotes. Relabeled long-text zero-score cases as unacceptable or acceptable, then benchmarked in-house and external models on hardcases, sorting failures into garbled text, source-language residue, misspellings, missing or misplaced rendering and distortion.',
        zh: '区分强、弱、无意图，定义不可渲染与渲染差 case，标记旅行攻略、产品评测、影视台词等高价值内容；把长文本 0 分 case 重标为不可接受/可接受；在 hardcase 上对比自研与外部模型，将问题归为乱码、源语言残留、拼写错误、漏渲染错位与元素扭曲。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'The new 0/1 standard made model gaps legible: the best in-house model scored 0.69 on hardcases against 0.84 for GPT Image 2, and the shared weaknesses—background damage plus missing or distorted blurred elements—became the priority fix list.',
        zh: '新 0/1 标准厘清了模型差距：自研最优模型 hardcase 得分 0.69，GPT Image 2 为 0.84；共性短板是背景破坏与虚化元素缺失、扭曲，据此确定优先优化项。',
      },
    ],
  },
  {
    slug: 'writing',
    title: 'AI Writing 7+1 Prompt',
    coverLines: ['AI WRITING', '7+1 PROMPT'],
    company: 'TENCENT DOCS',
    year: '2026',
    tags: ['AI WRITING', 'PROMPT SYSTEM', 'PRODUCT'],
    colors: { cover: '#efe5d2', spine: '#b93832', ink: '#191919', accent: '#e84a3c', inside: '#fff8ea' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: 'Tencent Docs users write applied documents and expect directly deliverable output, but raw model text carries a generic AI tone and lacks human touch and fresh material—a prompt layer had to steer token prediction.',
        zh: '腾讯文档的应用文场景要求结果可直接交付，但裸模型文本 AI 味重、缺人情味和新鲜素材，需要提示词层引导 token 预测。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Build a modular prompt architecture and pipeline for usable, less AI-flavored writing, with reusable templates, a few-shot material store and scoring.',
        zh: '搭建模块化提示词架构与加工管线，产出可用、AI 味更弱的文章，支持模板复用、few-shot 素材库与测评打分。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Split prompts into seven-plus-one modules—persona, scenario, skill, style, narrative logic, structure, constraints, few-shot library—assembled them modularly, and stored validated combinations. Built a cleaned and tagged material library, scored outputs on intent fit, structure, style and AI tone with AI plus human review.',
        zh: '把提示词拆成人设、场景、技能、风格、叙事逻辑、行文结构、创作禁区、few-shot 库共 7+1 模块并模块化拼接，沉淀验证过的组合；清洗打标文章建素材库；从意图、结构、文风与 AI 味四维做 AI 跑分＋人工评分。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'With the system prompt, AI-tone quality rose from tier 0 to tier 2 against the raw model; the pipeline supports reusable templates, on-demand material retrieval and repeatable scoring, and users can regenerate in other styles or merge drafts.',
        zh: '加入 System Prompt 后，AI 味相对裸模型由 0 档升至 2 档；管线支持模板复用、素材按需调用与可复现测评，用户可换风格重写或融合多篇草稿。',
      },
    ],
  },
  {
    slug: 'layout',
    title: 'AI Layout & Polish',
    coverLines: ['AI LAYOUT', '& POLISH'],
    company: 'TENCENT DOCS',
    year: '2026',
    tags: ['AI FORMATTING', 'UX', 'DOCUMENT'],
    colors: { cover: '#bca9e6', spine: '#735b9e', ink: '#171717', accent: '#efff85', inside: '#f6f0ff' },
    sections: [
      {
        label: 'SITUATION', zhLabel: '背景',
        en: 'Formatting was the most frequent complaint: mobile is a large share of Tencent Docs DAU and pasting from Xiaohongshu or WeChat articles is a top scenario, yet cross-source formatting rarely lines up. The old template system was rigid; AI could make layout flexible.',
        zh: '用户反馈集中在排版：移动端占腾讯文档 DAU 比重大，把小红书、公众号内容复制进文档是高频场景，但跨来源格式很难统一；旧套版自由度低，AI 可以带来灵活性。',
      },
      {
        label: 'TASK', zhLabel: '目标',
        en: 'Lead the requirement across mobile, PC and model side for paste, new document, collaboration and import, delivering WYSIWYG formatting plus personalized templates.',
        zh: '跨移动端、PC 与模型侧牵头需求，覆盖粘贴、新建、协作、导入四场景，交付所见即所得排版并支持个性化模板。',
      },
      {
        label: 'ACTION', zhLabel: '行动',
        en: 'Replaced the long fixed toolbar with a paste toast and one-click preview, preloading the clipboard and recommending the top template within one to two seconds. Added an Agent flow that turns an uploaded document into a personal template or builds one from choices or natural language.',
        zh: '用粘贴 toast＋一键预览替代冗长的固定入口，预加载剪贴板，1–2 秒内推荐高频模板；新增 Agent 对话流，可上传成品文档生成个人模板，或用选择题、自然语言自定义。',
      },
      {
        label: 'RESULT', zhLabel: '结果',
        en: 'DAU 5w+ with 85%+ mobile adoption.',
        zh: 'DAU 5w+，移动端采纳率 85% 以上。',
      },
    ],
  },
];
