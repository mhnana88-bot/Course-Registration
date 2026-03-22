# Course Planner (雛形)

TypeScript + React + Vite + Tailwind を使った履修予定プランナーの雛形です。

セットアップ:

```bash
npm install
npm run dev
```

説明:
- `src/models.ts`: データ型定義
- `src/utils/generator.ts`: シンプルな自動生成アルゴリズム（バックトラック）
- `src/components/WeeklyGrid.tsx`: 週間グリッドの簡易表示

次の実装候補:
- WeeklyGrid のドラッグ＆ドロップ編集
- コース追加/編集 UI
- CSV インポート/エクスポート
- IndexedDB 保存とエクスポート
