import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Security and Payload configuration (with safe rate limits)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Add simple security headers to prevent Clickjacking and satisfy Android Webview security
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

// Lazy client initializer for Google Gen AI SDK to prevent startup crashes when API key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY 환경변수가 정의되지 않았습니다. AI Studio Applet 설정에서 등록해 주세요.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. OCR Receipt Analysis API with NAVER CLOVA OCR Support
app.post("/api/ocr", async (req, res) => {
  try {
    const { base64, mimeType, engine } = req.body;
    
    // Secure input validation sanitization
    if (!base64 || typeof base64 !== "string") {
      return res.status(400).json({ error: "이미지 데이터(base64)가 누락되었거나 비정상적입니다." });
    }

    // Sanitize base64 string to prevent input injection attacks
    const sanitizedBase64 = base64.replace(/^data:image\/\w+;base64,/, "").trim();
    if (!/^[a-zA-Z0-9+/=]+$/.test(sanitizedBase64.substring(0, 100))) {
      return res.status(400).json({ error: "유효하지 않은 Base64 포맷입니다." });
    }

    const imageMime = mimeType || "image/jpeg";
    let warningMessage = "";

    // Check if NAVER CLOVA OCR is requested and configured
    if (engine === "naver") {
      const naverUrl = process.env.NAVER_OCR_API_URL;
      const naverSecret = process.env.NAVER_OCR_SECRET_KEY;

      if (!naverUrl || !naverSecret) {
        // Fallback to Gemini OCR natively if Naver credentials are undef
        warningMessage = "NAVER CLOVA OCR 설정(URL/Secret)이 서버에 입력되지 않아 Gemini 엔진으로 대체 판독했습니다.";
      } else {
        // Prepare NAVER CLOVA API request payload
        const formatExt = imageMime.includes("png") ? "png" : imageMime.includes("pdf") ? "pdf" : "jpg";
        const naverBody = {
          images: [
            {
              format: formatExt,
              name: "receipt_scan",
              data: sanitizedBase64
            }
          ],
          requestId: `clova_and_${Date.now()}`,
          version: "V2",
          timestamp: Date.now()
        };

        try {
          // Send request with timeout safeguard
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000);

          const naverResponse = await fetch(naverUrl, {
            method: "POST",
            headers: {
              "X-OCR-SECRET-KEY": naverSecret,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(naverBody),
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);

          if (!naverResponse.ok) {
            const errText = await naverResponse.text();
            throw new Error(`Naver Gateway HTTP ${naverResponse.status}: ${errText}`);
          }

          const clovaData: any = await naverResponse.json();
          
          // 1. Extra texts from Clova General OCR fields
          const fields = clovaData.images?.[0]?.fields || [];
          const rawTextsString = fields.map((f: any) => f.inferText).filter(Boolean).join(" ");

          // 2. Extra specialized data if Clova Receipt template domain is used
          const receiptResult = clovaData.images?.[0]?.receipt?.result || {};
          
          if (!rawTextsString && Object.keys(receiptResult).length === 0) {
            throw new Error("NAVER CLOVA OCR 인식 결과 데이터가 유효하지 않습니다.");
          }

          // Feed extracted results back to Gemini for flawless JSON formatting & classification
          const ai = getAiClient();
          const clovaContext = `
            [NAVER CLOVA OCR 판독 원문]
            ${rawTextsString}
            ---
            [템플릿 분석 메타데이터]
            ${JSON.stringify(receiptResult)}
          `;

          const structuredPrompt = `
            다음은 영수증 판독 결과 원문입니다. 이 정보들을 가공하여 규격 가계부 JSON 스키마 형식으로 정제해 주세요.
            수량(count)이나 가격(price)은 가능한 양의 정수 타입으로 기입해 주세요. 만약 정보가 누락되었다면 0원 혹은 다른 단일 항목 정보(예: 총합계 기준 단일 상품 1개)로 매핑해 줍니다.
            
            [원문 데이터]
            ${clovaContext}
          `;

          const systemInstruction = `
            당신은 NAVER CLOVA OCR 데이터 보정을 위한 회계 구조 분석가입니다.
            제공된 텍스트와 메타데이터에서 상호명, 결제일자, 결제시간, 개별 품목 목록, 총액, 부가세, 지출 카테고리, 결제 수단을 정확히 도출하여 아래의 완전무결한 JSON 양식으로 출력합니다.
            
            [분류 가이드]
            - category는 다음 중 가장 적절한 하나로만 지정합니다: "식비", "교통/차량", "쇼핑/패션", "문화/여가", "마트/편의점", "의료/건강", "카페/간식", "주거/통신", "기타"
            - paymentMethod는 다음 중 가장 적절한 하나로만 지정합니다: "신용카드", "체크카드", "은행이체", "현금", "기타"
          `;

          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: [{ text: structuredPrompt }],
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                required: ["storeName", "date", "time", "items", "totalAmount", "vatAmount", "category", "paymentMethod"],
                properties: {
                  storeName: { type: Type.STRING, description: "영수증 상호 또는 가맹점 이름" },
                  date: { type: Type.STRING, description: "결제 일자 (YYYY-MM-DD)" },
                  time: { type: Type.STRING, description: "결제 시간 (HH:MM)" },
                  items: {
                    type: Type.ARRAY,
                    description: "개별 결제 품목 목록",
                    items: {
                      type: Type.OBJECT,
                      required: ["name", "price", "count"],
                      properties: {
                        name: { type: Type.STRING, description: "품목 이름" },
                        price: { type: Type.NUMBER, description: "단가" },
                        count: { type: Type.INTEGER, description: "수량" },
                      },
                    },
                  },
                  totalAmount: { type: Type.NUMBER, description: "총결제 금액" },
                  vatAmount: { type: Type.NUMBER, description: "부가가치세" },
                  category: { type: Type.STRING },
                  paymentMethod: { type: Type.STRING },
                },
              },
            },
          });

          const ocrResult = JSON.parse(response.text || "{}");
          return res.json({ success: true, result: ocrResult, source: "NAVER Clova OCR & Gemini Hybrid" });
        } catch (clovaErr: any) {
          console.error("Clova Execution Failure, falling back to Gemini:", clovaErr);
          warningMessage = `NAVER CLOVA 서버 응답 오류(${clovaErr.message})로 인해 Gemini OCR 엔진으로 자동 전환하여 처리되었습니다.`;
        }
      }
    }

    // Standard Direct Gemini multimodal OCR Parsing
    const ai = getAiClient();
    const imagePart = {
      inlineData: {
        mimeType: imageMime,
        data: sanitizedBase64,
      },
    };

    const systemInstruction = `
      당신은 고성능 영수증 분석 AI 회계 전문가입니다.
      제공된 영수증 이미지 데이터에서 텍스트를 정밀히 판독하고, 아래의 완전무결한 JSON 양식으로 추출해 주세요.
      텍스트 일부분이 흐릿하거나 훼손되었더라도 주변 인식을 통해 최대한 유추하여 정밀한 한글 이름과 숫자로 변환합니다.
      
      [분류 가이드]
      - category는 다음 중 가장 적절한 하나로만 지정합니다: "식비", "교통/차량", "쇼핑/패션", "문화/여가", "마트/편의점", "의료/건강", "카페/간식", "주거/통신", "기타"
      - paymentMethod는 다음 중 가장 적절한 하나로만 지정합니다: "신용카드", "체크카드", "은행이체", "현금", "기타"
    `;

    const prompt = "이 영수증 이미지를 정밀히 판독하여 구조화된 JSON 데이터로 파싱해 주세요.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: prompt }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["storeName", "date", "time", "items", "totalAmount", "vatAmount", "category", "paymentMethod"],
          properties: {
            storeName: {
              type: Type.STRING,
              description: "영수증의 상호명 또는 상점 이름 (예: 스타벅스 강남점)",
            },
            date: {
              type: Type.STRING,
              description: "결제 일자 (YYYY-MM-DD 형식, 만약 연도가 없으면 2026년으로 가정)",
            },
            time: {
              type: Type.STRING,
              description: "결제 시간 (HH:MM 형식)",
            },
            items: {
              type: Type.ARRAY,
              description: "구매한 품목 목록",
              items: {
                type: Type.OBJECT,
                required: ["name", "price", "count"],
                properties: {
                  name: { type: Type.STRING, description: "품목 이름" },
                  price: { type: Type.NUMBER, description: "단가 또는 품목 가격" },
                  count: { type: Type.INTEGER, description: "구매 수량" },
                },
              },
            },
            totalAmount: {
              type: Type.NUMBER,
              description: "봉사료와 세금이 포함된 최종 총결제 금액 ($ 또는 원화 정수)",
            },
            vatAmount: {
              type: Type.NUMBER,
              description: "부가가치세 (추출되지 않는 경우 총합계의 약 10%로 유추 계산하거나 0)",
            },
            category: {
              type: Type.STRING,
              description: "식비, 교통/차량, 쇼핑/패션, 문화/여가, 마트/편의점, 의료/건강, 카페/간식, 주거/통신, 기타 중 하나",
            },
            paymentMethod: {
              type: Type.STRING,
              description: "신용카드, 체크카드, 은행이체, 현금, 기타 중 하나",
            },
          },
        },
      },
    });

    const ocrResult = JSON.parse(response.text || "{}");
    return res.json({ 
      success: true, 
      result: ocrResult, 
      source: "Gemini 3.5 Native Vision OCR", 
      warning: warningMessage || undefined 
    });
  } catch (error: any) {
    console.error("OCR API Error:", error);
    return res.status(500).json({ error: "영수증 OCR 분석 중 장애가 발생했습니다: " + error.message });
  }
});

