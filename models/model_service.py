from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import json
from contextlib import asynccontextmanager
from difflib import SequenceMatcher
from io import BytesIO
from pathlib import Path

import numpy as np
from ai_edge_litert.interpreter import Interpreter
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from PIL import Image, ImageEnhance, ImageFilter, ImageOps, UnidentifiedImageError


BASE_DIR = Path(__file__).resolve().parent
WEIGHTS_DIR = BASE_DIR / "weights"
MODEL_PATH = Path(os.environ.get(
    "PHARMAVERIFY_MODEL_PATH",
    WEIGHTS_DIR / "pharmaverify_final_model.tflite",
))
# TensorFlow Lite copies of the Keras models (same outputs, far less memory).
# Rebuild them with models/convert_to_tflite.py after retraining.
PACKAGE_MODEL_PATH = WEIGHTS_DIR / "mobilenet_v2_imagenet.tflite"
IMAGENET_LABELS_PATH = WEIGHTS_DIR / "imagenet_class_index.json"
TESSDATA_DIR = BASE_DIR / "tessdata"
IMAGE_SIZE = (224, 224)
MAX_IMAGE_BYTES = 12 * 1024 * 1024
THRESHOLD = float(os.environ.get("PHARMAVERIFY_THRESHOLD", "0.5"))
TESSERACT_CMD = os.environ.get("TESSERACT_CMD") or shutil.which("tesseract")
# Text is read at this size (long side, pixels): small photos are enlarged and
# large phone photos are reduced, which keeps OCR fast on a small cloud CPU.
OCR_SIDE = 1800
# Seconds allowed for all Tesseract runs of one scan; free cloud CPUs are much
# slower than a laptop.
OCR_BUDGET = float(os.environ.get("PHARMAVERIFY_OCR_TIMEOUT", "90"))
# Tesseract's default parallel threads fight over a fraction of a CPU in small
# containers and run far slower than a single thread.
OCR_ENV = {**os.environ, "OMP_THREAD_LIMIT": os.environ.get("OMP_THREAD_LIMIT", "1")}
# Confirmed by the model owner: sigmoid label 1 is AUTHENTIC.
LABEL_1_CLASS = "AUTHENTIC"
class TfliteModel:
    """Runs a TensorFlow Lite model; called like the Keras model it replaces."""

    def __init__(self, path: Path) -> None:
        self._interpreter = Interpreter(model_path=str(path))
        self._interpreter.allocate_tensors()
        # One interpreter must not run two images at once (scans run in threads).
        self._lock = threading.Lock()
        self._input = self._interpreter.get_input_details()[0]["index"]
        self._output = self._interpreter.get_output_details()[0]["index"]

    def __call__(self, batch: np.ndarray) -> np.ndarray:
        with self._lock:
            self._interpreter.set_tensor(self._input, batch.astype(np.float32))
            self._interpreter.invoke()
            return np.array(self._interpreter.get_tensor(self._output))


model: TfliteModel | None = None
package_model: TfliteModel | None = None
imagenet_labels: list[str] = []


def _require_ocr_tool() -> None:
    if not TESSERACT_CMD:
        raise RuntimeError("Medicine package check needs Tesseract OCR. Install it with: brew install tesseract")
    missing_languages = [
        language for language in ("eng", "ben")
        if not (TESSDATA_DIR / f"{language}.traineddata").is_file()
    ]
    if missing_languages:
        raise RuntimeError(f"Missing OCR language data: {', '.join(missing_languages)}")


