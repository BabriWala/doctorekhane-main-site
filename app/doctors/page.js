"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useEffect, useState } from "react";
import VerifiedBadge from "@/components/VerifiedBadge";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Award, Filter, Loader2, MapPin, Search, Star, Video } from "lucide-react";
import api, { IMAGE_BASE_URL } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PaginationBar from "@/components/PaginationBar";
import DoctorActions from "@/components/DoctorActions";

const ALL = "all";
const nameOf = (d) => [d?.personalDetails?.firstName, d?.personalDetails?.middleName, d?.personalDetails?.lastName].filter(Boolean).join(" ");
const imageUrl = (path) => path ? (path.startsWith("http") ? path : `${IMAGE_BASE_URL}${path}`) : "";

export default function DoctorDirectoryPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const router = useRouter();
  const searchParams = useSearchParams();
  const querySearch = searchParams.get("search") || "";
  const querySpecialty = searchParams.get("specialization") || ALL;
  const initial = { search: "", specialization: ALL, city: ALL, district: ALL, gender: ALL, minExperience: "", telemedicine: false, sort: "order" };
  const [filters, setFilters] = useState({ ...initial, search: querySearch, specialization: querySpecialty });
  const [options, setOptions] = useState({ departments: [], specializations: [], cities: [] });
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    setFilters((current) => ({ ...current, search: querySearch, specialization: querySpecialty }));
    setPage(1);
  }, [querySearch, querySpecialty]);
  useEffect(() => { api.get("/doctor/filter-options").then(({ data }) => setOptions(data.data || {})).catch(() => {}); }, []);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true); setError("");
        const params = { page, limit: 12, sort: filters.sort };
        for (const key of ["search", "minExperience"]) if (filters[key]) params[key] = filters[key];
        for (const key of ["specialization", "city", "district", "gender"]) if (filters[key] !== ALL) params[key] = filters[key];
        if (filters.telemedicine) params.telemedicine = true;
        const { data } = await api.get("/doctor", { params });
        if (!active) return;
        setDoctors(data.data || []);
        setPagination({ currentPage: data.currentPage || 1, totalPages: data.totalPages || 1, totalItems: data.totalItems || 0 });
      } catch (e) { if (!active) return; setDoctors([]); setError(e.response?.data?.message || "ডাক্তার তালিকা লোড করা যায়নি।"); }
      finally { if (active) setLoading(false); }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, page]);

  const update = (key, value) => { setFilters((old) => ({ ...old, [key]: value })); setPage(1); };
  const specialties = [...new Set([...(options.specializations || []), ...(options.departments || []), ...(options.fields || []), ...(options.specialtyCounts || []).map(item => item.name), ...(filters.specialization !== ALL ? [filters.specialization] : [])])];
  const filterPanel = <div className="space-y-4">
    <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder={_t("ডাক্তারের নাম বা বিভাগ")} value={filters.search} onChange={(e) => update("search", e.target.value)} /></div>
    <select className="h-10 w-full rounded-md border bg-white px-3" value={filters.specialization} onChange={(e) => update("specialization", e.target.value)}><option value={ALL}>{_t("সব বিশেষত্ব")}</option>{specialties.map((x) => <option key={x} value={x}>{_t(x)}</option>)}</select>
    <select className="h-10 w-full rounded-md border bg-white px-3" value={filters.city} onChange={(e) => update("city", e.target.value)}><option value={ALL}>{_t("সব শহর")}</option>{(options.cities || []).map((x) => <option key={x} value={x}>{_t(x)}</option>)}</select>
    <select className="h-10 w-full rounded-md border bg-white px-3" value={filters.gender} onChange={(e) => update("gender", e.target.value)}><option value={ALL}>{_t("সব লিঙ্গ")}</option><option value="Male">{_t("পুরুষ")}</option><option value="Female">{_t("মহিলা")}</option><option value="Other">{_t("অন্যান্য")}</option></select>
    <select aria-label={_t("জেলা")} className="h-10 w-full rounded-md border bg-white px-3" value={filters.district} onChange={e => update("district", e.target.value)}><option value={ALL}>{_t("সব জেলা")}</option>{(options.districts || []).map(district => <option key={district} value={district}>{_t(district)}</option>)}</select>
    <Input type="number" min="0" placeholder={_t("ন্যূনতম অভিজ্ঞতা (বছর)")} value={filters.minExperience} onChange={(e) => update("minExperience", e.target.value)} />
    <label className="flex items-center gap-2 rounded-md border p-3 text-sm"><input type="checkbox" checked={filters.telemedicine} onChange={(e) => update("telemedicine", e.target.checked)} />  {_t("ভিডিও পরামর্শ আছে")}</label>
    <select className="h-10 w-full rounded-md border bg-white px-3" value={filters.sort} onChange={(e) => update("sort", e.target.value)}><option value="order">{_t("নির্ধারিত ক্রম")}</option><option value="rating">{_t("সেরা রেটিং")}</option><option value="experience">{_t("অভিজ্ঞতা")}</option><option value="feeLow">{_t("কম ফি")}</option><option value="feeHigh">{_t("বেশি ফি")}</option><option value="newest">{_t("নতুন")}</option></select>
    <Button variant="outline" className="w-full" onClick={() => { setFilters(initial); setPage(1); }}>{_t("ফিল্টার মুছুন")}</Button>
  </div>;

  return <main className="min-h-screen bg-sky-50/60 px-4 py-10 font-hind-siliguri"><div className="mx-auto max-w-6xl">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold text-sky-950 md:text-4xl">{_t("আপনার ডাক্তার খুঁজুন")}</h1><p className="mt-2 text-slate-600">{_t("প্রোফাইল, চেম্বার সময়, ফি ও রোগীর রিভিউ দেখুন।")}</p></div><Button variant="outline" className="lg:hidden" onClick={() => setMobileFilters(!mobileFilters)}><Filter className="mr-2 h-4 w-4" />{_t("ফিল্টার")}</Button></div>
    {mobileFilters && <Card className="mb-5 lg:hidden"><CardContent className="pt-6">{_t(filterPanel)}</CardContent></Card>}
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]"><aside className="hidden lg:block"><Card className="sticky top-20"><CardContent className="pt-6">{_t(filterPanel)}</CardContent></Card></aside><section>
      <p className="mb-4 text-sm text-slate-600">{_t(pagination.totalItems)}  {_t("জন ডাক্তার পাওয়া গেছে")}</p>
      {loading ? <div className="flex min-h-72 items-center justify-center"><Loader2 className="h-9 w-9 animate-spin text-sky-600" /></div> : error ? <Card><CardContent className="py-12 text-center text-red-600">{_t(error)}</CardContent></Card> : !doctors.length ? <Card><CardContent className="py-12 text-center">{_t("এই ফিল্টারে কোনো সক্রিয় ডাক্তার পাওয়া যায়নি।")}</CardContent></Card> : <div className="grid gap-4 md:grid-cols-2">{doctors.map((doctor) => {
        const hrefId = doctor.slug || doctor.id || doctor._id; const fields = doctor.specialization?.map((x) => x.field).filter(Boolean) || [];
        return <Card key={doctor.id || doctor._id} className="relative cursor-pointer overflow-hidden border border-sky-300 transition hover:shadow-lg" onClick={(event) => { if (!event.target.closest("a,button,input,select,textarea,[role=button]")) router.push(`/doctor/${hrefId}`); }}><CardContent className="p-4 pt-3"><div className="absolute right-3 top-3 z-10"><DoctorActions doctor={doctor}/></div><div className="flex min-w-0 gap-3 pr-12"><Avatar className="h-16 w-16 shrink-0"><AvatarImage src={imageUrl(doctor.personalDetails?.profilePicture)} className="object-cover" /><AvatarFallback>{_t(nameOf(doctor).slice(0, 2))}</AvatarFallback></Avatar><div className="min-w-0 flex-1"><Link href={`/doctor/${hrefId}`} title={_t(nameOf(doctor))} className="doctor-name-link block whitespace-normal [overflow-wrap:anywhere] text-lg font-bold text-sky-950 hover:text-sky-700">{_t(nameOf(doctor))}<VerifiedBadge doctor={doctor} /></Link>{doctor.professional?.allDegrees?.trim() && <p className="mt-1 text-sm leading-snug text-sky-700 whitespace-pre-wrap [overflow-wrap:anywhere]">{_t(doctor.professional.allDegrees)}</p>}<p className="mt-1 text-sm leading-snug text-sky-700">{_t([doctor.professional?.position || "Medical professional", fields.join(", ")].filter(Boolean).join(" || "))}</p></div></div><div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600"><span className="flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{_t(doctor.ratingAverage || 0)} ({_t(doctor.reviewCount || 0)})</span><span className="flex items-center gap-1"><Award className="h-4 w-4" />{_t(doctor.personalDetails?.totalExperience || 0)}{_t("+ বছর")}</span><span className="flex min-w-0 items-center gap-1 truncate"><MapPin className="h-4 w-4 shrink-0" />{_t(doctor.chambers?.[0]?.address?.city || "অনলাইন")}</span><span className="flex items-center gap-1"><Video className="h-4 w-4" />{_t("৳")}{_t(doctor.professional?.consultationFeeNew ?? "—")}</span></div><div className="mt-3 flex gap-2"><Button asChild variant="outline" className="flex-1"><Link href={`/doctor/${hrefId}`}>{_t("প্রোফাইল")}</Link></Button>{doctor.personalDetails?.phone?<Button asChild className="flex-1 bg-emerald-600 hover:bg-emerald-700"><a href={`tel:${doctor.personalDetails.phone}`}>{_t("Call Now")}</a></Button>:<Button disabled className="flex-1">{_t("Call Now")}</Button>}</div></CardContent></Card>;
      })}</div>}
      <div className="mt-8"><PaginationBar pagination={pagination} page={page} onPageChange={setPage} /></div>
    </section></div>
  </div></main>;
}
