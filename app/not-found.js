"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function NotFound() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <span className="text-4xl font-bold text-sky-500">{_t("৪০৪")}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-2xl font-bold text-sky-800 mb-4"
            >
              {_t("পৃষ্ঠাটি খুঁজে পাওয়া যায়নি")}</motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-sky-600 mb-8"
            >
              {_t("দুঃখিত, আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি পাওয়া যায়নি। এটি সরানো, মুছে ফেলা বা অস্থায়ীভাবে অনুপলব্ধ হতে পারে।")}</motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="space-y-3"
            >
              <Link href="/">
                <Button className="w-full bg-sky-500 hover:bg-sky-600">
                  <Home className="w-4 h-4 mr-2" />
                  {_t("হোমে ফিরে যান")}</Button>
              </Link>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {_t("পূর্ববর্তী পৃষ্ঠায় ফিরুন")}</Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
