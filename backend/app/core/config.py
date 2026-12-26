"""Uygulama ortam değişkenleri ve güvenlik yapılandırması."""

from pathlib import Path
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Proje kök dizinindeki .env dosyasını çalışma dizininden bağımsız bul
ROOT_DIR = Path(__file__).resolve().parents[3]
ENV_FILE_PATH = ROOT_DIR / ".env"


class Settings(BaseSettings):
    """Ortam değişkenlerini doğrulayan merkezi ayar sınıfı."""

    PROJECT_NAME: str = "Mesleğini Tanı: Yapay Zeka Operatörü API"
    GEMINI_API_KEY: str = ""

    SECRET_KEY: str
    REFRESH_SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    DATABASE_URL: str
    ALLOWED_ORIGINS: str

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE_PATH),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("SECRET_KEY", "REFRESH_SECRET_KEY")
    @classmethod
    def validate_secret_strength(cls, value: str) -> str:
        """JWT gizli anahtarlarının yeterli uzunlukta olduğunu doğrular."""
        cleaned = value.strip()
        if len(cleaned) < 32:
            raise ValueError("JWT gizli anahtarları en az 32 karakter olmalıdır.")
        return cleaned

    @field_validator("ACCESS_TOKEN_EXPIRE_MINUTES")
    @classmethod
    def validate_access_expiry(cls, value: int) -> int:
        """Access token süresini güvenlik kuralları gereği kısa tutar."""
        if value < 5 or value > 60:
            raise ValueError("ACCESS_TOKEN_EXPIRE_MINUTES 5 ile 60 dakika arasında olmalıdır.")
        return value

    @field_validator("ALLOWED_ORIGINS")
    @classmethod
    def validate_cors_origins(cls, value: str) -> str:
        """CORS ayarında joker karakter ('*') kullanımını kesin olarak engeller."""
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        if not origins:
            raise ValueError("ALLOWED_ORIGINS en az bir güvenilir adres içermelidir.")
        if "*" in origins or any("*" in origin for origin in origins):
            raise ValueError("Güvenlik kuralı gereği ALLOWED_ORIGINS içinde '*' kullanılamaz.")
        return ",".join(origins)

    @model_validator(mode="after")
    def validate_distinct_secrets(self) -> "Settings":
        """Access ve Refresh token sırlarının birbirinden farklı olmasını zorunlu kılar."""
        if self.SECRET_KEY == self.REFRESH_SECRET_KEY:
            raise ValueError("SECRET_KEY ve REFRESH_SECRET_KEY birbirinden farklı olmalıdır.")
        return self

    @property
    def allowed_origins_list(self) -> list[str]:
        """Doğrulanmış CORS adreslerini liste olarak döndürür."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()
