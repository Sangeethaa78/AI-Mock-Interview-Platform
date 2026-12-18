const $ = (id) => document.getElementById(id);
const questionBank = {
  "Software Developer": ["Tell me about yourself and your interest in software development.", "Explain a project you have worked on and your contribution.", "How do you approach debugging a problem?"],
  "Business Analyst": ["Tell me about yourself and why you are interested in business analysis.", "How would you gather requirements from a stakeholder?", "Describe how you would handle conflicting stakeholder expectations."],
  "HR Executive": ["Tell me about yourself and your interest in human resources.", "How would you approach a disagreement between two colleagues?", "What qualities make someone an effective HR professional?"],
  "Fresh Graduate": ["Tell me about yourself.", "What is one strength you would bring to your first job?", "Describe a time you learned something challenging."]
};
let session = null, questionIndex = 0, answers = [], startedAt = 0, timerInterval = null;
function loadData() { return JSON.parse(localStorage.getItem("interviewmateSessions") || "[]") }
function saveData(data) { localStorage.setItem("interviewmateSessions", JSON.stringify(data)) }
function updateDashboard() {
  const data = loadData(); $("sessionCount").textContent = data.length;
  $("answerCount").textContent = data.reduce((n, s) => n + s.answers.length, 0);
  $("lastPractice").textContent = data.length ? new Date(data[0].date).toLocaleDateString() : "—";
  $("historyList").innerHTML = data.length ? data.map(s => `<div class="history-item"><span><b>${escapeHtml(s.role)}</b><br><small>${new Date(s.date).toLocaleString()}</small></span><span>${s.answers.length} answers · ${s.score}%</span></div>`).join("") : '<p class="muted">Your completed sessions will appear here.</p>';
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) }
function showQuestion() {
  const qs = questionBank[session.role] || questionBank["Fresh Graduate"];
  $("questionText").textContent = qs[questionIndex % qs.length];
  $("questionProgress").textContent = `Question ${questionIndex + 1} of ${session.count}`;
  $("roleLabel").textContent = session.role + " · " + session.type;
  $("answerInput").value = ""; $("wordCount").textContent = "0 words";
}
$("courseSearch").addEventListener("input", e => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll(".course-card").forEach(card => card.style.display = card.textContent.toLowerCase().includes(term) ? "" : "none");
});
document.querySelectorAll(".choose-course").forEach(btn => btn.addEventListener("click", () => { $("role").value = btn.dataset.role; location.hash = "#setup" }));
$("setupForm").addEventListener("submit", e => {
  e.preventDefault();
  session = { name: $("candidateName").value.trim(), role: $("role").value, type: $("interviewType").value, difficulty: $("difficulty").value, count: Number($("questionCount").value) };
  questionIndex = 0; answers = []; startedAt = Date.now(); $("live").classList.remove("hidden"); $("results").classList.add("hidden");
  showQuestion(); location.hash = "#live";
  clearInterval(timerInterval); timerInterval = setInterval(() => { const sec = Math.floor((Date.now() - startedAt) / 1000); $("timer").textContent = String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0") }, 1000);
});
$("answerInput").addEventListener("input", e => { const n = e.target.value.trim().split(/\s+/).filter(Boolean).length; $("wordCount").textContent = n + " words" });
$("nextQuestion").addEventListener("click", () => {
  const answer = $("answerInput").value.trim();
  if (!answer) { alert("Please enter an answer before continuing."); return }
  answers.push(answer); questionIndex++;
  if (questionIndex < session.count) { showQuestion(); return }
  clearInterval(timerInterval); finishSession();
});
function finishSession() {
  // This is a simple demo heuristic, not an AI assessment.
  const avg = answers.reduce((n, a) => n + a.trim().split(/\s+/).filter(Boolean).length, 0) / answers.length;
  const score = Math.min(95, Math.max(35, Math.round(35 + avg * 1.2)));
  const item = { ...session, answers, score, date: new Date().toISOString() };
  const data = loadData(); data.unshift(item); saveData(data); updateDashboard();
  $("resultScore").textContent = score + "%"; $("resultTitle").textContent = "Well done, " + session.name + "!";
  $("resultMessage").textContent = `You completed ${answers.length} practice questions for ${session.role}.`;
  $("feedbackList").innerHTML = `<li>You've completed a full practice session.</li><li>Try to structure answers with a clear beginning, example, and outcome.</li><li>Review your answers and practice adding specific details.</li>`;
  $("live").classList.add("hidden"); $("results").classList.remove("hidden"); location.hash = "#results";
}
$("profileForm").addEventListener("submit", e => {
  e.preventDefault(); localStorage.setItem("interviewmateProfile", JSON.stringify({ name: $("profileName").value, goal: $("careerGoal").value }));
  $("profileMessage").textContent = "Profile saved in this browser.";
});
const profile = JSON.parse(localStorage.getItem("interviewmateProfile") || "{}");
$("profileName").value = profile.name || ""; $("careerGoal").value = profile.goal || "";
updateDashboard();