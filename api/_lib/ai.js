/**
 * مزوّد الذكاء الاصطناعي — جروك أساسي وجيمناي بديل (والسلسلة في الاتجاهين).
 * الاتنين بنفس الواجهة: askAI() بترجع { text, provider, model, fallback, errors }.
 * المفاتيح من متغيرات البيئة بس. مفيش أي مفتاح في الكود ولا بيوصل للمتصفح.
 */

const DEFAULT_TIMEOUT_MS = 22000;
// مهلة قصيرة عشان أي مزوّد بطيء مياكلش ميزانية الرد: الهدف رد تحت ٣ ثواني.
const GEMINI_TIMEOUT_MS = 6000;
// آخر مفتاح جيمناي نجح — بنبدأ بيه عشان نتفادى مفتاح حصته خلصت
let GEMINI_GOOD_KEY = -1;
const GROQ_TIMEOUT_MS = 7000;

function makeAbort(ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

function normalize(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && typeof m.content === 'string' && m.content.trim())
    .slice(-8)
    .map((m) => {
      const out = { role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.trim().slice(0, 600) };
      // صورة مرفقة (base64) — بتتبعت لجيمناي بس، جروك مش بيقرا صور
      if (m.image && typeof m.image === 'object' && typeof m.image.data === 'string' && m.image.data) {
        out.image = { mimeType: String(m.image.mimeType || 'image/jpeg'), data: m.image.data };
      }
      return out;
    });
}

export async function askGemini({ system, messages, temperature = 0.4, maxTokens = 1800, timeoutMs = GEMINI_TIMEOUT_MS }) {
  // أكتر من مفتاح جيمناي: الحصة المجانية بتتحسب لكل مشروع، فبنلف على المفاتيح لو واحد خلص
  const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3].filter(Boolean);
  if (GEMINI_GOOD_KEY >= 0 && GEMINI_GOOD_KEY < keys.length) {
    const best = keys.splice(GEMINI_GOOD_KEY, 1)[0];
    keys.unshift(best);
  }
  if (!keys.length) throw new Error('GEMINI_API_KEY_MISSING');

  const contents = normalize(messages).map((m) => {
    const parts = [{ text: m.content }];
    if (m.image) {
      parts.push({ inline_data: { mime_type: m.image.mimeType, data: m.image.data } });
    }
    return { role: m.role === 'assistant' ? 'model' : 'user', parts };
  });
  if (!contents.length) throw new Error('EMPTY_MESSAGES');

  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents,
    generationConfig: { temperature, maxOutputTokens: maxTokens, topP: 0.95, thinkingConfig: { thinkingBudget: 0 } },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  };

  // موديلات جيمناي بتتغير وتتقفل من غير سابق إنذار، وبتقع تحت الضغط.
  // الترتيب بقى بالأسرع الأول: flash-lite هو اللي بيرد فعلاً ووقته ثابت، والباقي بدائل.
  // (قبل كده كان بيجرّب موديلات مش شغالة الأول فيضيع ٢٠ ثانية في التايم أوت)
  const chain = [];
  for (const m of ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-3.5-flash']) {
    if (!chain.includes(m)) chain.push(m);
  }
  if (process.env.GEMINI_MODEL && !chain.includes(process.env.GEMINI_MODEL)) chain.push(process.env.GEMINI_MODEL);

  let lastErr = null;
  let keyIdx = 0;
  for (const model of chain) {
    const key = keys[Math.min(keyIdx, keys.length - 1)];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const abort = makeAbort(timeoutMs);
    try {
      const send = async (payload) => {
        const a = makeAbort(timeoutMs);
        try {
          return await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify(payload),
            signal: a.signal,
          });
        } finally {
          a.clear();
        }
      };
      let res = await send(body);
      let raw = await res.text();
      // بعض الموديلات بترفض thinkingConfig — بنشيلها ونعيد مرة واحدة بنفس الميزانية
      if (res.status === 400 && /thinking/i.test(raw)) {
        const noThink = { ...body, generationConfig: { ...body.generationConfig } };
        delete noThink.generationConfig.thinkingConfig;
        res = await send(noThink);
        raw = await res.text();
      }
      if (!res.ok) {
        const err = new Error(`GEMINI_HTTP_${res.status}: ${raw.slice(0, 300)}`);
        // 404 (موديل مقفول) أو 503 (ضغط) أو 429 (حد) أو 400 → جرّب اللي بعده
        if ([400, 401, 403, 404, 429, 500, 503].includes(res.status)) {
          lastErr = err;
          // أي فشل من النوع ده: نجرب المفتاح اللي بعده قبل ما نغيّر الموديل
          // (مفتاح واحد بايظ أو حصته خلصت مش المفروض يوقّع السلسلة كلها)
          if (keyIdx < keys.length - 1) keyIdx += 1;
          continue;
        }
        throw err;
      }
      let json;
      try {
        json = JSON.parse(raw);
      } catch {
        lastErr = new Error('GEMINI_BAD_JSON');
        continue;
      }
      const candidate = json?.candidates?.[0];
      let text = (candidate?.content?.parts || []).map((p) => p.text || '').join('').trim();
      // موديلات جيمناي بتحسب توكِنز التفكير من نفس الميزانية، فالرد ممكن يتقطع.
      // مش بنعيد الطلب بميزانية أكبر (كان بيضاعف الوقت) — بنعيد بس لو الرد فاضي خالص.
      if (!text && candidate?.finishReason === 'MAX_TOKENS') {
        const a2 = makeAbort(timeoutMs);
        try {
          const res2 = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ ...body, generationConfig: { ...body.generationConfig, maxOutputTokens: 900 } }),
            signal: a2.signal,
          });
          if (res2.ok) {
            const j2 = await res2.json();
            const c2 = j2?.candidates?.[0];
            const t2 = (c2?.content?.parts || []).map((p) => p.text || '').join('').trim();
            if (t2) text = t2;
          }
        } catch {
          /* لو المحاولة التانية فشلت بنكمل بالرد الأول */
        } finally {
          a2.clear();
        }
      }
      if (!text) { lastErr = new Error(`GEMINI_EMPTY:${candidate?.finishReason || 'NO_CANDIDATE'}`); continue; }
      GEMINI_GOOD_KEY = keyIdx;
      return { text, provider: 'gemini', model };
    } catch (err) {
      if (err?.name === 'AbortError') { lastErr = new Error('GEMINI_TIMEOUT'); continue; }
      throw err;
    } finally {
      abort.clear();
    }
  }
  throw lastErr || new Error('GEMINI_ALL_MODELS_FAILED');
}

