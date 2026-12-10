/**
 * مزوّد الذكاء الاصطناعي — جروك أساسي وجيمناي بديل (والسلسلة في الاتجاهين).
 * الاتنين بنفس الواجهة: askAI() بترجع { text, provider, model, fallback, errors }.
 * المفاتيح من متغيرات البيئة بس. مفيش أي مفتاح في الكود ولا بيوصل للمتصفح.
 */

const DEFAULT_TIMEOUT_MS = 22000;

function makeAbort(ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

function normalize(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => {
      const out = { role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.trim().slice(0, 4000) };
      // صورة مرفقة (base64) — بتتبعت لجيمناي بس، جروك مش بيقرا صور
      if (m.image && typeof m.image === 'object' && typeof m.image.data === 'string' && m.image.data) {
        out.image = { mimeType: String(m.image.mimeType || 'image/jpeg'), data: m.image.data };
      }
      return out;
    });
}

export async function askGemini({ system, messages, temperature = 0.4, maxTokens = 1800, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY_MISSING');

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
    generationConfig: { temperature, maxOutputTokens: maxTokens, topP: 0.95 },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  };

  // موديلات جيمناي بتتغير وتتقفل من غير سابق إنذار، وبتقع تحت الضغط.
  // فبنجرب الموديل المظبوط من البيئة، وبعده سلسلة بدائل، وأول واحد يرد هو اللي بيتمشي.
  const chain = [];
  if (process.env.GEMINI_MODEL) chain.push(process.env.GEMINI_MODEL);
  for (const m of ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash']) {
    if (!chain.includes(m)) chain.push(m);
  }

  let lastErr = null;
  for (const model of chain) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const abort = makeAbort(timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: abort.signal,
      });
      const raw = await res.text();
      if (!res.ok) {
        const err = new Error(`GEMINI_HTTP_${res.status}: ${raw.slice(0, 300)}`);
        // 404 (موديل مقفول) أو 503 (ضغط) أو 429 (حد) → جرّب اللي بعده
        if ([404, 429, 503].includes(res.status)) { lastErr = err; continue; }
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
      // موديلات جيمناي بتحسب توكِنز التفكير من نفس الميزانية، فالرد ممكن يتقطع في نص الجملة.
      // لو ده حصل بنعيد الطلب مرة واحدة بميزانية أكبر.
      if (candidate?.finishReason === 'MAX_TOKENS' && maxTokens < 4000) {
        const abort2 = makeAbort(timeoutMs);
        try {
          const res2 = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({ ...body, generationConfig: { ...body.generationConfig, maxOutputTokens: 4000 } }),
            signal: abort2.signal,
          });
          if (res2.ok) {
            const j2 = await res2.json();
            const c2 = j2?.candidates?.[0];
            const t2 = (c2?.content?.parts || []).map((p) => p.text || '').join('').trim();
            if (t2.length > text.length) text = t2;
          }
        } catch {
          /* لو المحاولة التانية فشلت بنكمل بالرد الأول */
        } finally {
          abort2.clear();
        }
      }
      if (!text) { lastErr = new Error(`GEMINI_EMPTY:${candidate?.finishReason || 'NO_CANDIDATE'}`); continue; }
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

export async function askGroq({ system, messages, temperature = 0.4, maxTokens = 1800, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY_MISSING');
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const msgs = normalize(messages);
  if (!msgs.length) throw new Error('EMPTY_MESSAGES');
  if (msgs.some((m) => m.image)) throw new Error('GROQ_NO_VISION');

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
    if (!res.ok) throw new Error(`GROQ_HTTP_${res.status}: ${raw.slice(0, 300)}`);
    let json;
    try {
      json = JSON.parse(raw);
    } catch {
      throw new Error('GROQ_BAD_JSON');
    }
    const text = (json?.choices?.[0]?.message?.content || '').trim();
    if (!text) throw new Error('GROQ_EMPTY');
    return { text, provider: 'groq', model };
  } catch (err) {
    if (err?.name === 'AbortError') throw new Error('GROQ_TIMEOUT');
    throw err;
  } finally {
    abort.clear();
  }
}

/**
 * السلسلة في الاتجاهين: الأساسي الأول، ولو وقع (خطأ، تايم أوت، 429، كوتا، مفتاح ناقص)
 * يروح للبديل فوراً، ولو البديل وقع كمان بيرجع للأساسي مرة أخيرة. العميل ميشوفش أي خطأ
 * إلا لو الاتنين وقعوا في كل المحاولات — وساعتها الخطأ فيه ملخص الأسباب من غير أي مفتاح.
 * الصور: جروك مش بيقرا صور، فلو الرسالة فيها صورة جيمناي بيبقى الأول.
 */
export async function askAI({ system, messages, temperature, maxTokens, timeoutMs }) {
  const errors = [];
  const hasImage = Array.isArray(messages) && messages.some((m) => m && m.image);
  const primary = hasImage ? 'gemini' : 'groq';
  const backup = primary === 'gemini' ? 'groq' : 'gemini';
  const chain = [primary, backup, primary];
  const runners = { gemini: askGemini, groq: askGroq };
  for (let i = 0; i < chain.length; i++) {
    const name = chain[i];
    if (i > 0 && name === 'groq' && hasImage) continue;
    try {
      const out = await runners[name]({ system, messages, temperature, maxTokens, timeoutMs });
      return { ...out, provider: name, fallback: i > 0, errors };
    } catch (err) {
      errors.push({ provider: name, error: String(err?.message || err) });
    }
  }
  throw new Error(`ALL_PROVIDERS_FAILED ${JSON.stringify(errors)}`);
}
