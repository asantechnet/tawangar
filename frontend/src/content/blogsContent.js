export const blogPageContent = {
  en: {
    title: "Latest news",
    description: "",
    featured: "Featured story",
    latest: "Latest stories",
    readStory: "Read story",
    readMore: "Continue reading",
    minutes: "min read",
    readingTime: "Reading time",
    published: "Published",
    by: "By",
    back: "Back to all stories",
    related: "More to explore",
    previous: "Previous story",
    next: "Next story",
    share: "Share this story",
    copyLink: "Copy link",
    copied: "Link copied",
  },
  fa: {
    title: "تازه‌ترین خبرها",
    description: "",
    featured: "داستان برگزیده",
    latest: "تازه‌ترین داستان‌ها",
    readStory: "خواندن داستان",
    readMore: "ادامهٔ مطلب",
    minutes: "دقیقه مطالعه",
    readingTime: "زمان مطالعه",
    published: "تاریخ نشر",
    by: "نویسنده",
    back: "بازگشت به همهٔ داستان‌ها",
    related: "مطالب بیشتر",
    previous: "داستان پیشین",
    next: "داستان بعدی",
    share: "شریک‌سازی این داستان",
    copyLink: "کاپی‌کردن پیوند",
    copied: "پیوند کاپی شد",
  },
  ps: {
    title: "وروستي خبرونه",
    description: "",
    featured: "غوره شوې کیسه",
    latest: "وروستۍ کیسې",
    readStory: "کیسه ولولئ",
    readMore: "لوستلو ته دوام ورکړئ",
    minutes: "د لوستلو دقیقې",
    readingTime: "د لوستلو وخت",
    published: "د خپرېدو نېټه",
    by: "لیکوال",
    back: "ټولو کیسو ته بېرته",
    related: "نورې کیسې",
    previous: "مخکنۍ کیسه",
    next: "راتلونکې کیسه",
    share: "دا کیسه شریکه کړئ",
    copyLink: "لینک کاپي کړئ",
    copied: "لینک کاپي شو",
  },
};

blogPageContent.tr = { title: "Medya", description: "", featured: "Öne çıkan haber", latest: "Son yazılar", readStory: "Yazıyı oku", readMore: "Okumaya devam et", minutes: "dk okuma", readingTime: "Okuma süresi", published: "Yayın tarihi", by: "Yazar", back: "Tüm yazılara dön", related: "Diğer yazılar", previous: "Önceki yazı", next: "Sonraki yazı", share: "Paylaş", copyLink: "Bağlantıyı kopyala", copied: "Bağlantı kopyalandı" };
blogPageContent.de = { title: "Medien", description: "", featured: "Ausgewählter Beitrag", latest: "Neueste Beiträge", readStory: "Beitrag lesen", readMore: "Weiterlesen", minutes: "Min. Lesezeit", readingTime: "Lesezeit", published: "Veröffentlicht", by: "Von", back: "Alle Beiträge", related: "Weitere Beiträge", previous: "Vorheriger Beitrag", next: "Nächster Beitrag", share: "Teilen", copyLink: "Link kopieren", copied: "Link kopiert" };

export const blogs = [];

export function getBlogBySlug(slug) {
  return blogs.find((blog) => blog.slug === slug);
}

export function formatBlogDate(date, locale) {
  const localeNames = { en: "en-GB", fa: "fa-AF", ps: "ps-AF", tr: "tr-TR", de: "de-DE" };
  return new Intl.DateTimeFormat(localeNames[locale] ?? "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}