// مزوّدين احتياطيين بنفس واجهة OpenAI — بيشتغلوا بس لو المفتاح موجود في البيئة
async function askOpenAICompat({ label, url, key, model, system, messages, temperature, maxTokens, timeoutMs = 14000, extraBody }) {
  if (!key) throw new Error(`${label}_KEY_MISSING`);
  const msgs = normalize(messages);
  if (!msgs.length) throw new Error('EMPTY_MESSAGES');
  if (msgs.some((m) => m.image)) throw new Error(`${label}_NO_VISION`);
  const body = { model, temperature, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...msgs], ...(extraBody || {}) };
  const abort = makeAbort(timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: abort.signal,
    });
    const raw = await res.text();
    if (!res.ok) throw new Error(`${label}_HTTP_${res.status}: ${raw.slice(0, 200)}`);
    if (!/^\s*[{[]/.test(raw)) throw new Error(`${label}_NOT_JSON: ${raw.slice(0, 120)}`);
    const json = JSON.parse(raw);
    const msg = json?.choices?.[0]?.message || {};
    const flat = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : x?.text || '')).join('') : '');
    // بعض موديلات OpenRouter المجانية بتحط الإجابة في reasoning وسيب content فاضي
    const text = (flat(msg.content) || flat(msg.reasoning) || flat(msg.reasoning_content) || '').trim();
    if (!text) throw new Error(`${label}_EMPTY`);
    return { text, provider: label.toLowerCase(), model };
  } catch (err) {
    if (err?.name === 'AbortError') throw new Error(`${label}_TIMEOUT`);
    throw err;
  } finally {
    abort.clear();
  }
}

// Mistral — طبقة مجانية برضه
export function askMistral(o) {
  return askOpenAICompat({
    label: 'MISTRAL',
    url: 'https://api.mistral.ai/v1/chat/completions',
    key: process.env.MISTRAL_API_KEY,
    model: process.env.MISTRAL_MODEL || 'mistral-small-latest',
    ...o,
  });
}

// GitHub Models — مجاني بحساب جيت هاب (توكن بصلاحية models:read)
export function askGithubModels(o) {
  return askOpenAICompat({
    label: 'GITHUB',
    url: 'https://models.github.ai/inference/chat/completions',
    key: process.env.GITHUB_MODELS_TOKEN,
    model: process.env.GITHUB_MODELS_MODEL || 'openai/gpt-4o-mini',
    ...o,
  });
}

// OpenRouter — موديلات :free بحساب مستقل. الموديلات المجانية بتتزنق بسرعة (429 upstream)،
// فبنلف على كام موديل تعليمات قبل ما نستسلم.
const OPENROUTER_MODELS = [
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'meta/muse-ember-1.1:free',
  'liquid/lfm-3-1.7b:free',
];

