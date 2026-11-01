const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const WEEK = 9;
const ROOT = path.resolve(__dirname, "..");

function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

// Week 9 omitted domain flags. Classify its actual technical vocabulary explicitly;
// do not mistake every word in a specialist article for specialist vocabulary.
const domains = new Map([
  ["复利", "finance"], ["存款", "finance"], ["利息", "finance"],
  ["轨道", "astrophysics"], ["恒星", "astrophysics"],
  ["引力波", "astrophysics"], ["原子", "astrophysics"], ["探测器", "astrophysics"],
  ["超大型在线平台", "compliance"], ["合规", "compliance"], ["风险评估", "compliance"],
  ["供应链", "geopolitics"],
]);
const generalCorrections = new Set(["形状", "延迟", "宇宙"]);

function importFeedback(memory, feedback, articles, today, sourceHash) {
  const historyWeek = memory.history.find((entry) => entry.week === WEEK);
  if (!historyWeek || feedback.week !== WEEK) throw new Error("Expected Week 9 history and feedback.");
  if (historyWeek.feedback_import || historyWeek.articles.some((article) => article.feedback)) {
    throw new Error("Week 9 feedback has already been imported; refusing to apply it twice.");
  }
  const intervals = memory.srs_config.intervals_days;
  const lastIndex = intervals.length - 1;
  const wordGroups = new Map();
  for (const word of memory.words) {
    if (!wordGroups.has(word.t)) wordGroups.set(word.t, []);
    wordGroups.get(word.t).push(word);
  }
  const originalWords = new Set(wordGroups.keys());
  const evidence = new Map();
  const getEvidence = (text) => {
    if (!evidence.has(text)) evidence.set(text, { sources: new Set(), tapped: false, read: false, review: [] });
    return evidence.get(text);
  };
  const newlyAdded = [];
  const restoredFromArchive = [];
  const readingMetrics = [];
  const topicDeltas = new Map();
  const seenArticles = new Set();
  const correctedPinyin = new Set();
  const seenNames = new Set((memory.names_seen || []).map((word) => word.t));
  memory.names_seen ||= [];

  for (const item of feedback.articles || []) {
    if (seenArticles.has(item.id)) throw new Error(`Duplicate feedback article: ${item.id}`);
    seenArticles.add(item.id);
    const article = articles.get(item.id);
    const historyArticle = historyWeek.articles.find((candidate) => candidate.id === item.id);
    if (!article || !historyArticle) throw new Error(`Unknown Week 9 article: ${item.id}`);
    const rawTaps = item.words_tapped || [];
    const tapped = [...new Map(rawTaps.map((word) => [word.t, word])).values()];
    const tappedSet = new Set(tapped.map((word) => word.t));
    for (const tappedWord of tapped) {
      const token = article.tokens.find((candidate) => candidate.t === tappedWord.t && !candidate.punct);
      if (!token) throw new Error(`Tapped word ${tappedWord.t} is absent from ${item.id}`);
      if (token.name || seenNames.has(tappedWord.t)) {
        let name = memory.names_seen.find((candidate) => candidate.t === tappedWord.t);
        if (!name) {
          name = { t: tappedWord.t, py: token.py || tappedWord.py, g: token.g || tappedWord.g,
            vocab_type: "name", topic_domain: "proper_noun", first_seen: today, times_seen: 0 };
          memory.names_seen.push(name);
          seenNames.add(name.t);
        }
        name.times_seen = (name.times_seen || 0) + 1;
        name.last_seen = today; // Names are observations, never SRS successes or lapses.
        continue;
      }
      if (!wordGroups.has(tappedWord.t)) {
        // Older imports kept some vocabulary in a separate archive. Preserve its
        // real learning date instead of claiming an old word was first seen today.
        const archived = (memory.week2_words || []).find((word) => word.t === tappedWord.t);
        const word = archived ? { ...archived } : {
          t: tappedWord.t, py: token.py || tappedWord.py, g: token.g || tappedWord.g,
          status: "learning", times_seen: 0, lapses: 0, interval_index: 0,
          first_seen: today, last_seen: today, due: addDays(today, intervals[0]),
          vocab_type: "general", topic_domain: null,
        };
        if (archived) restoredFromArchive.push(word.t);
        else newlyAdded.push(word.t);
        memory.words.push(word);
        wordGroups.set(word.t, [word]);
      }
      const entry = getEvidence(tappedWord.t);
      entry.tapped = true;
      entry.sources.add(item.id);
    }
    // An unfinished (or unconfirmed) article cannot prove an untapped word known.
    if (item.completed === true) {
      for (const text of new Set(article.review_words || [])) {
        if (seenNames.has(text) || article.tokens.some((token) => token.t === text && token.name)) continue;
        if (!tappedSet.has(text) && wordGroups.has(text)) {
          const entry = getEvidence(text);
          entry.read = true;
          entry.sources.add(item.id);
        }
      }
    }
    const topic = memory.topics.find((candidate) => candidate.name === item.topic);
    if (topic && item.topic_rating === "liked") {
      topic.liked += 1;
      topicDeltas.set(topic.name, (topicDeltas.get(topic.name) || 0) + 1);
    } else if (topic && item.topic_rating === "disliked") {
      topicDeltas.set(topic.name, (topicDeltas.get(topic.name) || 0) - 1);
    }
    // This export has no comments; fail explicitly rather than silently invent a
    // writing assessment if this one-off importer is used on a different export.
    if (item.comment && item.comment.trim()) throw new Error("Week 9 comments need a writing assessment before import.");
    const answers = Array.isArray(item.comprehension)
      ? item.comprehension.filter((answer) => answer && typeof answer.correct === "boolean")
      : typeof item.comprehension === "string"
        ? [{ type: "open", correct: item.comprehension === "got_it" }] : [];
    const correct = answers.filter((answer) => answer.correct).length;
    const tappable = article.tokens.filter((token) => !token.punct && !token.name && (token.py || token.g)).length;
    const domainTaps = rawTaps.filter((word) => domains.has(word.t)).length;
    const nameTaps = rawTaps.filter((word) => seenNames.has(word.t)).length;
    historyArticle.feedback = {
      ...(item.difficulty_rating != null ? { difficulty_rating: item.difficulty_rating } : {}),
      ...(item.topic_rating != null ? { topic_rating: item.topic_rating } : {}),
      ...(item.unknown_rate != null ? { unknown_rate: item.unknown_rate } : {}),
      tapped_count: tapped.length, tapped_occurrences: rawTaps.length,
      ...(typeof item.completed === "boolean" ? { completed: item.completed } : {}),
      comment: item.comment || "", comprehension: answers,
      comprehension_accuracy: answers.length ? correct / answers.length : null,
      general_unknown_rate: tappable ? (rawTaps.length - domainTaps - nameTaps) / tappable : null,
    };
    readingMetrics.push({ id: item.id, level: article.target_level, completed: item.completed === true,
      raw_rate: item.unknown_rate, general_rate: historyArticle.feedback.general_unknown_rate,
      taps: rawTaps.length - nameTaps, domain_taps: domainTaps, correct, answered: answers.length });
  }
  for (const [name, delta] of topicDeltas) {
    memory.topics.find((topic) => topic.name === name).preference += Math.max(-3, Math.min(3, delta));
  }

  let reviewCorrect = 0;
  let reviewMissed = 0;
  const seenResults = new Set();
  for (const result of feedback.review_results || []) {
    if (!result.word || seenNames.has(result.word)) continue;
    const correct = result.format === "matching" ? true
      : result.format === "flashcard_selfrate"
        ? result.self_rating === "got_it" ? true : result.self_rating === "missed" ? false : null
        : typeof result.correct === "boolean" ? result.correct : null;
    if (correct === null) continue; // unanswered is not an incorrect retrieval
    const resultKey = JSON.stringify([result.word, result.format, correct]);
    if (seenResults.has(resultKey)) continue;
    seenResults.add(resultKey);
    if (!wordGroups.has(result.word)) throw new Error(`Review word is missing from memory: ${result.word}`);
    const entry = getEvidence(result.word);
    entry.review.push(correct);
    entry.sources.add("review-session");
    if (correct) reviewCorrect += 1;
    else reviewMissed += 1;
  }

  const advanced = [];
  const lapsed = [];
  const graduated = [];
  const reviewLapsed = [];
  const reviewAdvanced = [];
  const reviewOverrides = [];
  const conflictingReview = [];
  for (const [text, entry] of evidence) {
    const copies = wordGroups.get(text);
    if (!copies) continue;
    const word = copies[0];
    const isNew = newlyAdded.includes(text);
    // Export events have no timestamps. Apply one scheduling result per word,
    // from its pre-import interval. Active retrieval wins over passive reading;
    // any missed retrieval wins over same-session successes (e.g. 预言).
    const success = entry.review.length ? entry.review.every(Boolean) : !entry.tapped && entry.read;
    if (entry.review.includes(true) && entry.review.includes(false)) conflictingReview.push(text);
    if (success && entry.tapped && entry.review.length) reviewOverrides.push(text);
    const previousStatus = word.status;
    word.times_seen = Math.max(...copies.map((copy) => copy.times_seen || 0)) + entry.sources.size;
    word.lapses = Math.max(...copies.map((copy) => copy.lapses || 0));
    word.last_seen = today;
    if (success) {
      word.interval_index = Math.min((word.interval_index || 0) + 1, lastIndex);
      word.status = word.interval_index === lastIndex ? "known" : "learning";
      advanced.push(text);
      if (entry.review.length) reviewAdvanced.push(text);
      if (word.status === "known" && previousStatus !== "known") graduated.push(text);
    } else {
      word.interval_index = 0;
      word.status = "learning";
      if (!isNew) {
        word.lapses += 1;
        lapsed.push(text);
      }
      if (entry.review.length) reviewLapsed.push(text);
    }
    word.due = addDays(today, intervals[word.interval_index]);
    if (domains.has(text)) {
      word.vocab_type = "domain";
      word.topic_domain = domains.get(text);
    } else if (isNew || generalCorrections.has(text)) {
      word.vocab_type = "general";
      word.topic_domain = null;
    }
    if (text === "合规") {
      if (word.py !== "héguī") correctedPinyin.add(text);
      word.py = "héguī";
    }
    // Preserve unrelated historical duplicates; synchronize touched copies so
    // the generator sees the same due date regardless of lookup strategy.
    for (const copy of copies.slice(1)) {
      for (const key of ["status", "times_seen", "lapses", "interval_index", "last_seen", "due", "vocab_type", "topic_domain"]) {
        copy[key] = word[key];
      }
    }
  }

  // Rebuild the cached domain totals from unique, current SRS vocabulary. Older
  // importers never moved graduated words out of their learning counters.
  memory.domain_vocab = Object.fromEntries(Object.keys(memory.domain_vocab || {}).map((key) => [key, { learning: 0, known: 0 }]));
  for (const copies of wordGroups.values()) {
    const word = copies[0];
    if (word.vocab_type !== "domain" || !word.topic_domain || seenNames.has(word.t)) continue;
    memory.domain_vocab[word.topic_domain] ||= { learning: 0, known: 0 };
    memory.domain_vocab[word.topic_domain][word.status === "known" ? "known" : "learning"] += 1;
  }

  const reviewTotal = reviewCorrect + reviewMissed;
  const reviewHistory = historyWeek.articles.find((article) => article.day === 7);
  if (reviewTotal && reviewHistory) reviewHistory.feedback = {
    exported_at: feedback.exported_at, review_accuracy: reviewCorrect / reviewTotal,
    item_count: reviewTotal, unique_word_count: reviewAdvanced.length + reviewLapsed.length,
    words_advanced: reviewAdvanced, words_lapsed: reviewLapsed, conflicting_results: conflictingReview,
  };
  const completedReadings = readingMetrics.filter((item) => item.completed);
  const mean = (values) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const round = (value) => value == null ? null : +value.toFixed(4);
  const levelMetrics = {};
  for (const level of new Set(completedReadings.map((item) => item.level))) {
    const items = completedReadings.filter((item) => item.level === level);
    const correct = items.reduce((sum, item) => sum + item.correct, 0);
    const answered = items.reduce((sum, item) => sum + item.answered, 0);
    const taps = items.reduce((sum, item) => sum + item.taps, 0);
    levelMetrics[level] = { raw_avg_unknown_rate: round(mean(items.map((item) => item.raw_rate).filter(Number.isFinite))),
      general_avg_unknown_rate: round(mean(items.map((item) => item.general_rate).filter(Number.isFinite))),
      domain_fraction: taps ? round(items.reduce((sum, item) => sum + item.domain_taps, 0) / taps) : 0,
      comprehension_correct: correct, comprehension_total: answered,
      comprehension_accuracy: answered ? round(correct / answered) : null,
      verdict: "comfortable; current difficulty confirmed by the learner" };
  }
  const userContext = {
    date: today, source: "direct learner feedback before Week 10 generation",
    reduced_use_period: "the past three weeks",
    instruction: "Current difficulty is correct. Treat forgotten vocabulary as reactivation after inconsistent practice, not evidence that the level is too hard.",
  };
  memory.profile.last_updated = today; // Preserve HSK5, confidence 0.82, stable, and 7% target.
  memory.calibration_notes.week9_update = {
    processed_at: today, difficulty: "6/6 just_right; all readings completed",
    per_level: levelMetrics, review_correct: reviewCorrect, review_total: reviewTotal,
    review_accuracy: round(reviewTotal ? reviewCorrect / reviewTotal : null),
    topic_signal: "Geopolitics, astrophysics, and practical compliance liked; philosophy, finance, and the story neutral.",
    user_context: userContext,
    next_week_target: "Retain controlled HSK5, 270–340 Han characters, and a 7% tap target. Reactivate older vocabulary in clear new contexts; prioritize missed review words without increasing the workload or lowering the level. Keep literal comprehension checks and an opening story recap.",
  };
  historyWeek.feedback_import = {
    processed_at: today, exported_at: feedback.exported_at, source_sha256: sourceHash,
    srs_policy: "One scheduling transition per word per weekly export; completed-reading evidence only; active retrieval overrides reading; a review miss overrides same-session success.",
    user_context: userContext,
    new_words: newlyAdded, restored_from_week2_archive: restoredFromArchive,
    words_advanced: advanced, words_lapsed: lapsed, words_graduated: graduated,
    review_success_overrides_reading_tap: reviewOverrides,
    corrected_pinyin: [...correctedPinyin],
  };
  return { newWords: newlyAdded.length, newlyAdded, restoredFromArchive, advanced: advanced.length,
    lapsed: lapsed.length, graduated: graduated.length, reviewCorrect, reviewMissed,
    reviewLapsed, reviewAdvanced, conflictingReview, reviewOverrides, perLevel: levelMetrics,
    uniqueWords: wordGroups.size, originalUniqueWords: originalWords.size,
    dueByWeekEnd: [...wordGroups.values()].filter(([word]) => !seenNames.has(word.t) && word.due <= addDays(today, 7)).length,
    topicDeltas: Object.fromEntries(topicDeltas), profile: memory.profile };
}

function main() {
  const memoryPath = path.join(ROOT, "memory.json");
  const feedbackPath = path.join(ROOT, "weeks/week-09/week-9-feedback.json");
  const raw = fs.readFileSync(feedbackPath, "utf8");
  const feedback = JSON.parse(raw);
  const memory = JSON.parse(fs.readFileSync(memoryPath, "utf8"));
  const articles = new Map((feedback.articles || []).map((item) => [item.id,
    JSON.parse(fs.readFileSync(path.join(ROOT, "weeks/week-09", `${item.id}.json`), "utf8"))]));
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const report = importFeedback(memory, feedback, articles, today, crypto.createHash("sha256").update(raw).digest("hex"));
  const serialized = `${JSON.stringify(memory, null, 2)}\n`;
  JSON.parse(serialized);
  fs.writeFileSync(memoryPath, serialized, "utf8");
  console.log(JSON.stringify(report, null, 2));
  return report;
}

module.exports = { importFeedback, main };
if (require.main === module) main();
