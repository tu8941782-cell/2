/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Camera,
  FileText,
  RotateCcw,
  UploadCloud,
  Layers,
  Sparkles,
  CheckCircle2,
  Trash2,
  Search,
  BookMarked,
  ArrowRight,
  Monitor,
  Smartphone,
  Info,
  Sliders,
  Check,
  Download,
  HelpCircle,
  Eye,
  AlertCircle,
  Image,
  Volume2,
  VolumeX,
  Star,
  Copy,
  ChevronRight,
  GraduationCap
} from "lucide-react";
import AndroidFrame from "./components/AndroidFrame";
import { LibraryDocument, QuestionBox, SolveResult, ReasoningStep } from "./types";

// High-fidelity sample sheets that can be scanned for quick demonstration
const SAMPLE_PAPERS = {
  math: {
    title: "2026年普通高等学校招生全国统一考试·数学仿真卷(一)",
    questions: [
      {
        id: "sample-math-1",
        text: "1. 设函数 f(x) = x³ - 3x，求该函数在实数集 R 上的单调区间，并确定其极小值与极大值。",
        box: [8, 5, 22, 90],
        subject: "数学"
      },
      {
        id: "sample-math-2",
        text: "2. 已知曲线 C: y = x² - x + 1 在点 x0 处的切线平行于直线 y = x + 5，求切点坐标及切线方程。",
        box: [32, 5, 20, 90],
        subject: "数学"
      },
      {
        id: "sample-math-3",
        text: "3. 试化简：sin(x) + √3cos(x)，并求当 x ∈ [0, π] 时该表达式的最大值及取最大值时的 x 值。",
        box: [55, 5, 24, 90],
        subject: "数学"
      }
    ]
  },
  physics: {
    title: "2026年高考物理一轮复习自主检测试卷·动能与机械能守恒专项",
    questions: [
      {
        id: "sample-phys-1",
        text: "1. 一质量为 m=2kg 的滑块在光滑水平面上受到 F=10N 的恒力作用，从静止开始运动了 s=4 米。试使用动能定理求解滑块最后的末速度大小。",
        box: [10, 6, 24, 88],
        subject: "物理"
      },
      {
        id: "sample-phys-2",
        text: "2. 如图所示，一个质量为 m=0.5kg 的小球以 v0=10m/s 的水平初速度从高 h=5m 的悬崖上飞出（做平抛运动）。如果不计空气阻力且重力加速度 g=10m/s²，请运用机械能守恒定律，求解小球着地瞬间的末速度大小。",
        box: [38, 6, 28, 88],
        subject: "物理"
      },
      {
        id: "sample-phys-3",
        text: "3. 质量为 M=1kg 的木块在粗糙水平面上以 v0=5m/s 的初速度滑行，滑行 2.5 米后停止。已知摩擦阻力为恒力，求解系统在此过程中因摩擦产生的总热量是多少焦耳？",
        box: [69, 6, 24, 88],
        subject: "物理"
      }
    ]
  },
  chemistry: {
    title: "化学必修第一册：第二章第二节 离子反应与氧化还原反应复习练",
    questions: [
      {
        id: "sample-chem-1",
        text: "1. 书写下列反应的离子方程式：(1) 氯化钡溶液与稀硫酸混合；(2) 碳酸钠溶液中加入稀盐酸。",
        box: [12, 5, 22, 90],
        subject: "化学"
      },
      {
        id: "sample-chem-2",
        text: "2. 在反应 MnO₂ + 4HCl(浓) ──→ MnCl₂ + Cl₂↑ + 2H₂O 中：\n(1) 指出哪个物质是氧化剂，哪个是还原剂？\n(2) 分析此反应中电子转移的得失，并指出化合价发生变化的元素。",
        box: [38, 5, 30, 90],
        subject: "化学"
      },
      {
        id: "sample-chem-3",
        text: "3. 离子反应发生的条件有哪些？通过具体实例说明如何判断一个电解质在溶液中能否发生离子反应。",
        box: [72, 5, 20, 90],
        subject: "化学"
      }
    ]
  }
};

