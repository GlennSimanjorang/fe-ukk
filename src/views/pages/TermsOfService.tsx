import { Link } from 'react-router';
import { JSX } from 'react';
import { Button } from 'src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'src/components/ui/card';

function TermsOfService(): JSX.Element {
  return (
    <div className="min-h-screen bg-lightprimary dark:bg-darkprimary px-4 py-10">
      <div className="mx-auto w-full max-w-4xl">
        <Card className="border-ld">
          <CardHeader className="space-y-2">
            <CardTitle>Syarat &amp; Ketentuan Parkirwok</CardTitle>
            <CardDescription>Terakhir diperbarui: 20 April 2026</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 text-sm leading-7 text-ld">
            <p>
              Selamat datang di Parkirwok, aplikasi manajemen parkir. Dokumen
              Syarat &amp; Ketentuan ini mengatur hak, kewajiban, serta batasan
              penggunaan layanan Parkirwok. Dengan mengakses atau menggunakan
              layanan Parkirwok, Anda menyatakan telah membaca, memahami, dan
              menyetujui seluruh ketentuan berikut.
            </p>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">1. Penerimaan Syarat</h2>
              <p>
                Penggunaan Parkirwok oleh pengguna, operator, maupun pihak yang
                mewakili institusi pengelola parkir dianggap sebagai persetujuan
                atas Syarat &amp; Ketentuan ini. Jika Anda tidak setuju dengan
                ketentuan ini, Anda wajib menghentikan penggunaan layanan.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">2. Penggunaan Layanan</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Parkirwok digunakan untuk mendukung operasional manajemen
                  parkir, termasuk pengelolaan zona, gerbang, transaksi, dan
                  pelaporan.
                </li>
                <li>
                  Pengguna wajib menggunakan layanan sesuai hukum yang berlaku
                  dan prosedur operasional internal masing-masing organisasi.
                </li>
                <li>
                  Ketersediaan fitur dapat berubah dari waktu ke waktu untuk
                  kebutuhan pengembangan, pemeliharaan, atau keamanan layanan.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">3. Akun Pengguna</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Pengguna bertanggung jawab menjaga kerahasiaan kredensial akun
                  dan aktivitas yang terjadi di dalam akunnya.
                </li>
                <li>
                  Informasi akun harus akurat, benar, dan diperbarui jika terjadi
                  perubahan data.
                </li>
                <li>
                  Parkirwok berhak menangguhkan akses akun jika ditemukan
                  indikasi penyalahgunaan, pelanggaran keamanan, atau pelanggaran
                  terhadap ketentuan ini.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">4. Pembayaran Parkir</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Perhitungan tarif parkir mengikuti konfigurasi tarif yang
                  ditetapkan oleh pengelola parkir pada sistem.
                </li>
                <li>
                  Bukti transaksi, status pembayaran, dan riwayat operasional
                  tersimpan sebagai bagian dari catatan layanan.
                </li>
                <li>
                  Apabila terjadi gangguan jaringan atau integrasi pembayaran,
                  proses penyelesaian transaksi dapat dilakukan sesuai prosedur
                  operasional yang berlaku pada pengelola parkir.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">5. Larangan Penggunaan</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Dilarang menggunakan Parkirwok untuk kegiatan melanggar hukum.
                </li>
                <li>
                  Dilarang mencoba mengakses sistem tanpa izin, memodifikasi,
                  merusak, atau mengganggu infrastruktur dan data layanan.
                </li>
                <li>
                  Dilarang menggunakan layanan untuk penyalahgunaan data,
                  penipuan, manipulasi transaksi, atau tindakan merugikan pihak
                  lain.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">6. Penghentian Layanan</h2>
              <p>
                Parkirwok dapat menangguhkan sementara atau menghentikan sebagian
                maupun seluruh layanan dalam kondisi tertentu, termasuk
                pemeliharaan sistem, gangguan keamanan, pelanggaran ketentuan,
                atau keadaan kahar. Kami akan berupaya memberikan pemberitahuan
                yang wajar apabila memungkinkan.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold">7. Kontak</h2>
              <p>
                Untuk pertanyaan terkait Syarat &amp; Ketentuan Parkirwok, Anda
                dapat menghubungi kami melalui email:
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

export default TermsOfService;
