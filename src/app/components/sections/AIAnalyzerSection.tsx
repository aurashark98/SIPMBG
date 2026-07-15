import { useState, useRef, useEffect } from "react";
import { Camera, AlertTriangle, Eye, Check, RefreshCcw, Sparkles } from "lucide-react";
import { BLUE, GREEN, RED, SLATE, ThemeProps } from "@/app/data/constants";
import { SectionHeader } from "@/app/components/shared/SectionHeader";
import { CircularProgress } from "@/app/components/shared/CircularProgress";
import { motion } from "motion/react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface FoodDetection {
  name: string;
  emoji: string;
  cal: string;
  category: "karbohidrat" | "protein" | "sayuran" | "buah" | "susu" | "lemak";
  accuracy: number;
  box: { top: number; left: number; width: number; height: number };
}

interface AnalysisResult {
  foods: FoodDetection[];
  score: number;
  evaluation: string;
  isDark: boolean;
}

// ─── Simulated meals data ────────────────────────────────────────────────────

const SIMULATED_MEALS = [
  {
    id: "balanced",
    label: "🥦 Lengkap",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&h=400&fit=crop&auto=format",
    result: {
      foods: [
        { name: "Nasi Putih",           emoji: "🍚", cal: "130 kkal", category: "karbohidrat" as const, accuracy: 98, box: { top: 25, left: 15, width: 35, height: 35 } },
        { name: "Ayam Goreng",          emoji: "🍗", cal: "195 kkal", category: "protein"     as const, accuracy: 95, box: { top: 50, left: 45, width: 30, height: 30 } },
        { name: "Tumis Sayur",          emoji: "🥦", cal: "55 kkal",  category: "sayuran"     as const, accuracy: 92, box: { top: 15, left: 55, width: 30, height: 30 } },
        { name: "Buah Pisang",          emoji: "🍌", cal: "89 kkal",  category: "buah"        as const, accuracy: 96, box: { top: 10, left: 20, width: 25, height: 25 } },
        { name: "Susu UHT",             emoji: "🥛", cal: "61 kkal",  category: "susu"        as const, accuracy: 94, box: { top: 45, left: 10, width: 22, height: 38 } },
        { name: "Minyak Zaitun",        emoji: "🫒", cal: "45 kkal",  category: "lemak"       as const, accuracy: 89, box: { top: 55, left: 35, width: 15, height: 15 } },
      ] as FoodDetection[],
      score: 96,
      evaluation: "Sangat Baik & Lengkap. Menu ini memenuhi 100% standar Gizi Seimbang MBG. Kombinasi karbohidrat, protein hewani, serat sayuran, buah, dan kalsium susu berada dalam rasio optimal.",
      isDark: false,
    },
  },
  {
    id: "carb_meat",
    label: "🍗 Karbo+Ayam",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=600&h=400&fit=crop&auto=format",
    result: {
      foods: [
        { name: "Nasi Putih",           emoji: "🍚", cal: "130 kkal", category: "karbohidrat" as const, accuracy: 97, box: { top: 20, left: 15, width: 40, height: 40 } },
        { name: "Ayam Goreng Tepung",   emoji: "🍗", cal: "220 kkal", category: "protein"     as const, accuracy: 96, box: { top: 40, left: 45, width: 45, height: 40 } },
        { name: "Minyak Goreng",        emoji: "🫒", cal: "60 kkal",  category: "lemak"       as const, accuracy: 85, box: { top: 50, left: 35, width: 20, height: 20 } },
      ] as FoodDetection[],
      score: 62,
      evaluation: "Cukup, tetapi Kurang Serat & Vitamin. Menu ini kekurangan sayur-sayuran, buah-buahan, dan susu. Sangat disarankan menambahkan sayuran hijau dan buah segar untuk memenuhi kecukupan serat anak sekolah.",
      isDark: false,
    },
  },
  {
    id: "vegetarian",
    label: "🍌 Vegetarian",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop&auto=format",
    result: {
      foods: [
        { name: "Nasi Putih",           emoji: "🍚", cal: "130 kkal", category: "karbohidrat" as const, accuracy: 95, box: { top: 25, left: 10, width: 35, height: 35 } },
        { name: "Tumis Sayur Segar",    emoji: "🥦", cal: "60 kkal",  category: "sayuran"     as const, accuracy: 97, box: { top: 30, left: 40, width: 45, height: 45 } },
        { name: "Buah Pisang",          emoji: "🍌", cal: "89 kkal",  category: "buah"        as const, accuracy: 94, box: { top: 10, left: 20, width: 25, height: 25 } },
      ] as FoodDetection[],
      score: 75,
      evaluation: "Baik, tetapi Kekurangan Protein Utama & Susu. Meskipun tinggi serat dari sayuran dan buah, menu ini tidak mengandung protein hewani/nabati yang cukup (seperti ayam/ikan/tahu) dan susu untuk pertumbuhan otot anak.",
      isDark: false,
    },
  },
  {
    id: "dark",
    label: "🌑 Gelap",
    image: "",
    result: {
      foods: [] as FoodDetection[],
      score: 0,
      evaluation: "Pindai gagal. Kamera tertutup atau kondisi ruangan terlalu gelap. Silakan arahkan kamera pada makanan dengan pencahayaan yang cukup.",
      isDark: true,
    },
  },
];

