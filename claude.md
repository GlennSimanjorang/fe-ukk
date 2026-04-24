# Claude Rules — React + Vite + TypeScript + TailAdmin

## Stack
- React 18 + Vite
- TypeScript (strict mode)
- ESLint flat config (`eslint.config.js`)
- TailAdmin React (Free) — component library berbasis Tailwind CSS

---

## TailAdmin Rules — WAJIB

### Prinsip utama
- **Selalu pakai komponen TailAdmin yang sudah ada** — jangan buat komponen UI dari nol kalau TailAdmin sudah punya
- **Jangan modifikasi komponen TailAdmin** di `src/components/` yang berasal dari template — kalau perlu custom, extend atau wrap
- **Jangan timpa Tailwind class TailAdmin** dengan class arbitrary tanpa alasan jelas

### Komponen yang tersedia di TailAdmin (gunakan ini)
- Layout: `DefaultLayout`, `AppSidebar`, `AppHeader`
- UI: `Button`, `Badge`, `Alert`, `Modal`, `Dropdown`
- Form: `Input`, `Select`, `Checkbox`, `Radio`, `Textarea`
- Data: `Table`, `Pagination`
- Chart: komponen chart yang sudah di-wrap (berbasis ApexCharts)

### Cara extend kalau perlu custom
```tsx
// ❌ Jangan ubah langsung komponen TailAdmin
// src/components/ui/Button.tsx ← jangan disentuh

// ✅ Buat wrapper di features/ atau components/common/
interface Props {
  isLoading?: boolean;
  label: string;
  onClick: () => void;
}

function SubmitButton({ isLoading, label, onClick }: Props): JSX.Element {
  return (
    <Button onClick={onClick} disabled={isLoading}>
      {isLoading ? 'Loading...' : label}
    </Button>
  );
}
```

---

## TypeScript Rules — WAJIB

### Dilarang keras
- **Jangan pakai `any`** — gunakan `unknown` lalu narrow, atau definisikan type/interface yang proper
- **Jangan pakai `as Type`** kecuali benar-benar tidak ada jalan lain, dan harus ada komentar alasannya
- **Jangan pakai `!` (non-null assertion)** — handle null/undefined secara eksplisit
- **Jangan skip return type** pada fungsi yang di-export

### Selalu lakukan
- Gunakan `interface` untuk object shapes, `type` untuk unions/intersections
- Gunakan `import type { ... }` untuk type-only imports
- Narrow `unknown` sebelum dipakai (type guard, zod, dsb)
- Semua async function harus di-`await` atau di-handle — jangan floating promise

### Contoh
```ts
// ❌ Jangan
const data: any = await fetchUser();
const name = (data as User).name;

// ✅ Lakukan
const data: unknown = await fetchUser();
if (isUser(data)) {
  const name = data.name;
}
```

---

## React Rules

- Satu komponen per file
- Nama file komponen pakai PascalCase: `UserCard.tsx`
- Nama file non-komponen pakai camelCase: `useAuth.ts`, `apiClient.ts`
- Jangan taruh logic bisnis di dalam JSX — ekstrak ke hook atau helper
- Gunakan `React.FC` **tidak** dianjurkan — cukup tulis props interface + return type eksplisit

```tsx
// ❌ Jangan
const Button: React.FC<Props> = ({ label }) => <button>{label}</button>;

// ✅ Lakukan
interface Props {
  label: string;
  onClick: () => void;
}

function Button({ label, onClick }: Props): JSX.Element {
  return <button onClick={onClick}>{label}</button>;
}
```

---

## Struktur Folder

```
src/
├── components/         # Komponen TailAdmin (JANGAN diubah)
│   └── ui/
├── features/           # Fitur-fitur (masing-masing punya components, hooks, types)
│   └── [feature]/
│       ├── components/ # Wrapper/extension dari TailAdmin components
│       ├── hooks/
│       └── types.ts
├── hooks/              # Custom hooks yang reusable
├── lib/                # Helper, utils, API client
├── types/              # Global type definitions
└── pages/              # Route-level components
```

- Jangan import dari `../../../` lebih dari 2 level — gunakan path alias `src/*`
- Jangan circular import antar folder
- Komponen custom taruh di `features/[nama-fitur]/components/` — **bukan** di `src/components/`

---

## Penamaan

| Hal | Format | Contoh |
|---|---|---|
| Komponen | PascalCase | `UserCard`, `LoginForm` |
| Hook | camelCase + `use` prefix | `useAuth`, `useDebounce` |
| Fungsi biasa | camelCase | `formatDate`, `fetchUser` |
| Konstanta | SCREAMING_SNAKE_CASE | `MAX_RETRY`, `API_URL` |
| Type/Interface | PascalCase | `UserProfile`, `ApiResponse` |
| File komponen | PascalCase | `UserCard.tsx` |
| File lainnya | camelCase | `apiClient.ts` |

---

## Hal yang Tidak Boleh Dilakukan AI

- Jangan generate kode dengan `any` — kalau tipe tidak diketahui, pakai `unknown`
- Jangan sederhanakan type demi kemudahan — tetap strict
- Jangan tambah `// @ts-ignore` atau `// eslint-disable` tanpa penjelasan
- Jangan refactor struktur folder tanpa konfirmasi
- Jangan install package baru tanpa konfirmasi
- Jangan ubah `eslint.config.js` atau `tsconfig.json` tanpa konfirmasi
- **Jangan modifikasi file komponen TailAdmin yang ada di `src/components/`**
- **Jangan buat komponen UI (button, input, modal, dll) dari nol** — cek TailAdmin dulu

---

## Saat Generate Kode Baru

1. Cek dulu apakah TailAdmin sudah punya komponen yang dibutuhkan
2. Kalau ada — pakai langsung atau wrap, jangan buat ulang
3. Selalu definisikan interface/type untuk props dan return value
4. Selalu handle error state — jangan asumsikan happy path
5. Kalau ada `TODO` atau bagian yang belum selesai, tandai dengan `// TODO:`
6. Kalau butuh validasi data eksternal (API response, form input), pakai **Zod**

---

## ESLint

Config ada di `eslint.config.js`. Jalankan sebelum commit:
```bash
npx eslint . --ext .ts,.tsx
```

Semua error ESLint harus resolved — **tidak ada toleransi untuk warning yang diabaikan**.