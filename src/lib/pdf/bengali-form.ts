import "server-only";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

const BENGALI_DECLARATION =
  "আমি এতদ্বারা ঘোষণা করছি যে আমি শারীরিকভাবে সুস্থ এবং এই দৌড়ে অংশগ্রহণের জন্য পর্যাপ্ত প্রশিক্ষণ নিয়েছি। দূরপাল্লার দৌড়ের সাথে যুক্ত ঝুঁকি সম্পর্কে আমি অবগত এবং ইভেন্ট চলাকালীন যেকোনো আঘাত, অসুস্থতা বা ক্ষতির সম্পূর্ণ দায়ভার স্বেচ্ছায় গ্রহণ করছি। আমি আয়োজক, স্পনসর ও স্বেচ্ছাসেবকদের সকল দায় থেকে অব্যাহতি দিচ্ছি, নিজ খরচে জরুরি চিকিৎসার অনুমতি দিচ্ছি এবং প্রচারমূলক কাজে আমার ছবি বা ভিডিও ব্যবহারের সম্মতি প্রদান করছি।";

const BENGALI_GUARDIAN =
  "উপরোক্ত অপ্রাপ্তবয়স্কের পিতা/মাতা বা আইনগত অভিভাবক হিসেবে আমি তাকে MARATHON-2026-এ অংশগ্রহণের পূর্ণ অনুমতি দিচ্ছি। আমি নিশ্চিত করছি যে সে ন্যূনতম বয়সের শর্ত পূরণ করে ও শারীরিকভাবে সুস্থ এবং তার অংশগ্রহণজনিত যেকোনো দাবি বা দায় থেকে আয়োজকদের মুক্ত রাখছি। (বিব সংগ্রহের সময় অপ্রাপ্তবয়স্কের বয়সের প্রমাণপত্র ও অভিভাবকের পরিচয়পত্রের প্রতিলিপি জমা দিন।)";

function fontsDir(): string {
  return path.join(process.cwd(), "public", "fonts");
}

/**
 * Renders the official Bengali registration & minor consent form as a
 * print-ready A4 PDF (server-side, PDFKit + Noto Sans Bengali).
 */
