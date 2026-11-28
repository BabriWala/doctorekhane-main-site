"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import RequestTracker from "@/components/RequestTracker";
export default function Page(){
  const { t: _t, locale: _locale } = useInterfaceLanguage();
return <RequestTracker title={_t("অ্যাপয়েন্টমেন্ট ট্র্যাক করুন")} endpoint="/appointments/track" numberLabel="অ্যাপয়েন্টমেন্ট নম্বর" numberKey="appointmentNumber" phoneKey="phone"/>;}
