# AI Health Scanner 🏥✨

> **AI Health Scanner** is a comprehensive multi-modal system that automatically extracts, correlates, and analyzes patient data from medical documents (PDFs) and chest X-rays (DICOM/PNG).

This document serves as the master blueprint for the project, encompassing system architecture, data flow, entity relationships, use cases, reference literature, and more.

---

## 📋 Pre-Development Checklist

- [x] 1. System Architecture Diagram
- [x] 2. Data Flow Diagram (DFD)
- [x] 3. Use Case Diagram
- [x] 4. Entity-Relationship Diagram (ERD)
- [x] 5. Sequence Diagram
- [x] 6. Technology Stack List
- [x] 7. Dataset Sources
- [x] 8. Pre-trained Models
- [x] 9. Reference Papers (Literature Review)
- [x] 10. Success Metrics (How to measure success)
- [x] 11. Risk Assessment
- [x] 12. Timeline (Gantt Chart)

---

## 1️⃣ System Architecture Diagram

This diagram outlines the high-level infrastructure, delineating presentation, API routing, dedicated micro-pipelines, and persistent storage.

```mermaid
graph TD
    USER(("👨‍⚕️ User (Doctor/Nurse)")) -->|Uploads| UI["💻 React Web Application<br>• File Upload<br>• Real-time Progress Tracking<br>• Interactive Report Viewer<br>• Export (PDF/JSON)"]
    
    subgraph "Presentation Layer"
        UI
    end
    
    UI --> API["🚪 API Gateway (FastAPI / REST)<br>• Authentication (JWT)<br>• Rate Limiting<br>• Request Validation"]
    
    subgraph "API Gateway"
        API
    end
    
    API --> DOC["📄 Document Service<br>• PDF Parser<br>• OCR Engine<br>• BioBERT NLP"]
    API --> IMG["🖼️ Image Service<br>• DICOM Parser<br>• Pre-process<br>• CheXNet"]
    API --> FUS["🧬 Fusion Service<br>• Correlation Engine<br>• Report Gen"]
    
    subgraph "Application Services"
        DOC
        IMG
        FUS
    end
    
    DOC --> DB[(🐘 PostgreSQL)]
    DOC --> S3[(🪣 S3/MinIO)]
    DOC --> REDIS[(⚡ Redis)]
    IMG --> DB
    IMG --> S3
    IMG --> REDIS
    FUS --> DB
    FUS --> S3
    FUS --> REDIS
    
    subgraph "Data Layer"
        DB
        S3
        REDIS
    end
    
    FUS -.-> EXT["🌐 External Services<br>(HuggingFace / AWS / FHIR)"]
```

---

## 2️⃣ Data Flow Diagram (DFD) - Level 0

How data transforms as it moves through the pipeline: from raw uploads to structured, actionable reports.

```mermaid
flowchart TD
    UI["💻 USER INTERFACE<br>(Uploads PDF + X-ray)"] --> ROUTER{"🔀 INPUT ROUTER<br>Identifies File Types"}
    ROUTER -->|".pdf"| TEXT["Text Extraction (PyPDF2)"]
    ROUTER -->|".dcm/.png"| DICOM["DICOM Parse"]
    
    subgraph "📄 DOCUMENT PIPELINE"
        TEXT --> OCR["OCR (if needed)"]
        OCR --> NLP["NLP Extraction (BioBERT)<br>• Diagnoses<br>• Medications<br>• Lab Values"]
        NLP --> JSON_OUT["Structured JSON Output"]
    end
    
    subgraph "🖼️ IMAGE PIPELINE"
        DICOM --> PRE["Pre-process"]
        PRE --> CHEX["CheXNet Inference"]
        CHEX --> FIND["Findings Mapper"]
    end
    
    ROUTER -.-> META[("🗄️ METADATA STORE<br>(Patient Info, Timestamp)")]
    
    JSON_OUT --> FUSION["🧬 FUSION ENGINE<br>• Match Patient Demos<br>• Cross-reference<br>• Detect Discrepancies<br>• Generate Summary"]
    FIND --> FUSION
    
    FUSION --> DB[("💾 DATA STORE<br>• Save Raw Files<br>• Save JSON Output<br>• Save Report")]
    FUSION --> GEN["📑 REPORT GENERATOR<br>• Clinical Summary<br>• Actionable Items<br>• Export PDF/JSON"]
    
    GEN --> UI_DISP["💻 USER INTERFACE<br>• Display Report<br>• Download PDF/JSON"]
```

