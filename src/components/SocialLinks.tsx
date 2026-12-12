import { STORE_WHATSAPP } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { sanitizeExternalUrl } from '../lib/utils';

interface SocialLinksProps {
  variant?: 'dark' | 'light';
  showLabels?: boolean;
}

export function SocialLinks({ variant = 'dark', showLabels = false }: SocialLinksProps) {
  const { settings } = useStore();

  const facebookHref = sanitizeExternalUrl(settings.facebookUrl);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const youtubeHref = sanitizeExternalUrl(settings.youtubeUrl);
  const tiktokHref = sanitizeExternalUrl(settings.tiktokUrl);
  const whatsappHref = `https://wa.me/${STORE_WHATSAPP}`;

  const links = [
    facebookHref
      ? {
          id: 'facebook',
          label: 'ফেসবুক',
          ariaLabel: 'ইউ মার্ট ফেসবুক পেজ',
          href: facebookHref,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
            </svg>
          ),
        }
      : null,
    instagramHref
      ? {
          id: 'instagram',
          label: 'ইনস্টাগ্রাম',
          ariaLabel: 'ইউ মার্ট ইনস্টাগ্রাম',
          href: instagramHref,
          icon: (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 stroke-current fill-none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          ),
        }
      : null,
    youtubeHref
      ? {
          id: 'youtube',
          label: 'ইউটিউব',
          ariaLabel: 'ইউ মার্ট ইউটিউব চ্যানেল',
          href: youtubeHref,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12l-6.2 3.6z" />
            </svg>
          ),
        }
      : null,
    tiktokHref
      ? {
          id: 'tiktok',
          label: 'টিকটক',
          ariaLabel: 'ইউ মার্ট টিকটক',
          href: tiktokHref,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.5h-3.1v13.2a2.9 2.9 0 1 1-2-2.7V9.5a6.1 6.1 0 1 0 5.1 6V8.8a7.8 7.8 0 0 0 4.6 1.5V7.1c-.3 0-.5-.2-.8-.4z" />
            </svg>
          ),
        }
      : null,
    {
      id: 'whatsapp',
      label: 'হোয়াটসঅ্যাপ',
      ariaLabel: 'ইউ মার্ট হোয়াটসঅ্যাপ',
      href: whatsappHref,
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 stroke-current fill-none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      ),
    },
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const darkClass =
    'bg-white/5 border border-white/15 text-white/85 hover:text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#D4AF37]/10';
  const lightClass =
    'bg-[#FAFAFA] border border-[#E7E5DE] text-[#1A1A1A] hover:text-[#15803D] hover:border-[#16A34A] hover:bg-[#16A34A]/5';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {links.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.ariaLabel}
          title={item.label}
          className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors ${
            showLabels ? 'px-3 py-2 text-xs font-medium' : 'h-9 w-9'
          } ${variant === 'dark' ? darkClass : lightClass}`}
        >
          {item.icon}
          {showLabels && <span>{item.label}</span>}
        </a>
      ))}
    </div>
  );
}
