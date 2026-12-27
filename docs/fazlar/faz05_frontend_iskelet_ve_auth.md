# Faz 05 — Frontend İskeleti, Tema, Auth Akışı ve İki Kapılı Ana Sayfa

## Amaç
React + Vite + Tailwind CSS tabanlı modern, mobil uyumlu, koyu/aydınlık tema destekli istemci iskeletini kurmak; JWT yenilemeli güvenli API istemcisini, Giriş/Kayıt ekranlarını ve İki Kapılı Ana Sayfayı geliştirmek.

## Oluşturulacak/Düzenlenecek Dosyalar
- `frontend/package.json` & Vite/Tailwind yapılandırma dosyaları
- `frontend/src/api/client.js`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/context/ThemeContext.jsx`
- `frontend/src/components/Navbar.jsx`
- `frontend/src/components/ProtectedRoute.jsx`
- `frontend/src/pages/HomePage.jsx`
- `frontend/src/pages/LoginPage.jsx`
- `frontend/src/pages/RegisterPage.jsx`
- `frontend/src/App.jsx`

## Adım Adım Görevler
- [x] `frontend/` altında React + Vite + Tailwind CSS kurulumunu ve yönlendirme (`react-router-dom`) yapısını hazırla.
- [x] Koyu/aydınlık (dark/light) tema geçişini yöneten `ThemeContext` ve duyarlı `Navbar` bileşenini oluştur.
- [x] Access/Refresh token yönetimini otomatik yapan güvenli `api/client.js` ve `AuthContext` katmanını yaz.
- [x] Kullanıcı dostu doğrulama mesajlarına sahip Giriş ve Kayıt sayfalarını oluştur.
- [x] **1. Kapı: Keşif Modu (Bölümü Tanı)** ve **2. Kapı: Öğrenci Yol Arkadaşı Modu** seçimini net biçimde sunan modern İki Kapılı Ana Sayfayı (`HomePage`) tasarla.

## Doğrulama/Test Kriteri
- Frontend geliştirme sunucusu hatasız çalışmalı, tema geçişi yapılabilmeli, kayıt/giriş işlemleri backend ile konuşup oturumu korumalı.