export async function renderBengaliFormPdf(): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 36, bottom: 36, left: 40, right: 40 },
    info: { Title: "MARATHON-2026 Registration Form (Bengali)" },
  });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) =>
    doc.on("end", () => resolve(Buffer.concat(chunks)))
  );

  const regular = path.join(fontsDir(), "HindSiliguri-Regular.ttf");
  const bold = path.join(fontsDir(), "HindSiliguri-Bold.ttf");
  doc.registerFont("bn", regular);
  doc.registerFont("bn-bold", bold);

  const logoPath = path.join(process.cwd(), "public", "logo", "logo.jpg");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 30, { width: 64 });
  }

  doc.font("bn-bold").fontSize(14).fillColor("#E31E24");
  doc.text("MARATHON-2026", 115, 34);
  doc.fontSize(10).fillColor("#182EAB");
  doc.text("BANKURA MORNING WALKERS GROUP");
  doc.fontSize(8).fillColor("#62C52B");
  doc.text("Run for Fitness. Run for Unity. Run for Bankura.");
  doc.moveDown(0.5);

  const line = (y: number) =>
    doc.moveTo(40, y).lineTo(555, y).lineWidth(1).strokeColor("#101828").stroke();

  line(108);
  let y = 120;
  doc.font("bn-bold").fontSize(11).fillColor("#101828");
  doc.text("MARATHON-2026 – ম্যারাথন নিবন্ধন ও অপ্রাপ্তবয়স্ক সম্মতিপত্র", 40, y, { width: 515 });
  y = doc.y + 6;
  doc.font("bn").fontSize(8.5).fillColor("#444444");
  doc.text("তারিখ: ____/____/______   |   স্থান: Bankura, West Bengal   |   রিপোর্টিং সময়: সকাল ____:____", 40, y, { width: 515 });
  y = doc.y + 10;

  const section = (title: string) => {
    doc.font("bn-bold").fontSize(10).fillColor("#182EAB");
    doc.text(title, 40, y, { width: 515 });
    y = doc.y + 4;
  };
  const field = (label: string, width = 515) => {
    doc.font("bn").fontSize(9).fillColor("#101828");
    doc.text(label, 40, y, { width });
    y = doc.y + 12;
  };

  section("১. অংশগ্রহণকারীর বিবরণ (PARTICIPANT DETAILS)");
  field("পূর্ণ নাম (সার্টিফিকেটের জন্য): ______________________________________________");
  field("বিব-এ (Bib) লেখার নাম: ____________________________________  রক্তের গ্রুপ: ________");
  field("জন্ম তারিখ: ___/___/_____   |   বয়স: ____ বছর   |   লিঙ্গ: ☐ পুরুষ  ☐ মহিলা  ☐ অন্যান্য");
  field("সরকারি পরিচয়পত্রের নম্বর (আধার): __________________________");
  y += 4;

  section("২. যোগাযোগ ও জরুরি তথ্য (CONTACT & EMERGENCY INFORMATION)");
  field("মোবাইল নম্বর (হোয়াটসঅ্যাপ): ____________________  ইমেল ঠিকানা: ____________________");
  field("জরুরি যোগাযোগকারীর নাম: ____________________  সম্পর্ক ও ফোন নম্বর: ____________________");
  field("সম্পূর্ণ আবাসিক ঠিকানা (শহর, রাজ্য ও পিন কোড সহ): ______________________________________");
  field("অ্যালার্জি, হাঁপানি, শারীরিক অসুস্থতা বা নিয়মিত ওষুধের বিবরণ (না থাকলে 'নেই' লিখুন): ________________");
  y += 4;

  section("৩. দৌড়ের বিভাগ ও টি-শার্ট (RACE CATEGORY & APPAREL)");
  field("টি-শার্টের মাপ (ইউনিসেক্স):  ☐ XS   ☐ S   ☐ M   ☐ L   ☐ XL   ☐ XXL");
  field("আনুমানিক সময়: ____:____   |   পূর্ববর্তী টাইমিং লিংক (২১.১/৪২.২ কিমি): _______________");
  field("বিদ্যালয় / রানিং ক্লাব / সংস্থার নাম (ঐচ্ছিক): ________________________________");
  y += 4;

  section("৪. অংশগ্রহণকারীর ঘোষণাপত্র ও দায়মুক্তি (WAIVER & DECLARATION)");
  doc.font("bn").fontSize(8.5).fillColor("#101828");
  doc.text(BENGALI_DECLARATION, 40, y, { width: 515 });
  y = doc.y + 16;
  field("অংশগ্রহণকারীর স্বাক্ষর: ______________________________   তারিখ: ____ / ____ / ________");
  y += 4;

  section("৫. অভিভাবকের সম্মতি ও দায়মুক্তি পত্র (১৮ বছরের কম হলে বাধ্যতামূলক)");
  field("অভিভাবকের পূর্ণ নাম: ____________________  সম্পর্ক: ☐ পিতা  ☐ মাতা  ☐ আইনগত অভিভাবক");
  field("অভিভাবকের মোবাইল নম্বর: ____________________");
  field("অভিভাবকের সরকারি পরিচয়পত্র ও নম্বর: ____________________");
  doc.font("bn").fontSize(8.5).fillColor("#101828");
  doc.text(BENGALI_GUARDIAN, 40, y, { width: 515 });
  y = doc.y + 14;
  field("পিতা / মাতা / অভিভাবকের স্বাক্ষর: ____________________   অনুষ্ঠানস্থলে অভিভাবক উপস্থিত থাকবেন?  ☐ হ্যাঁ  ☐ না");
  y += 6;

  line(Math.min(y, 780));
  doc.font("bn").fontSize(8).fillColor("#444444");
  doc.text(
    "শুধুমাত্র দাপ্তরিক ব্যবহারের জন্য:  বিব নম্বর: ____________  |  প্রদত্ত ফি: ₹ _________  |  মাধ্যম: ☐ UPI  ☐ কার্ড  ☐ নগদ  |  লেনদেন আইডি: ____________________",
    40,
    Math.min(y + 8, 790),
    { width: 515 }
  );

  doc.end();
  return done;
}
