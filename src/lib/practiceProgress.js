const STORAGE_KEY = 'sqleazy:practiceProgress:v1';
const WORKSPACE_PREFIX = 'sqleazy:blockly:practice:';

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

export function hasPracticeWorkspaceCache({ datasetName, questionId }) {
  if (!datasetName || !questionId) return false;
  try {
    const key = `${WORKSPACE_PREFIX}${String(datasetName)}:${String(questionId)}`;
    const xml = window.localStorage.getItem(key);
    return typeof xml === 'string' && xml.trim().length > 0;
  } catch {
    return false;
  }
}
