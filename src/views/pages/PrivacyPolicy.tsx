import { JSX } from 'react';
import { Link } from 'react-router';
import { Button } from 'src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'src/components/ui/card';

function PrivacyPolicy(): JSX.Element {
  return (
    <div className="min-h-screen bg-lightprimary dark:bg-darkprimary px-4 py-10">
      <div className="mx-auto w-full max-w-4xl">
        <Card className="border-ld">
          <CardHeader className="space-y-2">
            <CardTitle>Kebijakan Privasi Parkirwok</CardTitle>
            <CardDescription>
              Terakhir diperbarui: 20 April 2026
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 text-sm leading-7 text-ld">
            <p>
              Parkirwok adalah aplikasi manajemen parkir yang membantu
              operasional parkir, pemantauan transaksi, serta pengelolaan akses
              pengguna. Kebijakan Privasi ini menjelaskan bagaimana data Anda
              kami kumpulkan, gunakan, simpan, dan lindungi saat Anda
              menggunakan Parkirwok.
            </p>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">1. Data yang Dikumpulkan</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong>Data akun:</strong> nama, email, username, dan
                  informasi profil terkait akun.
                </li>
                <li>
                  <strong>Data autentikasi:</strong> token sesi/login dan
                  metadata autentikasi untuk menjaga keamanan akses.
                </li>
                <li>
                  <strong>Data operasional parkir:</strong> data gerbang, zona,
                  transaksi parkir, pembayaran, serta log aktivitas pengguna.
                </li>
                <li>
                  <strong>Data perangkat dan teknis:</strong> alamat IP, jenis
                  browser/perangkat, serta informasi penggunaan sistem untuk
                  keperluan keamanan dan analitik operasional.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">2. Penggunaan Data</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>Menyediakan fungsi utama aplikasi manajemen parkir.</li>
                <li>
                  Memverifikasi identitas pengguna dan mengelola hak akses.
                </li>
                <li>
                  Memproses transaksi parkir, pelaporan, dan audit operasional.
                </li>
                <li>
                  Meningkatkan performa, stabilitas, dan keamanan aplikasi.
                </li>
                <li>
                  Menangani dukungan teknis, keluhan, atau pertanyaan pengguna.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">
                3. Google OAuth (Login dengan Google)
              </h2>
              <p>
                Jika Anda login menggunakan Google OAuth, Parkirwok dapat
                menerima data dasar dari akun Google Anda seperti nama, alamat
                email, dan identitas akun unik Google sesuai izin yang Anda
                berikan.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Parkirwok <strong>tidak</strong> menerima atau menyimpan
                  password Google Anda.
                </li>
                <li>
                  Data dari Google digunakan hanya untuk autentikasi, otorisasi,
                  dan pengelolaan akun pada Parkirwok.
                </li>
                <li>
                  Penggunaan data tersebut mengikuti kebijakan Google OAuth dan
                  ketentuan layanan yang berlaku.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">4. Keamanan Data</h2>
              <p>
                Kami menerapkan langkah teknis dan organisasi yang wajar untuk
                melindungi data dari akses tidak sah, kehilangan, perubahan,
                atau penyalahgunaan. Termasuk di antaranya pengelolaan sesi,
                kontrol akses berbasis peran, serta pembatasan akses data sesuai
                kebutuhan operasional.
              </p>
              <p>
                Meskipun begitu, tidak ada sistem yang 100% bebas risiko. Kami
                terus melakukan evaluasi dan peningkatan keamanan secara berkala.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">5. Hak Pengguna</h2>
              <p>Anda memiliki hak untuk:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Meminta akses terhadap data pribadi yang kami simpan.</li>
                <li>
                  Meminta perbaikan data yang tidak akurat atau tidak relevan.
                </li>
                <li>
                  Meminta penghapusan data tertentu sesuai ketentuan hukum dan
                  kebutuhan operasional.
                </li>
                <li>
                  Menarik persetujuan penggunaan data tertentu sejauh
                  dimungkinkan oleh sistem dan regulasi.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">6. Kontak</h2>
              <p>
                Jika Anda memiliki pertanyaan, permintaan, atau keluhan terkait
                Kebijakan Privasi Parkirwok, silakan hubungi kami melalui email:
              </p>
              <p>
                <a
                  href="mailto:glennkerja9@gmail.com"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  glennkerja9@gmail.com
                </a>
              </p>
            </section>
          </CardContent>

          <CardFooter className="border-t border-ld">
            <Button asChild variant="outline">
              <Link to="/auth/auth2/login">Kembali ke Halaman Login</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
