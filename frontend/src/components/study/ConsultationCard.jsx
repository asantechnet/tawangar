import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { localizedPath } from "../../lib/localizedPath";

const messages = {
  en: { title: "Free Consultation", button: "Contact Us" },
  fa: { title: "مشاوره رایگان", button: "تماس با ما" },
  ps: { title: "وړیا مشوره", button: "له موږ سره اړیکه" },
  tr: { title: "Ücretsiz Danışmanlık", button: "Bize Ulaşın" },
  de: { title: "Kostenlose Beratung", button: "Kontaktieren Sie uns" },
};

export default function ConsultationCard({ locale }) {
  const m = messages[locale] ?? messages.en;
  return (
    <section
      aria-label={m.title}
      className="relative mt-6 flex min-h-44 items-center overflow-hidden rounded-md bg-neutral-800 p-5 text-white sm:min-h-48"
    >
      <img
        src="/assets/media/contact-us.jpg"
        alt=""
        className="absolute inset-0 size-full object-cover object-top rtl:scale-x-[-1]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-black/10 rtl:bg-gradient-to-l"
      />
      <div className="relative z-10 max-w-[75%] space-y-4">
        <h2 className="font-heading text-xl font-bold leading-tight sm:text-2xl">
          {m.title}
        </h2>
        <Button as={Link} to={localizedPath(locale, "contact-us")} size="sm">
          {m.button}
        </Button>
      </div>
    </section>
  );
}
