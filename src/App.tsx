import React, { useState, useEffect, useRef } from "react";
import {
  Wallet,
  Receipt,
  TrendingUp,
  CreditCard,
  FileSpreadsheet,
  Brain,
  Camera,
  Upload,
  User,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Percent,
  RefreshCw,
  Bell,
  Sparkles,
  DollarSign,
  Briefcase,
  HelpCircle,
  X
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { Transaction, Budget, TaxDeductionSummary, AiInsightReport, SMSPushNotification } from "./types";

// Initial seed data to satisfy visual charts and analytics
const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    storeName: "한촌설렁탕 삼청점",
    date: "2026-05-20",
    time: "12:30",
    category: "식비",
    paymentMethod: "신용카드",
    items: [{ name: "설렁탕", price: 12000, count: 1 }],
    totalAmount: 12000,
    vatAmount: 1090,
    memo: "팀원들과 함께 점심 식사",
    isSynched: true
  },
  {
    id: "tx-2",
    storeName: "카카오T 모빌리티",
    date: "2026-05-21",
    time: "08:45",
    category: "교통/차량",
    paymentMethod: "체크카드",
    items: [{ name: "택시비", price: 18500, count: 1 }],
    totalAmount: 18500,
    vatAmount: 1680,
    memo: "출장 이동 택시비",
    isSynched: true
  },
  {
    id: "tx-3",
    storeName: "무신사 스탠다드 강남",
    date: "2026-05-22",
    time: "15:20",
    category: "쇼핑/패션",
    paymentMethod: "신용카드",
    items: [{ name: "슬랙스 팬츠", price: 39900, count: 1 }],
    totalAmount: 39900,
    vatAmount: 3627,
    memo: "여름용 바지 구매",
    isSynched: true
  },
  {
    id: "tx-4",
    storeName: "이마트 자양점",
    date: "2026-05-23",
    time: "19:10",
    category: "마트/편의점",
    paymentMethod: "신용카드",
    items: [
      { name: "무항생제 계란", price: 7900, count: 1 },
      { name: "유기농 우유 1L", price: 3500, count: 2 }
    ],
    totalAmount: 14900,
    vatAmount: 1354,
    memo: "주말 찬거리 장보기",
    isSynched: true
  },
  {
    id: "tx-5",
    storeName: "지하철대중교통",
    date: "2026-05-24",
    time: "18:00",
    category: "교통/차량",
    paymentMethod: "체크카드",
    items: [{ name: "대중교통 누적분", price: 42000, count: 1 }],
    totalAmount: 42000,
    vatAmount: 0,
    memo: "대중교통 후불 이용금액",
    isSynched: true
  },
  {
    id: "tx-6",
    storeName: "교보문고 광화문점",
    date: "2026-05-25",
    time: "14:10",
    category: "문화/여가",
    paymentMethod: "현금",
    items: [{ name: "한 권으로 끝내는 세금 공부", price: 22000, count: 1 }],
    totalAmount: 22000,
    vatAmount: 0, // 도서는 면세품
    memo: "독서용 세무 도서",
    isSynched: true
  },
  {
    id: "tx-7",
    storeName: "스타벅스 무교점",
    date: "2026-05-25",
    time: "16:15",
    category: "카페/간식",
    paymentMethod: "체크카드",
    items: [
      { name: "아이스 아메리카노 T", price: 4500, count: 2 },
      { name: "생크림 카스텔라", price: 4800, count: 1 }
    ],
    totalAmount: 13800,
    vatAmount: 1254,
    memo: "업무 미팅 음료",
    isSynched: true
  },
  {
    id: "tx-8",
    storeName: "올리브영 명동본점",
    date: "2026-05-26",
    time: "11:30",
    category: "마트/편의점",
    paymentMethod: "신용카드",
    items: [{ name: "선크림 SPF50", price: 21000, count: 1 }],
    totalAmount: 21000,
    vatAmount: 1909,
    memo: "생필품 보충",
    isSynched: true
  }
];

const INITIAL_BUDGETS: Budget[] = [
  { category: "식비", limit: 300000 },
  { category: "교통/차량", limit: 150000 },
  { category: "쇼핑/패션", limit: 200000 },
  { category: "문화/여가", limit: 100000 },
  { category: "마트/편의점", limit: 250000 },
  { category: "의료/건강", limit: 100000 },
  { category: "카페/간식", limit: 80000 },
  { category: "주거/통신", limit: 300000 },
  { category: "기타", limit: 100000 }
];

const CATEGORY_COLORS: { [key: string]: string } = {
  식비: "#6366f1", // Indigo
  "교통/차량": "#3b82f6", // Blue
  "쇼핑/패션": "#ec4899", // Pink
  "문화/여가": "#10b981", // Emerald
  "마트/편의점": "#f59e0b", // Amber
  "의료/건강": "#8b5cf6", // Violet
  "카페/간식": "#f43f5e", // Rose
  "주거/통신": "#14b8a6", // Teal
  기타: "#64748b" // Slate
};

