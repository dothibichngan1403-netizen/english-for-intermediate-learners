// ============================================================================
// ENGLISH FOR INTERMEDIATE LEARNERS (B1–B2) — MAIN APPLICATION LOGIC
// Contemporary Editorial Brand (Fraunces + Inter) · Vision Comfort · Context Scenes
// ============================================================================

(function () {
  const STORAGE_KEY = "efil_b1b2_state_v1";
  const PUBLIC_APP_URL = "https://dothibichngan1403-netizen.github.io/english-for-intermediate-learners/";

  const defaultState = {
    firstVisitDone: false,
    currentTab: "today",
    currentLessonId: 1,
    completedLessons: [],
    savedItems: [], // { id, type: 'lesson'|'desc'|'speech'|'trend'|'custom', title, level, savedAt }
    difficultLines: {}, // { "lessonId-lineIdx": true }
    customTopics: [],
    practicedTopics: [],
    lastStudyDate: null,
    speechRate: 1.0,
    showTranslation: true,
    cleanReadingMode: false, // Toggles stress/grammar tips under turns for calmer reading
    fontScale: "md", // sm (16.5px) | md (17.5px) | lg (19.5px)
    readingTheme: "paper", // paper | calm
    convMode: "solo", // solo | roleB | roleA | shadow | turnByTurn | hardOnly
    activeDescId: "desc-short-1",
    activeDescFilter: "all",
    activeSpeechId: "speech-1m",
    activeSpeechLength: "standard", // shorter | standard | longer
    activeSpeechSupport: 1, // 1..5
    activeImpromptuIdx: 0,
    activeTrendCategory: "all",
    lastTrendCheckStatus: "Đang sử dụng thư viện chủ đề xác thực (cập nhật gần nhất: 16/11/2026)."
  };

  let state = loadState();

  // ==========================================================================
  // CONTEXTUAL SCENE CATALOG (7 Atmospheric Environments — Offline SVG Art)
  // ==========================================================================
  const SCENE_CATALOG = {
    cafe: {
      className: "scene-cafe",
      shortBadge: "☕ Quán cà phê",
      badgeLabel: "Góc Cà phê & Trò chuyện thân mật",
      place: "Quán cà phê / Bàn ăn ấm cúng",
      mood: "Gần gũi, thoải mái, tự nhiên",
      gentleTip: "Hãy thả lỏng vai và nói với nhịp điệu nhẹ nhàng như đang trò chuyện với một người bạn.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M36 56h64v22c0 16-13 28-29 28H65c-16 0-29-12-29-28V56z"/>
        <path d="M100 62h10c9 0 15 6 15 14s-6 14-15 14h-10"/>
        <path d="M26 106h84"/>
        <path d="M54 44c0-7 6-9 6-16"/>
        <path d="M70 42c0-7 6-9 6-16"/>
        <path d="M86 44c0-7 6-9 6-16"/>
      </svg>`
    },
    hearth: {
      className: "scene-hearth",
      shortBadge: "🏡 Sum họp",
      badgeLabel: "Không gian Gia đình & Kỷ niệm ấm áp",
      place: "Phòng khách / Buổi gặp gỡ thân tình",
      mood: "Ấm áp, chân thành, giàu cảm xúc",
      gentleTip: "Ngắt nhịp nhẹ sau những ý quan trọng để giọng nói mang thêm sự ấm áp và lắng đọng.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 62L80 20l58 42"/>
        <path d="M36 54v48h88V54"/>
        <path d="M68 102V74h24v28"/>
        <path d="M20 102h120"/>
        <circle cx="80" cy="48" r="6"/>
      </svg>`
    },
    sanctuary: {
      className: "scene-sanctuary",
      shortBadge: "🌿 Bình an",
      badgeLabel: "Khoảng nghỉ Chăm sóc bản thân & Sức khỏe",
      place: "Công viên sáng sớm / Góc yên tĩnh",
      mood: "Điềm tĩnh, nhẹ nhõm, cân bằng",
      gentleTip: "Hít một hơi thật sâu trước khi đọc to — tốc độ 0.8x hoặc 1.0x đều rất dễ chịu.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M80 104V32"/>
        <path d="M80 76C54 74 42 54 46 34c20 2 34 18 34 42z"/>
        <path d="M80 62c26-2 38-22 34-42-20 2-34 18-34 42z"/>
        <path d="M44 104h72"/>
      </svg>`
    },
    journey: {
      className: "scene-journey",
      shortBadge: "🧭 Hành trình",
      badgeLabel: "Khám phá Phong cảnh, Chuyến đi & Trải nghiệm",
      place: "Không gian ngoài trời / Miền đất mới",
      mood: "Sống động, giàu hình ảnh giác quan",
      gentleTip: "Hãy hình dung lại âm thanh và ánh sáng của khung cảnh trong đầu khi đọc các câu mô tả.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 92l36-46 24 28 22-24 42 42H18z"/>
        <circle cx="114" cy="28" r="10"/>
        <path d="M14 104h132"/>
        <path d="M54 46l10 14"/>
      </svg>`
    },
    studio: {
      className: "scene-studio",
      shortBadge: "💼 Công sở",
      badgeLabel: "Phòng họp & Phối hợp công việc hiện đại",
      place: "Văn phòng / Buổi trao đổi nhóm",
      mood: "Rõ ràng, tôn trọng, xây dựng",
      gentleTip: "Nhấn giọng rõ vào các từ nối logic như 'However', 'Moving forward', 'One option is'.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="26" y="28" width="108" height="68" rx="10"/>
        <path d="M26 48h108"/>
        <path d="M46 66h40"/>
        <path d="M46 80h62"/>
        <circle cx="42" cy="38" r="2.5"/>
        <circle cx="54" cy="38" r="2.5"/>
      </svg>`
    },
    horizon: {
      className: "scene-horizon",
      shortBadge: "🌅 Tầm nhìn",
      badgeLabel: "Suy ngẫm, Mục tiêu & Nhịp sống hiện đại",
      place: "Khoảng trời mở / Góc đọc & chiêm nghiệm",
      mood: "Sâu lắng, chủ động, truyền cảm hứng",
      gentleTip: "Tập nối câu bằng cấu trúc đối chiếu ('While...', 'Instead of...') để ý tưởng mạch lạc hơn.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 82h120"/>
        <path d="M48 82a32 32 0 0 1 64 0"/>
        <path d="M80 28v12"/>
        <path d="M46 42l8 8"/>
        <path d="M114 42l-8 8"/>
        <path d="M36 96h88"/>
      </svg>`
    },
    stage: {
      className: "scene-stage",
      shortBadge: "🎤 Sân khấu",
      badgeLabel: "Diễn thuyết, Kể chuyện & Giao lưu khán giả",
      place: "Khán phòng / Buổi chia sẻ chuyên đề",
      mood: "Tự tin, điềm đạm, kết nối",
      gentleTip: "Đừng vội vàng — một khoảng lặng 1 giây trước ý chính luôn khiến lời nói thêm sức nặng.",
      svgArt: `<svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="64" y="22" width="32" height="48" rx="16"/>
        <path d="M48 58c0 18 14 30 32 30s32-12 32-30"/>
        <path d="M80 88v18"/>
        <path d="M58 106h44"/>
      </svg>`
    }
  };

  const LESSON_SCENE_MAP = {
    1: "cafe", 2: "hearth", 3: "hearth", 4: "sanctuary", 5: "journey",
    6: "journey", 7: "cafe", 8: "studio", 9: "studio", 10: "sanctuary",
    11: "horizon", 12: "horizon", 13: "cafe", 14: "studio", 15: "studio",
    16: "journey", 17: "hearth", 18: "stage", 19: "stage", 20: "stage"
  };

  const DESC_SCENE_MAP = {
    "desc-short-1": "sanctuary",
    "desc-short-2": "cafe",
    "desc-medium-1": "journey",
    "desc-medium-2": "studio",
    "desc-long-1": "horizon",
    "desc-long-2": "hearth"
  };

  const TREND_SCENE_MAP = {
    "Đời sống và văn hóa": "cafe",
    "Công nghệ và trí tuệ nhân tạo": "horizon",
    "Sức khỏe và lối sống": "sanctuary",
    "Môi trường và du lịch": "journey",
    "Công việc và kỹ năng": "studio",
    "Giáo dục và phát triển bản thân": "horizon",
    "Xã hội và các xu hướng đang được quan tâm": "hearth"
  };

  function getLessonSceneKey(lessonId) {
    return LESSON_SCENE_MAP[lessonId] || "cafe";
  }

  function renderSceneBanner({ sceneKey, place, who, mood, objective, gentleTip }) {
    const sc = SCENE_CATALOG[sceneKey] || SCENE_CATALOG.cafe;
    return `
      <div class="scene-banner ${sc.className}">
        <div class="scene-content">
          <span class="scene-kicker">${sc.badgeLabel}</span>
          ${objective ? `<p class="scene-objective">${escapeHtml(objective)}</p>` : ""}
          <div class="scene-chips">
            <span class="scene-chip"><strong>📍 Không gian:</strong> ${escapeHtml(place || sc.place)}</span>
            ${who ? `<span class="scene-chip"><strong>👥 Nhân vật / Khán giả:</strong> ${escapeHtml(who)}</span>` : ""}
            <span class="scene-chip"><strong>🌤️ Sắc thái:</strong> ${escapeHtml(mood || sc.mood)}</span>
          </div>
          <p class="scene-tip">Gợi ý nhẹ nhàng: ${escapeHtml(gentleTip || sc.gentleTip)}</p>
        </div>
        <div class="scene-art" aria-hidden="true">${sc.svgArt}</div>
      </div>
    `;
  }

  // ==========================================================================
  // STATE & COMFORT PREFERENCES (Font Scale, Reading Theme, Clean Mode)
  // ==========================================================================
  let synth = window.speechSynthesis || null;
  let turnWaitingForUser = false;

  // MediaRecorder & SpeechRecognition runtime variables
  let mediaRecorder = null;
  let audioChunks = [];
  let recordedAudioUrl = null;
  let isRecording = false;
  let recognition = null;
  let recognizedTranscript = "";
  let recordingStartTime = 0;
  let recordingTimerInterval = null;

  // Timers for Public Speaking / Impromptu
  let prepTimerInterval = null;
  let speakTimerInterval = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch (e) {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not save state to localStorage", e);
    }
  }

  function applyComfortPreferences() {
    document.documentElement.dataset.fontScale = state.fontScale || "md";
    document.documentElement.dataset.theme = state.readingTheme || "paper";

    document.querySelectorAll("[data-scale-btn]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.scaleBtn === state.fontScale);
    });

    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      const isCalm = state.readingTheme === "calm";
      themeBtn.classList.toggle("active", isCalm);
      themeBtn.textContent = isCalm ? "🌿 Dịu mắt" : "☀️ Sáng dịu";
    }
  }

  window.setFontScale = function (scale) {
    state.fontScale = scale;
    saveState();
    applyComfortPreferences();
    const label = scale === "sm" ? "Gọn (16.5px)" : scale === "lg" ? "Lớn thoáng mắt (19.5px)" : "Chuẩn dễ đọc (17.5px)";
    showToast(`Đã chỉnh cỡ chữ: ${label}`);
  };

  window.toggleReadingTheme = function () {
    state.readingTheme = state.readingTheme === "calm" ? "paper" : "calm";
    saveState();
    applyComfortPreferences();
    showToast(
      state.readingTheme === "calm"
        ? "Đã bật nền Dịu mắt (giảm ánh sáng chói)"
        : "Đã chuyển về nền Giấy kem sáng dịu"
    );
  };

  window.toggleCleanReadingMode = function () {
    state.cleanReadingMode = !state.cleanReadingMode;
    saveState();
    renderApp();
    showToast(
      state.cleanReadingMode
        ? "Đã bật Chế độ Đọc thoáng (ẩn ghi chú kỹ thuật dưới câu)"
        : "Đã hiện lại ghi chú nhấn trọng âm & mẹo diễn đạt"
    );
  };

  function markStudyActivity(topicName) {
    const today = new Date().toLocaleDateString("vi-VN");
    state.lastStudyDate = today;
    if (topicName && !state.practicedTopics.includes(topicName)) {
      state.practicedTopics.unshift(topicName);
      if (state.practicedTopics.length > 30) state.practicedTopics.pop();
    }
    saveState();
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function getGreetingByHour() {
    const h = new Date().getHours();
    if (h < 12) return "Chào buổi sáng — Chúc bạn một buổi luyện tập thư thái";
    if (h < 18) return "Chào buổi chiều — Dành vài phút trò chuyện tiếng Anh nhé";
    return "Chào buổi tối — Thả lỏng và đọc to vài câu thật dễ chịu nhé";
  }

  // ==========================================================================
  // TEXT-TO-SPEECH (TTS) ENGINE
  // ==========================================================================
  function stopAllAudio() {
    turnWaitingForUser = false;
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }
    highlightPlayingLine(null);
    updateAudioStatusUI("");
  }

  function getEnglishVoice(preferFemale) {
    if (!synth) return null;
    const voices = synth.getVoices().filter(v => /^en(-|_)/i.test(v.lang));
    if (!voices.length) return null;
    if (preferFemale) {
      const f = voices.find(v => /female|zira|hazel|samantha|aria|jenny|google us english/i.test(v.name));
      if (f) return f;
    } else {
      const m = voices.find(v => /male|david|mark|daniel|guy|christopher/i.test(v.name));
      if (m) return m;
    }
    return voices[0];
  }

  function speakText(text, options = {}) {
    if (!synth) {
      showToast("Trình duyệt hiện tại không hỗ trợ phát giọng nói tự động (Web Speech TTS).");
      if (options.onEnd) options.onEnd();
      return;
    }
    try { synth.cancel(); } catch (e) {}
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = options.rate || state.speechRate || 1.0;
    utter.pitch = options.pitch || 1.0;
    const voice = getEnglishVoice(options.preferFemale !== false);
    if (voice) utter.voice = voice;

    utter.onstart = () => { if (options.onStart) options.onStart(); };
    utter.onend = () => { if (options.onEnd) options.onEnd(); };
    utter.onerror = () => { if (options.onEnd) options.onEnd(); };
    synth.speak(utter);
  }

  function highlightPlayingLine(idx) {
    document.querySelectorAll(".dialogue-turn").forEach(el => {
      el.classList.remove("playing");
    });
    if (idx !== null && idx !== undefined) {
      const target = document.getElementById(`turn-card-${idx}`);
      if (target) {
        target.classList.add("playing");
        target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  function updateAudioStatusUI(text) {
    const bar = document.getElementById("audio-status-banner");
    if (!bar) return;
    if (!text) {
      bar.style.display = "none";
      bar.innerHTML = "";
    } else {
      bar.style.display = "flex";
      bar.innerHTML = text;
    }
  }

  window.playDialogueSequence = function (lessonId, startIndex = 0) {
    stopAllAudio();
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(lessonId));
    if (!lesson) return;
    markStudyActivity(lesson.title);

    const mode = state.convMode;
    const lines = lesson.dialogue;

    function step(idx) {
      if (idx >= lines.length) {
        highlightPlayingLine(null);
        updateAudioStatusUI(`<span>Đã hoàn thành lượt luyện hội thoại! Bạn có thể đổi vai hoặc ghi âm luyện nói bên dưới.</span>`);
        return;
      }

      const line = lines[idx];
      const hardKey = `${lesson.id}-${idx}`;
      if (mode === "hardOnly" && !state.difficultLines[hardKey]) {
        step(idx + 1);
        return;
      }

      highlightPlayingLine(idx);

      const isUserTurn =
        (mode === "roleB" && line.speaker === "B") ||
        (mode === "roleA" && line.speaker === "A");

      if (isUserTurn) {
        turnWaitingForUser = true;
        updateAudioStatusUI(`
          <span><strong>Đến lượt bạn đọc vai ${line.speaker}:</strong> Hãy đọc to câu đang sáng màu, sau đó bấm tiếp tục.</span>
          <div class="flex-row-wrap">
            <button type="button" class="btn btn-sm btn-primary" onclick="window.continueNextTurn(${lesson.id}, ${idx + 1})">Đã đọc xong · Câu tiếp theo →</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.stopLessonAudio()">Dừng</button>
          </div>
        `);
        return;
      }

      updateAudioStatusUI(`
        <span>Đang phát câu ${idx + 1}/${lines.length} (Vai ${line.speaker} · Tốc độ ${state.speechRate}x)</span>
        <button type="button" class="btn btn-sm btn-secondary" onclick="window.stopLessonAudio()">Dừng phát</button>
      `);

      speakText(line.en, {
        rate: state.speechRate,
        preferFemale: line.speaker === "B",
        onEnd: () => {
          if (mode === "shadow") {
            updateAudioStatusUI(`
              <span><strong>Nghe rồi đọc (Shadowing):</strong> Hãy đọc lặp lại câu số ${idx + 1} vừa nghe, rồi bấm Tiếp tục.</span>
              <div class="flex-row-wrap">
                <button type="button" class="btn btn-sm btn-secondary" onclick="window.playSingleLine(${lesson.id}, ${idx})">Nghe lại câu này</button>
                <button type="button" class="btn btn-sm btn-primary" onclick="window.continueNextTurn(${lesson.id}, ${idx + 1})">Tiếp tục câu ${idx + 2} →</button>
              </div>
            `);
          } else if (mode === "turnByTurn") {
            updateAudioStatusUI(`
              <span><strong>Đọc theo lượt:</strong> Máy đã phát xong lượt ${idx + 1}. Hãy phản hồi rồi bấm Tiếp tục.</span>
              <button type="button" class="btn btn-sm btn-primary" onclick="window.continueNextTurn(${lesson.id}, ${idx + 1})">Tiếp tục lượt sau →</button>
            `);
          } else {
            setTimeout(() => step(idx + 1), 420);
          }
        }
      });
    }

    step(startIndex);
  };

  window.continueNextTurn = function (lessonId, nextIdx) {
    turnWaitingForUser = false;
    window.playDialogueSequence(lessonId, nextIdx);
  };

  window.playSingleLine = function (lessonId, idx) {
    stopAllAudio();
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(lessonId));
    if (!lesson || !lesson.dialogue[idx]) return;
    const line = lesson.dialogue[idx];
    highlightPlayingLine(idx);
    updateAudioStatusUI(`
      <span>Đang phát câu ${idx + 1} (${state.speechRate}x)...</span>
      <button type="button" class="btn btn-sm btn-secondary" onclick="window.stopLessonAudio()">Dừng</button>
    `);
    speakText(line.en, {
      rate: state.speechRate,
      preferFemale: line.speaker === "B",
      onEnd: () => {
        highlightPlayingLine(null);
        updateAudioStatusUI("");
      }
    });
  };

  window.stopLessonAudio = function () {
    stopAllAudio();
  };

  // Safe ID/index-based speech lookup helpers (prevents broken quotes in onclick)
  window.speakVocab = function (lessonId, vocabIdx) {
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(lessonId));
    const v = lesson && lesson.vocab[vocabIdx];
    if (!v) return;
    stopAllAudio();
    markStudyActivity(lesson.title);
    speakText(`${v.term}. ${v.example}`, { rate: state.speechRate, preferFemale: true });
    showToast(`Đang phát từ vựng: ${v.term}`);
  };

  window.speakDiscussionQ = function (lessonId, qIdx) {
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(lessonId));
    const q = lesson && lesson.discussionQuestions[qIdx];
    if (!q) return;
    stopAllAudio();
    speakText(q, { rate: state.speechRate, preferFemale: true });
    showToast("Đang phát câu hỏi thảo luận...");
  };

  window.speakCurrentDesc = function () {
    const p = window.DESCRIPTIVE_PASSAGES.find(item => item.id === state.activeDescId) || window.DESCRIPTIVE_PASSAGES[0];
    if (!p) return;
    stopAllAudio();
    markStudyActivity(p.viTitle);
    speakText(p.text, { rate: state.speechRate, preferFemale: true });
    showToast(`Đang phát toàn đoạn (${state.speechRate}x)...`);
  };

  window.speakCurrentDescSentence = function (sentenceIdx) {
    const p = window.DESCRIPTIVE_PASSAGES.find(item => item.id === state.activeDescId) || window.DESCRIPTIVE_PASSAGES[0];
    if (!p) return;
    const sentences = p.text.split(/(?<=[.!?])\s+/).filter(Boolean);
    const s = sentences[sentenceIdx];
    if (!s) return;
    stopAllAudio();
    speakText(s, { rate: state.speechRate, preferFemale: true });
    showToast(`Đang phát câu ${sentenceIdx + 1}...`);
  };

  window.speakCurrentSpeech = function () {
    const sp = window.PUBLIC_SPEECHES.find(item => item.id === state.activeSpeechId) || window.PUBLIC_SPEECHES[0];
    if (!sp) return;
    const txt = sp.versions[state.activeSpeechLength] || sp.versions.standard;
    stopAllAudio();
    markStudyActivity(sp.viTitle);
    speakText(txt, { rate: state.speechRate, preferFemale: true });
    showToast(`Đang phát bài nói mẫu (${state.speechRate}x)...`);
  };

  window.speakSpeechQA = function (qaIdx) {
    const sp = window.PUBLIC_SPEECHES.find(item => item.id === state.activeSpeechId) || window.PUBLIC_SPEECHES[0];
    const qa = sp && sp.qaList[qaIdx];
    if (!qa) return;
    stopAllAudio();
    speakText(qa.question, { rate: state.speechRate, preferFemale: false });
    showToast("Đang phát câu hỏi khán giả...");
  };

  window.speakCurrentImpromptu = function () {
    const imp = window.IMPROMPTU_PROMPTS[state.activeImpromptuIdx] || window.IMPROMPTU_PROMPTS[0];
    if (!imp) return;
    stopAllAudio();
    speakText(imp.question, { rate: state.speechRate, preferFemale: true });
    showToast("Đang phát đề ứng biến...");
  };

  window.speakTrendTopic = function (topicId) {
    const allTopics = [...state.customTopics, ...window.TRENDING_TOPICS];
    const item = allTopics.find(t => t.id === topicId);
    if (!item) return;
    stopAllAudio();
    markStudyActivity(item.viTitle);
    speakText(item.enContent.join(" "), { rate: state.speechRate, preferFemale: true });
    showToast(`Đang phát bài đọc (${state.speechRate}x)...`);
  };

  window.speakPreviewCustomTopic = function () {
    const topic = window._lastPreviewCustomTopic;
    if (!topic) return;
    stopAllAudio();
    speakText(topic.enContent.join(" "), { rate: state.speechRate, preferFemale: true });
    showToast("Đang phát bản xem trước...");
  };

  // ==========================================================================
  // VOICE RECORDING & QUALITATIVE FEEDBACK (SECTION 7 — NO SCORES!)
  // ==========================================================================
  window.startLessonRecording = function (sourceType, refId) {
    let targetText = "";
    let contextTitle = "Luyện nói & Ghi âm";

    if (sourceType === "lesson") {
      const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(refId));
      if (lesson) {
        targetText = lesson.dialogue.map(d => d.en).join(" ");
        contextTitle = `Bài ${lesson.id}: ${lesson.title}`;
      }
    } else if (sourceType === "desc") {
      const p = window.DESCRIPTIVE_PASSAGES.find(item => item.id === refId);
      if (p) {
        targetText = p.text;
        contextTitle = p.viTitle;
      }
    } else if (sourceType === "speech") {
      const sp = window.PUBLIC_SPEECHES.find(item => item.id === refId);
      if (sp) {
        targetText = sp.versions[state.activeSpeechLength] || sp.versions.standard;
        contextTitle = `Thuyết trình: ${sp.viTitle}`;
      }
    }

    window.startSpeakingPractice(targetText, contextTitle);
  };

  window.startSpeakingPractice = async function (targetText, contextTitle) {
    if (isRecording) {
      window.stopSpeakingPractice();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("Trình duyệt hoặc thiết bị hiện tại không hỗ trợ cổng ghi âm Micro.");
      renderManualFeedbackFallback("Thiết bị không có cổng Micro hoặc trình duyệt chặn quyền truy cập.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      recognizedTranscript = "";
      recordingStartTime = Date.now();
      isRecording = true;

      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(audioChunks, { type: "audio/webm" });
        if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
        recordedAudioUrl = URL.createObjectURL(blob);
        const durationSec = Math.max(1, Math.round((Date.now() - recordingStartTime) / 1000));
        generateQualitativeFeedback(targetText, recognizedTranscript, durationSec, contextTitle);
      };

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          recognition = new SpeechRec();
          recognition.lang = "en-US";
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.onresult = event => {
            let text = "";
            for (let i = 0; i < event.results.length; i++) {
              text += event.results[i][0].transcript + " ";
            }
            recognizedTranscript = text.trim();
            const liveEl = document.getElementById("live-transcript-preview");
            if (liveEl) liveEl.textContent = recognizedTranscript || "Đang lắng nghe giọng nói của bạn...";
          };
          recognition.onerror = () => {};
          recognition.start();
        } catch (err) {
          recognition = null;
        }
      }

      mediaRecorder.start();
      updateRecorderUI(true);
    } catch (err) {
      showToast("Bạn chưa cấp quyền Micro hoặc thiết bị không có Micro đang hoạt động.");
      renderManualFeedbackFallback("Không thể mở Micro (quyền truy cập bị từ chối hoặc chưa cắm thiết bị thu âm).");
    }
  };

  window.stopSpeakingPractice = function () {
    if (!isRecording) return;
    isRecording = false;
    clearInterval(recordingTimerInterval);
    if (recognition) {
      try { recognition.stop(); } catch (e) {}
    }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    updateRecorderUI(false);
  };

  function updateRecorderUI(recording) {
    const btn = document.getElementById("record-toggle-btn");
    const status = document.getElementById("record-status-text");
    if (!btn || !status) return;

    if (recording) {
      btn.className = "btn btn-danger";
      btn.textContent = "Dừng ghi âm & Xem nhận xét";
      let sec = 0;
      status.innerHTML = `<strong>Đang ghi âm (0 giây)...</strong> Hãy nói tự nhiên bằng câu đầy đủ. <span id="live-transcript-preview" class="text-muted"></span>`;
      clearInterval(recordingTimerInterval);
      recordingTimerInterval = setInterval(() => {
        sec++;
        const sEl = document.getElementById("record-status-text");
        if (sEl) {
          sEl.innerHTML = `<strong>Đang ghi âm (${sec} giây)...</strong> <span id="live-transcript-preview" class="text-muted">${escapeHtml(recognizedTranscript || "Đang thu âm...")}</span>`;
        }
      }, 1000);
    } else {
      btn.className = "btn btn-primary";
      btn.textContent = "Bắt đầu ghi âm luyện nói";
      status.textContent = "Đã dừng ghi âm. Đang tổng hợp nhận xét bằng lời...";
    }
  }

  function generateQualitativeFeedback(targetText, transcript, durationSec, contextTitle) {
    markStudyActivity(contextTitle || "Luyện nói & Ghi âm");
    const container = document.getElementById("qualitative-feedback-output");
    if (!container) return;

    const cleanTarget = (targetText || "").replace(/[^a-zA-Z0-9\s']/g, "").toLowerCase();
    const targetWords = cleanTarget.split(/\s+/).filter(Boolean);
    const cleanSpoken = (transcript || "").replace(/[^a-zA-Z0-9\s']/g, "").toLowerCase();
    const spokenWords = cleanSpoken.split(/\s+/).filter(Boolean);
    const hasSpeechRec = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

    if (durationSec < 2) {
      container.innerHTML = `
        <div class="card mt-14 accent-border-gold">
          <p class="compact-p"><strong>Thời lượng bản ghi quá ngắn (${durationSec} giây):</strong> Âm thanh chưa đủ dài để phân tích chi tiết. Ứng dụng không tự tạo nhận xét giả định khi chưa nghe rõ câu nói của bạn.</p>
          ${recordedAudioUrl ? `<audio controls src="${recordedAudioUrl}" style="width:100%;margin-top:10px"></audio>` : ""}
          <p class="compact-p text-muted">Gợi ý: Hãy bấm <strong>Bắt đầu ghi âm luyện nói</strong> và đọc trọn vẹn ít nhất 1–2 câu (khoảng 6–15 giây) ở nơi yên tĩnh nhé.</p>
        </div>
      `;
      return;
    }

    if (!hasSpeechRec || spokenWords.length === 0) {
      const longWords = [...new Set(targetWords.filter(w => w.length >= 7))].slice(0, 4);
      container.innerHTML = `
        <div class="card mt-14">
          <div class="mb-12">
            <span class="badge badge-brand">Bản ghi của bạn (${durationSec} giây) — Nhận xét khích lệ (Không chấm điểm)</span>
          </div>
          <audio controls src="${recordedAudioUrl}" style="width:100%;margin-bottom:12px"></audio>
          <div class="card-soft mb-12">
            <strong>Thông báo minh bạch:</strong> Trình duyệt hiện tại chưa trả về văn bản nhận dạng giọng nói tự động (hoặc âm lượng micro hơi nhỏ), vì vậy ứng dụng không tự bịa đánh giá phát âm từng từ. Hãy nghe lại bản ghi bên trên và đối chiếu với 6 gợi ý dưới đây:
          </div>
          <div class="feedback-grid">
            <div class="feedback-item"><strong>1. Điểm đáng khích lệ</strong>Bạn đã duy trì nhịp nói liên tục trong ${durationSec} giây. Việc chủ động nói thành tiếng và tự nghe lại chính là bước quan trọng nhất để vượt ngưỡng B1–B2.</div>
            <div class="feedback-item"><strong>2. Từ đa âm tiết nên lưu ý khi nghe lại</strong>Hãy nghe lại xem bạn đã phát âm rõ âm cuối và trọng âm của các từ: <em>${escapeHtml(longWords.join(", ") || "perspective, communicate, comfortable")}</em> chưa.</div>
            <div class="feedback-item"><strong>3. Chỗ cần ngắt nghỉ &amp; nhấn trọng âm</strong>Nghỉ nhẹ khoảng nửa giây sau dấu phẩy và các cụm chuyển ý (<em>However, / For example, / As a result,</em>) để câu dài nghe êm và không bị hụt hơi.</div>
            <div class="feedback-item"><strong>4. Phát triển ý rõ ràng hơn</strong>Khi tự nói, hãy đảm bảo có đủ: Ý trả lời trực tiếp + Lý do giải thích (because / since) + Một chi tiết thực tế của riêng bạn.</div>
            <div class="feedback-item"><strong>5. Gợi ý cách diễn đạt tự nhiên hơn</strong>Thay vì nối mọi câu bằng <em>"and... and..."</em>, hãy thử lồng ghép <em>"which means that..."</em> hoặc <em>"what I appreciate most is..."</em>.</div>
            <div class="feedback-item"><strong>6. Một mục tiêu nhỏ cho lần luyện tiếp theo</strong>Hãy nghe mẫu một lượt ở tốc độ 1.0x, sau đó ghi âm lại lần 2 với tâm thế trò chuyện thoải mái như đang kể cho một người bạn thân.</div>
          </div>
        </div>
      `;
      return;
    }

    const matchedWords = [...new Set(targetWords.filter(w => spokenWords.includes(w) && w.length > 3))];
    const missedImportantWords = [...new Set(targetWords.filter(w => w.length >= 6 && !spokenWords.includes(w)))].slice(0, 4);
    const clearPhraseSample = matchedWords.slice(0, 5).join(", ") || spokenWords.slice(0, 6).join(" ");
    const practiceWordsSample = missedImportantWords.length
      ? missedImportantWords.join(", ")
      : targetWords.filter(w => w.length >= 7).slice(0, 3).join(", ") || "comfortable, perspective, specifically";

    container.innerHTML = `
      <div class="card mt-14">
        <div class="flex-row-wrap mb-12" style="justify-content:space-between">
          <span class="badge badge-brand">Nhận xét luyện nói từ Coaching Ngân Đỗ (Không chấm điểm)</span>
          <span class="text-muted" style="font-size:var(--text-xs)">Thời lượng: ${durationSec} giây · Không tính điểm, không trừ lỗi giọng vùng miền</span>
        </div>
        ${recordedAudioUrl ? `<audio controls src="${recordedAudioUrl}" style="width:100%;margin-bottom:12px"></audio>` : ""}
        <div class="card-soft mb-12">
          <strong>Nội dung hệ thống nghe được từ bạn:</strong> <em>"${escapeHtml(transcript)}"</em>
        </div>
        <div class="feedback-grid">
          <div class="feedback-item"><strong>1. Phần đã nói rõ và dễ hiểu</strong>Bạn truyền tải rõ mạch từ vựng chính (nổi bật là: <em>${escapeHtml(clearPhraseSample)}</em>). Thời lượng ${durationSec} giây giúp người nghe dễ nắm bắt ý.</div>
          <div class="feedback-item"><strong>2. Từ hoặc âm nên luyện thêm</strong>Bạn có thể đọc chậm và rõ trọng âm hơn ở các từ: <strong>${escapeHtml(practiceWordsSample)}</strong>. Hãy bấm nút nghe từng câu để cảm nhận rõ nhịp nhấn nhé.</div>
          <div class="feedback-item"><strong>3. Chỗ cần ngắt nghỉ hoặc nhấn trọng âm</strong>Nhấn nhẹ giọng vào động từ và tính từ chính, đồng thời ngắt nhịp khoảng 0.5 giây trước các từ nối như <em>however, because, for example, instead of</em>.</div>
          <div class="feedback-item"><strong>4. Ý trong bài nói có thể giải thích rõ hơn</strong>${spokenWords.length < 22 ? "Câu nói hiện khá ngắn gọn. Bạn có thể mở rộng thêm 1 ví dụ thực tế bắt đầu bằng <em>'For instance, in my daily life...'</em> để ý tưởng đầy đặn hơn." : "Bạn đã diễn đạt được câu dài và có mạch! Để ý sắc nét hơn nữa, hãy nhấn mạnh mối liên hệ nguyên nhân – kết quả ở câu cuối."}</div>
          <div class="feedback-item"><strong>5. Gợi ý cách diễn đạt tự nhiên hơn</strong>Khi nối hai ý dài ở trình độ B1–B2, bạn có thể thử dùng cụm <em>"What stood out to me was..."</em> hoặc <em>"Looking at it from this angle, I think..."</em>.</div>
          <div class="feedback-item"><strong>6. Một mục tiêu nhỏ cho lần luyện tiếp theo</strong>Ở lượt thu âm tiếp theo, hãy thử <strong>ẩn bản dịch tiếng Việt</strong> và nói lại đoạn này sao cho ngữ điệu lên xuống tự nhiên như đang trò chuyện trực tiếp.</div>
        </div>
      </div>
    `;
  }

  function renderManualFeedbackFallback(reason) {
    const container = document.getElementById("qualitative-feedback-output");
    if (!container) return;
    container.innerHTML = `
      <div class="card mt-14 accent-border-gold">
        <p class="compact-p"><strong>Thông báo:</strong> ${escapeHtml(reason)}</p>
        <p class="compact-p text-muted">Ứng dụng giữ nguyên tắc trung thực: không tự tạo nhận xét giả khi chưa thu được âm thanh. Bạn vẫn có thể nghe mẫu và tự luyện đọc to theo các gợi ý trọng âm trong bài.</p>
      </div>
    `;
  }

  function renderRecorderBox(sourceType, refId) {
    const safeId = escapeHtml(String(refId));
    return `
      <div class="recorder-box">
        <div class="flex-row-wrap" style="justify-content:space-between">
          <div style="max-width:60ch">
            <h4 class="recorder-title">Ghi âm luyện nói &amp; Nhận xét bằng lời (Không chấm điểm)</h4>
            <p id="record-status-text" class="compact-p text-muted">
              Chỉ sử dụng micro khi bạn bấm nút. Bản ghi được giữ cục bộ trên trình duyệt để bạn nghe lại, không tự động gửi hay lưu lên máy chủ.
            </p>
          </div>
          <button type="button" id="record-toggle-btn" class="btn btn-primary"
                  onclick="window.startLessonRecording('${sourceType}', '${safeId}')">
            Bắt đầu ghi âm luyện nói
          </button>
        </div>
        <div id="qualitative-feedback-output"></div>
      </div>
    `;
  }

  // ==========================================================================
  // HELPERS & NAVIGATION
  // ==========================================================================
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.switchTab = function (tabName) {
    stopAllAudio();
    clearInterval(prepTimerInterval);
    clearInterval(speakTimerInterval);
    state.currentTab = tabName;
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.openFoundationLesson = function (lessonId) {
    stopAllAudio();
    state.currentLessonId = Number(lessonId);
    state.currentTab = "conversation";
    saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.toggleSaveItem = function (id, type, title, level) {
    const idx = state.savedItems.findIndex(item => item.id === id && item.type === type);
    if (idx >= 0) {
      state.savedItems.splice(idx, 1);
      showToast("Đã bỏ lưu khỏi thư viện cá nhân.");
    } else {
      state.savedItems.unshift({
        id,
        type,
        title,
        level,
        savedAt: new Date().toLocaleDateString("vi-VN")
      });
      showToast("Đã lưu bài vào mục Bài đã lưu!");
    }
    saveState();
    renderApp();
  };

  window.toggleLessonSavedById = function (lessonId) {
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === Number(lessonId));
    if (!lesson) return;
    window.toggleSaveItem(lesson.id, "lesson", lesson.title, lesson.level);
  };

  window.toggleDescSavedById = function (descId) {
    const item = window.DESCRIPTIVE_PASSAGES.find(p => p.id === descId);
    if (!item) return;
    window.toggleSaveItem(item.id, "desc", item.viTitle, item.level);
  };

  window.toggleSpeechSavedById = function (speechId) {
    const sp = window.PUBLIC_SPEECHES.find(s => s.id === speechId);
    if (!sp) return;
    window.toggleSaveItem(sp.id, "speech", sp.viTitle, "B2");
  };

  window.toggleTrendSavedById = function (topicId) {
    const allTopics = [...state.customTopics, ...window.TRENDING_TOPICS];
    const item = allTopics.find(t => t.id === topicId);
    if (!item) return;
    window.toggleSaveItem(item.id, "trend", item.viTitle, item.level);
  };

  window.toggleLessonCompleted = function (lessonId) {
    const id = Number(lessonId);
    const idx = state.completedLessons.indexOf(id);
    const lesson = window.FOUNDATION_LESSONS.find(l => l.id === id);
    if (idx >= 0) {
      state.completedLessons.splice(idx, 1);
      showToast(`Đã bỏ đánh dấu hoàn thành Bài ${id}.`);
    } else {
      state.completedLessons.push(id);
      if (lesson) markStudyActivity(lesson.title);
      showToast(`Chúc mừng bạn đã hoàn thành Bài ${id}!`);
    }
    saveState();
    renderApp();
  };

  window.toggleDifficultLine = function (lessonId, lineIdx) {
    const key = `${lessonId}-${lineIdx}`;
    if (state.difficultLines[key]) {
      delete state.difficultLines[key];
      showToast("Đã bỏ đánh dấu câu khó.");
    } else {
      state.difficultLines[key] = true;
      showToast("Đã đánh dấu câu khó để luyện lại!");
    }
    saveState();
    renderApp();
  };

  window.setSpeechRate = function (rate) {
    state.speechRate = Number(rate);
    saveState();
    showToast(`Đã chỉnh tốc độ nghe: ${rate}x`);
    renderApp();
  };

  window.toggleTranslation = function () {
    state.showTranslation = !state.showTranslation;
    saveState();
    renderApp();
  };

  window.setConvMode = function (mode) {
    stopAllAudio();
    state.convMode = mode;
    saveState();
    renderApp();
  };

  // ==========================================================================
  // VIEW 1: BÀI HÔM NAY (CONTEMPORARY EDITORIAL HOME)
  // ==========================================================================
  function renderTodayView() {
    const currentLesson =
      window.FOUNDATION_LESSONS.find(l => l.id === state.currentLessonId) ||
      window.FOUNDATION_LESSONS[0];
    const nextUnfinished =
      window.FOUNDATION_LESSONS.find(l => !state.completedLessons.includes(l.id)) ||
      currentLesson;
    const todayTrend = window.TRENDING_TOPICS[0];
    const currentSceneKey = getLessonSceneKey(currentLesson.id);

    return `
      <section class="hero-card">
        <div>
          <span class="hero-eyebrow">${escapeHtml(getGreetingByHour())} · CEFR B1–B2</span>
          <h2 class="hero-title">Nói câu dài, đủ ý và tự tin trong đời sống thực</h2>
          <p class="hero-lead">
            Không gian học tiếng Anh trung cấp được thiết kế thoáng đãng, êm mắt và không áp lực điểm số — giúp bạn đi từ hiểu thụ động sang giao tiếp, mô tả và thuyết trình tự nhiên.
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" onclick="window.openFoundationLesson(${currentLesson.id})">
              Tiếp tục Bài ${currentLesson.id}: ${escapeHtml(currentLesson.title)}
            </button>
            <button type="button" class="btn btn-secondary" onclick="window.switchTab('lessons')">
              Xem 20 bài nền tảng
            </button>
            <button type="button" class="btn btn-gold" onclick="window.switchTab('trending')">
              Khám phá chủ đề hôm nay
            </button>
          </div>
        </div>
        <div class="coach-card">
          <img src="h3.png" alt="Coaching Ngân Đỗ" class="coach-photo" />
          <div>
            <div class="coach-name">Coaching Ngân Đỗ</div>
            <div class="coach-role">Người đồng hành luyện nói B1–B2</div>
            <p class="coach-quote">
              "Mỗi ngày 15 phút đọc to với tâm thế thư giãn sẽ đi xa hơn mọi giờ học dồn căng thẳng."
            </p>
          </div>
        </div>
      </section>

      <!-- Today's Contextual Practice Spotlight -->
      <div class="section-header">
        <div>
          <h3 class="section-title">Không gian luyện tập hôm nay</h3>
          <p class="section-sub">Bắt đầu ngay từ bài đang học dở — bối cảnh rõ ràng giúp bạn nhập vai tự nhiên hơn</p>
        </div>
      </div>

      ${renderSceneBanner({
        sceneKey: currentSceneKey,
        place: SCENE_CATALOG[currentSceneKey].place,
        who: `${currentLesson.roles.A} & ${currentLesson.roles.B}`,
        mood: SCENE_CATALOG[currentSceneKey].mood,
        objective: `Bài ${currentLesson.id} (${currentLesson.level} · ${currentLesson.duration}): ${currentLesson.title} — ${currentLesson.objective}`,
        gentleTip: SCENE_CATALOG[currentSceneKey].gentleTip
      })}

      <!-- Gentle Progress & Quick Resume Split -->
      <div class="grid-2 mb-30">
        <div class="card">
          <div class="flex-row-wrap mb-12" style="justify-content:space-between">
            <span class="badge badge-brand">Hành trình cá nhân (Không chấm điểm)</span>
            <span class="text-muted" style="font-size:var(--text-xs)">Lưu an toàn trên thiết bị</span>
          </div>
          <div class="grid-2 mb-16">
            <div class="card-soft">
              <div class="metric-value">${state.completedLessons.length} / 20</div>
              <div class="metric-label">Bài nền tảng đã hoàn thành</div>
            </div>
            <div class="card-soft">
              <div class="metric-value metric-value-accent">${state.savedItems.length + state.customTopics.length}</div>
              <div class="metric-label">Bài đã lưu &amp; Chủ đề tự tạo</div>
            </div>
          </div>
          <p class="compact-p"><strong>Ngày học gần nhất:</strong> ${escapeHtml(state.lastStudyDate || "Hôm nay (Bắt đầu mới)")}</p>
          <p class="compact-p text-muted mb-16"><strong>Chủ đề gần đây:</strong> ${escapeHtml(state.practicedTopics.slice(0, 3).join(" · ") || "Hãy chọn một bài để bắt đầu hành trình!")}</p>
          <button type="button" class="btn btn-sm btn-secondary" onclick="window.switchTab('library')">Mở thư viện &amp; Tiến độ</button>
        </div>

        <div class="card">
          <div class="flex-row-wrap mb-12" style="justify-content:space-between">
            <span class="badge badge-accent">Chủ đề xu hướng đáng đọc</span>
            <span class="text-muted" style="font-size:var(--text-xs)">Cập nhật: ${escapeHtml(todayTrend.updatedDate)}</span>
          </div>
          <h4 class="lesson-card-title" style="margin-top:0">${escapeHtml(todayTrend.viTitle)}</h4>
          <p class="compact-p text-muted mb-16">${escapeHtml(todayTrend.viSummary)}</p>
          <div class="flex-row-wrap">
            <button type="button" class="btn btn-sm btn-gold" onclick="window.switchTab('trending')">Đọc &amp; Thảo luận chủ đề này</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.openInstallModal()">Cài đặt lên thiết bị</button>
          </div>
        </div>
      </div>

      <!-- 8 Clear Main Access Areas (Section 9) -->
      <div class="section-header">
        <div>
          <h3 class="section-title">Các khu vực luyện tập chính</h3>
          <p class="section-sub">Toàn bộ 20 bài nền tảng và công cụ luyện tập đều hoạt động mượt mà ngay cả khi không có Internet</p>
        </div>
      </div>

      <div class="grid-4">
        <div class="card card-interactive" onclick="window.openFoundationLesson(${nextUnfinished.id})">
          <span class="badge badge-brand">1. Bài hôm nay</span>
          <h4 class="lesson-card-title">Bài ${nextUnfinished.id}: ${escapeHtml(nextUnfinished.title)}</h4>
          <p class="lesson-card-en">Vào ngay bài gợi ý tiếp theo trong lộ trình.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('lessons')">
          <span class="badge badge-brand">2. 20 bài nền tảng</span>
          <h4 class="lesson-card-title">Lộ trình B1 → B2 (${state.completedLessons.length}/20)</h4>
          <p class="lesson-card-en">Từ giao tiếp đời sống, công sở đến thuyết trình 1–10 phút.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('conversation')">
          <span class="badge badge-brand">3. Luyện hội thoại</span>
          <h4 class="lesson-card-title">7 chế độ đóng vai</h4>
          <p class="lesson-card-en">Đọc một mình, hai vai, đổi vai, nghe rồi đọc &amp; theo lượt.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('descriptive')">
          <span class="badge badge-brand">4. Luyện mô tả</span>
          <h4 class="lesson-card-title">Đoạn văn 80–400 từ</h4>
          <p class="lesson-card-en">Rèn mở đầu, chi tiết, ví dụ và kết luận mạch lạc.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('publicSpeaking')">
          <span class="badge badge-accent">5. Nói trước đám đông</span>
          <h4 class="lesson-card-title">Bài nói 1, 5, 10 phút</h4>
          <p class="lesson-card-en">5 mức hỗ trợ, ứng biến ngẫu nhiên &amp; hỏi đáp Q&amp;A.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('trending')">
          <span class="badge badge-accent">6. Cập nhật chủ đề mới</span>
          <h4 class="lesson-card-title">Xu hướng &amp; Tự tạo bài</h4>
          <p class="lesson-card-en">7 lĩnh vực có nguồn rõ ràng + Thêm chủ đề của tôi.</p>
        </div>
        <div class="card card-interactive" onclick="window.switchTab('library')">
          <span class="badge badge-brand">7. Bài đã lưu</span>
          <h4 class="lesson-card-title">Thư viện (${state.savedItems.length} bài)</h4>
          <p class="lesson-card-en">Quản lý bài yêu thích, câu khó và tiến độ nhẹ nhàng.</p>
        </div>
        <div class="card card-interactive" onclick="window.openGuideModal()">
          <span class="badge badge-brand">8. Hướng dẫn sử dụng</span>
          <h4 class="lesson-card-title">Cách học &amp; Cài đặt</h4>
          <p class="lesson-card-en">Chỉ dẫn tiếng Việt rõ ràng và cách đưa app ra màn hình chính.</p>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // VIEW 2: LỘ TRÌNH 20 BÀI NỀN TẢNG (Clean 3-Column Contextual Catalog)
  // ==========================================================================
  function renderLessonsCatalogView() {
    const categories = [...new Set(window.FOUNDATION_LESSONS.map(l => l.category))];

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">Lộ trình 20 bài luyện nền tảng (B1–B2)</h2>
          <p class="section-sub">Sắp xếp từ dễ đến khó theo các bối cảnh đời sống thực tế. Chạm vào bất kỳ bài nào để mở phòng luyện tập tập trung.</p>
        </div>
        <button type="button" class="btn btn-primary" onclick="window.openFoundationLesson(${state.currentLessonId})">
          Tiếp tục Bài ${state.currentLessonId} →
        </button>
      </div>

      <div class="filter-bar">
        <input type="search" id="lesson-search-input" class="input-field" style="flex:1;min-width:220px"
               placeholder="Tìm theo tên chủ đề hoặc từ khóa..." oninput="window.filterFoundationGrid()" />
        <select id="lesson-level-select" class="select-field" onchange="window.filterFoundationGrid()">
          <option value="all">Tất cả cấp độ (B1–B2)</option>
          <option value="B1">Trình độ B1</option>
          <option value="B1+">Trình độ B1+</option>
          <option value="B2">Trình độ B2</option>
          <option value="B1–B2">Trình độ B1–B2</option>
        </select>
        <select id="lesson-category-select" class="select-field" onchange="window.filterFoundationGrid()">
          <option value="all">Tất cả nhóm chủ đề</option>
          ${categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
        </select>
      </div>

      <div id="foundation-lessons-grid" class="grid-lessons">
        ${window.FOUNDATION_LESSONS.map(item => {
          const done = state.completedLessons.includes(item.id);
          const active = item.id === state.currentLessonId;
          const scene = SCENE_CATALOG[getLessonSceneKey(item.id)];
          return `
            <div class="card card-interactive foundation-card-item"
                 data-title="${escapeHtml((item.title + " " + item.enTitle + " " + item.category + " " + scene.shortBadge).toLowerCase())}"
                 data-level="${escapeHtml(item.level)}"
                 data-category="${escapeHtml(item.category)}"
                 style="${active ? "border:2px solid var(--brand)" : ""}"
                 onclick="window.openFoundationLesson(${item.id})">
              <div class="flex-row-wrap" style="justify-content:space-between">
                <div class="flex-row-wrap">
                  <span class="badge ${active ? "badge-brand" : "badge-accent"}">Bài ${item.id} · ${escapeHtml(item.level)}</span>
                  <span class="badge badge-scene">${scene.shortBadge}</span>
                </div>
                ${done ? `<span class="badge badge-done">Đã xong</span>` : `<span class="text-muted" style="font-size:var(--text-xs)">${escapeHtml(item.duration)}</span>`}
              </div>
              <h3 class="lesson-card-title">${escapeHtml(item.title)}</h3>
              <p class="lesson-card-en">${escapeHtml(item.enTitle)}</p>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  window.filterFoundationGrid = function () {
    const q = (document.getElementById("lesson-search-input")?.value || "").toLowerCase().trim();
    const lv = document.getElementById("lesson-level-select")?.value || "all";
    const cat = document.getElementById("lesson-category-select")?.value || "all";
    document.querySelectorAll(".foundation-card-item").forEach(card => {
      const matchTitle = !q || card.dataset.title.includes(q);
      const matchLv = lv === "all" || card.dataset.level === lv;
      const matchCat = cat === "all" || card.dataset.category === cat;
      card.style.display = matchTitle && matchLv && matchCat ? "" : "none";
    });
  };

  // ==========================================================================
  // VIEW 3: PHÒNG LUYỆN HỘI THOẠI TẬP TRUNG (Focused Room + Scene Banner)
  // ==========================================================================
  function renderConversationFocusView() {
    const lesson =
      window.FOUNDATION_LESSONS.find(l => l.id === state.currentLessonId) ||
      window.FOUNDATION_LESSONS[0];
    const isSaved = state.savedItems.some(i => i.id === lesson.id && i.type === "lesson");
    const isDone = state.completedLessons.includes(lesson.id);
    const sceneKey = getLessonSceneKey(lesson.id);

    const modeLabels = [
      { id: "solo", label: "1. Đọc một mình" },
      { id: "roleB", label: "2. Luyện hai vai (Máy A – Bạn B)" },
      { id: "roleA", label: "3. Đổi vai (Bạn A – Máy B)" },
      { id: "shadow", label: "4. Nghe rồi đọc" },
      { id: "turnByTurn", label: "5. Đọc theo lượt" },
      { id: "hardOnly", label: "6. Luyện lại câu khó" }
    ];

    return `
      <!-- Clean Top Navigation Bar inside Focused Room -->
      <div class="focus-topbar">
        <div class="focus-topbar-left">
          <button type="button" class="btn btn-sm btn-secondary" onclick="window.switchTab('lessons')">
            ← Danh sách 20 bài
          </button>
          <select class="select-field" aria-label="Chọn nhanh bài học" onchange="window.openFoundationLesson(this.value)">
            ${window.FOUNDATION_LESSONS.map(item => `
              <option value="${item.id}" ${item.id === lesson.id ? "selected" : ""}>
                Bài ${item.id} (${item.level}): ${escapeHtml(item.title)}
              </option>
            `).join("")}
          </select>
        </div>
        <div class="flex-row-wrap">
          <button type="button" class="btn btn-sm ${isSaved ? "btn-gold" : "btn-secondary"}"
                  onclick="window.toggleLessonSavedById(${lesson.id})">
            ${isSaved ? "★ Đã lưu bài" : "☆ Lưu yêu thích"}
          </button>
          <button type="button" class="btn btn-sm ${isDone ? "btn-primary" : "btn-secondary"}"
                  onclick="window.toggleLessonCompleted(${lesson.id})">
            ${isDone ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành"}
          </button>
        </div>
      </div>

      <!-- Focused Editorial Workspace -->
      <div id="active-lesson-workspace" class="card">
        <div class="workspace-header">
          <div>
            <div class="flex-row-wrap">
              <span class="badge badge-brand">BÀI ${lesson.id} / 20</span>
              <span class="badge badge-accent">Cấp độ ${escapeHtml(lesson.level)}</span>
              <span class="badge badge-scene">${escapeHtml(lesson.category)}</span>
              <span class="text-muted" style="font-size:var(--text-xs)">Thời lượng: ${escapeHtml(lesson.duration)}</span>
            </div>
            <h2 class="workspace-title">${escapeHtml(lesson.title)}</h2>
            <p class="workspace-subtitle">${escapeHtml(lesson.enTitle)}</p>
          </div>
        </div>

        <!-- Contextual Scene Banner -->
        ${renderSceneBanner({
          sceneKey,
          place: SCENE_CATALOG[sceneKey].place,
          who: `Vai A: ${lesson.roles.A} · Vai B: ${lesson.roles.B}`,
          mood: SCENE_CATALOG[sceneKey].mood,
          objective: `${lesson.context} — Mục tiêu: ${lesson.objective}`,
          gentleTip: SCENE_CATALOG[sceneKey].gentleTip
        })}

        <!-- Organized Two-Row Practice Toolbar -->
        <div class="practice-toolbar">
          <div>
            <div class="toolbar-label">Chế độ luyện hội thoại</div>
            <div class="mode-pills">
              ${modeLabels.map(m => `
                <button type="button" class="mode-pill ${state.convMode === m.id ? "active" : ""}"
                        onclick="window.setConvMode('${m.id}')">${m.label}</button>
              `).join("")}
            </div>
          </div>

          <div class="toolbar-controls-row">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.playDialogueSequence(${lesson.id}, 0)">
              ▶ Nghe / Chạy toàn bài
            </button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.stopLessonAudio()">
              Dừng
            </button>
            <div class="segmented-control" role="group" aria-label="Tốc độ nghe">
              ${[0.8, 1.0, 1.15].map(r => `
                <button type="button" class="segmented-btn ${state.speechRate === r ? "active" : ""}"
                        onclick="window.setSpeechRate(${r})">
                  ${r === 0.8 ? "Chậm 0.8x" : r === 1.0 ? "Vừa 1.0x" : "Nhanh 1.15x"}
                </button>
              `).join("")}
            </div>
            <button type="button" class="btn btn-sm ${state.showTranslation ? "btn-secondary" : "btn-gold"}"
                    onclick="window.toggleTranslation()">
              ${state.showTranslation ? "Ẩn bản dịch tiếng Việt" : "Hiện bản dịch tiếng Việt"}
            </button>
            <button type="button" class="btn btn-sm ${state.cleanReadingMode ? "btn-active-pill" : "btn-secondary"}"
                    onclick="window.toggleCleanReadingMode()">
              ${state.cleanReadingMode ? "Đang bật Đọc thoáng" : "Chế độ Đọc thoáng"}
            </button>
          </div>
        </div>

        <div id="audio-status-banner" class="audio-status-banner"></div>

        <!-- Dialogue Turns -->
        <div class="dialogue-list">
          ${lesson.dialogue.map((turn, idx) => {
            const hardKey = `${lesson.id}-${idx}`;
            const isHard = Boolean(state.difficultLines[hardKey]);
            if (state.convMode === "hardOnly" && !isHard) return "";
            const isUserRole =
              (state.convMode === "roleB" && turn.speaker === "B") ||
              (state.convMode === "roleA" && turn.speaker === "A");
            const roleName = turn.speaker === "A" ? lesson.roles.A : lesson.roles.B;

            return `
              <div id="turn-card-${idx}" class="dialogue-turn speaker-${turn.speaker} ${isUserRole ? "user-turn-highlight" : ""}">
                <div class="turn-header">
                  <span class="speaker-tag">
                    <span class="speaker-avatar" aria-hidden="true">${turn.speaker}</span>
                    <span>${escapeHtml(roleName)}</span>
                    ${isUserRole ? `<span class="badge badge-accent">Lượt bạn nói</span>` : ""}
                  </span>
                  <div class="flex-row-wrap">
                    <button type="button" class="btn btn-sm btn-secondary" onclick="window.playSingleLine(${lesson.id}, ${idx})">
                      Nghe câu ${idx + 1}
                    </button>
                    <button type="button" class="btn btn-sm ${isHard ? "btn-gold" : "btn-secondary"}"
                            onclick="window.toggleDifficultLine(${lesson.id}, ${idx})">
                      ${isHard ? "Đã đánh dấu khó" : "Đánh dấu câu khó"}
                    </button>
                  </div>
                </div>
                <p class="turn-en">${escapeHtml(turn.en)}</p>
                ${state.showTranslation ? `<p class="turn-vi">${escapeHtml(turn.vi)}</p>` : ""}
                ${!state.cleanReadingMode ? `
                  <div class="turn-meta">
                    <strong>Nhấn giọng &amp; Ngắt nhịp:</strong> <em>${escapeHtml(turn.stress)}</em> · <strong>Mẹo diễn đạt:</strong> ${escapeHtml(turn.note)}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("") || `
            <div class="card-soft">
              Bạn chưa đánh dấu câu khó nào trong bài này. Hãy bấm nút <strong>"Đánh dấu câu khó"</strong> ở các câu muốn luyện kỹ hơn, hoặc chuyển về chế độ Đọc một mình.
            </div>
          `}
        </div>

        <!-- Qualitative Recording Studio -->
        ${renderRecorderBox("lesson", lesson.id)}

        <!-- Vocabulary & Linking Phrases -->
        <div class="grid-2 mt-20">
          <div class="card-soft">
            <h4 style="margin:0 0 12px;color:var(--brand)">Từ vựng &amp; Cụm từ hữu ích</h4>
            <ul class="clean-list" style="margin:0">
              ${lesson.vocab.map((v, vIdx) => `
                <li style="margin-bottom:10px">
                  <strong>${escapeHtml(v.term)}</strong>: ${escapeHtml(v.meaning)}
                  <button type="button" class="btn btn-sm btn-secondary" style="padding:3px 9px;margin-left:6px"
                          onclick="window.speakVocab(${lesson.id}, ${vIdx})">Nghe</button>
                  <div class="text-muted" style="font-size:var(--text-xs)"><em>Ví dụ: "${escapeHtml(v.example)}"</em></div>
                </li>
              `).join("")}
            </ul>
          </div>

          <div class="card-soft">
            <h4 style="margin:0 0 12px;color:var(--brand)">Cách nối ý &amp; Mở rộng câu dài</h4>
            <ul class="clean-list" style="margin:0 0 16px">
              ${lesson.connectors.map(c => `<li>${escapeHtml(c)}</li>`).join("")}
            </ul>
            <h4 style="margin:14px 0 8px;color:var(--brand)">Câu hỏi gợi ý để bạn tự nói tiếp</h4>
            <ol class="clean-list" style="margin:0">
              ${lesson.discussionQuestions.map((q, qIdx) => `
                <li style="margin-bottom:8px">
                  ${escapeHtml(q)}
                  <button type="button" class="btn btn-sm btn-secondary" style="padding:3px 9px;margin-left:6px"
                          onclick="window.speakDiscussionQ(${lesson.id}, ${qIdx})">Nghe</button>
                </li>
              `).join("")}
            </ol>
          </div>
        </div>

        <!-- Related Lessons Footer -->
        <div class="workspace-footer-links">
          <div class="flex-row-wrap">
            <strong style="font-size:var(--text-sm);color:var(--brand)">Gợi ý bài liên quan:</strong>
            ${lesson.relatedLessons.map(relId => {
              const rel = window.FOUNDATION_LESSONS.find(l => l.id === relId);
              if (!rel) return "";
              return `<button type="button" class="btn btn-sm btn-secondary" onclick="window.openFoundationLesson(${rel.id})">Bài ${rel.id}: ${escapeHtml(rel.title)}</button>`;
            }).join("")}
          </div>
          ${lesson.id < 20 ? `
            <button type="button" class="btn btn-primary btn-sm" onclick="window.openFoundationLesson(${lesson.id + 1})">
              Học tiếp Bài ${lesson.id + 1} →
            </button>
          ` : ""}
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // VIEW 5: LUYỆN MÔ TẢ VÀ DIỄN ĐẠT Ý (Editorial Reading Sheet)
  // ==========================================================================
  function renderDescriptiveView() {
    const passages = window.DESCRIPTIVE_PASSAGES;
    const filtered = state.activeDescFilter === "all"
      ? passages
      : passages.filter(p => p.lengthType === state.activeDescFilter);
    const current = passages.find(p => p.id === state.activeDescId) || filtered[0] || passages[0];
    const isSaved = state.savedItems.some(i => i.id === current.id && i.type === "desc");
    const sentences = current.text.split(/(?<=[.!?])\s+/).filter(Boolean);
    const sceneKey = DESC_SCENE_MAP[current.id] || "journey";

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">Luyện mô tả và diễn đạt ý (80 – 400 từ)</h2>
          <p class="section-sub">Rèn cách trình bày một đoạn văn trọn ý, nhịp nối êm tai theo 3 mức độ dài: Ngắn, Vừa và Dài.</p>
        </div>
        <div class="mode-pills">
          ${[
            { id: "all", label: "Tất cả độ dài" },
            { id: "short", label: "Ngắn (80–120 từ)" },
            { id: "medium", label: "Vừa (150–250 từ)" },
            { id: "long", label: "Dài (250–400 từ)" }
          ].map(f => `
            <button type="button" class="mode-pill ${state.activeDescFilter === f.id ? "active" : ""}"
                    onclick="window.selectDescFilter('${f.id}')">${f.label}</button>
          `).join("")}
        </div>
      </div>

      <div class="grid-3 mb-24">
        ${filtered.map(item => {
          const itemScene = SCENE_CATALOG[DESC_SCENE_MAP[item.id] || "journey"];
          return `
            <div class="card card-interactive"
                 style="${item.id === current.id ? "border:2px solid var(--brand)" : ""}"
                 onclick="window.selectDescPassage('${item.id}')">
              <div class="flex-row-wrap" style="justify-content:space-between">
                <span class="badge badge-brand">${escapeHtml(item.lengthLabel)}</span>
                <span class="badge badge-scene">${itemScene.shortBadge}</span>
              </div>
              <h4 class="lesson-card-title">${escapeHtml(item.viTitle)}</h4>
              <p class="lesson-card-en">${escapeHtml(item.wordCount)} từ · Cấp độ ${escapeHtml(item.level)}</p>
            </div>
          `;
        }).join("")}
      </div>

      <div class="card">
        <div class="workspace-header">
          <div>
            <div class="flex-row-wrap">
              <span class="badge badge-brand">${escapeHtml(current.lengthLabel)} · ${current.wordCount} từ</span>
              <span class="badge badge-accent">${escapeHtml(current.topic)} · ${escapeHtml(current.level)}</span>
            </div>
            <h3 class="workspace-title">${escapeHtml(current.viTitle)}</h3>
            <p class="workspace-subtitle">${escapeHtml(current.title)}</p>
          </div>
          <div class="flex-row-wrap">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.speakCurrentDesc()">
              ▶ Nghe toàn đoạn (${state.speechRate}x)
            </button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.stopLessonAudio()">Dừng</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.toggleTranslation()">
              ${state.showTranslation ? "Ẩn bản dịch" : "Hiện bản dịch"}
            </button>
            <button type="button" class="btn btn-sm ${isSaved ? "btn-gold" : "btn-secondary"}"
                    onclick="window.toggleDescSavedById('${current.id}')">
              ${isSaved ? "★ Đã lưu" : "☆ Lưu bài"}
            </button>
          </div>
        </div>

        ${renderSceneBanner({
          sceneKey,
          place: current.topic,
          mood: SCENE_CATALOG[sceneKey].mood,
          objective: current.mainIdea,
          gentleTip: "Đọc theo từng câu dài, nghỉ nhẹ ở dấu phẩy để giọng nói có chiều sâu và nhịp điệu tự nhiên."
        })}

        <!-- Editorial Reading Sheet -->
        <div class="reading-sheet">
          <div class="reading-sheet-inner">
            <div class="reading-en-body">${escapeHtml(current.text)}</div>
            ${state.showTranslation ? `
              <div class="reading-vi-body"><strong>Bản dịch tiếng Việt:</strong>\n${escapeHtml(current.viText)}</div>
            ` : ""}
          </div>
        </div>

        <div class="mb-20">
          <div class="toolbar-label">Bấm để nghe riêng từng câu</div>
          <div class="flex-row-wrap">
            ${sentences.map((_, idx) => `
              <button type="button" class="btn btn-sm btn-secondary"
                      onclick="window.speakCurrentDescSentence(${idx})">
                Nghe câu ${idx + 1}
              </button>
            `).join("")}
          </div>
        </div>

        <h4 class="mb-12" style="color:var(--brand)">Cấu trúc diễn đạt đoạn văn (4 bước mạch lạc)</h4>
        <div class="grid-2 mb-20">
          <div class="feedback-item"><strong>1. Cách mở đầu (Opening)</strong>${escapeHtml(current.structureGuide.opening)}</div>
          <div class="feedback-item"><strong>2. Cách bổ sung chi tiết (Details)</strong>${escapeHtml(current.structureGuide.details)}</div>
          <div class="feedback-item"><strong>3. Cách đưa ví dụ (Example)</strong>${escapeHtml(current.structureGuide.example)}</div>
          <div class="feedback-item"><strong>4. Cách kết luận (Conclusion)</strong>${escapeHtml(current.structureGuide.conclusion)}</div>
        </div>

        <div class="card-soft accent-border-gold mb-12">
          <strong>Đề bài tự luyện nói của bạn:</strong> ${escapeHtml(current.speakingPrompt)}
        </div>

        ${renderRecorderBox("desc", current.id)}
      </div>
    `;
  }

  window.selectDescFilter = function (f) {
    state.activeDescFilter = f;
    const list = f === "all" ? window.DESCRIPTIVE_PASSAGES : window.DESCRIPTIVE_PASSAGES.filter(p => p.lengthType === f);
    if (list.length) state.activeDescId = list[0].id;
    saveState();
    renderApp();
  };

  window.selectDescPassage = function (id) {
    stopAllAudio();
    state.activeDescId = id;
    saveState();
    renderApp();
  };

  // ==========================================================================
  // VIEW 6: LUYỆN NÓI TRƯỚC ĐÁM ĐÔNG & ỨNG BIẾN (Stage Scene + 5 Support Steps)
  // ==========================================================================
  function renderPublicSpeakingView() {
    const speeches = window.PUBLIC_SPEECHES;
    const current = speeches.find(s => s.id === state.activeSpeechId) || speeches[0];
    const scriptText = current.versions[state.activeSpeechLength] || current.versions.standard;
    const estDuration = current.estimatedTime[state.activeSpeechLength] || current.estimatedTime.standard;
    const isSaved = state.savedItems.some(i => i.id === current.id && i.type === "speech");
    const impromptu = window.IMPROMPTU_PROMPTS[state.activeImpromptuIdx] || window.IMPROMPTU_PROMPTS[0];

    const supportSteps = [
      { id: 1, label: "Mức 1: Bài mẫu đầy đủ" },
      { id: 2, label: "Mức 2: Dàn ý" },
      { id: 3, label: "Mức 3: Chỉ từ khóa" },
      { id: 4, label: "Mức 4: Tự nói bấm giờ" },
      { id: 5, label: "Mức 5: Hỏi đáp Q&A" }
    ];

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">Luyện nói trước đám đông &amp; Ứng biến (30 giây – 10 phút)</h2>
          <p class="section-sub">Luyện từng mức từ đọc bài mẫu, nhìn dàn ý, nhớ từ khóa đến tự nói có thời gian chuẩn bị và trả lời câu hỏi khán giả.</p>
        </div>
      </div>

      <div class="grid-4 mb-24">
        ${speeches.map(sp => `
          <div class="card card-interactive"
               style="${sp.id === current.id ? "border:2px solid var(--brand)" : ""}"
               onclick="window.selectPublicSpeech('${sp.id}')">
            <span class="badge badge-accent">${escapeHtml(sp.durationBadge)}</span>
            <h4 class="lesson-card-title">${escapeHtml(sp.viTitle)}</h4>
            <p class="lesson-card-en">${escapeHtml(sp.title)}</p>
          </div>
        `).join("")}
      </div>

      <div class="card mb-24">
        <div class="workspace-header">
          <div>
            <span class="badge badge-brand">Thời lượng ước tính: ${escapeHtml(estDuration)}</span>
            <h3 class="workspace-title">${escapeHtml(current.viTitle)}</h3>
            <p class="workspace-subtitle">${escapeHtml(current.title)}</p>
          </div>
          <div class="flex-row-wrap">
            <div class="segmented-control">
              ${[
                { k: "shorter", l: "Bản ngắn hơn" },
                { k: "standard", l: "Bản chuẩn" },
                { k: "longer", l: "Bản dài hơn" }
              ].map(v => `
                <button type="button" class="segmented-btn ${state.activeSpeechLength === v.k ? "active" : ""}"
                        onclick="window.setSpeechVersionLength('${v.k}')">${v.l}</button>
              `).join("")}
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.speakCurrentSpeech()">▶ Nghe bài mẫu</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.stopLessonAudio()">Dừng</button>
            <button type="button" class="btn btn-sm ${isSaved ? "btn-gold" : "btn-secondary"}"
                    onclick="window.toggleSpeechSavedById('${current.id}')">
              ${isSaved ? "★ Đã lưu" : "☆ Lưu"}
            </button>
          </div>
        </div>

        ${renderSceneBanner({
          sceneKey: "stage",
          place: "Khán phòng / Buổi chia sẻ chuyên đề",
          who: current.audience,
          mood: "Tự tin, điềm đạm, truyền cảm hứng",
          objective: current.objective,
          gentleTip: "Hãy đi từng bậc từ Mức 1 đến Mức 5 — bạn sẽ bất ngờ khi nhận ra mình có thể nói tự nhiên chỉ từ vài từ khóa."
        })}

        <div class="practice-toolbar">
          <div>
            <div class="toolbar-label">Chọn mức hỗ trợ (giảm dần phụ thuộc kịch bản)</div>
            <div class="mode-pills">
              ${supportSteps.map(st => `
                <button type="button" class="mode-pill ${state.activeSpeechSupport === st.id ? "active" : ""}"
                        onclick="window.setSpeechSupportLevel(${st.id})">${st.label}</button>
              `).join("")}
            </div>
          </div>
        </div>

        ${state.activeSpeechSupport === 1 ? `
          <div class="reading-sheet">
            <div class="flex-row-wrap mb-12" style="justify-content:space-between">
              <strong style="color:var(--brand)">Mức 1: Bài nói mẫu hoàn chỉnh (${escapeHtml(estDuration)})</strong>
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.toggleTranslation()">
                ${state.showTranslation ? "Ẩn tóm tắt tiếng Việt" : "Hiện tóm tắt tiếng Việt"}
              </button>
            </div>
            <div class="reading-sheet-inner">
              <div class="reading-en-body">${escapeHtml(scriptText)}</div>
              ${state.showTranslation ? `
                <div class="reading-vi-body"><strong>Tóm tắt tiếng Việt:</strong> ${escapeHtml(current.viTranslation)}</div>
              ` : ""}
            </div>
          </div>
        ` : ""}

        ${state.activeSpeechSupport === 2 ? `
          <div class="reading-sheet">
            <strong style="color:var(--brand);display:block;margin-bottom:14px">Mức 2: Luyện nói theo dàn ý đầy đủ &amp; Cụm từ chuyển ý</strong>
            <div class="dialogue-list">
              ${current.outline.map(o => `
                <div class="feedback-item">
                  <strong>${escapeHtml(o.step)}</strong>
                  <span>${escapeHtml(o.detail)}</span>
                </div>
              `).join("")}
            </div>
            <div class="card mt-14">
              <strong style="color:var(--brand);font-size:var(--text-sm)">Các cụm từ chuyển ý (Transitions):</strong>
              <div class="flex-row-wrap mt-14">
                ${current.transitions.map(t => `<span class="badge badge-brand">${escapeHtml(t)}</span>`).join("")}
              </div>
            </div>
          </div>
        ` : ""}

        ${state.activeSpeechSupport === 3 ? `
          <div class="reading-sheet" style="text-align:center">
            <strong style="color:var(--brand);display:block;margin-bottom:8px;font-size:1.12rem">Mức 3: Chỉ nhìn từ khóa và tự diễn đạt ý</strong>
            <p class="text-muted mb-20" style="font-size:var(--text-sm)">Nhìn lần lượt các từ khóa dưới đây và nối chúng thành bài nói hoàn chỉnh theo cách của riêng bạn:</p>
            <div class="flex-row-wrap mb-20" style="justify-content:center;gap:10px">
              ${current.keywords.map((kw, i) => `
                <span class="keyword-pill">${i + 1}. ${escapeHtml(kw)}</span>
              `).join("")}
            </div>
            <p class="text-muted compact-p">Gợi ý chuyển ý: ${current.transitions.map(escapeHtml).join(" · ")}</p>
          </div>
        ` : ""}

        ${state.activeSpeechSupport === 4 ? `
          <div class="reading-sheet">
            <h4 style="margin:0 0 8px;color:var(--brand)">Mức 4: Tự nói theo chủ đề với đồng hồ chuẩn bị</h4>
            <p class="compact-p mb-16"><strong>Chủ đề:</strong> ${escapeHtml(current.title)} (${escapeHtml(current.viTitle)})</p>
            <div class="flex-row-wrap">
              <button type="button" class="btn btn-primary btn-sm" onclick="window.startPrepCountdown(60)">Đếm ngược 60s chuẩn bị</button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.startSpeakingStopwatch()">Bấm giờ trình bày</button>
              <span id="public-timer-display" class="badge badge-accent" style="padding:8px 14px;font-size:var(--text-sm)">Sẵn sàng</span>
            </div>
          </div>
        ` : ""}

        ${state.activeSpeechSupport === 5 ? `
          <div class="reading-sheet">
            <h4 style="margin:0 0 14px;color:var(--brand)">Mức 5: Thực hành Hỏi – Đáp sau bài nói (Audience Q&amp;A)</h4>
            <div class="dialogue-list">
              ${current.qaList.map((qa, idx) => `
                <div class="card">
                  <div class="flex-row-wrap mb-12" style="justify-content:space-between">
                    <strong style="color:var(--brand)">Câu hỏi khán giả #${idx + 1}</strong>
                    <button type="button" class="btn btn-sm btn-secondary" onclick="window.speakSpeechQA(${idx})">Nghe câu hỏi</button>
                  </div>
                  <p class="turn-en">"${escapeHtml(qa.question)}"</p>
                  <p class="compact-p text-muted mb-12"><strong>Gợi ý hướng trả lời:</strong> ${escapeHtml(qa.hint)}</p>
                  <details class="card-soft">
                    <summary style="cursor:pointer;font-weight:600;color:var(--brand)">Xem câu trả lời mẫu B2</summary>
                    <p class="compact-p mt-14">${escapeHtml(qa.sampleAnswer)}</p>
                  </details>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${renderRecorderBox("speech", current.id)}
      </div>

      <!-- Impromptu Speaking Card -->
      <div class="scene-banner scene-horizon" style="grid-template-columns:1fr">
        <div class="scene-content">
          <div class="flex-row-wrap mb-16" style="justify-content:space-between">
            <div>
              <span class="scene-kicker">Luyện ứng biến (Impromptu Speaking)</span>
              <h3 class="editorial-title" style="margin:0;font-size:1.45rem">Phản xạ nói ứng biến theo chủ đề ngẫu nhiên</h3>
            </div>
            <button type="button" class="btn btn-primary" onclick="window.drawRandomImpromptu()">
              Bốc chủ đề ngẫu nhiên khác
            </button>
          </div>
          <div class="card">
            <span class="badge badge-accent mb-12">${escapeHtml(impromptu.viTopic)}</span>
            <p class="turn-en" style="margin-top:8px">"${escapeHtml(impromptu.question)}"</p>
            <p class="compact-p text-muted mb-16">${escapeHtml(impromptu.viQuestion)}</p>
            <div class="flex-row-wrap mb-12">
              <strong style="font-size:var(--text-xs);color:var(--brand)">Từ khóa gợi ý:</strong>
              ${impromptu.keywords.map(k => `<span class="badge badge-brand">${escapeHtml(k)}</span>`).join("")}
            </div>
            <div class="card-soft mb-16">
              <strong>Khung 3 bước gợi ý:</strong> ${escapeHtml(impromptu.hintStructure)}
            </div>
            <div class="flex-row-wrap">
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.speakCurrentImpromptu()">Nghe câu hỏi</button>
              <button type="button" class="btn btn-sm btn-gold" onclick="window.startPrepCountdown(${impromptu.prepSeconds})">Chuẩn bị ${impromptu.prepSeconds}s</button>
              <button type="button" class="btn btn-sm btn-primary" onclick="window.startSpeakingStopwatch()">Bấm giờ nói (${impromptu.speakSeconds}s)</button>
              <span id="impromptu-timer-display" style="font-weight:600;color:var(--brand);font-size:var(--text-sm)"></span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.selectPublicSpeech = function (id) {
    stopAllAudio();
    state.activeSpeechId = id;
    saveState();
    renderApp();
  };

  window.setSpeechVersionLength = function (len) {
    stopAllAudio();
    state.activeSpeechLength = len;
    saveState();
    renderApp();
  };

  window.setSpeechSupportLevel = function (lvl) {
    stopAllAudio();
    state.activeSpeechSupport = Number(lvl);
    saveState();
    renderApp();
  };

  window.drawRandomImpromptu = function () {
    const total = window.IMPROMPTU_PROMPTS.length;
    let next = Math.floor(Math.random() * total);
    if (next === state.activeImpromptuIdx) next = (next + 1) % total;
    state.activeImpromptuIdx = next;
    saveState();
    renderApp();
    showToast("Đã chọn một câu hỏi ứng biến mới!");
  };

  window.startPrepCountdown = function (seconds) {
    clearInterval(prepTimerInterval);
    clearInterval(speakTimerInterval);
    let rem = seconds;
    const updateEls = txt => {
      const e1 = document.getElementById("public-timer-display");
      const e2 = document.getElementById("impromptu-timer-display");
      if (e1) e1.textContent = txt;
      if (e2) e2.textContent = txt;
    };
    updateEls(`Chuẩn bị: còn ${rem} giây`);
    prepTimerInterval = setInterval(() => {
      rem--;
      if (rem <= 0) {
        clearInterval(prepTimerInterval);
        updateEls("Hết giờ chuẩn bị — mời bạn bắt đầu nói!");
        showToast("Đã hết thời gian chuẩn bị! Mời bạn bắt đầu trình bày.");
      } else {
        updateEls(`Chuẩn bị: còn ${rem} giây`);
      }
    }, 1000);
  };

  window.startSpeakingStopwatch = function () {
    clearInterval(prepTimerInterval);
    clearInterval(speakTimerInterval);
    let sec = 0;
    const updateEls = txt => {
      const e1 = document.getElementById("public-timer-display");
      const e2 = document.getElementById("impromptu-timer-display");
      if (e1) e1.textContent = txt;
      if (e2) e2.textContent = txt;
    };
    updateEls("Đang bấm giờ nói: 00:00");
    speakTimerInterval = setInterval(() => {
      sec++;
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      updateEls(`Thời gian đang nói: ${m}:${s}`);
    }, 1000);
  };

  // ==========================================================================
  // VIEW 8: CẬP NHẬT CHỦ ĐỀ MỚI & THÊM CHỦ ĐỀ CỦA TÔI
  // ==========================================================================
  function renderTrendingView() {
    const categories = [
      "Đời sống và văn hóa",
      "Công nghệ và trí tuệ nhân tạo",
      "Sức khỏe và lối sống",
      "Môi trường và du lịch",
      "Công việc và kỹ năng",
      "Giáo dục và phát triển bản thân",
      "Xã hội và các xu hướng đang được quan tâm"
    ];

    const allTopics = [...state.customTopics, ...window.TRENDING_TOPICS];
    const filtered = state.activeTrendCategory === "all"
      ? allTopics
      : allTopics.filter(t => t.category === state.activeTrendCategory);

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">Cập nhật kiến thức &amp; Xu hướng mới (B1–B2)</h2>
          <p class="section-sub">Luyện đọc và thảo luận các xu hướng đời sống, công nghệ, sức khỏe kèm nguồn tham khảo xác thực — hoặc tự tạo chủ đề riêng.</p>
        </div>
        <div class="flex-row-wrap">
          <button type="button" class="btn btn-primary" onclick="window.fetchLatestTopicsFromNet()">
            Cập nhật chủ đề mới hôm nay
          </button>
          <button type="button" class="btn btn-gold" onclick="document.getElementById('custom-topic-builder').scrollIntoView({behavior:'smooth'})">
            + Thêm chủ đề của tôi
          </button>
        </div>
      </div>

      <div class="card-soft mb-20 flex-row-wrap" style="justify-content:space-between;font-size:var(--text-xs)">
        <span><strong>Trạng thái dữ liệu:</strong> ${escapeHtml(state.lastTrendCheckStatus)}</span>
        <span class="text-muted">Không tự bịa nguồn tham khảo · Luôn dùng được khi ngoại tuyến</span>
      </div>

      <div class="mode-pills mb-24">
        <button type="button" class="mode-pill ${state.activeTrendCategory === "all" ? "active" : ""}"
                onclick="window.setTrendCategory('all')">Tất cả 7 lĩnh vực (${allTopics.length})</button>
        ${categories.map(c => `
          <button type="button" class="mode-pill ${state.activeTrendCategory === c ? "active" : ""}"
                  onclick="window.setTrendCategory('${escapeHtml(c)}')">${escapeHtml(c)}</button>
        `).join("")}
      </div>

      <div class="stack-md mb-30">
        ${filtered.map(item => {
          const isSaved = state.savedItems.some(s => s.id === item.id && s.type === "trend");
          const scene = SCENE_CATALOG[TREND_SCENE_MAP[item.category] || "horizon"];
          return `
            <article class="card">
              <div class="flex-row-wrap mb-12" style="justify-content:space-between">
                <div class="flex-row-wrap">
                  <span class="badge badge-brand">${escapeHtml(item.category)}</span>
                  <span class="badge badge-scene">${scene.shortBadge}</span>
                  <span class="badge badge-accent">${escapeHtml(item.level)}</span>
                </div>
                <div class="flex-row-wrap">
                  <button type="button" class="btn btn-sm btn-primary" onclick="window.speakTrendTopic('${escapeHtml(item.id)}')">Nghe bài</button>
                  <button type="button" class="btn btn-sm btn-secondary" onclick="window.stopLessonAudio()">Dừng</button>
                  <button type="button" class="btn btn-sm ${isSaved ? "btn-gold" : "btn-secondary"}"
                          onclick="window.toggleTrendSavedById('${escapeHtml(item.id)}')">
                    ${isSaved ? "★ Đã lưu" : "☆ Lưu bài"}
                  </button>
                </div>
              </div>

              <h3 class="workspace-title" style="margin-top:4px">${escapeHtml(item.viTitle)}</h3>
              <p class="workspace-subtitle mb-12">${escapeHtml(item.title)} · Cập nhật: ${escapeHtml(item.updatedDate)} · Nguồn: <strong>${escapeHtml(item.sourceName)}</strong></p>

              <div class="card-soft accent-border-gold mb-16">
                <strong>Tóm tắt bối cảnh (Tiếng Việt):</strong> ${escapeHtml(item.viSummary)}
              </div>

              <div class="reading-sheet">
                <div class="reading-sheet-inner">
                  ${item.enContent.map((para, pIdx) => `
                    <div style="margin-bottom:${pIdx < item.enContent.length - 1 ? "18px" : "0"}">
                      <p class="reading-en-body" style="margin-bottom:8px">${escapeHtml(para)}</p>
                      ${state.showTranslation && item.viContent && item.viContent[pIdx] ? `
                        <p class="compact-p text-muted">${escapeHtml(item.viContent[pIdx])}</p>
                      ` : ""}
                    </div>
                  `).join("")}
                </div>
              </div>

              <div class="grid-2">
                <div>
                  <strong style="font-size:var(--text-sm);color:var(--brand)">Từ mới &amp; Cụm từ cần thiết</strong>
                  <ul class="clean-list">
                    ${item.vocab.map(v => `<li><strong>${escapeHtml(v.term)}</strong>: ${escapeHtml(v.meaning)}</li>`).join("")}
                  </ul>
                </div>
                <div>
                  <strong style="font-size:var(--text-sm);color:var(--brand)">Câu hỏi thảo luận</strong>
                  <ol class="clean-list">
                    ${item.discussionQuestions.map(q => `<li>${escapeHtml(q)}</li>`).join("")}
                  </ol>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>

      <!-- Custom Topic Builder -->
      <div id="custom-topic-builder" class="card" style="border:2px solid var(--accent)">
        <span class="badge badge-accent mb-12">TỰ TẠO BÀI LUYỆN CÁ NHÂN (MỤC 8)</span>
        <h3 class="editorial-title" style="margin:4px 0 6px;font-size:1.5rem">Thêm chủ đề của tôi</h3>
        <p class="section-sub mb-20">
          Nhập từ khóa hoặc tình huống bằng tiếng Việt/tiếng Anh → chọn dạng bài và độ dài → xem trước và lưu vào thư viện.
        </p>

        <div class="grid-3 mb-16">
          <div>
            <label style="font-size:var(--text-xs);font-weight:600;display:block;margin-bottom:6px">1. Chủ đề bạn muốn luyện:</label>
            <input type="text" id="custom-topic-keyword" class="input-field" style="width:100%"
                   placeholder="VD: Chăm sóc cây xanh, Du lịch Đà Nẵng..." />
          </div>
          <div>
            <label style="font-size:var(--text-xs);font-weight:600;display:block;margin-bottom:6px">2. Chọn lĩnh vực:</label>
            <select id="custom-topic-cat" class="select-field" style="width:100%">
              ${categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>
          <div class="grid-2" style="gap:10px">
            <div>
              <label style="font-size:var(--text-xs);font-weight:600;display:block;margin-bottom:6px">3. Dạng bài:</label>
              <select id="custom-topic-format" class="select-field" style="width:100%">
                <option value="Đoạn văn & Thảo luận">Đoạn văn &amp; Thảo luận</option>
                <option value="Hội thoại 2 vai">Hội thoại 2 vai</option>
                <option value="Bài thuyết trình ngắn">Bài thuyết trình</option>
              </select>
            </div>
            <div>
              <label style="font-size:var(--text-xs);font-weight:600;display:block;margin-bottom:6px">4. Độ dài:</label>
              <select id="custom-topic-length" class="select-field" style="width:100%">
                <option value="medium">Vừa (B1+)</option>
                <option value="short">Ngắn (B1)</option>
                <option value="long">Dài (B2)</option>
              </select>
            </div>
          </div>
        </div>

        <button type="button" class="btn btn-primary" onclick="window.previewCustomTopic()">
          Tạo bài luyện &amp; Xem trước
        </button>

        <div id="custom-topic-preview-area" class="mt-20"></div>
      </div>
    `;
  }

  window.setTrendCategory = function (cat) {
    state.activeTrendCategory = cat;
    saveState();
    renderApp();
  };

  window.fetchLatestTopicsFromNet = async function () {
    showToast("Đang kiểm tra nguồn chủ đề mới...");
    const isLocalhost = location.hostname === "localhost" || location.hostname === "127.0.0.1";

    // 1. On localhost, try Python RSS server endpoint first (avoids 404 on static hosts)
    if (isLocalhost) {
      try {
        const resp = await fetch("/api/trending", { method: "GET" });
        if (resp.ok) {
          const data = await resp.json();
          if (data && Array.isArray(data.topics) && data.topics.length > 0) {
            data.topics.forEach(t => {
              if (!window.TRENDING_TOPICS.some(existing => existing.id === t.id)) {
                window.TRENDING_TOPICS.unshift(t);
              }
            });
            state.lastTrendCheckStatus = `Đã cập nhật thành công từ máy chủ cục bộ (${data.updatedAt || new Date().toLocaleDateString("vi-VN")}).`;
            saveState();
            renderApp();
            showToast("Đã cập nhật thêm chủ đề mới thành công!");
            return;
          }
        }
      } catch (e) {
        // Fall through to public CORS feed
      }
    }

    // 2. Public CORS-friendly Wikimedia Featured Feed (works on GitHub Pages HTTPS, no API key needed)
    try {
      const now = new Date();
      const yyyy = now.getUTCFullYear();
      const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
      const dd = String(now.getUTCDate()).padStart(2, "0");
      const todayIso = `${yyyy}-${mm}-${dd}`;
      const feedUrl = `https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`;
      const resp = await fetch(feedUrl, { method: "GET" });
      if (resp.ok) {
        const data = await resp.json();
        const added = [];
        if (data && data.tfa && data.tfa.titles && data.tfa.extract) {
          const tfaTitle = data.tfa.titles.normalized || data.tfa.title || "Featured Topic";
          const tfaId = `wiki-tfa-${todayIso}`;
          if (!window.TRENDING_TOPICS.some(existing => existing.id === tfaId)) {
            added.push({
              id: tfaId,
              category: "Đời sống và văn hóa",
              title: tfaTitle,
              viTitle: `[Điểm tin tri thức] ${tfaTitle}`,
              updatedDate: todayIso,
              sourceName: "Wikipedia Featured Article",
              sourceUrl: (data.tfa.content_urls && data.tfa.content_urls.desktop && data.tfa.content_urls.desktop.page) || "https://en.wikipedia.org",
              level: "B2",
              format: "Bài đọc & Thảo luận",
              viSummary: `Chủ đề nổi bật ngày ${todayIso} từ nguồn mở Wikipedia (không qua máy chủ trung gian). Hãy đọc tóm tắt tiếng Anh và tập kể lại ý chính bằng lời của bạn.`,
              enContent: [
                data.tfa.extract,
                "When discussing an informational article like this at an intermediate level, summarize the key idea in two simple sentences and share one question you would like to explore further."
              ],
              viContent: [
                `(Bản gốc tiếng Anh từ nguồn Wikipedia Featured Article — ngày ${todayIso}).`,
                "Khi thảo luận một bài đọc thông tin như thế này, bạn hãy tóm tắt ý chính trong hai câu ngắn gọn và nêu một câu hỏi bạn muốn tìm hiểu thêm."
              ],
              vocab: [
                { term: "key idea", meaning: "ý chính cốt lõi" },
                { term: "summarize", meaning: "tóm tắt lại" },
                { term: "explore further", meaning: "tìm hiểu sâu hơn" }
              ],
              discussionQuestions: [
                `What stood out to you most about "${tfaTitle}"?`,
                "How would you explain this topic in three simple sentences to a friend?",
                "What new word or phrase from this passage would you like to remember?"
              ]
            });
          }
        }

        if (added.length > 0) {
          added.reverse().forEach(t => window.TRENDING_TOPICS.unshift(t));
          state.lastTrendCheckStatus = `Đã cập nhật trực tuyến thành công từ nguồn Wikipedia (${todayIso}).`;
          saveState();
          renderApp();
          showToast("Đã cập nhật thêm chủ đề mới trực tuyến!");
          return;
        }
      }
    } catch (e) {
      // Offline or blocked CORS
    }

    state.lastTrendCheckStatus =
      "Chưa kết nối được dịch vụ tin tức trực tuyến (hoặc đang mở ngoại tuyến). Đang hiển thị thư viện xác thực cập nhật gần nhất ngày 16/11/2026.";
    saveState();
    renderApp();
    showToast("Đang dùng thư viện chủ đề xác thực có sẵn (Cập nhật: 16/11/2026).");
  };

  window.previewCustomTopic = function () {
    const kwInput = document.getElementById("custom-topic-keyword");
    const cat = document.getElementById("custom-topic-cat")?.value || "Đời sống và văn hóa";
    const fmt = document.getElementById("custom-topic-format")?.value || "Đoạn văn & Thảo luận";
    const len = document.getElementById("custom-topic-length")?.value || "medium";
    const rawKw = (kwInput?.value || "").trim();

    if (!rawKw) {
      showToast("Vui lòng nhập từ khóa hoặc mô tả chủ đề bạn muốn tạo!");
      if (kwInput) kwInput.focus();
      return;
    }

    const generated = buildCustomTopicLesson(rawKw, cat, fmt, len);
    window._lastPreviewCustomTopic = generated;

    const previewEl = document.getElementById("custom-topic-preview-area");
    if (!previewEl) return;

    previewEl.innerHTML = `
      <div class="card" style="border:2px solid var(--brand)">
        <div class="flex-row-wrap mb-12" style="justify-content:space-between">
          <span class="badge badge-brand">BẢN XEM TRƯỚC · ${escapeHtml(generated.format)} (${escapeHtml(generated.level)})</span>
          <div class="flex-row-wrap">
            <button type="button" class="btn btn-sm btn-primary" onclick="window.savePreviewedCustomTopic()">Lưu chủ đề này</button>
            <button type="button" class="btn btn-sm btn-secondary" onclick="window.speakPreviewCustomTopic()">Nghe thử</button>
          </div>
        </div>
        <h4 class="lesson-card-title" style="margin-top:0">${escapeHtml(generated.viTitle)}</h4>
        <p class="compact-p text-muted mb-12">${escapeHtml(generated.viSummary)}</p>
        <div class="reading-sheet" style="margin-bottom:0">
          <div class="reading-sheet-inner">
            ${generated.enContent.map((p, i) => `
              <p class="reading-en-body" style="margin-bottom:6px">${escapeHtml(p)}</p>
              <p class="compact-p text-muted mb-12">${escapeHtml(generated.viContent[i] || "")}</p>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  };

  function buildCustomTopicLesson(rawKw, category, format, length) {
    const today = new Date().toISOString().slice(0, 10);
    const level = length === "short" ? "B1" : length === "long" ? "B2" : "B1+";

    const enParagraphs = [
      `When we talk about "${rawKw}" in everyday life and work, many people realize it is a topic that connects directly to our habits and personal growth. Being able to express our thoughts about "${rawKw}" clearly in English allows us to share practical experiences with friends and international colleagues.`,
      `From my perspective, the most important aspect of "${rawKw}" is focusing on consistency and real-world value rather than perfection. For example, when I first started paying attention to this area, I took small steps every week, asked experienced people for advice, and gradually built a routine that worked for me.`,
      length === "short"
        ? `In short, approaching "${rawKw}" with an open mind makes every conversation more meaningful and rewarding.`
        : `Looking ahead, as our lifestyle and workplace continue to evolve, learning how to discuss "${rawKw}" thoughtfully helps us stay adaptable, confident, and open to new perspectives.`
    ];

    const viParagraphs = [
      `Khi trò chuyện về chủ đề "${rawKw}" trong đời sống và công việc hằng ngày, nhiều người nhận ra đây là nội dung gắn liền trực tiếp với thói quen và sự phát triển cá nhân. Việc diễn đạt rõ ràng suy nghĩ về "${rawKw}" bằng tiếng Anh giúp chúng ta chia sẻ trải nghiệm thực tế với bạn bè và đồng nghiệp quốc tế.`,
      `Từ góc nhìn của tôi, khía cạnh quan trọng nhất của "${rawKw}" là tập trung vào sự đều đặn và giá trị thực tế thay vì cầu toàn. Chẳng hạn, khi mới bắt đầu quan tâm đến lĩnh vực này, tôi đã thực hiện từng bước nhỏ mỗi tuần, học hỏi từ người có kinh nghiệm và dần xây dựng thói quen phù hợp với mình.`,
      length === "short"
        ? `Tóm lại, tiếp cận "${rawKw}" với tâm thế cởi mở sẽ giúp mỗi cuộc trò chuyện trở nên ý nghĩa hơn.`
        : `Nhìn về phía trước, khi lối sống và môi trường làm việc tiếp tục thay đổi, việc rèn cách thảo luận sâu sắc về "${rawKw}" giúp chúng ta luôn linh hoạt, tự tin và sẵn sàng đón nhận góc nhìn mới.`
    ];

    return {
      id: "custom-" + Date.now(),
      category,
      title: `Personal Topic Practice: ${rawKw}`,
      viTitle: `Chủ đề cá nhân: ${rawKw}`,
      updatedDate: today,
      sourceName: "Chủ đề do người học tự tạo",
      sourceUrl: "#",
      level,
      format,
      viSummary: `Bài luyện tập tiếng Anh trình độ ${level} được cá nhân hóa theo chủ đề "${rawKw}" (${format}).`,
      enContent: enParagraphs,
      viContent: viParagraphs,
      vocab: [
        { term: "connect directly to", meaning: "gắn liền trực tiếp với" },
        { term: "real-world value", meaning: "giá trị thực tiễn trong đời sống" },
        { term: "take small steps", meaning: "thực hiện từng bước nhỏ" },
        { term: "stay adaptable", meaning: "giữ sự linh hoạt, thích ứng" }
      ],
      discussionQuestions: [
        `Why is "${rawKw}" an important or interesting topic for you personally?`,
        `Can you share one specific example or story from your life related to "${rawKw}"?`,
        `What advice would you give to a friend who wants to learn more about "${rawKw}"?`
      ]
    };
  }

  window.savePreviewedCustomTopic = function () {
    const topic = window._lastPreviewCustomTopic;
    if (!topic) return;
    state.customTopics.unshift(topic);
    state.savedItems.unshift({
      id: topic.id,
      type: "trend",
      title: topic.viTitle,
      level: topic.level,
      savedAt: new Date().toLocaleDateString("vi-VN")
    });
    markStudyActivity(topic.viTitle);
    saveState();
    window._lastPreviewCustomTopic = null;
    showToast("Đã lưu chủ đề cá nhân vào Chủ đề mới & Bài đã lưu!");
    renderApp();
  };

  // ==========================================================================
  // VIEW 10: THƯ VIỆN CÁ NHÂN & THEO DÕI TIẾN ĐỘ (NO SCORES / NO RANKINGS)
  // ==========================================================================
  function renderLibraryView() {
    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">Thư viện cá nhân &amp; Theo dõi quá trình học</h2>
          <p class="section-sub">Ghi nhận nhẹ nhàng số bài đã hoàn thành, chủ đề đã luyện và bài đã lưu. Không chấm điểm, không xếp hạng gây áp lực.</p>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="window.resetPersonalProgress()">
          Xóa dữ liệu học cá nhân trên thiết bị
        </button>
      </div>

      <div class="grid-4 mb-24">
        <div class="metric-card">
          <div class="metric-value">${state.completedLessons.length} / 20</div>
          <div class="metric-label">Bài nền tảng đã hoàn thành</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${state.savedItems.length}</div>
          <div class="metric-label">Bài học &amp; Chủ đề đã lưu</div>
        </div>
        <div class="metric-card">
          <div class="metric-value metric-value-accent">${Object.keys(state.difficultLines).length}</div>
          <div class="metric-label">Câu khó đã đánh dấu</div>
        </div>
        <div class="metric-card">
          <div class="metric-value" style="font-size:1.4rem">${escapeHtml(state.lastStudyDate || "Hôm nay")}</div>
          <div class="metric-label">Ngày học gần nhất</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="editorial-title" style="margin:0 0 14px;font-size:1.25rem">Danh sách bài đã lưu (${state.savedItems.length})</h3>
          ${state.savedItems.length === 0 ? `
            <p class="text-muted compact-p">Bạn chưa lưu bài nào. Hãy bấm nút <strong>"☆ Lưu bài"</strong> ở bất kỳ bài hội thoại, đoạn mô tả hoặc bài thuyết trình nào để mở lại nhanh tại đây.</p>
          ` : `
            <div class="dialogue-list">
              ${state.savedItems.map((item, idx) => `
                <div class="feedback-item flex-row-wrap" style="justify-content:space-between">
                  <div>
                    <strong>${escapeHtml(item.title)}</strong>
                    <span class="text-muted" style="font-size:var(--text-xs)">Cấp độ ${escapeHtml(item.level || "B1–B2")} · Lưu ngày ${escapeHtml(item.savedAt || "")}</span>
                  </div>
                  <div class="flex-row-wrap">
                    <button type="button" class="btn btn-sm btn-primary" onclick="window.openSavedItemByIndex(${idx})">Mở bài</button>
                    <button type="button" class="btn btn-sm btn-secondary" onclick="window.removeSavedItemByIndex(${idx})">Bỏ lưu</button>
                  </div>
                </div>
              `).join("")}
            </div>
          `}
        </div>

        <div class="card">
          <h3 class="editorial-title" style="margin:0 0 14px;font-size:1.25rem">Lịch sử chủ đề đã luyện tập</h3>
          ${state.practicedTopics.length === 0 ? `
            <p class="text-muted compact-p mb-16">Các chủ đề bạn nghe hoặc ghi âm sẽ được ghi nhận tự động tại đây.</p>
          ` : `
            <ul class="clean-list mb-16">
              ${state.practicedTopics.map(t => `<li>${escapeHtml(t)}</li>`).join("")}
            </ul>
          `}
          <h4 style="margin:14px 0 8px;color:var(--brand)">Các bài nền tảng đã hoàn thành (${state.completedLessons.length})</h4>
          <div class="flex-row-wrap">
            ${state.completedLessons.map(id => `
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.openFoundationLesson(${id})">Bài ${id} ✓</button>
            `).join("") || `<span class="text-muted" style="font-size:var(--text-xs)">Chưa có bài đánh dấu hoàn thành.</span>`}
          </div>
        </div>
      </div>
    `;
  }

  window.openSavedItemByIndex = function (idx) {
    const item = state.savedItems[idx];
    if (!item) return;
    if (item.type === "lesson") {
      window.openFoundationLesson(Number(item.id));
    } else if (item.type === "desc") {
      state.activeDescId = item.id;
      state.activeDescFilter = "all";
      window.switchTab("descriptive");
    } else if (item.type === "speech") {
      state.activeSpeechId = item.id;
      window.switchTab("publicSpeaking");
    } else {
      state.activeTrendCategory = "all";
      window.switchTab("trending");
    }
  };

  window.removeSavedItemByIndex = function (idx) {
    if (!state.savedItems[idx]) return;
    state.savedItems.splice(idx, 1);
    saveState();
    renderApp();
    showToast("Đã bỏ lưu khỏi thư viện cá nhân.");
  };

  window.resetPersonalProgress = function () {
    if (!confirm("Bạn có chắc chắn muốn xóa toàn bộ dữ liệu tiến độ, bài đã lưu và chủ đề tự tạo trên thiết bị này không?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    state = { ...defaultState, firstVisitDone: true };
    saveState();
    applyComfortPreferences();
    renderApp();
    showToast("Đã xóa toàn bộ dữ liệu học cá nhân trên thiết bị.");
  };

  // ==========================================================================
  // MODALS (GUIDE & MULTI-DEVICE INSTALL)
  // ==========================================================================
  function detectDeviceEnvironment() {
    const ua = navigator.userAgent || "";
    const isStandalone =
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
    const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || isIPadOS;
    const isAndroid = /Android/i.test(ua);
    const isWindows = /Windows/i.test(ua);
    const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIPadOS;

    if (isStandalone) {
      return {
        label: "Đang chạy ở chế độ Ứng dụng độc lập (Standalone)",
        advice: "Tuyệt vời! Bạn đã cài đặt và đang mở ứng dụng trong cửa sổ riêng biệt. Bạn có thể học ngoại tuyến ngay cả khi mất mạng."
      };
    }
    if (isIOS) {
      return {
        label: "Thiết bị nhận diện: iPhone / iPad (iOS / iPadOS)",
        advice: "Hãy mở bằng Safari → bấm nút Chia sẻ (Share) → chọn Thêm vào Màn hình chính (Add to Home Screen) → bấm Thêm (Add)."
      };
    }
    if (isAndroid) {
      return {
        label: "Thiết bị nhận diện: Điện thoại / Máy tính bảng Android",
        advice: "Bấm nút Cài đặt ứng dụng bên dưới (nếu hiện sẵn) hoặc chạm menu 3 chấm (⋮) trên Chrome → chọn Cài đặt ứng dụng / Thêm vào màn hình chính."
      };
    }
    if (isWindows) {
      return {
        label: "Thiết bị nhận diện: Laptop / PC Windows",
        advice: "Mở bằng Edge/Chrome → bấm nút Cài đặt ứng dụng bên dưới hoặc biểu tượng Install App ở thanh địa chỉ. Ngoài ra, có thể dùng tệp Tao_Shortcut_Desktop.bat trong thư mục máy tính."
      };
    }
    if (isMac) {
      return {
        label: "Thiết bị nhận diện: MacBook / iMac (macOS)",
        advice: "Trên Safari (macOS Sonoma+): File → Add to Dock... | Trên Chrome/Edge: bấm biểu tượng Install trên thanh địa chỉ."
      };
    }
    return {
      label: "Thiết bị nhận diện: Máy tính / Thiết bị web khác",
      advice: "Mở trực tiếp đường dẫn HTTPS phía dưới trên trình duyệt bất kỳ hoặc quét mã QR để đưa app sang điện thoại."
    };
  }

  function updateInstallModalUI() {
    const banner = document.getElementById("detected-device-banner");
    const env = detectDeviceEnvironment();
    if (banner) {
      banner.innerHTML = `<strong>${escapeHtml(env.label)}</strong><br />${escapeHtml(env.advice)}`;
    }
    const installBtn = document.getElementById("pwa-install-btn");
    if (installBtn) {
      const isStandalone =
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
      if (isStandalone) {
        installBtn.textContent = "✅ Đang mở ở chế độ Ứng dụng độc lập";
      } else if (deferredPrompt) {
        installBtn.textContent = "📲 Cài đặt ứng dụng ngay trên thiết bị này";
      } else {
        installBtn.textContent = "📲 Xem / Kích hoạt cài đặt trên thiết bị này";
      }
    }
    const urlText = document.getElementById("public-app-url-text");
    if (urlText) urlText.textContent = PUBLIC_APP_URL;
  }

  window.copyAppPublicLink = async function () {
    try {
      await navigator.clipboard.writeText(PUBLIC_APP_URL);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = PUBLIC_APP_URL;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    showToast("Đã sao chép đường dẫn ứng dụng để gửi sang thiết bị khác!");
  };

  window.openGuideModal = function () {
    const modal = document.getElementById("guide-modal");
    if (modal) modal.classList.remove("hidden");
  };

  window.closeGuideModal = function () {
    state.firstVisitDone = true;
    saveState();
    const modal = document.getElementById("guide-modal");
    if (modal) modal.classList.add("hidden");
  };

  window.openInstallModal = function () {
    updateInstallModalUI();
    const modal = document.getElementById("install-modal");
    if (modal) modal.classList.remove("hidden");
  };

  window.closeInstallModal = function () {
    const modal = document.getElementById("install-modal");
    if (modal) modal.classList.add("hidden");
  };

  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallModalUI();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    updateInstallModalUI();
    showToast("🎉 Đã cài đặt ứng dụng thành công lên thiết bị của bạn!");
  });

  window.triggerNativePwaInstall = async function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        showToast("Đã gửi yêu cầu cài đặt ứng dụng!");
      }
      deferredPrompt = null;
      updateInstallModalUI();
    } else {
      const env = detectDeviceEnvironment();
      showToast(env.advice);
    }
  };

  // ==========================================================================
  // MAIN RENDER ENTRY
  // ==========================================================================
  function renderApp() {
    document.querySelectorAll(".nav-btn, .mobile-nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === state.currentTab);
    });

    const savedBadge = document.getElementById("nav-saved-count");
    if (savedBadge) savedBadge.textContent = state.savedItems.length;

    const mainEl = document.getElementById("app-main-view");
    if (!mainEl) return;

    if (state.currentTab === "today") {
      mainEl.innerHTML = renderTodayView();
    } else if (state.currentTab === "lessons") {
      mainEl.innerHTML = renderLessonsCatalogView();
    } else if (state.currentTab === "conversation") {
      mainEl.innerHTML = renderConversationFocusView();
    } else if (state.currentTab === "descriptive") {
      mainEl.innerHTML = renderDescriptiveView();
    } else if (state.currentTab === "publicSpeaking") {
      mainEl.innerHTML = renderPublicSpeakingView();
    } else if (state.currentTab === "trending") {
      mainEl.innerHTML = renderTrendingView();
    } else if (state.currentTab === "library") {
      mainEl.innerHTML = renderLibraryView();
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    // Support PWA manifest shortcut hashes (e.g., #lessons, #conversation, #publicSpeaking)
    const validTabs = ["today", "lessons", "conversation", "descriptive", "publicSpeaking", "trending", "library"];
    const hashTab = (location.hash || "").replace(/^#/, "");
    if (validTabs.includes(hashTab)) {
      state.currentTab = hashTab;
    }

    applyComfortPreferences();
    if (synth && synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = () => synth.getVoices();
    }
    renderApp();
    updateInstallModalUI();
    if (!state.firstVisitDone) {
      window.openGuideModal();
    }
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  });
})();
