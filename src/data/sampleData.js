// Sample data for the Gorvara Tenant Dashboard (frontend only).
// Currency is Bangladeshi Taka (৳).

export const TENANT = {
  name: "Fatema Akter",
  nameBn: "ফাতেমা আক্তার",
  email: "fatema.akter@example.com",
  phone: "+8801712345678",
  property: "Gorvara Heights",
  unit: "A-1204",
  leaseStart: "2026-01-01",
  leaseEnd: "2026-12-31",
  documents: 2,
};

export const PROPERTIES = [
  {
    id: "p1",
    name: "Gorvara Heights",
    location: "Dhanmondi, Dhaka",
    units: [
      { id: "u1", label: "A-1204", rent: 20000, type: "Apartment" },
      { id: "u2", label: "A-0803", rent: 18000, type: "Apartment" },
      { id: "u3", label: "B-0501", rent: 22000, type: "Apartment" },
    ],
  },
  {
    id: "p2",
    name: "Gorvara Springs",
    location: "Uttara, Dhaka",
    units: [
      { id: "u4", label: "C-0302", rent: 15000, type: "Apartment" },
      { id: "u5", label: "C-0101", rent: 16500, type: "Apartment" },
    ],
  },
  {
    id: "p3",
    name: "Gorvara Square",
    location: "Motijheel, Dhaka",
    units: [
      { id: "u6", label: "S-201", rent: 25000, type: "Shop" },
      { id: "u7", label: "O-401", rent: 30000, type: "Office" },
    ],
  },
];

export const INVOICES = [
  {
    id: "INV-2026-10",
    month: "October 2026",
    monthBn: "অক্টোবর ২০২৬",
    total: 20000,
    paid: 12000,
    due: 8000,
    status: "Due",
    issuedOn: "2026-10-01",
    dueOn: "2026-10-10",
  },
  {
    id: "INV-2026-09",
    month: "September 2026",
    monthBn: "সেপ্টেম্বর ২০২৬",
    total: 20000,
    paid: 20000,
    due: 0,
    status: "Paid",
    issuedOn: "2026-09-01",
    dueOn: "2026-09-10",
  },
  {
    id: "INV-2026-08",
    month: "August 2026",
    monthBn: "আগস্ট ২০২৬",
    total: 20000,
    paid: 20000,
    due: 0,
    status: "Paid",
    issuedOn: "2026-08-01",
    dueOn: "2026-08-10",
  },
  {
    id: "INV-2026-07",
    month: "July 2026",
    monthBn: "জুলাই ২০২৬",
    total: 20000,
    paid: 10000,
    due: 10000,
    status: "Overdue",
    issuedOn: "2026-07-01",
    dueOn: "2026-07-10",
  },
];

export const PAYMENTS = [
  {
    id: "TXN-9081",
    date: "2026-10-05",
    amount: 12000,
    method: "bKash",
    reference: "BKH-77120934",
    status: "Paid",
    note: "October partial payment",
  },
  {
    id: "TXN-8642",
    date: "2026-09-04",
    amount: 20000,
    method: "Bank Transfer",
    reference: "BRAC-55210987",
    status: "Paid",
    note: "September rent",
  },
  {
    id: "TXN-8210",
    date: "2026-08-03",
    amount: 20000,
    method: "Nagad",
    reference: "NGD-33019284",
    status: "Paid",
    note: "August rent",
  },
  {
    id: "TXN-7765",
    date: "2026-07-09",
    amount: 10000,
    method: "bKash",
    reference: "BKH-66120934",
    status: "Paid",
    note: "July partial payment",
  },
];

export const DOCUMENTS = [
  {
    id: "doc1",
    name: "Residential tenancy agreement",
    tenant: "Fatema Akter",
    type: "Agreement",
    typeKey: "Agreement",
    uploadedOn: "2026-01-02",
    status: "Active",
    size: "1.2 MB",
  },
  {
    id: "doc2",
    name: "Security deposit acknowledgment",
    tenant: "Fatema Akter",
    type: "Receipt",
    typeKey: "Receipt",
    uploadedOn: "2026-01-02",
    status: "Active",
    size: "840 KB",
  },
];

