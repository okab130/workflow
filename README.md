# WorkFlow Pro

> intra-mart ライクな企業向けワークフロー管理システム

---

## 目次

1. [アプリケーション概要](#1-アプリケーション概要)
2. [機能詳細](#2-機能詳細)
3. [技術スタック・構成詳細](#3-技術スタック構成詳細)
4. [ディレクトリ構成](#4-ディレクトリ構成)
5. [データモデル](#5-データモデル)
6. [API仕様](#6-api仕様)
7. [環境セットアップ手順](#7-環境セットアップ手順)
8. [起動手順](#8-起動手順)
9. [デモアカウント](#9-デモアカウント)
10. [Firebase連携手順](#10-firebase連携手順)
11. [トラブルシューティング](#11-トラブルシューティング)

---

## 1. アプリケーション概要

### システム名
**WorkFlow Pro** — 企業向けワークフロー管理システム

### 目的・背景
企業の業務プロセスを電子化・可視化し、申請・承認フローの効率化、
タスク・スケジュール管理、ドキュメント管理を一元的に行うWebアプリケーションです。
intra-martが提供するような総合業務基盤をモダンなWeb技術で実現します。

### 対象ユーザー

| ロール | 説明 | 権限 |
|--------|------|------|
| 管理者 (admin) | システム全体の管理・設定 | 全機能へのフルアクセス |
| 一般ユーザー (user) | 通常業務操作（申請・承認・タスク管理） | 読み書き（自身に関連するデータ） |
| 閲覧者 (viewer) | データの参照のみ | 読み取り専用 |

### 利用環境
- **対応ブラウザ:** Chrome 120+, Edge 120+, Firefox 120+, Safari 17+
- **対応デバイス:** PC（推奨 1280px 以上）、タブレット対応
- **通信:** HTTPS必須（本番環境）

---

## 2. 機能詳細

### 2-1. ダッシュボード (`/dashboard`)
業務全体のサマリーをリアルタイムに可視化する起点画面。

| 構成要素 | 内容 |
|----------|------|
| KPIカード × 4 | 総申請件数 / 承認待ち件数 / 承認済み件数 / タスク完了率 |
| 棒グラフ | 月別処理件数（過去12ヶ月） |
| 折れ線グラフ | 週別完了率推移（過去8週） |
| 円グラフ | 申請ステータス内訳（pending/approved/rejected） |
| 最新申請テーブル | 直近5件の承認申請（TanStack Table） |

**使用ライブラリ:** Recharts, TanStack Table v8, MUI Card

---

### 2-2. ガントチャート (`/gantt`)
プロジェクトのタスクとスケジュールをガントチャートで管理。

| 機能 | 説明 |
|------|------|
| チャート表示 | 3プロジェクト・15タスクを視覚的に表示 |
| 表示モード切替 | Day / Week / Month の3段階 |
| タスク追加 | ＋ボタン → モーダルフォーム（名前・開始日・終了日・担当者） |
| タスク編集 | タスク行クリック → 編集ダイアログ |
| 進捗管理 | 進捗バーのドラッグで進捗率を更新 |
| 依存関係 | タスク間の依存関係をアロー表示 |
| 親子関係 | プロジェクト > タスク > マイルストーンの階層構造 |

**使用ライブラリ:** gantt-task-react v0.3.9, dayjs

---

### 2-3. 承認フロー可視化 (`/approval`)
ReactFlowを使ったワークフローの視覚的管理。

| 機能 | 説明 |
|------|------|
| フロー図表示 | 申請者ノード → 承認者ノード × N のフロー可視化 |
| ステータス色分け | pending=青, approved=緑, rejected=赤 |
| 申請選択 | サイドバーのセレクトで申請を切り替え |
| 承認操作 | ログインユーザーが承認者の場合にアクションパネル表示 |
| コメント入力 | 承認・差戻し時にコメントを添付可能 |
| ミニマップ | 右下にMiniMapでフロー全体を俯瞰 |

**使用ライブラリ:** @xyflow/react v12 (ReactFlow)

---

### 2-4. 承認申請一覧 (`/approval/list`)
全申請を一覧で管理・操作する画面。

| 機能 | 説明 |
|------|------|
| タブフィルター | 全て / 承認待ち / 承認済み / 差戻しで絞り込み |
| 全文検索 | タイトル・申請者名でリアルタイム検索 |
| ソート | 各カラムのクリックで昇順・降順ソート |
| ページネーション | 10件/25件/50件 per page 切り替え |
| 詳細ダイアログ | 行クリックで申請詳細・ステップ進捗を表示 |
| 新規申請 | フォームから申請タイトル・種別・内容・承認者を設定して申請作成 |

**カラム:** 申請番号, タイトル, 申請種別, 申請者, 申請日, ステータス, アクション

**使用ライブラリ:** TanStack Table v8

---

### 2-5. ファイルエクスプローラー (`/explorer`)
エクスプローラー風のファイル・フォルダ管理UI。

| 機能 | 説明 |
|------|------|
| フォルダツリー | 左ペインに react-arborist による折りたたみ可能なツリー表示 |
| ファイル一覧 | 右ペインにファイルをアイコン付きリスト表示 |
| パンくずリスト | 現在のパスをBreadcrumbナビゲーションで表示 |
| フォルダ作成 | ボタンまたは右クリックメニューで新規フォルダ |
| ファイルアップロード | ドラッグ&ドロップゾーン、またはボタンクリック |
| コンテキストメニュー | 右クリックで名前変更・削除メニュー |
| ファイルサイズ表示 | KB/MB単位で自動換算して表示 |

**使用ライブラリ:** react-arborist v3

---

### 2-6. データ一覧 (`/items`)
汎用的な業務データのグリッド表示・検索画面。

| 機能 | 説明 |
|------|------|
| グローバル検索 | 全カラムを対象としたフリーワード検索 |
| カラムソート | 全カラムでクリックソート（アイコン付き） |
| ページネーション | 10/25/50件 per page |
| 行クリック | 詳細ダイアログを表示 |
| CSV出力 | 現在のフィルタ結果をUTF-8 BOM付きCSVでエクスポート |

**カラム:** ID, 名前, カテゴリ, 担当者, 状態, 作成日, アクション

**使用ライブラリ:** TanStack Table v8

---

### 2-7. 帳票出力 (`/reports`)
PDF・CSVの帳票をブラウザから生成・ダウンロード。

| 機能 | 説明 |
|------|------|
| 帳票種別選択 | 承認申請一覧 / タスク進捗報告 / ユーザー一覧 |
| 期間フィルター | 開始日・終了日で対象データを絞り込み |
| PDFプレビュー | @react-pdf/renderer によるブラウザ内プレビュー |
| PDFダウンロード | PDFDownloadLink で直接ダウンロード |
| CSVエクスポート | UTF-8 BOM付きCSV（日本語Excel対応） |

**使用ライブラリ:** @react-pdf/renderer v4

---

### 2-8. ユーザー管理 (`/admin/users`) ※管理者専用

| 機能 | 説明 |
|------|------|
| ユーザー一覧 | 全ユーザーをTanStack Tableで表示 |
| ユーザー追加 | 名前・メール・部署・ロールを設定して新規登録 |
| ユーザー編集 | 既存ユーザーの情報を更新 |
| ユーザー削除 | 確認ダイアログ付きで安全に削除 |
| ロールバッジ | admin=赤, user=青, viewer=グレーのチップ表示 |

---

### 2-9. 通知機能
- ヘッダー右上の🔔ベルアイコンに未読件数バッジ
- クリックでドロワー展開、通知一覧を表示
- 「すべて既読にする」ボタン

---

## 3. 技術スタック・構成詳細

### フロントエンド

| 区分 | 技術 | バージョン | 用途 |
|------|------|-----------|------|
| コア | React | 19.2.4 | UIフレームワーク |
| 言語 | TypeScript | 5.9.3 | 型安全な開発 |
| ビルド | Vite | 5.4.21 | 高速ビルドツール |
| UI基盤 | Material UI (MUI) | 7.3.9 | 共通UIコンポーネント |
| ルーティング | react-router-dom | 7.13.2 | SPA画面遷移 |
| 状態管理 | Zustand | 5.0.12 | グローバル状態管理 |
| グラフ | Recharts | 3.8.1 | KPI・チャート表示 |
| ワークフロー | @xyflow/react | 12.10.1 | 承認フロー可視化 |
| ガント | gantt-task-react | 0.3.9 | スケジュール管理 |
| ツリー | react-arborist | 3.4.3 | フォルダツリー |
| テーブル | @tanstack/react-table | 8.21.3 | 高機能データグリッド |
| PDF | @react-pdf/renderer | 4.3.2 | PDF帳票生成 |
| 日付 | dayjs / date-fns | 1.11.20 / 4.1.0 | 日付操作 |

### バックエンド

| 区分 | 技術 | バージョン | 用途 |
|------|------|-----------|------|
| フレームワーク | Spring Boot | 3.2.5 | REST APIサーバー |
| 言語 | Java | 17 | バックエンド実装 |
| ビルドツール | Maven | 3.x | 依存管理・ビルド |
| 認証 | Firebase Admin SDK | 9.2.0 | IDトークン検証 |
| セキュリティ | Spring Security | 6.x | 認証・認可フィルター |
| PDF生成 | Apache PDFBox | 3.0.2 | サーバーサイドPDF |
| Excel生成 | Apache POI | 5.2.5 | サーバーサイドExcel |
| バリデーション | Spring Validation | 3.2.5 | リクエスト検証 |
| ユーティリティ | Lombok | 最新 | ボイラープレート削減 |

### インフラ・外部サービス

| サービス | 用途 |
|----------|------|
| Firebase Authentication | ユーザー認証・セッション管理 |
| Cloud Firestore | NoSQLドキュメントDB |
| Firebase Storage | ファイルストレージ |
| Firebase Hosting | フロントエンドホスティング（本番） |
| Cloud Run | Spring Bootコンテナ実行（本番） |

---

## 4. ディレクトリ構成

```
WorkFlow/
├── README.md                          ← 本ドキュメント
│
├── frontend/                          ← React フロントエンド
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx                   ← エントリーポイント
│       ├── App.tsx                    ← ルーティング定義
│       ├── theme.ts                   ← MUIテーマ設定
│       ├── index.css                  ← グローバルCSS
│       │
│       ├── types/
│       │   └── index.ts               ← 全TypeScript型定義
│       │
│       ├── data/
│       │   └── mockData.ts            ← モックデータ（10ユーザー・15タスク・12申請 等）
│       │
│       ├── store/
│       │   ├── authStore.ts           ← 認証状態管理（Zustand）
│       │   └── notificationStore.ts   ← 通知状態管理（Zustand）
│       │
│       ├── components/
│       │   └── layout/
│       │       └── MainLayout.tsx     ← サイドバー・ヘッダー共通レイアウト
│       │
│       └── pages/
│           ├── Login.tsx              ← ログイン画面
│           ├── Dashboard.tsx          ← ダッシュボード
│           ├── GanttPage.tsx          ← ガントチャート
│           ├── ApprovalFlowPage.tsx   ← 承認フロー可視化
│           ├── ApprovalListPage.tsx   ← 承認申請一覧
│           ├── FileExplorerPage.tsx   ← ファイルエクスプローラー
│           ├── ItemListPage.tsx       ← データ一覧
│           ├── ReportsPage.tsx        ← 帳票出力
│           └── UserManagementPage.tsx ← ユーザー管理（管理者専用）
│
└── backend/                           ← Spring Boot バックエンド
    ├── pom.xml
    ├── README.md
    └── src/main/java/com/workflow/
        ├── WorkflowApplication.java   ← アプリケーション起動クラス
        │
        ├── config/
        │   ├── FirebaseConfig.java    ← Firebase Admin SDK初期化
        │   ├── SecurityConfig.java    ← Spring Security設定
        │   └── CorsConfig.java        ← CORS設定
        │
        ├── security/
        │   └── FirebaseTokenFilter.java  ← Bearer Token検証フィルター
        │
        ├── domain/
        │   ├── model/                 ← ビジネスモデル（User, Task, ApprovalRequest 等）
        │   └── repository/            ← リポジトリインターフェース
        │
        ├── application/service/       ← ビジネスロジック層
        │   ├── UserService.java
        │   ├── TaskService.java
        │   └── ApprovalService.java
        │
        ├── infrastructure/
        │   ├── repository/            ← Firestore実装（UserRepository等）
        │   └── report/
        │       ├── PdfReportService.java    ← Apache PDFBox PDF生成
        │       └── ExcelReportService.java  ← Apache POI Excel生成
        │
        └── presentation/
            ├── controller/            ← REST APIコントローラー
            ├── dto/request/           ← リクエストDTO（Validation付き）
            ├── dto/response/          ← レスポンスDTO
            └── advice/
                └── GlobalExceptionHandler.java  ← 統一エラーハンドリング
```

---

## 5. データモデル

### ユーザー (users コレクション)

| フィールド | 型 | 説明 |
|-----------|-----|------|
| id | string | Firebase Auth UID |
| displayName | string | 表示名（例：山田 太郎） |
| email | string | メールアドレス |
| role | string | admin / user / viewer |
| department | string | 部署名 |
| avatarUrl | string? | プロフィール画像URL |
| createdAt | timestamp | 作成日時 |
| updatedAt | timestamp | 更新日時 |

### タスク (tasks コレクション)

| フィールド | 型 | 説明 |
|-----------|-----|------|
| id | string | 自動生成ID |
| name | string | タスク名 |
| start | timestamp | 開始日 |
| end | timestamp | 終了日 |
| progress | number | 進捗率（0〜100） |
| type | string | task / milestone / project |
| parentId | string? | 親タスクID |
| assigneeId | string | 担当者UID |
| projectId | string | プロジェクトID |
| dependencies | string[] | 依存タスクIDリスト |

### 承認申請 (approvalRequests コレクション)

| フィールド | 型 | 説明 |
|-----------|-----|------|
| id | string | 自動生成ID |
| title | string | 申請タイトル |
| description | string | 申請内容 |
| type | string | 申請種別（予算申請・経費精算 等） |
| status | string | pending / approved / rejected / withdrawn |
| requesterId | string | 申請者UID |
| requesterName | string | 申請者名（非正規化） |
| currentStepIndex | number | 現在の承認ステップ番号 |
| steps | ApprovalStep[] | 承認ステップ配列 |

**ApprovalStep:**

| フィールド | 型 | 説明 |
|-----------|-----|------|
| stepIndex | number | ステップ番号（0始まり） |
| approverId | string | 承認者UID |
| approverName | string | 承認者名（非正規化） |
| status | string | pending / approved / rejected |
| comment | string? | 承認コメント |
| actedAt | timestamp? | 承認・差戻し日時 |

---

## 6. API仕様

### エンドポイント一覧

#### ユーザー管理

| メソッド | エンドポイント | 説明 | 認証 | ロール |
|---------|--------------|------|------|--------|
| GET | `/api/v1/users` | ユーザー一覧取得 | 必須 | 管理者 |
| GET | `/api/v1/users/{id}` | ユーザー詳細取得 | 必須 | 本人/管理者 |
| POST | `/api/v1/users` | ユーザー作成 | 必須 | 管理者 |
| PUT | `/api/v1/users/{id}` | ユーザー更新 | 必須 | 本人/管理者 |
| DELETE | `/api/v1/users/{id}` | ユーザー削除 | 必須 | 管理者 |

#### タスク管理

| メソッド | エンドポイント | 説明 | 認証 | ロール |
|---------|--------------|------|------|--------|
| GET | `/api/v1/tasks` | タスク一覧取得 | 必須 | ログイン済み |
| POST | `/api/v1/tasks` | タスク作成 | 必須 | ログイン済み |
| PUT | `/api/v1/tasks/{id}` | タスク更新 | 必須 | 担当者/管理者 |
| DELETE | `/api/v1/tasks/{id}` | タスク削除 | 必須 | 担当者/管理者 |

#### 承認フロー

| メソッド | エンドポイント | 説明 | 認証 | ロール |
|---------|--------------|------|------|--------|
| GET | `/api/v1/approvals` | 申請一覧取得 | 必須 | ログイン済み |
| POST | `/api/v1/approvals` | 申請作成 | 必須 | ログイン済み |
| POST | `/api/v1/approvals/{id}/approve` | 承認実行 | 必須 | 承認者 |
| POST | `/api/v1/approvals/{id}/reject` | 差戻し実行 | 必須 | 承認者 |
| POST | `/api/v1/approvals/{id}/withdraw` | 取り下げ | 必須 | 申請者 |

#### 帳票出力

| メソッド | エンドポイント | 説明 | 認証 |
|---------|--------------|------|------|
| GET | `/api/v1/reports/pdf/{type}` | PDF帳票ダウンロード | 必須 |
| GET | `/api/v1/reports/excel/{type}` | Excel帳票ダウンロード | 必須 |

**`{type}` の値:** `approvals`（承認申請一覧）, `tasks`（タスク進捗）, `users`（ユーザー一覧）

### 認証方式

```
リクエストヘッダー:
  Authorization: Bearer {Firebase IDトークン}
  Content-Type: application/json
```

Firebase Authentication で発行した IDトークンを Bearer として送付します。
Spring Boot 側の `FirebaseTokenFilter` が `FirebaseAuth.verifyIdToken()` で検証します。

---

## 7. 環境セットアップ手順

### 7-1. 必要ソフトウェア

| ソフトウェア | バージョン | 確認コマンド |
|------------|-----------|-------------|
| Node.js | 20.12.x 以上 | `node -v` |
| npm | 10.x 以上 | `npm -v` |
| Java JDK | 17 以上 | `java -version` |
| Maven | 3.8 以上 | `mvn -version` |

### 7-2. フロントエンドのセットアップ

```bash
# 1. frontendディレクトリへ移動
cd frontend

# 2. 依存パッケージのインストール
npm install --legacy-peer-deps

# 3. インストール確認
npm list --depth=0
```

### 7-3. バックエンドのセットアップ（Firebase利用時）

#### ① Firebase プロジェクトの作成

1. [Firebase コンソール](https://console.firebase.google.com/) にアクセス
2. 「プロジェクトを追加」→ プロジェクト名を入力（例：`workflow-pro`）
3. Google Analytics は任意で設定

#### ② Firebase サービスの有効化

Firebase コンソールで以下を有効化:

```
Authentication > ログイン方法 > メール/パスワード → 有効化
Firestore Database → データベースを作成（テストモード or ルール設定）
Storage → 開始
```

#### ③ サービスアカウントキーの取得

```
Firebase コンソール
  → プロジェクトの設定（歯車アイコン）
  → サービス アカウント
  → 「新しい秘密鍵を生成」ボタン
  → JSONファイルをダウンロード
```

ダウンロードしたJSONを以下に配置:

```
backend/src/main/resources/firebase-service-account.json
```

> ⚠️ このファイルは機密情報です。`.gitignore` に追加し、Gitにコミットしないでください。

#### ④ application.yml の設定

`backend/src/main/resources/application.yml` を編集:

```yaml
app:
  firebase:
    credentials-path: classpath:firebase-service-account.json
    project-id: YOUR_FIREBASE_PROJECT_ID   ← ここをプロジェクトIDに変更
  cors:
    allowed-origins:
      - http://localhost:5173              ← フロントエンドの開発URL
```

#### ⑤ Maven依存パッケージのダウンロード

```bash
cd backend
mvn dependency:resolve
```

---

## 8. 起動手順

### 8-1. フロントエンドのみ（モックデータ・Firebase不要）

```bash
cd frontend
npm run dev
```

ブラウザで以下にアクセス:

```
http://localhost:5173/
```

→ ログイン画面が表示されます。**Firebase設定は不要**でモックデータで全機能が動作します。

---

### 8-2. バックエンドの起動（Firebase設定済みの場合）

```bash
cd backend
mvn spring-boot:run
```

Spring Boot API サーバーが起動:

```
http://localhost:8080/
```

**起動確認:**
```bash
curl http://localhost:8080/api/v1/users
# → 401 Unauthorized（認証が必要なことを確認）
```

---

### 8-3. フロントエンド + バックエンド 連携起動

**ターミナル 1（バックエンド）:**
```bash
cd backend
mvn spring-boot:run
```

**ターミナル 2（フロントエンド）:**
```bash
cd frontend
npm run dev
```

アクセス URL:

| 環境 | URL |
|------|-----|
| フロントエンド | http://localhost:5173/ |
| バックエンドAPI | http://localhost:8080/api/v1/ |

---

### 8-4. 本番ビルド

#### フロントエンドビルド

```bash
cd frontend
npm run build
# → dist/ ディレクトリに成果物が生成されます
```

ビルド後の確認:

```bash
npm run preview
# → http://localhost:4173/ でプロダクションビルドを確認
```

#### バックエンドビルド

```bash
cd backend
mvn package -DskipTests
# → target/workflow-api-1.0.0.jar が生成されます

# JARで起動
java -jar target/workflow-api-1.0.0.jar
```

---

## 9. デモアカウント

モックデータに登録済みのアカウントです。パスワードは任意で構いません。

| ユーザー | メールアドレス | ロール | 部署 |
|---------|--------------|--------|------|
| 山田 太郎 | `yamada@example.com` | **管理者** | 総務部 |
| 鈴木 花子 | `suzuki@example.com` | **管理者** | 人事部 |
| 田中 次郎 | `tanaka@example.com` | 一般ユーザー | 営業部 |
| 佐藤 三郎 | `sato@example.com` | 一般ユーザー | 開発部 |
| 高橋 美咲 | `takahashi@example.com` | 一般ユーザー | 経理部 |
| 伊藤 健一 | `ito@example.com` | 一般ユーザー | 開発部 |
| 渡辺 由美 | `watanabe@example.com` | 一般ユーザー | 営業部 |
| 小林 浩二 | `kobayashi@example.com` | 閲覧者 | 総務部 |
| 加藤 さくら | `kato@example.com` | 一般ユーザー | 人事部 |
| 松本 隆 | `matsumoto@example.com` | 一般ユーザー | 経理部 |

**クイックログインボタン（ログイン画面に配置済み）:**
- 「管理者でログイン」→ 山田 太郎（admin）でログイン
- 「一般ユーザーでログイン」→ 田中 次郎（user）でログイン

---

## 10. Firebase連携手順

フロントエンドを実際のFirebaseに接続する場合は、以下の手順で設定します。

### 10-1. Firebase SDK設定

Firebase コンソール → プロジェクトの設定 → 「アプリを追加」→ Web アプリ:

```javascript
// 取得したFirebase設定をコピー
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc..."
};
```

### 10-2. 環境変数ファイルの作成

`frontend/.env.local` を作成（Gitにはコミットしない）:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc...
VITE_API_BASE_URL=http://localhost:8080
```

### 10-3. Firestore Security Rules

Firebase コンソール → Firestore → ルール に以下を設定:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAuthenticated() { return request.auth != null; }
    function isAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function isOwner(uid) { return request.auth.uid == uid; }

    match /users/{uid} {
      allow read: if isAuthenticated() && (isOwner(uid) || isAdmin());
      allow create: if isAdmin();
      allow update: if isAuthenticated() && (isOwner(uid) || isAdmin());
      allow delete: if isAdmin();
    }
    match /tasks/{taskId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
      allow delete: if isAdmin();
    }
    match /approvalRequests/{requestId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated();
      allow delete: if isAdmin();
    }
  }
}
```

---

## 11. トラブルシューティング

### npm install でエラーが発生する

```bash
# peer-deps の競合が発生する場合
npm install --legacy-peer-deps
```

### Vite のビルドエラー（Node.js バージョン）

Vite 8 は Node.js 20.19+ が必要です。本プロジェクトは Vite 5 を使用しているため、
Node.js 20.12 でも動作します。

```bash
node -v  # v20.12.x 以上であればOK
```

### バックエンドが起動しない（Firebase設定エラー）

`firebase-service-account.json` が存在しない場合、以下のエラーが出ます:

```
IOException: firebase-service-account.json not found
```

**対処:** Firebase設定が不要な場合は、フロントエンドのみで動作します（モックデータ使用）。

### CORS エラーが発生する

`backend/src/main/resources/application.yml` の `allowed-origins` にフロントエンドのURLを追加:

```yaml
app:
  cors:
    allowed-origins:
      - http://localhost:5173
      - https://your-production-domain.com
```

### ポートが競合する

```bash
# フロントエンドのポートを変更
npm run dev -- --port 3000

# バックエンドのポートを変更（application.yml）
server:
  port: 9090
```