def _read_package_text(image: Image.Image, object_scores: np.ndarray) -> str:
    text_image = ImageOps.autocontrast(ImageOps.grayscale(image))
    text_image = ImageEnhance.Contrast(text_image).enhance(1.5)
    longest_side = max(text_image.size)
    scale = min(3, max(1, OCR_SIDE // longest_side))
    if scale > 1:
        text_image = text_image.resize(
            (text_image.width * scale, text_image.height * scale),
            Image.Resampling.LANCZOS,
        )
    elif longest_side > OCR_SIDE:
        text_image.thumbnail((OCR_SIDE, OCR_SIDE), Image.Resampling.LANCZOS)
    text_image = text_image.filter(ImageFilter.UnsharpMask(radius=2, percent=160, threshold=3))
    deadline = time.monotonic() + OCR_BUDGET

    def tesseract(*args: str, check: bool = False) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [str(TESSERACT_CMD), image_file.name, "stdout", *args],
            check=check,
            capture_output=True,
            text=True,
            timeout=max(1.0, deadline - time.monotonic()),
            env=OCR_ENV,
        )

    with tempfile.NamedTemporaryFile(suffix=".png") as image_file:
        text_image.save(image_file, format="PNG")
        image_file.flush()
        try:
            orientation = tesseract("--psm", "0")
        except subprocess.TimeoutExpired:
            # Rotation is a refinement: read the text as photographed instead.
            print("OCR orientation check timed out; reading text unrotated.", flush=True)
        else:
            orientation_text = f"{orientation.stdout}\n{orientation.stderr}"
            orientation_match = re.search(r"Orientation in degrees:\s*(0|90|180|270)", orientation_text)
            if orientation_match:
                angle = int(orientation_match.group(1))
                if angle:
                    text_image = text_image.rotate(angle, expand=True)
            image_file.seek(0)
            image_file.truncate()
            text_image.save(image_file, format="PNG")
            image_file.flush()
        outputs: list[str] = []

        def read(languages: str, page_mode: str) -> bool:
            """Run one OCR pass; False when the time budget ran out."""
            try:
                result = tesseract(
                    "--tessdata-dir", str(TESSDATA_DIR), "-l", languages,
                    "--psm", page_mode, check=True,
                )
            except subprocess.TimeoutExpired:
                if not outputs:
                    raise
                print(f"OCR pass {languages}/{page_mode} timed out; using the text already read.", flush=True)
                return False
            outputs.append(result.stdout.casefold())
            return True

        def text() -> str:
            return "\n".join(outputs)

        # Passes run cheapest first and stop once the text settles the scan.
        # On a 0.1 CPU host the Bengali model makes a pass about 3x slower and
        # sparse mode (11) on a busy photo can take a minute, so they run only
        # when the quicker passes did not find enough.
        if not read("eng", "6"):
            return text()
        if _looks_like_medicine_package(text(), object_scores):
            if _extract_batch_number(text()) is None:
                read("eng", "11")  # Looks for a scattered batch/lot label.
            return text()
        if not read("eng+ben", "6"):
            return text()
        if _looks_like_medicine_package(text(), object_scores):
            return text()
        read("eng+ben", "11")
    return text()


def _extract_batch_number(text: str) -> str | None:
    """Read a batch/lot code only when OCR sees a nearby printed label."""
    digit_map = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
    lines = [line.translate(digit_map).strip() for line in text.splitlines()]
    label = re.compile(
        r"(?:\bbatch\s*(?:number|no\.?|#)?|\blot\s*(?:number|no\.?|#)?|"
        r"\bb\.?\s*no\.?|ব্যাচ\s*(?:নং|নম্বর)?|লট\s*(?:নং|নম্বর)?)\s*[:#=\-]?\s*",
        re.IGNORECASE,
    )
    code = re.compile(r"([A-Z0-9\u0980-\u09FF][A-Z0-9\u0980-\u09FF./-]{2,})", re.IGNORECASE)
    for index, line in enumerate(lines):
        match = label.search(line)
        if not match:
            continue
        candidates = [line[match.end():]]
        if index + 1 < len(lines):
            candidates.append(lines[index + 1])
        for candidate in candidates:
            value = code.search(candidate.strip().upper())
            if value:
                batch = value.group(1).strip("./-")
                if len(batch) >= 3 and re.search(r"\d", batch):
                    return batch.upper()
    return None


def _looks_like_medicine_package(text: str, object_scores: np.ndarray) -> bool:
    digit_map = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
    normalized = re.sub(r"\s+", " ", text.casefold()).replace("μ", "u").replace("µ", "u")
    normalized = normalized.translate(digit_map)
    dosage_form = (
        r"\b(?:tablet|tablets|capsule|capsules|caplet|syrup|suspension|injection|"
        r"ointment|paracetamol|acetaminophen|ibuprofen|amoxicillin|miltefos(?:ine)?|antibiotic|"
        r"analgesic|active ingredient)\b"
    )
    dose = r"\b\d+(?:\.\d+)?\s*(?:mg|mcg|ug|ml|iu)\b|\d+\s*(?:মিগ্রা|মিলিগ্রাম|মিলি)"
    bangla_medicine_terms = ("ওষুধ", "ঔষধ", "ট্যাবলেট", "ক্যাপসুল", "সিরাপ", "ইনজেকশন", "মিলিগ্রাম", "মিগ্রা")
    if any(term in normalized for term in bangla_medicine_terms):
        return True

    known_medicine = ("paracetamol", "acetaminophen", "ibuprofen", "amoxicillin", "miltefos", "miltefosine")
    words = re.findall(r"[a-z]+", normalized)
    has_known_drug_with_strength = (
        any(word.startswith(known_medicine) for word in words)
        and bool(re.search(r"\b\d{1,4}\b", normalized))
    )
    fuzzy_drug_term = any(
        len(word) >= 8 and any(SequenceMatcher(None, word, drug).ratio() >= 0.76 for drug in known_medicine)
        for word in words
    )
    # An application screenshot can contain the word "medication", so a
    # generic UI label alone is not enough. Require a dose or dosage-form cue.
    if (
        has_known_drug_with_strength
        or fuzzy_drug_term
        or re.search(dosage_form, normalized)
        or re.search(dose, normalized)
    ):
        return True

    # The ImageNet screen recognizes pill bottles and common package shapes.
    # The packet cutoff rejects strongly recognized food wrappers such as the
    # KitKat example while retaining visually similar low-confidence packs.
    scores = object_scores.reshape(-1)
    class_scores = dict(zip(imagenet_labels, scores, strict=False))
    if class_scores.get("pill_bottle", 0.0) >= 0.02:
        return True
    if class_scores.get("medicine_chest", 0.0) >= 0.02:
        return True
    if class_scores.get("Band_Aid", 0.0) >= 0.10:
        return True
    packet_score = class_scores.get("packet", 0.0)
    # Require a stronger package-shape signal. A Milky Way wrapper scored
    # 0.028 as "packet"; the shown pink blister pack scored 0.072.
    return 0.05 <= packet_score < 0.20


@asynccontextmanager
async def lifespan(_: FastAPI):
    global model, package_model, imagenet_labels
    if not MODEL_PATH.is_file():
        raise RuntimeError(f"Keras model file not found: {MODEL_PATH}")
    if not PACKAGE_MODEL_PATH.is_file() or not IMAGENET_LABELS_PATH.is_file():
        raise RuntimeError("Image package-screening model or ImageNet labels are missing.")
    _require_ocr_tool()
    model = TfliteModel(MODEL_PATH)
    package_model = TfliteModel(PACKAGE_MODEL_PATH)
    with IMAGENET_LABELS_PATH.open(encoding="utf-8") as labels_file:
        index = json.load(labels_file)
    imagenet_labels = [index[str(i)][1] for i in range(len(index))]
    yield
    model = None
    package_model = None


# Add your Vercel domain(s) here through the ALLOWED_ORIGINS env var (comma-separated),
# e.g. ALLOWED_ORIGINS=https://pharmaverify.vercel.app
ALLOWED_ORIGINS = [
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1",
    "http://localhost",
    *[origin.strip().rstrip("/") for origin in os.environ.get("ALLOWED_ORIGINS", "").split(",") if origin.strip()],
]

app = FastAPI(title="PharmaVerify model API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "ok": model is not None,
        "model": MODEL_PATH.name,
        "input_size": list(IMAGE_SIZE),
        "label_1_class": LABEL_1_CLASS,
        "threshold": THRESHOLD,
        "medicine_package_check": "English/Bengali OCR and image screen ready",
        "package_screen_version": "ocr-eng-ben-imagenet-v3",
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict[str, object]:
    if model is None or package_model is None:
        raise HTTPException(status_code=503, detail="The model is not loaded.")
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG, or other image file.")

    contents = await file.read(MAX_IMAGE_BYTES + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image must be smaller than 12 MB.")

    # OCR and inference take many seconds on a small CPU. Running them in a worker
    # thread keeps the server answering other requests, including the host's
    # health checks, which otherwise time out and restart the service mid-scan.
    return await run_in_threadpool(_analyse_image, contents)


def _analyse_image(contents: bytes) -> dict[str, object]:
    try:
        with Image.open(BytesIO(contents)) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
            original_size = list(image.size)
            package_screen_image = ImageOps.fit(
                image,
                IMAGE_SIZE,
                method=Image.Resampling.BILINEAR,
            )
            # The image screen is fast, so it runs before OCR and lets the
            # text check stop as soon as it has enough.
            object_batch = np.expand_dims(np.asarray(package_screen_image, dtype=np.float32), axis=0)
            # MobileNetV2 preprocessing: scale 0-255 pixels to -1..1.
            object_batch = object_batch / 127.5 - 1.0
            object_scores = package_model(object_batch)[0]
            try:
                package_text = _read_package_text(image, object_scores)
            except (OSError, subprocess.SubprocessError) as error:
                print(f"OCR failed: {type(error).__name__}: {error}", flush=True)
                raise HTTPException(
                    status_code=503,
                    detail="The medicine-package text check could not finish. Please upload a clearer photo and try again.",
                )
            image = image.resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
            batch = np.expand_dims(np.asarray(image, dtype=np.float32), axis=0)
    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(status_code=400, detail="The uploaded file is not a readable image.")

    package_detected = _looks_like_medicine_package(package_text, object_scores)
    if not package_detected:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "not_medicine_package",
                "message": "This image does not appear to show medicine packaging. Please upload a clear photo of the medicine package, including its printed name or dosage.",
            },
        )

    # The model already contains its 0-255 to -1..1 rescaling layers.
    raw_score = float(model(batch).reshape(-1)[0])
    raw_score = min(1.0, max(0.0, raw_score))
    authentic_probability = raw_score if LABEL_1_CLASS == "AUTHENTIC" else 1.0 - raw_score
    counterfeit_probability = 1.0 - authentic_probability
    status = "AUTHENTIC" if authentic_probability >= THRESHOLD else "COUNTERFEIT"
    confidence = authentic_probability if status == "AUTHENTIC" else counterfeit_probability

    return {
        "status": status,
        "label": "AUTHENTIC MEDICATION" if status == "AUTHENTIC" else "COUNTERFEIT",
        "confidence": round(confidence, 6),
        "authentic_probability": round(authentic_probability, 6),
        "counterfeit_probability": round(counterfeit_probability, 6),
        "label_1_score": round(raw_score, 6),
        "label_1_class": LABEL_1_CLASS,
        "threshold": THRESHOLD,
        "input_size": list(IMAGE_SIZE),
        "original_size": original_size,
        "batch_number": _extract_batch_number(package_text),
    }