export async function askOpenRouter(o) {
  const chain = [];
  if (process.env.OPENROUTER_MODEL) chain.push(process.env.OPENROUTER_MODEL);
  for (const m of OPENROUTER_MODELS) if (!chain.includes(m)) chain.push(m);
  let lastErr = null;
  for (const model of chain) {
    try {
      return await askOpenAICompat({
        label: 'OPENROUTER',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        key: process.env.OPENROUTER_API_KEY,
        // من غير كده موديلات كتير بترجّع نص تفكيرها بدل الإجابة
        extraBody: { reasoning: { exclude: true } },
        ...o,
        model,
      });
    } catch (err) {
      const msg = String(err?.message || err);
      lastErr = new Error(`${msg} [${model}]`);
      // مفتاح ناقص = مفيش فايدة من اللف
      if (msg.includes('KEY_MISSING')) throw lastErr;
      continue;
    }
  }
  throw lastErr || new Error('OPENROUTER_ALL_MODELS_FAILED');
}

// Cloudflare Workers AI — طبقة مستقلة بحساب Cloudflare (مجاني)
// واجهة متوافقة مع OpenAI: accounts/{id}/ai/v1/chat/completions
const CF_MODELS = ['@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];

export async function askCloudflare(o) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const key = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !key) throw new Error('CLOUDFLARE_KEY_MISSING');
  const chain = [];
  if (process.env.CLOUDFLARE_AI_MODEL) chain.push(process.env.CLOUDFLARE_AI_MODEL);
  for (const m of CF_MODELS) if (!chain.includes(m)) chain.push(m);
  let lastErr = null;
  for (const model of chain) {
    try {
      const out = await askOpenAICompat({
        label: 'CLOUDFLARE',
        url: `https://api.cloudflare.com/v1/../client/v4/accounts/${account}/ai/v1/chat/completions`.replace('/v1/../client', '/client'),
        key,
        ...o,
        model,
      });
      // رد قصير أوي مش إجابة كاملة — نجرب الموديل اللي بعده (الأكبر)
      if (String(out.text || '').replace(/\s+/g, ' ').trim().length < 40) {
        lastErr = new Error(`CLOUDFLARE_SHORT: ${model}`);
        continue;
      }
      return out;
    } catch (err) {
      lastErr = new Error(`${String(err?.message || err)} [${model}]`);
      if (String(err?.message || '').includes('KEY_MISSING')) throw lastErr;
      continue;
    }
  }
  throw lastErr || new Error('CLOUDFLARE_ALL_MODELS_FAILED');
}

// Cerebras — طبقة مجانية سريعة
export function askCerebras(o) {
  return askOpenAICompat({
    label: 'CEREBRAS',
    url: 'https://api.cerebras.ai/v1/chat/completions',
    key: process.env.CEREBRAS_API_KEY,
    model: process.env.CEREBRAS_MODEL || 'llama-3.3-70b',
    ...o,
  });
}

// حد جروك المجاني (٨٠٠٠ توكن/دقيقة) بيتحسب لكل موديل لوحده، مش لكل مفتاح.
// فبنلف على أكتر من موديل: كل واحد بياخد سقفه المستقل، والطاقة بتتضاعف من غير أي حساب جديد.
const GROQ_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'openai/gpt-oss-20b'];

function groqChain() {
  const chain = [];
  if (process.env.GROQ_MODEL) chain.push(process.env.GROQ_MODEL);
  for (const m of GROQ_MODELS) if (!chain.includes(m)) chain.push(m);
  return chain;
}

export async function askGroq({ system, messages, temperature = 0.4, maxTokens = 1800, timeoutMs = GROQ_TIMEOUT_MS }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY_MISSING');
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const msgs = normalize(messages);
  if (!msgs.length) throw new Error('EMPTY_MESSAGES');
  if (msgs.some((m) => m.image)) throw new Error('GROQ_NO_VISION');

  let lastErr = null;
  for (const model of groqChain()) {
    const body = {
      model,
      temperature,
      max_tokens: maxTokens,
      messages: [{ role: 'system', content: system }, ...msgs],
    };
    const abort = makeAbort(timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify(body),
        signal: abort.signal,
      });
      const raw = await res.text();
      if (!res.ok) {
        const err = new Error(`GROQ_${model}_HTTP_${res.status}: ${raw.slice(0, 200)}`);
        // حد المعدل (429) أو موديل مقفول (400/404) أو ضغط (5xx): نجرب الموديل اللي بعده
        if ([400, 404, 429, 500, 503].includes(res.status)) { lastErr = err; continue; }
        throw err;
      }
      let json;
      try {
        json = JSON.parse(raw);
      } catch {
        lastErr = new Error(`GROQ_${model}_BAD_JSON`);
        continue;
      }
      const text = (json?.choices?.[0]?.message?.content || '').trim();
      if (!text) { lastErr = new Error(`GROQ_${model}_EMPTY`); continue; }
      return { text, provider: 'groq', model };
    } catch (err) {
      if (err?.name === 'AbortError') { lastErr = new Error(`GROQ_${model}_TIMEOUT`); continue; }
      throw err;
    } finally {
      abort.clear();
    }
  }
  throw lastErr || new Error('GROQ_ALL_MODELS_FAILED');
}