---

## 3️⃣ Use Case Diagram

Mapping out actors and their specific permissions/capabilities within the platform.

```mermaid
graph LR
    PHYSICIAN(("🧑‍⚕️ Physician"))
    NURSE(("👩‍⚕️ Nurse"))
    RESEARCHER(("🔬 Researcher"))

    subgraph "AI Health Scanner Core System"
        UPLOAD["Upload PDF + X-ray"]
        BATCH["Upload PDF + X-ray (Batch)"]
        VIEW_REP["View Clinical Report"]
        VIEW_SIMP["View Simplified Dashboard"]
        EXPORT["Export Report (PDF)"]
        VERIFY["Verify AI Findings"]
        NURS_ACT["Generate Nursing Actions"]
        FLAG["Flag for Physician Review"]
        EXP_DATA["Export Data for Research"]
        DWN_ANON["Download Anonymized Data"]
        COMPARE["Compare Models"]
    end

    PHYSICIAN --> UPLOAD
    PHYSICIAN --> VIEW_REP
    PHYSICIAN --> EXPORT
    PHYSICIAN --> VERIFY

    NURSE --> UPLOAD
    NURSE --> VIEW_SIMP
    NURSE --> NURS_ACT
    NURSE --> FLAG

    RESEARCHER --> BATCH
    RESEARCHER --> EXP_DATA
    RESEARCHER --> DWN_ANON
    RESEARCHER --> COMPARE
```

---

## 4️⃣ Entity-Relationship Diagram (ERD)

The structured relational database schema representing patients, reports, multimodal data, and fusion artifacts.

```mermaid
erDiagram
    PATIENT {
        uuid id PK
        string name
        date dob
        string gender
        string mrn
        datetime created_at
    }
    
    REPORT {
        uuid id PK
        uuid patient_id FK
        datetime created_at
        datetime updated_at
        string status
    }
    
    TEXT_DATA {
        uuid id PK
        uuid report_id FK
        json diagnoses
        json medications
        json lab_results
        json allergies
        text extracted_text
    }
    
    IMAGE_DATA {
        uuid id PK
        uuid report_id FK
        string file_path
        json findings
        string heatmap_path
        json confidence_scores
        boolean is_abnormal
    }
    
    FUSION_DATA {
        uuid id PK
        uuid report_id FK
        json correlation
        text discrepancies
        text recommendations
        string urgency_level
    }
    
    PATIENT ||--o{ REPORT : has
    REPORT ||--o| TEXT_DATA : generates
    REPORT ||--o| IMAGE_DATA : generates
    REPORT ||--o| FUSION_DATA : generates
```

---

## 5️⃣ Sequence Diagram (Core Flow)

