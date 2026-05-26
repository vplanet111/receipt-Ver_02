export interface TransactionItem {
  name: string;
  price: number;
  count: number;
}

export interface Transaction {
  id: string; // 로컬 UUID 혹은 타임스탬프
  storeName: string; // 가맹점 상호명
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  category: "식비" | "교통/차량" | "쇼핑/패션" | "문화/여가" | "마트/편의점" | "의료/건강" | "카페/간식" | "주거/통신" | "기타";
  paymentMethod: "신용카드" | "체크카드" | "은행이체" | "현금" | "기타";
  items: TransactionItem[];
  totalAmount: number;
  vatAmount: number;
  memo?: string;
  isSynched?: boolean; // 클라우드 동기화 흔적 여부
}

// 카테고리별 예산 한도 정보
export interface Budget {
  category: string;
  limit: number;
}

// 세금 공제 요약 수치 계산 유형
export interface TaxDeductionSummary {
  creditCardTotal: number;
  debitCardTotal: number;
  cashTotal: number;
  estimatedTaxBenefit: number; // 예상 절세액
  deductionComplianceRate: number; // 최적화 달성도 %
}

// AI 리포트 반환 유형
export interface AiInsightReport {
  overallSummary: string;
  alertCategory: {
    categoryName: string;
    reason: string;
    savingStrategy: string;
  };
  taxDeductionTip: string;
  actionGuidelines: string[];
}

// 은행/카드 모의 연동 푸시 형식
export interface SMSPushNotification {
  id: string;
  sender: string; // 은행 또는 카드사 이름
  smsText: string; // 모방 결제 SMS 내용
  parsedAmount: number;
  parsedStore: string;
  timestamp: string;
  isProcessed: boolean;
}