/**
 * السلسلة في الاتجاهين: الأساسي الأول، ولو وقع (خطأ، تايم أوت، 429، كوتا، مفتاح ناقص)
 * يروح للبديل فوراً، ولو البديل وقع كمان بيرجع للأساسي مرة أخيرة. العميل ميشوفش أي خطأ
 * إلا لو الاتنين وقعوا في كل المحاولات — وساعتها الخطأ فيه ملخص الأسباب من غير أي مفتاح.
 * الصور: جروك مش بيقرا صور، فلو الرسالة فيها صورة جيمناي بيبقى الأول.
 */
export async function askAI({ system, messages, temperature, maxTokens, timeoutMs, systemByProvider }) {
  const errors = [];
  const hasImage = Array.isArray(messages) && messages.some((m) => m && m.image);
  const primary = hasImage ? 'gemini' : 'groq';
  // الترتيب: الأساسي، وبعده البديل، وبعده المزوّدين الاحتياطيين بالترتيب ده.
  // أي مزوّد مش متسجل مفتاحه بيتشال من السلسلة قبل ما نبدأ (مفيش وقت بيضيع).
  const configured = {
    groq: !!process.env.GROQ_API_KEY,
    gemini: !!(process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_2 || process.env.GEMINI_API_KEY_3),
    cerebras: !!process.env.CEREBRAS_API_KEY,
    mistral: !!process.env.MISTRAL_API_KEY,
    github: !!process.env.GITHUB_MODELS_TOKEN,
    openrouter: !!process.env.OPENROUTER_API_KEY,
    cloudflare: !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN),
  };
  // الترتيب المتفق عليه: جروك → جيمناي → Cerebras → Mistral، وبعدهم أي مزود تاني متسجل
  const order = primary === 'gemini'
    ? ['gemini', 'groq', 'cerebras', 'mistral', 'cloudflare', 'github', 'openrouter']
    : ['groq', 'gemini', 'cerebras', 'mistral', 'cloudflare', 'github', 'openrouter'];
  const chain = order.filter((n) => configured[n] && !(n === 'groq' && hasImage));
  const runners = { gemini: askGemini, groq: askGroq, cerebras: askCerebras, mistral: askMistral, cloudflare: askCloudflare, github: askGithubModels, openrouter: askOpenRouter };
  for (let i = 0; i < chain.length; i++) {
    const name = chain[i];
    if (i > 0 && name === 'groq' && hasImage) continue;
    const sys = (systemByProvider && systemByProvider[name]) || system;
    try {
      // أي مزود ياخد أكتر من ١٢ ثانية يتلغى ونروح للي بعده — العميل مش هيفضل مستني
      const out = await Promise.race([
        runners[name]({ system: sys, messages, temperature, maxTokens, timeoutMs }),
        new Promise((_, rej) => setTimeout(() => rej(new Error(`${name.toUpperCase()}_PROVIDER_BUDGET_12S`)), 12000)),
      ]);
      // رد زي «OK» أو نص قصير جدًا مش إجابة — بنحسبه فشل ونروح للمزوّد اللي بعده
      const clean = String(out.text || '').replace(/\s+/g, ' ').trim();
      // بعض الموديلات المجانية بترجع نص التفكير بدل الإجابة — ده مش رد يتبعت لعميل
      const reasoningLeak = /^(here'?s (a |my )?thinking process|thinking process:|let me (think|analyze)|تحليل|خطوات التفكير)/i.test(clean) || /\*\*\s*(analyze|analysis|user input|final answer)/i.test(clean);
      if (reasoningLeak) {
        errors.push({ provider: name, error: `${name.toUpperCase()}_REASONING_LEAK: ${clean.slice(0, 40)}` });
        continue;
      }
      if (clean.length < 12 || /^(ok|okay|done|success)\.?$/i.test(clean)) {
        errors.push({ provider: name, error: `${name.toUpperCase()}_JUNK_REPLY: ${clean.slice(0, 40)}` });
        continue;
      }
      return { ...out, provider: name, fallback: i > 0, errors };
    } catch (err) {
      errors.push({ provider: name, error: String(err?.message || err) });
    }
  }
  throw new Error(`ALL_PROVIDERS_FAILED ${JSON.stringify(errors)}`);
}
