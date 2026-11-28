"use client";
import { LanguageProvider } from "@/lib/localization/language";
import { AuthProvider } from "@/lib/auth";
export default function ClientProviders({ children }) { return <LanguageProvider><AuthProvider>{children}</AuthProvider></LanguageProvider>; }
