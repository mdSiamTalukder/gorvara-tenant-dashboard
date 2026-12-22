import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "gorvara_lang";

/** Bangla dictionary: English source string -> Bangla translation. */
const bn = {
  // Header / brand
  "Property Management CRM": "প্রপার্টি ম্যানেজমেন্ট CRM",
  "DEMO • NO LIVE PAYMENTS": "ডেমো • লাইভ পেমেন্ট নেই",
  "PREVIEW • LIVE PAYMENTS OFF": "প্রিভিউ • লাইভ পেমেন্ট বন্ধ",
  "Reset Demo": "ডেমো রিসেট",
  "Reset Sample Data": "নমুনা ডেটা রিসেট",
  Role: "ভূমিকা",
  Landlord: "বাড়িওয়ালা",
  Tenant: "ভাড়াটিয়া",
  Staff: "স্টाफ",
  "Super Admin": "সুপার অ্যাডমিন",
  Menu: "মেনু",
  Language: "ভাষা",
  English: "ইংরেজি",

  // Sidebar / nav
  Dashboard: "ড্যাশবোর্ড",
  "Apply for Rent": "ভাড়ার জন্য আবেদন",
  ApplyForRent: "ভাড়ার জন্য আবেদন",
  "My Application": "আমার আবেদন",
  MyApplication: "আমার আবেদন",
  Invoices: "ইনভয়েস",
  History: "ইতিহাস",
  Documents: "ডকুমেন্ট",
  Requests: "রিকোয়েস্ট",
  Notifications: "নোটিফিকেশন",

  // Common actions
  Add: "যোগ করুন",
  Edit: "সম্পাদনা",
  Delete: "মুছুন",
  Save: "সংরক্ষণ",
  Cancel: "বাতিল",
  Close: "বন্ধ করুন",
  Submit: "জমা দিন",
  Reset: "রিসেট",
  Clear: "মুছে ফেলুন",
  View: "বিস্তারিত",
  "View details": "বিস্তারিত দেখুন",
  Search: "খুঁজুন",
  "Search...": "খুঁজুন...",
  Filter: "ফিল্টার",
  All: "সব",
  Open: "খোলা",
  "In Progress": "চলমান",
  Resolved: "সমাধান হয়েছে",
  Paid: "পরিশোধিত",
  Due: "বাকি",
  Pending: "অপেক্ষমাণ",
  Overdue: "অতিবাহিত",
  Unpaid: "অপরিশোধিত",
  Active: "সক্রিয়",
  Approved: "অনুমোদিত",
  Rejected: "প্রত্যাখ্যাত",
  Submitted: "জমা দেওয়া হয়েছে",
  "Mark as read": "পঠিত হিসেবে চিহ্নিত করুন",
  "Mark all as read": "সব পঠিত হিসেবে চিহ্নিত করুন",
  Unread: "অপঠিত",
  Read: "পঠিত",
  Sent: "প্রেরিত",
  Download: "ডাউনলোড",
  Upload: "আপলোড",
  "Upload document": "ডকুমেন্ট আপলোড",
  "Add request": "রিকোয়েস্ট যোগ করুন",
  "New request": "নতুন রিকোয়েস্ট",
  Details: "বিস্তারিত",
  Status: "অবস্থা",
  Priority: "গুরুত্ব",
  High: "উচ্চ",
  Medium: "মধ্যম",
  Low: "নিম্ন",
  Date: "তারিখ",
  Amount: "পরিমাণ",
  Method: "পদ্ধতি",
  Reference: "রেফারেন্স",
  Type: "ধরন",
  Name: "নাম",
  Email: "ইমেইল",
  Phone: "ফোন",
  Actions: "কার্যক্রম",
  Notes: "নোট",
  Description: "বিবরণ",
  Title: "শিরোনাম",
  Message: "বার্তা",
  "No records": "কোনো তথ্য পাওয়া যায়নি",
  "No data": "কোনো ডেটা নেই",
  "No notifications": "কোনো নোটিফিকেশন নেই",

  // Dashboard
  "Tenant Dashboard": "ভাড়াটিয়া ড্যাশবোর্ড",
  "Welcome, Fatema Akter": "স্বাগতম, ফাতেমা আক্তার",
  "Here is a summary of your tenancy with Gorvara.":
    "গরভারার সাথে আপনার ভাড়াটিয়া তথ্যের সারসংক্ষেপ।",
  "All data is for demonstration. Live payments are disabled.":
    "সমস্ত ডেটা প্রদর্শনের জন্য। লাইভ পেমেন্ট নিষ্ক্রিয়।",
  "October Invoice": "অক্টোবর ইনভয়েস",
  "October invoice": "অক্টোবর ইনভয়েস",
  "Quick actions": "দ্রুত কার্যক্রম",
  "Recent activity": "সাম্প্রতিক কার্যক্রম",
  "View all": "সব দেখুন",
  "Rent payment received": "ভাড়া পেমেন্ট গৃহীত হয়েছে",
  "Invoice generated for October": "অক্টোবরের ইনভয়েস তৈরি হয়েছে",
  "New document uploaded": "নতুন ডকুমেন্ট আপলোড হয়েছে",
  "Maintenance request resolved": "মেরামত রিকোয়েস্ট সমাধান হয়েছে",

  // Apply for Rent
  "Fill in your details to apply for a rental property.":
    "ভাড়ার সম্পত্তির জন্য আবেদন করতে আপনার তথ্য পূরণ করুন।",
  "Applicant information": "আবেদনকারীর তথ্য",
  "Full name": "পূর্ণ নাম",
  "Father's name": "পিতার নাম",
  "Mother's name": "মাতার নাম",
  "National ID / Passport": "জাতীয় পরিচয়পত্র / পাসপোর্ট",
  "Date of birth": "জন্ম তারিখ",
  Gender: "লিঙ্গ",
  Male: "পুরুষ",
  Female: "মহিলা",
  Other: "অন্যান্য",
  "Marital status": "বৈবাহিক অবস্থা",
  Single: "অবিবাহিত",
  Married: "বিবাহিত",
  Occupation: "পেশা",
  "Monthly income": "মাসিক আয়",
  "Permanent address": "স্থায়ী ঠিকানা",
  "Present address": "বর্তমান ঠিকানা",
  "Contact information": "যোগাযোগের তথ্য",
  "Phone number": "ফোন নম্বর",
  "Alternative phone": "বিকল্প ফোন",
  "Emergency contact": "জরুরি যোগাযোগ",
  "Preferred property": "পছন্দের সম্পত্তি",
  "Property and unit": "সম্পত্তি ও ইউনিট",
  Property: "সম্পত্তি",
  Unit: "ইউনিট",
  "Preferred move-in date": "পছন্দের উত্তরণ তারিখ",
  "Lease duration (months)": "লিজ মেয়াদ (মাস)",
  "Number of occupants": "ব্যক্তির সংখ্যা",
  Vehicles: "যানবাহন",
  "Additional notes": "অতিরিক্ত নোট",
  "I confirm that the information provided is accurate.":
    "আমি নিশ্চিত করছি যে প্রদত্ত তথ্য সঠিক।",
  "Application submitted successfully":
    "আবেদন সফলভাবে জমা দেওয়া হয়েছে",
  "Please fill all required fields": "অনুগ্রহ করে সব আবশ্যক ক্ষেত্র পূরণ করুন",
  "This field is required": "এই ক্ষেত্রটি আবশ্যক",
  "Select a property": "একটি সম্পত্তি নির্বাচন করুন",
  "Select a unit": "একটি ইউনিট নির্বাচন করুন",
  "Reset form": "ফর্ম রিসেট",
  "Submit application": "আবেদন জমা দিন",

  // My Application
  "Track the status of your rental applications.":
    "আপনার ভাড়া আবেদনের অবস্থা ট্র্যাক করুন।",
  "Application ID": "আবেদন আইডি",
  "Submitted on": "জমা দেওয়ার তারিখ",
  "No applications yet": "এখনও কোনো আবেদন নেই",
  "You have not submitted any rental application.":
    "আপনি এখনও কোনো ভাড়া আবেদন জমা দেননি।",
  "Apply now": "এখনই আবেদন করুন",

  // Invoices
  "View and track your monthly invoices.":
    "আপনার মাসিক ইনভয়েস দেখুন এবং ট্র্যাক করুন।",
  "Invoice": "ইনভয়েস",
  Month: "মাস",
  "Invoice details": "ইনভয়েসের বিস্তারিত",
  "Total amount": "সর্বমোট পরিমাণ",
  "Amount paid": "পরিশোধিত পরিমাণ",
  "Amount due": "বাকি পরিমাণ",
  "No invoices found": "কোনো ইনভয়েস পাওয়া যায়নি",
  "Demo payment only — no real transaction will occur.":
    "শুধুমাত্র ডেমো পেমেন্ট — কোনো বাস্তব লেনদেন হবে না।",
  "Pay now (demo)": "এখনই পরিশোধ করুন (ডেমো)",
  "Payment successful (demo)": "পেমেন্ট সফল হয়েছে (ডেমো)",

  // History
  "Your payment history with Gorvara.":
    "গরভারার সাথে আপনার পেমেন্ট ইতিহাস।",
  "Payment history": "পেমেন্ট ইতিহাস",
  "Transaction ID": "লেনদেন আইডি",
  "No payment history": "কোনো পেমেন্ট ইতিহাস নেই",

  // Documents
  "Manage your tenancy documents.":
    "আপনার ভাড়াটিয়া ডকুমেন্ট পরিচালনা করুন।",
  "Document name": "ডকুমেন্টের নাম",
  "Uploaded on": "আপলোডের তারিখ",
  "No documents found": "কোনো ডকুমেন্ট পাওয়া যায়নি",
  "Working sample with editable sample data":
    "সম্পাদনাযোগ্য নমুনা ডেটাসহ কাজ করা নমুনা",
  "Export CSV": "CSV এক্সপোর্ট",
  Print: "প্রিন্ট",
  Agreement: "চুক্তিপত্র",
  Receipt: "রসিদ",
  "Document added": "ডকুমেন্ট যোগ করা হয়েছে",
  "Record saved": "রেকর্ড সংরক্ষিত হয়েছে",
  "File (sample)": "ফাইল (নমুনা)",
  "Tenancy agreement": "ভাড়া চুক্তিপত্র",
  "National ID": "জাতীয় পরিচয়পত্র",
  "Utility bill": "ইউটিলিটি বিল",
  "Rent receipt": "ভাড়া রসিদ",

  // Requests
  "Submit and track maintenance requests.":
    "মেরামত রিকোয়েস্ট জমা দিন এবং ট্র্যাক করুন।",
  "Request details": "রিকোয়েস্টের বিস্তারিত",
  "Request title": "রিকোয়েস্টের শিরোনাম",
  "No requests found": "কোনো রিকোয়েস্ট পাওয়া যায়নি",
  "Request submitted": "রিকোয়েস্ট জমা দেওয়া হয়েছে",
  "Request updated": "রিকোয়েস্ট হালনাগাদ হয়েছে",
  "Request deleted": "রিকোয়েস্ট মুছে ফেলা হয়েছে",
  "Delete this request?": "এই রিকোয়েস্টটি মুছে ফেলবেন?",
  "Confirm delete": "মুছে ফেলা নিশ্চিত করুন",
  "Leaking tap in kitchen": "রান্নাঘরে কলের ফুটো",
  "Air conditioner not cooling": "এয়ার কন্ডিশনার ঠান্ডা করছে না",
  "Elevator maintenance": "লিফট রক্ষণাবেক্ষণ",
  "Water supply issue": "পানি সরবরাহের সমস্যা",

  // Notifications
  "Stay updated with your tenancy activity.":
    "আপনার ভাড়াটিয়া কার্যক্রম সম্পর্কে অবগত থাকুন।",
  "You're all caught up": "আপনি সব দেখে ফেলেছেন",
  "Rent payment confirmed": "ভাড়া পেমেন্ট নিশ্চিত হয়েছে",
  "New invoice available": "নতুন ইনভয়েস উপলব্ধ",
  "Document verified": "ডকুমেন্ট যাচাই হয়েছে",
  "Maintenance update": "মেরামত হালনাগাদ",
  "Welcome to Gorvara": "গরভারায় স্বাগতম",
  "Your tenant account is ready.": "আপনার ভাড়াটিয়া অ্যাকাউন্ট প্রস্তুত।",

  // Misc
  "Sample data": "নমুনা ডেটা",
  "Showing": "দেখানো হচ্ছে",
  "of": "এর",
  "results": "ফলাফল",
  "Reset demo data": "ডেমো ডেটা রিসেট",
  "Demo data reset": "ডেমো ডেটা রিসেট হয়েছে",

  // Auth / header
  Logout: "লগআউট",
  "Sign in": "সাইন ইন",
  Password: "পাসওয়ার্ড",
  "Tenant sign in": "ভাড়াটিয়া সাইন ইন",
  "Welcome back": "ফিরে আসায় স্বাগতম",
  "Sign in with your Gorvara tenant account.":
    "আপনার গরভারা ভাড়াটিয়া অ্যাকাউন্ট দিয়ে সাইন ইন করুন।",
  "Checking session...": "সেশন যাচাই করা হচ্ছে...",
  "Login failed": "লগইন ব্যর্থ হয়েছে",

  // Auth / register
  "Create account": "অ্যাকাউন্ট তৈরি করুন",
  "Don't have an account?": "অ্যাকাউন্ট নেই?",
  "Already have an account?": "পূর্বে অ্যাকাউন্ট আছে?",
  "Confirm password": "পাসওয়ার্ড নিশ্চিত করুন",
  "Password and confirm password do not match": "পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মেলেনি",
  "Registration successful. Please sign in.": "রেজিস্ট্রেশন সফল। অনুগ্রহ করে সাইন ইন করুন।",
  "Registration failed": "রেজিস্ট্রেশন ব্যর্থ হয়েছে",
  "Show password": "পাসওয়ার্ড দেখুন",
  "Hide password": "পাসওয়ার্ড লুকান",
  "Password must be at least 8 characters": "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে",
  "Password must contain an uppercase letter": "পাসওয়ার্ডে বড় হাতের এক অক্ষর থাকতে হবে",
  "Password must contain a lowercase letter": "পাসওয়ার্ডে ছোট হাতের এক অক্ষর থাকতে হবে",
  "Password must contain a number": "পাসওয়ার্ডে একটি সংখ্যা থাকতে হবে",
  "Password must contain a special character": "পাসওয়ার্ডে একটি বিশেষ অক্ষর থাকতে হবে",

  // Generic API states
  "Loading...": "লোড হচ্ছে...",
  Retry: "আবার চেষ্টা করুন",
  "Could not load data": "ডেটা লোড করা যায়নি",
  "Something went wrong. Please try again.":
    "কিছু ভুল হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",

  // Dashboard (API)
  Welcome: "স্বাগতম",
  "Total paid": "মোট পরিশোধিত",
  Outstanding: "বাকি",
  "Open invoices": "খোলা ইনভয়েস",

  // Invoices (API)
  "Pay now": "এখনই পরিশোধ করুন",
  "Pay invoice": "ইনভয়েস পরিশোধ",
  "Payment submitted successfully": "পেমেন্ট জমা দেওয়া হয়েছে",
  "Issue date": "ইস্যু তারিখ",
  "Due date": "প্রদানের তারিখ",
  "Payment is recorded on your account immediately.":
    "পেমেন্ট সাথে সাথে আপনার অ্যাকাউন্টে রেকর্ড হবে।",
  Draft: "খসড়া",
  "Partially paid": "আংশিক পরিশোধিত",
  Cancelled: "বাতিল",

  // Applications / requests statuses
  "Under review": "পর্যালোচনাধীন",
  "In review": "পর্যালোচনায়",
  "In progress": "চলমান",
  Completed: "সম্পন্ন",
  Failed: "ব্যর্থ",
  Refunded: "ফেরত দেওয়া হয়েছে",

  // Requests (API)
  Maintenance: "রক্ষণাবেক্ষণ",
  Repair: "মেরামত",
  Plumbing: "প্লাম্বিং",
  Electrical: "বিদ্যুৎ",

  // Documents / notifications (API)
  Size: "আকার",
  "MIME type": "MIME টাইপ",
  "Last updated": "সর্বশেষ হালনাগাদ",

  // My Application / Apply (API)
  "Record deleted": "রেকর্ড মুছে ফেলা হয়েছে",
  "Application saved as draft": "আবেদন খসড়া হিসেবে সংরক্ষিত হয়েছে",
  "Unit selection is not available yet.":
    "ইউনিট নির্বাচন এখনো উপলব্ধ নয়।",
  "Loading units...": "ইউনিট লোড করা হচ্ছে...",
  "Could not load units. Please select a property again.":
    "ইউনিট লোড করা যায়নি। অনুগ্রহ করে আবার সম্পত্তি নির্বাচন করুন।",
  "No properties are available for your account yet.":
    "আপনার অ্যাকাউন্টে এখনো কোনো সম্পত্তি উপলব্ধ নয়।",
  "Father's/mother's name, NID, date of birth, gender, marital status, income, alternative phone, emergency contact, lease duration, occupants, vehicles and notes are not supported by the Gorvara API yet and will not be submitted.":
    "পিতা/মাতার নাম, জাতীয় পরিচয়পত্র, জন্মতারিখ, লিঙ্গ, বৈবাহিক অবস্থা, আয়, বিকল্প ফোন, জরুরি যোগাযোগ, লিজ মেয়াদ, ব্যক্তির সংখ্যা, যানবাহন এবং নোট গরভারা API-তে এখনো সমর্থিত নয় এবং জমা দেওয়া হবে না।",
};

export const I18nContext = createContext(null);

export function useI18nValue() {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "bn" ? "bn" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next === "bn" ? "bn" : "en");
  }, []);

  const t = useCallback(
    (key) => {
      if (lang === "bn") {
        return bn[key] ?? key;
      }
      return key;
    },
    [lang]
  );

  return useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}