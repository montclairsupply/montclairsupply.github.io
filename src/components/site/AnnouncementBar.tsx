import { site } from "@/lib/site";

export function AnnouncementBar() {
  if (site.announcements.length === 0) return null;
  return (
    <div className="bg-forest text-ivory">
      <p className="shell py-2.5 text-center text-[0.6875rem] font-medium tracking-[0.18em] uppercase">
        {site.announcements.join("  ·  ")}
      </p>
    </div>
  );
}
