"""Keras/TensorFlow tabanlı Çok Katmanlı Algılayıcı (MLP) uzmanlık tahmin modeli eğitimi."""

from __future__ import annotations

import csv
import json
import os
from pathlib import Path

# TensorFlow bilgi loglarını sadeleştir
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import numpy as np
import tensorflow as tf
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

from generate_dataset import (
    ARTIFACTS_DIR,
    DATASET_PATH,
    FEATURE_NAMES,
    LABEL_MAP_PATH,
    SPECIALTY_CATALOG,
    save_dataset_and_labels,
)

MODEL_PATH = ARTIFACTS_DIR / "role_mlp.keras"
SCALER_PATH = ARTIFACTS_DIR / "scaler_params.json"
METRICS_PATH = ARTIFACTS_DIR / "training_metrics.json"
MIN_REQUIRED_VAL_ACCURACY = 0.85


def load_csv_dataset(csv_path: Path) -> tuple[np.ndarray, np.ndarray]:
    """CSV dosyasından 5 boyutlu yetkinlik özelliklerini ve hedef sınıfları okur."""
    if not csv_path.exists() or not LABEL_MAP_PATH.exists():
        save_dataset_and_labels()

    rows_x: list[list[float]] = []
    rows_y: list[int] = []

    with csv_path.open("r", encoding="utf-8") as csv_file:
        reader = csv.DictReader(csv_file)
        for row in reader:
            rows_x.append([float(row[name]) for name in FEATURE_NAMES])
            rows_y.append(int(row["target_class"]))

    return np.array(rows_x, dtype=np.float32), np.array(rows_y, dtype=np.int32)


def compute_and_save_scaler(x_train: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Yalnızca eğitim verisi üzerinden Z-skoru (mean/std) parametrelerini hesaplar ve kaydeder."""
    mean = np.mean(x_train, axis=0)
    std = np.std(x_train, axis=0)
    # Sıfıra bölünme koruması
    std = np.where(std < 1e-6, 1.0, std)

    scaler_payload = {
        "feature_names": FEATURE_NAMES,
        "mean": [round(float(v), 6) for v in mean],
        "std": [round(float(v), 6) for v in std],
    }
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    SCALER_PATH.write_text(
        json.dumps(scaler_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return mean.astype(np.float32), std.astype(np.float32)


def build_mlp_model(input_dim: int, num_classes: int) -> tf.keras.Model:
    """Dense, BatchNormalization, Dropout ve Softmax katmanlarından oluşan MLP mimarisi."""
    inputs = tf.keras.Input(shape=(input_dim,), name="operator_yetkinlik_vektoru")

    x = tf.keras.layers.Dense(64, activation="relu", name="dense_64")(inputs)
    x = tf.keras.layers.BatchNormalization(name="batch_norm_1")(x)
    x = tf.keras.layers.Dropout(0.20, name="dropout_1")(x)

    x = tf.keras.layers.Dense(32, activation="relu", name="dense_32")(x)
    x = tf.keras.layers.BatchNormalization(name="batch_norm_2")(x)
    x = tf.keras.layers.Dropout(0.15, name="dropout_2")(x)

    outputs = tf.keras.layers.Dense(
        num_classes,
        activation="softmax",
        name="uzmanlik_olasilik_cikisi",
    )(x)

    model = tf.keras.Model(inputs=inputs, outputs=outputs, name="operator_role_mlp")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def train_and_evaluate(seed: int = 42) -> dict[str, float]:
    """MLP modelini eğitir, doğrulama başarımını denetler ve artefaktları kaydeder."""
    np.random.seed(seed)
    tf.random.set_seed(seed)

    features, labels = load_csv_dataset(DATASET_PATH)
    num_classes = len(SPECIALTY_CATALOG)

    # %70 Eğitim, %15 Doğrulama, %15 Test (Stratified) bölünmesi
    x_train, x_temp, y_train, y_temp = train_test_split(
        features,
        labels,
        test_size=0.30,
        random_state=seed,
        stratify=labels,
    )
    x_val, x_test, y_val, y_test = train_test_split(
        x_temp,
        y_temp,
        test_size=0.50,
        random_state=seed,
        stratify=y_temp,
    )

    mean, std = compute_and_save_scaler(x_train)
    x_train_norm = (x_train - mean) / std
    x_val_norm = (x_val - mean) / std
    x_test_norm = (x_test - mean) / std

    model = build_mlp_model(input_dim=features.shape[1], num_classes=num_classes)

    early_stop = tf.keras.callbacks.EarlyStopping(
        monitor="val_accuracy",
        patience=10,
        mode="max",
        restore_best_weights=True,
    )

    history = model.fit(
        x_train_norm,
        y_train,
        validation_data=(x_val_norm, y_val),
        epochs=60,
        batch_size=32,
        callbacks=[early_stop],
        verbose=0,
    )

    val_loss, val_acc = model.evaluate(x_val_norm, y_val, verbose=0)
    test_loss, test_acc = model.evaluate(x_test_norm, y_test, verbose=0)

    y_pred_probs = model.predict(x_test_norm, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)
    target_names = [SPECIALTY_CATALOG[idx]["role_name"] for idx in range(num_classes)]
    report_text = classification_report(y_test, y_pred, target_names=target_names, digits=4)

    print("\n=== MLP Uzmanlık Tahmin Modeli Eğitim Raporu ===")
    print(f"Doğrulama (Validation) Başarımı : %{val_acc * 100:.2f} (Loss: {val_loss:.4f})")
    print(f"Test Başarımı                   : %{test_acc * 100:.2f} (Loss: {test_loss:.4f})")
    print("\nSınıf Bazlı Test Raporu:\n" + report_text)

    if val_acc < MIN_REQUIRED_VAL_ACCURACY:
        raise RuntimeError(
            f"MLP doğrulama başarımı hedef eşiğin altında kaldı: %{val_acc * 100:.2f} < %85.00"
        )

    model.save(MODEL_PATH)

    metrics_payload = {
        "val_accuracy": round(float(val_acc), 4),
        "val_loss": round(float(val_loss), 4),
        "test_accuracy": round(float(test_acc), 4),
        "test_loss": round(float(test_loss), 4),
        "epochs_trained": len(history.history["loss"]),
        "total_samples": int(features.shape[0]),
        "num_classes": num_classes,
        "sklearn_test_accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
    }
    METRICS_PATH.write_text(
        json.dumps(metrics_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"[OK] Eğitilmiş Keras modeli kaydedildi : {MODEL_PATH}")
    print(f"[OK] Ölçekleyici parametreleri         : {SCALER_PATH}")
    print(f"[OK] Eğitim metrikleri kaydedildi      : {METRICS_PATH}")
    return metrics_payload


if __name__ == "__main__":
    train_and_evaluate()