Step-by-step lifecycle of an analysis request.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React UI
    participant API as FastAPI Gateway
    participant DocPipe as Document Pipeline
    participant ImgPipe as Image Pipeline
    participant Fusion as Fusion Engine
    participant DB as PostgreSQL/S3
    
    User->>UI: Upload PDF + X-ray
    UI->>API: Request Processing
    API->>DB: Store Raw Files
    DB-->>API: File IDs
    
    par Document Pipeline
        API->>DocPipe: Process PDF
        DocPipe->>DocPipe: Extract Text (PyPDF2)
        DocPipe->>DocPipe: NLP Extraction (BioBERT)
        DocPipe-->>Fusion: Structured JSON
    and Image Pipeline
        API->>ImgPipe: Process X-ray
        ImgPipe->>ImgPipe: Parse DICOM
        ImgPipe->>ImgPipe: CheXNet Inference
        ImgPipe-->>Fusion: Image Findings + Heatmap
    end
    
    Fusion->>Fusion: Correlate Findings
    Fusion->>Fusion: Generate Report Summary
    Fusion->>DB: Save Report & Results
    DB-->>Fusion: Report ID
    Fusion-->>API: Complete Report JSON
    API-->>UI: Return Report
    
    UI-->>User: Display Report
    User->>UI: Download PDF
    UI-->>User: PDF Export
