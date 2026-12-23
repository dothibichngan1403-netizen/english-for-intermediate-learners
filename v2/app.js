// ============================================================================
// ENGLISH FOR INTERMEDIATE LEARNERS (B1–B2) — MAIN APPLICATION LOGIC
// Contemporary Editorial Brand (Fraunces + Inter) · Vision Comfort · Context Scenes
// ============================================================================

(function () {
  const STORAGE_KEY = "efil_b1b2_state_v2_quan";
  const PUBLIC_APP_URL = "https://dothibichngan1403-netizen.github.io/english-for-intermediate-learners/v2/";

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
          <span class="badge badge-brand">Nhận xét luyện nói từ Huỳnh Lê Hoàng Quân (Không chấm điểm)</span>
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
          <img src="data:image/jpeg;base64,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" alt="Huỳnh Lê Hoàng Quân" class="coach-photo" />
          <div>
            <div class="coach-name">Huỳnh Lê Hoàng Quân</div>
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
