const clean = value => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

export function doctorMetadata(doctor, slug, imageBase) {
  const details = doctor.personalDetails || {};
  const name = [details.firstName, details.middleName, details.lastName].map(clean).filter(Boolean).join(' ') || 'Doctor';
  const specialties = [...new Set((doctor.specialization || []).map(item => clean(item.field)).filter(Boolean))];
  const specialty = specialties.slice(0, 2).join(' & ') || clean(doctor.professional?.field) || clean(doctor.professional?.department);
  const role = specialty ? (/specialist|surgeon|বিশেষজ্ঞ|সার্জন/i.test(specialty) ? specialty : `${specialty} Specialist`) : 'Doctor';
  const city = (doctor.chambers || []).map(chamber => clean(chamber.address?.city)).find(Boolean);
  const headline = `${name} – ${role}${city ? ` in ${city}` : ''}`;
  const title = `${headline} | Doctor Ekhane`;
  const description = `${headline}. Find chamber addresses, visiting hours and consultation fees. Request an appointment on Doctor Ekhane.`;
  const url = `https://doctorekhane.com/doctor/${encodeURIComponent(doctor.slug || slug)}`;
  let image;
  try {
    const candidate = details.profilePicture && new URL(details.profilePicture, imageBase);
    if (candidate && ['https:', 'http:'].includes(candidate.protocol)) image = candidate.href;
  } catch { /* Profiles without a usable photo still have complete text metadata. */ }
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url, siteName: 'Doctor Ekhane', ...(image ? { images: [{ url: image, alt: name }] } : {}) },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description, ...(image ? { images: [image] } : {}) },
  };
}
