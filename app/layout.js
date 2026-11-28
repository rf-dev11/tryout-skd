import { Lora, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import DialogHost from '@/components/DialogHost';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Lora({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });

export const metadata = {
  title: 'OneShoot ASN, latihan SKD CPNS dengan pola ujian sebenarnya',
  description: 'OneShoot ASN, tryout SKD CPNS online: 110 soal dalam 100 menit, pembahasan di setiap soal, analisis per topik, dan ranking per instansi.',
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#faf8f3' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body className="bg-paper text-ink antialiased">
        {children}
        <DialogHost />
      </body>
    </html>
  );
}
