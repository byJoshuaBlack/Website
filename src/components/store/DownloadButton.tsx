import { buttonClasses } from "@/components/ui/Button";
import { downloadApiPath } from "@/store/book-link";

// A form, not a link: only a real press starts the link's clock, never a prefetch or a mail scanner.
export function DownloadButton({ token, label, note }: { token: string; label: string; note: string }) {
  return (
    <form method="post" action={downloadApiPath(token)}>
      <button type="submit" className={buttonClasses("pine")}>
        {label}
      </button>
      <p className="mt-4 text-tiny text-mute">{note}</p>
    </form>
  );
}