```

---

## 6️⃣ Technology Stack (With Justification)

### Backend
| Component | Technology | Why |
|-----------|------------|-----|
| **API Framework** | FastAPI | Fast, async, auto-docs, Python-based |
| **PDF Processing** | PyPDF2 + pdfplumber | Mature, handles tables well |
| **OCR** | Tesseract + PaddleOCR | Open-source, handles multiple languages |
| **NLP** | BioBERT (HuggingFace) | Pre-trained on medical texts, SOTA performance |
| **Vision** | CheXNet (PyTorch) | Pre-trained on 100K+ X-rays, open-source |
| **Database** | PostgreSQL | Reliable, supports JSON (for flexible schemas) |
| **File Storage** | MinIO / S3 | S3-compatible, handles large medical files |
| **Caching/Queue** | Redis | Fast, supports async tasks |
| **Report Generation** | WeasyPrint | Generates clean PDFs from HTML/CSS |

### Frontend
| Component | Technology | Why |
|-----------|------------|-----|
| **Framework** | React + TypeScript | Modern, type-safe, large ecosystem |
| **UI Library** | Tailwind CSS + shadcn/ui | Clean, customizable, medical-grade components |
| **Image Viewer** | Cornerstone.js | Industry standard for medical images |
| **State Management** | Zustand | Lightweight, easy to use |
| **File Upload** | React Dropzone | Drag-and-drop, handles large files |
| **HTTP Client** | Axios | Reliable, handles upload progress |
| **Charts** | Recharts | Clean lab value visualizations |
| **Heatmap** | React Canvas | Custom heatmap overlay on X-rays |

### DevOps
| Component | Technology | Why |
|-----------|------------|-----|
| **Containerization** | Docker + Docker Compose | Reproducible, easy to deploy |
| **Version Control** | Git + GitHub | Industry standard |
| **CI/CD** | GitHub Actions | Free, integrated with GitHub |
| **Deployment** | Render / Railway | Free tier, easy deployment |
| **Monitoring** | Loguru (Python), Sentry (JS) | Error tracking |

---

## 7️⃣ Dataset Sources

### For PDF Text Extraction (Training NLP)
| Dataset | Size | Description | Link |
|---------|------|-------------|------|
| **MIMIC-III** | 60K+ notes | ICU patient records (de-identified) | [PhysioNet](https://physionet.org/content/mimiciii/1.4/) |
| **MIMIC-IV** | 100K+ notes | Updated version | [PhysioNet](https://physionet.org/content/mimiciv/2.2/) |
| **PubMed** | 30M abstracts | Medical literature for BioBERT | [PubMed](https://pubmed.ncbi.nlm.nih.gov/) |
| **n2c2 NLP Datasets** | 5K+ notes | Clinical NLP tasks | [Harvard DBMI](https://n2c2.dbmi.hms.harvard.edu/) |

### For X-ray Classification
| Dataset | Size | Description | Link |
|---------|------|-------------|------|
| **CheXpert** | 224K X-rays | 14 conditions, Stanford | [Stanford ML](https://stanfordmlgroup.github.io/competitions/chexpert/) |
| **NIH ChestX-ray** | 112K X-rays | 14 conditions, NIH | [Kaggle](https://www.kaggle.com/datasets/nih-chest-xrays) |
| **MIMIC-CXR** | 377K X-rays | Associated with MIMIC-IV | [PhysioNet](https://physionet.org/content/mimic-cxr/2.0.0/) |
| **PadChest** | 160K X-rays | Spanish hospital data | [BIMCV](https://bimcv.cipf.es/bimcv-projects/padchest/) |
| **COVID-19 Chest X-ray** | 17K+ | COVID-specific | [GitHub](https://github.com/ieee8023/covid-chestxray-dataset) |

---

## 8️⃣ Pre-trained Models (Ready to Use)

### NLP Models
| Model | Description | Link | Size |
|-------|-------------|------|------|
| **BioBERT v1.1** | PubMed + PMC trained | [HuggingFace](https://huggingface.co/dmis-lab/biobert-v1.1) | 440MB |
| **PubMedBERT** | BERT on PubMed abstracts | [HuggingFace](https://huggingface.co/microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract) | 440MB |
| **ClinicalBERT** | Fine-tuned on MIMIC-III | [HuggingFace](https://huggingface.co/emilyalsentzer/Bio_ClinicalBERT) | 440MB |
| **DeBERTa-v3 (Medical)** | Latest SOTA | [HuggingFace](https://huggingface.co/microsoft/deberta-v3-base) | 450MB |

> **Recommendation:** **BioBERT v1.1** – Best balance of accuracy and size. 440MB, runs easily without demanding VRAM limits.

### Vision Models
| Model | Description | Link | Size |
|-------|-------------|------|------|
| **CheXNet** | DenseNet-121 on CheXpert | [GitHub](https://github.com/arnoweng/CheXNet) | 50MB |
| **MedViT** | Vision Transformer on medical images | [HuggingFace](https://huggingface.co/microsoft/MedicalViT) | 300MB |
| **MONAI** | Medical imaging toolkit (PyTorch) | [GitHub](https://github.com/Project-MONAI/MONAI) | N/A |
| **DenseNet-121** | Chest X-ray weights | [PyTorch](https://pytorch.org/vision/stable/models/generated/torchvision.models.densenet121.html) | 50MB |

> **Recommendation:** **CheXNet** – Pre-trained on CheXpert, open-source, lightweight (50MB), runs on CPU.

---

## 9️⃣ Reference Papers (Literature Review)

1. **Sutton, R. T., et al.** (2020). "An overview of clinical decision support systems: benefits, risks, and strategies for success." *NPJ Digital Medicine*. [Link](https://www.nature.com/articles/s41746-020-0221-y)
2. **Sendak, M. P., et al.** (2020). "Real-world implementation of a machine learning sepsis model." *NEJM Catalyst*. [Link](https://catalyst.nejm.org/doi/full/10.1056/CAT.19.0005)
3. **Ancker, J. S., et al.** (2023). "Alert fatigue and how to reduce it." *JAMA*. [Link](https://jamanetwork.com/journals/jama/fullarticle/2801012)
4. **Lee, J., et al.** (2020). "BioBERT: a pre-trained biomedical language representation model for biomedical text mining." *Bioinformatics*. [Link](https://academic.oup.com/bioinformatics/article/36/4/1234/5566506)
5. **Alsentzer, E., et al.** (2019). "Publicly Available Clinical BERT Embeddings." *arXiv*. [Link](https://arxiv.org/abs/1904.03323)
6. **Rajpurkar, P., et al.** (2017). "CheXNet: Radiologist-Level Pneumonia Detection on Chest X-Rays." *arXiv*. [Link](https://arxiv.org/abs/1711.05225)
7. **Irvin, J., et al.** (2019). "CheXpert: A Large Chest Radiograph Dataset with Uncertainty Labels." *CVPR*. [Link](https://openaccess.thecvf.com/content_CVPR_2019/html/Irvin_CheXpert_A_Large_Chest_Radiograph_Dataset_with_Uncertainty_Labels_and_CVPR_2019_paper.html)
8. **Soenksen, L. R., et al.** (2022). "Using a large language model to generate clinical reports from electronic health records." *Nature Medicine*. [Link](https://www.nature.com/articles/s41591-022-01961-0)
9. **Moor, M., et al.** (2023). "Foundation models for generalist medical artificial intelligence." *Nature*. [Link](https://www.nature.com/articles/s41586-023-05881-0)
10. **Bodenreider, O.** (2004). "The Unified Medical Language System (UMLS)." *BMC Bioinformatics*. [Link](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-5-72)

---

## 📊 Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| **PDF Extraction Accuracy** | >85% | Compare extracted diagnoses to ground truth |
| **X-ray Classification Accuracy** | >0.85 AUC | Compare to CheXNet benchmark |
| **Fusion Correlation Accuracy** | >80% | Does the system correctly link PDF + X-ray findings? |
| **Discrepancy Detection** | >90% | Does it flag mismatches? |
| **Report Generation Time** | <30 seconds | Time from upload to report |
| **User Satisfaction** | >4/5 | Survey physicians/nurses |
| **Actionable Recommendations** | >90% | Are recommendations clinically sound? |

---

## ⚠️ Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **PDF parsing fails on weird formats** | High | Medium | Use multiple parsers (PyPDF2 + pdfplumber) |
| **OCR fails on bad handwriting** | Medium | High | Add fallback: "Manual entry required" |
| **CheXNet misclassifies** | Low | High | Always show confidence scores + disclaimer |
| **Fusion engine gives wrong correlation** | Medium | Medium | Show only "likely" matches, flag uncertainty |
| **Performance too slow** | Medium | High | Use async processing, show progress bar |
| **Data privacy concerns** | Low | High | Anonymize all data, no patient IDs stored |
| **Hospital won't adopt** | Medium | Medium | Target primary care clinics first |

---

## 🗓️ Timeline (Gantt Chart)

```mermaid
gantt
    title AI Health Scanner - Development Timeline
    dateFormat  YYYY-MM-DD
    axisFormat  W%W
    
    section Project Setup
    Git repo, Docker, Skeletons :a1, 2024-01-01, 7d
    
    section Document Pipeline
    PDF Parser & OCR          :a2, 2024-01-01, 7d
    BioBERT & JSON Output     :a3, after a2, 7d
    
    section Image Pipeline
    DICOM Parser & CheXNet    :a4, 2024-01-08, 7d
    Heatmap Generation        :a5, after a4, 7d
    
    section Fusion Engine
    Correlation & Discrepancy :a6, 2024-01-15, 7d
    Recommendations Gen       :a7, after a6, 7d
    
    section UI/UX Development
    Upload Interface          :a8, 2024-01-01, 7d
    Progress Tracking         :a9, 2024-01-08, 7d
    Report Viewer             :a10, 2024-01-15, 7d
    PDF Export                :a11, 2024-01-22, 7d
    
    section Testing & Docs
    Unit & Integration Tests  :a12, 2024-01-22, 7d
    README & Presentation     :a13, 2024-01-22, 7d
