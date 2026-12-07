const programs = [
  { slug: "api-570", code: "570", organization: "API · American Petroleum Institute", title: "API 570", subtitle: "Piping Inspector", category: "API", level: "Career credential", description: "Independent preparation covering in-service piping inspection, condition assessment, repair, and documentation." },
  { slug: "api-1169", code: "1169", organization: "API · American Petroleum Institute", title: "API 1169", subtitle: "Pipeline Construction Inspector", category: "API", level: "Career credential", description: "Independent preparation covering pipeline construction quality, safety, inspection records, and field coordination." },
  { slug: "api-510", code: "510", organization: "API · American Petroleum Institute", title: "API 510", subtitle: "Pressure Vessel Inspector", category: "API", level: "Career credential", description: "Independent preparation covering pressure-vessel inspection planning, findings, records, and safe work." },
  { slug: "api-653", code: "653", organization: "API · American Petroleum Institute", title: "API 653", subtitle: "Aboveground Storage Tank Inspector", category: "API", level: "Career credential", description: "Independent preparation covering tank condition reviews, inspection records, and repair quality." },
  { slug: "api-580", code: "580", organization: "API · American Petroleum Institute", title: "API 580", subtitle: "Risk-Based Inspection", category: "API", level: "Career credential", description: "Independent preparation covering risk concepts, inspection prioritization, and reassessment." },
  { slug: "api-571", code: "571", organization: "API · American Petroleum Institute", title: "API 571", subtitle: "Damage Mechanisms", category: "API", level: "Career credential", description: "Independent preparation covering process conditions, credible damage, and evidence-based evaluation." },
  { slug: "api-577", code: "577", organization: "API · American Petroleum Institute", title: "API 577", subtitle: "Welding Inspection and Metallurgy", category: "API", level: "Career credential", description: "Independent preparation covering welding documents, inspection coordination, and quality records." },
  { slug: "api-936", code: "936", organization: "API · American Petroleum Institute", title: "API 936", subtitle: "Refractory Personnel", category: "API", level: "Career credential", description: "Independent preparation covering refractory materials, installation quality, dry-out, and documentation." },
  { slug: "api-1184", code: "1184", organization: "API · American Petroleum Institute", title: "API 1184", subtitle: "Pipeline Facility Construction Inspector", category: "API", level: "Career credential", description: "Independent preparation covering facility construction verification, quality planning, and turnover records." },
  { slug: "ampp-cip1", code: "CIP1", organization: "AMPP · NACE/SSPC heritage", title: "AMPP CIP Level 1", subtitle: "Coating Inspector", category: "AMPP", level: "Level 1", description: "Independent preparation covering surface preparation, environmental checks, and coating application basics." },
  { slug: "ampp-cip2", code: "CIP2", organization: "AMPP · NACE/SSPC heritage", title: "AMPP CIP Level 2", subtitle: "Certified Coating Inspector", category: "AMPP", level: "Level 2", description: "Independent preparation covering inspection instruments, coating tests, and quality records." },
  { slug: "ampp-cip3", code: "CIP3", organization: "AMPP · NACE/SSPC heritage", title: "AMPP CIP Level 3", subtitle: "Senior Certified Coating Inspector", category: "AMPP", level: "Level 3", description: "Independent preparation covering inspection planning, complex projects, and evidence-based reporting." },
  { slug: "ampp-cp1", code: "CP1", organization: "AMPP · NACE heritage", title: "AMPP CP 1", subtitle: "Cathodic Protection Tester", category: "AMPP", level: "Tester", description: "Independent preparation covering safe field measurements, reference electrodes, and traceable records." },
  { slug: "ampp-cp2", code: "CP2", organization: "AMPP · NACE heritage", title: "AMPP CP 2", subtitle: "Cathodic Protection Technician", category: "AMPP", level: "Technician", description: "Independent preparation covering monitoring, instrument checks, and systematic troubleshooting." },
  { slug: "ampp-cp3", code: "CP3", organization: "AMPP · NACE heritage", title: "AMPP CP 3", subtitle: "Cathodic Protection Technologist", category: "AMPP", level: "Technologist", description: "Independent preparation covering system evaluation, monitoring strategies, and technical documentation." },
  { slug: "nccer-pipefitting", code: "PFT", organization: "NCCER · Construction Education", title: "NCCER Pipefitting", subtitle: "Pipefitting Fundamentals", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering piping drawings, measurements, components, and safe assembly." },
  { slug: "nccer-welding", code: "WELD", organization: "NCCER · Construction Education", title: "NCCER Welding", subtitle: "Welding Fundamentals", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering welding procedures, work-area safety, and quality basics." },
  { slug: "nccer-electrical", code: "ELEC", organization: "NCCER · Construction Education", title: "NCCER Electrical", subtitle: "Electrical Fundamentals", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering energy control, measurement tools, and electrical drawings." },
  { slug: "nccer-millwright", code: "MILL", organization: "NCCER · Construction Education", title: "NCCER Millwright", subtitle: "Industrial Maintenance", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering precision measurement, alignment, bearings, and maintenance." },
  { slug: "nccer-rigging", code: "RIG", organization: "NCCER · Construction Education", title: "NCCER Rigging", subtitle: "Rigging Fundamentals", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering lift planning, equipment checks, and clear communication." },
  { slug: "nccer-instrumentation", code: "INST", organization: "NCCER · Construction Education", title: "NCCER Instrumentation", subtitle: "Instrumentation Fundamentals", category: "NCCER", level: "Trade preparation", description: "Independent trade preparation covering instrument signals, calibration records, and loop troubleshooting." }
];

const studyContent = window.ONGPREP_STUDY_CONTENT;
const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#program-search");
const accountDialog = document.querySelector("#account-dialog");
const programDialog = document.querySelector("#program-dialog");
const activityDialog = document.querySelector("#activity-dialog");
const toast = document.querySelector("#toast");
const mobileMenu = document.querySelector(".mobile-menu");
const accountForm = document.querySelector("#account-form");
const accountSubmit = document.querySelector("#account-submit");
const authEmail = document.querySelector("#auth-email");
const authPassword = document.querySelector("#auth-password");
const authName = document.querySelector("#auth-name");
const demoLearnerName = document.querySelector("#learner-name");
const authModeToggle = document.querySelector("#auth-mode-toggle");
const supabaseConfig = window.ONGPREP_CONFIG || {};
const hasSupabaseCredentials = Boolean(supabaseConfig.supabaseUrl && supabaseConfig.supabaseAnonKey);
let supabaseClient = null;
let authSetupError = "";
let activeFilter = "All";
let toastTimeout;
let learnerName = "";
let practiceCount = 0;
let learningList = [];
let currentUserId = null;
let authMode = "signin";
let pendingPurchaseSlug = "";
let practiceQueue = [];
let practiceIndex = 0;
let practiceCorrect = 0;
let practiceIsExam = false;
let practiceCourseCode = null;
let flashcardFlipped = false;
let reviewQueue = [];
let reviewIndex = 0;
let selectedGuideIndex = 0;
const completedPlanDays = new Set();
const planSteps = [
  ["Set your baseline", "Try a short question set and note the topics you want to strengthen."],
  ["Build the foundation", "Review key terms, job context, and the trusted references for your track."],
  ["Practice retrieval", "Work through a few questions before checking your notes."],
  ["Review a field method", "Study the tools, measurements, and documentation used in your subject."],
  ["Revisit missed ideas", "Use spaced-review cards and explain difficult concepts in your own words."],
  ["Take a practice exam", "Complete a mixed question session and review every explanation."],
  ["Reflect and plan next", "List your strongest topics, open questions, and next study sessions."]
];

if (hasSupabaseCredentials) {
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    authSetupError = "Supabase settings are present, but the Supabase client library did not load. Check your connection and refresh.";
    console.error(authSetupError);
  } else {
    try {
      supabaseClient = window.supabase.createClient(
        supabaseConfig.supabaseUrl,
        supabaseConfig.supabaseAnonKey,
        { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } }
      );
    } catch (error) {
      authSetupError = `Supabase configuration could not be initialized: ${error.message}`;
      console.error(authSetupError);
    }
  }
}

function safeText(value) {
  const element = document.createElement("span");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function questionCount(courseCode) {
  return studyContent.questions.filter((question) => question.courseCode === courseCode).length;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 4200);
}

function setAuthMessage(message, isError = false) {
  const status = document.querySelector("#auth-message");
  status.textContent = message;
  status.classList.toggle("auth-message-error", isError);
}

function renderPrograms() {
  const query = searchInput.value.trim().toLowerCase();
  const matches = programs.filter((program) => {
    const matchesCategory = activeFilter === "All" || program.category === activeFilter;
    const matchesQuery = `${program.title} ${program.subtitle} ${program.category} ${program.organization} ${program.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if (!matches.length) {
    productGrid.innerHTML = '<div class="empty-state">No programs match that search. Try another certification or category.</div>';
    return;
  }

  productGrid.innerHTML = matches.map((program) => {
    const markClass = program.category === "AMPP" ? "mark-ampp" : program.category === "NCCER" ? "mark-nccer" : "";
    return `
      <article class="product-card">
        <div class="product-top">
          <span class="product-mark ${markClass}">${safeText(program.code)}</span>
          <span class="level-tag">${safeText(program.level)}</span>
        </div>
        <div class="product-organization">${safeText(program.organization)}</div>
        <h3>${safeText(program.title)} <span class="product-subtitle">· ${safeText(program.subtitle)}</span></h3>
        <p class="product-description">${safeText(program.description)}</p>
        <div class="product-bottom">
          <div class="product-meta"><span>${questionCount(program.code)} sample questions</span><span>One-time access planned</span></div>
          <button class="product-link" data-program="${safeText(program.code)}" aria-label="View ${safeText(program.title)} prep track">Explore <span aria-hidden="true">↗</span></button>
        </div>
      </article>
    `;
  }).join("");
}

function showCatalog() {
  mobileMenu.setAttribute("aria-expanded", "false");
  document.querySelector(".site-header").classList.remove("menu-open");
  document.querySelector("#learner-dashboard").hidden = true;
  document.querySelector("main").hidden = false;
  document.querySelector(".site-footer").hidden = false;
  document.querySelector(".site-header").hidden = false;
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
}

function renderDashboard() {
  document.querySelector("#dashboard-user-name").textContent = learnerName;
  document.querySelector("#greeting-name").textContent = learnerName;
  document.querySelector("#dashboard-avatar").textContent = learnerName.charAt(0).toUpperCase();
  document.querySelector("#dashboard-question-count").textContent = practiceCount;
  document.querySelector("#dashboard-program-count").textContent = learningList.length;
  document.querySelector("#dashboard-exit").textContent = supabaseClient && currentUserId ? "Sign out" : "Back to site";
  document.querySelector("#dashboard-disclaimer").textContent = supabaseClient && currentUserId
    ? "Account connected. Enrollments are read from Supabase; sample study materials are illustrative and course progress is not saved yet."
    : "Demo learner dashboard. Activity is not saved; account and payment setup is not connected in this preview.";
  const list = document.querySelector("#dashboard-programs");

  if (!learningList.length) {
    const isAuthenticated = Boolean(supabaseClient && currentUserId);
    list.innerHTML = `
      <div class="dashboard-empty">
        <span class="empty-course-icon">✳</span>
        <strong>${isAuthenticated ? "Your library is ready when you are." : "Your next chapter starts here."}</strong>
        <p>${isAuthenticated ? "Programs you purchase will appear here after Stripe confirms payment." : "Explore the catalog and try a sample prep track."}</p>
        <button class="button button-dark" id="dashboard-empty-browse">Explore programs <span aria-hidden="true">→</span></button>
      </div>
    `;
    document.querySelector("#dashboard-empty-browse").addEventListener("click", showCatalog);
    return;
  }

  list.innerHTML = learningList.map((program) => `
    <article class="dashboard-course">
      <span class="product-mark">${safeText(program.code)}</span>
      <div><span class="dashboard-course-org">${safeText(program.category)} · PREP TRACK</span><strong>${safeText(program.title)} · ${safeText(program.subtitle)}</strong><small>${questionCount(program.code)} original sample questions available</small></div>
      <button class="course-practice-button" data-course-practice="${safeText(program.code)}">Practice</button>
    </article>
  `).join("");
}

function showDashboard() {
  mobileMenu.setAttribute("aria-expanded", "false");
  document.querySelector(".site-header").classList.remove("menu-open");
  document.querySelector("main").hidden = true;
  document.querySelector(".site-footer").hidden = true;
  document.querySelector(".site-header").hidden = true;
  document.querySelector("#learner-dashboard").hidden = false;
  renderDashboard();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openAccountDialog() {
  accountForm.reset();
  setAuthMessage("");
  authMode = "signin";
  updateAccountDialog();
  accountDialog.showModal();
}

function updateAccountDialog() {
  const demoFields = document.querySelector("#demo-auth-fields");
  const authFields = document.querySelector("#supabase-auth-fields");
  const authIntro = document.querySelector("#account-intro");
  const authDisclaimer = document.querySelector("#account-disclaimer");
  const authNameField = document.querySelector("#auth-name-field");
  const isConfigured = Boolean(supabaseClient);
  const isSignup = authMode === "signup";
  const isRecovery = authMode === "recovery";

  demoFields.hidden = isConfigured || hasSupabaseCredentials;
  authFields.hidden = !isConfigured;
  authNameField.hidden = !isConfigured || !isSignup;
  demoLearnerName.required = !hasSupabaseCredentials;
  authEmail.required = isConfigured && !isRecovery;
  authEmail.disabled = isRecovery;
  authPassword.required = isConfigured;
  authName.required = isConfigured && isSignup;
  authPassword.autocomplete = isSignup || isRecovery ? "new-password" : "current-password";
  document.querySelector("#auth-password-label").textContent = isRecovery ? "New password" : "Password";
  document.querySelector("#auth-mode-toggle").textContent = isSignup ? "Already have an account? Sign in" : "Create an account";
  document.querySelector("#auth-mode-toggle").hidden = isRecovery;
  document.querySelector("#auth-reset-password").hidden = isSignup || isRecovery;
  accountSubmit.disabled = Boolean(hasSupabaseCredentials && !supabaseClient);

  if (authSetupError) {
    authIntro.textContent = "The account connection needs attention before sign-in can be enabled.";
    authDisclaimer.textContent = authSetupError;
    setAuthMessage(authSetupError, true);
    return;
  }

  if (isConfigured) {
    if (isRecovery) {
      authIntro.textContent = "Choose a new password for your ONGPrep account.";
      authDisclaimer.textContent = "Use a unique password and keep it private.";
      accountSubmit.innerHTML = "Update password <span aria-hidden=\"true\">→</span>";
      return;
    }
    authIntro.textContent = authMode === "signup"
      ? "Create your ONGPrep account. If email confirmation is enabled, verify your address before signing in."
      : "Sign in with your ONGPrep email and password.";
    authDisclaimer.textContent = "Authentication is handled by Supabase. Never share your password with ONGPrep support.";
    accountSubmit.innerHTML = authMode === "signup" ? "Create account <span aria-hidden=\"true\">→</span>" : "Log in <span aria-hidden=\"true\">→</span>";
    return;
  }

  authIntro.textContent = "Supabase is not connected yet. Use a local preview name to explore the prototype.";
  authDisclaimer.textContent = "Preview only. No account or password is collected or stored.";
  accountSubmit.innerHTML = "Preview my dashboard <span aria-hidden=\"true\">→</span>";
}

function openProgram(code) {
  const program = programs.find((item) => item.code === code);
  if (!program) return;

  const markClass = program.category === "AMPP" ? "mark-ampp" : program.category === "NCCER" ? "mark-nccer" : "";
  const demoButton = supabaseClient ? "" : `<button class="button button-quiet button-large" data-add-program="${safeText(program.code)}">Add to preview list <span aria-hidden="true">→</span></button>`;
  document.querySelector("#program-dialog-content").innerHTML = `
    <span class="product-mark dialog-mark ${markClass}">${safeText(program.code)}</span>
    <div class="eyebrow"><span class="eyebrow-line"></span> ${safeText(program.category)} PREP TRACK</div>
    <h2 id="program-dialog-title">${safeText(program.title)}<br>${safeText(program.subtitle)}</h2>
    <p>${safeText(program.description)} The current preview includes original sample questions, review cards, topic guides, and a flexible study plan.</p>
    <ul class="program-includes">
      <li><span>✓</span> ${questionCount(program.code)} original sample practice questions with explanations</li>
      <li><span>✓</span> Shared spaced-review cards and concise topic guides</li>
      <li><span>✓</span> A flexible seven-day study plan</li>
      <li><span>✓</span> One-time course access is planned; no subscription</li>
    </ul>
    <div class="program-dialog-actions">
      <button class="button button-dark button-large" data-course-practice="${safeText(program.code)}">Try sample questions <span aria-hidden="true">→</span></button>
      <button class="button button-quiet button-large" data-purchase-program="${safeText(program.slug)}">Purchase one-time access</button>
      ${demoButton}
    </div>
    <p class="program-purchase-note">Checkout is not live until a Stripe price and Supabase function are configured. These are independent study previews, not official exam questions or complete courses.</p>
  `;
  programDialog.showModal();
}

async function loadPurchases() {
  if (!supabaseClient || !currentUserId) return;
  learningList = [];
  const { data, error } = await supabaseClient
    .from("course_enrollments")
    .select("course_slug, purchased_at")
    .order("purchased_at", { ascending: false });

  if (error) {
    console.error("Could not load course enrollments:", error);
    showToast(`Could not load your course library: ${error.message}`);
    return;
  }

  learningList = (data || [])
    .map((enrollment) => programs.find((program) => program.slug === enrollment.course_slug))
    .filter(Boolean);
}

async function handleAuthSession(session) {
  if (!session) {
    if (currentUserId) {
      currentUserId = null;
      learnerName = "";
      learningList = [];
      showCatalog();
    }
    return;
  }

  const user = session.user;
  currentUserId = user.id;
  const fullName = user.user_metadata && user.user_metadata.full_name;
  learnerName = fullName || (user.email ? user.email.split("@")[0] : "Learner");
  if (accountDialog.open) accountDialog.close();
  await loadPurchases();
  showDashboard();

  if (pendingPurchaseSlug) {
    const slug = pendingPurchaseSlug;
    pendingPurchaseSlug = "";
    await startCheckout(slug);
  }
}

async function startCheckout(courseSlug) {
  if (!supabaseClient) {
    showToast("Checkout setup is pending. Connect Supabase and configure the Stripe course price before taking payments.");
    return;
  }
  if (learningList.some((program) => program.slug === courseSlug)) {
    showToast("This course is already in your library.");
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error("Could not verify the current account session:", error);
    showToast(`Could not verify your account: ${error.message}`);
    return;
  }
  const session = data.session;
  if (!session) {
    pendingPurchaseSlug = courseSlug;
    openAccountDialog();
    setAuthMessage("Sign in or create an account to continue to secure checkout.");
    return;
  }

  try {
    const supabaseBaseUrl = supabaseConfig.supabaseUrl.replace(/\/+$/, "");
    const response = await fetch(`${supabaseBaseUrl}/functions/v1/create-checkout-session`, {
      method: "POST",
      headers: {
        apikey: supabaseConfig.supabaseAnonKey,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ courseSlug })
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || `Checkout request failed with status ${response.status}.`);
    }
    const checkoutUrl = new URL(result.url);
    if (checkoutUrl.protocol !== "https:" || checkoutUrl.hostname !== "checkout.stripe.com") {
      throw new Error("The checkout response did not contain a valid Stripe Checkout URL.");
    }
    window.location.assign(checkoutUrl.href);
  } catch (error) {
    console.error("Could not start Stripe Checkout:", error);
    showToast(`Could not start checkout: ${error.message}`);
  }
}

function openPractice(courseCode = null, isExam = false) {
  const candidates = studyContent.questions.filter((question) => !courseCode || question.courseCode === courseCode);
  if (!candidates.length) {
    showToast("There are no preview questions for this prep track yet.");
    return;
  }

  practiceIsExam = isExam;
  practiceCourseCode = courseCode;
  practiceIndex = 0;
  practiceCorrect = 0;
  practiceQueue = shuffle(candidates)
    .slice(0, Math.min(isExam ? 10 : 5, candidates.length))
    .map((question) => {
      const answers = shuffle(question.answers.map((text, index) => ({ text, correct: index === question.correct })));
      return { ...question, presentedAnswers: answers, correctAnswer: answers.findIndex((answer) => answer.correct) };
    });
  renderPracticeQuestion();
  if (!activityDialog.open) activityDialog.showModal();
}

function renderPracticeQuestion() {
  const question = practiceQueue[practiceIndex];
  const modeName = practiceIsExam ? "10-QUESTION PRACTICE EXAM" : "QUICK PRACTICE";
  document.querySelector("#activity-dialog-content").innerHTML = `
    <div class="eyebrow"><span class="eyebrow-line"></span> ${modeName} · ${practiceIndex + 1} OF ${practiceQueue.length}</div>
    <div class="question-topic">${safeText(question.courseCode)} · ${safeText(question.topic)}</div>
    <h2 id="activity-title">${practiceIsExam ? "Practice with purpose." : "Test your understanding."}</h2>
    <p>${safeText(question.prompt)}</p>
    <div class="practice-answers">
      ${question.presentedAnswers.map((answer, index) => `<button class="practice-answer" data-answer="${index}"><span>${String.fromCharCode(65 + index)}</span>${safeText(answer.text)}</button>`).join("")}
    </div>
    <div class="practice-feedback" id="practice-feedback" aria-live="polite"></div>
    <button class="button button-dark button-large activity-next" id="next-question" hidden>${practiceIndex === practiceQueue.length - 1 ? "View results" : "Next question"} <span aria-hidden="true">→</span></button>
    <p class="program-purchase-note">Original educational sample—not an official certification exam question.</p>
  `;

  document.querySelectorAll(".practice-answer").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.disabled) return;
      const selected = Number(button.dataset.answer);
      const correct = selected === question.correctAnswer;
      document.querySelectorAll(".practice-answer").forEach((answerButton, index) => {
        answerButton.disabled = true;
        if (index === question.correctAnswer) answerButton.classList.add("practice-correct");
        else if (index === selected) answerButton.classList.add("practice-incorrect");
      });
      if (correct) practiceCorrect += 1;
      practiceCount += 1;
      document.querySelector("#dashboard-question-count").textContent = practiceCount;
      const feedback = document.querySelector("#practice-feedback");
      feedback.className = `practice-feedback ${correct ? "feedback-correct" : "feedback-incorrect"}`;
      feedback.textContent = `${correct ? "That's right. " : "Not quite. "}${question.explanation}`;
      document.querySelector("#next-question").hidden = false;
    });
  });

  document.querySelector("#next-question").addEventListener("click", () => {
    if (practiceIndex === practiceQueue.length - 1) renderPracticeResults();
    else {
      practiceIndex += 1;
      renderPracticeQuestion();
    }
  });
}

function renderPracticeResults() {
  const percentage = Math.round((practiceCorrect / practiceQueue.length) * 100);
  document.querySelector("#activity-dialog-content").innerHTML = `
    <div class="eyebrow"><span class="eyebrow-line"></span> SESSION COMPLETE</div>
    <h2 id="activity-title">Good work showing up.</h2>
    <div class="practice-score">${practiceCorrect}<span> / ${practiceQueue.length}</span></div>
    <p>You answered ${practiceCorrect} of ${practiceQueue.length} correctly (${percentage}%). Review each explanation and revisit topics you want to strengthen.</p>
    <div class="program-dialog-actions">
      <button class="button button-dark button-large" id="retry-practice">Try another set <span aria-hidden="true">→</span></button>
      <button class="button button-quiet button-large" data-close-dialog>Done</button>
    </div>
    <p class="program-purchase-note">A practice score is a learning aid, not a prediction or guarantee of certification exam results.</p>
  `;
  document.querySelector("#retry-practice").addEventListener("click", () => openPractice(practiceCourseCode, practiceIsExam));
}

function renderFlashcard() {
  if (reviewIndex >= reviewQueue.length) {
    document.querySelector("#activity-dialog-content").innerHTML = `
      <div class="eyebrow"><span class="eyebrow-line"></span> REVIEW SESSION COMPLETE</div>
      <h2 id="activity-title">Nice work. Keep the rhythm.</h2>
      <p>You finished this round of review. Return to the cards you marked “Again” in a later session.</p>
      <button class="button button-dark button-large" id="restart-flashcards">Review again <span aria-hidden="true">→</span></button>
      <p class="program-purchase-note">This preview does not save review history between visits.</p>
    `;
    document.querySelector("#restart-flashcards").addEventListener("click", openFlashcards);
    return;
  }

  const card = reviewQueue[reviewIndex];
  document.querySelector("#activity-dialog-content").innerHTML = `
    <div class="eyebrow"><span class="eyebrow-line"></span> SPACED REVIEW · ${reviewIndex + 1} OF ${reviewQueue.length}</div>
    <h2 id="activity-title">Recall first.<br>Reveal when ready.</h2>
    <button class="study-flashcard ${flashcardFlipped ? "is-flipped" : ""}" id="flip-flashcard" aria-label="Flip flashcard">
      <span class="flashcard-face-label">${flashcardFlipped ? safeText(card.topic.toUpperCase()) : "TRY TO RECALL"}</span>
      <strong>${safeText(flashcardFlipped ? card.back : card.front)}</strong>
      <span class="flashcard-flip-hint">${flashcardFlipped ? "Answer revealed" : "Click to reveal the idea"} ↻</span>
    </button>
    <div class="flashcard-controls">
      <button class="button button-quiet" id="rate-again" ${flashcardFlipped ? "" : "disabled"}>Again</button>
      <span>${reviewIndex + 1} / ${reviewQueue.length}</span>
      <button class="button button-dark" id="rate-known" ${flashcardFlipped ? "" : "disabled"}>Got it</button>
    </div>
    <p class="program-purchase-note">Mark “Again” to see a difficult card one more time. Review ratings stay in this session only.</p>
  `;

  document.querySelector("#flip-flashcard").addEventListener("click", () => {
    flashcardFlipped = !flashcardFlipped;
    renderFlashcard();
  });
  document.querySelector("#rate-again").addEventListener("click", () => rateFlashcard(false));
  document.querySelector("#rate-known").addEventListener("click", () => rateFlashcard(true));
}

function rateFlashcard(remembered) {
  const card = reviewQueue[reviewIndex];
  if (!remembered && card.round < 2) reviewQueue.push({ ...card, round: card.round + 1 });
  reviewIndex += 1;
  flashcardFlipped = false;
  renderFlashcard();
}

function openFlashcards() {
  reviewQueue = shuffle(studyContent.flashcards.map((card) => ({ ...card, round: 0 })));
  reviewIndex = 0;
  flashcardFlipped = false;
  renderFlashcard();
  if (!activityDialog.open) activityDialog.showModal();
}

function renderStudyGuide() {
  const guide = studyContent.guides[selectedGuideIndex];
  document.querySelector("#activity-dialog-content").innerHTML = `
    <div class="eyebrow"><span class="eyebrow-line"></span> TOPIC GUIDE · ${selectedGuideIndex + 1} OF ${studyContent.guides.length}</div>
    <label class="guide-picker-label" for="guide-picker">Choose a study guide</label>
    <select id="guide-picker" class="guide-picker">
      ${studyContent.guides.map((item, index) => `<option value="${index}" ${index === selectedGuideIndex ? "selected" : ""}>${safeText(item.title)}</option>`).join("")}
    </select>
    <h2 id="activity-title">${safeText(guide.title)}.</h2>
    <p class="guide-intro">${safeText(guide.intro)}</p>
    <ul class="guide-list">
      ${guide.points.map((point, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><div><strong>${safeText(point[0])}</strong><p>${safeText(point[1])}</p></div></li>`).join("")}
    </ul>
    <p class="program-purchase-note">General learning notes only—not engineering advice or a substitute for applicable codes, standards, or approved procedures.</p>
  `;
  document.querySelector("#guide-picker").addEventListener("change", (event) => {
    selectedGuideIndex = Number(event.target.value);
    renderStudyGuide();
  });
}

function openStudyGuide() {
  selectedGuideIndex = 0;
  renderStudyGuide();
  if (!activityDialog.open) activityDialog.showModal();
}

function renderStudyPlan() {
  const selectedProgram = document.querySelector("#plan-course")?.value || "";
  const program = programs.find((item) => item.code === selectedProgram);
  document.querySelector("#activity-dialog-content").innerHTML = `
    <div class="eyebrow"><span class="eyebrow-line"></span> FLEXIBLE STUDY PLAN · 7 DAYS</div>
    <h2 id="activity-title">A steady plan beats a cram session.</h2>
    <label class="guide-picker-label" for="plan-course">Choose a prep track</label>
    <select id="plan-course" class="guide-picker">
      <option value="">General energy and industrial prep</option>
      ${programs.map((item) => `<option value="${safeText(item.code)}" ${item.code === selectedProgram ? "selected" : ""}>${safeText(item.title)} · ${safeText(item.subtitle)}</option>`).join("")}
    </select>
    <p class="guide-intro">${program ? `Use these short sessions alongside trusted references for ${safeText(program.title)}.` : "Adjust the sequence to fit your schedule and the trusted references for your prep track."}</p>
    <ol class="study-plan-list">
      ${planSteps.map((step, index) => `
        <li class="${completedPlanDays.has(index) ? "plan-day-complete" : ""}">
          <label><input type="checkbox" data-plan-day="${index}" ${completedPlanDays.has(index) ? "checked" : ""}><span class="plan-day-number">DAY ${index + 1}</span><strong>${safeText(step[0])}</strong><small>${safeText(step[1])}</small></label>
        </li>
      `).join("")}
    </ol>
    <p class="program-purchase-note">Mark days as you go. This preview plan resets when the page is reloaded.</p>
  `;
  document.querySelector("#plan-course").addEventListener("change", renderStudyPlan);
  document.querySelectorAll("[data-plan-day]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const day = Number(checkbox.dataset.planDay);
      if (checkbox.checked) completedPlanDays.add(day);
      else completedPlanDays.delete(day);
      checkbox.closest("li").classList.toggle("plan-day-complete", checkbox.checked);
    });
  });
}

function openStudyPlan() {
  renderStudyPlan();
  if (!activityDialog.open) activityDialog.showModal();
}

function setAuthMode(mode) {
  authMode = mode;
  setAuthMessage("");
  updateAccountDialog();
}

async function submitAccountForm(event) {
  event.preventDefault();
  if (hasSupabaseCredentials && !supabaseClient) {
    setAuthMessage(authSetupError || "Supabase could not be initialized.", true);
    return;
  }

  if (!supabaseClient) {
    learnerName = demoLearnerName.value.trim();
    if (!learnerName) return;
    accountDialog.close();
    showDashboard();
    return;
  }

  accountSubmit.disabled = true;
  setAuthMessage(authMode === "signup" ? "Creating your account…" : authMode === "recovery" ? "Updating your password…" : "Signing you in…");
  try {
    if (authMode === "recovery") {
      const { error } = await supabaseClient.auth.updateUser({ password: authPassword.value });
      if (error) throw error;
      accountDialog.close();
      showToast("Your password has been updated.");
      const { data, error: sessionError } = await supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;
      await handleAuthSession(data.session);
    } else if (authMode === "signup") {
      const { data, error } = await supabaseClient.auth.signUp({
        email: authEmail.value.trim(),
        password: authPassword.value,
        options: {
          data: { full_name: authName.value.trim() },
          emailRedirectTo: `${window.location.origin}/`
        }
      });
      if (error) throw error;
      if (data.session) {
        accountDialog.close();
        await handleAuthSession(data.session);
      } else {
        setAuthMessage("Account created. Check your email to confirm the address, then sign in.");
      }
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: authEmail.value.trim(),
        password: authPassword.value
      });
      if (error) throw error;
      accountDialog.close();
      await handleAuthSession(data.session);
    }
  } catch (error) {
    console.error(`Supabase ${authMode} failed:`, error);
    setAuthMessage(error.message || "Account request failed. Please try again.", true);
  } finally {
    accountSubmit.disabled = false;
  }
}

async function requestPasswordReset() {
  const email = authEmail.value.trim();
  if (!email) {
    setAuthMessage("Enter your account email first.", true);
    authEmail.focus();
    return;
  }
  setAuthMessage("Sending a password reset email…");
  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`
    });
    if (error) throw error;
    setAuthMessage("If an account exists for that address, a password reset email is on its way.");
  } catch (error) {
    console.error("Password reset request failed:", error);
    setAuthMessage(error.message || "Could not request a password reset.", true);
  }
}

async function signOut() {
  if (!supabaseClient) {
    showCatalog();
    return;
  }
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    console.error("Sign out failed:", error);
    showToast(`Could not sign out: ${error.message}`);
  }
}

document.querySelectorAll(".category-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelector(".category-tab.active")?.classList.remove("active");
    tab.classList.add("active");
    activeFilter = tab.dataset.filter;
    renderPrograms();
  });
});

searchInput.addEventListener("input", renderPrograms);
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const programButton = event.target.closest("[data-program]");
  if (programButton) {
    openProgram(programButton.dataset.program);
    return;
  }

  const practiceButton = event.target.closest("[data-course-practice]");
  if (practiceButton) {
    const courseCode = practiceButton.dataset.coursePractice;
    if (programDialog.open) programDialog.close();
    openPractice(courseCode);
    return;
  }

  const purchaseButton = event.target.closest("[data-purchase-program]");
  if (purchaseButton) {
    const courseSlug = purchaseButton.dataset.purchaseProgram;
    if (programDialog.open) programDialog.close();
    void startCheckout(courseSlug);
    return;
  }

  const addProgramButton = event.target.closest("[data-add-program]");
  if (addProgramButton) {
    const program = programs.find((item) => item.code === addProgramButton.dataset.addProgram);
    if (program && !learningList.some((item) => item.code === program.code)) learningList.push(program);
    if (programDialog.open) programDialog.close();
    if (program) showToast(`${program.title} added to your preview learning list.`);
    return;
  }

  if (event.target.closest("[data-open-login]")) {
    openAccountDialog();
    return;
  }
  if (event.target.closest("[data-close-dialog]")) {
    event.target.closest("dialog").close();
  }
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

accountForm.addEventListener("submit", (event) => {
  void submitAccountForm(event);
});
authModeToggle.addEventListener("click", () => setAuthMode(authMode === "signup" ? "signin" : "signup"));
document.querySelector("#auth-reset-password").addEventListener("click", () => {
  if (supabaseClient) void requestPasswordReset();
});

document.querySelector("#dashboard-exit").addEventListener("click", () => {
  if (supabaseClient && currentUserId) void signOut();
  else showCatalog();
});
document.querySelector("#dashboard-browse").addEventListener("click", showCatalog);
document.querySelector("#dashboard-view-catalog").addEventListener("click", showCatalog);
document.querySelector("#open-practice").addEventListener("click", () => openPractice());
document.querySelector("#open-exam").addEventListener("click", () => openPractice(null, true));
document.querySelector("#open-flashcards").addEventListener("click", openFlashcards);
document.querySelector("#open-study-guide").addEventListener("click", openStudyGuide);
document.querySelector("#open-study-plan").addEventListener("click", openStudyPlan);
document.querySelector("#dashboard-programs").addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest("#dashboard-empty-browse")) showCatalog();
});

mobileMenu.addEventListener("click", () => {
  const isExpanded = mobileMenu.getAttribute("aria-expanded") === "true";
  mobileMenu.setAttribute("aria-expanded", String(!isExpanded));
  document.querySelector(".site-header").classList.toggle("menu-open", !isExpanded);
});
document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.setAttribute("aria-expanded", "false");
    document.querySelector(".site-header").classList.remove("menu-open");
  });
});

if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange((event, session) => {
    window.setTimeout(() => {
      if (event === "PASSWORD_RECOVERY" && session) {
        void handleAuthSession(session).then(() => {
          authMode = "recovery";
          accountForm.reset();
          authEmail.value = session.user.email || "";
          updateAccountDialog();
          if (!accountDialog.open) accountDialog.showModal();
          setAuthMessage("Enter a new password to finish resetting your account.");
          authPassword.focus();
        });
      } else {
        void handleAuthSession(session);
      }
    }, 0);
  });
  supabaseClient.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      if (data.session) void handleAuthSession(data.session);
    })
    .catch((error) => {
      console.error("Could not restore the Supabase session:", error);
      showToast(`Could not restore your account session: ${error.message}`);
    });
}

renderPrograms();
updateAccountDialog();

const checkoutState = new URLSearchParams(window.location.search).get("checkout");
if (checkoutState === "success") {
  showToast("Payment submitted. Your library updates after Stripe confirms it; refresh in a moment if needed.");
} else if (checkoutState === "cancelled") {
  showToast("Checkout was cancelled. No course purchase was recorded.");
}
if (checkoutState) {
  const cleanUrl = `${window.location.pathname}${window.location.hash}`;
  window.history.replaceState({}, "", cleanUrl);
}
