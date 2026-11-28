"use client";

import { useLanguage as useInterfaceLanguage, getLocale } from "@/lib/localization/language";
import BlogContent from "@/components/BlogContent";
import MediaImage from "@/components/MediaImage";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, Eye, Loader2, UserRound } from "lucide-react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ArticlePage({ params }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const router = useRouter();
  const [findingDoctor, setFindingDoctor] = useState(false);
  const [doctorError, setDoctorError] = useState("");
  const { slug } = use(params); const [post, setPost] = useState(null); const [related, setRelated] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { api.get(`/blogs/${slug}`).then(async ({ data }) => { const article = data.data; setPost(article); const response = await api.get("/blogs", { params: { category: article.category, limit: 4 } }); setRelated((response.data.data || []).filter((item) => item.slug !== article.slug).slice(0, 3)); }).catch((e) => setError(e.response?.data?.message || "আর্টিকেল পাওয়া যায়নি।")).finally(() => setLoading(false)); }, [slug]);
  const findDoctor = async () => {
    if (findingDoctor) return;
    setFindingDoctor(true);
    setDoctorError("");
    try {
      const category = post?.category?.trim();
      if (!category) { router.push("/doctors"); return; }
      const { data } = await api.get("/doctor", { params: { specialization: category, page: 1, limit: 1 } });
      router.push(data.data?.length ? "/doctors?specialization=" + encodeURIComponent(category) : "/doctors");
    } catch {
      setDoctorError("ডাক্তার তালিকা লোড করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setFindingDoctor(false);
    }
  };
  if (loading) return <main className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-sky-600" /></main>;
  if (error || !post) return <main className="min-h-[60vh] px-4 py-20 text-center"><h1 className="text-2xl font-bold">{_t(error)}</h1><Button asChild className="mt-5"><Link href="/blog">{_t("সব আর্টিকেল")}</Link></Button></main>;
  return <main className="min-h-screen bg-white">
    <article className="mx-auto max-w-3xl px-4 py-12"><Button asChild variant="ghost" className="mb-6"><Link href="/blog"><ArrowLeft className="mr-2 h-4 w-4" />{_t("ব্লগে ফিরুন")}</Link></Button><Badge>{_t(post.category)}</Badge><h1 className="mt-4 text-3xl font-bold leading-tight text-sky-950 md:text-5xl">{_t(post.title)}</h1><p className="mt-5 text-lg leading-8 text-slate-600">{_t(post.summary)}</p>
      <div className="mt-6 flex flex-wrap gap-5 border-y py-4 text-sm text-slate-500"><span className="flex gap-2"><UserRound className="h-4 w-4" />{post.authorName?.trim().toLowerCase() === "doctor ekhane medical team" ? <Link href="/doctors" className="underline underline-offset-2">{_t(post.authorName)}</Link> : post.authorName}</span><span className="flex gap-2"><CalendarDays className="h-4 w-4" />{_t(new Date(post.publishedAt || post.createdAt).toLocaleDateString(getLocale()))}</span><span className="flex gap-2"><Eye className="h-4 w-4" />{_t(post.views || 0)}  {_t("বার পড়া হয়েছে")}</span></div>
      <MediaImage src={post.thumbnail} alt={_t(post.title)} className="mt-8 max-h-[440px] w-full rounded-2xl object-cover" /><BlogContent content={post.content} />{post.tags?.length > 0 && <div className="mt-10 flex flex-wrap gap-2">{post.tags.map((tag) => <Badge key={tag} variant="outline">#{_t(tag)}</Badge>)}</div>}
      <section className="mt-10 rounded-2xl border border-sky-200 bg-sky-50 p-6 text-center"><h2 className="text-xl font-bold text-sky-950">{_t("এই রোগের ডাক্তার পরামর্শ নিন")}</h2><p className="mt-2 text-sm text-slate-600">{_t("আপনার উপসর্গ অনুযায়ী বিশেষজ্ঞ ডাক্তার খুঁজুন এবং পরামর্শের অনুরোধ পাঠান।")}</p><Button className="mt-4 bg-sky-700" onClick={findDoctor} disabled={findingDoctor}>{findingDoctor && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{_t("ডাক্তার খুঁজুন")}</Button>{doctorError && <p role="alert" className="mt-3 text-sm text-red-600">{_t(doctorError)}</p>}</section>
    </article>
    {related.length > 0 && <section className="border-t bg-sky-50 px-4 py-12"><div className="mx-auto max-w-5xl"><div className="flex items-center justify-between"><h2 className="text-2xl font-bold text-sky-950">{_t("সম্পর্কিত আর্টিকেল")}</h2><Button asChild variant="outline"><Link href={`/blog?category=${encodeURIComponent(post.category)}`}>{_t("সব দেখুন")}</Link></Button></div><div className="mt-6 grid gap-5 md:grid-cols-3">{related.map((item) => <Card key={item._id}><CardContent className="p-5"><Badge variant="secondary">{_t(item.category)}</Badge><Link href={`/blog/${item.slug}`} className="mt-3 block text-lg font-bold text-sky-950 hover:text-sky-700">{_t(item.title)}</Link><p className="mt-2 line-clamp-3 text-sm text-slate-600">{_t(item.summary)}</p><Button asChild variant="link" className="mt-2 px-0"><Link href={`/blog/${item.slug}`}>{_t("পড়ুন")}</Link></Button></CardContent></Card>)}</div></div></section>}
  </main>;
}
