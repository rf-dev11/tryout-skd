import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import DialogHost from '@/components/DialogHost';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap', adjustFontFallback: false });

export const metadata = {
  title: 'OneShoot ASN, simulasi CAT SKD CPNS 110 soal dalam 100 menit',
  description: 'Latih 110 soal TWK, TIU, dan TKP dengan timer server, pembahasan per soal, analisis subtopik, dan ranking per instansi tujuan.',
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#fbf9f4' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable}`}>
      <body className="bg-paper text-ink antialiased">
        {children}
        <DialogHost />
      </body>
    </html>
  );
}
