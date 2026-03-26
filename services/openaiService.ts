import { GenerateResult, OutputFormats, SalesInput, TemplateType } from '../types';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = 'gpt-4o-mini';

function buildTemplateFocus(template: TemplateType): string {
  switch (template) {
    case 'Fashion':
      return 'Tập trung vào phong cách, xu hướng, form dáng, sự tự tin và phối đồ.';
    case 'Food':
      return 'Tập trung vào hương vị, chất lượng nguyên liệu, thơm ngon ngay lập tức và tiện lợi.';
    case 'Beauty':
      return 'Tập trung vào hiệu quả, cảm nhận khi dùng, thành phần nổi bật và sự tự tin làm đẹp.';
  }
}

function buildPrompt(input: SalesInput): string {
  return [
    'Bạn là chuyên gia viết content bán hàng TikTok Shop tại Việt Nam.',
    'Nhiệm vụ: tạo NỘI DUNG BÁN HÀNG theo dạng JSON DUY NHẤT (không kèm văn bản khác).',
    '',
    'Yêu cầu chung:',
    '- Viết tiếng Việt tự nhiên, như người bán hàng thật',
    '- Ngắn gọn nhưng “chốt” tốt, hợp TikTok Shop',
    '- Có emoji vừa đủ',
    '- Đảm bảo có giá và USP rõ ràng',
    '- Có CTA cụ thể để người xem bấm mua',
    '',
    'Định dạng JSON (bắt buộc):',
    '{',
    '  "shortCaption": "caption ngắn (1-2 câu) + hook + CTA + 3-5 hashtag",',
    '  "longCaption": "caption dài hơn (3-5 câu) + câu chuyện ngắn + CTA + 5-8 hashtag",',
    '  "tiktokVideoScript": "kịch bản nói/đọc + gợi ý cảnh quay/điểm nhấn + CTA (chia dòng rõ ràng)"',
    '}',
    '',
    'Template focus:',
    buildTemplateFocus(input.template),
    '',
    `Tên sản phẩm: ${input.productName}`,
    `Giá: ${input.price}`,
    `Điểm nổi bật (USP): ${input.usp}`,
  ].join('\n');
}

function buildMockOutputs(input: SalesInput): OutputFormats {
  const baseShort = `Deal xịn ${input.productName} ${input.price} ✨ ${input.usp}`;
  const baseCTA = 'Chốt đơn ngay trên TikTok Shop để nhận ưu đãi hôm nay nhé 🛒';
  const hashtags =
    input.template === 'Fashion'
      ? '#tiktokshop #hangnu #phoiDo #dealhot #muangay'
      : input.template === 'Food'
        ? '#tiktokshop #doAnNgon #monngonMoi #dealhot #muangay'
        : '#tiktokshop #skincare #lamdep #dealhot #muangay';

  const shortCaption = `${baseShort} ${baseCTA} ${hashtags}`;

  const longCaption = [
    `Ai đang tìm ${input.productName} thì coi ngay nè 😍`,
    `Giá chỉ ${input.price} thôi nha! ${input.usp} là điểm khiến mình mê đó.`,
    input.template === 'Fashion'
      ? 'Mặc lên form đẹp, tôn dáng, dễ phối với nhiều style luôn.'
      : input.template === 'Food'
        ? 'Vị đậm đà, ăn là “wow” liền, tiện mang đi cũng ngon.'
        : 'Cảm giác dùng dễ chịu, da nhìn khỏe hơn từng ngày.',
    baseCTA,
    'Nhiều đơn là hết nhanh đó nha! ⏳',
    hashtags.replace('#dealhot', '#giamgia').replace('#muangay', '#chotdon'),
  ].join(' ');

  const tiktokVideoScript = [
    '🎬 Hook: “Chỉ với ' + input.price + '… bạn sẽ có ' + input.productName + ' không?”',
    '📌 Giới thiệu: “Mình đang dùng vì điểm nổi bật: ' + input.usp + '.”',
    '👀 Trải nghiệm nhanh (gợi ý quay): cận cảnh, highlight texture/form/nhìn hiệu quả',
    `💥 Lý do mua: “Giá ${input.price} + USP ${input.usp} = đáng thử liền!”`,
    '🛍️ CTA: “Bấm vào TikTok Shop, chọn đúng mẫu, đặt ngay để nhận ưu đãi hôm nay nha 🛒”',
    '🧷 Kết: “Đừng quên follow để xem thêm deal mỗi ngày!”',
  ].join('\n');

  return {
    shortCaption: shortCaption.trim(),
    longCaption: longCaption.trim(),
    tiktokVideoScript: tiktokVideoScript.trim(),
  };
}

function extractJsonObject(text: string): string | null {
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  return text.slice(firstBrace, lastBrace + 1);
}

export async function generateSalesContent(
  input: SalesInput
): Promise<GenerateResult> {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  if (!apiKey) {
    return buildMockOutputs(input);
  }

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content:
            'You are an expert Vietnamese TikTok Shop sales copywriter. Output must follow the JSON schema given by the user.',
        },
        {
          role: 'user',
          content: buildPrompt(input),
        },
      ],
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Cannot generate content right now.');
  }

  const data = await response.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from AI service.');

  const jsonText = extractJsonObject(content) ?? content;
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('AI returned invalid JSON. Please try again.');
  }

  const result = parsed as Partial<OutputFormats> | null;
  if (
    !result ||
    typeof result.shortCaption !== 'string' ||
    typeof result.longCaption !== 'string' ||
    typeof result.tiktokVideoScript !== 'string'
  ) {
    throw new Error('AI returned unexpected format. Please try again.');
  }

  return {
    shortCaption: result.shortCaption.trim(),
    longCaption: result.longCaption.trim(),
    tiktokVideoScript: result.tiktokVideoScript.trim(),
  };
}
