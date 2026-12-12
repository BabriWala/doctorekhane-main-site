import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { doctorMetadata } from '@/lib/doctor-seo.mjs';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const backend = process.env.NEXT_PUBLIC_BACKEND_URL || `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4002'}/api`;
  const preference = (await cookies()).get('doctor-ekhane-language')?.value;
  const catalogRequest = fetch(backend.replace(/\/$/, '') + '/translations/catalog', { next: { revalidate: 60 }, signal: AbortSignal.timeout(3500) })
    .then(r => r.ok ? r.json() : null).catch(() => null);
  let response;
  try {
    response = await fetch(`${backend.replace(/\/$/, '')}/doctor/${encodeURIComponent(slug)}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
  } catch {
    return { title: 'Doctor profile | Doctor Ekhane', description: 'View doctor details, chamber addresses and appointment information on Doctor Ekhane.' };
  }
  if (response.status === 404) notFound();
  if (!response.ok) return { title: 'Doctor profile | Doctor Ekhane' };
  const result = await response.json();
  const catalog = await catalogRequest;
  const language = preference || catalog?.defaultLanguage || 'bn';
  const normalize = value => value.trim().replace(/\s+/g, ' ');
  const entries = new Map((catalog?.entries || []).map(entry => [normalize(entry.source), entry]));
  const local = value => catalog?.enabled ? entries.get(normalize(value))?.[language] || value : value;
  return doctorMetadata(result.data || result, slug, process.env.NEXT_PUBLIC_API_URL || 'https://server.doctorekhane.com', language, local);
}

export default function DoctorLayout({ children }) { return children; }