export default function App() {
  // State variables for application storage and routing
  const [activeTab, setActiveTab] = useState<"dashboard" | "ocr" | "analytics" | "budget" | "tax" | "ai-report">("dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("sma_ledger_transactions");
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem("sma_ledger_budgets");
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [notifications, setNotifications] = useState<{ id: string; text: string; type: "info" | "success" | "warning"; date: string }[]>([]);
  
  // Real-time Bank/Card integration simulator states
  const [simSMS, setSimSMS] = useState("");
  const [parsedSimResult, setParsedSimResult] = useState<{ amount: number; store: string; category: string; method: string } | null>(null);
  
  // OCR Camera and upload states
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [ocrEngine, setOcrEngine] = useState<"gemini" | "naver">("gemini");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Manual transaction form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTxDate, setNewTxDate] = useState(new Date().toISOString().substring(0, 10));
  const [newTxTime, setNewTxTime] = useState("12:00");
  const [newTxStore, setNewTxStore] = useState("");
  const [newTxCategory, setNewTxCategory] = useState<Transaction["category"]>("식비");
  const [newTxMethod, setNewTxMethod] = useState<Transaction["paymentMethod"]>("신용카드");
  const [newTxAmount, setNewTxAmount] = useState<number>(0);
  const [newTxMemo, setNewTxMemo] = useState("");
  const [newTxItems, setNewTxItems] = useState<{ name: string; price: number; count: number }[]>([]);
  const [newTxItemName, setNewTxItemName] = useState("");
  const [newTxItemPrice, setNewTxItemPrice] = useState<number>(0);
  const [newTxItemCount, setNewTxItemCount] = useState<number>(1);

  // AI Insights Report State
  const [aiReport, setAiReport] = useState<AiInsightReport | null>(null);
  const [isAiReportLoading, setIsAiReportLoading] = useState(false);

  // Sync animation helper
  const [isSyncing, setIsSyncing] = useState(false);

  // Push local storage updates
  useEffect(() => {
    localStorage.setItem("sma_ledger_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("sma_ledger_budgets", JSON.stringify(budgets));
  }, [budgets]);

  // Alert check for budgets on mount or transactions change
  useEffect(() => {
    const alerts: { id: string; text: string; type: "info" | "success" | "warning"; date: string }[] = [];
    
    // Evaluate consumption rate against budgets
    budgets.forEach((budget) => {
      const spent = transactions
        .filter((tx) => tx.category === budget.category && tx.date.substring(0, 7) === "2026-05")
        .reduce((sum, tx) => sum + tx.totalAmount, 0);

      const ratio = spent / budget.limit;
      if (ratio >= 1.0) {
        alerts.push({
          id: `alert-${budget.category}-100`,
          text: `🚨 [예산 초과] '${budget.category}' 카테고리 소비액(${spent.toLocaleString()}원)이 예산 한도(${budget.limit.toLocaleString()}원)를 전액 초과했습니다!`,
          type: "warning",
          date: new Date().toLocaleTimeString()
        });
      } else if (ratio >= 0.8) {
        alerts.push({
          id: `alert-${budget.category}-80`,
          text: `⚠️ [경고] '${budget.category}' 카테고리 예산 소진율이 ${Math.round(ratio * 100)}%에 달했습니다. (${spent.toLocaleString()}원 / ${budget.limit.toLocaleString()}원)`,
          type: "info",
          date: new Date().toLocaleTimeString()
        });
      }
    });

    setNotifications(alerts);
  }, [transactions, budgets]);

  // Cloud synchronizer simulation
  const handleCloudSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setTransactions((prev) => prev.map((tx) => ({ ...tx, isSynched: true })));
      setIsSyncing(false);
      triggerToast("서버 및 데이터베이스와 완벽히 동기화되었습니다.", "success");
    }, 1500);
  };

  // Notification Toast Helper
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"info" | "success" | "warning">("info");
  
  const triggerToast = (msg: string, type: "info" | "success" | "warning" = "info") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // CSV Excel Export
  const handleExportCSV = () => {
    const headers = ["일자", "시간", "상호명", "카테고리", "결제수단", "총결제액", "부가세액", "아이템정보", "메모"];
    const rows = transactions.map((t) => {
      const itemDesc = t.items.map((i) => `${i.name}(${i.price}원, ${i.count}개)`).join(" | ");
      return [
        t.date,
        t.time,
        t.storeName.replace(",", " "),
        t.category,
        t.paymentMethod,
        t.totalAmount,
        t.vatAmount,
        itemDesc.replace(",", " "),
        (t.memo || "").replace(",", " ")
      ];
    });

    // Handle Korean Excel encoding issue via BOM
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `K-Ledger-Report_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Excel 연동용 CSV 내보내기가 완료되었습니다.", "success");
  };

  // Real-time card parser
  const parseSMSNotification = (txt: string) => {
    if (!txt.trim()) return;
    
    // Simple parser simulation for Korean SMS templates
    // E.g: [신한카드] 05/26 14:15 50,000원 대성기사식당 일시불
    const amountRegex = /([\d,]+)\s*원/;
    const extractAmount = txt.match(amountRegex);
    let amount = 0;
    if (extractAmount) {
      amount = parseInt(extractAmount[1].replace(/,/g, ""), 10);
    }

    // Capture potential store name
    let store = "시뮬레이션 가맹점";
    const storeWords = txt.split(/\s+/);
    // Find item that sounds like store name (normally excluding card name and numbers)
    const storeCandidate = storeWords.find((w) => !w.includes("[") && !w.includes("카드") && !w.includes("/") && !w.includes("원") && !w.includes("일시불") && w.length > 1);
    if (storeCandidate) {
      store = storeCandidate;
    }

    // Match categories smart logic
    let category: Transaction["category"] = "기타";
    if (store.match(/식당|밥|식사|짜장|고기|갈비|쿠우|한촌|정식/)) category = "식비";
    else if (store.match(/택시|버스|T|주유|지하철|쏘카|하이패스/)) category = "교통/차량";
    else if (store.match(/스타벅스|카페|메가커피|이디야|투썸|커피/)) category = "카페/간식";
    else if (store.match(/이마트|무신사|패션|자라|백화점|쇼핑/)) category = "쇼핑/패션";
    else if (store.match(/올리브영|이마트|마트|GS25|CU|편의점|홈플러스/)) category = "마트/편의점";
    else if (store.match(/서점|교보|CGV|영화|PC|노래방|스키/)) category = "문화/여가";
    else if (store.match(/의원|약국|치과|조은내과|종합병원/)) category = "의료/건강";
    else if (store.match(/원룸|월세|SKT|KT|LGU|도시가스/)) category = "주거/통신";

    let method: Transaction["paymentMethod"] = "신용카드";
    if (txt.includes("체크") || txt.includes("체크카드")) method = "체크카드";
    else if (txt.includes("이체") || txt.includes("은행")) method = "은행이체";

    setParsedSimResult({ amount, store, category, method });
  };

  const applySMSSimResult = () => {
    if (!parsedSimResult) return;
    
    const newTx: Transaction = {
      id: `sim-tx-${Date.now()}`,
      storeName: parsedSimResult.store,
      date: "2026-05-26",
      time: new Date().toLocaleTimeString().substring(0, 5),
      category: parsedSimResult.category as any,
      paymentMethod: parsedSimResult.method as any,
      items: [{ name: "카드 연동 자동 입력", price: parsedSimResult.amount, count: 1 }],
      totalAmount: parsedSimResult.amount,
      vatAmount: Math.round(parsedSimResult.amount * 0.1),
      memo: "실시간 SMS 알림 연동 카드사 반영분",
      isSynched: false
    };

    setTransactions((prev) => [newTx, ...prev]);
    
    // Instantly check budget threshold of that category for micro-feedback of push warning
    const budget = budgets.find((b) => b.category === newTx.category);
    if (budget) {
      const spent = transactions
        .filter((tx) => tx.category === budget.category && tx.date.substring(0, 7) === "2026-05")
        .reduce((sum, tx) => sum + tx.totalAmount, 0) + newTx.totalAmount;
      
      if (spent >= budget.limit) {
        triggerToast(`🚨 실시간 오버 경고: ${budget.category} 카테고리에 지정한 한도 예산을 초과했습니다!`, "warning");
      } else {
        triggerToast(`💳 실시간 지출이 연동되었습니다: ${newTx.storeName}에서 ${newTx.totalAmount.toLocaleString()}원 사용`, "success");
      }
    } else {
      triggerToast("실시간 신용카드 승인 내역이 성공적으로 자동 입력되었습니다.", "success");
    }

    setSimSMS("");
    setParsedSimResult(null);
  };

  // OCR Receipt Parser via Gemini server endpoint
  const handleOcrFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = (reader.result as string).split(",")[1];
      setOcrImage(reader.result as string);
      await processOcr(base64String, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Start Video Camera for Simulated/Real Capture on Web Iframe
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access failed:", err);
      triggerToast("카메라 접근에 실패했습니다. 파일 업로드 방식을 사용해 주세요.", "warning");
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        const dataUrl = canvasRef.current.toDataURL("image/jpeg");
        setOcrImage(dataUrl);
        
        // Stop camera stream
        const stream = videoRef.current.srcObject as MediaStream;
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        setCameraActive(false);

        const base64 = dataUrl.split(",")[1];
        processOcr(base64, "image/jpeg");
      }
    }
  };

  const processOcr = async (base64Data: string, mimeType: string) => {
    setIsOcrLoading(true);
    setOcrResult(null);
    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64: base64Data, mimeType, engine: ocrEngine }),
      });
      const data = await response.json();
      if (data.success) {
        setOcrResult(data.result);
        if (data.warning) {
          triggerToast(data.warning, "warning");
        } else {
          const modeLabel = data.source || (ocrEngine === "naver" ? "NAVER CLOVA OCR" : "Gemini 3.5 OCR");
          triggerToast(`${modeLabel} 분석을 완료하고 명세를 정렬하여 기입할 준비를 마쳤습니다!`, "success");
        }
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      console.error("OCR Exception:", error);
      triggerToast("OCR 처리 중 문제가 발생했습니다: " + error.message, "warning");
    } finally {
      setIsOcrLoading(false);
    }
  };

  const applyOcrToLedger = () => {
    if (!ocrResult) return;

    const newTx: Transaction = {
      id: `ocr-${Date.now()}`,
      storeName: ocrResult.storeName || "AI 영수증 가맹점",
      date: ocrResult.date || new Date().toISOString().substring(0, 10),
      time: ocrResult.time || "12:00",
      category: (ocrResult.category as any) || "식비",
      paymentMethod: (ocrResult.paymentMethod as any) || "신용카드",
      items: ocrResult.items || [],
      totalAmount: ocrResult.totalAmount || 0,
      vatAmount: ocrResult.vatAmount || 0,
      memo: "전방 카메라 AI 스캐너를 통합한 고속 청구 내역",
      isSynched: false
    };

    setTransactions((prev) => [newTx, ...prev]);
    triggerToast(`AI 자동완성 가계부 지출이 대시보드에 기입되었습니다.`, "success");
    setOcrImage(null);
    setOcrResult(null);
    setActiveTab("dashboard");
  };

  // Manual transaction item add helper
  const addManualFormItem = () => {
    if (!newTxItemName) return;
    setNewTxItems((prev) => [
      ...prev,
      { name: newTxItemName, price: newTxItemPrice, count: newTxItemCount }
    ]);
    setNewTxAmount((prev) => prev + (newTxItemPrice * newTxItemCount));
    setNewTxItemName("");
    setNewTxItemPrice(0);
    setNewTxItemCount(1);
  };

  const removeFormItem = (index: number) => {
    const item = newTxItems[index];
    setNewTxAmount((prev) => prev - (item.price * item.count));
    setNewTxItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const saveManualTransaction = () => {
    if (!newTxStore) {
      triggerToast("가맹점 상호명을 기입해 주세요.", "warning");
      return;
    }
    if (newTxAmount <= 0) {
      triggerToast("지출 총합계액이 0원 이상이어야 합니다.", "warning");
      return;
    }

    const finalItems = newTxItems.length > 0 
      ? newTxItems 
      : [{ name: `${newTxStore} 지출액`, price: newTxAmount, count: 1 }];

    const newTx: Transaction = {
      id: `tx-m-${Date.now()}`,
      storeName: newTxStore,
      date: newTxDate,
      time: newTxTime,
      category: newTxCategory,
      paymentMethod: newTxMethod,
      items: finalItems,
      totalAmount: newTxAmount,
      vatAmount: Math.round(newTxAmount * 0.0909), // Approx VAT
      memo: newTxMemo,
      isSynched: false
    };

    setTransactions((prev) => [newTx, ...prev]);
    triggerToast("지출 내역이 성공적으로 수동 반영되었습니다.", "success");
    resetManualForm();
  };

  const resetManualForm = () => {
    setNewTxStore("");
    setNewTxDate(new Date().toISOString().substring(0, 10));
    setNewTxTime("12:00");
    setNewTxCategory("식비");
    setNewTxMethod("신용카드");
    setNewTxAmount(0);
    setNewTxMemo("");
    setNewTxItems([]);
    setShowAddModal(false);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    triggerToast("지출 항목이 내역에서 영구 파기되었습니다.", "info");
  };

  // Generate Personalized AI Consulting report via backend
  const requestAiConsulting = async () => {
    setIsAiReportLoading(true);
    setAiReport(null);
    try {
      // Calculate monthly stats helper
      const monthlyStats: { [key: string]: number } = {};
      transactions.forEach((tx) => {
        monthlyStats[tx.category] = (monthlyStats[tx.category] || 0) + tx.totalAmount;
      });

      const response = await fetch("/api/ai-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactions,
          budgets,
          monthlyStats,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAiReport(data.result);
        triggerToast("AI 재정 비서가 지난 분석에 기인한 절세 비책과 권고안을 완성했습니다.", "success");
      } else {
        throw new Error(data.error);
      }
    } catch (e: any) {
      console.error(e);
      triggerToast("AI 분석 진행 중 응답에 오류가 발생했습니다: " + e.message, "warning");
    } finally {
      setIsAiReportLoading(false);
    }
  };

  // Calculation statistics helpers for visuals
  const overallTotal = transactions.reduce((sum, tx) => sum + tx.totalAmount, 0);
  const creditTotal = transactions.filter((t) => t.paymentMethod === "신용카드").reduce((s, t) => s + t.totalAmount, 0);
  const debitTotal = transactions.filter((t) => t.paymentMethod === "체크카드").reduce((s, t) => s + t.totalAmount, 0);
  const cashTotal = transactions.filter((t) => t.paymentMethod === "현금").reduce((s, t) => s + t.totalAmount, 0);

  // Korean tax deduction calculator formula
  // Deduction rate: Credit card-15%, Debit card-30%, Cash-30%
  // Plus, extra 40% for Public Transit (교통), extra 30% for Culture (문화)
  const calcTaxDeduction = (): TaxDeductionSummary => {
    let creditCardTotal = 0;
    let debitCardTotal = 0;
    let cashTotal = 0;
    let benefit = 0;

    transactions.forEach((tx) => {
      let taxRate = 0.15;
      if (tx.paymentMethod === "체크카드" || tx.paymentMethod === "현금") {
        taxRate = 0.30;
      }
      
      // Category enhancement
      if (tx.category === "교통/차량") taxRate = 0.40;
      if (tx.category === "문화/여가") taxRate = 0.30;

      const singleBenefit = tx.totalAmount * taxRate;
      benefit += singleBenefit;

      if (tx.paymentMethod === "신용카드") creditCardTotal += tx.totalAmount;
      else if (tx.paymentMethod === "체크카드") debitCardTotal += tx.totalAmount;
      else if (tx.paymentMethod === "현금") cashTotal += tx.totalAmount;
    });

    // Approximate deduction scale (Standard limit 3,000,000 KRW)
    const compliance = Math.min(Math.round((benefit / 400000) * 100), 100);

    return {
      creditCardTotal,
      debitCardTotal,
      cashTotal,
      estimatedTaxBenefit: Math.round(benefit),
      deductionComplianceRate: compliance
    };
  };

  const taxStats = calcTaxDeduction();

  // Create formatted data for charts
  const categoryChartData = budgets.map((b) => {
    const total = transactions
      .filter((tx) => tx.category === b.category)
      .reduce((sum, tx) => sum + tx.totalAmount, 0);
    return {
      name: b.category,
      value: total,
      limit: b.limit
    };
  }).filter((c) => c.value > 0);

  // Group transactions by date for main timeline area chart
  const dateMap: { [key: string]: number } = {};
  transactions.forEach((tx) => {
    dateMap[tx.date] = (dateMap[tx.date] || 0) + tx.totalAmount;
  });

  const dailyChartData = Object.keys(dateMap)
    .sort()
    .map((k) => ({
      date: k.substring(5), // MM-DD
      amount: dateMap[k]
    }));

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans antialiased transition-all duration-300">
      {/* Toast Alert Header */}
      {toastMessage && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-full shadow-lg border text-xs font-semibold backdrop-blur-md transition-all animate-none ${
          toastType === "success" 
            ? "bg-white/95 text-emerald-800 border-slate-200/80 shadow-slate-100" 
            : toastType === "warning"
            ? "bg-white/95 text-rose-800 border-slate-200/80 shadow-slate-100"
            : "bg-white/95 text-indigo-800 border-slate-200/80 shadow-slate-100"
        }`}>
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 fill-indigo-200 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/60 px-6 py-4 shadow-sm shadow-slate-100/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100 transition-transform hover:scale-105 duration-200">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">
                스마트 AI 영수증 가계부
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider mt-0.5">FinFlow AI Ledger Analyzer</p>
            </div>
          </div>

          {/* Cloud sync tracker & Excel trigger row */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="syncBtn"
              onClick={handleCloudSync}
              disabled={isSyncing}
              className="flex items-center gap-2 text-xs font-semibold px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-100 transition-all rounded-xl shadow-md disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "동기화 중..." : "클라우드 동기화"}
            </button>

            <button
              id="exportExcelBtn"
              onClick={handleExportCSV}
              className="flex items-center gap-2 text-xs font-medium px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
              <span>Excel 다운로드</span>
            </button>

            <button
              id="addTxBtn"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 text-xs font-semibold px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>수동 지출 기록</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Framework Tabs */}
      <nav className="bg-white border-b border-slate-200/50 px-6 py-2.5 shadow-sm shadow-slate-100/10">
        <div className="max-w-7xl mx-auto flex flex-nowrap overflow-x-auto gap-1.5 py-1 no-scrollbar">
          {[
            { id: "dashboard", label: "종합 대시보드", icon: Wallet },
            { id: "ocr", label: "카메라 & OCR 스캔", icon: Camera },
            { id: "analytics", label: "지출 데이터 시각 분석", icon: TrendingUp },
            { id: "budget", label: "실시간 예산 및 계좌 simulator", icon: CreditCard },
            { id: "tax", label: "세금 정산 및 공제 요약", icon: Percent },
            { id: "ai-report", label: "AI 맞춤 소비 컨설팅", icon: Brain }
          ].map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all shrink-0 border ${
                  isActive
                    ? "bg-slate-100 border-slate-200 text-slate-900 font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <IconComp className={`w-3.5 h-3.5 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Application Content Grid */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Real-time Push alert banner zone */}
        {notifications.length > 0 && (
          <div className="mb-8 space-y-2">
            {notifications.slice(0, 2).map((note, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200/70 rounded-2xl text-xs text-orange-950 shadow-inner animate-pulse"
              >
                <AlertTriangle className="w-4.5 h-4.5 text-orange-600 shrink-0" />
                <div className="flex-grow font-medium leading-relaxed">{note.text}</div>
                <span className="text-xs text-orange-600/70 font-mono shrink-0 select-none">{note.date}</span>
              </div>
            ))}
          </div>
        )}

        {/* 1. DASHBOARD TAB PANEL */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top overview statistics grid cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div id="statCard-total" className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">이번 달 전체 누적 지출</p>
                  <h3 className="text-2.5xl font-black text-slate-800 font-sans">{overallTotal.toLocaleString()}원</h3>
                </div>
                <div className="mt-2 flex items-center text-rose-500 text-xs font-semibold">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  전월 누적 대비 실시간 측정량
                </div>
              </div>

              <div id="statCard-credit" className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">남은 총 가용 한도 예산</p>
                  {(() => {
                    const overallLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
                    const remaining = Math.max(overallLimit - overallTotal, 0);
                    const percent = Math.min((overallTotal / (overallLimit || 1)) * 100, 100);
                    return (
                      <>
                        <h3 className="text-2.5xl font-black text-slate-800 font-sans">{remaining.toLocaleString()}원</h3>
                        <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div id="statCard-debit" className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">모의 연말정산 절세 혜택</p>
                  <h3 className="text-2.5xl font-black text-emerald-600 font-sans">{taxStats.estimatedTaxBenefit.toLocaleString()}원</h3>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 italic">국세청 소득공제 비례 예상액</p>
              </div>

              <div id="statCard-tax" className="bg-indigo-600 p-5 rounded-2xl shadow-lg shadow-indigo-100/85 text-white flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-indigo-100 uppercase tracking-wider mb-1">실시간 대입 Alert</p>
                  {transactions.length > 0 ? (
                    <>
                      <h3 className="text-base font-bold text-white truncate">{transactions[0].storeName}</h3>
                      <p className="text-xs text-indigo-200 mt-0.5">{transactions[0].totalAmount.toLocaleString()}원 결제</p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-base font-bold text-white">동기화 대기중</h3>
                      <p className="text-xs text-indigo-200 mt-0.5">지출을 새로 입력해주세요</p>
                    </>
                  )}
                </div>
                <div className="mt-2 text-[9px] bg-indigo-500 text-white inline-block px-2 py-0.5 rounded-md font-mono w-max">
                  Synced: 2s ago
                </div>
              </div>
            </div>

            {/* Main content columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Recent Timeline history */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm shadow-slate-100/40">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-base font-bold text-slate-800">지출 가계부 트랜잭션 타임라인</h2>
                      <p className="text-xs text-slate-400 mt-0.5">실시간으로 입력 및 가공되어 차트에 적용된 소비 명세</p>
                    </div>
                    <span className="text-xs font-mono font-bold bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-slate-600">총 {transactions.length}건</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          <th className="pb-3 pl-2">결제일시</th>
                          <th className="pb-3">지출가맹점 및 상세</th>
                          <th className="pb-3 text-center">카테고리</th>
                          <th className="pb-3 text-center">결제방식</th>
                          <th className="pb-3 text-right pr-2">지출결제액</th>
                          <th className="pb-3 text-center">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-105 text-xs">
                        {transactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-50/75 transition-colors group">
                            <td className="py-3.5 pl-2 font-mono text-slate-500 font-medium">
                              {tx.date}
                              <span className="block text-[10px] text-slate-400 mt-0.5">{tx.time}</span>
                            </td>
                            <td className="py-3.5">
                              <span id={`txStore-${tx.id}`} className="font-bold text-slate-800 block group-hover:text-indigo-600 transition-colors">
                                {tx.storeName}
                              </span>
                              {tx.items && tx.items.length > 0 ? (
                                <span className="text-[10px] text-slate-400 block mt-0.5 max-w-[200px] truncate">
                                  {tx.items.length === 1 
                                    ? tx.items[0].name 
                                    : `${tx.items[0].name} 외 ${tx.items.length - 1}건`}
                                </span>
                              ) : <span className="text-[10px] text-slate-400 block mt-0.5">상세 품목 없음</span>}
                            </td>
                            <td className="py-3.5 text-center">
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold" style={{ backgroundColor: `${CATEGORY_COLORS[tx.category]}10`, color: CATEGORY_COLORS[tx.category] }}>
                                {tx.category}
                              </span>
                            </td>
                            <td className="py-3.5 text-center text-slate-500 font-medium">
                              {tx.paymentMethod}
                            </td>
                            <td className="py-3.5 text-right font-bold pr-2 text-slate-800">
                              {tx.totalAmount.toLocaleString()}원
                              <span className="block text-[10px] text-slate-300 font-medium mt-0.5">부가세 {tx.vatAmount.toLocaleString()}원</span>
                            </td>
                            <td className="py-3.5 text-center">
                              <button
                                onClick={() => deleteTransaction(tx.id)}
                                className="opacity-0 group-hover:opacity-100 transition-all text-slate-300 hover:text-rose-500 p-1.5 hover:bg-rose-50 rounded-lg"
                                title="지출 파기"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Mini charts Summary & Budget Health check */}
              <div className="space-y-6">
                {/* Budget visual list */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm shadow-slate-100/40 space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-slate-800">5월 카테고리별 예산 준수 현황</h2>
                    <p className="text-xs text-slate-400 mt-0.5">실시간 예산 차폐율 및 지출 한도 잔량 확인</p>
                  </div>

                  <div className="space-y-3.5">
                    {budgets.map((budget) => {
                      const spent = transactions
                        .filter((tx) => tx.category === budget.category && tx.date.substring(0, 7) === "2026-05")
                        .reduce((sum, tx) => sum + tx.totalAmount, 0);
                      const percent = Math.min(Math.round((spent / budget.limit) * 100), 120);
                      const remains = Math.max(budget.limit - spent, 0);

                      let barColor = "bg-indigo-500";
                      if (percent >= 100) barColor = "bg-rose-500 animate-pulse";
                      else if (percent >= 80) barColor = "bg-amber-500";

                      return (
                        <div key={budget.category} className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between font-medium">
                            <span className="text-slate-600 font-bold">{budget.category}</span>
                            <span className={`font-mono text-[10.5px] font-bold ${percent >= 100 ? "text-rose-600" : percent >= 80 ? "text-amber-500" : "text-indigo-650"}`}>
                              {percent}% ({spent.toLocaleString()} / {budget.limit.toLocaleString()}원)
                            </span>
                          </div>
                          
                          {/* Progress bar background */}
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${Math.min(percent, 100)}%` }} />
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>남은 예산 {remains.toLocaleString()}원</span>
                            {percent >= 100 && <span className="text-rose-500 font-bold">⚠️ 예산 한도 초과</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Simulated Bank system widget */}
                <div className="bg-slate-900 border border-slate-800 text-white p-6 rounded-2xl shadow-lg shadow-indigo-950/20 space-y-4 relative overflow-hidden">
                  <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 opacity-5">
                    <Wallet className="w-40 h-40 text-indigo-500" />
                  </div>

                  <div className="flex items-center gap-2 text-indigo-400">
                    <Bell className="w-4 h-4 animate-bell" />
                    <span className="text-xs font-bold uppercase tracking-wider font-sans">실시간 은행 SMS 연동 시뮬레이터</span>
                  </div>

                  <p className="text-xs text-slate-350 leading-relaxed font-sans font-semibold">
                    SMS 알림 템플릿 등을 붙여넣고 즉석에서 파싱 감도를 평가하거나, 가계부 트랜잭션 수집 엔진 작동 상황을 모방 시험합니다.
                  </p>

                  <div className="space-y-3">
                    <textarea
                      value={simSMS}
                      onChange={(e) => {
                        setSimSMS(e.target.value);
                        parseSMSNotification(e.target.value);
                      }}
                      placeholder="이곳에 모방 SMS 문자 메시지를 입력하세요...&#10;예) [체크] 05/26 13:40 32,000원 맛있는갈비 일시불"
                      className="w-full h-20 text-xs bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-550 outline-none resize-none font-mono"
                    />

                    {parsedSimResult && (
                      <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-xl text-xs space-y-1.5">
                        <span className="text-[10px] text-blue-400 font-bold block">★ 파스 엔진 실시간 감지 성공</span>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>가맹점: <strong className="text-white">{parsedSimResult.store}</strong></div>
                          <div>금액: <strong className="text-amber-300">{parsedSimResult.amount.toLocaleString()}원</strong></div>
                          <div>카테고리: <strong className="text-white">{parsedSimResult.category}</strong></div>
                          <div>수단: <strong className="text-white">{parsedSimResult.method}</strong></div>
                        </div>
                        <button
                          onClick={applySMSSimResult}
                          className="mt-2 w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-[10px] transition-all"
                        >
                          위 지출 내역을 실시간 반영하기
                        </button>
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-semibold block">원클릭 시뮬레이션 샘플 프리셋:</span>
                      <div className="flex gap-2.5 flex-wrap">
                        {[
                          { text: "[신한카드] 05/26 15:30 18,000원 대호중식 맛점체크", desc: "식비 결제" },
                          { text: "[체크] 05/26 18:20 3,500원 현대커피 일시불", desc: "카페 결제" },
                          { text: "[국민이체] GS25편의점 송금 9,800원 완료", desc: "마트 결제" }
                        ].map((preset, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSimSMS(preset.text);
                              parseSMSNotification(preset.text);
                            }}
                            className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all"
                          >
                            {preset.desc}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. CAMERA AND OCR SCANNERS TAB */}
        {activeTab === "ocr" && (
          <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">AI 영수증 영선 스캐너 (OCR 카메라)</h2>
              <p className="text-sm text-slate-400 mt-1">
                스마트폰 카메라 또는 영수증 사진을 분석하여 품목별 명세, 부가세, 가게정보를 완벽히 자동 기입합니다.
              </p>
            </div>

            {/* OCR Engine Config Selector */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-800 block font-sans">영수증 판독 (OCR) 엔진 선택</span>
                <span className="text-[10px] text-slate-400 block mt-0.5 font-sans">인식 환경과 서비스 연결에 맞춤 설계된 엔진을 스위칭하세요.</span>
              </div>
              <div className="flex bg-slate-200/50 p-1 rounded-xl w-full sm:w-auto">
                <button
                  onClick={() => setOcrEngine("gemini")}
                  className={`flex-1 sm:flex-initial text-center px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    ocrEngine === "gemini"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Gemini 3.5 OCR
                </button>
                <button
                  onClick={() => setOcrEngine("naver")}
                  className={`flex-1 sm:flex-initial text-center px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    ocrEngine === "naver"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  NAVER CLOVA OCR
                </button>
              </div>
            </div>

            {/* Simulated Live Camera Container */}
            <div className="relative aspect-video rounded-xl bg-slate-900 overflow-hidden flex flex-col items-center justify-center text-slate-400 border border-slate-800">
              {cameraActive ? (
                <>
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
                    <button
                      onClick={capturePhoto}
                      className="bg-red-600 text-white p-4 rounded-full hover:bg-red-700 shadow-xl border border-white/20 transition-all flex items-center justify-center"
                    >
                      <Camera className="w-6 h-6 animate-pulse" />
                    </button>
                    <button
                      onClick={() => {
                        setCameraActive(false);
                        const stream = videoRef.current?.srcObject as MediaStream;
                        if (stream) stream.getTracks().forEach((t) => t.stop());
                      }}
                      className="bg-slate-800 text-white text-xs px-4 py-3 rounded-full hover:bg-slate-700 transition-all"
                    >
                      취소
                    </button>
                  </div>
                </>
              ) : ocrImage ? (
                <div className="w-full h-full relative">
                  <img src={ocrImage} alt="영수증 사진" className="w-full h-full object-contain" />
                  <button
                    onClick={() => {
                      setOcrImage(null);
                      setOcrResult(null);
                    }}
                    className="absolute top-3 right-3 p-2 bg-slate-950/80 rounded-full text-white hover:bg-slate-900 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-center p-6">
                  <Receipt className="w-12 h-12 text-slate-600 mx-auto animate-bounce" />
                  <div>
                    <span className="text-xs font-bold text-slate-300 block">영수증 촬영 또는 파일 업로드</span>
                    <span className="text-[10px] text-slate-500 block mt-1">PNG, JPG 등의 영수증 규격 이미지 지원</span>
                  </div>

                  <div className="flex justify-center flex-wrap gap-4 pt-2">
                    <button
                      onClick={startCamera}
                      className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all shadow-md focus:ring-1"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      실시간 카메라 실행
                    </button>

                    <label className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl cursor-pointer transition-all shadow-md">
                      <Upload className="w-3.5 h-3.5" />
                      지출 영수증 파일 선택
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleOcrFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Canvas for web camera conversion */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Loading feedback UI */}
            {isOcrLoading && (
              <div className="p-6 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-4 text-xs font-bold text-slate-700 shadow-inner">
                <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
                <div className="animate-pulse">
                  <span>Gemini AI 가 영수증 상점 정보, 품목 정보 및 세액을 구조화 분석하고 있습니다...</span>
                  <span className="block text-[10px] font-medium text-slate-400 mt-1">예상 소요 시간 2~4초</span>
                </div>
              </div>
            )}

            {/* Structured OCR outputs display */}
            {ocrResult && (
              <div className="p-6 bg-slate-50 border border-slate-150 rounded-xl space-y-6 animate-pulse">
                <div className="border-b border-slate-200/60 pb-4">
                  <div className="flex items-center gap-2 text-blue-600 text-sm font-extrabold mb-1">
                    <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span>AI 영수증 구조화 분석 정보</span>
                  </div>
                  <p className="text-xs text-slate-400">영수증 이미지에서 추출해낸 정형화 회계 명세</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
                  <div>
                    <label className="text-slate-400 block mb-1">상호명</label>
                    <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-150 text-slate-900">{ocrResult.storeName}</div>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">지출분류 / 결제선택</label>
                    <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-150 text-slate-900 flex justify-between">
                      <span className="text-blue-500">[{ocrResult.category}]</span>
                      <span className="text-slate-500">{ocrResult.paymentMethod}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">결제일시</label>
                    <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-150 font-mono text-slate-900">{ocrResult.date} {ocrResult.time}</div>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">부가세액 (VAT)</label>
                    <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-150 text-slate-900 text-right">{ocrResult.vatAmount?.toLocaleString()}원</div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-slate-400 block mb-1">지출 총결제액 (합계)</label>
                    <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 text-lg font-black text-rose-600 text-right font-sans">
                      {ocrResult.totalAmount?.toLocaleString()}원
                    </div>
                  </div>
                </div>

                {/* Scanned Items table list */}
                {ocrResult.items && ocrResult.items.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-slate-400 block">영수증 세부 품목 목록 ({ocrResult.items.length}종)</span>
                    <div className="bg-white rounded-xl border border-slate-150 overflow-hidden divide-y divide-slate-100 text-xs">
                      {ocrResult.items.map((it: any, idx: number) => (
                        <div key={idx} className="flex justify-between p-3.5 hover:bg-slate-50/50 transition-colors">
                          <span className="font-bold text-slate-800">{it.name}</span>
                          <span className="font-mono text-slate-500 font-medium">
                            {it.price?.toLocaleString()}원 × {it.count || 1}개
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={applyOcrToLedger}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>이대로 가계부에 등록하기</span>
                  </button>
                  <button
                    onClick={() => {
                      setOcrImage(null);
                      setOcrResult(null);
                    }}
                    className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-all"
                  >
                    스캔 파기
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. VISUALS AND DATALYZER CHART TAB */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">다각적 소비 데이터 패턴 시각화</h2>
              <p className="text-sm text-slate-400 mt-1">지출 목록을 일별 트렌드, 카테고리 기여율 등으로 도식화하여 꼼꼼하게 통제할 수 있습니다.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Daily Trend Area Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">일별 지출 추세선</h3>
                  <span className="text-[11px] text-slate-400 block mt-0.5">최근 며칠간 일어난 일일 누적 소비량 추이 (Area)</span>
                </div>
                
                <div className="h-72">
                  {dailyChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailyChartData}>
                        <defs>
                          <linearGradient id="colorDaily" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `${val / 1000}k`} tickLine={false} />
                        <Tooltip formatter={(value: any) => [`${value.toLocaleString()}원`, "일일지출"]} />
                        <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2.2} fillOpacity={1} fill="url(#colorDaily)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-300 font-bold">시각화할 도표 데이터가 불충분합니다.</div>
                  )}
                </div>
              </div>

              {/* Monthly stats column chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">카테고리별 예산 준수 및 누적 바 차트</h3>
                  <span className="text-[11px] text-slate-400 block mt-0.5">지정된 지출 한도(Limit) 대비 실제 총 소비액</span>
                </div>

                <div className="h-72">
                  {categoryChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `${val / 1000}k`} tickLine={false} />
                        <Tooltip formatter={(v: any) => [`${v.toLocaleString()}원`, "소비금액"]} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {categoryChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || "#3b82f6"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-300 font-bold">지출이 기입된 품종별 한도 비율이 부족합니다.</div>
                  )}
                </div>
              </div>

              {/* Total ratio pie chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">카테고리별 소비 점유율</h3>
                    <span className="text-[11px] text-slate-400 block mt-0.5">점유 비율(Pie Chart)을 통한 불필요 소비 카테고리 자가 진단</span>
                  </div>
                  <span className="text-xs bg-slate-100 font-bold px-3 py-1.5 rounded-full text-blue-600 font-mono">총 {overallTotal.toLocaleString()}원 지출</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="h-64">
                    {categoryChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {categoryChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || "#3b82f6"} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: any) => `${value.toLocaleString()}원`} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-300 font-bold">파이 차트를 구축할 데이터가 부재합니다.</div>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <span className="text-[11px] text-slate-400 font-extrabold block uppercase tracking-wider mb-2">지출 구성비</span>
                    {categoryChartData.map((it) => {
                      const share = Math.round((it.value / overallTotal) * 100);
                      return (
                        <div key={it.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-all font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[it.name] }} />
                            <span>{it.name}</span>
                          </div>
                          <span>{share}% ({it.value.toLocaleString()}원)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. BUDGET MANAGER AND SIMULATOR TAB */}
        {activeTab === "budget" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-950">실시간 한도 예산 및 가상 금융 simulator</h2>
                <p className="text-sm text-slate-400 mt-1">
                  카테고리별 5월 예산을 조율하고, 실제 연동 시 발생하는 실시간 가계 파킹 한도와 예산 소진 속도 경고 시스템을 시현합니다.
                </p>
              </div>
              <button
                onClick={() => {
                  setBudgets(INITIAL_BUDGETS);
                  triggerToast("기본 예산 계획안으로 초기 복구되었습니다.", "info");
                }}
                className="text-xs font-bold px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
              >
                예산 초기값 복원
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left card: Budget tuning sliders dial */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">슬라이더식 실시간 한도 설정</h3>
                  <span className="text-[11px] text-slate-400 block mt-0.5">슬라이더를 밀어 즉시 5월 예산을 수정하고 지출과 연계</span>
                </div>

                <div className="space-y-6">
                  {budgets.map((budget, index) => {
                    return (
                      <div key={budget.category} className="space-y-2 text-xs font-bold">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-700">{budget.category}</span>
                          <span className="text-blue-600 font-mono text-[11px]">{budget.limit.toLocaleString()}원</span>
                        </div>

                        <input
                          type="range"
                          min="10000"
                          max="1000000"
                          step="10000"
                          value={budget.limit}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setBudgets((prev) => {
                              const dups = [...prev];
                              dups[index].limit = val;
                              return dups;
                            });
                          }}
                          className="w-full h-1.5 bg-slate-150 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Simulation dashboard for instant notifications & usage */}
              <div className="space-y-8">
                <div className="bg-indigo-950 text-white p-6 rounded-2xl shadow-lg border-0 flex flex-col justify-between h-auto gap-4 relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 scale-150 opacity-5">
                    <Sparkles className="w-40 h-40 text-blue-300" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">K-ROV 실시간 지출 알림 관제 탑</span>
                    </div>
                    <h3 className="text-lg font-black text-white leading-tight">가상 결제 트리거 시뮬레이션</h3>
                    <p className="text-xs text-indigo-200 leading-relaxed">
                      카드사별 한도 승인을 시뮬레이션하기 위해 기획된 이 버튼을 누르시면, 마치 카드가 단말기에 무선 태깅된 것과 같이 즉시 잔고가 깎이고 한도 속도 감지 알림이 브라우저 상단이나 토스트로 발생합니다.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      {
                        title: "신한카드 대호중식 15,000원",
                        desc: "식비 결제 테스트",
                        amount: 15000,
                        store: "대호중식",
                        cat: "식비",
                        method: "신용카드"
                      },
                      {
                        title: "현대카드 기차표 45,000원",
                        desc: "교통비 결제 테스트",
                        amount: 45000,
                        store: "기차표누적",
                        cat: "교통/차량",
                        method: "신용카드"
                      },
                      {
                        title: "체크카드 스타벅스 8,500원",
                        desc: "카페 시내 결제 테스트",
                        amount: 8500,
                        store: "스타벅스삼선",
                        cat: "카페/간식",
                        method: "체크카드"
                      },
                      {
                        title: "국민현금 교보문고 35,000원",
                        desc: "문화비 결제 시뮬",
                        amount: 35000,
                        store: "교보문고광화",
                        cat: "문화/여가",
                        method: "현금"
                      }
                    ].map((sim, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          const newTx: Transaction = {
                            id: `sim-click-${Date.now()}`,
                            storeName: sim.store,
                            date: "2026-05-26",
                            time: new Date().toTimeString().substring(0, 5),
                            category: sim.cat as any,
                            paymentMethod: sim.method as any,
                            items: [{ name: sim.title, price: sim.amount, count: 1 }],
                            totalAmount: sim.amount,
                            vatAmount: Math.round(sim.amount * 0.1),
                            isSynched: false
                          };

                          setTransactions((prev) => [newTx, ...prev]);
                          
                          // Alert checking feedback
                          const budget = budgets.find((b) => b.category === sim.cat);
                          if (budget) {
                            const totalSpent = transactions
                              .filter((tx) => tx.category === budget.category && tx.date.substring(0, 7) === "2026-05")
                              .reduce((s, tx) => s + tx.totalAmount, 0) + sim.amount;
                            if (totalSpent >= budget.limit) {
                              triggerToast(`🚨 예산 임계 돌파: ${sim.cat} 한도 예산을 즉각 초과하여 결제되었습니다!`, "warning");
                            } else {
                              triggerToast(`💳 모의 지출이 실시간 승인 반영되었습니다: ${sim.store}(${sim.amount.toLocaleString()}원)`, "success");
                            }
                          } else {
                            triggerToast("지출이 실시간 반영되었습니다.", "success");
                          }
                        }}
                        className="bg-white/10 hover:bg-white/15 border border-white/10 p-3 rounded-xl text-left text-xs transition-all active:scale-95 flex flex-col gap-1"
                      >
                        <span className="font-bold text-white block">{sim.title}</span>
                        <span className="text-[10px] text-indigo-300 block">{sim.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. TAX REFUND CALCULATION DIAL TAB */}
        {activeTab === "tax" && (
          <div className="space-y-8 animate-fadeIn text-xs font-semibold">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">세금 계산 및 이달의 소득공제 요약</h2>
              <p className="text-sm text-slate-400 font-medium mt-1">
                체크카드, 신용카드, 현금영수증 등의 국세청 고시 지출 비율을 근거로 가입한 과세 등급의 연말정산 최적 절세 혜택을 매 순간 실시간으로 계산해 보여드립니다.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left summary cards details */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                  <h3 className="text-sm font-bold text-slate-950">국세청 소득공제 규범 시뮬레이션 (5월 누적)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-100 flex flex-col gap-1.5">
                      <span className="text-slate-400 text-[11px] block text-left">신용카드 수량 (15% 공제)</span>
                      <strong className="text-slate-900 text-base font-bold font-sans">{taxStats.creditCardTotal.toLocaleString()}원</strong>
                      <span className="text-[10px] text-slate-300 block mt-1">예상 공제액: {Math.round(taxStats.creditCardTotal * 0.15).toLocaleString()}원</span>
                    </div>
                    <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-100 flex flex-col gap-1.5">
                      <span className="text-slate-400 text-[11px] block text-left">체크카드 수량 (30% 공제)</span>
                      <strong className="text-slate-900 text-base font-bold font-sans">{taxStats.debitCardTotal.toLocaleString()}원</strong>
                      <span className="text-[10px] text-slate-300 block mt-1">예상 공제액: {Math.round(taxStats.debitCardTotal * 0.30).toLocaleString()}원</span>
                    </div>
                    <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-100 flex flex-col gap-1.5">
                      <span className="text-slate-400 text-[11px] block text-left">현금영수증 수량 (30% 공제)</span>
                      <strong className="text-slate-900 text-base font-bold font-sans">{taxStats.cashTotal.toLocaleString()}원</strong>
                      <span className="text-[10px] text-slate-300 block mt-1">예상 공제액: {Math.round(taxStats.cashTotal * 0.30).toLocaleString()}원</span>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50/50 border border-blue-150 rounded-2xl space-y-2 text-xs text-blue-900">
                    <div className="flex items-center gap-1.5 text-blue-950 font-bold">
                      <Briefcase className="w-4 h-4 text-blue-600" />
                      <span>💡 똑똑한 납세자 맞춤 절세 훈수</span>
                    </div>
                    <p className="leading-relaxed font-semibold text-slate-700">
                      신용카드는 총소득의 25% 한도까지 사용하여 포인트를 극대화하고, 초과되는 소비 영역부터는 이율 공제 게이지가 2배 높은 <strong>체크카드</strong> 및 <strong>현금영수증</strong>을 긁으시는 편이 세금 공제 혜택 총량을 유의미하게 늘려줍니다!
                    </p>
                  </div>
                </div>
              </div>

              {/* Right compliance speed indicator card */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-955">소득공제 절세 달성비</h3>
                    <span className="text-[11px] text-slate-400 block mt-0.5">목표 대비 누적 절세 혜택 지수</span>
                  </div>

                  <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90">
                        <circle cx="72" cy="72" r="60" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          stroke="#3b82f6"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={377}
                          strokeDashoffset={377 - (377 * taxStats.deductionComplianceRate) / 100}
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-2xl font-black font-sans text-slate-900">{taxStats.deductionComplianceRate}%</span>
                        <span className="text-[9px] text-slate-400 block font-bold tracking-wider mt-0.5">절세 도달율</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-800">예산 소요 대비 절세 실적</span>
                      <span className="text-[10px] text-slate-400 block">연말정산 공제 상향을 위한 보정 완료</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. AI INTER-CONSULTING REPORT TAB */}
        {activeTab === "ai-report" && (
          <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6 animate-fadeIn text-xs font-semibold">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
                  <Brain className="w-5.5 h-5.5 text-blue-600 animate-pulse" />
                  <span>AI 맞춤 가계 소비 분석 컨설팅</span>
                </h2>
                <p className="text-slate-400 text-xs mt-1">자산 상황을 인계하여 Gemini 초개인화 현명한 자산 지침서를 받아옵니다.</p>
              </div>
              
              <button
                id="generateReportBtn"
                onClick={requestAiConsulting}
                disabled={isAiReportLoading}
                className="flex items-center gap-2 text-xs font-black px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-md hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>AI가 소비 리포트 분석 생성하기</span>
              </button>
            </div>

            {isAiReportLoading && (
              <div className="p-8 bg-slate-50 border border-slate-100 rounded-2xl text-center space-y-4">
                <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                <div className="space-y-1 animate-pulse">
                  <span className="text-sm font-bold text-slate-700 block">AI 재무 가이드 비서가 지출 트래킹 정보를 해독하고 있습니다...</span>
                  <span className="text-[11px] text-slate-400 block font-medium">소비성향 파악, 세무 공제율 보완점 지시, 액션 가이드 준비 중</span>
                </div>
              </div>
            )}

            {aiReport ? (
              <div className="space-y-6 animate-fadeIn">
                {/* 1. Overall summary section */}
                <div className="bg-indigo-50/50 border border-indigo-100 p-5 rounded-2xl space-y-2 relative overflow-hidden">
                  <div className="absolute right-0 top-0 translate-x-1.5 -translate-y-1.5">
                    <Sparkles className="w-12 h-12 text-indigo-200 opacity-20" />
                  </div>
                  <span className="text-[10px] text-indigo-500 font-extrabold uppercase tracking-widest block">AI 재무 에이전트 종합 진단 총평</span>
                  <p className="text-indigo-950 text-sm font-bold leading-relaxed">{aiReport.overallSummary}</p>
                </div>

                {/* 2. Overspending Alert Segment */}
                <div className="border border-rose-150 p-5 rounded-2xl bg-rose-50/20 space-y-3">
                  <div className="flex items-center gap-2 text-rose-700">
                    <AlertTriangle className="w-4.5 h-4.5" />
                    <span className="text-[12px] font-black">집중 통제가 요구되는 카테고리: &apos;{aiReport.alertCategory.categoryName}&apos;</span>
                  </div>
                  <div className="text-xs text-slate-700 font-medium space-y-2.5 leading-relaxed pl-1 pt-1 border-l-2 border-rose-250">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase mb-0.5">통제 경보 사유</span>
                      <p className="font-semibold text-slate-800">{aiReport.alertCategory.reason}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase mb-0.5">생활 대입형 맞춤 지출 절감 전략</span>
                      <p className="font-semibold text-slate-800">{aiReport.alertCategory.savingStrategy}</p>
                    </div>
                  </div>
                </div>

                {/* 3. Tax deduction summary */}
                <div className="border border-emerald-150 p-5 rounded-2xl bg-emerald-50/20 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Briefcase className="w-4.5 h-4.5" />
                    <span className="text-[12px] font-black">AI가 추천하는 연말정산 소득공제 강화 전략</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed pt-1">{aiReport.taxDeductionTip}</p>
                </div>

                {/* 4. Practical Action guidelines */}
                {aiReport.actionGuidelines && aiReport.actionGuidelines.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wider block">소비 요정 극복 실천 수칙 3 (Action Guidelines)</span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {aiReport.actionGuidelines.map((gl, index) => (
                        <div key={index} className="bg-slate-50 border border-slate-150 p-4.5 rounded-xl flex flex-col justify-between hover:border-slate-300 transition-all font-bold">
                          <span className="text-xs text-blue-600 font-mono mb-2">Rule 0{index + 1}</span>
                          <p className="text-slate-800 leading-relaxed font-semibold">{gl}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : !isAiReportLoading && (
              <div className="p-8 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 font-bold space-y-2">
                <Brain className="w-8 h-8 text-slate-300 mx-auto" />
                <p>이번 달 지출 현황 및 예산 조견을 기반한 AI 맞춤 소비 종합진단 리포트가 아직 준비되지 않았습니다.</p>
                <p className="text-[10px] text-slate-300 font-medium">상단 우측의 [AI가 소비 리포트 분석 생성하기]를 클릭하면 리포트가 호출됩니다.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER BRAND INFORMATION */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-[11px] text-slate-400 font-medium mt-12 space-y-1">
        <p>© 2026 Smart AI Ledger Systems. All Rights Reserved.</p>
        <p className="font-mono text-[9px] text-slate-300">Google AI Studio Real-time Sandbox Running Environment</p>
      </footer>

      {/* 7. MANUAL TRANSACTION CREATION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden text-xs font-semibold animate-scaleIn">
            <header className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-950">가계부 지출 수동 기록</h3>
                <span className="text-[10px] text-slate-400 font-medium mt-0.5">상세 품목 목록 작성과 부가세 자동 할방</span>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 px-1.5 hover:bg-slate-200/50 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">상호명 *</label>
                  <input
                    type="text"
                    value={newTxStore}
                    onChange={(e) => setNewTxStore(e.target.value)}
                    placeholder="예: 현대오일뱅크"
                    className="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">카테고리 분류</label>
                  <select
                    value={newTxCategory}
                    onChange={(e) => setNewTxCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500 bg-white"
                  >
                    {budgets.map((b) => (
                      <option key={b.category} value={b.category}>{b.category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">지출 일자</label>
                  <input
                    type="date"
                    value={newTxDate}
                    onChange={(e) => setNewTxDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 font-mono outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">지출 시간</label>
                  <input
                    type="time"
                    value={newTxTime}
                    onChange={(e) => setNewTxTime(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 font-mono outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">결제 방식</label>
                  <select
                    value={newTxMethod}
                    onChange={(e) => setNewTxMethod(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="신용카드">신용카드</option>
                    <option value="체크카드">체크카드</option>
                    <option value="은행이체">은행이체</option>
                    <option value="현금">현금</option>
                    <option value="기타">기타</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">총 지출 계산합계 (원)</label>
                  <input
                    type="number"
                    value={newTxAmount || ""}
                    onChange={(e) => setNewTxAmount(parseInt(e.target.value, 10) || 0)}
                    placeholder="결제된 금액 총합"
                    className="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Add items to manual ledger */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <span className="text-xs font-bold text-slate-700 block">영수증 세부 품안 구성 (선택 사항)</span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newTxItemName}
                    onChange={(e) => setNewTxItemName(e.target.value)}
                    placeholder="안건 이름"
                    className="border border-slate-200 rounded-xl p-2 outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    value={newTxItemPrice || ""}
                    onChange={(e) => setNewTxItemPrice(parseInt(e.target.value, 10) || 0)}
                    placeholder="품종 단가"
                    className="border border-slate-200 rounded-xl p-2 outline-none focus:border-blue-500"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      value={newTxItemCount}
                      onChange={(e) => setNewTxItemCount(parseInt(e.target.value, 10) || 1)}
                      placeholder="개수"
                      className="w-12 border border-slate-200 rounded-xl p-2 text-center outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={addManualFormItem}
                      className="flex-grow bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all"
                    >
                      담기
                    </button>
                  </div>
                </div>

                {newTxItems.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-2 border border-slate-150 divide-y divide-slate-100 max-h-24 overflow-y-auto">
                    {newTxItems.map((it, idx) => (
                      <div key={idx} className="flex justify-between p-2 font-semibold">
                        <span>{it.name} ({it.price.toLocaleString()}원 × {it.count}개)</span>
                        <button onClick={() => removeFormItem(idx)} className="text-rose-500 hover:underline">삭제</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1">가계 메모</label>
                <textarea
                  value={newTxMemo}
                  onChange={(e) => setNewTxMemo(e.target.value)}
                  placeholder="예: 부서 회식 명분"
                  className="w-full h-12 border border-slate-200 rounded-xl p-2 outline-none focus:border-blue-500 resize-none"
                />
              </div>
            </div>

            <footer className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex gap-4">
              <button
                onClick={saveManualTransaction}
                className="flex-grow py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all"
              >
                가계부 기입
              </button>
              <button
                onClick={resetManualForm}
                className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-all"
              >
                닫기
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
