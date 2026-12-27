# Tawangar website context

Reviewed 27 December 2026. This project is for Tawangar Educational Consultancy and the redevelopment of [tawangar.com](https://tawangar.com/) from WordPress using the existing project system. Treat the live site as a source of Tawangar's own descriptions; confirm details and obtain approved content before publication.

## Organization and existing website

Tawangar presents itself as an educational consultancy in Kabul supporting Afghan students with study-abroad advice, admissions and preparation. Its [services page](https://tawangar.com/services/) lists consulting, course selection, education hosting, documentation, visa process and student services. The homepage describes a process of consulting, program selection, application and acceptance, and visa and pre-departure support.

The [study abroad page](https://tawangar.com/study/) lists Malaysia, Ireland, Finland, New Zealand, Turkey, China and Canada. The homepage also features achievements, testimonials and guidance articles. The existing site contains inconsistent or template content in some areas; verify individual claims, images, destination details, scholarship deadlines and success stories rather than assuming everything is current or approved.

The live site lists the address as 4th Floor, Faryab Market, Shar-e-Naw, Kabul; phone +93 774 38 5000; and email info@tawangar.com. Confirm these details and the intended form and messaging destinations before publishing.

## Required pages and navigation

The user requested 10 pages and specified the following navigation:

- Home
- Study Abroad
- Services
- Achievements
- Scholarships
- Media
- More Info dropdown containing About Us, Partners and Careers

More Info is a dropdown, not necessarily a separate page. The named destinations amount to nine distinct pages if About Us is shared; the requested total of 10 needs clarification before finalizing the site map. Do not invent a tenth page or a second About Us page.

## Languages

Five languages are required: English (main/default), Dari, Pashto, Turkish (Türkiye), and German. Dari and Pashto require right-to-left layouts; English, Turkish and German use left-to-right layouts. Provide complete translations and test navigation, content, forms, administration and language switching across all five languages as the site is developed.

Use Outfit for headings and Satoshi for body text in English, Turkish and German; use Peyda for Dari and Vazirmatn for Pashto. Satoshi is loaded from Fontshare; Outfit, Peyda and Vazirmatn are served with the application.

## Existing implementation and future work

- `frontend/` is a React/Vite site with a dashboard; `backend/` is a Laravel API with content, media and settings management. Reuse and adapt the existing system for Tawangar.
- The requested navigation and dropdown are in place. Study Abroad, Achievements, Scholarships and Partners show temporary default content; their dashboard entries are placeholders, not editors. Home, About, Services, Media and Careers use inherited editors and require Tawangar content and further adaptation. Turkish and German interface translations and support in the inherited editors remain incomplete; English fallback and a notice are used where needed.
- Review all inherited content, uploaded media, logos, contact information, settings, sample services, projects, jobs and data before use. Previous client material must not be presented as Tawangar content. Saved dashboard branding and database content can override code defaults and must be reviewed separately.
- Confirm approved Tawangar branding, actual services and destinations, original media, testimonials, partners and careers information. Review the WordPress site's URLs and content migration needs before launch.
- The copied `backend/public/storage` is a directory rather than Laravel's usual storage junction; review and restore the appropriate link for this project before relying on uploaded media.

## Sources reviewed

[Home](https://tawangar.com/), [Services](https://tawangar.com/services/) and [Study Abroad](https://tawangar.com/study/), accessed 27 December 2026. The About page could not be accessed during this review. Page and language requirements come from the user.
