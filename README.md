# WoundWise

**A lightweight deep learning model for pressure ulcer staging — accurate enough to matter, small enough to run on a phone.**

🏆 **Champion (Nevada State, Track II)** — Presidential AI Challenge 2026  
📄 **Accepted for oral presentation, ICIBM 2026** · Co-first author  
🏛 Nevada Institute of Personalized Medicine, UNLV · NIH-funded (P20GM121325)

---

## Why

Pressure ulcers affect up to 3 million adults a year in the US, account for more than **$26.8 billion** in annual hospital costs, and contribute to roughly **60,000 hospital deaths**. They are largely preventable — *if* they're staged early and correctly.

The problem is that staging is subjective. Only **23–58% of medical staff** stage pressure ulcers correctly. Misclassification means the wrong treatment, avoidable progression, and higher mortality.

Deep learning can do better, but most models are too heavy to run anywhere but a workstation — which is useless in home and community care, where these wounds actually develop.

## What it does

WoundWise stages a pressure ulcer (**Stage I–IV**) from a single photo, using a compact CNN designed to run on an ordinary smartphone.

### Results — RoboFlow test set (n=206): **92% accuracy**

| Stage | Precision | Recall | F1 |
|-------|-----------|--------|-----|
| I     | 0.98 | 1.00 | **0.99** |
| II    | 0.92 | 0.89 | 0.90 |
| III   | 0.87 | 0.87 | 0.87 |
| IV    | 0.93 | 0.96 | 0.95 |

### Results — PIID benchmark (n=219): 72% accuracy

Against similarly-sized models on the same split, WoundWise **outperforms DenseNet121, MobileNetV1, and MobileNetV2** — beating MobileNetV2 by up to **0.28 F1** — despite being small enough for on-device inference. Stage III/IV separation is the hardest case and remains the focus of ongoing work.

> **The finding:** for a real-world healthcare problem, the best model isn't always the biggest one.

## How it works

A compact CNN: three convolution–pooling blocks (6 → 16 → 32 filters, 3×3 kernels, 2×2 max pooling) feeding a fully connected head (256 → 64 → 4). ReLU activations, 20% dropout, Adam (lr 5e-4), cross-entropy loss, 1000 epochs.

Trained on ~1,400 images across all four stages with **random rotation augmentation (−180° to 180°)** resampled per batch, so the model sees a different orientation each epoch and stays robust to the camera angles people actually shoot at.

The trained model is exported to **ONNX** and served through a **FastAPI** endpoint (onnxruntime + Uvicorn), with a **React Native** front end for capture and display.

**Stack:** PyTorch · ONNX · FastAPI · React Native

## Three ways to run it

| Interface | Use case |
|-----------|----------|
| **CLI** | Batch inference over a folder of images |
| **GUI** | Desktop visualization |
| **Mobile app** | Point-of-care and home monitoring |

## Citation

> Chang, D.\*, Liu, R.\*, Wang, X.\*, Zhao, Z., Liu, Q. **WoundWise: A Mobile Deep Learning Solution for Accurate Pressure Ulcer Staging.** ICIBM 2026.  
> \*Co-first authors

## Note

WoundWise is a **decision-support tool, not a standalone clinical diagnostic system**. It uses image input only — it does not account for patient mobility, medical history, comorbidities, or wound duration, all of which matter in clinical assessment. It has not undergone large-scale clinical validation.
