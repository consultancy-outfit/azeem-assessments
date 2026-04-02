import { readFileSync } from 'fs';
import { join } from 'path';

function countJson(file: string) {
  const candidates = [
    join(process.cwd(), 'src', 'data', file),
    join(process.cwd(), 'dist', 'data', file),
  ];

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(readFileSync(candidate, 'utf8')) as unknown[];
      return parsed.length;
    } catch {
      continue;
    }
  }

  return 0;
}

const models = countJson('models.json');
const templates = countJson('prompt-templates.json');
const agents = countJson('agent-templates.json');

console.log(
  JSON.stringify(
    {
      status: 'ok',
      models,
      promptTemplates: templates,
      agentTemplates: agents,
      tokenStats: {
        totalUsed: 0,
        totalCost: 0,
      },
    },
    null,
    2,
  ),
);
