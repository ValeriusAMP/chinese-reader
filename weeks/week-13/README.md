# Week 13 — December 13, 2026

Six controlled HSK5 readings, each with three stretch words, three words from Week 12 feedback, and three comprehension questions. The 7% unknown-word target is a design target, not an observed measure.

| Day | Topic | Reading | Han characters | Tappable |
|---|---|---|---:|---:|
| 1 | Philosophy | 捡到信封，该还给谁？ | 280 | 49.5% |
| 2 | Finance | 共用打印机，账该怎么算？ | 294 | 55.8% |
| 3 | Geopolitics | 上游下雨，下游怎么知道？ | 310 | 52.6% |
| 4 | AI | 把录音变成文字以后，还要听一遍吗？ | 302 | 46.3% |
| 5 | Compliance | 报名表改了，旧版要不要留？ | 315 | 55.4% |
| 6 | History | 《雨夜驿站》第三章：倒着的字 | 299 | 47.5% |
| 7 | Vocabulary | 复习 | — | — |

Day 4 uses a fictional school interview to explain the difference between live and prerecorded transcription: the streaming model handles audio as it arrives, while the batch model supplies word-level timestamps and can distinguish speakers in a short recording.[1]

Day 6 recaps both preceding chapters so the new chapter works on its own. The character count excludes the recap. Day 7 has 15 exercises covering 17 previously tested words, including fresh fill-in-the-blank sentences for 证据、调整、分散、轨道.

## Pipeline

- `node tools/import_week12_feedback.js` validates the export against the actual Week 12 articles and exercises. When the original private `memory.json` is available at the repo root, the command also applies the SRS update once. It never creates a replacement history.
- `node tools/generate_week13.js` generates the content and updates the manifest from a Week 12 checkout with the Week 13 sources. On a published Week 13 checkout, run `node tools/generate_week13.js --check` to rebuild in memory and compare all eight generated JSON files and the manifest.

## Sources

[1] [Accurate, robust transcription for real-world audio](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1) — Google, December 10, 2026.
