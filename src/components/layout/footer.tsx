import Link from "next/link";
import Image from "next/image";

export function Footer({ eventName }: { eventName: string }) {
  return (
    <footer className="bg-brand-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/logo/logo.jpg"
              alt="BANKURA MORNING WALKERS GROUP logo"
              width={52}
              height={52}
              className="rounded-full bg-white p-0.5"
            />
            <div>
              <p className="font-display font-bold">{eventName}</p>
              <p className="text-xs text-brand-green">Bankura Morning Walkers&rsquo; Group</p>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm text-white/60">
            Run for Fitness. Run for Unity. Run for Bankura. ব্যাংকুরার মাটি, প্রকৃতি ও
            মানুষের প্রাণশক্তির এক অনন্য উদ্‌যাপন।
          </p>
        </div>
        <div>
          <p className="font-display font-semibold">Quick Links</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li><Link className="hover:text-white" href="/about">About Marathon</Link></li>
            <li><Link className="hover:text-white" href="/route">Route Map</Link></li>
            <li><Link className="hover:text-white" href="/registration">Registration</Link></li>
            <li><Link className="hover:text-white" href="/gallery">Gallery</Link></li>
            <li><Link className="hover:text-white" href="/verify">Verify Registration</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display font-semibold">Contact</p>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li>Bankura, West Bengal, India</li>
            <li>Starting Point: Bankura Zilla Parishad Auditorium</li>
            <li><Link className="hover:text-white" href="/admin/login">Admin Login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} BANKURA MORNING WALKERS GROUP · MARATHON-2026
      </div>
    </footer>
  );
}
