"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import RequestTracker from "@/components/RequestTracker";
export default function Page(){
  const { t: _t, locale: _locale } = useInterfaceLanguage();
return <RequestTracker title={_t("অ্যাম্বুলেন্স অনুরোধ ট্র্যাক করুন")} endpoint="/ambulance-requests/track" numberLabel="অনুরোধ নম্বর" numberKey="requestNumber" phoneKey="contactNumber"/>;}
