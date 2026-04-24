  # Dokumentasi Struktur Proyek

## Ringkasan

Project ini adalah aplikasi frontend **React + TypeScript + Vite** untuk sistem parkir. Di dalamnya ada modul:

- autentikasi user
- dashboard
- master data parkir seperti zona, gate, fee, user, transaksi, audit log
- kiosk flow seperti setup, dashboard, entry, dan exit
- komponen UI reusable
- integrasi API berbasis `axios`

Dokumen ini fokus menjelaskan **fungsi folder**, **fungsi file penting**, dan **alur kode utama** supaya lebih gampang dipresentasikan, di-maintain, atau di-onboard ke developer lain.

## Struktur Root

```text
ukk/
|-- public/
|-- src/
|-- dist/
|-- nginx/
|-- node_modules/
|-- .env
|-- .eslintrc.cjs
|-- eslint.config.js
|-- package.json
|-- tsconfig.json
|-- vite.config.ts
|-- docker-compose.yaml
|-- dockerfile
|-- index.html
|-- README.md
|-- API_ENDPOINTS.md
`-- STRUKTUR_PROYEK.md
```

## Penjelasan Folder dan File Root

### `src/`
Folder utama source code aplikasi. Semua logic React, route, context, API helper, type, styling, dan halaman ada di sini.

### `public/`
Asset statis yang langsung diserve oleh Vite, misalnya `favicon.svg`.

### `dist/`
Hasil build production. Folder ini biasanya generated otomatis saat menjalankan `npm run build`.

### `nginx/`
Konfigurasi Nginx untuk deployment, misalnya file `default.conf`.

### `node_modules/`
Dependency hasil install npm.

### `.env`
Tempat environment variable, termasuk base URL API. Dari isi kode, aplikasi memakai `VITE_API_BASE_URL`.

### `.eslintrc.cjs` dan `eslint.config.js`
Konfigurasi linting. Repo ini punya file ESLint lama dan format config baru.

### `package.json`
Berisi metadata project, dependency, dan script utama:

- `npm run dev` untuk development
- `npm run build` untuk build production
- `npm run lint` untuk cek lint
- `npm run preview` untuk preview hasil build

### `vite.config.ts`
Konfigurasi Vite sebagai bundler.

### `tsconfig.json` dan `tsconfig.node.json`
Konfigurasi TypeScript untuk app dan tool Node.

### `index.html`
Template HTML utama tempat React mount ke elemen `root`.

### `dockerfile` dan `docker-compose.yaml`
Digunakan untuk containerization dan deployment lokal/server.

### `API_ENDPOINTS.md`
Dokumentasi endpoint backend yang dipakai aplikasi.

### `README.md`
Saat ini masih berisi template lama dan belum merepresentasikan struktur project sekarang.

## Struktur `src`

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

## Penjelasan Folder `src`

### `src/main.tsx`
Entry point React. File ini melakukan render aplikasi ke DOM dan membungkus `App` dengan `Suspense` serta fallback `Spinner`.

### `src/App.tsx`
Root component aplikasi. Di sini provider global dipasang:

- `ThemeProvider`
- `ToastProvider`
- `AuthProvider`
- `RouterProvider`

Artinya semua page di bawahnya otomatis mendapat akses tema, toast, autentikasi, dan router.

### `src/routes/`
Mengatur routing aplikasi.

File penting:

- `Router.tsx`: daftar semua route utama
- `ProtectedRoute.tsx`: route yang hanya bisa diakses user login
- `PublicRoute.tsx`: route yang hanya untuk guest, misalnya login dan register
- `PrivateRoute.tsx`: helper route lain yang kemungkinan dipakai untuk kebutuhan akses tambahan

Pola route:

- route internal dashboard dibungkus `ProtectedRoute`
- route auth dibungkus `PublicRoute`
- route kiosk seperti `/parkirwok/*` dibuat publik

### `src/layouts/`
Template layout halaman.

Folder penting:

- `blank/`: layout minimal untuk auth atau halaman tanpa sidebar
- `full/`: layout utama dashboard yang punya header, sidebar, breadcrumb, logo, dan wrapper konten

### `src/views/`
Berisi page-level component atau tampilan utama.

Subfolder penting:

- `authentication/`: halaman login, register, forgot password, error, maintenance
- `dashboards/`: dashboard utama
- `pages/`: halaman umum seperti profile, privacy policy, terms
- `sample-page/`: halaman fitur parkir seperti zone, gate, fee, user, transaksi, audit log, kiosk setup, kiosk entry, kiosk exit
- `utilities/`: halaman utilitas form dan table
- `spinner/`: loading screen
- `icons/`: halaman icon demo

Catatan:
Meski folder-nya bernama `sample-page`, isinya dipakai untuk fitur aplikasi utama, bukan sekadar contoh.

### `src/components/`
Komponen reusable yang dipakai lintas halaman.

Subfolder penting:

- `ui/`: komponen UI dasar seperti button, dialog, input, table, badge, tooltip, select, calendar
- `shared/`: komponen bersama level aplikasi seperti toast container dan modal bisnis
- `provider/`: provider khusus komponen, misalnya theme provider
- `dashboards/`: blok UI khusus dashboard
- `utilities/`: komponen pendukung utilitas
- `apps/`: komponen fitur per domain seperti tickets, notes, blog

### `src/context/`
State global berbasis React Context.

File penting:

- `AuthContext.tsx`: menyimpan user login, token, permission, login, logout, dan loading session
- folder context lain seperti `notes-context`, `ticket-context`, `blog-context`: state khusus modul tertentu

### `src/hooks/`
Custom hook reusable untuk logic yang dipakai berulang.

File penting:

- `usePermission.ts`: cek permission user dari `AuthContext`
- `useQrScanner.ts`: helper scanner QR
- `useExitFlow.ts`: logic alur kiosk exit
- `useReportData.ts`: pengambilan data report
- `useChartData.ts`: pengolahan data chart
- `useCashierInbox.ts`: state/data untuk kebutuhan cashier

## Dokumentasi Hooks

Folder `src/hooks/` dipakai untuk menyimpan **custom hook React**, yaitu function yang membungkus state, effect, dan logic reusable. Tujuannya supaya:

- komponen page tetap lebih bersih
- logic tidak ditulis berulang
- flow bisnis yang kompleks bisa dipisah dari tampilan

Struktur hook yang ada di project ini:

```text
src/hooks/
|-- useCashierInbox.ts
|-- useChartData.ts
|-- useExitFlow.ts
|-- usePermission.ts
|-- useQrScanner.ts
`-- useReportData.ts
```

### `usePermission.ts`

Fungsi utama:

- mengambil daftar permission dari `AuthContext`
- menyediakan helper `hasPermission()`

Isi utamanya:

- membaca `permissions` dari `useAuth()`
- mengecek apakah suatu node permission ada di array permission user

Data yang dikembalikan:

- `permissions`: daftar permission user saat ini
- `hasPermission(node)`: boolean untuk cek akses

Kapan dipakai:

- saat tombol, menu, atau aksi tertentu hanya boleh muncul untuk role tertentu

Contoh penggunaan:

```tsx
const { hasPermission } = usePermission();

if (hasPermission('zone.manage')) {
  // tampilkan tombol tambah/edit/hapus
}
```

### `useReportData.ts`

Fungsi utama:

- mengambil data report dari backend
- menyimpan state loading dan error
- menangani redirect saat unauthorized

Isi utamanya:

- memanggil `fetchReport(params)` dari `src/lib/reportApi.ts`
- memakai `useEffect` untuk load data saat parameter berubah
- menyimpan hasil ke state lokal hook

Data yang dikembalikan:

- `data`: hasil report dari API
- `isLoading`: status loading
- `error`: error object kalau request gagal

Kapan dipakai:

- dashboard atau halaman laporan yang perlu ambil data report berdasarkan filter

Catatan:

- kalau error mengandung `401`, hook akan mengarahkan user ke login

### `useChartData.ts`

Fungsi utama:

- mengambil data chart kendaraan
- mengambil data chart pendapatan
- menggabungkan dua request chart dalam satu hook

Isi utamanya:

- memanggil `fetchKendaraanChart(params)`
- memanggil `fetchPendapatanChart(params)`
- menjalankan keduanya secara paralel dengan `Promise.all()`

Data yang dikembalikan:

- `kendaraanData`: data chart kendaraan
- `pendapatanData`: data chart pendapatan
- `isLoading`: status loading
- `error`: error object

Kapan dipakai:

- halaman dashboard yang menampilkan chart ringkasan operasional atau pendapatan

Catatan:

- dependency effect dibuat per field seperti `params.range` dan `params.gate_id`, jadi tidak hanya bergantung pada object utuh
- jika request gagal dengan status `401`, user diarahkan ke login

### `useQrScanner.ts`

Fungsi utama:

- mengaktifkan scanner QR dari kamera
- mendeteksi kode QR transaksi
- menghentikan scanner setelah QR valid ditemukan
- mendukung input manual untuk simulasi atau fallback

Isi utamanya:

- memakai library `html5-qrcode`
- membuat elemen scanner dengan `scannerElementId`
- menyediakan `startScanning()` dan `stopScanning()`
- memvalidasi hasil scan dengan helper dari `src/lib/qrUtils.ts`

Data dan function yang dikembalikan:

- `scannerElementId`: id elemen DOM untuk scanner
- `isReady`: scanner sudah aktif atau belum
- `isLoading`: status saat mulai scan
- `error`: error scan
- `startScanning()`: mulai kamera dan scan
- `stopScanning()`: hentikan scan
- `lastScannedCode`: hasil QR terakhir yang valid
- `manualQrInput(rawQrString)`: validasi QR dari input manual

Kapan dipakai:

- kiosk entry atau kiosk exit yang butuh scan QR dari kamera

Catatan:

- kalau format QR tidak valid, hook akan set error dan memanggil callback `onError`
- hook juga cleanup scanner otomatis saat komponen unmount

### `useExitFlow.ts`

Fungsi utama:

- mengatur seluruh alur kiosk exit dari awal sampai selesai
- menghubungkan proses scan QR, pencarian transaksi, pembayaran QRIS, dan pembayaran tunai via kasir

Ini hook dengan logic bisnis paling besar di folder `hooks`.

Isi proses utamanya:

1. menerima QR code dari scanner atau input manual
2. validasi format kode transaksi
3. mencari transaksi dengan `identifyTransactionByCode()`
4. bila perlu, mencatat proses keluar kendaraan dengan `submitExitRecording()`
5. mengecek apakah transaksi sudah punya pembayaran aktif
6. menampilkan pilihan pembayaran
7. jika QRIS dipilih, membuat pembayaran QRIS dan polling status sampai selesai
8. jika cash dipilih, menghubungi kasir dan menunggu konfirmasi via SSE
9. saat pembayaran sukses, flow pindah ke state sukses lalu reset otomatis

State penting yang dikelola:

- `currentState`: posisi flow saat ini, misalnya `idle`, `payment_selection`, `waiting_qris_payment`, `payment_success`
- `context`: data aktif seperti transaksi, payment, status kasir, countdown, dan error message
- `lastError`: error terakhir yang lebih terstruktur

Function utama yang dikembalikan:

- `submitQrCode(qrCode)`: memulai flow dari QR yang discan
- `initiatePayment()`: membuat atau melanjutkan pembayaran QRIS
- `chooseCashPayment()`: memilih alur bayar tunai lewat kasir
- `retryQris()`: ulangi pembuatan QRIS
- `backToPaymentSelection()`: kembali ke pilihan metode bayar
- `resetFlow()`: reset seluruh state flow

Dependensi penting:

- `src/lib/kioskExitApi.ts`
- `src/lib/gateApi.ts`
- `src/lib/paymentCashierApi.ts`
- `src/lib/kioskExitConstants.ts`
- `src/lib/qrUtils.ts`

Kapan dipakai:

- halaman kiosk exit yang butuh state machine pembayaran dan komunikasi real-time

Catatan:

- hook ini mengelola polling, timer, timeout, SSE, dan reset state
- semua cleanup timer dan event source dilakukan saat flow berubah atau komponen unmount

### `useCashierInbox.ts`

Fungsi utama:

- menangani inbox pembayaran cash di sisi kasir
- menerima request pembayaran dari kiosk
- membuka detail transaksi
- submit pembayaran tunai atau cancel
- menjaga koneksi real-time ke backend

Isi utamanya:

- mengambil token dari `AuthContext`
- membuka koneksi SSE lewat `listenAsCashier()`
- merge request masuk ke daftar pending
- membuka detail transaksi dengan `getCashierTransactionDetail()`
- submit cash payment lewat `payCash()`
- memberi notifikasi selesai ke kiosk lewat `notifyCashierDone()`
- jika SSE gagal, hook fallback ke polling berkala

State penting yang dikelola:

- `connectionState`: status koneksi cashier, misalnya `idle`, `connecting`, `listening`, `fallback_polling`
- `pendingRequests`: daftar transaksi yang menunggu pembayaran cash
- `activeRequest`: request yang sedang dibuka
- `activeTransaction`: detail transaksi aktif
- `isDetailLoading`: loading detail transaksi
- `isSubmitting`: loading saat submit aksi
- `isLocked`: mengunci form setelah pembayaran tertentu diproses
- `errorMessage`: pesan error
- `cashTendered`: input nominal uang dari kasir

Function utama yang dikembalikan:

- `openRequest(transactionId)`: buka transaksi tertentu
- `closeRequest()`: tutup panel/detail request
- `submitCashPayment()`: submit pembayaran tunai
- `cancelCashPayment()`: batalkan pembayaran
- `refreshPending()`: refresh daftar pending manual
- `setCashTendered(value)`: update input nominal uang

Kapan dipakai:

- halaman atau modal kasir yang menerima pembayaran tunai dari kiosk

Catatan:

- hook ini bukan hanya fetch data, tapi juga menangani komunikasi real-time dan sinkronisasi state antara kasir dan kiosk

## Ringkasan Peran Hook

Kalau dijelaskan singkat:

- `usePermission` untuk kontrol akses
- `useReportData` untuk laporan
- `useChartData` untuk chart dashboard
- `useQrScanner` untuk scan QR
- `useExitFlow` untuk orkestrasi flow kiosk exit
- `useCashierInbox` untuk flow pembayaran tunai di sisi kasir

### `src/lib/`
Lapisan helper dan integrasi API.

File penting:

- `apiClient.ts`: instance `axios` global dengan base URL, header JSON, auth token, dan interceptor error
- `authService.ts`: login, logout, get current user, init token
- `zoneApi.ts`, `gateApi.ts`, `feeApi.ts`, `userApi.ts`, `transactionApi.ts`, `auditLogApi.ts`: wrapper request API per domain
- `kioskExitApi.ts` dan `kioskExit.ts`: logic dan request terkait kiosk exit
- `pairingApi.ts`, `paymentCashierApi.ts`, `gateCashierApi.ts`, `reportApi.ts`, `chartApi.ts`: API untuk modul spesifik
- `ToastContext.tsx`: provider dan state notifikasi toast
- `formatCurrency.ts`, `utils.ts`, `cameraUtils.ts`, `qrUtils.ts`: helper umum

Pola yang dipakai:

- page memanggil function dari folder `lib`
- function di `lib` memanggil `apiClient`
- response dibentuk dengan type dari folder `types`

### `src/types/`
Definisi type TypeScript untuk data bisnis.

Contoh:

- `auth.ts`
- `zone.ts`
- `gate.ts`
- `fee.ts`
- `user.ts`
- `transaction.ts`
- `auditLog.ts`
- `kiosk-exit.ts`
- `report.ts`

Folder ini penting untuk menjaga kontrak data antara frontend dan backend tetap konsisten.

### `src/assets/`
Image, logo, SVG, foto profile, gambar dashboard, dan aset visual lain.

### `src/css/`
CSS global dan styling per layout/page.

Subfolder penting:

- `globals.css`: style global utama
- `app.css`: style aplikasi
- `layouts/`: style khusus layout
- `pages/`: style khusus halaman
- `override/`: style override tambahan

## Alur Kode Utama

### 1. Entry aplikasi

Alur awal aplikasi:

`index.html` -> `src/main.tsx` -> `src/App.tsx` -> `src/routes/Router.tsx`

Artinya:

- HTML menyiapkan elemen root
- `main.tsx` me-render React app
- `App.tsx` memasang provider global
- `Router.tsx` menentukan halaman mana yang ditampilkan

### 2. Alur autentikasi

Alur auth di project ini:

`Login page` -> `authService.login()` -> simpan token -> `AuthContext` update user -> `ProtectedRoute` mengizinkan akses

Penjelasan:

- user login dari halaman auth
- request dikirim lewat `src/lib/authService.ts`
- token disimpan ke `localStorage` atau `sessionStorage`
- `AuthContext.tsx` menyimpan user, token, dan permission
- `ProtectedRoute.tsx` cek apakah user sudah login

### 3. Alur data halaman fitur

Contoh sederhana dari halaman `ZonePage`:

`ZonePage.tsx` -> `zoneApi.ts` -> `apiClient.ts` -> backend API

Penjelasan:

- halaman memanggil `getZones`, `createZone`, `updateZone`, `deleteZone`
- semua request memakai `apiClient`
- type response memakai `src/types/zone.ts`
- akses tombol create/edit/delete dibatasi `usePermission()`

## Contoh Pembagian Tanggung Jawab File

### UI / halaman

- `src/views/sample-page/ZonePage.tsx`
  Menampilkan tabel zona, form modal, delete confirmation, pagination, dan search.

### Logic permission

- `src/hooks/usePermission.ts`
  Menyediakan helper `hasPermission()` berdasarkan permission dari `AuthContext`.

### State auth global

- `src/context/AuthContext.tsx`
  Menjaga session user, token, daftar permission, login, logout, dan status loading.

### Service auth

- `src/lib/authService.ts`
  Menangani login, logout, cek user login, dan inisialisasi token saat app dibuka ulang.

### HTTP client global

- `src/lib/apiClient.ts`
  Satu pintu untuk seluruh request API agar base URL, header, token, dan error handling konsisten.

## Pola Arsitektur yang Dipakai

Secara sederhana, project ini memakai pola seperti berikut:

```text
Views/Pages
  -> Hooks / Context
  -> Lib / API Service
  -> API Client
  -> Backend
```

Keuntungan pola ini:

- UI dan logic request terpisah
- lebih mudah testing dan maintenance
- tiap domain punya file API dan type masing-masing
- permission dan auth terpusat

## Folder yang Paling Sering Dikerjakan

Kalau ada perubahan fitur, biasanya area yang disentuh adalah:

- `src/views/sample-page/` untuk halaman fitur
- `src/lib/` untuk request API
- `src/types/` untuk update kontrak data
- `src/hooks/` bila ada logic reusable
- `src/components/ui/` atau `src/components/shared/` untuk kebutuhan komponen
- `src/routes/Router.tsx` jika menambah halaman baru

## Catatan Penting

- Folder `dist/` tidak diedit manual karena itu hasil build.
- Folder `node_modules/` juga tidak diedit manual karena berisi dependency.
- `README.md` masih template lama, jadi lebih aman pakai dokumen ini untuk menjelaskan struktur project saat ini.
- Nama beberapa folder seperti `sample-page` masih terdengar generik, tapi dari isi kodenya folder itu sudah dipakai sebagai halaman fitur utama.

## Kesimpulan

Struktur project ini sudah cukup jelas dan modular:

- `views` untuk halaman
- `components` untuk komponen reusable
- `lib` untuk komunikasi API dan helper
- `context` untuk state global
- `hooks` untuk logic reusable
- `types` untuk kontrak data
- `routes` untuk navigasi dan proteksi akses

Kalau mau menjelaskan project ini secara singkat, kalimat yang paling pas:

> Ini adalah frontend sistem parkir berbasis React TypeScript, dengan arsitektur yang memisahkan halaman, komponen reusable, state global, custom hook, dan service API agar fitur seperti auth, dashboard, master data parkir, dan kiosk flow lebih mudah dikembangkan.