// ─── Color helper ─────────────────────────────────────────────────────────────

function getBorderColor(category: FoodDetection["category"]): string {
  switch (category) {
    case "karbohidrat": return "#3B82F6";
    case "protein":     return "#F59E0B";
    case "sayuran":     return "#10B981";
    case "buah":        return "#EAB308";
    case "susu":        return "#8B5CF6";
    default:            return "#94A3B8";
  }
}

// ─── Pixel analysis ───────────────────────────────────────────────────────────

function analyzeFrame(canvas: HTMLCanvasElement): AnalysisResult {
  const ctx = canvas.getContext("2d");
  if (!ctx) return buildDarkResult();

  const W = canvas.width;
  const H = canvas.height;
  const STEPS = 30;
  const dx = Math.max(1, Math.floor(W / STEPS));
  const dy = Math.max(1, Math.floor(H / STEPS));

  let totalR = 0, totalG = 0, totalB = 0;
  let greenN = 0, yellowN = 0, redN = 0, whiteN = 0, brownN = 0, darkN = 0, total = 0;

  for (let sy = 0; sy < STEPS; sy++) {
    for (let sx = 0; sx < STEPS; sx++) {
      try {
        const px = sx * dx;
        const py = sy * dy;
        const d = ctx.getImageData(px, py, 1, 1).data;
        const r = d[0]; const g = d[1]; const b = d[2];
        totalR += r; totalG += g; totalB += b; total++;
        const bright = (r + g + b) / 3;
        if (bright < 40) { darkN++; continue; }
        if (g > r * 1.15 && g > b * 1.1) greenN++;
        else if (r > g * 1.25 && r > b * 1.25) redN++;
        else if (r > 130 && g > 110 && b < 100 && r > b * 1.4) yellowN++;
        else if (r > 175 && g > 175 && b > 175 && Math.abs(r - g) < 25 && Math.abs(g - b) < 25) whiteN++;
        else if (r > 80 && r < 170 && g > 60 && g < 130 && b < 80 && r > g) brownN++;
      } catch { /* skip */ }
    }
  }

  const avgBrightness = total ? (totalR + totalG + totalB) / (total * 3) : 0;
  if (avgBrightness < 38 || (total > 0 && darkN / total > 0.8)) return buildDarkResult();

  const gP = total ? greenN / total : 0;
  const yP = total ? yellowN / total : 0;
  const wP = total ? whiteN / total : 0;
  const bP = total ? brownN / total : 0;
  const rP = total ? redN / total : 0;

  const foods: FoodDetection[] = [];
  let hasSayur = false, hasBuah = false, hasSusu = false, hasProtein = false;

  // Karbohidrat — nasi (dominan putih/terang)
  if (wP > 0.015 || avgBrightness > 100) {
    foods.push({ name: "Nasi Putih", emoji: "🍚", cal: "130 kkal", category: "karbohidrat", accuracy: Math.floor(94 + Math.random() * 5), box: { top: 25, left: 15, width: 35, height: 35 } });
  }

  // Susu — sangat putih (whitePct tinggi)
  if (wP > 0.08) {
    foods.push({ name: "Susu UHT Segar", emoji: "🥛", cal: "61 kkal", category: "susu", accuracy: Math.floor(92 + Math.random() * 6), box: { top: 45, left: 10, width: 22, height: 38 } });
    hasSusu = true;
  }

  // Sayuran — dominan hijau
  if (gP > 0.01) {
    foods.push({ name: "Tumis Sayur Bayam", emoji: "🥦", cal: "55 kkal", category: "sayuran", accuracy: Math.floor(90 + Math.random() * 8), box: { top: 15, left: 55, width: 30, height: 30 } });
    hasSayur = true;
  }

  // Buah — kuning/oranye
  if (yP > 0.01) {
    foods.push({ name: "Buah Pisang", emoji: "🍌", cal: "89 kkal", category: "buah", accuracy: Math.floor(91 + Math.random() * 7), box: { top: 10, left: 20, width: 25, height: 25 } });
    hasBuah = true;
  }

  // Protein — cokelat (ayam) atau merah (daging)
  if (bP > 0.015) {
    foods.push({ name: "Ayam Goreng", emoji: "🍗", cal: "195 kkal", category: "protein", accuracy: Math.floor(93 + Math.random() * 5), box: { top: 50, left: 45, width: 30, height: 30 } });
    hasProtein = true;
  } else if (rP > 0.015) {
    foods.push({ name: "Semur Daging Sapi", emoji: "🥩", cal: "210 kkal", category: "protein", accuracy: Math.floor(92 + Math.random() * 6), box: { top: 40, left: 45, width: 35, height: 35 } });
    hasProtein = true;
  }

  // Fallback protein
  if (!hasProtein) {
    foods.push({ name: "Tahu & Tempe Goreng", emoji: "🍢", cal: "85 kkal", category: "protein", accuracy: Math.floor(88 + Math.random() * 8), box: { top: 50, left: 45, width: 25, height: 25 } });
  }

  // Lemak selalu ada
  foods.push({ name: "Minyak Sawit", emoji: "🫒", cal: "45 kkal", category: "lemak", accuracy: Math.floor(80 + Math.random() * 12), box: { top: 55, left: 35, width: 15, height: 15 } });

  let score = 55;
  if (hasSayur) score += 15;
  if (hasBuah) score += 15;
  if (hasSusu) score += 12;
  score = Math.min(100, score + Math.floor(Math.random() * 4));

  const evaluation =
    score >= 90
      ? "Sangat Baik & Lengkap. Menu makanan ini memenuhi seluruh kriteria gizi seimbang harian program MBG. Kombinasi karbohidrat, protein hewani, serat sayuran, buah, dan kalsium dari susu sangat seimbang."
      : score >= 70
      ? "Cukup Bergizi, namun masih kekurangan serat atau susu. Disarankan melengkapinya dengan sayur hijau dan susu agar kriteria gizi seimbang harian terpenuhi."
      : "Gizi Kurang Lengkap. Hasil deteksi menunjukkan menu ini sangat minim serat sayuran dan buah-buahan. Harap tambahkan porsi sayur dan buah segar demi tumbuh kembang anak yang optimal.";

  return { foods, score, evaluation, isDark: false };
}

