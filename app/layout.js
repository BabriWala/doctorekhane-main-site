import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DoctorBottomNav, { MobileNavigationProvider } from "@/components/DoctorBottomNav";
import ClientProviders from "./client-providers";

export const metadata = {
  title: "Best Doctors, Hospitals & Ambulance in Khulna | Doctor Ekhane",
  description: "Find the best specialist doctors, hospitals, emergency ambulance & blood donors in Khulna. Get chamber addresses, visiting hours & serials on Doctor Ekhane.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className="font-sans pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <ClientProviders>
          <MobileNavigationProvider>
          <Header />
          {children}
          <Footer />
          <DoctorBottomNav />
          </MobileNavigationProvider>
        </ClientProviders>
      </body>
    </html>
  );
}
