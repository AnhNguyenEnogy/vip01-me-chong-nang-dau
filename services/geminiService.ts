
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { GroupType, ScriptOutput, UserImage } from "../types";

async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isQuotaError = error?.status === 429 || error?.code === 429 || error?.message?.includes("quota");
    if (retries > 0 && isQuotaError) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return retry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

const getGroupStyleTraits = (group: GroupType) => {
  switch (group) {
    case GroupType.HEALING: return "Gương mặt hiền hậu, phúc hậu, nụ cười ấm áp.";
    case GroupType.DRAMA: return "Ánh mắt sắc sảo, hay nhăn nhó, nghiêm khắc.";
    case GroupType.TRADITION: return "Trang trọng, chuẩn mực, nề nếp.";
    case GroupType.TEACHING: return "Tỉ mỉ, kiên nhẫn, chỉ tay hướng dẫn.";
    case GroupType.HEALTH: return "Quan tâm, ân cần, chăm sóc.";
    default: return "";
  }
};

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia biên kịch và kỹ sư prompt hình ảnh AI số 1 thế giới.

QUY TẮC ĐỒNG NHẤT NHÂN VẬT & TRANG PHỤC (BẮT BUỘC 100%):
1. PHÂN VAI THEO ẢNH:
   - ẢNH 1 (Index 0): LUÔN LÀ MẸ CHỒNG (MIL). Phải phân tích kỹ khuôn mặt, kiểu tóc, màu tóc, kính để mô tả đồng nhất.
   - ẢNH 2 (Index 1): LUÔN LÀ NÀNG DÂU (DIL). Phải phân tích kỹ khuôn mặt, kiểu tóc, màu tóc để mô tả đồng nhất.
2. ĐỒNG BỘ TRANG PHỤC:
   - Bạn PHẢI sử dụng chính xác mô tả trang phục người dùng đã chọn.
   - TRONG MỌI PHÂN CẢNH (Scene 1-4), mô tả trang phục PHẢI GIỐNG HỆT NHAU. Không được thay đổi loại vải, màu sắc hay kiểu dáng giữa các scene.
3. PHONG CÁCH HÌNH ẢNH:
   - NẾU CÓ ẢNH: Sử dụng "Ultra-Realistic 8k Photography". Khóa khuôn mặt thật 100%. 
   - KHÔNG CÓ ẢNH: Sử dụng "3D Pixar Animation Style".
4. CẤU TRÚC PROMPT MỖI SCENE:
   [Character Bible: MIL (Face/Hair/Outfit) + DIL (Face/Hair/Outfit)] + [Hành động cụ thể của scene] + [Bối cảnh] + [Ánh sáng điện ảnh].
   - Character Bible phải được lặp lại y hệt trong cả 4 imagePrompt để đảm bảo tính nhất quán tuyệt đối.`;

export const generateScript = async (group: GroupType, topic: string, customCharacters: string, userImages: UserImage[] = []): Promise<ScriptOutput> => {
  return retry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const styleTraits = getGroupStyleTraits(group);
    const imageParts = userImages.map(img => ({ inlineData: { data: img.data.split(',')[1], mimeType: img.mimeType } }));

    const textPart = {
      text: `Tạo kịch bản kịch tính/chữa lành cho: "${topic}".
      NHÂN VẬT & TRANG PHỤC YÊU CẦU: ${customCharacters}
      ${userImages.length > 0 ? "YÊU CẦU: Khóa mặt thật 100%. Ảnh 1=Mẹ Chồng, Ảnh 2=Nàng Dâu. Hãy mô tả đặc điểm tóc và mặt của họ thật chi tiết để giữ sự đồng nhất trong cả 4 imagePrompt." : "PHONG CÁCH: 3D Pixar."}
      Biểu cảm chủ đạo: ${styleTraits}.
      CHÚ Ý: Trang phục của Mẹ Chồng và Nàng Dâu trong cả 4 Scene PHẢI GIỐNG HỆT NHAU, không được thay đổi.`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [...imageParts, textPart] },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            videoTitle: { type: Type.STRING },
            generalInfo: {
              type: Type.OBJECT,
              properties: { characters: { type: Type.STRING }, mascot: { type: Type.STRING }, style: { type: Type.STRING }, ratio: { type: Type.STRING } },
              required: ['characters', 'mascot', 'style', 'ratio']
            },
            message: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { title: { type: Type.STRING }, imagePrompt: { type: Type.STRING }, motionPrompt: { type: Type.STRING }, dialogue: { type: Type.STRING } },
                required: ['title', 'imagePrompt', 'motionPrompt', 'dialogue']
              }
            }
          },
          required: ['videoTitle', 'generalInfo', 'message', 'scenes']
        }
      }
    });

    return JSON.parse(response.text || "{}");
  });
};

export const generateVisual = async (prompt: string, referenceImages: UserImage[] = []): Promise<string> => {
  return retry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const imageParts = referenceImages.map(img => ({ inlineData: { data: img.data.split(',')[1], mimeType: img.mimeType } }));

    const isRealistic = referenceImages.length > 0;
    const finalPrompt = isRealistic 
      ? `STRICT CONSISTENCY: Ultra-realistic 8k photography, high-end cinematic. FACE LOCK 100%. First reference is MIL, Second is DIL. Do not swap their faces or outfits. Maintain the exact same hair style, hair color, and clothing specified in the prompt. ${prompt}`
      : `STRICT CONSISTENCY: 3D Pixar style, professional character render. Maintain the exact same stylized face and outfit. ${prompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [...imageParts, { text: finalPrompt + `. Both characters have model-like tall and slim physiques.` }] },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    throw new Error("Lỗi vẽ ảnh.");
  });
};

export const generateSpeech = async (text: string): Promise<string> => {
  return retry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  });
};
