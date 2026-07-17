const STORAGE_KEY = 'sqleazy:practiceProgress:v1';

export function getPracticeProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getPracticeQuestionStatus(questionId) {
  if (!questionId) return 'no_attempt';
  const map = getPracticeProgress();
  const status = map[String(questionId)]?.status;
  return status === 'completed' || status === 'in_progress' ? status : 'no_attempt';
}

export function setPracticeQuestionStatus(questionId, status) {
  if (!questionId) return;
  if (!['no_attempt', 'in_progress', 'completed'].includes(status)) return;

  try {
    const map = getPracticeProgress();
    const key = String(questionId);
    const prev = map[key]?.status;

    // Don't downgrade completion.
    if (prev === 'completed' && status !== 'completed') return;

    map[key] = { status, updatedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage/quota errors
  }
}