function buildDarkResult(): AnalysisResult {
  return {
    foods: [],
    score: 0,
    evaluation: "Pindai gagal. Kamera mendeteksi kondisi terlalu gelap atau lensa tertutup. Harap arahkan kamera pada makanan Anda dengan cahaya yang cukup.",
    isDark: true,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AIAnalyzerSection({ theme }: { theme: ThemeProps }) {
  const [cameraActive, setCameraActive]           = useState(false);
  const [isSimulated, setIsSimulated]             = useState(false);
  const [simulatedIdx, setSimulatedIdx]           = useState(0);
  const [analyzed, setAnalyzed]                   = useState(false);
  const [isAnalyzing, setIsAnalyzing]             = useState(false);
  const [analysisProgress, setAnalysisProgress]   = useState(0);
  const [progressText, setProgressText]           = useState("");
  const [capturedImage, setCapturedImage]         = useState<string>("");
  const [analysisResult, setAnalysisResult]       = useState<AnalysisResult | null>(null);
  const [devices, setDevices]                     = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId]   = useState("");
  const [cameraError, setCameraError]             = useState<string | null>(null);
  const [stream, setStream]                       = useState<MediaStream | null>(null);
  const [flash, setFlash]                         = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const realtimeRef = useRef<number | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Wire stream → video element whenever either changes
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream, cameraActive]);

  // Enumerate camera devices (needs permission first, so call after getUserMedia)
  const enumerateDevices = async () => {
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all.filter((d) => d.kind === "videoinput");
      setDevices(cams);
      if (cams.length > 0 && !selectedDeviceId) setSelectedDeviceId(cams[0].deviceId);
    } catch { /* ignore */ }
  };

  const startCamera = async (devId?: string) => {
    setCameraError(null);
    setIsSimulated(false);
    setAnalyzed(false);
    setAnalysisResult(null);

    // Stop old stream
    if (stream) { stream.getTracks().forEach((t) => t.stop()); setStream(null); }

    try {
      const id = devId ?? selectedDeviceId;
      const constraints: MediaStreamConstraints = {
        video: id ? { deviceId: { exact: id } } : { facingMode: { ideal: "environment" } },
      };
      const ms = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(ms);
      setCameraActive(true);
      enumerateDevices();
    } catch {
      setCameraError("Tidak dapat mengakses kamera. Beri izin akses atau gunakan Kamera Simulasi.");
    }
  };

  const stopCamera = () => {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); }
    setStream(null);
    setCameraActive(false);
  };

  const handleDeviceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedDeviceId(id);
    if (cameraActive) startCamera(id);
  };

  const runAnalysisFlow = (imgSrc: string, result: AnalysisResult) => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setCapturedImage(imgSrc);

    const steps = [
      { p: 15,  text: "Mengaktifkan AI Vision Engine..." },
      { p: 45,  text: "Memindai sebaran piksel gambar..." },
      { p: 70,  text: "Mengklasifikasikan komponen makanan..." },
      { p: 90,  text: "Menghitung nutrisi & kepatuhan AKG..." },
      { p: 100, text: "Analisis selesai!" },
    ];
    let i = 0;
    const iv = setInterval(() => {
      if (i < steps.length) {
        setAnalysisProgress(steps[i].p);
        setProgressText(steps[i].text);
        i++;
      } else {
        clearInterval(iv);
        setAnalysisResult(result);
        setIsAnalyzing(false);
        setAnalyzed(true);
      }
    }, 400);
  };

  const capturePhoto = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 150);

    if (isSimulated) {
      const meal = SIMULATED_MEALS[simulatedIdx];
      stopCamera();
      runAnalysisFlow(meal.image, meal.result);
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg");
    stopCamera();
    const result = analyzeFrame(canvas);
    runAnalysisFlow(dataUrl, result);
  };

  const handleRetake = () => {
    setAnalyzed(false);
    setCapturedImage("");
    setAnalysisResult(null);
    if (isSimulated) {
      setCameraActive(true);
    } else {
      startCamera();
    }
  };

  // Start a throttled realtime analysis loop when camera is active and using a real stream
  useEffect(() => {
    // only run for real camera stream (not simulated)
    if (!stream || isSimulated) return;
    let mounted = true;

    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const tick = async () => {
      try {
        if (!mounted) return;
        if (!video || (video.videoWidth === 0 && video.videoHeight === 0)) {
          // try again shortly until video has dimensions
          realtimeRef.current = window.setTimeout(tick, 500) as unknown as number;
          return;
        }

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

        // perform fast analysis (no animated flow)
        const result = analyzeFrame(canvas);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.6);

        // update result live but do not mark as final 'analyzed' or stop the camera
        setAnalysisResult(result);
        setCapturedImage(dataUrl);
      } catch (e) {
        // ignore transient errors
      }

      // schedule next sample (throttle ~900ms)
      realtimeRef.current = window.setTimeout(tick, 900) as unknown as number;
    };

    tick();

    return () => { mounted = false; if (realtimeRef.current) { clearTimeout(realtimeRef.current); realtimeRef.current = null; } };
  }, [stream, isSimulated]);

  const isCategoryMet = (label: string): boolean => {
    if (!analysisResult || analysisResult.isDark) return false;
    const map: Record<string, FoodDetection["category"]> = {
      "Karbohidrat":  "karbohidrat",
      "Protein":      "protein",
      "Sayuran":      "sayuran",
      "Buah-buahan":  "buah",
      "Susu & Olahan":"susu",
      "Lemak Baik":   "lemak",
    };
    const cat = map[label];
    return cat ? analysisResult.foods.some((f) => f.category === cat) : false;
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <section id="ai-analyzer" className="max-w-screen-xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
      <SectionHeader
        badge="✦ Fitur Unggulan"
        title="AI Nutrition Analyzer"
        subtitle="Analisis gizi langsung menggunakan kamera. Arahkan lensa pada makanan untuk memindai kepatuhan AKG program MBG."
        dark={theme.dark}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
        {/* ── Left: Camera panel ── */}
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* 1. Start screen */}
          {!cameraActive && !analyzed && !isAnalyzing && (
            <div
              className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-8 text-center"
              style={{ borderColor: theme.dark ? "#334155" : "#CBD5E1", background: theme.dark ? "#1E293B" : "#F8FAFC", minHeight: 350 }}
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-sm" style={{ background: theme.dark ? "rgba(37,99,235,0.15)" : "#EFF6FF" }}>
                <Camera size={32} style={{ color: BLUE }} />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: theme.textMain }}>Deteksi Nutrisi Kamera Langsung</h3>
              <p className="text-sm mb-6 max-w-xs" style={{ color: theme.textMuted }}>
                Pindai menu makanan Anda dengan mengaktifkan kamera perangkat secara langsung untuk hasil instan.
              </p>

              {cameraError && (
                <div className="w-full p-3 mb-4 rounded-xl border text-xs text-left flex gap-2 items-start" style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.3)", color: theme.textMuted }}>
                  <AlertTriangle size={13} className="flex-shrink-0 mt-0.5" style={{ color: "#F59E0B" }} />
                  <span>{cameraError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                <button
                  onClick={() => startCamera()}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md flex items-center justify-center gap-2"
                  style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #1D4ED8 100%)` }}
                >
                  <Camera size={16} />
                  Aktifkan Kamera
                </button>
                <button
                  onClick={() => { setIsSimulated(true); setCameraActive(true); setCameraError(null); }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 border"
                  style={{ borderColor: theme.borderColor, color: theme.textMain, background: theme.dark ? "#1E293B" : "#F8FAFC" }}
                >
                  <Sparkles size={16} className="text-indigo-400" />
                  Kamera Simulasi
                </button>
              </div>
            </div>
          )}

          {/* 2. Live camera feed */}
          {cameraActive && !analyzed && !isAnalyzing && (
            <div className="rounded-2xl overflow-hidden border relative flex flex-col" style={{ borderColor: theme.borderColor, background: "#000", minHeight: 350 }}>
              {/* Flash */}
              {flash && <div className="absolute inset-0 bg-white z-50 pointer-events-none" />}

              {/* Scanning line */}
              <div className="absolute left-0 right-0 h-0.5 bg-green-400/80 shadow-[0_0_10px_#10B981] z-30 pointer-events-none animate-bounce" style={{ top: "35%" }} />

              {/* Video / image */}
              <div className="relative flex-1 flex items-center justify-center bg-black" style={{ minHeight: 280 }}>
                {isSimulated ? (
                  SIMULATED_MEALS[simulatedIdx].image ? (
                    <img src={SIMULATED_MEALS[simulatedIdx].image} alt="simulasi" className="w-full object-cover" style={{ height: 280 }} />
                  ) : (
                    <div className="w-full flex flex-col items-center justify-center text-slate-600 gap-2" style={{ height: 280 }}>
                      <AlertTriangle size={32} />
                      <span className="text-xs">Lensa Kamera Tertutup / Gelap</span>
                    </div>
                  )
                ) : (
                  <video ref={videoRef} autoPlay playsInline muted className="w-full object-cover" style={{ height: 280 }} />
                )}

                {/* REC badge */}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1.5 z-20">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    {isSimulated ? "SIMULASI" : "LIVE CAM"}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col gap-3">
                {/* Physical camera selector */}
                {!isSimulated && devices.length > 1 && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Kamera:</span>
                    <select value={selectedDeviceId} onChange={handleDeviceChange} className="flex-1 text-xs bg-slate-800 text-slate-200 rounded border border-slate-700 px-2 py-1 focus:outline-none focus:border-blue-500">
                      {devices.map((d, idx) => (
                        <option key={d.deviceId} value={d.deviceId}>{d.label || `Kamera ${idx + 1}`}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Simulated meal selector */}
                {isSimulated && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Pilih Contoh Menu:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {SIMULATED_MEALS.map((m, idx) => (
                        <button
                          key={m.id}
                          onClick={() => setSimulatedIdx(idx)}
                          className="px-2 py-1 rounded-md text-[10px] font-semibold border transition-all"
                          style={{
                            background:   simulatedIdx === idx ? "rgba(79,70,229,0.2)" : "rgba(30,41,59,0.5)",
                            borderColor:  simulatedIdx === idx ? "#6366F1" : "#334155",
                            color:        simulatedIdx === idx ? "#C7D2FE" : "#94A3B8",
                          }}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <button onClick={() => { stopCamera(); setIsSimulated(false); }} className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors">
                    Batal
                  </button>
                  {/* Shutter */}
                  <button onClick={capturePhoto} aria-label="Ambil foto" className="w-12 h-12 rounded-full bg-red-600 border-4 border-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform">
                    <div className="w-5 h-5 bg-white rounded-full" />
                  </button>
                  <div className="w-12" />
                </div>
              </div>
            </div>
          )}

          {/* 3. Analyzing spinner */}
          {isAnalyzing && (
            <div className="rounded-2xl overflow-hidden border relative flex items-center justify-center" style={{ borderColor: theme.borderColor, background: "#0F172A", minHeight: 350 }}>
              {capturedImage && (
                <img src={capturedImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 blur-sm" />
              )}
              <div className="relative z-10 flex flex-col items-center text-center p-6 text-white">
                <div className="w-16 h-16 rounded-full border-4 border-slate-700 border-t-blue-500 animate-spin mb-4" />
                <h4 className="text-sm font-bold mb-2">AI Nutrition Vision Engine</h4>
                <div className="text-[11px] text-slate-300 font-semibold mb-3 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
                  {progressText}
                </div>
                <div className="w-44 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${analysisProgress}%` }} />
                </div>
                <span className="text-[10px] text-slate-400 mt-1.5 font-bold">{analysisProgress}%</span>
              </div>
            </div>
          )}

          {/* 4. Results with bounding boxes */}
          {analyzed && !isAnalyzing && (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: theme.borderColor, boxShadow: theme.cardShadow }}>
                <div className="relative w-full" style={{ height: 280 }}>
                  {capturedImage ? (
                    <>
                      <img src={capturedImage} alt="Hasil analisis" className="w-full h-full object-cover" />
                      {/* Bounding boxes */}
                      {analysisResult && !analysisResult.isDark && analysisResult.foods.map((food, i) => {
                        const color = getBorderColor(food.category);
                        return (
                          <div
                            key={i}
                            className="absolute border-2 rounded-lg pointer-events-none"
                            style={{ borderColor: color, top: `${food.box.top}%`, left: `${food.box.left}%`, width: `${food.box.width}%`, height: `${food.box.height}%` }}
                          >
                            <span className="text-[9px] font-bold px-1.5 py-0.5 text-white rounded-br-md" style={{ background: color }}>
                              {food.emoji} {food.name} ({food.accuracy}%)
                            </span>
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-slate-500 gap-2">
                      <AlertTriangle size={32} />
                      <span className="text-xs">Gambar tidak tersedia</span>
                    </div>
                  )}
                </div>

                {/* Status badge */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white shadow"
                  style={{ background: analysisResult?.isDark ? RED : GREEN }}
                >
                  {analysisResult?.isDark ? "✗ Gagal" : "✓ Teranalisis"}
                </div>

                {/* Retake button */}
                <button onClick={handleRetake} className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 text-white border border-slate-700/50 bg-slate-900/90 hover:scale-105 transition-transform">
                  <RefreshCcw size={11} />
                  Foto Ulang
                </button>
              </div>

              {/* Detected foods list */}
              {analysisResult && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                  className="rounded-2xl p-5 border" style={{ background: theme.cardBg, borderColor: theme.borderColor, boxShadow: theme.cardShadow }}
                >
                  <div className="flex items-center gap-3 mb-4 border-b pb-3" style={{ borderColor: theme.borderColor }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: theme.dark ? "rgba(37,99,235,0.15)" : "#EFF6FF" }}>
                      <Eye size={15} style={{ color: BLUE }} />
                    </div>
                    <h3 className="font-bold text-sm" style={{ color: theme.textMain }}>Komponen Terdeteksi</h3>
                  </div>
                  {analysisResult.foods.length === 0 ? (
                    <div className="text-center py-3 text-xs font-semibold flex items-center justify-center gap-2" style={{ color: "#F59E0B" }}>
                      <AlertTriangle size={13} /> Tidak ada komponen makanan terdeteksi.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {analysisResult.foods.map((food, i) => (
                        <div key={i} className="flex items-center justify-between py-1 px-2 rounded-lg hover:opacity-80 transition-opacity">
                          <div className="flex items-center gap-2">
                            <Check size={13} style={{ color: GREEN }} />
                            <span className="text-xs font-semibold" style={{ color: theme.textMain }}>{food.emoji} {food.name}</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: theme.dark ? "#0F172A" : "#F1F5F9", color: theme.textMuted }}>
                            {food.cal}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* ── Right: Nutrition compliance + score ── */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="rounded-2xl p-5 sm:p-7 border flex-1 flex flex-col" style={{ background: theme.cardBg, borderColor: theme.borderColor, boxShadow: theme.cardShadow }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-3">
              <div>
                <h3 className="font-bold text-base sm:text-lg mb-0.5" style={{ color: theme.textMain }}>Kepatuhan Nutrisi Harian</h3>
                <p className="text-[11px]" style={{ color: theme.textMuted }}>Standar AKG — Badan Gizi Nasional / Kemendikbud</p>
              </div>
              {analysisResult && !analysisResult.isDark && (
                <div className="px-3 py-1 rounded-xl text-xs font-extrabold self-start border"
                  style={{ background: theme.dark ? "rgba(22,163,74,0.12)" : "#DCFCE7", color: GREEN, borderColor: theme.dark ? "rgba(22,163,74,0.25)" : "#BBF7D0" }}
                >
                  {analysisResult.score >= 90 ? "Lulus Standar Gizi" : "Gizi Cukup"}
                </div>
              )}
            </div>

            {/* Category grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {[
                { label: "Karbohidrat",  icon: "🍚", detail: "45-65% Energi" },
                { label: "Protein",      icon: "🥩", detail: "10-35% Energi" },
                { label: "Sayuran",      icon: "🥦", detail: "Min 100g/hari" },
                { label: "Buah-buahan", icon: "🍌", detail: "Min 150g/hari" },
                { label: "Susu & Olahan",icon: "🥛", detail: "Min 200ml/hari" },
                { label: "Lemak Baik",   icon: "🫒", detail: "20-35% Energi" },
              ].map((item) => {
                const met = isCategoryMet(item.label);
                return (
                  <div key={item.label} className="rounded-xl p-3 border flex flex-col gap-1.5 transition-all duration-300"
                    style={{ background: met ? (theme.dark ? "rgba(22,163,74,0.08)" : "#F0FDF4") : (theme.dark ? "#1E293B" : "#F8FAFC"), borderColor: met ? (theme.dark ? "rgba(22,163,74,0.2)" : "#BBF7D0") : theme.borderColor }}
                  >
                    <span className="text-xl leading-none">{item.icon}</span>
                    <div>
                      <div className="text-[11px] font-bold" style={{ color: theme.textMain }}>{item.label}</div>
                      <div className="text-[9px] font-extrabold" style={{ color: met ? GREEN : theme.textMuted }}>{met ? "✓ Terpenuhi" : "Menunggu Data"}</div>
                      <div className="text-[8px] text-slate-400">{item.detail}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Score / empty state */}
            {analysisResult ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.4 }}
                className="rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4 border"
                style={{
                  background: analysisResult.isDark
                    ? (theme.dark ? "rgba(220,38,38,0.08)" : "#FEF2F2")
                    : `linear-gradient(135deg, ${theme.dark ? "rgba(22,163,74,0.08)" : "#F0FDF4"} 0%, ${theme.dark ? "rgba(37,99,235,0.04)" : "#F0F9FF"} 100%)`,
                  borderColor: analysisResult.isDark
                    ? (theme.dark ? "rgba(220,38,38,0.2)" : "#FCA5A5")
                    : (theme.dark ? "rgba(22,163,74,0.18)" : "#BBF7D0"),
                }}
              >
                <div className="relative flex-shrink-0">
                  <CircularProgress value={analysisResult.score} size={88} strokeWidth={8}
                    color={analysisResult.isDark ? RED : analysisResult.score >= 90 ? GREEN : BLUE}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black" style={{ color: analysisResult.isDark ? RED : analysisResult.score >= 90 ? GREEN : BLUE }}>
                      {analysisResult.score}
                    </span>
                    <span className="text-[8px] font-bold uppercase tracking-wider" style={{ color: SLATE }}>Skor AI</span>
                  </div>
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <div className="text-[10px] font-bold mb-1 uppercase tracking-wider"
                    style={{ color: analysisResult.isDark ? RED : analysisResult.score >= 90 ? GREEN : BLUE }}
                  >
                    {analysisResult.isDark ? "GAGAL MEMINDAI" : "Evaluasi Keseluruhan"}
                  </div>
                  <div className="text-base font-extrabold mb-1.5" style={{ color: theme.textMain }}>
                    {analysisResult.isDark
                      ? "Kamera Terganggu"
                      : analysisResult.score >= 90
                      ? "Sangat Baik & Lengkap"
                      : analysisResult.score >= 70
                      ? "Gizi Cukup & Aman"
                      : "Gizi Kurang Seimbang"}
                  </div>
                  <div className="text-xs leading-relaxed" style={{ color: theme.textMuted }}>{analysisResult.evaluation}</div>
                </div>
              </motion.div>
            ) : (
              <div className="rounded-xl p-8 text-center border-2 border-dashed flex flex-col items-center justify-center" style={{ minHeight: 140, borderColor: theme.dark ? "#334155" : "#E2E8F0", background: theme.dark ? "rgba(15,23,42,0.2)" : "rgba(248,250,252,0.4)" }}>
                <div className="text-3xl mb-2 animate-bounce">🤖</div>
                <div className="text-xs font-bold mb-0.5" style={{ color: theme.textMain }}>Menunggu Input Kamera</div>
                <div className="text-[11px] max-w-xs" style={{ color: theme.textMuted }}>
                  Nyalakan kamera atau gunakan Kamera Simulasi untuk menguji analisis gizi secara real-time.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
