const clean = value => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

export function profileHeadline(doctor, language = 'en', translate = value => value) {
  const details = doctor.personalDetails || {};
  const local = value => {
    const translated = translate(value);
    return !translated || ['অনুবাদ প্রস্তুত হচ্ছে', 'Translation pending'].includes(translated) ? value : translated;
  };
  const raw = [details.firstName, details.middleName, details.lastName].map(clean).filter(Boolean).join(' ');
  const name = local(raw) || (language === 'bn' ? 'ডাক্তার' : 'Doctor');
  const fields = [...new Set((doctor.specialization || []).map(item => clean(item.field)).filter(Boolean))];
  const fallback = clean(doctor.professional?.field) || clean(doctor.professional?.department);
  const city = local((doctor.chambers || []).map(c => clean(c.address?.city)).find(Boolean) || '');
  const roles = (fields.length ? fields : [fallback]).filter(Boolean).map(local);
  const bn = language === 'bn' && /[ঀ-৿]/.test(roles[0] || name);
  const specialty = roles.slice(0,2).join(bn ? ' ও ' : ' & ');
  const role = !specialty || /specialist|surgeon|physician|ologist|dentist|বিশেষজ্ঞ|সার্জন|চিকিৎসক/i.test(specialty) ? specialty : specialty + (bn ? ' বিশেষজ্ঞ' : ' Specialist');
  const subtitle = role + (city ? (role && !bn ? ' in ' : role ? ', ' : '') + city : '');
  return { name, subtitle, headline: name + (subtitle ? ' – ' + subtitle : ''), extra: roles.slice(2) };
}

export function doctorMetadata(doctor, slug, imageBase, language = 'en', translate) {
  const details = doctor.personalDetails || {};
  const { name, headline } = profileHeadline(doctor, language, translate);
  const title = headline;
  const description = language === 'bn' && /[ঀ-৿]/.test(headline)
    ? headline + '। চেম্বারের ঠিকানা, রোগী দেখার সময় ও ফি জানুন এবং অ্যাপয়েন্টমেন্ট নিন।'
    : headline + '. Find chamber addresses, visiting hours and consultation fees. Request an appointment on Doctor Ekhane.';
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
