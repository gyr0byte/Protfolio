// Single Source of Truth for Portfolio Skills Section (7 Categories, 83 Skills)
// Shared by Directory Tree View (js/skills.js), Neural Network Graph View (js/skills-graph.js),
// scripts/sync-skills-education.js (static HTML in index.html & about.html), and js/cli.js.
(function(global) {
    'use strict';

    const stages = {
        applied: {
            id: 'applied',
            label: 'Applied in Projects',
            shortLabel: 'Applied'
        },
        foundational: {
            id: 'foundational',
            label: 'Foundational / Hands-on Learning',
            shortLabel: 'Hands-on'
        },
        learning: {
            id: 'learning',
            label: 'Currently Learning',
            shortLabel: 'Learning'
        }
    };

    const categories = [
        {
            id: 'ml',
            name: 'Machine Learning & Data Science',
            dirName: '01_Machine_Learning_&_Data_Science/',
            hubLabel: 'ML & Data Science',
            color: '#3fb950',
            lightColor: '#1a7f37',
            skills: [
                { id: 'numpy', label: 'NumPy', stage: 'applied', tooltip: 'N-dimensional arrays & vectorized numerical computing', evidence: ['ml-foundations', 'coderoast'] },
                { id: 'pandas', label: 'Pandas', stage: 'applied', tooltip: 'Tabular data manipulation, cleaning & feature frames', evidence: ['ml-foundations', 'emotion-classification-engine'] },
                { id: 'matplotlib', label: 'Matplotlib', stage: 'foundational', tooltip: '2D plotting, diagnostics & evaluation charts', evidence: ['ml-foundations'] },
                { id: 'seaborn', label: 'Seaborn', stage: 'foundational', tooltip: 'Statistical visualizations & correlation heatmaps', evidence: ['ml-foundations'] },
                { id: 'plotly', label: 'Plotly', stage: 'applied', tooltip: 'Interactive charts & diagnostic dashboards', evidence: ['coderoast'] },
                { id: 'scikit-learn', label: 'Scikit-learn', stage: 'applied', tooltip: 'Classical ML estimators, pipelines & preprocessing', evidence: ['emotion-classification-engine', 'coderoast', 'ml-foundations'] },
                { id: 'random-forest', label: 'Random Forest', stage: 'applied', tooltip: 'Bagged decision tree ensembles for tabular classification', evidence: ['coderoast', 'ml-foundations'] },
                { id: 'svm', label: 'SVC / SVM', stage: 'applied', tooltip: 'Support Vector classifiers & kernel margin models', evidence: ['emotion-classification-engine', 'ml-foundations'] },
                { id: 'logistic-regression', label: 'Logistic Regression', stage: 'applied', tooltip: 'Probabilistic linear classification & meta-estimation', evidence: ['emotion-classification-engine', 'ml-foundations'] },
                { id: 'stacking-ensembles', label: 'Stacking Classifier', stage: 'applied', tooltip: 'Meta-learning ensemble combining diverse base estimators', evidence: ['emotion-classification-engine'] },
                { id: 'feature-engineering', label: 'Feature Engineering', stage: 'applied', tooltip: 'Domain transforms, text vectorization & signal extraction', evidence: ['emotion-classification-engine', 'ml-foundations'] },
                { id: 'xgboost', label: 'XGBoost', stage: 'foundational', tooltip: 'Gradient boosted decision trees explored in ML coursework', evidence: ['ml-foundations'] },
                { id: 'linear-regression', label: 'Linear Regression', stage: 'foundational', tooltip: 'Ordinary least squares & regularized linear models', evidence: ['ml-foundations'] },
                { id: 'voting-ensembles', label: 'Voting Ensembles', stage: 'foundational', tooltip: 'Hard & soft prediction aggregation across models', evidence: ['ml-foundations'] },
                { id: 'k-means', label: 'K-Means', stage: 'foundational', tooltip: 'Centroid-based unsupervised partitioning & clustering', evidence: ['ml-foundations'] },
                { id: 'dbscan', label: 'DBSCAN', stage: 'foundational', tooltip: 'Density-based clustering with outlier detection', evidence: ['ml-foundations'] },
                { id: 'pca', label: 'PCA', stage: 'foundational', tooltip: 'Principal Component Analysis & dimensionality reduction', evidence: ['ml-foundations'] },
                { id: 'cross-validation', label: 'Cross Validation', stage: 'foundational', tooltip: 'K-fold & stratified evaluation for generalization', evidence: ['ml-foundations'] },
                { id: 'gridsearchcv', label: 'GridSearchCV', stage: 'foundational', tooltip: 'Systematic hyperparameter search with cross-validation', evidence: ['ml-foundations'] }
            ]
        },
        {
            id: 'dl_nlp',
            name: 'Deep Learning & NLP',
            dirName: '02_Deep_Learning_&_NLP/',
            hubLabel: 'Deep Learning & NLP',
            color: '#d29922',
            lightColor: '#9a6700',
            skills: [
                { id: 'pytorch', label: 'PyTorch', stage: 'applied', tooltip: 'Dynamic autograd, neural architectures & sequence modeling', evidence: ['coderoast', 'ml-foundations'] },
                { id: 'tensorflow', label: 'TensorFlow', stage: 'applied', tooltip: 'Deep learning training workflows & saved model artifacts', evidence: ['next-word-prediction', 'ml-foundations'] },
                { id: 'keras', label: 'Keras', stage: 'applied', tooltip: 'High-level neural network modeling & LSTM layer APIs', evidence: ['next-word-prediction'] },
                { id: 'lstm', label: 'LSTM', stage: 'applied', tooltip: 'Gated recurrent networks for code severity & text sequences', evidence: ['coderoast', 'next-word-prediction'] },
                { id: 'hugging-face', label: 'Hugging Face Transformers', stage: 'applied', tooltip: 'Pretrained transformer models, embeddings & tokenizers', evidence: ['coderoast', 'pdf-question-answering', 'ml-foundations'] },
                { id: 'codebert', label: 'CodeBERT', stage: 'applied', tooltip: 'Pretrained bimodal transformer for source code analysis', evidence: ['coderoast'] },
                { id: 'tf-idf', label: 'TF-IDF', stage: 'applied', tooltip: 'Sparse lexical weighting for text & code feature extraction', evidence: ['emotion-classification-engine', 'coderoast'] },
                { id: 'text-classification', label: 'Text Classification', stage: 'applied', tooltip: 'Multi-class NLP emotion categorization pipelines', evidence: ['emotion-classification-engine'] },
                { id: 'ast-analysis', label: 'Static AST Analysis', stage: 'applied', tooltip: 'Static source code inspection & quality metric extraction', evidence: ['coderoast'] },
                { id: 'transformers', label: 'Transformers', stage: 'foundational', tooltip: 'Self-attention architectures & sequence fundamentals', evidence: ['ml-foundations'] },
                { id: 'ann', label: 'ANN', stage: 'foundational', tooltip: 'Multi-layer perceptrons & feedforward neural networks', evidence: ['ml-foundations'] },
                { id: 'cnn', label: 'CNN', stage: 'foundational', tooltip: 'Convolutional architectures for spatial feature learning', evidence: ['ml-foundations'] },
                { id: 'rnn', label: 'RNN', stage: 'foundational', tooltip: 'Recurrent sequence modeling with temporal hidden state', evidence: ['ml-foundations'] }
            ]
        },
        {
            id: 'genai',
            name: 'Generative AI & Retrieval',
            dirName: '03_Generative_AI_&_Retrieval/',
            hubLabel: 'GenAI & Retrieval',
            color: '#f78166',
            lightColor: '#cf222e',
            skills: [
                { id: 'langchain', label: 'LangChain', stage: 'applied', tooltip: 'Composable LLM chains, prompts & retrieval workflows', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'rag', label: 'RAG Pipelines', stage: 'applied', tooltip: 'Retrieval-Augmented Generation grounding LLM answers', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'embeddings', label: 'Embeddings', stage: 'applied', tooltip: 'Dense semantic vector representations for document retrieval', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'chromadb', label: 'ChromaDB', stage: 'applied', tooltip: 'Local vector database for semantic chunk storage & MMR search', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'prompt-templates', label: 'Prompt Templates', stage: 'applied', tooltip: 'Reusable parameterized prompts & abstention instructions', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'ollama', label: 'Ollama', stage: 'applied', tooltip: 'Local runtime for serving open-weight LLMs during inference', evidence: ['coderoast', 'generative-ai-experiments'] },
                { id: 'gemini-api', label: 'Gemini API', stage: 'applied', tooltip: 'Hosted Gemini inference & multi-model fallback chains', evidence: ['coderoast', 'generative-ai-experiments'] },
                { id: 'mistral-api', label: 'Mistral API', stage: 'applied', tooltip: 'Hosted Mistral LLM inference in conversational RAG', evidence: ['pdf-question-answering', 'generative-ai-experiments'] },
                { id: 'chat-models', label: 'Chat Model Integration', stage: 'foundational', tooltip: 'Provider-agnostic chat model wiring in Python & LangChain', evidence: ['generative-ai-experiments'] },
                { id: 'structured-outputs', label: 'Structured Outputs', stage: 'foundational', tooltip: 'Schema-constrained LLM responses for downstream code', evidence: ['generative-ai-experiments'] },
                { id: 'output-parsers', label: 'Output Parsers', stage: 'foundational', tooltip: 'Post-processing raw model text into typed Python objects', evidence: ['generative-ai-experiments'] },
                { id: 'langchain-runnables', label: 'LangChain Chains & Runnables', stage: 'foundational', tooltip: 'Declarative composition of prompts, models & parsers', evidence: ['generative-ai-experiments'] },
                { id: 'tool-calling', label: 'Tool Calling', stage: 'foundational', tooltip: 'Schema-bound function execution in LLM workflows', evidence: ['generative-ai-experiments'] },
                { id: 'custom-tools', label: 'Custom Tools', stage: 'foundational', tooltip: 'Python tool wrappers exposed to tool-using LLM agents', evidence: ['generative-ai-experiments'] },
                { id: 'ai-agents', label: 'Autonomous AI Agent Experiments', stage: 'foundational', tooltip: 'Hands-on experiments orchestrating multi-step tool agents', evidence: ['generative-ai-experiments'] },
                { id: 'conversation-memory', label: 'Conversation Memory', stage: 'foundational', tooltip: 'Retaining multi-turn message history across LLM calls', evidence: ['generative-ai-experiments'] },
                { id: 'langgraph', label: 'LangGraph', stage: 'learning', tooltip: 'Currently learning: stateful cyclic agent graphs (not yet applied in a completed project)' },
                { id: 'vectorless-rag', label: 'Vectorless RAG', stage: 'learning', tooltip: 'Currently learning: non-vector retrieval approaches (planned study topic)' }
            ]
        },
        {
            id: 'lang',
            name: 'Programming Languages',
            dirName: '04_Programming_Languages/',
            hubLabel: 'Languages',
            color: '#58a6ff',
            lightColor: '#0969da',
            skills: [
                { id: 'python', label: 'Python', stage: 'applied', tooltip: 'Primary language for ML, NLP, RAG, APIs & simulation tooling', evidence: ['coderoast', 'kundali', 'flybot-iot', 'emotion-classification-engine', 'pdf-question-answering', 'next-word-prediction'] },
                { id: 'sql', label: 'SQL', stage: 'applied', tooltip: 'Relational queries, schemas & embedded telemetry logging', evidence: ['flybot-iot'] },
                { id: 'javascript', label: 'JavaScript', stage: 'applied', tooltip: 'Interactive web frontends, DOM logic & canvas visuals' },
                { id: 'typescript', label: 'TypeScript', stage: 'applied', tooltip: 'Statically typed web & dashboard applications', evidence: ['physics-lab', 'kundali', 'flybot-iot'] },
                { id: 'html5', label: 'HTML5', stage: 'applied', tooltip: 'Semantic markup, accessibility & structured metadata' },
                { id: 'css3', label: 'CSS3', stage: 'applied', tooltip: 'Responsive Grid/Flexbox layouts & design tokens' },
                { id: 'java', label: 'Java', stage: 'foundational', tooltip: 'Object-oriented coursework & software architecture fundamentals' },
                { id: 'c', label: 'C', stage: 'foundational', tooltip: 'Foundational procedural programming, pointers & memory basics' }
            ]
        },
        {
            id: 'backend',
            name: 'Backend & Application Engineering',
            dirName: '05_Backend_&_Application_Engineering/',
            hubLabel: 'Backend & Apps',
            color: '#39c5cf',
            lightColor: '#0f766e',
            skills: [
                { id: 'streamlit', label: 'Streamlit', stage: 'applied', tooltip: 'Interactive web interfaces for ML, NLP & RAG applications', evidence: ['coderoast', 'emotion-classification-engine', 'pdf-question-answering', 'next-word-prediction'] },
                { id: 'fastapi', label: 'FastAPI', stage: 'applied', tooltip: 'Typed Python REST backend powering deterministic chart APIs', evidence: ['kundali'] },
                { id: 'pydantic', label: 'Structured Validation / Pydantic', stage: 'applied', tooltip: 'Runtime schema validation & strict API data contracts', evidence: ['kundali'] },
                { id: 'rest-apis', label: 'REST APIs', stage: 'applied', tooltip: 'Stateless HTTP endpoints, routing & JSON contracts', evidence: ['kundali'] },
                { id: 'nextjs', label: 'Next.js', stage: 'applied', tooltip: 'Frontend & live monitoring dashboards for web prototypes', evidence: ['kundali', 'flybot-iot'] },
                { id: 'mqtt', label: 'MQTT', stage: 'applied', tooltip: 'Pub/sub messaging connecting neural controller, simulator & dashboard', evidence: ['flybot-iot'] },
                { id: 'sqlite', label: 'SQLite', stage: 'applied', tooltip: 'Embedded relational database for sensor & event logging', evidence: ['flybot-iot'] },
                { id: 'flask', label: 'Flask', stage: 'foundational', tooltip: 'Lightweight Python web service fundamentals' },
                { id: 'sqlalchemy', label: 'SQLAlchemy', stage: 'foundational', tooltip: 'Python SQL toolkit & ORM fundamentals' }
            ]
        },
        {
            id: 'testing',
            name: 'Testing, Tools & Deployment',
            dirName: '06_Testing,_Tools_&_Deployment/',
            hubLabel: 'Testing & Tools',
            color: '#db61a2',
            lightColor: '#bf3989',
            skills: [
                { id: 'git', label: 'Git', stage: 'applied', tooltip: 'Distributed version control, branching & commit history' },
                { id: 'github', label: 'GitHub', stage: 'applied', tooltip: 'Repository hosting, documentation & project workflows' },
                { id: 'jupyter', label: 'Jupyter Notebook', stage: 'applied', tooltip: 'Interactive notebooks for experiments, EDA & model training', evidence: ['ml-foundations', 'coderoast', 'emotion-classification-engine', 'next-word-prediction'] },
                { id: 'streamlit-cloud', label: 'Streamlit Cloud', stage: 'applied', tooltip: 'Managed hosting for Streamlit ML web demos', evidence: ['coderoast', 'next-word-prediction'] },
                { id: 'pytest', label: 'pytest', stage: 'applied', tooltip: 'Automated unit tests for Python prediction pipelines', evidence: ['next-word-prediction'] },
                { id: 'vitest', label: 'Vitest', stage: 'applied', tooltip: 'Automated unit tests for TypeScript simulation models', evidence: ['physics-lab'] },
                { id: 'vs-code', label: 'VS Code', stage: 'applied', tooltip: 'Primary IDE for Python ML, web & firmware development' },
                { id: 'uv', label: 'uv', stage: 'foundational', tooltip: 'Fast Python dependency & virtual environment tooling' },
                { id: 'postman', label: 'Postman', stage: 'foundational', tooltip: 'API endpoint testing, payloads & request inspection' }
            ]
        },
        {
            id: 'math',
            name: 'Mathematics & Computational Foundations',
            dirName: '07_Mathematics_&_Computational_Foundations/',
            hubLabel: 'Math & CS',
            color: '#bc8cff',
            lightColor: '#8250df',
            skills: [
                { id: 'linear-algebra', label: 'Linear Algebra', stage: 'foundational', tooltip: 'Vectors, matrices, eigenvalues & tensor operations', evidence: ['ml-foundations'] },
                { id: 'probability', label: 'Probability', stage: 'foundational', tooltip: 'Random variables, Bayes theorem & distributions', evidence: ['ml-foundations'] },
                { id: 'statistics', label: 'Statistics', stage: 'foundational', tooltip: 'Estimation, variance, correlation & data inference', evidence: ['ml-foundations'] },
                { id: 'hypothesis-testing', label: 'Hypothesis Testing', stage: 'foundational', tooltip: 'p-values, confidence intervals & statistical tests', evidence: ['ml-foundations'] },
                { id: 'dsa', label: 'DSA', stage: 'foundational', tooltip: 'Data Structures & Algorithms for algorithmic problem solving' },
                { id: 'oop', label: 'OOP', stage: 'foundational', tooltip: 'Object-Oriented design, encapsulation & modular architecture' },
                { id: 'numerical-methods', label: 'Numerical Methods', stage: 'foundational', tooltip: 'Iterative optimization, approximation & numerical solvers', evidence: ['ml-foundations'] }
            ]
        }
    ];

    // Recruiter-scannable overview referencing canonical skill IDs
    const coreSummary = [
        {
            id: 'primary-aiml',
            title: 'Core AI/ML Stack',
            stage: 'applied',
            subtitle: 'Primary languages, ML/DL libraries, vector tooling & web frameworks',
            skillIds: [
                'python', 'sql', 'scikit-learn', 'pytorch', 'tensorflow', 'keras',
                'numpy', 'pandas', 'matplotlib', 'seaborn', 'plotly',
                'langchain', 'hugging-face', 'chromadb', 'ollama',
                'streamlit', 'fastapi', 'git', 'github', 'jupyter'
            ],
            evidenceNotes: [
                'PyTorch & CodeBERT -> CodeRoast',
                'Scikit-learn & TF-IDF -> Emotion Classification Engine',
                'LangChain, ChromaDB & Embeddings -> PDF Question-Answering',
                'TensorFlow & Keras -> Next Word Prediction',
                'FastAPI & Structured Validation -> Kundali'
            ]
        },
        {
            id: 'hands-on-genai',
            title: 'Generative AI & Agentic AI',
            stage: 'foundational',
            subtitle: 'Hands-on building blocks across LangChain & retrieval workflows',
            skillIds: [
                'chat-models', 'structured-outputs', 'output-parsers', 'prompt-templates',
                'tool-calling', 'custom-tools', 'langchain-runnables', 'ai-agents',
                'rag', 'embeddings', 'conversation-memory'
            ]
        },
        {
            id: 'currently-learning',
            title: 'Currently Learning',
            stage: 'learning',
            subtitle: 'Active study topics — not yet applied in completed projects',
            skillIds: ['langgraph', 'vectorless-rag']
        }
    ];

    // Curated conceptual relationships across and within clusters (all IDs validated by sync script)
    const conceptualLinks = [
        // ML <-> Math & Foundations
        ['numpy', 'linear-algebra'],
        ['numpy', 'numerical-methods'],
        ['pca', 'linear-algebra'],
        ['linear-regression', 'linear-algebra'],
        ['logistic-regression', 'probability'],
        ['probability', 'statistics'],
        ['hypothesis-testing', 'statistics'],
        ['matplotlib', 'seaborn'],
        ['matplotlib', 'plotly'],
        ['pandas', 'feature-engineering'],
        ['scikit-learn', 'cross-validation'],
        ['scikit-learn', 'gridsearchcv'],
        ['scikit-learn', 'stacking-ensembles'],
        ['scikit-learn', 'voting-ensembles'],
        ['xgboost', 'cross-validation'],

        // Deep Learning & NLP
        ['python', 'scikit-learn'],
        ['python', 'pytorch'],
        ['pytorch', 'cnn'],
        ['pytorch', 'lstm'],
        ['pytorch', 'transformers'],
        ['ann', 'pytorch'],
        ['rnn', 'lstm'],
        ['tensorflow', 'keras'],
        ['tensorflow', 'lstm'],
        ['transformers', 'hugging-face'],
        ['transformers', 'codebert'],
        ['codebert', 'ast-analysis'],
        ['tf-idf', 'text-classification'],
        ['stacking-ensembles', 'text-classification'],

        // Generative AI & Retrieval
        ['python', 'langchain'],
        ['langchain', 'langgraph'],
        ['langchain', 'rag'],
        ['langchain', 'prompt-templates'],
        ['langchain', 'langchain-runnables'],
        ['langchain', 'structured-outputs'],
        ['structured-outputs', 'output-parsers'],
        ['langchain', 'chat-models'],
        ['langchain', 'conversation-memory'],
        ['langgraph', 'ai-agents'],
        ['tool-calling', 'ai-agents'],
        ['tool-calling', 'custom-tools'],
        ['rag', 'embeddings'],
        ['rag', 'vectorless-rag'],
        ['rag', 'mistral-api'],
        ['transformers', 'embeddings'],
        ['embeddings', 'chromadb'],
        ['ollama', 'gemini-api'],

        // Languages, Backend, Testing & Deployment
        ['python', 'fastapi'],
        ['python', 'flask'],
        ['python', 'streamlit'],
        ['python', 'pytest'],
        ['python', 'uv'],
        ['python', 'dsa'],
        ['python', 'mqtt'],
        ['python', 'jupyter'],
        ['java', 'oop'],
        ['ast-analysis', 'oop'],
        ['javascript', 'typescript'],
        ['typescript', 'vitest'],
        ['html5', 'css3'],
        ['fastapi', 'pydantic'],
        ['fastapi', 'rest-apis'],
        ['fastapi', 'nextjs'],
        ['rest-apis', 'postman'],
        ['sql', 'sqlalchemy'],
        ['sqlalchemy', 'sqlite'],
        ['mqtt', 'sqlite'],
        ['streamlit', 'streamlit-cloud'],
        ['git', 'github']
    ];

    function getTotalSkillCount() {
        return categories.reduce((sum, cat) => sum + cat.skills.length, 0);
    }

    function getCategoryById(id) {
        return categories.find(c => c.id === id) || null;
    }

    function getSkillById(id) {
        for (let i = 0; i < categories.length; i++) {
            const found = categories[i].skills.find(s => s.id === id);
            if (found) return found;
        }
        return null;
    }

    function getStageCounts() {
        const counts = { applied: 0, foundational: 0, learning: 0 };
        categories.forEach(cat => {
            cat.skills.forEach(s => {
                if (Object.prototype.hasOwnProperty.call(counts, s.stage)) {
                    counts[s.stage] += 1;
                }
            });
        });
        return counts;
    }

    const skillsData = {
        stages,
        categories,
        coreSummary,
        conceptualLinks,
        getTotalSkillCount,
        getCategoryById,
        getSkillById,
        getStageCounts
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = skillsData;
    }
    global.SKILLS_DATA = skillsData;
})(typeof window !== 'undefined' ? window : globalThis);
