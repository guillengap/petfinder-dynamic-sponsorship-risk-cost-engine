# 🐾 PetFinder.my — Dynamic Risk-Based Micro-Sponsorship Engine

[![Python 3.12](https://shields.io)](https://python.org)
[![LightGBM](https://shields.io)]()
[![Edge Ready](https://shields.io)]()
[![Web Component](https://shields.io)]()

An **omnichannel, near-zero operational cost fundraising system** built for the **PetFinder.my AI Fur Good** challenge. By combining multimodal machine learning with lightweight edge deployment, this solution transforms shelter adoption risk into transparent, recurring micro-sponsorships across both **web browsers** and **offline physical kiosks (Raspberry Pi)**.

---

## 🎯 The Problem: Shelter "Invisibility Bias"
In animal shelters, senior pets, mixed breeds, dark-coated animals, or pets with minor medical needs face significantly longer stays (`AdoptionSpeed == 4`). Longer stays drain shelter cash flow while traditional one-off donation campaigns suffer from donor fatigue and lack of cost transparency.

## 💡 Our Solution
Instead of generic donation banners, our engine predicts **which animals are at highest risk of prolonged stay**, calculates their **exact weekly care budget** (food by size/species + preventive medical care), and connects them with micro-sponsors through two synchronized channels:
1. **Embeddable Web Component (`<petfinder-sponsor-widget>`):** A zero-dependency Shadow DOM widget that PetFinder.my or partner blogs can embed with two lines of HTML.
2. **Offline-First Raspberry Pi Kiosk:** A low-power (~4W) touch/HDMI kiosk for vet clinics and adoption events that generates **local dynamic QR codes** for instant mobile sponsorship without banking hardware or constant internet access.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph PHASE1["1. Daily Batch ML Pipeline (~$0/month Cloud Cost)"]
        A[("PetFinder.my Raw Data\n(Tabular + Vision JSON + Sentiment JSON)")] --> B["46-Feature Multimodal Engineering\n(Rescuer Stats, Coat Color, TF-IDF + SVD)"]
        B --> C["LightGBM Classifier\n(ROC-AUC: 0.8246)"]
        C --> D["Dynamic Cost Calculator\n(Weekly Food + Preventive Health USD)"]
        D --> E[("Static Lightweight Feed\npriority_pets_feed.json (< 25 KB)")]
    end

    subgraph PHASE2["2. Omnichannel Delivery (No 24/7 Inference Servers)"]
        E --> F["Web Channel: Shadow DOM Widget\n(<petfinder-sponsor-widget>)"]
        E --> G["Physical Channel: Raspberry Pi 4/5\n(Offline Kiosk + Local QR Server)"]
    end

    subgraph PHASE3["3. Frictionless Micro-Sponsorship"]
        F --> H["Dynamic Sponsorship Link / QR\n(Exact PetID + Weekly Goal)"]
        G --> H
        H --> I(("Donor Scans & Sponsors\nin Under 10 Seconds"))
    end
```

---

## 📊 Machine Learning Pipeline & Performance
* **Dataset:** PetFinder.my Adoption Prediction (`train.csv`, `test.csv`, `train_metadata`, `train_sentiment`).
* **Feature Engineering (46 Features):**
  * **Tabular & Behavioral:** Age (log-transformed), dark coat bias flag, mixed breed flag (`Breed1 == 307`), sterilization/vaccination status, photo count, and `RescuerID` posting frequency.
  * **Computer Vision Metadata:** Top label confidence score, label count, dominant color score, and pixel fraction extracted from Google Vision JSONs.
  * **NLP (Lightweight CPU):** Sentiment score/magnitude + 15-component `TF-IDF + TruncatedSVD` embeddings on pet descriptions.
* **Validation Results (5-Fold Stratified CV):**
  * **ROC-AUC Score:** `0.8246`
  * **Long-Stay Risk Recall (`AdoptionSpeed == 4`):** `66%` (at 0.35 decision threshold)

---

## 💰 Operational Sustainability (Why Shelters Can Maintain It)
* **No Real-Time GPU/API Costs:** Inference runs once daily in batch mode (~15 seconds on standard CPU) and outputs a static `< 25 KB` JSON file (`priority_pets_feed.json`) served via free static hosting/CDN.
* **Zero Payment Hardware Overhead:** Physical kiosks generate dynamic QR codes locally using Python (`kiosk_server.py`), allowing visitors at vet clinics to scan and pay directly on their smartphones.
* **Tiny Edge Footprint:** The Raspberry Pi bundle (`rpi_kiosk_bundle/`) packages only the top 50 priority images (~12 MB total) and runs smoothly on any Raspberry Pi 3/4/5.

---

## 📂 Repository Structure
```text
├── datasets/
│   ├── petfinder-dynamic-sponsorship-risk-cost-engine/
|       ├── nlp_pipeline.joblib        # Stores the fitted TfidfVectorizer and TruncatedSVD models to consistently map new pet descriptions
|       ├── petfinder_risk_lgbm.txt    # Lightweight native model file
│       └── priority_pets_feed.json    # A precomputed JSON cache containing the top 50 high-risk pets, weekly cost breakdowns, and image paths
├── flowchart/
│   ├── Flowchart.png  # Visual explanation of how this project works
├── multi-environment_deployment_packages/
│   ├── 01_github_pages_live    # Static web app deployed live via GitHub Pages
|   ├── 02_local_pc_windows     # Local Anaconda/Jupyter  server & inference scripts
│   └── 03_raspberry_pi_kiosk   # Offline-first edge kiosk bundle (< 15 MB) with startup scripts
├── notebooks/
│   ├── petfinder-dynamic-sponsorship-risk-cost-engine.ipynb  # Kaggle training & batch inference
|   ├── petfinder-dynamic-spons-risk-cost-engine-infer.ipynb  # Kaggle batch inference with 50 top_images folder
│   └── generate_sponsorship_feed.ipynb                       # Local inference & bundle builder (via Anaconda/Jupyter)
│   └── rpi_kiosk_bundle.ipynb                                # Preparing the lightweight package for the Raspberry Pi 4/5 (via Anaconda/Jupyter)
├── rpi_kiosk/
│   ├── kiosk_server.py            # Offline HTTP + local PNG QR generator
│   ├── index.html                 # Responsive Kiosk UI (HDMI)
│   └── start_kiosk.sh             # Fullscreen kiosk launcher script
├── web_widget/
│   ├── petfinder-widget.js        # Standalone Shadow DOM Web Component
│   ├── demo_embed.html            # 2-line integration demo
│   └── index.html                 # Full web card interface
└── priority_pets_feed.json        # Sample precomputed ML output (Top 50 priority pets)
```

---

## 🚀 Quick Start

### 1. Run Web Widget Locally (Windows / Linux / macOS)
```bash
pip install qrcode pillow
python kiosk_server.py
# Open http://localhost:8000 or http://localhost:8000/demo_embed.html
```

### 2. Embed on Any External Website
```html
<script src="petfinder-widget.js"></script>
<petfinder-sponsor-widget feed-url="priority_pets_feed.json"></petfinder-sponsor-widget>
```

### 3. Deploy on Raspberry Pi 4 / 5
```bash
sudo apt update && sudo apt install -y python3-qrcode python3-pil
cd ~/petfinder_kiosk
python3 kiosk_server.py
```

---

## 🎥 Video Demonstrations
* **Web Component & PC Demo:** `https://youtu.be/ZuCRnxCK1AE`
* **Raspberry Pi Physical Kiosk & Mobile QR Scan Demo:** `https://youtu.be/ZuCRnxCK1AE`
* **Kaggle Notebook:** `https://www.kaggle.com/code/guillermoperezg/petfinder-my-dynamic-sponsorship-risk-cost-engine/notebook?scriptVersionId=388207807`
