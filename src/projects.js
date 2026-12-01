import { makeProjectCanvas } from './textures.js';

const content = [
  {
    title: 'Subtitle & Translation',
    year: 'Rednote · 2026',
    tagline: 'Make every subtitle feel read, not merely translated.',
    description: 'A Rednote internationalization project exploring subtitle and translation flows across languages, with attention to comprehension, timing and the details that shape reading.',
    tags: ['AI PRODUCT', 'I18N', 'UX'],
  },
  {
    title: 'Source Language Model',
    year: 'Rednote · 2026',
    tagline: 'Start with the right understanding of the source.',
    description: 'A source-language model project focused on identifying language and handling mixed or ambiguous input before translation.',
    tags: ['AI EVALUATION', 'LANGUAGE', 'MODEL'],
  },
  {
    title: 'AI Dubbing',
    year: 'Rednote · 2026',
    tagline: 'Give translated video a voice that fits the original.',
    description: 'An AI-dubbing project spanning evaluation, annotation and product decisions for more natural cross-language video experiences.',
    tags: ['AI DUBBING', 'EVALUATION', 'ANNOTATION'],
  },
  {
    title: 'Image Translation',
    year: 'Rednote · 2026',
    tagline: 'Carry meaning across languages without losing the image.',
    description: 'An image-translation project covering problem types, evaluation sets and annotation rules for complex real-world content.',
    tags: ['IMAGE TRANSLATION', 'SOP', 'EVALUATION'],
  },
  {
    title: 'AI Writing + 7+1',
    year: 'Tencent Docs · 2026',
    tagline: 'Turn a blank page into a useful first draft.',
    description: 'Tencent Docs AI writing, including the 7+1 Prompt system and product forms that help users move from intent to structured text.',
    tags: ['AI WRITING', 'PROMPT SYSTEM', 'PRODUCT'],
  },
  {
    title: 'AI Layout & Polish',
    year: 'Tencent Docs · 2026',
    tagline: 'Improve the structure without overwriting the voice.',
    description: 'An AI layout and polish exploration for clearer, more readable documents while preserving the author’s intent.',
    tags: ['AI FORMATTING', 'UX', 'DOCUMENT'],
  },
  {
    title: 'Document Agent Skills',
    year: 'Tencent Docs · 2026',
    tagline: 'From a prompt to a repeatable document capability.',
    description: 'A document Agent Skills exploration that packages product knowledge into reusable, task-focused capabilities.',
    tags: ['AGENT SKILLS', 'WORKFLOW', 'PROTOTYPE'],
  },
];

export const projects = content.map((project, index) => ({
  ...project,
  index,
  image: makeProjectCanvas(index, project.title).toDataURL('image/jpeg', .9),
}));
