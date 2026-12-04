"use client";
import { BadgeCheck } from "lucide-react";
import { useLanguage } from "@/lib/localization/language";
export default function VerifiedBadge({ doctor }) {
  const { t } = useLanguage();
  if (doctor?.professional?.verified !== true) return null;
  return <span className="ml-1 inline-flex align-middle" title={t("Verified by admin")}><BadgeCheck className="h-5 w-5 fill-sky-600 text-white" aria-label={t("Verified by admin")} role="img" /></span>;
}