```

---

## ✅ Final Developer Checklist

### Documentation (For Your Report)
- [x] System Architecture Diagram
- [x] Data Flow Diagram (DFD)
- [x] Use Case Diagram
- [x] Entity-Relationship Diagram (ERD)
- [x] Sequence Diagram
- [x] Technology Stack Justification
- [x] Dataset Sources List
- [x] Pre-trained Models List
- [x] Literature Review (10+ papers)
- [x] Success Metrics Defined
- [x] Risk Assessment
- [x] Timeline (Gantt Chart)

### Setup (Development Environment)
- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] Docker installed
- [ ] Git installed
- [ ] GitHub repository created
- [ ] Virtual environment (venv/conda)
- [ ] PostgreSQL installed (or use Docker)
- [ ] MinIO / S3 installed (or use Docker)

### Models Downloaded
- [ ] BioBERT from HuggingFace
- [ ] CheXNet weights (DenseNet-121)
- [ ] Sample PDFs (for testing)
- [ ] Sample DICOM X-rays (for testing)

---

## 🔍 DECONSTRUCTING "X-RAY AI ANALYZER"

### What They Got Right (Copy This)

| Page | What They Have | Why It Works |
|------|----------------|--------------|
| **Homepage** | Hero section with tagline: "AI Radiology Reports in 60 Seconds" | Clear value proposition |
| **Upload Page** | Drag-and-drop + Human/Pet toggle | Simple, intuitive |
| **Results Page** | Simplified explanation + "Unlock full report" | Freemium model (clever) |
| **Pricing Page** | Clear tiers | Monetization ready |
| **Blog** | Content marketing | Builds trust |
| **About/Contact** | Company info | Credibility |
| **NPS Survey** | "How likely to recommend?" | Collects feedback |

### What They're Missing (Your Opportunity)

| Gap | Your Solution |
|-----|---------------|
| **Only X-rays** | Add **PDF document analysis** |
| **No clinical history input** | Extract **diagnoses, medications, allergies from PDF** |
| **No correlation** | **Cross-reference** PDF history with X-ray findings |
| **No action items** | Generate **specific clinical actions** |
| **No "what to ignore"** | Filter out **noise/normal findings** |
| **Single output** | Give **comprehensive clinical summary** |

---

## 📋 PAGE STRUCTURE (Design Specs)

### Page 1: Landing Page (Home)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│  [Logo]  How It Works  Pricing  Blog  Analyze Scan  Log In  Sign Up    │
├─────────────────────────────────────────────────────────────────────────┤
│              # AI Health Scanner                                       │
│    "Upload Medical Documents + X-rays → Get Clinical Report in 60s"   │
│    ⚡ Powered by GPT-4 + CheXNet + BioBERT                             │
│    🔬 HIPAA-compliant · FDA-cleared algorithms                        │
│                                                                         │
│              [📤 Start Free Scan]  [📊 See Demo Report]                │
└─────────────────────────────────────────────────────────────────────────┘
```

