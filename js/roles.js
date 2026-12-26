// The first specialty is the default when the input is empty.
export const roleGroups = {
  "プロダクト・マネジメント": [
    ["企", "PdM（プロダクトマネージャー）", "プロダクト戦略、ロードマップ策定、仮説検証、ユーザーリサーチ、市場分析、競合分析、要件定義、KPI設計、グロース、データ分析、事業開発、プロダクトディスカバリー、価格戦略、ステークホルダー調整"],
    ["主", "PO（プロダクトオーナー）", "バックログ管理、優先順位付け、ユーザーストーリー、受入基準策定、価値最大化、スプリント計画、仕様策定、顧客折衝"],
    ["統", "PjM（プロジェクトマネージャー）", "進捗管理、品質管理、予算管理、リスク管理、課題管理、スコープ管理、リソース管理、ベンダー管理、アジャイル開発、ウォーターフォール開発、顧客折衝"],
    ["導", "EM（エンジニアリングマネージャー）", "組織開発、採用、人材育成、1on1、評価制度、目標管理、チームビルディング、技術戦略、開発生産性、エンジニアリング文化、組織設計"],
    ["調", "スクラムマスター", "スクラム、アジャイル、ファシリテーション、コーチング、カンバン、振り返り、チーム改善、障害除去、組織変革"],
  ],
  "エンジニア": [
    ["前", "フロントエンドエンジニア", "JavaScript、TypeScript、React、Next.js、Vue.js、Nuxt、Angular、Svelte、Astro、HTML、CSS、Tailwind CSS、アクセシビリティ、パフォーマンス改善"],
    ["鯖", "バックエンドエンジニア", "JavaScript、Java、Go、Python、Ruby、PHP、TypeScript、Node.js、C#、C++、Rust、Kotlin、Scala、Spring Boot、Laravel、Rails、Django、FastAPI、API設計、DB設計"],
    ["全", "フルスタックエンジニア", "TypeScript、Next.js、Node.js、React、Vue.js、Python、Go、Ruby、PHP、Firebase、Supabase、AWS、アーキテクチャ設計"],
    ["携", "モバイルエンジニア", "iOS、Android、Swift、SwiftUI、Kotlin、Jetpack Compose、Flutter、Dart、React Native、Kotlin Multiplatform、Unity"],
    ["基", "インフラエンジニア", "AWS、Google Cloud、Azure、Linux、Windows Server、Docker、Kubernetes、Terraform、Ansible、仮想化、オンプレミス、クラウド移行"],
    ["守", "SRE", "可用性、信頼性、オブザーバビリティ、SLI/SLO、Datadog、Grafana、Prometheus、CI/CD、障害対応、負荷試験、運用自動化、コスト最適化"],
    ["網", "ネットワークエンジニア", "TCP/IP、ルーティング、スイッチング、VPN、DNS、CDN、ロードバランサー、Cisco、無線LAN、ネットワーク設計"],
    ["盾", "セキュリティエンジニア", "脆弱性管理、セキュアコーディング、認証認可、IAM、ゼロトラスト、クラウドセキュリティ、インシデント対応、SOC、CSIRT、ISMS"],
    ["検", "QAエンジニア", "テスト設計、テスト自動化、E2Eテスト、探索的テスト、リグレッションテスト、性能テスト、品質分析、品質保証、Playwright、Cypress、Selenium、バグ発見"],
    ["技", "テックリード", "技術選定、アーキテクチャ設計、コードレビュー、技術的負債解消、リファクタリング、DDD、マイクロサービス、開発基盤、技術指導"],
    ["機", "組み込みエンジニア", "C、C++、Rust、IoT、マイコン、ファームウェア、RTOS、制御工学、ロボティクス、センサー"],
    ["遊", "ゲームエンジニア", "Unity、Unreal Engine、C#、C++、ゲームAI、3DCG、シェーダー、物理演算、ゲームロジック"],
  ],
  "デザイン": [
    ["美", "UI/UXデザイナー", "Figma、UI設計、UX設計、デザインシステム、プロトタイピング、情報設計、インタラクションデザイン、アクセシビリティ、ワイヤーフレーム、ユーザビリティ、UXライティング"],
    ["探", "UXリサーチャー", "ユーザーインタビュー、定性調査、定量調査、アンケート設計、ユーザビリティテスト、行動分析、ペルソナ設計、カスタマージャーニー、仮説検証"],
    ["彩", "グラフィックデザイナー", "Illustrator、Photoshop、ロゴデザイン、ブランディング、イラスト、タイポグラフィ、広告デザイン、DTP、モーショングラフィックス"],
  ],
  "データ・AI": [
    ["数", "データサイエンティスト", "Python、R、統計学、機械学習、深層学習、予測分析、因果推論、数理最適化、レコメンド、異常検知"],
    ["析", "データアナリスト", "SQL、Python、Excel、Tableau、Looker、Power BI、BigQuery、データ可視化、KPI分析、A/Bテスト、行動分析"],
    ["流", "データエンジニア", "SQL、Python、ETL、データ基盤、DWH、データレイク、BigQuery、Snowflake、Databricks、dbt、Airflow、Spark、Kafka"],
    ["知", "AI・MLエンジニア", "生成AI、LLM、RAG、AIエージェント、プロンプトエンジニアリング、自然言語処理、画像認識、音声認識、PyTorch、TensorFlow、MLOps、ファインチューニング"],
  ],
  "その他の開発組織メンバー": [
    ["皇", "CTO", "技術戦略、経営戦略、組織設計、技術投資、採用、事業開発、技術ブランディング"],
    ["将", "VPoE", "エンジニア組織、採用戦略、評価制度、組織文化、開発生産性、マネジメント、育成"],
    ["伝", "DevRel", "技術広報、コミュニティ運営、イベント企画、登壇、技術ブログ、開発者体験、OSS"],
    ["支", "カスタマーサクセス", "オンボーディング、顧客支援、活用促進、顧客分析、解約防止、VOC、業務改善"],
    ["無", "その他", ""],
  ],
};
