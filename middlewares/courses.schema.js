const courseSchema = {
  code: {
    label: 'Code',
    type: 'string',
    required: true,
    min: 6,
    max: 6,
    pattern: /^[A-Za-z]{2}\d{4}$/,
    patternMessage: 'Code must be two letters followed by four digits, for example WT1208.',
  },
  title: { label: 'Title', type: 'string', required: true, min: 2, max: 200 },
  credits: { label: 'Credits', type: 'integer', required: true, min: 1, max: 10 },
  trimester: { label: 'Trimester', type: 'integer', required: true, min: 1, max: 12 },
  language: {
    label: 'Language',
    type: 'enum',
    required: true,
    values: ['en', 'ru', 'kz'],
  },
  capacity: { label: 'Capacity', type: 'integer', required: true, min: 1, max: 500 },
  notes: { label: 'Notes', type: 'string', required: false, max: 500 },
  topic: { label: 'Topic', type: 'string', required: false, min: 2, max: 100, pattern:/^[a-z0-9_]+$/, patternMessage:'Topic must be lowercase letters, digits or underscores, for example web_development.' },
};

module.exports = { courseSchema };