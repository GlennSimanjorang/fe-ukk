# parkirwok Frontend

Frontend sistem parkir berbasis **React + TypeScript + Vite**. Project ini dipakai untuk kebutuhan dashboard admin, autentikasi, master data parkir, transaksi, audit log, serta alur kiosk seperti setup, entry, dashboard, dan exit.

## Fitur Utama

- autentikasi user dan proteksi route
- dashboard operasional dan chart laporan
- manajemen zona, gate, fee, user, transaksi, dan audit log
- kiosk flow untuk setup, entry, dashboard, dan exit
- pembayaran exit melalui QRIS dan kasir
- integrasi API backend memakai `axios`
- komponen UI reusable berbasis React

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Radix UI
- Tailwind CSS
- ApexCharts
- `html5-qrcode`

## Struktur Singkat

```text
src/
|-- App.tsx
|-- main.tsx
|-- assets/
|-- components/
|-- context/
|-- css/
|-- hooks/
|-- layouts/
|-- lib/
|-- routes/
|-- types/
`-- views/
```

Penjelasan lebih lengkap ada di [STRUKTUR_PROYEK.md](/c:/laragon/www/ukk/STRUKTUR_PROYEK.md).

## Folder Penting

- `src/views/` untuk halaman utama aplikasi
- `src/components/` untuk komponen reusable
- `src/hooks/` untuk custom hook seperti scanner QR, cashier inbox, chart, report, dan exit flow
- `src/context/` untuk state global seperti autentikasi
- `src/lib/` untuk helper, service, dan request API
- `src/routes/` untuk konfigurasi routing dan route guard
- `src/types/` untuk type TypeScript per domain

## Cara Menjalankan

### 1. Install dependency

```bash
npm install
```

### 2. Siapkan environment variable

Copy `.env.example` menjadi `.env`, lalu sesuaikan nilainya:

```env
VITE_API_BASE_URL=https://api.example.com
CLOUDFLARE_TUNNEL_TOKEN=your-cloudflare-tunnel-token
```

Catatan:

- `VITE_API_BASE_URL` dipakai frontend untuk request ke backend
- `CLOUDFLARE_TUNNEL_TOKEN` hanya dibutuhkan kalau menjalankan service `cloudflared` dari `docker-compose.yaml`
- jangan commit secret atau token sensitif ke repository
- variable yang diawali `VITE_` akan terbaca oleh frontend

### 3. Jalankan development server

```bash
npm run dev
```

Secara default Vite akan menampilkan aplikasi di alamat lokal yang diberikan terminal.

## Script Yang Tersedia

- `npm run dev` menjalankan development server
- `npm run build` build production ke folder `dist`
- `npm run preview` preview hasil build
- `npm run lint` menjalankan ESLint
- `npm run refactor` menjalankan script refactor lokal yang ada di project

## Build Production

```bash
npm run build
```

Output build akan dibuat ke folder `dist/`.

## Routing Utama

Route penting yang ada di project ini:

- `/` dashboard utama
- `/auth/auth2/login` halaman login
- `/auth/auth2/register` halaman register
- `/parking/zone` manajemen zona
- `/parking/gates` manajemen gate
- `/parking/fee` manajemen tarif
- `/parking/transaction` data transaksi
- `/users` manajemen user
- `/audit-logs` audit log
- `/parkirwok/setup` kiosk setup
- `/parkirwok/dashboard` kiosk dashboard
- `/parkirwok/entry` kiosk entry
- `/parkirwok/exit` kiosk exit

## Arsitektur Singkat

Pola yang dipakai di project ini secara umum:

```text
Views/Pages
  -> Hooks / Context
  -> Lib / API Service
  -> API Client
  -> Backend
```

Artinya:

- halaman fokus pada tampilan dan interaksi
- custom hook memegang logic reusable
- service di `lib/` menangani komunikasi API
- `apiClient.ts` jadi pusat konfigurasi request

## File Penting

- [src/main.tsx](/c:/laragon/www/ukk/src/main.tsx) entry point React
- [src/App.tsx](/c:/laragon/www/ukk/src/App.tsx) root app dan provider global
- [src/routes/Router.tsx](/c:/laragon/www/ukk/src/routes/Router.tsx) konfigurasi route utama
- [src/context/AuthContext.tsx](/c:/laragon/www/ukk/src/context/AuthContext.tsx) state autentikasi
- [src/lib/apiClient.ts](/c:/laragon/www/ukk/src/lib/apiClient.ts) instance `axios` global
- [src/hooks/useExitFlow.ts](/c:/laragon/www/ukk/src/hooks/useExitFlow.ts) orchestrator flow kiosk exit
- [src/hooks/useCashierInbox.ts](/c:/laragon/www/ukk/src/hooks/useCashierInbox.ts) logic pembayaran cash di sisi kasir

## Dokumentasi Tambahan

- [STRUKTUR_PROYEK.md](/c:/laragon/www/ukk/STRUKTUR_PROYEK.md) dokumentasi struktur folder, file penting, dan hooks
- [API_ENDPOINTS.md](/c:/laragon/www/ukk/API_ENDPOINTS.md) dokumentasi endpoint backend

## Catatan

- title aplikasi di `index.html` adalah `parkirwok`
- alias import `src` sudah dikonfigurasi di [vite.config.ts](/c:/laragon/www/ukk/vite.config.ts)
- hasil build diarahkan ke folder `dist`
- route kiosk dibuat terpisah dari dashboard admin

## Status README

README ini sudah disesuaikan dengan isi project saat ini dan menggantikan template lama bawaan Create React App.