export const REQUESTS = [
  {
    id: "REQ-204",
    title: "Leaking tap in kitchen",
    titleBn: "রান্নাঘরে কলের ফুটো",
    description: "The kitchen tap keeps dripping even when fully closed.",
    priority: "Medium",
    status: "Open",
    submittedOn: "2026-10-12",
  },
  {
    id: "REQ-198",
    title: "Air conditioner not cooling",
    titleBn: "এয়ার কন্ডিশনার ঠান্ডা করছে না",
    description: "The bedroom AC runs but does not cool the room.",
    priority: "High",
    status: "In Progress",
    submittedOn: "2026-10-08",
  },
  {
    id: "REQ-176",
    title: "Water supply issue",
    titleBn: "পানি সরবরাহের সমস্যা",
    description: "Low water pressure on the 12th floor during mornings.",
    priority: "Low",
    status: "Resolved",
    submittedOn: "2026-09-20",
  },
];

export const NOTIFICATIONS = [
  {
    id: "n1",
    title: "October rent reminder",
    titleBn: "অক্টোবর ভাড়া রিমাইন্ডার",
    message: "Your October rent of ৳20,000 is due. Please pay to avoid a late fee.",
    messageBn: "আপনার অক্টোবরের ৳২০,০০০ ভাড়া বাকি। দেরি এড়াতে পরিশোধ করুন।",
    tenant: "Fatema Akter",
    status: "Sent",
    date: "2026-10-01",
    read: false,
  },
  {
    id: "n2",
    title: "Rent payment confirmed",
    titleBn: "ভাড়া পেমেন্ট নিশ্চিত হয়েছে",
    message: "We received your partial payment of ৳12,000 for October.",
    messageBn:
      "আমরা অক্টোবরের জন্য আপনার ৳১২,০০০ আংশিক পেমেন্ট পেয়েছি।",
    tenant: "Fatema Akter",
    status: "Sent",
    date: "2026-10-05",
    read: false,
  },
  {
    id: "n3",
    title: "New invoice available",
    titleBn: "নতুন ইনভয়েস উপলব্ধ",
    message: "Your October 2026 invoice of ৳20,000 is ready to view.",
    messageBn: "আপনার অক্টোবর ২০২৬ ইনভয়েস ৳২০,০০০ দেখার জন্য প্রস্তুত।",
    tenant: "Fatema Akter",
    status: "Sent",
    date: "2026-10-01",
    read: false,
  },
  {
    id: "n4",
    title: "Document verified",
    titleBn: "ডকুমেন্ট যাচাই হয়েছে",
    message: "Your tenancy agreement has been verified by the landlord.",
    messageBn: "আপনার ভাড়া চুক্তিপত্র বাড়িওয়ালা দ্বারা যাচাই করা হয়েছে।",
    tenant: "Fatema Akter",
    status: "Read",
    date: "2026-09-15",
    read: true,
  },
  {
    id: "n5",
    title: "Welcome to Gorvara",
    titleBn: "গরভারায় স্বাগতম",
    message: "Your tenant account is ready. Explore your dashboard.",
    messageBn: "আপনার ভাড়াটিয়া অ্যাকাউন্ট প্রস্তুত। ড্যাশবোর্ড দেখুন।",
    tenant: "Fatema Akter",
    status: "Read",
    date: "2026-01-01",
    read: true,
  },
];

export const RECENT_ACTIVITY = [
  { action: "Rent payment received", actionBn: "ভাড়া পেমেন্ট গৃহীত হয়েছে", date: "2026-10-05" },
  { action: "Invoice generated for October", actionBn: "অক্টোবরের ইনভয়েস তৈরি হয়েছে", date: "2026-10-01" },
  { action: "New document uploaded", actionBn: "নতুন ডকুমেন্ট আপলোড হয়েছে", date: "2026-10-03" },
  { action: "Maintenance request resolved", actionBn: "মেরামত রিকোয়েস্ট সমাধান হয়েছে", date: "2026-09-22" },
];