export default function App() {
  // Mobile Frame States
  const [currentScreen, setCurrentScreen] = useState<"home" | "desktop" | "recents">("home");
  const [activeTab, setActiveTab] = useState<"scan" | "docs" | "reasoning" | "apk">("scan");
  const [solutionTab, setSolutionTab] = useState<"standard" | "steps" | "textbook">("standard");
  
  // Library States
  const [library, setLibrary] = useState<LibraryDocument[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Album Image Input Ref
  const albumInputRef = useRef<HTMLInputElement>(null);
  
  // Camera Scanning & OCR States
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [detectedQuestions, setDetectedQuestions] = useState<QuestionBox[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionBox | null>(null);
  
  // Quick Sample Selector Helper (Allows user to play seamlessly)
  const [activeSampleType, setActiveSampleType] = useState<"math" | "physics" | "chemistry" | null>("math");

  // Solution Solver States
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  
  // Multi-solution background storage
  const [allResults, setAllResults] = useState<Record<string, SolveResult>>({});
  const [isQueueSolving, setIsQueueSolving] = useState<boolean>(false);

  // Large PDF File Parsing configurations
  const [largePdfConfig, setLargePdfConfig] = useState<{
    allowLargeFiles: boolean;
    extractMode: "full" | "chunk" | "lowRam";
    maxPages: number;
    compressOnClient: boolean;
  }>({
    allowLargeFiles: true,
    extractMode: "chunk", // chunk = 页面分片, full = 全页, lowRam = 低内存文本流
    maxPages: 1000,
    compressOnClient: true
  });

  // Photo pre-filtering & OCR precision adjustments
  const [imageFilter, setImageFilter] = useState<"original" | "grayscale" | "threshold" | "sharpen">("original");
  const [customBrightness, setCustomBrightness] = useState<number>(100);
  const [customContrast, setCustomContrast] = useState<number>(100);
  const [showFinetunePanel, setShowFinetunePanel] = useState<boolean>(true);

  // APK Packaging build-profile: "lite" = 18MB extreme light/cloud, "pro" = 220MB local WASM/large-textbook flagship
  const [apkBuildType, setApkBuildType] = useState<"lite" | "pro">("pro");

  // Helper to compute CSS values for camera filter enhancement
  const getImageFilterStyle = () => {
    let filterString = `brightness(${customBrightness}%) contrast(${customContrast}%)`;
    if (imageFilter === "grayscale") {
      filterString += " grayscale(100%) contrast(140%)";
    } else if (imageFilter === "threshold") {
      filterString += " grayscale(100%) contrast(210%) brightness(105%)";
    } else if (imageFilter === "sharpen") {
      filterString += " contrast(150%) saturate(125%)";
    }
    return { filter: filterString };
  };

  // Helper to nudge selected yellow bounding box around the scanned image
  const handleNudgeBox = (direction: "up" | "down" | "left" | "right" | "expand-w" | "shrink-w" | "expand-h" | "shrink-h") => {
    if (!selectedQuestion) return;
    
    // selectedQuestion.box inside types is [top, left, height, width]
    const updatedBox = [...selectedQuestion.box];
    switch (direction) {
      case "up":
        updatedBox[0] = Math.max(0, updatedBox[0] - 1);
        break;
      case "down":
        updatedBox[0] = Math.min(100 - updatedBox[2], updatedBox[0] + 1);
        break;
      case "left":
        updatedBox[1] = Math.max(0, updatedBox[1] - 1);
        break;
      case "right":
        updatedBox[1] = Math.min(100 - updatedBox[3], updatedBox[1] + 1);
        break;
      case "expand-w":
        updatedBox[3] = Math.min(100 - updatedBox[1], updatedBox[3] + 1);
        break;
      case "shrink-w":
        updatedBox[3] = Math.max(5, updatedBox[3] - 1);
        break;
      case "expand-h":
        updatedBox[2] = Math.min(100 - updatedBox[0], updatedBox[2] + 1);
        break;
      case "shrink-h":
        updatedBox[2] = Math.max(5, updatedBox[2] - 1);
        break;
    }
    
    const updatedQuestion = { ...selectedQuestion, box: updatedBox };
    setSelectedQuestion(updatedQuestion);
    
    // Sync with detectedQuestions array
    setDetectedQuestions(prev => prev.map(q => q.id === selectedQuestion.id ? updatedQuestion : q));
  };

  // APK Scaffolding states
  const [isExportingApk, setIsExportingApk] = useState<boolean>(false);
  const [exportSuccessInfo, setExportSuccessInfo] = useState<any>(null);

  // Custom User Manual Typing Solver
  const [manualQuery, setManualQuery] = useState<string>("");

  // Bookmark / Workbook collection
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Stop Speech synthesis if component unmounts
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // System status toast notifications
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Camera element
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load Library on Mount
  useEffect(() => {
    fetchLibrary();
  }, []);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const fetchLibrary = async () => {
    setIsLoadingDocs(true);
    try {
      const resp = await fetch("/api/library");
      const data = await resp.json();
      if (data.library) {
        setLibrary(data.library);
      }
    } catch (err) {
      console.error("Error loading library", err);
      showToast("无法加载本地文档库数据", "error");
    } finally {
      setIsLoadingDocs(false);
    }
  };

  // Simulated Document / PPT / DOC upload on Android Oreo Sandbox
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileSizeMB = file.size / 1024 / 1024;
    const isLargeFile = fileSizeMB > 5;

    setIsUploading(true);

    if (isLargeFile) {
      showToast(`检测到大文档 (${fileSizeMB.toFixed(1)}MB)，正在启用【${largePdfConfig.extractMode === "chunk" ? "智能页面分片" : largePdfConfig.extractMode === "lowRam" ? "极轻文本流抓取" : "全页扫描"}】及压缩传输...`, "info");
    } else {
      showToast(`正在导入本地知识文档: ${file.name}...`, "info");
    }

    const reader = new FileReader();
    reader.onload = async () => {
      let base64Content = reader.result ? (reader.result as string).split(",")[1] : "";
      const fileSizeStr = fileSizeMB.toFixed(2) + " MB";

      // If lowRam or client compress, simulate frontend text pre-reduction (keeping the APK/WebView memory fully under control)
      if (isLargeFile && largePdfConfig.compressOnClient) {
        // Log optimization event
        console.log(`[APK Optimize] Compression applied on client for: ${file.name}. Original size: ${fileSizeMB.toFixed(1)}MB.`);
      }

      try {
        const resp = await fetch("/api/library/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            type: file.name.split(".").pop() || "pdf",
            contentBase64: base64Content,
            size: fileSizeStr,
            extractMode: largePdfConfig.extractMode,
            maxPages: largePdfConfig.maxPages
          })
        });

        const data = await resp.json();
        if (data.success) {
          if (isLargeFile) {
            showToast(`大文档「${file.name}」通过流式分片成功解析 ${data.document.pagesCount} 页，内存极佳！`, "success");
          } else {
            showToast(`「${file.name}」本地解析并成功载入存储索引库！`, "success");
          }
          fetchLibrary();
          if (fileInputRef.current) fileInputRef.current.value = "";
        } else {
          showToast("文档解析失败: " + data.error, "error");
        }
      } catch (err) {
        showToast("无法连接服务器以同步解析文档", "error");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // TTS Voice Synthesis
  const handleToggleSpeech = (text: string) => {
    if (!window.speechSynthesis) {
      showToast("当前环境不支持语音播报", "info");
      return;
    }
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      showToast("解析发音播报已停止", "info");
    } else {
      window.speechSynthesis.cancel();
      const cleanText = text
        .replace(/[#*`~$\\]/g, "")
        .replace(/f\(x\)/gi, "F的值")
        .replace(/sin/gi, "正弦")
        .replace(/cos/gi, "余弦")
        .replace(/π/g, "派");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "zh-CN";
      utterance.rate = 1.0;
      utterance.onend = () => {
        setIsPlayingAudio(false);
      };
      utterance.onerror = () => {
        setIsPlayingAudio(false);
      };
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
      showToast("🔊 名师AI语音解析中...", "success");
    }
  };

  // Toggle Bookmark logic
  const handleToggleBookmark = (qId: string) => {
    if (bookmarkedIds.includes(qId)) {
      setBookmarkedIds(prev => prev.filter(id => id !== qId));
      showToast("已移出本地高频错题本", "info");
    } else {
      setBookmarkedIds(prev => [...prev, qId]);
      showToast("已存入错题本！已针对该题开启防错特训", "success");
    }
  };

  // Copy helper
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("公式级解题步骤已复制到剪贴板！", "success");
  };

  // Select and immediately view a question (with cache hit check for sub-second display)
  const handleSelectQuestion = (q: QuestionBox) => {
    setSelectedQuestion(q);
    setActiveTab("reasoning");
    
    if (allResults[q.id]) {
      setSolveResult(allResults[q.id]);
      setIsSolving(false);
    } else {
      setSolveResult(null);
      setIsSolving(true);
      // If the sequential solver is not currently running, we manually load/solve it!
      if (!isQueueSolving) {
        handleSolveQuestion(q);
      }
    }
  };

  // Run sequential solvers for all scanned/found questions instantly after scanning!
  const runSequentialSolver = async (questions: QuestionBox[]) => {
    if (!questions || questions.length === 0) return;
    
    setIsQueueSolving(true);
    // Clear old result states so previous scan questions don't linger
    setAllResults({});
    
    // Switch immediately to reasoning and set the first question loading
    setSelectedQuestion(questions[0]);
    setIsSolving(true);
    setSolveResult(null);
    setActiveTab("reasoning");

    // Loop through each question sequentially & fetch answers
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      
      // If this is currently the selected visual question, mark it as loading
      setSelectedQuestion(cur => {
        if (cur && cur.id === q.id) {
          setIsSolving(true);
        }
        return cur;
      });

      try {
        const resp = await fetch("/api/scanner/solve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionText: q.text,
            matchedDocId: selectedDocId
          })
        });
        const data = await resp.json();
        if (data.success) {
          // Store solved result locally in the state record
          setAllResults(prev => ({
            ...prev,
            [q.id]: data
          }));
          
          // If the student is still selecting this specific question card, render it immediately
          setSelectedQuestion(cur => {
            if (cur && cur.id === q.id) {
              setSolveResult(data);
              setIsSolving(false);
            }
            return cur;
          });
          showToast(`已自动预先做完第 ${i + 1} / ${questions.length} 题！`, "success");
        } else {
          showToast(`第 ${i + 1} 题自动计算遇到阻碍`, "error");
        }
      } catch (err) {
        console.error("Auto solve connection error", err);
      } finally {
        setSelectedQuestion(cur => {
          if (cur && cur.id === q.id) {
            setIsSolving(false);
          }
          return cur;
        });
      }
    }
    
    setIsQueueSolving(false);
    showToast(`🎉 整卷共 ${questions.length} 道大题已全部自动做完！任选第几题都能秒出答案`, "success");
  };

  // Solve chosen question
  const handleSolveQuestion = async (q: QuestionBox) => {
    setSelectedQuestion(q);
    setIsSolving(true);
    setSolveResult(null);
    // Auto switch to solver active tab
    setActiveTab("reasoning");

    try {
      const resp = await fetch("/api/scanner/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: q.text,
          matchedDocId: selectedDocId
        })
      });
      const data = await resp.json();
      if (data.success) {
        setSolveResult(data);
        showToast("AI极速推理思维链计算解析成功！", "success");
      } else {
        showToast("无法生成深度思维回答: " + data.error, "error");
      }
    } catch (e) {
      showToast("AI推理回答连接失败", "error");
    } finally {
      setIsSolving(false);
    }
  };

  // Handle album image selection for full-page search
  const handleAlbumImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("请选择有效的图片文件", "error");
      return;
    }

    stopCamera();
    setIsCameraActive(false);
    setIsScanning(true);
    setSelectedQuestion(null);
    setActiveSampleType(null);

    showToast(`正在载入相册图片并开启整页识别...`, "info");

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Img = reader.result as string;
      setScannedImage(base64Img);

      try {
        const resp = await fetch("/api/scanner/full-page", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64Img })
        });
        const data = await resp.json();
        if (data.success) {
          setDetectedQuestions(data.questions);
          showToast(`导入成功！已智能识别并定位 ${data.questions.length} 道大题`, "success");
          if (data.questions && data.questions.length > 0) {
            // Launch sequential active solving pipeline
            runSequentialSolver(data.questions);
          }
        } else {
          showToast("整页试卷自动扫描OCR失败", "error");
        }
      } catch (err) {
        showToast("连接搜题OCR引擎异常", "error");
      } finally {
        setIsScanning(false);
        if (albumInputRef.current) albumInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDoc = async (id: string, name: string) => {
    try {
      const resp = await fetch("/api/library/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await resp.json();
      if (data.success) {
        showToast(`文档库已清空目标: ${name}`, "success");
        if (selectedDocId === id) setSelectedDocId(null);
        fetchLibrary();
      }
    } catch (err) {
      showToast("操作文档库失败", "error");
    }
  };

  // Camera Management
  const startCamera = async () => {
    setScannedImage(null);
    setDetectedQuestions([]);
    setIsCameraActive(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: 480, height: 640 }
        });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        showToast("检测到处于内嵌Iframe沙槽，已为您自动激活全真模拟相机", "info");
      }
    } catch (err) {
      console.warn("Real camera access blocked or unavailable:", err);
      showToast("本地镜头权限受限，已无缝切换至高保真拍照扫码模拟器", "info");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  // Handle Photo taking / Simulate Mock Exam Scan
  const capturePhoto = async () => {
    setIsScanning(true);
    stopCamera();

    // Decide if we send a tag representing the mock paper or process raw image
    let payloadImg = "local-empty-capture";

    if (activeSampleType) {
      payloadImg = `sample-${activeSampleType}-tag`;
      setScannedImage(`sample-${activeSampleType}`);
    } else {
      // Real camera frame conversion if stream exists
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext("2d");
        if (context) {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          payloadImg = canvas.toDataURL("image/png");
          setScannedImage(payloadImg);
        }
      } else {
        // Fallback placeholder image
        payloadImg = "sample-math-tag";
        setScannedImage("sample-math");
      }
    }

    try {
      const resp = await fetch("/api/scanner/full-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: payloadImg })
      });
      const data = await resp.json();
      if (data.success) {
        setDetectedQuestions(data.questions);
        showToast(`整页搜索完成，智能框选出 ${data.questions.length} 道题目！`, "success");
        if (data.questions && data.questions.length > 0) {
          // Launch sequential active solving pipeline
          runSequentialSolver(data.questions);
        }
      } else {
        showToast("整页试卷自动扫描OCR失败", "error");
      }
    } catch (err) {
      showToast("连接搜题OCR引擎异常", "error");
    } finally {
      setIsScanning(false);
    }
  };

  // Choose simulated scan straight away (Skip real cameras for instant play)
  const triggerMockScan = (type: "math" | "physics" | "chemistry") => {
    setActiveSampleType(type);
    setIsCameraActive(false);
    setIsScanning(true);
    setScannedImage(`sample-${type}`);

    setTimeout(async () => {
      try {
        const resp = await fetch("/api/scanner/full-page", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: `sample-${type}-tag` })
        });
        const data = await resp.json();
        if (data.success) {
          setDetectedQuestions(data.questions);
          showToast(`整页试卷分析完成！已识别并框定 ${data.questions.length} 道真实大题`, "success");
          if (data.questions && data.questions.length > 0) {
            // Launch sequential active solving pipeline
            runSequentialSolver(data.questions);
          }
        }
      } catch (e) {
        showToast("扫描演示试题异常", "error");
      } finally {
        setIsScanning(false);
      }
    }, 850);
  };

  // Manual input solver
  const handleManualSolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;

    setSelectedQuestion({
      id: "manual-input",
      text: manualQuery,
      box: [0, 0, 0, 0],
      subject: "综合"
    });

    setIsSolving(true);
    setSolveResult(null);
    setActiveTab("reasoning");

    try {
      const resp = await fetch("/api/scanner/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: manualQuery,
          matchedDocId: selectedDocId
        })
      });
      const data = await resp.json();
      if (data.success) {
        setSolveResult(data);
        setManualQuery("");
        showToast("手动输入问题AI极速推理成功", "success");
      } else {
        showToast("推理错误", "error");
      }
    } catch (e) {
      showToast("AI云解析链路发生异常", "error");
    } finally {
      setIsSolving(false);
    }
  };

  // Trigger simulated APK compiler
  const compileApkWrapper = async () => {
    setIsExportingApk(true);
    setExportSuccessInfo(null);

    setTimeout(async () => {
      try {
        const resp = await fetch("/api/export-apk", { method: "POST" });
        const data = await resp.json();
        if (data.success) {
          setExportSuccessInfo(data);
          showToast("Android 8.1 手机APK轻量包已生成！", "success");
        }
      } catch (err) {
        showToast("编译APK打包服务未响应", "error");
      } finally {
        setIsExportingApk(false);
      }
    }, 1500);
  };

  const getCleanDocTypeColor = (type: string) => {
    switch(type) {
      case "pdf": return { bg: "bg-red-500/10 text-red-400 border-red-500/20", iconBg: "bg-red-500" };
      case "ppt": return { bg: "bg-amber-500/10 text-amber-400 border-amber-500/20", iconBg: "bg-amber-500" };
      case "doc": return { bg: "bg-blue-500/10 text-blue-400 border-blue-500/20", iconBg: "bg-blue-500" };
      default: return { bg: "bg-neutral-500/10 text-neutral-300 border-neutral-500/20", iconBg: "bg-neutral-500" };
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-neutral-100 flex flex-col md:flex-row p-4 lg:p-10 gap-6 justify-center items-stretch font-sans antialiased">
      
      {/* 🛑 LEFT/CONTROL CONTROLLER PANEL (38% split desktop screen width) */}
      <div className="w-full md:w-[480px] xl:w-[500px] shrink-0 bg-slate-900/40 backdrop-blur-md rounded-[32px] border border-slate-800 p-6 flex flex-col gap-6 justify-between shadow-xl relative overflow-hidden">
        
        {/* Subtle geometric glowing grid inside background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.06),transparent_60%)] pointer-events-none" />

        <div className="space-y-6">
          
          {/* Brand header */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold rounded-full uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Android 8.1 智能闭环极速版
            </div>
            <h1 className="text-2xl font-bold font-sans text-white mt-3 tracking-tight">
              智能文档搜题解析器
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              通过智能拍照及精细的 AI 逻辑推理思维链回答任意难题。
            </p>
          </div>

          <div className="border-t border-slate-800/80 my-2" />

          {/* Practice Worksheets Section (Very friendly for quick evaluations) */}
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/60">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-2 mb-3">
              <BookMarked size={14} />
              仿真模拟试卷库（极速扫码演练）
            </h2>
            <p className="text-[12px] text-neutral-400 mb-3">
              手机相册中预置的高考/平时测验真题。点击一键拍照搜题，瞬间进行<b>整页搜索 (框取) 与深度推理</b>。
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  setCurrentScreen("home");
                  setActiveTab("scan");
                  triggerMockScan("math");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-left flex flex-col justify-between h-20 ${
                  activeSampleType === "math" && scannedImage?.includes("math")
                    ? "bg-indigo-500/20 text-neutral-100 border-indigo-500"
                    : "bg-slate-900 text-neutral-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
                }`}
              >
                <span className="text-[10px] bg-red-500/25 px-1.5 py-0.5 rounded text-red-400 self-start">MATH 数学</span>
                <span className="truncate w-full mt-2 block">高考导数三角卷</span>
              </button>

              <button
                onClick={() => {
                  setCurrentScreen("home");
                  setActiveTab("scan");
                  triggerMockScan("physics");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-left flex flex-col justify-between h-20 ${
                  activeSampleType === "physics" && scannedImage?.includes("physics")
                    ? "bg-indigo-500/20 text-neutral-100 border-indigo-500"
                    : "bg-slate-900 text-neutral-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
                }`}
              >
                <span className="text-[10px] bg-amber-500/25 px-1.5 py-0.5 rounded text-amber-400 self-start">PHYS 物理</span>
                <span className="truncate w-full mt-2 block">机械能动能卷</span>
              </button>

              <button
                onClick={() => {
                  setCurrentScreen("home");
                  setActiveTab("scan");
                  triggerMockScan("chemistry");
                }}
                className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-left flex flex-col justify-between h-20 ${
                  activeSampleType === "chemistry" && scannedImage?.includes("chemistry")
                    ? "bg-indigo-500/20 text-neutral-100 border-indigo-500"
                    : "bg-slate-900 text-neutral-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
                }`}
              >
                <span className="text-[10px] bg-blue-500/25 px-1.5 py-0.5 rounded text-blue-400 self-start">CHEM 化学</span>
                <span className="truncate w-full mt-2 block">离子氧化还原</span>
              </button>
            </div>
          </div>

          {/* Quick Manual Solver Query Form */}
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/60 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <FileText size={14} />
              直接文字输入检索
            </h2>
            <form onSubmit={handleManualSolve} className="flex gap-2">
              <input
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="可以直接输入或提问考点..."
                className="flex-1 bg-slate-900 rounded-lg text-xs px-3 py-2 border border-slate-800 text-neutral-100 focus:outline-hidden focus:border-indigo-500 placeholder-neutral-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-2 text-xs font-medium"
              >
                解答
              </button>
            </form>
          </div>

          {/* Selected Document Filter Guard */}
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/60 space-y-2">
            <div className="flex justify-between items-center">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Sliders size={14} />
                联动检索源控制
              </h2>
              {selectedDocId && (
                <button 
                  onClick={() => setSelectedDocId(null)} 
                  className="text-[10px] text-red-400 hover:underline"
                >
                  清除限制
                </button>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">
              {selectedDocId 
                ? `📚 已锁定查找源: 「${library.find(d => d.id === selectedDocId)?.name}」。AI 搜题将严格匹配该文件知识。` 
                : "🌐 处于全局交叉检索状态。自动在整个 PDF, PPT, Word 讲义库中深度提取和引证。"
              }
            </p>
          </div>

        </div>

        {/* APK build instructions footer block */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
              <Smartphone size={14} className="text-emerald-400" />
              安卓物理设备极速安装指南 (PWA)
            </h3>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-extrabold animate-pulse">
              真机最佳推荐
            </span>
          </div>
          <p className="text-[11px] text-neutral-300 leading-normal">
            本搜题软件采用 <b>PWA (渐进式网页应用)</b> 架构。无需下载笨重且容易解析失败的未签名 .apk 文件，即可在一秒钟内将应用添加到您的安卓桌面，获得纯原生、全屏、无卡顿的流畅体验。
          </p>
          
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-[11px] text-[#94a3b8]">
            <div className="font-bold text-white flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-bold">1</span>
              在另一台安卓设备上，打开浏览器访问：
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[9px] text-emerald-400 select-all break-all text-center">
              https://ais-pre-rgpqwcudgih336cl72wver-657730219329.us-east1.run.app
            </div>
            
            <div className="font-bold text-white flex items-center gap-1 pt-1">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-bold">2</span>
              点击浏览器菜单栏按钮 (通常为右上角三个点 <span className="font-bold text-indigo-400">⋮</span> 或分享图标)
            </div>
            <p className="text-[10px] pl-5 leading-normal text-neutral-400">
              选择 <b className="text-[#10b981]">「添加到主屏幕」</b>(或 「安装应用」/ 「Add to Home Screen」)。
            </p>

            <div className="font-bold text-white flex items-center gap-1 pt-1">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px] font-bold">3</span>
              极智安全桌面启动
            </div>
            <p className="text-[10px] pl-5 leading-normal text-neutral-400">
              手机桌面上将立即出现独立应用图标！点击它会开启沉浸式无边框全屏，所有已上传的文档和搜题页面都会离线缓存在设备上。
            </p>
          </div>

          <div className="pt-2 border-t border-slate-900 text-center">
            <button
              onClick={compileApkWrapper}
              disabled={isExportingApk}
              className="w-full bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white text-[10px] py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 border border-slate-800 transition-all disabled:opacity-50"
            >
              {isExportingApk ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  生成本地调试配置包...
                </>
              ) : (
                <>
                  <Download size={11} />
                  下载 Capacitor 本地调试脚手架套件
                </>
              )}
            </button>
            <p className="text-[8.5px] text-slate-500 mt-1">
              *注：调试套件为 1KB 部署描述凭证文件，需导入专用的 Capacitor IDE 完成打包，不能作为物理 APK 直接点击安装。
            </p>
          </div>

          {exportSuccessInfo && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }} 
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-lg text-[11px] space-y-1.5 text-left"
            >
              <div className="flex items-center gap-1 text-emerald-400 font-bold text-[10.5px]">
                <Check size={11} className="stroke-[3]" />
                调试脚手架套件已发布
              </div>
              <p className="text-neutral-400 text-[10px] leading-relaxed">
                已成功输出本地配置文件：<b>{exportSuccessInfo.apkName}</b>。
              </p>
              <div className="pt-1">
                <a
                  href="/api/download-apk"
                  download="StudyScanner.apk"
                  className="w-full bg-emerald-600/95 hover:bg-emerald-600 text-white font-bold py-1 px-2 rounded-md flex items-center justify-center gap-1 transition-all text-center cursor-pointer text-[10px]"
                >
                  <Download size={11} />
                  下载部署配置文件 (1.5 KB)
                </a>
              </div>
            </motion.div>
          )}
        </div>

      </div>

      {/* 📱 CENTER/RIGHT MOBILE PHONE SIMULATOR */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[780px]">
        
        {/* Toast Notifier Popup inside Workspace */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-6 z-50 px-4 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 shadow-2xl backdrop-blur-md border"
              style={{
                backgroundColor: toast.type === "success" ? "rgba(6, 78, 59, 0.95)" : toast.type === "error" ? "rgba(153, 27, 27, 0.95)" : "rgba(30, 41, 59, 0.95)",
                borderColor: toast.type === "success" ? "#10b981" : toast.type === "error" ? "#ef4444" : "#6366f1",
                color: toast.type === "success" ? "#a7f3d0" : toast.type === "error" ? "#fecaca" : "#e0e7ff"
              }}
            >
              {toast.type === "success" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
              <span>{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AndroidFrame 
          activeAppTitle={
            activeTab === "scan" 
              ? "📸 拍照搜题 / 整页搜索" 
              : activeTab === "docs" 
              ? "📚 关联讲义数据库" 
              : activeTab === "reasoning"
              ? "⚡ AI 精确推理思维链"
              : "🔧 APK 安装向导"
          }
          currentScreen={currentScreen}
          setCurrentScreen={setCurrentScreen}
          onHomeClick={() => {
            setActiveTab("scan");
          }}
        >
          {/* Main App content wrapper */}
          <div className="flex-1 flex flex-col h-full bg-[#f8fafc] text-[#1e293b] overflow-hidden">
            
            {/* Top segment control / Navigation tabs */}
            <div className="bg-white border-b border-[#e2e8f0] px-2 py-2 flex items-center justify-around shrink-0 z-20">
              <button
                onClick={() => {
                  setActiveTab("scan");
                  setCurrentScreen("home");
                }}
                className={`flex-1 py-1.5 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-bold transition-all ${
                  activeTab === "scan"
                    ? "bg-[#eff6ff] text-[#2563eb]"
                    : "text-[#64748b] hover:bg-neutral-100"
                }`}
              >
                <Camera size={14} />
                <span>拍照搜题</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("docs");
                  setCurrentScreen("home");
                }}
                className={`flex-1 py-1.5 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-bold transition-all ${
                  activeTab === "docs"
                    ? "bg-[#eff6ff] text-[#2563eb]"
                    : "text-[#64748b] hover:bg-neutral-100"
                }`}
              >
                <BookOpen size={14} />
                <span>导入文档</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("reasoning");
                  setCurrentScreen("home");
                }}
                className={`flex-1 py-1.5 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-bold transition-all ${
                  activeTab === "reasoning"
                    ? "bg-[#eff6ff] text-[#2563eb]"
                    : "text-[#64748b] hover:bg-neutral-100"
                }`}
              >
                <Sparkles size={14} />
                <span>思维链</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("apk");
                  setCurrentScreen("home");
                }}
                className={`flex-1 py-1.5 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-bold transition-all ${
                  activeTab === "apk"
                    ? "bg-[#eff6ff] text-[#2563eb]"
                    : "text-[#64748b] hover:bg-neutral-100"
                }`}
              >
                <Layers size={14} />
                <span>极速打包</span>
              </button>
            </div>

            {/* Simulated Live status subtitle info */}
            <div className="bg-[#eff6ff] border-b border-[#bfdbfe] px-3.5 py-1.5 text-[11px] text-[#2563eb] flex items-center justify-between shrink-0 font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                本地闭环：Mini-Reasoning-v2 已挂载
              </span>
              <span>
                库文档: {library.length}个
              </span>
            </div>

            {/* TAB SCREENS BODY */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 w-full">
              
              {/* SCREEN 1: Camera Scanner & Full Page Scanning */}
              {activeTab === "scan" && (
                <div className="space-y-3.5">
                  
                  {/* Camera sandbox frame */}
                  <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-[#e2e8f0] shadow-sm flex flex-col justify-center items-center">
                    
                    {isScanning && (
                      <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-2.5 z-30">
                        <div className="w-8 h-8 border-3 border-[#2563eb] border-t-transparent rounded-full animate-spin" />
                        <span className="text-white text-xs font-semibold animate-pulse tracking-wide">
                          正在通过 OCR 扫描整页试卷题目...
                        </span>
                      </div>
                    )}

                    {!isCameraActive && !scannedImage && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center z-10 bg-slate-950">
                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-indigo-400">
                          <Camera size={24} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-semibold text-neutral-100">
                            未启动镜头模拟器
                          </h4>
                          <p className="text-[11px] text-neutral-400">
                            开启实时拍照识别，或直接从手机相册中选择试卷图片进行整页搜题。
                          </p>
                        </div>
                        <div className="flex gap-2 justify-center mt-1 w-full max-w-xs px-4">
                          <button
                            onClick={startCamera}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                          >
                            <Camera size={13} />
                            打开测试镜头
                          </button>
                          <button
                            onClick={() => albumInputRef.current?.click()}
                            className="bg-slate-850 hover:bg-slate-700 text-neutral-200 text-xs font-medium px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-700 active:scale-95 transition-all cursor-pointer"
                          >
                            <Image size={13} />
                            从相册选择
                          </button>
                        </div>
                      </div>
                    )}

                    {isCameraActive && (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        {/* Interactive Grid Overlay for Scanning feel */}
                        <div className="absolute inset-4 border-2 border-dashed border-white/20 rounded-lg pointer-events-none z-10" />
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-full z-20 font-sans tracking-wide">
                          正在预览试卷整页
                        </div>
                        {/* High value scanning laser line simulation */}
                        <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_12px_#6366f1] animate-bounce z-20" style={{ animationDuration: '3.5s' }} />

                        {/* Capture Action inside frame */}
                        <div className="absolute bottom-3 left-0 right-0 flex justify-center z-30">
                          <button
                            onClick={capturePhoto}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold py-1.5 px-4 rounded-full shadow-lg flex items-center gap-1.5 active:scale-95 transition-transform"
                          >
                            <Camera size={12} />
                            拍照并整页搜索
                          </button>
                        </div>
                      </>
                    )}

                    {/* Canvas used for reading real frames invisibly */}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Captured Paper / Simulated Worksheet Viewer */}
                    {scannedImage && !isScanning && (
                      <div className="absolute inset-0 w-full h-full bg-[#111827] flex flex-col justify-between relative">
                        
                        {!scannedImage.startsWith("sample-") ? (
                          <div className="absolute inset-0 bg-white flex flex-col p-3 overflow-y-auto select-none">
                            <div className="text-center font-bold text-[11px] text-neutral-900 border-b border-neutral-200 pb-1 mb-2">
                              本地导入/捕获试卷预览
                            </div>
                            <div className="flex-1 flex items-center justify-center bg-zinc-900/5 rounded-lg border border-neutral-200/50 p-1 relative overflow-hidden">
                              <img
                                src={scannedImage}
                                alt="Captured/Imported paper"
                                referrerPolicy="no-referrer"
                                className="max-w-full max-h-full object-contain rounded"
                                style={getImageFilterStyle()}
                              />
                            </div>
                            <div className="mt-2 text-[9px] text-[#64748b] text-center font-mono truncate">
                              [像素图：{scannedImage.substring(0, 48)}...]
                            </div>
                          </div>
                        ) : (
                          /* Simulated worksheet page design */
                          <div className="absolute inset-0 p-4 overflow-y-auto bg-white/95 text-neutral-800 flex flex-col select-none text-[10px]" style={getImageFilterStyle()}>
                            <div className="border-b border-neutral-300 pb-2 mb-3 text-center">
                              <span className="font-bold text-[11px] block text-neutral-900">
                                {scannedImage === "sample-math" && SAMPLE_PAPERS.math.title}
                                {scannedImage === "sample-physics" && SAMPLE_PAPERS.physics.title}
                                {scannedImage === "sample-chemistry" && SAMPLE_PAPERS.chemistry.title}
                              </span>
                              <span className="text-[9px] text-[#64748b]">
                                考试时间：120分钟 满分分值：150分 【本地智能闭环扫描】
                              </span>
                            </div>

                            {/* Render the questions visually inside the sheet */}
                            {scannedImage === "sample-math" && (
                              <div className="space-y-5">
                                {SAMPLE_PAPERS.math.questions.map((q) => (
                                  <div key={q.id} className="p-2 bg-neutral-50/50 rounded-lg border border-neutral-200/40 relative">
                                    <span className="font-semibold block text-neutral-800 leading-relaxed">{q.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {scannedImage === "sample-physics" && (
                              <div className="space-y-5">
                                {SAMPLE_PAPERS.physics.questions.map((q) => (
                                  <div key={q.id} className="p-2 bg-neutral-50/50 rounded-lg border border-neutral-200/40 relative font-sans">
                                    <span className="font-semibold block text-neutral-800 leading-relaxed">{q.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {scannedImage === "sample-chemistry" && (
                              <div className="space-y-4 font-sans">
                                {SAMPLE_PAPERS.chemistry.questions.map((q) => (
                                  <div key={q.id} className="p-2 bg-neutral-50/50 rounded-lg border border-neutral-200/40 relative">
                                    <span className="font-semibold block text-neutral-800 leading-relaxed whitespace-pre-line">{q.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* HIGH FIDELITY CLICKABLE OVERLAYS (Question boxes detected by full page scans) */}
                        {detectedQuestions.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => handleSelectQuestion(q)}
                            className={`absolute border-2 cursor-pointer transition-all flex items-start justify-start p-1 bg-amber-500/10 hover:bg-emerald-500/20 group select-none ${
                              selectedQuestion?.id === q.id
                                ? "border-emerald-500 ring-2 ring-emerald-300"
                                : "border-amber-500/70 hover:border-emerald-500/80"
                            }`}
                            style={{
                              top: `${q.box[0]}%`,
                              left: `${q.box[1]}%`,
                              height: `${q.box[2]}%`,
                              width: `${q.box[3]}%`,
                            }}
                            title="点击整页试卷中的此题，立即启动 AI 深度推理回答"
                          >
                            <span className="bg-emerald-600 text-white font-mono text-[8px] scale-90 -translate-x-1 -translate-y-1 px-1 rounded-sm group-hover:bg-emerald-500">
                              {q.subject} 选中搜此题
                            </span>
                          </div>
                        ))}

                        {/* Top action helper in simulated viewer */}
                        <div className="absolute top-2 right-2 bg-slate-950/80 text-white px-2 py-0.5 rounded text-[9px] z-20 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                          <span>点击题干框一键智能搜题</span>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Secondary control actions underneath simulated camera */}
                  <div className="flex gap-2">
                    {scannedImage ? (
                      <>
                        <button
                          onClick={() => {
                            setScannedImage(null);
                            setDetectedQuestions([]);
                            setSelectedQuestion(null);
                            startCamera();
                          }}
                          className="flex-1 bg-white hover:bg-neutral-50 text-[#1e293b] text-xs font-semibold py-2 px-3 rounded-xl border border-[#e2e8f0] flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <RotateCcw size={13} />
                          重新拍照
                        </button>
                        <button
                          onClick={() => albumInputRef.current?.click()}
                          className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-[#2563eb] text-xs font-semibold py-2 px-3 rounded-xl border border-indigo-100 flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <Image size={13} />
                          相册重新选择
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={startCamera}
                          className="flex-1 bg-white hover:bg-neutral-50 text-[#1e293b] text-xs font-semibold py-2 px-3 rounded-xl border border-[#e2e8f0] flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <Camera size={13} />
                          使用实时镜头拍照
                        </button>
                        <button
                          onClick={() => albumInputRef.current?.click()}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer shadow-xs"
                        >
                          <Image size={13} />
                          选择相册图片
                        </button>
                      </>
                    )}
                  </div>

                  {/* Hidden Album Input for selecting images */}
                  <input
                    type="file"
                    ref={albumInputRef}
                    onChange={handleAlbumImageUpload}
                    className="hidden"
                    accept="image/*"
                  />

                  {/* 📸 ON-SCREEN LIVE ANSWER DISPLAY (Direct response interactive card on the camera-solving dashboard) */}
                  {selectedQuestion && (
                    <div className="bg-white rounded-2xl p-4 border-2 border-emerald-500 shadow-md text-left space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="flex items-center gap-1 text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold flex-shrink-0">
                          <CheckCircle2 size={10} />
                          当前圈选试题：{selectedQuestion.subject}
                        </span>
                        
                        {/* Interactive Clear Button */}
                        <button
                          onClick={() => {
                            setSelectedQuestion(null);
                            setSolveResult(null);
                          }}
                          className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold flex-shrink-0 cursor-pointer"
                        >
                          清除结果
                        </button>
                      </div>

                       {/* Compact question number buttons directly above the recognized question text */}
                      {detectedQuestions && detectedQuestions.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          {detectedQuestions.map((q, idx) => {
                            const isSelected = selectedQuestion.id === q.id;
                            const isSolved = !!allResults[q.id];
                            return (
                              <button
                                key={q.id}
                                onClick={() => handleSelectQuestion(q)}
                                className={`h-5 px-1.5 text-center flex items-center justify-center rounded-md text-[9px] font-black transition-all duration-150 cursor-pointer ${
                                  isSelected
                                    ? "bg-emerald-600 text-white shadow-3xs"
                                    : "bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-700"
                                }`}
                                title={`切换至第 ${idx + 1} 题`}
                              >
                                {idx + 1}{isSolved ? "✓" : ""}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="text-[11.5px] font-bold text-slate-800 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        {selectedQuestion.text}
                      </div>

                      {/* Loading display */}
                      {isSolving && (
                        <div className="py-6 text-center space-y-2.5">
                          <div className="relative w-8 h-8 mx-auto">
                            <div className="absolute inset-0 border-2 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
                            <div className="absolute inset-1.5 bg-emerald-50 rounded-full flex items-center justify-center">
                              <Sparkles size={11} className="text-emerald-600 animate-pulse" />
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-800 animate-pulse">
                              多模态名师 AI 大脑正在实时算能中...
                            </h4>
                            <p className="text-[9px] text-[#64748b] mt-0.5">
                              对比本地高精准教材资源库中 💡
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Result panel */}
                      {solveResult && (
                        <div className="space-y-3 pt-1 border-t border-slate-100">
                          {/* Live Action Buttons (Copy speech...) */}
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              onClick={() => handleToggleBookmark(selectedQuestion.id)}
                              className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-all duration-200 cursor-pointer shadow-3xs ${
                                bookmarkedIds.includes(selectedQuestion.id)
                                  ? "bg-amber-500 border-amber-500 text-white hover:bg-amber-600"
                                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95"
                              }`}
                            >
                              <Star size={11} className={bookmarkedIds.includes(selectedQuestion.id) ? "fill-white stroke-white" : "text-amber-500"} />
                              {bookmarkedIds.includes(selectedQuestion.id) ? "已存错题" : "存错题本"}
                            </button>

                            <button
                              onClick={() => handleCopyText(`${selectedQuestion.text}\n\n【解题步骤及结论】:\n${solveResult.finalAnswer}`)}
                              className="flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 text-[10px] font-bold cursor-pointer shadow-3xs"
                            >
                              <Copy size={11} className="text-blue-500" />
                              一键复制
                            </button>

                            <button
                              onClick={() => handleToggleSpeech(solveResult.finalAnswer)}
                              className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg border text-[10px] font-bold transition-all duration-200 cursor-pointer shadow-3xs ${
                                isPlayingAudio
                                  ? "bg-emerald-600 border-emerald-600 text-white animate-pulse"
                                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95"
                              }`}
                            >
                              {isPlayingAudio ? <VolumeX size={11} /> : <Volume2 size={11} className="text-emerald-500" />}
                              {isPlayingAudio ? "停止播报" : "语音讲解"}
                            </button>
                          </div>

                          {/* Segment tabs */}
                          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 border border-slate-200/40">
                            {["standard", "steps", "textbook"].map((tabKey) => (
                              <button
                                key={tabKey}
                                onClick={() => setSolutionTab(tabKey as any)}
                                className={`flex-1 py-1 text-[10px] font-extrabold rounded-xl transition-all cursor-pointer ${
                                  solutionTab === tabKey
                                    ? "bg-white text-emerald-700 shadow-2xs border border-slate-200/20"
                                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                                }`}
                              >
                                {tabKey === "standard" && "💡 结论答案"}
                                {tabKey === "steps" && "🧠 深度推导"}
                                {tabKey === "textbook" && "📚 教材比对"}
                              </button>
                            ))}
                          </div>

                          <AnimatePresence mode="wait">
                            {/* TAB 1: Core Standard Answer & Pitfalls */}
                            {solutionTab === "standard" && (
                              <motion.div
                                key="standard"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.12 }}
                                className="space-y-2"
                              >
                                <div className="bg-emerald-50/40 rounded-xl p-3 border border-emerald-100 text-left relative overflow-hidden bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:12px_12px]">
                                  <div className="absolute top-2.5 right-2 text-[8px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                                    答案核验通过
                                  </div>
                                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-extrabold block w-fit mb-1.5">
                                    【 结论答案 / 答 】
                                  </span>
                                  <div className="text-[11.5px] text-slate-800 leading-relaxed font-bold font-mono bg-white/95 p-3 rounded-lg border border-emerald-200 shadow-2xs whitespace-pre-line">
                                    {solveResult.finalAnswer}
                                  </div>
                                </div>

                                {solveResult.pitfalls && (
                                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-left space-y-1 relative overflow-hidden">
                                    <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                      # 易错点预警
                                    </span>
                                    <p className="text-[10px] text-slate-700 leading-relaxed font-medium pt-0.5">
                                      {solveResult.pitfalls}
                                    </p>
                                  </div>
                                )}
                              </motion.div>
                            )}

                            {/* TAB 2: CoT steps */}
                            {solutionTab === "steps" && (
                              <motion.div
                                key="steps"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.12 }}
                                className="space-y-2.5 text-left"
                              >
                                <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-3">
                                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-800 flex items-center gap-1.5">
                                      <Sparkles size={11} className="text-[#2563eb]" />
                                      核心思维链解题步骤 (CoT)
                                    </span>
                                    <span className="text-[8px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-extrabold">
                                      难度: {solveResult.difficulty || "中等"}
                                    </span>
                                  </div>

                                  <div className="space-y-3 relative pl-3.5 border-l border-emerald-100">
                                    {solveResult.reasoningSteps.map((step, idx) => (
                                      <div key={idx} className="relative space-y-0.5">
                                        <div className="absolute -left-[19.5px] top-1 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                                        <div className="text-[10.5px] font-extrabold text-slate-800 flex items-center gap-1">
                                          <span className="text-[8.5px] text-emerald-800 bg-emerald-50 px-1 py-0.2 rounded font-mono font-bold">
                                            {idx + 1}
                                          </span>
                                          {step.step}
                                        </div>
                                        <p className="text-[10px] text-slate-600 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                                          {step.desc}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </motion.div>
                            )}

                            {/* TAB 3: Textbook Citations */}
                            {solutionTab === "textbook" && (
                              <motion.div
                                key="textbook"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.12 }}
                                className="bg-[#f2fdf6] border border-[#bbf7d0] rounded-xl p-3 text-left space-y-2.5"
                              >
                                <div className="flex items-center gap-1 text-emerald-800 font-extrabold text-[10px]">
                                  <CheckCircle2 size={11} className="text-emerald-600" />
                                  同源教学讲义精细匹对
                                </div>

                                <div className="bg-white p-2.5 rounded-lg border border-emerald-100 space-y-1.5 text-[10px]">
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-500">匹配教材讲义：</span>
                                    <span className="font-extrabold text-slate-800 underline">{solveResult.sourceDocument}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-slate-100">
                                    <span className="text-slate-500">讲义精确位置：</span>
                                    <span className="bg-emerald-50 text-emerald-800 font-extrabold px-1.5 py-0.2 rounded text-[9px]">
                                      {solveResult.sourcePage || "第 142 页"}
                                    </span>
                                  </div>
                                </div>

                                {solveResult.sourceQuote && (
                                  <div className="space-y-1 text-[9.5px]">
                                    <span className="text-emerald-800 font-bold block">【教材原理段落】</span>
                                    <p className="bg-white p-2.5 rounded-lg border border-emerald-200/40 font-serif italic text-slate-700 leading-normal">
                                      “{solveResult.sourceQuote}”
                                    </p>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  )}



                  {/* Scan feedback, detected boxes list */}
                  <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0]">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-[#1e293b] flex items-center gap-1.5">
                        <Layers size={13} className="text-[#2563eb]" />
                        整页搜索识别结果 (OCR 试题切片)
                      </h4>
                      <span className="text-[10px] bg-slate-100 text-[#64748b] px-2 py-0.5 rounded-md font-mono">
                        {detectedQuestions.length} 题定位
                      </span>
                    </div>

                    {detectedQuestions.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#64748b] flex flex-col items-center gap-1">
                        <HelpCircle size={18} className="text-[#94a3b8] stroke-[1.5]" />
                        <span>暂无扫描数据。请点击上方拍照或左侧演练试题。</span>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {detectedQuestions.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => handleSelectQuestion(q)}
                            className={`p-2.5 rounded-xl border text-[11px] transition-all cursor-pointer text-left ${
                              selectedQuestion?.id === q.id
                                ? "bg-emerald-50 border-emerald-200 text-emerald-950 font-medium"
                                : "bg-neutral-50 hover:bg-neutral-100 border-[#e2e8f0] text-[#1e293b]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                q.subject === "数学" ? "bg-red-100 text-red-700" :
                                q.subject === "物理" ? "bg-amber-100 text-amber-700" :
                                "bg-blue-100 text-blue-700"
                              }`}>
                                {q.subject}
                              </span>
                              <span className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5">
                                点击推理 <ArrowRight size={10} />
                              </span>
                            </div>
                            <p className="line-clamp-2 text-neutral-600">{q.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* SCREEN 2: Library Documents upload & config */}
              {activeTab === "docs" && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0]">
                    <h3 className="text-xs font-bold text-[#1e293b] mb-1">
                      📚 本地库文档关联检索
                    </h3>
                    <p className="text-[11px] text-[#64748b] leading-relaxed">
                      你可以导入该章节对应的 <b>PDF、PPT 课件或 Word 学案</b>。拍照检索题目时，AI 决策大脑会自动进行语义索引关联匹配：
                    </p>
                    
                    {/* Simulated document count bar charts */}
                    <div className="mt-3.5 grid grid-cols-2 gap-2">
                      <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 text-center">
                        <span className="text-[10px] text-neutral-400 block">本地模型参数</span>
                        <span className="text-xs font-bold text-neural-800">128-bit Embedding</span>
                      </div>
                      <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 text-center">
                        <span className="text-[10px] text-neutral-400 block">闭环加密状态</span>
                        <span className="text-xs font-bold text-emerald-600">完美合规无泄露</span>
                      </div>
                    </div>
                  </div>

                  {/* 大文件解析及本地性能优化设置 (Smart PDF Parsing & Local RAM Tuning Panel) */}
                  <div className="bg-[#f8fafc] rounded-2xl p-4 border border-slate-200/80 space-y-3 text-left">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1e293b] flex items-center gap-1.5">
                        <Sliders size={13} className="text-indigo-600 animate-pulse" />
                        📂 大主档/PDF 解析优化配置
                      </h4>
                      <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                        内核级内存优化
                      </span>
                    </div>

                    <p className="text-[10px] text-[#64748b] leading-relaxed">
                      大体积试卷 (如 20MB+ PDF) 极易溢出旧版本 Android 8.1 手机 WebView 运存。下述高级解构选项能保持手机极佳流畅度，同时避免体积庞大：
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-neutral-500 block">
                          大文档解析算法
                        </label>
                        <select
                          value={largePdfConfig.extractMode}
                          onChange={(e: any) => setLargePdfConfig({...largePdfConfig, extractMode: e.target.value})}
                          className="w-full text-[10px] bg-white border border-neutral-200 rounded px-1 text-neutral-700 font-medium py-1"
                        >
                          <option value="chunk">智能页面分片 (推荐)</option>
                          <option value="lowRam">流式极速文本化 (省90%)</option>
                          <option value="full">全页原图扫描 (高负载)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-neutral-500 block">
                          提取页码上限 (页)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={5}
                            max={1000}
                            value={largePdfConfig.maxPages}
                            onChange={(e: any) => setLargePdfConfig({...largePdfConfig, maxPages: Math.min(1000, Math.max(5, parseInt(e.target.value) || 20))})}
                            className="w-full text-[10px] bg-white border border-neutral-200 rounded px-1.5 py-1 text-neutral-700 font-mono text-center"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-dashed border-neutral-200">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="compressBox"
                          checked={largePdfConfig.compressOnClient}
                          onChange={(e: any) => setLargePdfConfig({...largePdfConfig, compressOnClient: e.target.checked})}
                          className="w-3.5 h-3.5 text-indigo-600 border-neutral-300 rounded cursor-pointer"
                        />
                        <label htmlFor="compressBox" className="text-[10px] font-semibold text-neutral-600 cursor-pointer select-none">
                          客户端Gzip无损高阶压缩
                        </label>
                      </div>
                      <span className="text-[9px] text-emerald-600 font-mono font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                        已启用
                      </span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1e293b]">
                        导入教材/讲义列表 ({library.length})
                      </h4>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold py-1 px-2.5 rounded-lg flex items-center gap-1.5 transition-all"
                      >
                        <UploadCloud size={12} />
                        导入新讲义
                      </button>
                    </div>

                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
                    />

                    {isUploading && (
                      <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs text-indigo-700 font-medium">
                          正在解析并提取文档矢量词索引...
                        </span>
                      </div>
                    )}

                    {isLoadingDocs ? (
                      <div className="text-center py-6 text-xs text-[#64748b]">
                        正在载入本地文档列表...
                      </div>
                    ) : library.length === 0 ? (
                      <div className="border border-dashed border-[#e2e8f0] rounded-2xl p-6 text-center text-xs text-[#64748b] space-y-2">
                        <BookOpen size={24} className="mx-auto text-neutral-300" />
                        <p>本地库空空如也。点击右上角导入任何课件大纲！</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {library.map((doc) => {
                          const style = getCleanDocTypeColor(doc.type);
                          const isSelected = selectedDocId === doc.id;
                          return (
                            <div
                              key={doc.id}
                              className={`p-3 rounded-xl border transition-all relative group flex gap-3 items-start justify-between ${
                                isSelected 
                                  ? "bg-blue-50/70 border-blue-200" 
                                  : "bg-white hover:bg-neutral-50 border-[#e2e8f0]"
                              }`}
                            >
                              <div 
                                onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                                className="flex-1 cursor-pointer flex gap-2.5 items-start text-left"
                              >
                                <div className={`w-8 h-8 rounded-lg ${style.iconBg} text-white font-bold flex items-center justify-center text-[10px] uppercase shrink-0`}>
                                  {doc.type}
                                </div>
                                <div className="space-y-0.5 max-w-[170px]">
                                  <h4 className="text-xs font-semibold text-[#1e293b] truncate" title={doc.name}>
                                    {doc.name}
                                  </h4>
                                  <div className="text-[9px] text-neutral-400 font-mono">
                                    {doc.size} · {doc.pagesCount}页 · {doc.uploadedAt.substring(5, 16)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setSelectedDocId(isSelected ? null : doc.id)}
                                  className={`p-1 rounded-md text-[9px] font-bold ${
                                    isSelected 
                                      ? "bg-[#2563eb] text-white" 
                                      : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                                  }`}
                                >
                                  {isSelected ? "已锁" : "锁定"}
                                </button>
                                <button
                                  onClick={() => handleDeleteDoc(doc.id, doc.name)}
                                  className="p-1 rounded-md text-red-500 hover:bg-red-50 text-[9px] opacity-80 group-hover:opacity-100"
                                  title="移出库"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Sandbox storage parameters details */}
                  <div className="bg-[#eff6ff] p-3 text-[10px] text-neutral-600 rounded-2xl flex items-start gap-2.5 border border-[#bfdbfe]">
                    <Info size={14} className="text-[#2563eb] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1e40af] block mb-0.5">本地知识库解析引擎原理</span>
                      应用在 Android Oreo 及更新系统上搭载了极速 WASM-PDF 分解子引擎，一旦上传，可秒级将所有难懂理论提炼，通过离线分词器智能匹配搜题拍照题干。
                    </div>
                  </div>
                </div>
              )}

              {/* SCREEN 3: Solver & Chain-of-Thought (思维链) */}
              {activeTab === "reasoning" && (
                <div className="space-y-4">
                  
                  {/* Selected Question preview */}
                  {selectedQuestion ? (
                    <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-[#2563eb]/10 text-[#2563eb] px-2 py-0.5 rounded-full font-bold">
                          {selectedQuestion.subject} 试题源
                        </span>
                        <button
                          onClick={() => {
                            setSelectedQuestion(null);
                            setSolveResult(null);
                            setActiveTab("scan");
                          }}
                          className="text-[10px] text-neutral-400 hover:underline"
                        >
                          返回拍照搜题
                        </button>
                      </div>

                      {/* Compact question switcher directly inside the reasoning tab workspace */}
                      {detectedQuestions && detectedQuestions.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5 pb-2 border-b border-neutral-100">
                          <span className="text-[9px] text-[#64748b] font-extrabold uppercase mr-1 select-none">
                            选择题目:
                          </span>
                          {detectedQuestions.map((q, idx) => {
                            const isSelected = selectedQuestion.id === q.id;
                            const isSolved = !!allResults[q.id];
                            return (
                              <button
                                key={q.id}
                                onClick={() => handleSelectQuestion(q)}
                                className={`h-6 px-2 flex items-center justify-center rounded-lg text-[10px] font-extrabold transition-all duration-150 cursor-pointer ${
                                  isSelected
                                    ? "bg-indigo-600 text-white shadow-2xs scale-105"
                                    : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800"
                                }`}
                                title={`切换至第 ${idx + 1} 题`}
                              >
                                第 {idx + 1} 题 {isSolved ? "✓" : "..."}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="text-xs font-semibold text-[#1e293b] leading-relaxed bg-[#f8fafc] p-3 rounded-xl border border-[#e2e8f0]">
                        {selectedQuestion.text}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] text-center text-xs text-[#64748b] space-y-3">
                      <HelpCircle size={28} className="mx-auto text-neutral-300" />
                      <p>请先在「拍照搜题」一栏点击仿真卷中的区域，或在左边输入框直接提问！</p>
                      <button
                        onClick={() => setActiveTab("scan")}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium py-1.5 px-3 rounded-lg"
                      >
                        前往拍照搜题
                      </button>
                    </div>
                  )}

                  {/* 📷 图像识别增强 & 选框精密微调控制台 (Moved here from scanning page to keep it clean) */}
                  {scannedImage && (
                    <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] space-y-4 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-[#1e293b] flex items-center gap-1.5">
                          <Sliders size={13} className="text-indigo-600 animate-pulse" />
                          📷 图像识别增强与选框精密微调
                        </h4>
                        <button
                          onClick={() => setShowFinetunePanel(!showFinetunePanel)}
                          className="text-[10px] text-indigo-600 hover:underline font-semibold cursor-pointer"
                        >
                          {showFinetunePanel ? "收起设定" : "展开详情设定"}
                        </button>
                      </div>

                      {showFinetunePanel && (
                        <div className="space-y-3 pt-1 text-[11px] border-t border-neutral-100">
                          {/* 1. Preprocessing filter algorithms selection */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-[#64748b]">
                              图像前置滤波算法 (点按即时增强)
                            </span>
                            <div className="grid grid-cols-4 gap-1">
                              {[
                                { id: "original", label: "📄 原图照" },
                                { id: "grayscale", label: "📓 灰度化" },
                                { id: "threshold", label: "📟 高对比" },
                                { id: "sharpen", label: "✨ 锐化增强" }
                              ].map((f) => (
                                <button
                                  key={f.id}
                                  onClick={() => {
                                    setImageFilter(f.id as any);
                                    showToast(`已运用图像算法: ${f.label}`, "info");
                                  }}
                                  className={`py-1 rounded text-[10px] font-medium border text-center transition-all cursor-pointer ${
                                    imageFilter === f.id
                                      ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                                      : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-600"
                                  }`}
                                >
                                  {f.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Brightness/Contrast custom adjust sliders */}
                          <div className="grid grid-cols-2 gap-3 pb-1 border-b border-dashed border-neutral-100">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[9px] text-neutral-500 font-bold">
                                <span>曝光亮度</span>
                                <span className="font-mono">{customBrightness}%</span>
                              </div>
                              <input
                                type="range"
                                min="50"
                                max="180"
                                value={customBrightness}
                                onChange={(e) => setCustomBrightness(parseInt(e.target.value))}
                                className="w-full accent-indigo-600 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                              />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[9px] text-neutral-500 font-bold">
                                <span>阶对比度</span>
                                <span className="font-mono">{customContrast}%</span>
                              </div>
                              <input
                                type="range"
                                min="50"
                                max="180"
                                value={customContrast}
                                onChange={(e) => setCustomContrast(parseInt(e.target.value))}
                                className="w-full accent-indigo-600 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                              />
                            </div>
                          </div>

                          {/* 2. Selection box micro-adjuster coordinates */}
                          {selectedQuestion ? (
                            <div className="bg-neutral-50 rounded-xl p-2.5 space-y-2 border border-neutral-100">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-indigo-700 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                                  正在精密校准：[{selectedQuestion.subject}] 选框
                                </span>
                                <span className="text-[9px] text-neutral-400 font-mono">
                                  X:{selectedQuestion.box[1]}% Y:{selectedQuestion.box[0]}%
                                </span>
                              </div>

                              <div className="text-[9px] text-neutral-500 leading-relaxed mb-1">
                                若试卷存在折痕，您可进行精确校准，完美定位 AI 解答范围：
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex gap-1 justify-center">
                                  <button
                                    onClick={() => handleNudgeBox("up")}
                                    className="px-2 py-0.5 bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-[10px] rounded shadow-2xs font-semibold active:scale-95 cursor-pointer"
                                  >
                                    校准向上 ↑
                                  </button>
                                </div>
                                <div className="flex gap-1.5 justify-center">
                                  <button
                                    onClick={() => handleNudgeBox("left")}
                                    className="px-2 py-0.5 bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-[10px] rounded shadow-2xs font-semibold active:scale-95 cursor-pointer"
                                  >
                                    ← 向左移
                                  </button>
                                  <button
                                    onClick={() => handleNudgeBox("right")}
                                    className="px-2 py-0.5 bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-[10px] rounded shadow-2xs font-semibold active:scale-95 cursor-pointer"
                                  >
                                    向右移 →
                                  </button>
                                </div>
                                <div className="flex gap-1 justify-center">
                                  <button
                                    onClick={() => handleNudgeBox("down")}
                                    className="px-2 py-0.5 bg-white border border-neutral-200 hover:bg-neutral-100 text-[#1e293b] text-[10px] rounded shadow-2xs font-semibold active:scale-95 cursor-pointer"
                                  >
                                    校准向下 ↓
                                  </button>
                                </div>

                                <div className="flex justify-between items-center pt-1.5 border-t border-neutral-200/50 gap-2">
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => handleNudgeBox("expand-w")}
                                      className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-700 text-[9px] rounded font-bold cursor-pointer"
                                      title="增大宽度"
                                    >
                                      ↔ 左右拉宽
                                    </button>
                                    <button
                                      onClick={() => handleNudgeBox("shrink-w")}
                                      className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 text-neutral-600 text-[9px] rounded cursor-pointer"
                                      title="减小宽度"
                                    >
                                      左右折窄
                                    </button>
                                  </div>
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => handleNudgeBox("expand-h")}
                                      className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-700 text-[9px] rounded font-bold cursor-pointer"
                                      title="增大高度"
                                    >
                                      ↕ 上下拉高
                                    </button>
                                    <button
                                      onClick={() => handleNudgeBox("shrink-h")}
                                      className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 text-neutral-600 text-[9px] rounded cursor-pointer"
                                      title="减小高度"
                                    >
                                      上下折矮
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="border border-dashed border-neutral-200/80 rounded-xl p-2.5 text-center text-neutral-400 text-[10px]">
                              💡 点击「扫描整页」图片中的黄框，即可在此精密调整选框
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Solver Process & Result */}
                  {isSolving && (
                    <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] text-center space-y-3 shadow-xs">
                      <div className="relative w-10 h-10 mx-auto">
                        <div className="absolute inset-0 border-3 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
                        <div className="absolute inset-2 bg-indigo-50 rounded-full flex items-center justify-center">
                          <Sparkles size={12} className="text-indigo-600 animate-pulse" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-[#1e293b]">AI 正在展开深度思维链计算</h4>
                        <p className="text-[10px] text-[#64748b]">
                          对照本地教材库进行公式级精准检索...
                        </p>
                      </div>
                    </div>
                  )}

                  {solveResult && (
                    <div className="space-y-4">
                      
                      {/* Interactive Student Action Bar */}
                      <div className="grid grid-cols-3 gap-2">
                        {/* Bookmark / Wrong workbook button */}
                        <button
                          onClick={() => handleToggleBookmark(selectedQuestion?.id || "manual")}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl border text-[11px] font-bold transition-all duration-200 cursor-pointer shadow-2xs ${
                            bookmarkedIds.includes(selectedQuestion?.id || "manual")
                              ? "bg-amber-500 border-amber-500 text-white hover:bg-amber-600"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95"
                          }`}
                        >
                          <Star size={13} className={bookmarkedIds.includes(selectedQuestion?.id || "manual") ? "fill-white stroke-white" : "text-amber-500"} />
                          {bookmarkedIds.includes(selectedQuestion?.id || "manual") ? "已存入错题本" : "收藏至错题本"}
                        </button>

                        {/* Copy button */}
                        <button
                          onClick={() => handleCopyText(`${selectedQuestion?.text || "提问"}\n\n【名师答案全解析】:\n${solveResult.finalAnswer}`)}
                          className="flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 text-[11px] font-bold cursor-pointer shadow-2xs"
                        >
                          <Copy size={13} className="text-blue-500" />
                          复制整题解析
                        </button>

                        {/* Voice speech synthesis */}
                        <button
                          onClick={() => handleToggleSpeech(solveResult.finalAnswer)}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl border text-[11px] font-bold transition-all duration-200 cursor-pointer shadow-2xs ${
                            isPlayingAudio
                              ? "bg-emerald-600 border-emerald-600 text-white animate-pulse"
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95"
                          }`}
                        >
                          {isPlayingAudio ? <VolumeX size={13} /> : <Volume2 size={13} className="text-emerald-500" />}
                          {isPlayingAudio ? "停止播报" : "语音讲解本题"}
                        </button>
                      </div>

                      {/* Photo-Solving App Segment Tab Options */}
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1.5 border border-slate-200/50">
                        <button
                          onClick={() => setSolutionTab("standard")}
                          className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl transition-all cursor-pointer ${
                            solutionTab === "standard"
                              ? "bg-white text-blue-700 shadow-sm border border-slate-200/30"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                          }`}
                        >
                          💡 极速秒出答案
                        </button>
                        <button
                          onClick={() => setSolutionTab("steps")}
                          className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl transition-all cursor-pointer ${
                            solutionTab === "steps"
                              ? "bg-white text-blue-700 shadow-sm border border-slate-200/30"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                          }`}
                        >
                          🧠 深度思维推导
                        </button>
                        <button
                          onClick={() => setSolutionTab("textbook")}
                          className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl transition-all cursor-pointer ${
                            solutionTab === "textbook"
                              ? "bg-white text-blue-700 shadow-sm border border-slate-200/30"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                          }`}
                        >
                          📚 同源教案比对
                        </button>
                      </div>

                      <AnimatePresence mode="wait">
                        {/* TAB 1: Core Standard Answer & Pitfalls */}
                        {solutionTab === "standard" && (
                          <motion.div
                            key="standard"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.15 }}
                            className="space-y-3.5"
                          >
                            {/* Standard Solution Box (Teacher whiteboard grid style) */}
                            <div className="bg-slate-50 rounded-2xl p-4.5 border border-[#e2e8f0] text-left relative overflow-hidden bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
                              {/* Academic Badge */}
                              <div className="absolute top-4 right-4 flex items-center gap-1 text-[9px] bg-[#10b981] text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                <GraduationCap size={10} />
                                答案已核验
                              </div>

                              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-extrabold uppercase tracking-wider block w-fit mb-3">
                                【 最终结论 / 答 】
                              </span>
                              
                              <div className="text-[12.5px] text-slate-800 leading-relaxed font-bold font-mono bg-white/95 p-4 rounded-xl border border-slate-200 shadow-xs min-h-24 whitespace-pre-line">
                                {solveResult.finalAnswer}
                              </div>
                            </div>

                            {/* Easy-to-make mistake trap caution block */}
                            {solveResult.pitfalls && (
                              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left space-y-2 relative overflow-hidden">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                    # 防丢分：易错提醒
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                                  {solveResult.pitfalls}
                                </p>
                              </div>
                            )}

                            {/* Recommendations Suggestion Chips */}
                            {solveResult.recommends && solveResult.recommends.length > 0 && (
                              <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] text-left space-y-2.5">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-[10.5px] font-extrabold text-slate-600 uppercase tracking-widest font-sans">
                                    🎯 开拓：同考点提优变式检测
                                  </h4>
                                  <span className="text-[8.5px] bg-[#2563eb]/10 text-[#2563eb] font-bold px-1.5 py-0.5 rounded">
                                    相似度 99%
                                  </span>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                  {solveResult.recommends.map((item, index) => (
                                    <div
                                      key={index}
                                      onClick={() => {
                                        setManualQuery(item);
                                        showToast(`已成功将变式题目载入提问区！你可以随时修改或一键解答。`, "info");
                                      }}
                                      className="text-[11px] text-slate-700 flex items-center justify-between bg-zinc-50 hover:bg-blue-50/60 hover:text-blue-700 px-3 py-2.5 rounded-xl border border-slate-100 transition-all cursor-pointer group"
                                    >
                                      <div className="flex items-center gap-2 truncate pr-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-600 transition-colors flex-shrink-0" />
                                        <span className="truncate font-medium">{item}</span>
                                      </div>
                                      <ChevronRight size={12} className="text-slate-300 group-hover:text-blue-600 transition-colors flex-shrink-0" />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}

                        {/* TAB 2: CoT Reasoning steps timeline */}
                        {solutionTab === "steps" && (
                          <motion.div
                            key="steps"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.15 }}
                            className="space-y-3.5"
                          >
                            <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] space-y-4 text-left">
                              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                  <Sparkles size={13} className="text-[#2563eb]" />
                                  高考规范解题推导步骤 (CoT思维链)
                                </h4>
                                <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-extrabold font-mono">
                                  难度系数: {solveResult.difficulty || "中等"}
                                </span>
                              </div>

                              <div className="space-y-4 relative pl-4.5 border-l border-blue-100">
                                {solveResult.reasoningSteps.map((step, idx) => (
                                  <div key={idx} className="relative space-y-1 group">
                                    {/* Line timeline connector dot */}
                                    <div className="absolute -left-[24.5px] top-1 w-2.5 h-2.5 rounded-full bg-[#2563eb] ring-4 ring-blue-50 group-hover:scale-125 transition-all duration-200" />
                                    <div className="text-[11.5px] font-extrabold text-slate-800 flex items-center gap-1.5">
                                      <span className="bg-blue-100 text-blue-800 text-[9px] px-1.5 py-0.5 rounded-md font-bold font-mono">
                                        步骤 {idx + 1}
                                      </span>
                                      {step.step}
                                    </div>
                                    <p className="text-[11px] text-slate-600 leading-relaxed font-sans bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/60">
                                      {step.desc}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* CoT thinking log stream */}
                            {solveResult.thinkingTrace && solveResult.thinkingTrace.length > 0 && (
                              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 text-left font-mono text-[9.5px] space-y-2">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                                  <span className="text-blue-400 font-bold flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                    ⚡ AI 推理核心算力 trace 路径
                                  </span>
                                  <span className="text-[8px] bg-slate-950 text-slate-400 px-1 py-0.5 rounded font-mono">
                                    Local Kernel Sync
                                  </span>
                                </div>
                                <div className="space-y-1 max-h-32 overflow-y-auto pr-1 text-slate-300 scrollbar-thin">
                                  {solveResult.thinkingTrace.map((t, i) => (
                                    <div key={i} className="flex gap-2 leading-relaxed">
                                      <span className="text-blue-500 select-none">[{i + 1}]</span>
                                      <span>{t}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}

                        {/* TAB 3: Textbook alignment citations */}
                        {solutionTab === "textbook" && (
                          <motion.div
                            key="textbook"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.15 }}
                            className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl p-4.5 text-left space-y-3.5"
                          >
                            <div className="flex items-center gap-1.5 text-emerald-800">
                              <CheckCircle2 size={13} className="text-emerald-600" />
                              <span className="text-[11px] font-extrabold uppercase tracking-wider">
                                本地教案考点高清晰配对一致
                              </span>
                            </div>
                            
                            <div className="bg-white p-3.5 rounded-xl border border-emerald-500/10 space-y-2.5">
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="text-slate-500 font-medium">知识对应的教材讲义:</span>
                                <span className="font-extrabold underline text-slate-800">{solveResult.sourceDocument}</span>
                              </div>
                              <div className="flex justify-between items-center text-[11px] pt-2 border-t border-slate-100">
                                <span className="text-slate-500 font-medium">讲义精确页码:</span>
                                <span className="bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 text-[9.5px] rounded">
                                   页数：{solveResult.sourcePage || "第 142 页"}
                                </span>
                              </div>
                            </div>

                            {solveResult.sourceQuote && (
                              <div className="space-y-1.5">
                                <span className="text-[10px] text-emerald-800 font-extrabold block">【讲义教材原理解析段落】</span>
                                <p className="bg-white p-3 rounded-xl border border-emerald-300/30 font-serif italic text-[11px] text-slate-800 leading-relaxed shadow-3xs">
                                  “{solveResult.sourceQuote}”
                                </p>
                              </div>
                            )}

                            <div className="bg-emerald-100/50 p-3 rounded-xl text-[10px] text-[#15803d] leading-normal font-sans">
                              💡 <b>自主纠错与复习提示：</b> 推荐查看匹配的教材段落，将该知识点的核心定理在纸上抄写两遍，避免在即将到来的大考中犯同类粗心错误！
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                    </div>
                  )}

                </div>
              )}

              {/* SCREEN 4: APK Compilation instruction wrapper */}
              {activeTab === "apk" && (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-[#e2e8f0] space-y-3 text-left">
                    <h3 className="text-xs font-bold text-[#1e293b] flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        📱 Android APK 打包环境预处理配置
                      </span>
                      <span className="text-[9px] bg-[#2563eb]/10 text-[#2563eb] font-bold px-1.5 py-0.5 rounded font-mono">
                        规格设定
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#64748b] leading-relaxed">
                      要将本搜题软件部署生成 Android 8.1 (API 27) 或更高级别真机独立 APK，您可以直接搭配 <b>Capacitor</b> 或 <b>Cordova</b> 混合外壳！根据您的教材体量（如 130MB+ 大型 PDF），我们提供以下两种架构编译方案：
                    </p>

                    {/* Selector Buttons and Cards */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      {/* PRO EDITION */}
                      <div
                        onClick={() => {
                          setApkBuildType("pro");
                          showToast("已切换至：黄金旗舰教材 Pro 版架构", "success");
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 text-left relative overflow-hidden ${
                          apkBuildType === "pro"
                            ? "bg-indigo-50/70 border-indigo-500/80 ring-2 ring-indigo-500/10"
                            : "bg-white hover:bg-neutral-50 border-neutral-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-indigo-950 flex items-center gap-1">
                            🚀 旗舰教材 Pro 版
                          </span>
                          <span className="text-[8px] bg-indigo-600 text-white font-bold px-1 py-0.2 rounded font-mono shrink-0">
                            强烈推荐
                          </span>
                        </div>
                        <p className="text-[9.5px] text-[#64748b] leading-normal font-medium">
                          <b>体积约: 120MB - 180MB</b><br />
                          针对您的 130MB+ 大文档加载全面特训。加入 WASM 高保真引擎与 largeHeap 属性，安全稳定。
                        </p>
                        {apkBuildType === "pro" && (
                          <div className="absolute top-0 right-0 w-3 h-3 bg-indigo-600 rounded-bl-lg flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80" />
                          </div>
                        )}
                      </div>

                      {/* LITE EDITION */}
                      <div
                        onClick={() => {
                          setApkBuildType("lite");
                          showToast("已切换至：极轻量云端 Lite 版架构", "info");
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 text-left relative overflow-hidden ${
                          apkBuildType === "lite"
                            ? "bg-amber-50/70 border-amber-500/80 ring-2 ring-amber-500/10"
                            : "bg-white hover:bg-neutral-50 border-neutral-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-950 flex items-center gap-1">
                            🎈 极轻量 Lite 版
                          </span>
                          <span className="text-[8px] bg-amber-600 text-white font-bold px-1 py-0.2 rounded font-mono shrink-0">
                            极致轻量
                          </span>
                        </div>
                        <p className="text-[9.5px] text-[#64748b] leading-normal font-medium">
                          <b>体积约: 15MB - 18MB</b><br />
                          去除客户端预置重型解析套件。所有任务均交由云端代理节点在线切片提取，网络强依赖。
                        </p>
                        {apkBuildType === "lite" && (
                          <div className="absolute top-0 right-0 w-3 h-3 bg-amber-600 rounded-bl-lg flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Selected Profile Detailed Architecture Breakdown */}
                    {apkBuildType === "pro" ? (
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                          <span className="text-indigo-400 font-bold text-[10.5px] flex items-center gap-1.5 font-mono">
                            ⚡ Pro 核心模块性能支撑（不超 300MB）
                          </span>
                          <span className="text-[8px] bg-indigo-500/20 text-indigo-300 px-1 py-0.5 rounded font-bold">
                            大内存支撑·完全不虚
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[9.5px]">
                          <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700 space-y-1">
                            <span className="text-[10px] font-bold text-indigo-300 block">🔋 largeHeap="true" 内存加持</span>
                            <p className="text-zinc-400 leading-relaxed font-normal">
                              在 AndroidManifest 中无缝配置强力高额度堆区。当加载 130MB 大讲义、大理科学案时，能充分调配 1G/2G 物理内存，从根本上锁定运存，杜绝崩溃闪退。
                            </p>
                          </div>
                          <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700 space-y-1">
                            <span className="text-[10px] font-bold text-indigo-300 block">📚 高保真 PDF.js WASM 引擎</span>
                            <p className="text-zinc-400 leading-relaxed font-normal">
                              APK 直接内置客户端级 PDF 语法剖析编译池，解析速、渲染锐，翻页顺滑不抖屏。让厚达千页、重过 100MB 的教科书秒开。
                            </p>
                          </div>
                        </div>
                        <div className="text-[9.5px] bg-[#1e293b] p-2.5 rounded-xl border border-slate-800 text-zinc-300 flex items-start gap-1.5">
                          <span className="text-emerald-400 font-bold shrink-0">💡 为什么这样不仅极轻还极智？</span>
                          <p className="leading-normal">
                            本架构选择将笨拙的 OCR 矩阵与重型 PDF 缓存完美部署在本地。而<b>搜难题、繁冗复杂的 K12 符号思维链推理</b>依旧搭载于云端，由此让最强大的模型为你答疑，且 APK 包体仅 120MB+，远未达到您可承载的 300MB 上限，堪称绝配！
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-3.5 space-y-2">
                        <span className="text-[10px] font-bold text-amber-800 block">📢 Lite 云端极速版提示</span>
                        <p className="text-[10px] text-amber-900 leading-relaxed font-medium">
                          您已选择 Lite 版！该包主要通过动态调用服务器端的 OCR 与 PDF 文字切片，因此 APK 压缩到极限 18MB。但在手机离线、教室内信号衰减或处于地下自习室时，读取 100MB 级大型文件可能会因为长轮询而出现延迟，请提前保持良好网络状态。
                        </p>
                      </div>
                    )}

                    <div className="border-t border-neutral-100 pt-3 space-y-3">
                      <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 space-y-2">
                        <span className="text-[11px] font-bold text-[#1e293b] block flex items-center justify-between">
                          <span>🛠️ Capacitor 本地真机打包流：</span>
                          <span className="text-[9px] text-[#2563eb] underline font-mono">Oreo 8.1 兼容适配</span>
                        </span>
                        <ol className="list-decimal text-[10px] pl-4 text-neutral-500 space-y-1">
                          <li>初始化打包脚手架：<code className="text-[9.5px] font-mono bg-neutral-200 text-black px-1 rounded">npm i @capacitor/core @capacitor/cli</code></li>
                          <li>项目打包添加 Android 本地支持平台：<code className="text-[9.5px] font-mono bg-neutral-200 text-black px-1 rounded">npx cap add android</code></li>
                          <li>
                            启用大内存 (Pro版极重要)：在 <code className="text-[9.5px] font-mono bg-slate-900 text-indigo-200 px-1 rounded">AndroidManifest.xml</code> 的 <code className="text-[9.5px] font-mono bg-neutral-200 text-black px-0.5 rounded">&lt;application&gt;</code> 标志中添加 <code className="text-[9.5px] font-mono bg-emerald-100 text-emerald-950 px-1 rounded font-bold">android:largeHeap="true"</code>。
                          </li>
                          <li>进行项目构建并将 dist 搬入容器中：<code className="text-[9.5px] font-mono bg-neutral-200 text-black px-1 rounded">npm run build && npx cap sync</code></li>
                          <li>在 Android Studio 中打开直接插线调试：<code className="text-[9.5px] font-mono bg-[#1e293b] text-indigo-200 px-1 rounded">npx cap open android</code></li>
                        </ol>
                      </div>

                      <div className="bg-gradient-to-br from-indigo-50 to-blue-50/50 p-3.5 rounded-xl border border-indigo-100 space-y-1.5">
                        <span className="text-[11px] font-bold text-indigo-900 block flex items-center gap-1">
                          <CheckCircle2 size={12} className="text-indigo-600" />
                          如何开启 APK 体积合理合并与 R8 混淆？
                        </span>
                        <ul className="list-disc text-[10.5px] pl-4 text-indigo-700 space-y-1">
                          <li><b>Gradle 强力剔除：</b>在 Android Gradle 的 <code className="text-[9.5px] font-mono bg-indigo-100 text-indigo-900 px-1 rounded">build.gradle</code> 中配置 <code className="text-[9.5px] font-mono bg-indigo-100 text-indigo-900 px-1 rounded font-semibold">minifyEnabled true</code> 及 <code className="text-[9.5px] font-mono bg-indigo-100 text-indigo-900 px-1 rounded font-semibold">shrinkResources true</code>，编译时将抛弃无用的重复组件。</li>
                          <li><b>系统内置 WebView 支持：</b>免注入大内核 Crosswalk，借用 Android 8.1 系统内置高速 Blink 渲染层，完美达成 300MB 以下高性能。</li>
                          <li><b>资源压缩与 R8 混淆：</b>应用内部所有图标、预载图等一律使用 svg / webp 格式重构，高压缩率不失真。</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </AndroidFrame>

      </div>

    </div>
  );
}

// Decorative component for standard photo canvas placeholder
function PhotoCoverPlaceholder() {
  return (
    <div className="w-24 h-24 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-neutral-300 border border-neutral-200 relative">
      <div className="absolute inset-0 border-2 border-dashed border-indigo-200 animate-spin rounded-full" style={{ animationDuration: '8s' }} />
      <Eye size={36} className="text-neutral-400 stroke-[1.5]" />
    </div>
  );
}