// 2. Custom Personalized Consumption Insight Report API
app.post("/api/ai-report", async (req, res) => {
  try {
    const { transactions, budgets, monthlyStats } = req.body;

    const systemInstruction = `
      당신은 은퇴 금융 설계사 및 가계 매니저 자격증을 소지한 초개인화 AI 재무 컨설턴트입니다.
      사용자의 소비 내역, 카테고리별 예산 상태, 이번달 지출 동향 데이터를 바탕으로, 아주 구체적이고 전문적인 맞춤형 소비 진단 리포트를 작성해 주세요.
      분석은 한글로 제공되어야 하며, 상투적인 잔소리 대신 구체적인 숫자 비교를 활용한 고차원적 통찰을 제공하셔야 합니다.
      반환은 오직 규정된 JSON 형태로만 이루어지도록 엄격히 지켜 주십시오.
    `;

    const userPrompt = `
      ## 사용자의 재정 상태 데이터
      1. 이번달 총 소비 트랜잭션 수: ${transactions?.length || 0}개
      2. 세부 트랜잭션 목록: ${JSON.stringify(transactions || [])}
      3. 설정된 예산 계획안: ${JSON.stringify(budgets || {})}
      4. 이번달 카테고리별 소비 합계: ${JSON.stringify(monthlyStats || {})}

      위 정보를 종합 분석하여, 소득공제 혜택 극대화 조언, 예산 초과 방지 대책, 다가올 주차 실천 행동 수칙 3가지를 포함해 구조화된 조언 보고서를 반환해 주세요.
    `;

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: userPrompt }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["overallSummary", "alertCategory", "taxDeductionTip", "actionGuidelines"],
          properties: {
            overallSummary: {
              type: Type.STRING,
              description: "이번 달 총평 및 전반적인 지출 흐름 건강도에 대한 2~3문장의 명료하고 직관적인 진단",
            },
            alertCategory: {
              type: Type.OBJECT,
              required: ["categoryName", "reason", "savingStrategy"],
              description: "지출량이 많거나 예산 소진 속도가 과도하여 즉각 경고사항이 발생하는 분야 분석",
              properties: {
                categoryName: { type: Type.STRING, description: "가장 주의가 필요한 카테고리명" },
                reason: { type: Type.STRING, description: "경고를 주는 구체적인 지표 분석상의 이유" },
                savingStrategy: { type: Type.STRING, description: "지출을 극적으로 줄이기 위한 현생활 밀착형 솔루션" },
              },
            },
            taxDeductionTip: {
              type: Type.STRING,
              description: "연말정산 및 세금 공제 요건(체크카드/신용카드 한도 비율 고려, 대중교통 등)을 효율화하기 위한 세무 공약 핵심 요약 팁",
            },
            actionGuidelines: {
              type: Type.ARRAY,
              description: "돌아오는 기간 동안 즉각 실행으로 옮길 구체적인 현실 액션 수칙 3가지",
              items: {
                type: Type.STRING,
              },
            },
          },
        },
      },
    });

    const reportResult = JSON.parse(response.text || "{}");
    return res.json({ success: true, result: reportResult });
  } catch (error: any) {
    console.error("AI Report API Error:", error);
    return res.status(500).json({ error: "AI 리포트 생성 중 장애가 발생했습니다: " + error.message });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart AI Ledger Server running on port ${PORT}`);
  });
}

startServer();
