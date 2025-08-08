# Cantonese Word Pack

- Edit `src/game/words.ts` to customize the list of Hanzi + Jyutping pairs and their `shape` and `points`.
- Fields:
  - `hanzi`: 漢字1文字
  - `jyutping`: 粵拼（ローマ字）。音声認識で一致判定に使います
  - `shape`: circle | star | hex | square | triangle
  - `points`: 正解時の加点

Deploying on mobile browsers that do not support Web Speech API may use `annyang` fallback but results vary per device.