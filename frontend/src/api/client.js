// Ortam değişkeninden API taban adresini oku (varsayılan: yerel FastAPI sunucusu)
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "ypz_access_token";
const REFRESH_TOKEN_KEY = "ypz_refresh_token";

// Eşzamanlı 401 yanıtlarında tek bir token yenileme isteği yürütmek için kilit
let activeRefreshPromise = null;
let sessionExpiredCallback = null;

const FIELD_LABELS = {
  email: "E-posta",
  full_name: "Ad Soyad",
  password: "Şifre",
};

export class ApiError extends Error {
  constructor(message, status = 0, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens({ access_token, refresh_token }) {
  if (access_token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, access_token);
  }
  if (refresh_token) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
  }
}

export function clearTokens() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function setOnSessionExpired(callback) {
  sessionExpiredCallback = callback;
}

function formatValidationErrors(errors) {
  if (!Array.isArray(errors)) return [];
  return errors.map((item) => {
    const text = String(item);
    const separatorIdx = text.indexOf(": ");
    if (separatorIdx === -1) return text;
    const rawField = text.slice(0, separatorIdx).trim();
    const rest = text.slice(separatorIdx + 2).trim();
    const label = FIELD_LABELS[rawField] || rawField;
    return `${label}: ${rest}`;
  });
}

async function parseErrorResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const formattedErrors = formatValidationErrors(payload?.errors);
  const message =
    formattedErrors[0] ||
    (typeof payload?.detail === "string" && payload.detail) ||
    "İstek işlenirken bir hata oluştu. Lütfen tekrar deneyin.";

  return new ApiError(message, response.status, formattedErrors);
}

// Süresi dolan Access Token'ı Refresh Token ile güvenli şekilde yeniler
async function refreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new ApiError("Oturum bilgisi bulunamadı.", 401);
  }

  if (!activeRefreshPromise) {
    activeRefreshPromise = (async () => {
      let response;
      try {
        response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch {
        throw new ApiError(
          "Sunucuya bağlanılamadı. Lütfen bağlantınızı kontrol edin.",
          0
        );
      }

      if (!response.ok) {
        clearTokens();
        if (sessionExpiredCallback) sessionExpiredCallback();
        throw new ApiError(
          "Oturum süreniz doldu. Lütfen tekrar giriş yapın.",
          response.status
        );
      }

      const tokenData = await response.json();
      setTokens(tokenData);
      return tokenData.access_token;
    })().finally(() => {
      activeRefreshPromise = null;
    });
  }

  return activeRefreshPromise;
}

/**
 * Otomatik JWT ekleme ve 401 durumunda Refresh Token rotasyonu yapan güvenli istemci.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    auth = true,
    _retried = false,
  } = options;

  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      requestHeaders.Authorization = `Bearer ${accessToken}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Sunucuya ulaşılamadı. Arka uç servisinin çalıştığından emin olun.",
      0
    );
  }

  const isAuthBypassPath =
    path.startsWith("/api/auth/login") ||
    path.startsWith("/api/auth/register") ||
    path.startsWith("/api/auth/refresh");

  // 401 yanıtında Refresh Token varsa oturumu otomatik yenileyip isteği tek kez tekrarla
  if (
    response.status === 401 &&
    auth &&
    !_retried &&
    !isAuthBypassPath &&
    getRefreshToken()
  ) {
    await refreshAccessToken();
    return apiRequest(path, { ...options, _retried: true });
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const apiClient = {
  get: (path, options = {}) => apiRequest(path, { ...options, method: "GET" }),
  post: (path, body, options = {}) =>
    apiRequest(path, { ...options, method: "POST", body }),
  put: (path, body, options = {}) =>
    apiRequest(path, { ...options, method: "PUT", body }),
  delete: (path, options = {}) =>
    apiRequest(path, { ...options, method: "DELETE" }),
};
