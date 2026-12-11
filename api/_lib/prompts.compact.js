/**
 * نسخة مضغوطة من دستور مساعد العملاء — بتتبعت لجروك بس.
 *
 * السبب: خطة جروك المجانية سقفها ٨٠٠٠ توكن في الدقيقة، والدستور الكامل لوحده
 * ٧٢٣٤ توكن، فكل طلب كان بيرجع 413 rate_limit_exceeded قبل ما الموديل يشتغل.
 *
 * بنشيل الأقسام اللي فيها تكرار أو تفصيل مش لازم لكل سؤال (الباكدجات، الأمثلة، قائمة التحقق،
 * توثيق الحقول) عشان الطلب يدخل في سقف جروك. القواعد الأساسية والتحويل والأسلوب فاضلين.
 * جيمناي بياخد الدستور الكامل.
 */
import { CUSTOMER_SYSTEM_PROMPT } from './prompts.generated.js';

const DROP = ['4', '5', '6', '8', '10', '12', '13', '14', '15', '16'];
const RULE = '='.repeat(68);

function stripSections(text) {
  const parts = String(text || '').split(/={20,}\n(\[\d+\][^\n]*)\n={20,}\n/);
  if (parts.length < 3) return String(text || '');
  let out = parts[0] || '';
  for (let i = 1; i < parts.length; i += 2) {
    const header = parts[i] || '';
    const body = parts[i + 1] || '';
    const num = (header.match(/\[(\d+)\]/) || [])[1] || '';
    if (DROP.includes(num)) continue;
    out += `${RULE}\n${header}\n${RULE}\n${body}`;
  }
  return out.trim();
}

export const CUSTOMER_SYSTEM_PROMPT_COMPACT = stripSections(CUSTOMER_SYSTEM_PROMPT);