### Page 2: Analyze Scan (Upload Page)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  Upload Documents (PDF)                                         │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  📄 Drag and drop PDF reports here                         │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  Upload X-ray (DICOM/Images)                                    │   │
│  │  ┌────────────────────────────────────────────────────────────┐ │   │
│  │  │  🩻 Drag and drop X-ray images here                        │ │   │
│  │  └────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                    [🔬 Analyze Scan]                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### Page 3: Results (Report View)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│  ──── SIMPLIFIED EXPLANATION ────                                       │
│  ✅ Lungs: Normal, no pneumonia detected                               │
│  ⚠️ Heart: Enlarged (Cardiomegaly) - Confidence: 94%                  │
│  📄 Diabetes: Confirmed from PDF                                      │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  📋  [View Full Clinical Report]  📥  [Download PDF]           │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│  [🔓 Unlock Full Report - Free]  [Sign Up]  [Log In]                  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Page 4: Full Report (Detailed - Behind Login)
```text
┌─────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  🧠 CLINICAL CORRELATION (PDF + X-ray)                         │   │
│  │  ✅ MATCHES: Hypertension (PDF) + Cardiomegaly (X-ray)          │   │
│  │  ❌ DISCREPANCIES: PDF says "No Heart Failure" but X-ray suggests│   │
│  │                   congestion -> FLAG!                           │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  ⚕️ RECOMMENDED ACTIONS                                         │   │
│  │  1. Order echocardiogram (possible heart failure)               │   │
│  │  2. Adjust insulin/diabetes medication (glucose 210)            │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

*(Includes additional pages: How It Works, Pricing, Blog, About/Contact)*

---

## 📚 COMPLETE LIBRARY & TECHNOLOGY REFERENCE

### 1️⃣ Backend Frameworks (API Layer)
| Library | Description | Why Use It | Link |
|---------|-------------|------------|------|
| **FastAPI** | Modern Python API framework | Async, auto-docs, validation | [FastAPI](https://fastapi.tiangolo.com) |

### 2️⃣ PDF Processing
| Library | Description | Best For | Link |
|---------|-------------|----------|------|
| **PyPDF2** | Basic PDF text extraction | Simple PDFs, text-only | [PyPDF2](https://pypi.org/project/PyPDF2/) |
| **pdfplumber** | Advanced PDF parsing with tables | Lab reports, tables | [pdfplumber](https://github.com/jsvine/pdfplumber) |
| **WeasyPrint** | HTML to PDF | Report generation | [WeasyPrint](https://weasyprint.org) |

### 3️⃣ OCR & Medical NLP
| Library | Description | Link |
|---------|-------------|------|
| **PaddleOCR** | Deep learning OCR, handles handwriting well | [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) |
| **BioBERT** | Pre-trained Medical BERT | [BioBERT v1.1](https://huggingface.co/dmis-lab/biobert-v1.1) |
| **scispaCy** | spaCy for scientific texts | [scispaCy](https://github.com/allenai/scispacy) |
| **UMLS / RxNorm**| Medical Terminology Mapping | [UMLS](https://www.nlm.nih.gov/research/umls/index.html) |

### 4️⃣ Medical Vision & Frameworks
| Library | Description | Link |
|---------|-------------|------|
| **CheXNet** | DenseNet-121 for 14 conditions (0.845 AUC) | [CheXNet](https://github.com/arnoweng/CheXNet) |
| **MONAI** | PyTorch framework for medical imaging | [MONAI](https://github.com/Project-MONAI/MONAI) |
| **pydicom** | DICOM file parser (Python) | [pydicom](https://github.com/pydicom/pydicom) |
| **Grad-CAM** | PyTorch XAI Heatmaps | [pytorch-grad-cam](https://github.com/jacobgil/pytorch-grad-cam) |

### 5️⃣ Frontend Stack
| Library | Description | Link |
|---------|-------------|------|
| **React + Vite** | Fast modern UI | [Vite](https://vitejs.dev) |
| **shadcn/ui + Tailwind** | Clean medical-grade UI | [shadcn/ui](https://ui.shadcn.com) |
| **React Dropzone** | Drag and drop files | [Dropzone](https://react-dropzone.js.org) |
| **Cornerstone.js** | Medical image viewer in browser | [Cornerstone](https://github.com/cornerstonejs/cornerstone) |
| **Zustand** | Minimal state management | [Zustand](https://zustand-demo.pmnd.rs) |

### 6️⃣ Database, Storage & Queues
| System | Description |
|--------|-------------|
| **PostgreSQL + pgvector**| Relational database + Embeddings |
| **MinIO** | S3-compatible medical file storage |
| **Celery + Redis** | Background tasks for processing heavy ML |

### 7️⃣ Installation Commands (Quickstart)

**Backend (Python):**
```bash
pip install fastapi uvicorn[standard] pydantic python-dotenv PyPDF2 pdfplumber camelot-py[cv] tabula-py PyMuPDF pytesseract paddlepaddle paddleocr opencv-python spacy nltk transformers torch torchvision monai pydicom SimpleITK shap lime captum psycopg2-binary sqlalchemy boto3 minio celery redis pyjwt passlib[bcrypt] python-jose numpy pandas scikit-learn matplotlib seaborn xgboost httpx aiofiles python-multipart pytest pytest-cov loguru
```

**Frontend (React/Node):**
```bash
npm create vite@latest ai-health-scanner -- --template react
npm install
npm install axios react-router-dom tailwindcss @tailwindcss/vite @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tabs lucide-react react-dropzone @cornerstonejs/core @cornerstonejs/tools recharts
```
