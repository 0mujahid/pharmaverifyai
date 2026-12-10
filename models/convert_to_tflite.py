"""Rebuild the TensorFlow Lite models the API serves from the Keras originals.

Run after retraining (needs TensorFlow, which the API itself no longer does):
    pip install tensorflow==2.21.0
    python models/convert_to_tflite.py
"""
from pathlib import Path

import keras
import tensorflow as tf

WEIGHTS = Path(__file__).resolve().parent / "weights"

verifier = keras.saving.load_model(WEIGHTS / "pharmaverify_final_model.keras", compile=False)
package_screen = keras.applications.MobileNetV2(weights=None, include_top=True)
package_screen.load_weights(WEIGHTS / "mobilenet_v2_imagenet.h5")

for model, name in (
    (verifier, "pharmaverify_final_model.tflite"),
    (package_screen, "mobilenet_v2_imagenet.tflite"),
):
    (WEIGHTS / name).write_bytes(tf.lite.TFLiteConverter.from_keras_model(model).convert())
    print("wrote", WEIGHTS / name)
