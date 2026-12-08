import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BandBridge IELTS | Exam Portal',
  description: 'IELTS Academic mock examinations and performance feedback by BandBridge IELTS.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
