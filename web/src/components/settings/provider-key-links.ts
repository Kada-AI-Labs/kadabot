export type ProviderKeyLink = { url: string; label: string };

export const providerKeyLinks: Readonly<Record<string, ProviderKeyLink>> = {
  e2b: { url: 'https://e2b.dev/dashboard?tab=keys', label: '获取 E2B 密钥' }, boat: { url: 'https://boat.dev', label: '获取 Boat 令牌' },
  openai: { url: 'https://platform.openai.com/api-keys', label: '获取 OpenAI 密钥' }, 'openai-codex': { url: 'https://platform.openai.com/api-keys', label: '获取 OpenAI 密钥' },
  anthropic: { url: 'https://console.anthropic.com/settings/keys', label: '获取 Anthropic 密钥' }, google: { url: 'https://aistudio.google.com/apikey', label: '获取 Google 密钥' }, gemini: { url: 'https://aistudio.google.com/apikey', label: '获取 Google 密钥' },
  deepseek: { url: 'https://platform.deepseek.com/api_keys', label: '获取 DeepSeek 密钥' }, openrouter: { url: 'https://openrouter.ai/settings/keys', label: '获取 OpenRouter 密钥' },
  siliconflow: { url: 'https://cloud.siliconflow.cn/account/ak', label: '获取 SiliconFlow 密钥' }, siliconcloud: { url: 'https://cloud.siliconflow.cn/account/ak', label: '获取 SiliconFlow 密钥' },
  xai: { url: 'https://console.x.ai/', label: '获取 xAI 密钥' }, grok: { url: 'https://console.x.ai/', label: '获取 xAI 密钥' }, groq: { url: 'https://console.groq.com/keys', label: '获取 Groq 密钥' }, mistral: { url: 'https://console.mistral.ai/api-keys/', label: '获取 Mistral 密钥' },
  moonshotai: { url: 'https://platform.moonshot.ai/console/api-keys', label: '获取 Moonshot 密钥' }, moonshot: { url: 'https://platform.moonshot.ai/console/api-keys', label: '获取 Moonshot 密钥' }, 'moonshotai-cn': { url: 'https://platform.moonshot.cn/console/api-keys', label: '获取 Kimi 密钥' }, kimi: { url: 'https://platform.moonshot.cn/console/api-keys', label: '获取 Kimi 密钥' }, 'kimi-coding': { url: 'https://platform.moonshot.cn/console/api-keys', label: '获取 Kimi 密钥' },
  minimax: { url: 'https://platform.minimax.io/user-center/basic-information/interface-key', label: '获取 MiniMax 密钥' }, 'minimax-cn': { url: 'https://platform.minimaxi.com/user-center/basic-information/interface-key', label: '获取 MiniMax 密钥' },
  zai: { url: 'https://open.bigmodel.cn/usercenter/apikeys', label: '获取智谱密钥' }, 'zai-coding-cn': { url: 'https://open.bigmodel.cn/usercenter/apikeys', label: '获取智谱密钥' }, zhipu: { url: 'https://open.bigmodel.cn/usercenter/apikeys', label: '获取智谱密钥' }, fireworks: { url: 'https://fireworks.ai/account/api-keys', label: '获取 Fireworks 密钥' }, together: { url: 'https://api.together.xyz/settings/api-keys', label: '获取 Together 密钥' }, cerebras: { url: 'https://cloud.cerebras.ai/', label: '获取 Cerebras 密钥' }, huggingface: { url: 'https://huggingface.co/settings/tokens', label: '获取 Hugging Face 令牌' }, nvidia: { url: 'https://build.nvidia.com/settings/api-keys', label: '获取 NVIDIA 密钥' }, baseten: { url: 'https://app.baseten.co/settings/api_keys', label: '获取 Baseten 密钥' },
  vercel: { url: 'https://vercel.com/account/tokens', label: '获取 Vercel 令牌' }, 'vercel-ai-gateway': { url: 'https://vercel.com/account/tokens', label: '获取 Vercel 令牌' }, cloudflare: { url: 'https://dash.cloudflare.com/profile/api-tokens', label: '获取 Cloudflare 令牌' }, 'cloudflare-ai-gateway': { url: 'https://dash.cloudflare.com/profile/api-tokens', label: '获取 Cloudflare 令牌' }, 'cloudflare-workers-ai': { url: 'https://dash.cloudflare.com/profile/api-tokens', label: '获取 Cloudflare 令牌' },
  azure: { url: 'https://portal.azure.com/', label: '前往 Azure 控制台' }, 'azure-openai': { url: 'https://portal.azure.com/', label: '前往 Azure 控制台' }, 'amazon-bedrock': { url: 'https://console.aws.amazon.com/bedrock/', label: '前往 AWS Bedrock' }, bedrock: { url: 'https://console.aws.amazon.com/bedrock/', label: '前往 AWS Bedrock' }, 'google-vertex': { url: 'https://console.cloud.google.com/vertex-ai', label: '前往 Vertex AI' },
};

export function providerKeyLink(id: string, options?: { region?: 'cn' | 'intl' }): ProviderKeyLink | undefined {
  const normalized = id.trim().toLowerCase();
  if (['qwen', 'qwen-token-plan', 'qwen-token-plan-cn', 'qwen-token-plan-individual'].includes(normalized)) {
    return options?.region === 'intl'
      ? { url: 'https://modelstudio.console.alibabacloud.com/?tab=playground#/api-key', label: '获取阿里云国际密钥' }
      : { url: 'https://bailian.console.aliyun.com/?apiKey=1', label: '获取阿里云百炼密钥' };
  }
  return providerKeyLinks[normalized];
}
