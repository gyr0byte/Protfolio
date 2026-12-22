// Single Source of Truth for Portfolio Projects (5 Tiers, 9 Projects)
// Shared by scripts/sync-projects.js (static HTML in index.html & about.html) and js/cli.js
(function(global) {
    'use strict';

    const tiers = [
        {
            id: 'flagship',
            title: 'PRIMARY FLAGSHIP',
            subtitle: 'End-to-end AI/ML flagship application'
        },
        {
            id: 'featured',
            title: 'FEATURED ACTIVE PROJECTS',
            subtitle: 'Active academic & systems prototypes'
        },
        {
            id: 'selected',
            title: 'SELECTED AI/ML APPLICATIONS',
            subtitle: 'Implemented NLP, RAG & sequence modeling applications'
        },
        {
            id: 'learning',
            title: 'LEARNING AND EXPERIMENTATION',
            subtitle: 'Structured study archives & GenAI engineering examples'
        },
        {
            id: 'other',
            title: 'OTHER ENGINEERING PROJECTS',
            subtitle: 'Additional non-AI/ML software engineering'
        }
    ];

    const projects = [
        {
            id: 'coderoast',
            order: '01',
            tier: 'flagship',
            vfsFile: 'coderoast.md',
            name: 'CodeRoast',
            status: 'Completed Application',
            statusVariant: 'completed',
            ownership: 'Individual Project',
            summary: 'AI-assisted code quality analysis application combining static code analysis, machine learning, deep learning, and LLM-generated feedback in English and Romanized Nepali.',
            tech: ['Python', 'Streamlit', 'Scikit-learn', 'PyTorch', 'CodeBERT', 'Ollama', 'Gemini API'],
            highlights: [
                'Static analysis of source code quality metrics paired with TF-IDF and Random Forest classification',
                'PyTorch LSTM severity scoring and Hugging Face CodeBERT integration',
                'Interactive Streamlit interface delivering English and Romanized Nepali feedback'
            ],
            footnote: 'Hosted vs. local: Streamlit Cloud demo wakes on demand after inactivity and serves cloud-supported paths; local Ollama/GPU model features require local execution.',
            repoUrl: 'https://github.com/gyr0byte/CodeRoast',
            repoLabel: 'View Repo ↗',
            caseStudyUrl: 'projects/coderoast.html',
            demoUrl: 'https://coderoast.streamlit.app/',
            demoLabel: 'Live Demo (Streamlit) ↗',
            demoTitle: 'Hosted on Streamlit Cloud (wakes on demand if idle); local Ollama/GPU model features require local execution',
            visual: {
                src: 'assets/project-previews/coderoast.svg',
                alt: 'Architecture schematic showing CodeRoast static source analysis, ML and PyTorch LSTM severity scoring, and English/Romanized Nepali feedback generation',
                caption: 'Architecture diagram // Not an application screenshot'
            }
        },
        {
            id: 'kundali',
            order: '02',
            tier: 'featured',
            vfsFile: 'kundali.md',
            name: 'Kundali',
            status: 'Active Prototype · Academic',
            statusVariant: 'prototype',
            ownership: 'Individual Academic Project',
            summary: 'Bilingual English/Nepali academic prototype combining deterministic astronomical chart calculations with a rule-and-evidence-grounded assistant.',
            tech: ['Python', 'FastAPI', 'Next.js', 'Swiss Ephemeris', 'Structured Validation'],
            highlights: [
                'Deterministic astronomical calculation engine backed by a FastAPI backend, Next.js frontend, and structured data validation',
                'Bilingual English/Nepali workspace with a grounded assistant citing approved evidence via deterministic rules',
                'Explicit architectural separation between deterministic computation and experimental LLM inference; interpretations are not framed as scientifically established prediction'
            ],
            footnote: 'Status note: Academic prototype with implemented frontend, backend, and demonstration workflows; production deployment, complete practitioner validation, and finished LLM integration are not claimed.',
            repoUrl: 'https://github.com/gyr0byte/Kundali-SYP',
            repoLabel: 'View Repo ↗',
            caseStudyUrl: 'projects/kundali.html'
        },
        {
            id: 'flybot-iot',
            order: '03',
            tier: 'featured',
            vfsFile: 'flybot-iot.md',
            name: 'FlyBot IoT',
            status: 'Active Development · Simulated',
            statusVariant: 'prototype',
            ownership: 'Team Project · Software Component (Sirjan Dulal)',
            summary: 'Fruit-fly-inspired spiking neural network robot control stack featuring a Python simulator, MQTT messaging, ESP32 firmware, and a real-time web dashboard.',
            tech: ['Python', 'Spiking Neural Network', 'MQTT', 'ESP32', 'Next.js', 'SQLite', 'Telegram Bot'],
            highlights: [
                'Fruit-fly-inspired spiking neural network with Python-based simulator and neural controller over MQTT',
                'Next.js monitoring and control dashboard integrated with SQLite telemetry logging and Telegram notifications',
                'ESP32 firmware written and compiled; software and simulation are implemented while physical hardware integration and robot validation remain pending'
            ],
            footnote: 'Contribution & status: Developed the software component within a team IoT project; physical robot testing has not yet been completed.',
            repoUrl: 'https://github.com/gyr0byte/FlyBot-IOT',
            repoLabel: 'View Repo ↗',
            caseStudyUrl: 'projects/flybot-iot.html'
        },
        {
            id: 'emotion-classification-engine',
            order: '04',
            tier: 'selected',
            vfsFile: 'emotion-classification-engine.md',
            name: 'Emotion Classification Engine',
            status: 'Completed Application',
            statusVariant: 'completed',
            ownership: 'Individual Project',
            metric: '88.75% Reported Test Accuracy',
            summary: 'Six-class text emotion classification application powered by TF-IDF feature extraction, a stacking ensemble classifier, and a Streamlit interface.',
            tech: ['Python', 'Scikit-learn', 'TF-IDF', 'Stacking Classifier', 'Streamlit'],
            highlights: [
                'Six-class emotion classification built on a 16,000-sample source dataset (80/20 train/test split: 12,800 training / 3,200 test samples) with 13,361 TF-IDF features',
                'Stacking classifier combining Decision Tree, SVC, and Logistic Regression estimators with a Logistic Regression meta-estimator',
                'Reported 88.75% test accuracy on the documented evaluation split, served through an interactive Streamlit application'
            ],
            repoUrl: 'https://github.com/gyr0byte/Sentimental_Analysis',
            repoLabel: 'View Repo ↗',
            caseStudyUrl: 'projects/emotion-classification-engine.html',
            visual: {
                src: 'assets/project-previews/emotion-classifier.svg',
                alt: 'Pipeline diagram showing 16,000 text samples, 13,361 TF-IDF features, a stacking classifier of Decision Tree, SVC, and Logistic Regression, and six predicted emotion classes at documented 88.75% test accuracy',
                caption: 'Architecture diagram // 6-class NLP stacking pipeline'
            }
        },
        {
            id: 'pdf-question-answering',
            order: '05',
            tier: 'selected',
            vfsFile: 'pdf-question-answering.md',
            name: 'PDF Question-Answering',
            status: 'Implemented Application',
            statusVariant: 'completed',
            ownership: 'Individual Project · Inside Generative-AI Repo',
            summary: 'Conversational PDF question-answering Streamlit application implementing vector-based RAG inside the Generative-AI repository.',
            tech: ['Python', 'LangChain', 'PyPDFLoader', 'Sentence-Transformers', 'ChromaDB', 'Mistral', 'Streamlit'],
            highlights: [
                'PDF ingestion via PyPDFLoader, recursive text chunking, Hugging Face sentence-transformer embeddings, and Chroma vector storage',
                'Maximum Marginal Relevance (MMR) retrieval paired with Mistral language model generation in a Streamlit conversational UI',
                'Prompt instructions directing the assistant to abstain when retrieved context does not contain an answer'
            ],
            repoUrl: 'https://github.com/gyr0byte/Generative-AI/tree/main/RAG',
            repoLabel: 'View RAG Directory ↗',
            caseStudyUrl: 'projects/pdf-question-answering.html',
            sourceUrl: 'https://github.com/gyr0byte/Generative-AI/blob/main/RAG/app.py',
            sourceLabel: 'View app.py ↗'
        },
        {
            id: 'next-word-prediction',
            order: '06',
            tier: 'selected',
            vfsFile: 'next-word-prediction.md',
            name: 'Next Word Prediction',
            status: 'Completed Application',
            statusVariant: 'completed',
            ownership: 'Individual Project',
            metric: '3,038-Quote Dataset',
            summary: 'LSTM-based next-word prediction application built with TensorFlow/Keras and Streamlit for interactive prompt continuation.',
            tech: ['Python', 'TensorFlow', 'Keras', 'LSTM', 'Streamlit'],
            highlights: [
                'TensorFlow/Keras LSTM model trained on a 3,038-quote dataset with saved tokenizer and sequence-length artifacts',
                'Interactive Streamlit interface with prompt suggestions, adjustable generation length, and temperature sampling',
                'Modular Python inference pipeline accompanied by automated prediction unit tests'
            ],
            footnote: 'Verified live on Streamlit Cloud (Next Word Studio); sleeps after inactivity and wakes on demand.',
            repoUrl: 'https://github.com/gyr0byte/Next_Word_Prediction-LSTM-',
            repoLabel: 'View Repo ↗',
            caseStudyUrl: 'projects/next-word-prediction.html',
            demoUrl: 'https://next-word-pred1.streamlit.app/',
            demoLabel: 'Live Demo (Streamlit) ↗',
            demoTitle: 'Verified live Streamlit Cloud demo (Next Word Studio; wakes on demand after inactivity)'
        },
        {
            id: 'ml-foundations',
            order: '07',
            tier: 'learning',
            vfsFile: 'ml-foundations.md',
            name: 'ML-Foundations',
            status: 'Core Curriculum Complete',
            statusVariant: 'learning',
            ownership: 'Individual Learning Portfolio',
            metric: '65 Jupyter Notebooks',
            summary: 'Structured learning portfolio of 65 practical Jupyter notebooks spanning data foundations, classical machine learning, deep learning, and NLP.',
            tech: ['Python', 'Jupyter', 'NumPy', 'Pandas', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Transformers'],
            highlights: [
                'NumPy, pandas, statistics, classical machine learning, feature engineering, and model evaluation',
                'Ensemble learning, deep learning, NLP, and Transformer fundamentals',
                'Presented as a structured hands-on curriculum archive rather than a production application'
            ],
            repoUrl: 'https://github.com/gyr0byte/ML-Foundations',
            repoLabel: 'View Repo ↗',
            visual: {
                src: 'assets/project-previews/ml-foundations.svg',
                alt: 'Curriculum progression diagram covering 65 Jupyter notebooks from NumPy, Pandas, and Statistics through Classical ML, Deep Learning, and NLP',
                caption: 'Curriculum schematic // 65 practical notebooks'
            }
        },
        {
            id: 'generative-ai-experiments',
            order: '08',
            tier: 'learning',
            vfsFile: 'generative-ai-experiments.md',
            name: 'Generative AI Experiments',
            status: 'Learning Repository · Complete',
            statusVariant: 'learning',
            ownership: 'Individual Learning Repository',
            summary: 'Hands-on Generative AI engineering examples covering chat models, structured outputs, embeddings, vector-based RAG, tool calling, and agent experiments.',
            tech: ['Python', 'LangChain', 'Embeddings', 'RAG', 'ChromaDB', 'Ollama', 'Mistral', 'Gemini API'],
            highlights: [
                'Chat model integrations, prompt templates, structured outputs, output parsers, and conversation history',
                'Embeddings, vector-based RAG pipelines, and LangChain runnable compositions',
                'Tool calling, custom tools, autonomous agent experiments, and local/hosted LLM integrations'
            ],
            relatedRepo: {
                label: 'Related ongoing learning repo (in progress)',
                name: 'Agentic-AI',
                url: 'https://github.com/gyr0byte/Agentic-AI',
                note: 'Early-stage study repo; LangGraph, Vectorless RAG, and other planned advanced topics are not yet completed.'
            },
            repoUrl: 'https://github.com/gyr0byte/Generative-AI',
            repoLabel: 'View Repo ↗'
        },
        {
            id: 'physics-lab',
            order: '09',
            tier: 'other',
            vfsFile: 'physics-lab.md',
            name: 'Physics Lab',
            status: 'Active Development',
            statusVariant: 'other',
            ownership: 'Individual Project',
            summary: "Offline-first interactive physics simulation laboratory for Nepal's Grade 11 and Grade 12 Physics curriculum across Android TV, desktop browsers, and touch devices.",
            tech: ['Kotlin', 'Jetpack Compose', 'TypeScript', 'Vite', 'Canvas', 'Vitest'],
            highlights: [
                "Four implemented curriculum-aligned simulations: Projectile Motion & Newton's Second Law, Simple Harmonic Motion & Mechanical Resonance, and Work, Energy & Power",
                'Interactive physical models with real-time measurements and analytical graphs',
                'D-pad navigation and touch-friendly controls built for offline classroom displays and browsers'
            ],
            repoUrl: 'https://github.com/gyr0byte/physics-lab',
            repoLabel: 'View Repo ↗'
        }
    ];

    const data = { tiers, projects };

    global.PORTFOLIO_PROJECTS = data;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = data;
    }
})(typeof window !== 'undefined' ? window : globalThis);
