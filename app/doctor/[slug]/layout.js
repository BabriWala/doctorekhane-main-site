import { notFound } from 'next/navigation';
import { doctorMetadata } from '@/lib/doctor-seo.mjs';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const backend = process.env.NEXT_PUBLIC_BACKEND_URL || `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4002'}/api`;
  let response;
  try {
    response = await fetch(`${backend.replace(/\/$/, '')}/doctor/${encodeURIComponent(slug)}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
  } catch {
    return { title: 'Doctor profile | Doctor Ekhane', description: 'View doctor details, chamber addresses and appointment information on Doctor Ekhane.' };
  }
  if (response.status === 404) notFound();
  if (!response.ok) return { title: 'Doctor profile | Doctor Ekhane' };
  const result = await response.json();
  return doctorMetadata(result.data || result, slug, process.env.NEXT_PUBLIC_API_URL || 'https://server.doctorekhane.com');
}

export default function DoctorLayout({ children }) { return children; }
