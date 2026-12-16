import browserIcon from '@/assets/skill-categories/browser.webp';
import codeIcon from '@/assets/skill-categories/code.webp';
import securityIcon from '@/assets/skill-categories/security.webp';
import designIcon from '@/assets/skill-categories/design.webp';
import workflowIcon from '@/assets/skill-categories/workflow.webp';
import knowledgeIcon from '@/assets/skill-categories/knowledge.webp';

const CATEGORY_ICONS = [
  browserIcon,
  codeIcon,
  securityIcon,
  designIcon,
  workflowIcon,
  knowledgeIcon,
] as const;

const CATEGORY_MATCHERS: [RegExp, string][] = [
  [
    /security|audit|apk|reverse|malware|incident|vuln|pentest|\bctf\b|安全|审计|逆向|漏洞/i,
    securityIcon,
  ],
  [
    /browser|desktop|computer-use|electron|chrome|cloud-env|sites-remix|\bweb\b|网页|浏览器|桌面|云电脑/i,
    browserIcon,
  ],
  [
    /design|frontend|interface|\bui\b|\bux\b|\bcss\b|statusline|layout|theme|visual|设计|前端|界面|视觉/i,
    designIcon,
  ],
  [
    /agent|subagent|schedule|workflow|paseo|plugin|skill-installer|find-skills|superpowers|branch|dispatch|match-settings|space|ponytail|pet|协作|日程|流程|智能体|插件|安装/i,
    workflowIcon,
  ],
  [
    /code|coding|java|py-|python|refactor|test|review|\bgit\b|worktree|verif|compile|debug|lint|代码|编程|重构|测试|评审/i,
    codeIcon,
  ],
  [
    /writ|book|news|video|media|research|data|file|doc|page|empirical|写作|研究|资料|新闻|视频|文档|数据|文件/i,
    knowledgeIcon,
  ],
];

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function resolveSkillCategoryIcon(name: string, description?: string): string {
  const primary = name.trim();
  const secondary = description?.trim() ?? '';
  for (const [pattern, icon] of CATEGORY_MATCHERS) {
    if (primary && pattern.test(primary)) return icon;
  }
  for (const [pattern, icon] of CATEGORY_MATCHERS) {
    if (secondary && pattern.test(secondary)) return icon;
  }
  return CATEGORY_ICONS[stableHash(primary || secondary || 'skill') % CATEGORY_ICONS.length]!;
}

export function SkillCategoryIcon({ name, description }: { name: string; description?: string }) {
  return (
    <span className="settings-icon-well skill-icon-well" aria-hidden="true">
      <img src={resolveSkillCategoryIcon(name, description)} alt="" draggable={false} />
    </span>
  );
}
