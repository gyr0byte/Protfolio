'use strict';

// Evidence-backed case study content for the six priority AI/ML & systems projects.
// Joined with js/projects-data.js by scripts/sync-case-studies.js to generate static projects/*.html pages.
// Provenance: All technical claims are audited directly from public GitHub repositories under github.com/gyr0byte.

const caseStudies = [
    {
        projectId: 'coderoast',
        seoTitle: 'CodeRoast: AI Code Quality Analyzer Case Study | Sirjan Dulal',
        metaDescription: 'CodeRoast case study: static AST analysis, TF-IDF + Random Forest, PyTorch LSTM severity scoring, CodeBERT, and bilingual LLM feedback.',
        ogImage: 'assets/og/case-study-coderoast-v1.png',
        ogImageAlt: 'CodeRoast case study card by Sirjan Dulal (gyr0byte) — static AST analysis, PyTorch LSTM, CodeBERT, and bilingual LLM feedback',
        visual: {
            kind: 'diagram',
            badge: 'Architecture Diagram',
            src: 'assets/project-previews/coderoast.svg',
            width: 640,
            height: 380,
            alt: 'Architecture schematic showing CodeRoast static source code analysis, ML and PyTorch LSTM severity scoring, and English/Romanized Nepali feedback output',
            caption: 'Architecture schematic (not an application screenshot) illustrating the implemented CodeRoast pipeline from static analysis to ML/DL scoring and bilingual LLM feedback.'
        },
        overview: [
            'CodeRoast is an AI-assisted code quality review application designed to turn dry static checks into clear, memorable feedback. Developers paste a Python, Java, or JavaScript snippet and receive structured quality metrics, severity scoring, visual grade cards, and actionable critique in English or Romanized Nepali.',
            'Instead of relying purely on a single language model prompt, the project pairs deterministic static analysis with classical ML, sequence deep learning, and pretrained Transformer scoring before synthesizing feedback through local or hosted LLM backends.'
        ],
        role: [
            'Individual project conceived, engineered, trained, and maintained by Sirjan Dulal (gyr0byte).',
            'Implemented the static analyzer (`src/analyzer/code_analyzer.py`), TF-IDF + Random Forest classifier (`src/ml/classifier.py`), PyTorch LSTM severity scorer (`src/ml/lstm_model.py`), CodeBERT wrapper (`src/ml/codebert_model.py`), multi-provider LLM generator (`src/roast/llm_generator.py`), and Streamlit interface (`app.py`).'
        ],
        pipeline: [
            'Source Code (Python / Java / JavaScript)',
            '  └─► CodeAnalyzer (Python ast + radon; Java/JS regex heuristics; 8 metrics)',
            '        ├─► CodeQualityClassifier (char_wb TF-IDF 2–4 n-grams, max 5,000 + static metrics → RandomForest)',
            '        ├─► LSTMSeverityModel (PyTorch: Embed 64 → LSTM 128 → LSTM 64 → Dense 32 → Sigmoid)',
            '        ├─► CodeBERTScorer (microsoft/codebert-base, 4-class softmax → weighted severity 0.0–1.0)',
            '        └─► LLMRoastGenerator (Local Ollama llama3.2:3b | Gemini Flash fallback | HF Qwen2.5-Coder | Templates)',
            '              └─► Streamlit UI (Grade S–F, Plotly radar chart, EN / Romanized Nepali critique)'
        ].join('\n'),
        components: [
            {
                title: 'Static Code Analyzer',
                text: 'Extracts 8 code quality metrics via `src/analyzer/code_analyzer.py` and auto-detects language using marker regexes plus Python `ast.parse`. Uses full AST and `radon` complexity checks for Python, and regex-based heuristics for Java and JavaScript.'
            },
            {
                title: 'TF-IDF + Random Forest Classifier',
                text: 'In `src/ml/classifier.py`, character n-gram TF-IDF (`analyzer="char_wb"`, `ngram_range=(2, 4)`, `max_features=5000`) is concatenated with static metrics via `np.hstack` and classified into 4 quality buckets (`Pristine`, `Acceptable`, `Concerning`, `Disaster`) with `RandomForestClassifier(n_estimators=100, max_depth=20, min_samples_split=5)`.'
            },
            {
                title: 'PyTorch LSTM Severity Scorer',
                text: 'Implemented with lazy PyTorch imports in `src/ml/lstm_model.py`. Architecture: `Embedding(64) → LSTM(128) → Dropout → LSTM(64) → Dropout → Dense(32, ReLU) → Dense(1, Sigmoid)` trained with `Adam(lr=0.001)` and `BCELoss` to output a continuous severity score in `[0.0, 1.0]`.'
            },
            {
                title: 'CodeBERT & LLM Feedback Engine',
                text: '`CodeBERTScorer` wraps `microsoft/codebert-base` (4-label classification with expected severity weights `[0.0, 0.33, 0.66, 1.0]` and a safe `(1, 0.5)` fallback when weights cannot load). `LLMRoastGenerator` adds `is_refusal()` filtering and routes across local Ollama (`llama3.2:3b`), Google Gemini Flash fallback, Hugging Face Serverless `Qwen2.5-Coder` candidates, and `NEPALI_ROAST_TEMPLATES`.'
            }
        ],
        decisions: [
            'Character n-gram TF-IDF (`char_wb`, 2–4) captures syntax tokens, indentation cues, and operator patterns across multiple programming languages better than whitespace word tokenization.',
            'Lazy-importing PyTorch keeps Streamlit startup lightweight when running paths that do not invoke the LSTM scorer.',
            'Refusal detection (`is_refusal()`) helps detect common refusal phrases and trigger fallback across providers or curated templates.',
            'Separating deterministic static metrics from generative LLM commentary keeps grading grounded even if an upstream LLM API fails or hits quota limits.'
        ],
        evidence: [
            'Public repository structure verified at `github.com/gyr0byte/CodeRoast` covering `app.py`, `src/analyzer/`, `src/ml/`, `src/roast/`, `src/scoring/`, and training notebooks.',
            '5-fold cross-validation (`cross_val_score(..., cv=5, scoring="accuracy")`) is implemented inside `CodeQualityClassifier.train()`, but no verified benchmark accuracy table is published in the repository documentation, so no accuracy percentage is claimed here.',
            'Documented Streamlit Cloud demo URL (`https://coderoast.streamlit.app/`) exists and wakes on demand after inactivity.'
        ],
        callout: {
            title: 'Hosted Demo vs. Local Execution',
            text: 'The hosted Streamlit Cloud demo serves cloud-supported paths (static analysis, scoring fallbacks, and configured API keys such as Gemini Flash) and sleeps after inactivity. Local GPU features — including local Meta Llama 3.2 3B inference via Ollama and local PyTorch/CodeBERT GPU offload — require running the repository locally.'
        },
        limitations: [
            'Java and JavaScript static analysis relies on regex heuristics rather than full language-specific AST parsers.',
            'No independently reproduced or published accuracy/F1 benchmark score is claimed for the quality classifier, LSTM, or CodeBERT components.',
            'Genuine hosted application screenshots are pending for a future evidence update (the diagram above is an architecture schematic, not a UI screenshot).'
        ],
        sourceLinks: [
            { label: 'code_analyzer.py', url: 'https://github.com/gyr0byte/CodeRoast/blob/main/src/analyzer/code_analyzer.py' },
            { label: 'classifier.py', url: 'https://github.com/gyr0byte/CodeRoast/blob/main/src/ml/classifier.py' },
            { label: 'lstm_model.py', url: 'https://github.com/gyr0byte/CodeRoast/blob/main/src/ml/lstm_model.py' },
            { label: 'codebert_model.py', url: 'https://github.com/gyr0byte/CodeRoast/blob/main/src/ml/codebert_model.py' },
            { label: 'llm_generator.py', url: 'https://github.com/gyr0byte/CodeRoast/blob/main/src/roast/llm_generator.py' }
        ]
    },
    {
        projectId: 'kundali',
        seoTitle: 'Kundali: Astronomical Computation & Grounded Assistant Case Study | Sirjan Dulal',
        metaDescription: 'Kundali academic prototype: deterministic Swiss Ephemeris calculations separated from an evidence-grounded bilingual assistant and LLM pilots.',
        ogImage: 'assets/og/case-study-kundali-v1.png',
        ogImageAlt: 'Kundali case study card by Sirjan Dulal (gyr0byte) — deterministic Swiss Ephemeris engine and grounded assistant',
        visual: {
            kind: 'diagram',
            badge: 'Architecture Diagram',
            src: 'assets/project-previews/kundali.svg',
            width: 640,
            height: 380,
            alt: 'Three-layer Kundali architecture diagram separating deterministic Swiss Ephemeris calculation, approved-evidence grounded assistant, and isolated experimental LLM evaluation pilots',
            caption: 'Architecture schematic (not an application screenshot) reflecting SYSTEM_DESIGN.md and README.md: deterministic computation and approved citations serve ordinary requests, while hosted LLM pilots remain isolated.'
        },
        overview: [
            'Traditional astrology software frequently blurs mathematical astronomical calculation and interpretive commentary inside the same voice. Kundali is an academic prototype built around the principle "Compute First, Interpret Second": verifiable astronomical chart facts are computed deterministically first, and explanations cite approved traditional reference passages or explicitly abstain.',
            'Targeted at Nepali and South Asian academic demonstration workflows, the platform supports bilingual English and Nepali interfaces as well as Gregorian (AD) and bounded Bikram Sambat (BS) birth-date handling.'
        ],
        role: [
            'Individual academic project designed and implemented by Sirjan Dulal (gyr0byte).',
            'Built the FastAPI backend, deterministic Swiss Ephemeris calculation engine, PostgreSQL/Alembic schema, role-based workspace APIs, grounded assistant selection logic, and bilingual Next.js frontend with North and South Indian SVG chart views.'
        ],
        pipeline: [
            'Bilingual Next.js Frontend (EN / NE · North & South Indian SVG Charts · Placement Table)',
            '  └─► FastAPI Backend (67 HTTP ops · Pydantic validation · 3 roles: User / Astrologer / Admin)',
            '        ├─► Deterministic Astronomical Engine (Swiss Ephemeris sidereal, Whole Sign, Vimshottari Dasha)',
            '        ├─► PostgreSQL + Alembic (19 application tables · encrypted birth profiles · export/erasure)',
            '        └─► Grounded Ordinary Assistant (deterministic rules + approved citations + abstention)',
            '              [ISOLATED] Hosted Gemini embedding / generation pilots sit outside ordinary serving'
        ].join('\n'),
        components: [
            {
                title: 'Deterministic Astronomical Engine',
                text: 'Computes sidereal planetary positions, Whole Sign houses, nakshatra/pada, AD and bounded BS conversion, three-level Vimshottari Dasha, and transit overlays. Distinguishes exact, approximate, and unknown birth times with separate result modes.'
            },
            {
                title: 'Grounded Ordinary Assistant',
                text: 'Uses local structured rule selection and approved reference citations instead of unconstrained LLM generation. The last connected repository check documented 332 approved revisions covering 163 distinct bilingual targets, with explicit abstention on unsupported questions.'
            },
            {
                title: 'FastAPI Backend & Data Governance',
                text: 'According to `SYSTEM_DESIGN.md`, the backend exposes 67 mounted HTTP operations across 19 application tables (plus Alembic bookkeeping), encrypted birth profiles, role-based workflows (user, astrologer, administrator), consent-based review, and bilingual JSON account export and erasure.'
            },
            {
                title: 'Isolated Experimental LLM Pilots',
                text: 'Hosted Gemini embedding and generation evaluation scripts (`backend/app/ai/`) exist strictly for synthetic offline evaluation experiments and are explicitly isolated from the ordinary user-serving path.'
            }
        ],
        decisions: [
            'Separating deterministic computation from interpretation keeps deterministic astronomical calculations testable and separate from interpretive text.',
            'Defaulting ordinary serving to approved citations and explicit abstention reduces unsupported interpretive claims by limiting ordinary responses to approved citations or abstention.',
            'Enforcing synthetic-data-only academic demonstration boundaries avoids handling real personal birth records prior to production security audits and practitioner clearance.',
            'Supporting explicit exact, approximate, and unknown birth-time modes avoids pretending missing time-of-birth data produces exact ascendant/house calculations.'
        ],
        evidence: [
            'Repository docs (`README.md`, `SYSTEM_DESIGN.md`, `docs/architecture/academic-candidate.md`) document the implemented academic release candidate baseline using synthetic data only.',
            'Backend architecture specifies 67 HTTP operations, 19 application tables, 3 account roles, and 2 interface languages (English and Nepali).',
            'Previous connected repository check recorded 332 approved knowledge revisions covering 163 distinct bilingual targets; hosted evaluation pilot reproduced existing grounded text without expanding live coverage.'
        ],
        callout: {
            title: 'Scientific & Academic Scope Disclaimer',
            text: 'Traditional astrological interpretations have no established scientific validity for predicting personal outcomes. Kundali is an active academic prototype using synthetic data only — production deployment, real-user records, complete practitioner validation, and finished live LLM integration are NOT claimed.'
        },
        limitations: [
            'Some placement and relationship questions currently return only structured facts or partial explanations because approved bilingual knowledge coverage is still finite.',
            'Milan and Panchang features are restricted to academic/flagged development builds; official Panchang agreement and independent practitioner review remain unconfirmed.',
            'Transactional email, background schedulers, continuous delivery, and public production deployment are deferred.',
            'Application screenshots using synthetic demonstration accounts require running the local PostgreSQL/FastAPI/Next.js prototype stack and were not captured during this static phase.'
        ],
        sourceLinks: [
            { label: 'SYSTEM_DESIGN.md', url: 'https://github.com/gyr0byte/Kundali-SYP/blob/main/SYSTEM_DESIGN.md' },
            { label: 'academic-candidate.md', url: 'https://github.com/gyr0byte/Kundali-SYP/blob/main/docs/architecture/academic-candidate.md' },
            { label: 'backend/app/ai/', url: 'https://github.com/gyr0byte/Kundali-SYP/tree/main/backend/app/ai' }
        ]
    },
    {
        projectId: 'flybot-iot',
        seoTitle: 'FlyBot IoT: Spiking Neural Network & Simulation Case Study | Sirjan Dulal',
        metaDescription: 'FlyBot IoT case study (software by Sirjan Dulal): spiking neural network, Python simulator, MQTT, SQLite, Next.js dashboard, and ESP32 firmware.',
        ogImage: 'assets/og/case-study-flybot-iot-v1.png',
        ogImageAlt: 'FlyBot IoT case study card by Sirjan Dulal (gyr0byte) — spiking neural network simulation and IoT software stack',
        visual: {
            kind: 'diagram',
            badge: 'Architecture Diagram',
            src: 'assets/project-previews/flybot-iot.svg',
            width: 640,
            height: 380,
            alt: 'FlyBot IoT 20 Hz closed-loop software and simulation architecture diagram connecting Python simulator or compiled ESP32 firmware, Mosquitto MQTT broker, spiking neural network brain, SQLite logger, Telegram bot, and Next.js dashboard',
            caption: 'Architecture schematic (not a hardware photo or dashboard screenshot) showing the MQTT-decoupled software stack. ESP32 firmware is written and compiled; physical hardware testing remains pending.'
        },
        overview: [
            'FlyBot IoT is a college Cloud Computing and IoT team project designing a wheeled ESP32 robot whose high-level decisions are driven by a fruit-fly-inspired spiking neural network running off-board over MQTT.',
            'All subsystems communicate strictly through a documented MQTT message contract, allowing a Python robot simulator to stand in identically for the physical ESP32 robot while fast safety reflexes (looming escape, obstacle stop, and Wi-Fi-loss fallback) remain on the edge.'
        ],
        role: [
            'Team project — Sirjan Dulal (gyr0byte) developed the software component, covering simulation and neural control infrastructure rather than claiming sole ownership of the full team project or physical hardware.',
            'Software stack includes the Python spiking neural network controller and simulator, MQTT topic contract, SQLite telemetry logger, Telegram bot commands, Next.js + TypeScript monitoring dashboard, and compiled ESP32 firmware logic.'
        ],
        pipeline: [
            'Python Simulator  [OR]  ESP32 Firmware (written & compiled · NOT flashed yet)',
            '  │  sensors, events, status, ping, reward (20 Hz)',
            '  ▼',
            'Mosquitto MQTT Broker (contract + topic ACLs)',
            '  ├─► Python Brain Service (spiking network → cmd/motor, brain/state, brain/weights)',
            '  ├─► SQLite Logger (all topics → local DB, CSV export, read API)',
            '  ├─► Telegram Bot (alerts, /good, /bad, /stop)',
            '  └─► Next.js + TS Dashboard (authenticated SSE telemetry → same-origin HTTP controls)'
        ].join('\n'),
        components: [
            {
                title: 'Spiking Neural Network & Python Controller',
                text: 'Located in `brain/flybot_brain/`, including `network/engine.py`, `network/circuit.py`, `controllers/neural.py`, and baseline controllers. Simulates internal states (hunger, fear, sleep) and reward-modulated learning ("good bot / bad bot") at a 20 Hz control tick, plus opt-in FlyWire-derived circuit extraction tools.'
            },
            {
                title: 'MQTT Contract & Broker Decoupling',
                text: 'Programs communicate solely through topics defined in `docs/message-contract.md` with Mosquitto access-control lists deciding publish permissions. Motor commands carry a short time-to-live so the robot falls back to local wandering if the server stops responding.'
            },
            {
                title: 'SQLite Logger & Telegram Bot',
                text: 'Logger module (`brain/flybot_brain/logger/`) records every MQTT topic to SQLite with reliability counters, CSV export, and a read API. The Telegram bot (`brain/flybot_brain/bot/`) handles live alerts and remote training commands (`/good`, `/bad`, `/stop`).'
            },
            {
                title: 'Next.js Dashboard & ESP32 Firmware',
                text: 'Next.js + TypeScript dashboard provides login, live overview, telemetry charts, brain state view, history, and validated controls over same-origin HTTP backed by authenticated SSE. ESP32 firmware is written and compiled (`52%` flash, `23%` RAM per README), porting and cross-checking edge logic against the Python simulator.'
            }
        ],
        decisions: [
            'Keeping fast reflexes (looming escape and obstacle stop) on the edge is intended to let obstacle-avoidance reflexes execute locally without waiting on network round trips; these behaviors have been exercised in simulation while physical hardware safety remains unverified.',
            'Using an identical MQTT contract for both the Python simulator and ESP32 firmware enabled end-to-end software development and unit/simulation testing (`brain/tests/`) before physical hardware arrived.',
            'Short TTL motor commands and Wi-Fi-loss fallback are designed to stop or fall back to local wandering if broker connectivity drops; timeout behavior has been tested in software and simulation and awaits verification on physical hardware.',
            'Streaming browser telemetry over authenticated SSE with same-origin HTTP controls avoids exposing raw MQTT broker credentials to the browser.'
        ],
        evidence: [
            'Repository `github.com/gyr0byte/FlyBot-IOT` contains complete software packages across `brain/`, `analysis/`, `dashboard/`, and `firmware/`, plus unit tests in `brain/tests/` (covering baseline, bot, MQTT, designed circuit, FlyWire circuit, learning, lesions, logger, mushroom body, network, plasticity, and refractory behavior).',
            'README implementation status records Phase 6 (ESP32 firmware) as written and compiled (`52%` flash, `23%` RAM) and cross-checked bit-for-bit against simulator edge logic — **not flashed** due to no hardware yet.',
            'Phases 8 (SQLite logger) and 9 (Next.js dashboard) are marked implemented in the repository README.'
        ],
        callout: {
            title: 'Simulation vs. Physical Hardware Validation',
            text: 'All verified execution to date is **software and simulation only**. The ESP32 firmware has been compiled, but it has **not** been flashed or tested on physical robot hardware. Phase 7 (physical robot integration) remains pending, and this is an engineering team project — not published research.'
        },
        limitations: [
            'Physical hardware assembly, flashing, sensor calibration (MQ-3, HC-SR04, LDR), and real-world robot trials have not been conducted yet.',
            'Comparative FlyWire-derived simulation benchmarks remain open in the repository roadmap.',
            'Dashboard screenshots require launching the local MQTT broker + Python brain + Next.js stack and were not captured in this static phase.'
        ],
        sourceLinks: [
            { label: 'brain/flybot_brain/', url: 'https://github.com/gyr0byte/FlyBot-IOT/tree/main/brain/flybot_brain' },
            { label: 'brain/tests/', url: 'https://github.com/gyr0byte/FlyBot-IOT/tree/main/brain/tests' },
            { label: 'README Status Table', url: 'https://github.com/gyr0byte/FlyBot-IOT/blob/main/README.md' }
        ]
    },
    {
        projectId: 'emotion-classification-engine',
        seoTitle: 'Emotion Classification Engine: 6-Class NLP Ensemble Case Study | Sirjan Dulal',
        metaDescription: 'Emotion Classification Engine: six-class NLP model on 16,000 samples (80/20 split) with 13,361 TF-IDF features and 88.75% reported test accuracy.',
        ogImage: 'assets/og/case-study-emotion-classification-engine-v1.png',
        ogImageAlt: 'Emotion Classification Engine case study card by Sirjan Dulal (gyr0byte) — six-class TF-IDF stacking ensemble',
        visual: {
            kind: 'diagram',
            badge: 'Architecture Diagram',
            src: 'assets/project-previews/emotion-classifier.svg',
            width: 640,
            height: 380,
            alt: 'Pipeline diagram showing 16,000 text samples, 13,361 TF-IDF features, a stacking ensemble of Decision Tree, SVC, and Logistic Regression, and six emotion classes with 88.75% reported test accuracy',
            caption: 'Architecture schematic (not an application screenshot) illustrating the 6-class NLP stacking pipeline verified from src/train_pipeline.py, src/text_preprocessor.py, and README.md.'
        },
        overview: [
            'Emotion Classification Engine predicts one of six human emotions — `joy`, `sadness`, `anger`, `fear`, `love`, or `surprise` — from raw English text through an interactive Streamlit web application.',
            'Built as a clean end-to-end classical NLP project, it separates text preprocessing, vectorized feature alignment, model loading, and UI presentation into modular Python scripts alongside the original training notebook.'
        ],
        role: [
            'Individual project designed, trained, packaged, and documented by Sirjan Dulal (gyr0byte).',
            'Implemented the preprocessing module (`src/text_preprocessor.py`), artifact generation/verification pipeline (`src/train_pipeline.py`), inference handler (`src/model_handler.py`), and Streamlit UI (`app.py`).'
        ],
        pipeline: [
            'Raw Input Text (data/train.txt · 16,000-sample source dataset · 6 emotion classes)',
            '  └─► clean_text() (lowercase → strip punctuation → strip digits → strip non-ASCII → NLTK stopwords)',
            '        └─► 80/20 train_test_split (random_state=42 → 12,800 train / 3,200 test samples)',
            '              └─► TfidfVectorizer() (13,361 sparse features)',
            '                    └─► StackingClassifier (Decision Tree + SVC + Logistic Regression → Meta: Logistic Regression)',
            '                          └─► EmotionPredictor → Streamlit Web UI (emotion label + probabilities)'
        ].join('\n'),
        components: [
            {
                title: 'Text Preprocessor',
                text: '`src/text_preprocessor.py` mirrors training normalization in 5 deterministic steps: lowercasing, punctuation removal (`str.maketrans`), digit removal, non-ASCII/emoji stripping, and NLTK English stopword filtering.'
            },
            {
                title: 'TF-IDF Training & Alignment Pipeline',
                text: '`src/train_pipeline.py` loads `data/train.txt` (16,000-sample source dataset), performs an 80/20 split with `random_state=42` (12,800 training / 3,200 test samples), fits `TfidfVectorizer()` on the training subset (producing 13,361 features), and checks `stacking_clf.n_features_in_` matches before saving `tfidf_vectorizer.pkl` and `emotion_mapping.pkl`.'
            },
            {
                title: 'Stacking Ensemble Classifier',
                text: 'Combines three diverse base estimators — Decision Tree, SVC, and Logistic Regression — feeding a Logistic Regression meta-estimator to balance non-linear splits, high-dimensional margins, and calibrated linear probabilities.'
            },
            {
                title: 'Inference Handler & Streamlit UI',
                text: '`EmotionPredictor` (`src/model_handler.py`) deserializes the three pickle artifacts, falls back to lowercased input if preprocessing empties a string of pure numbers/punctuation, and serves predicted emotion labels and metadata to `app.py`.'
            }
        ],
        decisions: [
            'Explicitly checking `stacking_clf.n_features_in_` against `X_train_tfidf.shape[1]` prevents silent feature-dimension skew when regenerating vectorizer artifacts.',
            'Sharing `clean_text()` between training (`train_pipeline.py`) and serving (`model_handler.py`) avoids train/serve preprocessing drift.',
            'Using a fallback when `clean_text()` produces an empty string prevents crashes on emoji-only or punctuation-only user input.',
            'Stacking Decision Tree, SVC, and Logistic Regression leverages complementary bias/variance profiles on sparse TF-IDF matrices without GPU requirements.'
        ],
        evidence: [
            'Dataset: 16,000-sample source dataset in `data/train.txt` across 6 emotion classes (`joy`, `sadness`, `anger`, `fear`, `love`, `surprise`), partitioned via an 80/20 split (`random_state=42`) into 12,800 training samples and 3,200 test samples.',
            'Feature representation: `13,361` TF-IDF features documented in `README.md` and enforced by `train_pipeline.py` feature-count check.',
            'Performance: **88.75% reported test accuracy** on the documented 80/20 holdout split (`random_state=42`). This is reported from the repository documentation and serialized model notes — it was not independently re-executed during this portfolio audit.'
        ],
        callout: {
            title: 'Reported Metric Scope',
            text: 'No per-class precision/recall/F1 table, confusion matrix image, or independently reproduced evaluation log is added beyond the repository\'s documented **88.75% reported test accuracy**. No public Streamlit demo URL is listed because an official live deployment has not been verified.'
        },
        limitations: [
            'Non-ASCII removal discards emojis and non-English scripts that can carry strong emotional signal.',
            'No public hosted demo URL is currently verified; the app runs locally via `streamlit run app.py`.',
            'Per-class evaluation metrics (macro-F1, confusion matrix) and live UI screenshots are not yet archived in the repository.'
        ],
        sourceLinks: [
            { label: 'text_preprocessor.py', url: 'https://github.com/gyr0byte/Sentimental_Analysis/blob/main/src/text_preprocessor.py' },
            { label: 'train_pipeline.py', url: 'https://github.com/gyr0byte/Sentimental_Analysis/blob/main/src/train_pipeline.py' },
            { label: 'model_handler.py', url: 'https://github.com/gyr0byte/Sentimental_Analysis/blob/main/src/model_handler.py' },
            { label: 'app.py', url: 'https://github.com/gyr0byte/Sentimental_Analysis/blob/main/app.py' }
        ]
    },
    {
        projectId: 'pdf-question-answering',
        seoTitle: 'PDF Question-Answering: ChromaDB & Mistral RAG Case Study | Sirjan Dulal',
        metaDescription: 'PDF Question-Answering RAG case study: PyPDFLoader, recursive chunking, sentence-transformer embeddings, ChromaDB, MMR retrieval, and Mistral.',
        ogImage: 'assets/og/case-study-pdf-question-answering-v1.png',
        ogImageAlt: 'PDF Question-Answering case study card by Sirjan Dulal (gyr0byte) — LangChain, ChromaDB, MMR retrieval, and Mistral RAG',
        visual: {
            kind: 'diagram',
            badge: 'Architecture Diagram',
            src: 'assets/project-previews/pdf-qa.svg',
            width: 640,
            height: 380,
            alt: 'RAG pipeline diagram showing PDF upload with SHA-256 caching, PyPDFLoader, recursive chunking (1000/200), MiniLM embeddings, Chroma vector store, MMR retrieval (k=3, fetch_k=10, lambda=0.5), and Mistral generation with abstention prompt',
            caption: 'Architecture schematic (not an application screenshot) verified line-by-line from Generative-AI/RAG/app.py.'
        },
        overview: [
            'PDF Question-Answering ("Chat with your PDF") is an implemented Retrieval-Augmented Generation (RAG) Streamlit application located in the `RAG/` directory of the `Generative-AI` repository.',
            'Users upload a PDF document and ask multi-turn questions in a conversational interface. The app chunks and embeds the document locally into an in-memory vector store, retrieves diverse relevant chunks using Maximum Marginal Relevance (MMR), and passes only that context to a hosted Mistral model with instructions to abstain when unsupported.'
        ],
        role: [
            'Individual project built by Sirjan Dulal (gyr0byte) as part of the hands-on `Generative-AI` engineering repository.',
            'Implemented the full end-to-end ingestion, chunking, embedding, MMR retrieval, prompt template, session caching, and Streamlit chat UI inside `RAG/app.py`.'
        ],
        pipeline: [
            'Uploaded PDF (SHA-256 hash cached in st.session_state["file_key"])',
            '  └─► PyPDFLoader (via tempfile.TemporaryDirectory)',
            '        └─► RecursiveCharacterTextSplitter (chunk_size=1000, chunk_overlap=200)',
            '              └─► HuggingFaceEmbeddings ("sentence-transformers/all-MiniLM-L6-v2", normalize=True, CUDA/CPU)',
            '                    └─► In-memory Chroma Vector Store',
            '                          └─► MMR Retriever (k=3, fetch_k=10, lambda_mult=0.5)',
            '                                └─► Prompt Template (context-only abstention) → ChatMistralAI ("ministral-14b-latest")'
        ].join('\n'),
        components: [
            {
                title: 'Upload Caching & PDF Ingestion',
                text: 'Computes a SHA-256 digest of uploaded PDF bytes (`hashlib.sha256`) stored in `st.session_state["file_key"]` so re-indexing only runs when the file changes. Writes bytes into a scoped `tempfile.TemporaryDirectory()` for `PyPDFLoader` and validates readable pages/chunks exist.'
            },
            {
                title: 'Chunking & Normalized Embeddings',
                text: 'Splits pages with `RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)` and caches `HuggingFaceEmbeddings("sentence-transformers/all-MiniLM-L6-v2", encode_kwargs={"normalize_embeddings": True})` with automatic CUDA/CPU selection via `@st.cache_resource`.'
            },
            {
                title: 'Chroma Vector Store & MMR Retrieval',
                text: 'Indexes chunks into an in-memory `Chroma` store and retrieves context using `search_type="mmr"` with `k=3`, `fetch_k=10`, and `lambda_mult=0.5` to balance query relevance against chunk diversity.'
            },
            {
                title: 'Mistral Generation & Abstention Prompt',
                text: 'Joins the top 3 retrieved chunks into `ChatPromptTemplate` instructing `ChatMistralAI(model_name="ministral-14b-latest")` to answer strictly from the provided context in Markdown, and to say it does not know if the answer is absent.'
            }
        ],
        decisions: [
            'SHA-256 file hashing prevents redundant PDF parsing and re-embedding on every Streamlit rerun during multi-turn chat.',
            'Using MMR (`k=3, fetch_k=10, lambda_mult=0.5`) reduces duplicate or near-identical overlapping chunks in the compact context window compared to pure top-k similarity.',
            'Normalizing `all-MiniLM-L6-v2` embeddings keeps cosine similarity comparisons consistent across CPU and CUDA devices.',
            'Temporary file scoping via `TemporaryDirectory()` scopes temporary PDF files to the ingestion call so they are removed once loading finishes.'
        ],
        evidence: [
            'Full 129-line implementation verified directly at `github.com/gyr0byte/Generative-AI/blob/main/RAG/app.py`.',
            'Companion learning scripts in `RAG/DocumentLoader/`, `RAG/TextSplitter/`, `RAG/VectorStore/`, and `RAG/retrievers/` document each stage individually.',
            'No standalone public deployment or retrieval-accuracy benchmark dataset exists in the repository.'
        ],
        callout: {
            title: 'Groundedness & Hallucination Caveat',
            text: 'The prompt explicitly instructs the model to abstain when context is missing, **not** a deterministic proof against hallucination. Inline page citations / source passage highlights are not currently rendered in `RAG/app.py`, and no retrieval accuracy score (such as Recall@k or MRR) has been measured.'
        },
        limitations: [
            'No retrieval benchmark metrics, automated grounding evaluation, or inline page/chunk citations are implemented.',
            'Scans/image-only PDFs without selectable text fail the readable-text check (no OCR pipeline).',
            'Hardcodes a local Hugging Face cache directory environment variable inside `app.py`, which should be parameterized for portable deployment.',
            'No verified hosted demo URL or captured UI screenshot is available in this phase.'
        ],
        sourceLinks: [
            { label: 'RAG Directory', url: 'https://github.com/gyr0byte/Generative-AI/tree/main/RAG' },
            { label: 'RAG/app.py', url: 'https://github.com/gyr0byte/Generative-AI/blob/main/RAG/app.py' },
            { label: 'RAG/retrievers/mmr.py', url: 'https://github.com/gyr0byte/Generative-AI/blob/main/RAG/retrievers/mmr.py' }
        ]
    },
    {
        projectId: 'next-word-prediction',
        seoTitle: 'Next Word Prediction: Keras LSTM & Streamlit Case Study | Sirjan Dulal',
        metaDescription: 'Next Word Prediction case study: TensorFlow/Keras LSTM language model trained on 3,038 quotes with temperature sampling and Streamlit UI.',
        ogImage: 'assets/og/case-study-next-word-prediction-v1.png',
        ogImageAlt: 'Next Word Prediction case study card by Sirjan Dulal (gyr0byte) — TensorFlow/Keras LSTM language model in Streamlit',
        visual: {
            kind: 'screenshot',
            badge: 'Application Screenshot',
            src: 'assets/case-studies/next-word-prediction-app.png',
            width: 1920,
            height: 970,
            alt: 'Genuine screenshot of the Next Word Studio Streamlit application showing prompt input, generation controls, and temperature-sampled continuation output',
            caption: 'Genuine application screenshot sourced directly from docs/screenshot.png in github.com/gyr0byte/Next_Word_Prediction-LSTM- (1920×970 PNG).'
        },
        overview: [
            'Next Word Prediction ("Next Word Studio") is an end-to-end sequence modeling application built with TensorFlow/Keras and Streamlit. Given a starting phrase, an LSTM language model predicts word-by-word continuations with user-adjustable generation length and sampling temperature.',
            'The project emphasizes clean separation between saved training artifacts, reusable inference code, automated prediction unit tests, and a responsive dark-themed Streamlit frontend.'
        ],
        role: [
            'Individual project created, trained, tested, and deployed by Sirjan Dulal (gyr0byte).',
            'Built the training notebook (`notebooks/next_word_pred.ipynb`), asset loader (`src/model.py`), temperature sampling inference module (`src/prediction.py`), automated unit tests (`tests/test_prediction.py`), and Streamlit interface (`app/app.py`).'
        ],
        pipeline: [
            'quote_dataset.csv (3,038 quotes · 100 training epochs)',
            '  └─► Saved Artifacts: lstm_model.h5 + tokenizer.pkl + max_len.pkl',
            '        └─► load_prediction_assets() (src/model.py)',
            '              └─► pad_sequences(maxlen=max_len, padding="post", truncating="pre")',
            '                    └─► Temperature Scaling: softmax(log(p + 1e-8) / temperature) → np.random.choice()',
            '                          └─► Autoregressive loop (generate_text(), stops early on <unk>) → Next Word Studio UI'
        ].join('\n'),
        components: [
            {
                title: 'Artifact Loader (`src/model.py`)',
                text: 'Lazy-imports `tensorflow.keras.models.load_model`, loads `lstm_model.h5`, `tokenizer.pkl`, and `max_len.pkl` from `models/`, and builds the `index_to_word` lookup dictionary for fast decoding.'
            },
            {
                title: 'Temperature Sampling (`src/prediction.py`)',
                text: '`predict_next_word()` lowercases and tokenizes input, pads/truncates to `max_len` (`padding="post"`, `truncating="pre"`), zeroes out padding index `0`, applies stabilized log-probability scaling by `temperature` (subtracting `max(logits)` before `exp`), and samples stochastically via `np.random.choice`.'
            },
            {
                title: 'Autoregressive Generator & Tests',
                text: '`generate_text()` appends one predicted token per step for the requested `word_count`, breaking early if `<unk>` is sampled. `tests/test_prediction.py` provides automated unit verification of prediction behavior.'
            },
            {
                title: 'Next Word Studio UI (`app/app.py`)',
                text: 'Dark-themed Streamlit workspace offering prompt suggestions, adjustable generation length, temperature slider (focused vs. varied output), HTML-escaped rendering, and deployment on Streamlit Cloud.'
            }
        ],
        decisions: [
            'Zeroing out `predictions[0] = 0` masks the padding token index so it is excluded during sampling.',
            'Subtracting `np.max(logits)` before exponentiation keeps temperature-scaled softmax numerically stable across both low and high temperatures.',
            'Stopping generation immediately when `<unk>` appears prevents repetitive unknown-token artifacts in short continuations.',
            'Saving `tokenizer.pkl` and `max_len.pkl` alongside `lstm_model.h5` preserves consistent vocabulary and sequence-length configuration between training and inference.'
        ],
        evidence: [
            'Genuine application screenshot verified at `docs/screenshot.png` (`1920×970`, embedded above).',
            'Verified live Streamlit Cloud demo: `https://next-word-pred1.streamlit.app/` (Next Word Studio; wakes on demand after inactivity).',
            'Documented sample outputs from prompt `"the only way to"` at temperatures `0.5`, `1.0`, and `1.5` in the repository README.'
        ],
        table: {
            caption: 'Sample generations documented in README.md for prompt "the only way to"',
            headers: ['Temperature', 'Generated Continuation'],
            rows: [
                ['0.5 (more focused)', 'the only way to make life not never reach'],
                ['1.0 (balanced)', 'the only way to break your whole life if'],
                ['1.5 (more varied)', 'the only way to something while yourself is within']
            ]
        },
        callout: {
            title: 'Undocumented Training Metrics',
            text: 'The repository README records **3,038 quotes** and **100 epochs**, with final training loss and validation loss marked `TODO`. Per portfolio accuracy standards, no training accuracy or loss curves are fabricated or claimed here.'
        },
        limitations: [
            'Small 3,038-quote training corpus limits vocabulary coverage and long-range grammatical coherence (visible in sample outputs above).',
            'Final training loss, validation loss, and perplexity metrics are not yet recorded in the repository README.',
            'Streamlit Cloud demo sleeps after periods of inactivity and requires waking on demand.'
        ],
        sourceLinks: [
            { label: 'src/model.py', url: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-/blob/main/src/model.py' },
            { label: 'src/prediction.py', url: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-/blob/main/src/prediction.py' },
            { label: 'app/app.py', url: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-/blob/main/app/app.py' },
            { label: 'tests/test_prediction.py', url: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-/blob/main/tests/test_prediction.py' },
            { label: 'docs/screenshot.png', url: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-/blob/main/docs/screenshot.png' }
        ]
    }
];

module.exports = { caseStudies };
