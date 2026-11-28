"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useEffect, useState } from "react";
import DateSelect, { readableDate, todayISO } from "@/components/DateSelect";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Droplets,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import api, { IMAGE_BASE_URL } from "@/lib/api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export default function BloodDonors() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [donors, setDonors] = useState([]);
  const [sort, setSort] = useState("recent");
  const [locations, setLocations] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [message, setMessage] = useState("");
  const [filters, setFilters] = useState({
    bloodGroup: "",
    location: "",
    availability: "",
    gender: "",
    dob: "",
    email: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [bloodRequestForm, setBloodRequestForm] = useState({
    patientName: "",
    bloodGroup: "",
    hospital: "", district: "",
    requiredDate: "",
    contactNumber: "",
    urgency: "",
  });
  const [donorRegistrationForm, setDonorRegistrationForm] = useState({
    name: "", district: "", city: "", street: "", address: "", postalCode: "",
    bloodGroup: "",
    location: "",
    contactNumber: "",
    availability: "",
    gender: "", dob: "", email: "", healthConfirm: false,
  });

  useEffect(() => {
    setLoading(true);
    api.get("/blood-donor", { params: { page, limit: 12, isActive: true, sort, availability: filters.availability || undefined, bloodGroup: filters.bloodGroup || undefined, address: filters.location || undefined, search: searchTerm || undefined } }).then(({ data }) => {
      setDonors((data.donors || []).map((item) => ({
        id: item._id,
        name: [item.basicInfo?.firstName, item.basicInfo?.middleName, item.basicInfo?.lastName].filter(Boolean).join(" "),
        bloodGroup: item.basicInfo?.bloodGroup || "",
        location: [item.address?.address, item.address?.street, item.address?.city, item.address?.district || item.address?.state].filter(Boolean).join(", "),
        lastDonation: item.donationInfo?.lastDonationDate ? readableDate(item.donationInfo.lastDonationDate) : "Not recorded",
        phone: item.contact?.phone || "",
        availability: item.donationInfo?.availableFrom && new Date(item.donationInfo.availableFrom) > new Date() ? readableDate(item.donationInfo.availableFrom) + " থেকে" : "এখনই",
        totalDonations: item.donationInfo?.totalDonations || 0,
        image: item.basicInfo?.profilePicture ? `${IMAGE_BASE_URL}${item.basicInfo.profilePicture}` : "",
      })));
      setPagination(data.pagination); setLocations(data.filters?.locations || []);
    }).catch(() => setMessage("রক্তদাতার তথ্য লোড করা যায়নি")).finally(() => setLoading(false));
  }, [page, filters.bloodGroup, filters.location, filters.availability, sort, searchTerm, refreshTick]);

  useEffect(() => { const timer = setInterval(() => setRefreshTick((value) => value + 1), 30000); return () => clearInterval(timer); }, []);

  const filteredDonors = donors;

  const handleBloodRequest = async (e) => {
    e.preventDefault();
    setMessage("");
    try { const { data } = await api.post("/blood-requests", bloodRequestForm); setMessage(_t("রক্তের অনুরোধ পাঠানো হয়েছে। রেফারেন্স: {{p0}}", {p0: (data.data.requestNumber)})); setBloodRequestForm({ patientName: "", bloodGroup: "", hospital: "", district: "", requiredDate: "", contactNumber: "", urgency: "" }); } catch (error) { setMessage(error.response?.data?.message || "অনুরোধ পাঠানো যায়নি"); }
  };

  const handleDonorRegistration = async (e) => {
    e.preventDefault();
    if (!donorRegistrationForm.healthConfirm) {
      setMessage("অনুগ্রহ করে স্বাস্থ্য নিশ্চিতকরণ চেকবক্স টিক করুন");
      return;
    }
    try { await api.post("/blood-donor/register", donorRegistrationForm); setMessage("নিবন্ধন পাঠানো হয়েছে। অ্যাডমিন অনুমোদনের পরে তালিকায় দেখা যাবে।"); setDonorRegistrationForm({ name: "", district: "", city: "", street: "", address: "", postalCode: "", bloodGroup: "", location: "", contactNumber: "", availability: "", gender: "", dob: "", email: "", healthConfirm: false }); } catch (error) { setMessage(error.response?.data?.message || "নিবন্ধন পাঠানো যায়নি"); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-sky-800">
                {_t("রক্তদাতা তালিকা")}</h1>
              <p className="text-sky-600 mt-2">
                {_t("জরুরি মুহূর্তে সাহায্যের জন্য রক্তদাতা খুঁজুন বা নিবন্ধন করুন")}</p>
            </div>
            <nav className="text-sm text-sky-600">
              <span>{_t("হোম")}</span> <span className="mx-2">{_t("&gt;")}</span>{_t(" ")}
              <span className="text-sky-800">{_t("রক্তদাতা")}</span>
            </nav>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {message && <p role="status" className="mb-4 rounded-md bg-white p-3 text-center text-sky-800 shadow-sm">{_t(message)}</p>}
        <Tabs defaultValue="search" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="search" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              {_t("রক্তদাতা খুঁজুন")}</TabsTrigger>
            <TabsTrigger value="request" className="flex items-center gap-2">
              <Droplets className="h-4 w-4" />
              {_t("রক্ত অনুরোধ করুন")}</TabsTrigger>
            <TabsTrigger value="register" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              {_t("রক্তদাতা নিবন্ধন")}</TabsTrigger>
          </TabsList>

          {/* Search Tab */}
          <TabsContent value="search" className="space-y-6">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Filters Sidebar */}
              <div className="lg:w-80">
                <Card className="bg-white shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-sky-800 flex items-center gap-2">
                      <Filter className="h-5 w-5" />
                      {_t("ফিল্টার")}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label
                        htmlFor="search"
                        className="text-sky-700 font-medium"
                      >
                        {_t("নাম বা এলাকা খুঁজুন")}</Label>
                      <Input
                        id="search"
                        placeholder={_t("নাম বা এলাকা লিখুন...")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label className="text-sky-700 font-medium">
                        {_t("রক্তের গ্রুপ")}</Label>
                      <Select
                        value={filters.bloodGroup}
                        onValueChange={(value) => { setFilters({ ...filters, bloodGroup: value === "all" ? "" : value }); setPage(1); }}
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder={_t("রক্তের গ্রুপ নির্বাচন করুন")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{_t("সব গ্রুপ")}</SelectItem>
                          {bloodGroups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {_t(group)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sky-700 font-medium">
                        {_t("এলাকা / শহর")}</Label>
                      <Select
                        value={filters.location}
                        onValueChange={(value) => { setFilters({ ...filters, location: value === "all" ? "" : value }); setPage(1); }}
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder={_t("এলাকা নির্বাচন করুন")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{_t("সব এলাকা")}</SelectItem>
                          {locations.map((location) => (
                            <SelectItem key={location} value={location}>
                              {_t(location)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sky-700 font-medium">
                        {_t("উপলব্ধতা")}</Label>
                      <Select
                        value={filters.availability}
                        onValueChange={(value) =>
                          { setFilters({ ...filters, availability: value === "all" ? "" : value }); setPage(1); }
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder={_t("উপলব্ধতা নির্বাচন করুন")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{_t("সব")}</SelectItem>
                          <SelectItem value="now">{_t("এখনই")}</SelectItem>
                          <SelectItem value="7days">{_t("৭ দিনের মধ্যে")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      className="w-full bg-sky-600 hover:bg-sky-700"
                      onClick={() => {
                        // Apply filters (already applied through state)
                      }}
                    >
                      {_t("ফিল্টার করুন")}</Button>

                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={() => {
                        setFilters({
                          bloodGroup: "",
                          location: "",
                          availability: "",
                        });
                        setSearchTerm("");
                      }}
                    >
                      {_t("রিসেট করুন")}</Button>
                  </CardContent>
                </Card>

                {/* Mobile Filter Sheet */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      className="lg:hidden w-full mb-4 bg-transparent"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      {_t("ফিল্টার")}</Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <SheetHeader>
                      <SheetTitle>{_t("ফিল্টার")}</SheetTitle>
                      <SheetDescription>
                        {_t("আপনার পছন্দ অনুযায়ী রক্তদাতা খুঁজুন")}</SheetDescription>
                    </SheetHeader>
                    {/* Same filter content as desktop */}
                  </SheetContent>
                </Sheet>
              </div>

              {/* Donors Grid */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                  <p className="text-sky-700">
                    <span className="font-medium">{_t(pagination.totalItems)}</span>{_t(" ")}
                    {_t("জন রক্তদাতা পাওয়া গেছে")}</p>
                  <Select value={sort} onValueChange={(value) => { setSort(value); setPage(1); }}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">{_t("সাম্প্রতিক রক্তদান")}</SelectItem>
                      <SelectItem value="donations">{_t("মোট রক্তদান")}</SelectItem>
                      <SelectItem value="location">{_t("এলাকা অনুযায়ী")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredDonors.map((donor) => (
                    <motion.div
                      key={donor.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="bg-sky-50 hover:bg-sky-100 transition-colors duration-200 shadow-lg hover:shadow-xl">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-16 w-16">
                              <AvatarImage
                                src={donor.image}
                              />
                              <AvatarFallback className="bg-sky-200 text-sky-800">
                                {_t(donor.name.charAt(0))}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h3 className="font-semibold text-sky-800 text-lg">
                                {_t(donor.location || "ঠিকানা দেওয়া হয়নি")}
                              </h3><p className="mt-1 text-sm text-sky-700">{_t(donor.name)}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge
                                  variant="secondary"
                                  className="bg-red-100 text-red-800 font-medium"
                                >
                                  {_t(donor.bloodGroup)}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className={
                                    donor.availability === "এখনই"
                                      ? "border-green-500 text-green-700"
                                      : "border-yellow-500 text-yellow-700"
                                  }
                                >
                                  {_t(donor.availability)}
                                </Badge>
                              </div>
                              <div className="space-y-1 mt-3 text-sm text-sky-600">
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {_t(donor.location)}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4" />
                                  {_t("শেষ রক্তদান:")}{_t(donor.lastDonation)}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Droplets className="h-4 w-4" />
                                  {_t("মোট দান:")}{_t(donor.totalDonations)} {_t("বার")}</div>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              className="min-h-11 min-w-0 flex-1 whitespace-normal px-3 py-2 text-sm leading-snug bg-sky-600 hover:bg-sky-700"
                              onClick={() => window.open(`tel:${donor.phone}`)}
                            >
                              <Phone className="h-4 w-4 mr-2" />
                              {_t("যোগাযোগ করুন")}</Button>
                            <Button
                              variant="outline"
                              className="min-h-11 min-w-0 flex-1 whitespace-normal bg-transparent px-3 py-2 text-sm leading-snug"
                              onClick={() =>
                                window.open(
                                  `https://wa.me/${donor.phone.replace(
                                    /[^0-9]/g,
                                    ""
                                  )}`
                                )
                              }
                            >
                              <MessageCircle className="h-4 w-4 mr-2" />
                              {_t("WhatsApp")}</Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {pagination.totalPages > 1 && <div className="mt-8 flex items-center justify-center gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>{_t("আগের পৃষ্ঠা")}</Button><span className="text-sm text-sky-700">{_t("পৃষ্ঠা")} {_t(pagination.currentPage)} / {_t(pagination.totalPages)}</span><Button variant="outline" disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)}>{_t("পরের পৃষ্ঠা")}</Button></div>}

                {!loading && filteredDonors.length === 0 && (
                  <div className="text-center py-12">
                    <Droplets className="h-16 w-16 text-sky-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-sky-700 mb-2">
                      {_t("কোনো রক্তদাতা পাওয়া যায়নি")}</h3>
                    <p className="text-sky-600">
                      {_t("অন্য ফিল্টার ব্যবহার করে আবার চেষ্টা করুন")}</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Blood Request Tab */}
          <TabsContent value="request">
            <Card className="max-w-2xl mx-auto bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="text-sky-800 flex items-center gap-2">
                  <Droplets className="h-5 w-5" />
                  {_t("রক্ত অনুরোধ করুন")}</CardTitle>
                <CardDescription>
                  {_t("জরুরি রক্তের প্রয়োজনে এই ফর্মটি পূরণ করুন")}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBloodRequest} className="space-y-4">
                  <div>
                    <Label
                      htmlFor="patientName"
                      className="text-sky-700 font-medium"
                    >
                      {_t("রোগীর নাম")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                    <Input
                      id="patientName"
                      value={bloodRequestForm.patientName}
                      onChange={(e) =>
                        setBloodRequestForm({
                          ...bloodRequestForm,
                          patientName: e.target.value,
                        })
                      }
                      placeholder={_t("রোগীর পূর্ণ নাম লিখুন")}
                      className="mt-2"
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sky-700 font-medium">
                        {_t("রক্তের গ্রুপ")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                      <Select
                        value={bloodRequestForm.bloodGroup}
                        onValueChange={(value) =>
                          setBloodRequestForm({
                            ...bloodRequestForm,
                            bloodGroup: value,
                          })
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder={_t("রক্তের গ্রুপ নির্বাচন করুন")} />
                        </SelectTrigger>
                        <SelectContent>
                          {bloodGroups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {_t(group)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label
                        htmlFor="requiredDate"
                        className="text-sky-700 font-medium"
                      >
                        {_t("প্রয়োজনীয় তারিখ")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                      <DateSelect label={_t("প্রয়োজনীয় তারিখ")} required min={todayISO()} value={bloodRequestForm.requiredDate} onChange={value => setBloodRequestForm({ ...bloodRequestForm, requiredDate: value })} />
                    </div>
                  </div>

                  <div><Label htmlFor="requestDistrict">{_t("জেলা")} <span className="text-red-600">*</span></Label><Input id="requestDistrict" required className="mt-2" value={bloodRequestForm.district} onChange={e => setBloodRequestForm({ ...bloodRequestForm, district: e.target.value })} /></div>
                  <div>
                    <Label
                      htmlFor="hospital"
                      className="text-sky-700 font-medium"
                    >
                      {_t("ঠিকানা / হাসপাতালের নাম")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                    <Input
                      id="hospital"
                      value={bloodRequestForm.hospital}
                      onChange={(e) =>
                        setBloodRequestForm({
                          ...bloodRequestForm,
                          hospital: e.target.value,
                        })
                      }
                      placeholder={_t("হাসপাতালের নাম বা ঠিকানা লিখুন")}
                      className="mt-2"
                      required
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="contactNumber"
                      className="text-sky-700 font-medium"
                    >
                      {_t("যোগাযোগ নম্বর")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                    <Input
                      id="contactNumber"
                      value={bloodRequestForm.contactNumber}
                      onChange={(e) =>
                        setBloodRequestForm({
                          ...bloodRequestForm,
                          contactNumber: e.target.value,
                        })
                      }
                      placeholder={_t("০১৭xxxxxxxx")}
                      className="mt-2"
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-sky-700 font-medium">
                      {_t("জরুরি অবস্থা")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                    <Select
                      value={bloodRequestForm.urgency}
                      onValueChange={(value) =>
                        setBloodRequestForm({
                          ...bloodRequestForm,
                          urgency: value,
                        })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder={_t("জরুরি অবস্থা নির্বাচন করুন")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">
                          {_t("অত্যন্ত জরুরি (২৪ ঘণ্টার মধ্যে)")}</SelectItem>
                        <SelectItem value="urgent">
                          {_t("জরুরি (৪৮ ঘণ্টার মধ্যে)")}</SelectItem>
                        <SelectItem value="normal">
                          {_t("সাধারণ (১ সপ্তাহের মধ্যে)")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    {_t("রক্ত চাওয়ার অনুরোধ পাঠান")}</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Donor Registration Tab */}
          <TabsContent value="register">
            <Card className="max-w-2xl mx-auto bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="text-sky-800 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {_t("রক্তদাতা নিবন্ধন")}</CardTitle>
                <CardDescription>
                  {_t("রক্তদাতা হিসেবে নিবন্ধন করুন এবং জীবন বাঁচান")}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleDonorRegistration} className="space-y-4">
                  <div>
                    <Label
                      htmlFor="donorName"
                      className="text-sky-700 font-medium"
                    >
                      {_t("নাম")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                      <Input
                      id="donorName"
                      value={donorRegistrationForm.name}
                      onChange={(e) =>
                        setDonorRegistrationForm({
                          ...donorRegistrationForm,
                          name: e.target.value,
                        })
                      }
                      placeholder={_t("আপনার পূর্ণ নাম লিখুন")}
                      className="mt-2"
                        required
                      />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div><Label htmlFor="donorDob" className="text-sky-700 font-medium">{_t("জন্মতারিখ")}<span aria-hidden="true" className="text-red-600"> *</span></Label><DateSelect label={_t("জন্মতারিখ")} required max={todayISO()} value={donorRegistrationForm.dob} onChange={value => setDonorRegistrationForm({ ...donorRegistrationForm, dob: value })} /></div>
                    <div><Label className="text-sky-700 font-medium">{_t("লিঙ্গ")}<span aria-hidden="true" className="text-red-600"> *</span></Label><Select value={donorRegistrationForm.gender} onValueChange={(value) => setDonorRegistrationForm({ ...donorRegistrationForm, gender: value })}><SelectTrigger className="mt-2"><SelectValue placeholder={_t("লিঙ্গ নির্বাচন করুন")} /></SelectTrigger><SelectContent><SelectItem value="Male">{_t("পুরুষ")}</SelectItem><SelectItem value="Female">{_t("নারী")}</SelectItem><SelectItem value="Other">{_t("অন্যান্য")}</SelectItem></SelectContent></Select></div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sky-700 font-medium">
                        {_t("রক্তের গ্রুপ")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                      <Select
                        value={donorRegistrationForm.bloodGroup}
                        onValueChange={(value) =>
                          setDonorRegistrationForm({
                            ...donorRegistrationForm,
                            bloodGroup: value,
                          })
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder={_t("রক্তের গ্রুপ নির্বাচন করুন")} />
                        </SelectTrigger>
                        <SelectContent>
                          {bloodGroups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {_t(group)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {[["district", "জেলা", true], ["city", "উপজেলা / শহর", true], ["street", "এলাকা / গ্রাম", false], ["address", "রাস্তা / বাড়ির বিবরণ", false], ["postalCode", "পোস্ট কোড", false]].map(([key, label, required]) => <div key={key}><Label htmlFor={"donor-" + key}>{_t(label)}{required && <span className="text-red-600"> *</span>}</Label><Input id={"donor-" + key} required={required} className="mt-2" value={donorRegistrationForm[key]} onChange={e => setDonorRegistrationForm({ ...donorRegistrationForm, [key]: e.target.value })} /></div>)}
                  </div>

                  <div>
                    <Label
                      htmlFor="donorContact"
                      className="text-sky-700 font-medium"
                    >
                      {_t("যোগাযোগ নম্বর")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                    <Input
                      id="donorContact"
                      value={donorRegistrationForm.contactNumber}
                      onChange={(e) =>
                        setDonorRegistrationForm({
                          ...donorRegistrationForm,
                          contactNumber: e.target.value,
                        })
                      }
                      placeholder={_t("০১৭xxxxxxxx")}
                      className="mt-2"
                      required
                    />
                  </div>

                  <div><Label htmlFor="donorEmail" className="text-sky-700 font-medium">{_t("ইমেইল (ঐচ্ছিক)")}</Label><Input id="donorEmail" type="email" className="mt-2" value={donorRegistrationForm.email} onChange={(e) => setDonorRegistrationForm({ ...donorRegistrationForm, email: e.target.value })} /></div>

                  <div>
                    <Label className="text-sky-700 font-medium">
                      {_t("উপলব্ধতার তথ্য")}</Label>
                    <Select
                      value={donorRegistrationForm.availability}
                      onValueChange={(value) =>
                        setDonorRegistrationForm({
                          ...donorRegistrationForm,
                          availability: value,
                        })
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder={_t("আপনার উপলব্ধতা নির্বাচন করুন")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="now">{_t("এখনই রক্ত দিতে পারি")}</SelectItem>
                        <SelectItem value="7days">{_t("৭ দিনের মধ্যে")}</SelectItem>
                        <SelectItem value="30days">{_t("৩০ দিনের মধ্যে")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="healthConfirm"
                      checked={donorRegistrationForm.healthConfirm}
                      onCheckedChange={(checked) =>
                        setDonorRegistrationForm({
                          ...donorRegistrationForm,
                          healthConfirm: checked,
                        })
                      }
                    />
                    <Label
                      htmlFor="healthConfirm"
                      className="text-sm text-sky-700"
                    >
                      {_t("আমি বর্তমানে রক্ত দানের জন্য সুস্থ ও যোগ্য আছি এবং গত ৩ মাসে রক্ত দান করিনি")}<span aria-hidden="true" className="text-red-600"> *</span></Label>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-sky-600 hover:bg-sky-700"
                  >
                    {_t("রক্তদাতা হিসেবে নিবন্ধন করুন")}</Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
