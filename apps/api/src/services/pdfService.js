const pdf = require('pdf-parse');

function splitIntoStructure(text) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const units = [];
  let currentUnit = null;

  lines.forEach((line) => {
    if (/^(الوحدة|unit)\s*\d+/i.test(line)) {
      currentUnit = { title: line, lessons: [] };
      units.push(currentUnit);
      return;
    }

    if (/^(الدرس|lesson)\s*\d+/i.test(line)) {
      if (!currentUnit) {
        currentUnit = { title: 'الوحدة 1', lessons: [] };
        units.push(currentUnit);
      }
      currentUnit.lessons.push({ title: line, content: '', summary: '' });
      return;
    }

    if (!currentUnit) {
      currentUnit = { title: 'الوحدة 1', lessons: [] };
      units.push(currentUnit);
    }

    if (!currentUnit.lessons.length) {
      currentUnit.lessons.push({ title: 'الدرس 1', content: line, summary: line.slice(0, 120) });
    } else {
      const last = currentUnit.lessons[currentUnit.lessons.length - 1];
      last.content += ` ${line}`;
      last.summary = last.content.slice(0, 200);
    }
  });

  if (!units.length) {
    units.push({
      title: 'الوحدة 1',
      lessons: [{ title: 'الدرس 1', content: text.slice(0, 1200), summary: text.slice(0, 200) }]
    });
  }

  return units;
}

async function parsePdf(fileBuffer) {
  const parsed = await pdf(fileBuffer);
  const text = parsed.text || '';
  return {
    title: parsed.info?.Title || 'كتاب مرفوع',
    sourceText: text,
    units: splitIntoStructure(text)
  };
}

module.exports = { parsePdf, splitIntoStructure };
