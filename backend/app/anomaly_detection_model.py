import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import RobustScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, f1_score, precision_score, recall_score
from imblearn.over_sampling import SMOTE
import joblib
import warnings
warnings.filterwarnings('ignore')

class MotorAnomalyDetector:
    def __init__(self):
        """
        Indüksiyon motoru için Random Forest anomali tespit modeli
        """
        self.model = RandomForestClassifier(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1,
            class_weight='balanced'
        )
        self.scaler = RobustScaler()
        self.feature_columns = None

    def prepare_features(self, df):
        """Özellik seçimi ve hazırlama"""
        feature_cols = [
            'load_pct',
            'rpm',
            'stator_current_a',
            'active_power_kw',
            'power_factor',
            'efficiency_est',
            'winding_temp_c',
            'bearing_temp_c',
            'vibration_rms_mm_s',
            'vibration_peak_g',
            'health_score',
            'temp_delta_c',
            'bearing_winding_delta_c',
            'current_per_load',
            'power_per_current',
            'vibration_rms_roll_mean_12',
            'bearing_temp_roll_mean_12',
            'current_roll_mean_12',
            'vibration_rms_diff_1',
            'bearing_temp_diff_1',
            'current_diff_1'
        ]

        self.feature_columns = feature_cols
        return df[feature_cols].copy()

    def train(self, csv_path):
        """Modeli eğit"""
        print("Veri yükleniyor...")
        df = pd.read_csv(csv_path)

        print(f"Toplam kayıt: {len(df)}")
        print(f"Anomali sayısı: {df['anomaly_label'].sum()}")
        print(f"Normal kayıt: {(df['anomaly_label'] == 0).sum()}")

        # Özellikleri hazırla
        X = self.prepare_features(df)
        y = df['anomaly_label'].values

        # NaN değerleri doldur
        X = X.fillna(X.median())

        # Eğitim ve test setlerine ayır
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        print("\nÖzellikler ölçeklendiriliyor...")
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)

        # SMOTE ile class balancing
        print("SMOTE uygulanıyor (class balancing)...")
        smote = SMOTE(random_state=42, k_neighbors=5)
        X_train_scaled, y_train = smote.fit_resample(X_train_scaled, y_train)
        print(f"SMOTE sonrası - Normal: {(y_train==0).sum()}, Anomali: {(y_train==1).sum()}")

        # Model eğitimi
        print("\nRandom Forest modeli eğitiliyor...")
        self.model.fit(X_train_scaled, y_train)

        # Tahmin
        y_pred_test = self.model.predict(X_test_scaled)
        test_scores = self.model.predict_proba(X_test_scaled)[:, 1]

        print("\n=== TEST SETİ SONUÇLARI ===")
        print(classification_report(y_test, y_pred_test, target_names=['Normal', 'Anomali']))

        print("\nKarışıklık Matrisi (Test):")
        cm = confusion_matrix(y_test, y_pred_test)
        print(cm)
        print(f"\nTrue Negatives: {cm[0,0]}, False Positives: {cm[0,1]}")
        print(f"False Negatives: {cm[1,0]}, True Positives: {cm[1,1]}")

        if len(np.unique(y_test)) > 1:
            auc = roc_auc_score(y_test, test_scores)
            print(f"\nROC-AUC Skoru: {auc:.4f}")

        f1 = f1_score(y_test, y_pred_test)
        precision = precision_score(y_test, y_pred_test)
        recall = recall_score(y_test, y_pred_test)
        accuracy = (y_pred_test == y_test).mean()

        print(f"\nAccuracy: {accuracy:.4f}")
        print(f"F1-Score: {f1:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")

        return {
            'test_accuracy': accuracy,
            'f1_score': f1,
            'precision': precision,
            'recall': recall,
            'auc': auc if len(np.unique(y_test)) > 1 else None,
            'X_test': X_test,
            'y_test': y_test,
            'y_pred': y_pred_test,
            'scores': test_scores
        }

    def predict(self, X):
        """Yeni veriler için anomali tahmini"""
        if self.feature_columns is None:
            raise ValueError("Model henüz eğitilmedi!")

        # Özellikleri hazırla
        if isinstance(X, pd.DataFrame):
            X = X[self.feature_columns].copy()

        X = X.fillna(X.median())
        X_scaled = self.scaler.transform(X)

        # Tahmin
        predictions = self.model.predict(X_scaled)
        scores = self.model.predict_proba(X_scaled)[:, 1]

        return predictions, scores

    def save_model(self, path='motor_anomaly_model.pkl'):
        """Modeli kaydet"""
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'feature_columns': self.feature_columns
        }, path)
        print(f"Model kaydedildi: {path}")

    def load_model(self, path='motor_anomaly_model.pkl'):
        """Modeli yükle"""
        data = joblib.load(path)
        self.model = data['model']
        self.scaler = data['scaler']
        self.feature_columns = data['feature_columns']
        print(f"Model yüklendi: {path}")


def main():
    """Ana fonksiyon - Random Forest model eğitimi"""

    csv_path = 'synthetic_induction_motor_timeseries.csv'

    print("="*60)
    print("RANDOM FOREST ANOMALİ TESPİT MODELİ")
    print("="*60)

    detector = MotorAnomalyDetector()
    results = detector.train(csv_path)

    # Modeli kaydet
    detector.save_model('motor_anomaly_model.pkl')

    print("\n" + "="*60)
    print("MODEL ÖZETİ")
    print("="*60)
    print(f"Test Accuracy: {results['test_accuracy']:.4f}")
    print(f"F1-Score: {results['f1_score']:.4f}")
    print(f"Precision: {results['precision']:.4f}")
    print(f"Recall: {results['recall']:.4f}")
    print(f"ROC-AUC: {results['auc']:.4f}")

    # Örnek tahmin
    print("\n" + "="*60)
    print("ÖRNEK TAHMİNLER")
    print("="*60)
    sample_data = results['X_test'].head(10)
    predictions, scores = detector.predict(sample_data)

    for i, (pred, score) in enumerate(zip(predictions, scores)):
        status = "ANOMALİ" if pred == 1 else "NORMAL"
        print(f"Kayıt {i+1}: {status:<10} (Olasılık: {score:.4f})")


if __name__ == "__main__":
    main()
