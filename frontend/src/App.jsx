import FooterSettingsProvider from "./content/FooterSettingsProvider";
import FooterSettingsPage from "./dashboard/pages/FooterSettingsPage";
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from "react-router-dom";
import { UnsavedChangesProvider } from "./dashboard/components/editor/UnsavedChangesProvider";
import { Toaster } from "sonner";
import "./i18n";
import NavigationProgress from "./components/layout/NavigationProgress";
import AboutSection from "./components/home/AboutSection";
import MediaSection from "./components/home/MediaSection";
import CommunityBanner from "./components/home/CommunityBanner";
import OurProcess from "./components/home/OurProcess";
import AchievementsSection from "./components/home/AchievementsSection";
import ServicesSection from "./components/services/ServicesSection";
import Testimonial from "./components/testimonial/Testimonial";
import Breadcrumb from "./components/layout/Breadcrumb";
import Hero from "./components/home/Hero";
import QuickAdmission from "./components/home/QuickAdmission";
import StudyAbroadSection from "./components/home/StudyAbroadSection";
import PublicLayout from "./layouts/PublicLayout";
import { localizedPath, parseLocalizedPath } from "./lib/localizedPath";
import AboutPage from "./pages/AboutPage";
import AchievementsPage from "./pages/AchievementsPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import ContentPage from "./pages/ContentPage";
import NotFoundPage from "./pages/NotFoundPage";
import ContactPage from "./pages/ContactPage";
import JobDetailPage from "./pages/JobDetailPage";
import JobsPage from "./pages/JobsPage";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import StudyAbroadPage from "./pages/StudyAbroadPage";
import StudyCountryDetailPage from "./pages/StudyCountryDetailPage";
import { PartnersPage, ScholarshipsPage, ScholarshipDetailPage } from "./pages/CatalogPages";

import DashboardLayout from "./dashboard/layouts/DashboardLayout";
import DashboardOverviewPage from "./dashboard/pages/DashboardOverviewPage";
import DashboardPlaceholderPage from "./dashboard/pages/DashboardPlaceholderPage";
import AdministratorProfilePage from "./dashboard/pages/AdministratorProfilePage";
import BrandingSettingsPage from "./dashboard/pages/BrandingSettingsPage";
import MediaLibraryPage from "./dashboard/pages/MediaLibraryPage";
import BlogListPage from "./dashboard/pages/BlogListPage";
import BlogEditorPage from "./dashboard/pages/BlogEditorPage";
import ServiceListPage from "./dashboard/pages/ServiceListPage";
import ServiceEditorPage from "./dashboard/pages/ServiceEditorPage";
import { ProcessListPage } from "./dashboard/pages/ProcessListPage";
import ProcessEditorPage from "./dashboard/pages/ProcessEditorPage";
import TeamListPage from "./dashboard/pages/TeamListPage";
import TeamEditorPage from "./dashboard/pages/TeamEditorPage";
import AchievementListPage from "./dashboard/pages/AchievementListPage";
import AchievementEditorPage from "./dashboard/pages/AchievementEditorPage";
import TestimonialListPage from "./dashboard/pages/TestimonialListPage";
import TestimonialEditorPage from "./dashboard/pages/TestimonialEditorPage";
import StudyCountryListPage from "./dashboard/pages/StudyCountryListPage";
import StudyCountryEditorPage from "./dashboard/pages/StudyCountryEditorPage";
import JobListPage from "./dashboard/pages/JobListPage";
import JobEditorPage from "./dashboard/pages/JobEditorPage";
import { CatalogListPage, ScholarshipEditorPage } from "./dashboard/pages/CatalogDashboardPages";
import SectionSettingsPage from "./dashboard/pages/SectionSettingsPage";
import EmailConfigurationPage from "./dashboard/pages/EmailConfigurationPage";
import AboutSettingsPage from "./dashboard/pages/AboutSettingsPage";
import HomeHeroSettingsPage from "./dashboard/pages/HomeHeroSettingsPage";
import { getAuthRoute } from "./auth/authRoutes";
import AuthPages from "./auth/AuthPages";
import { AuthProvider } from "./auth/AuthProvider";
import { DashboardAccess, LoginAccess } from "./auth/DashboardAccess";
import BrandingProvider from "./branding/BrandingProvider";

function LocalizedSite() {
  const { pathname, search } = useLocation();
  const { locale: requestedLocale, slug, page, blogSlug, jobSlug, studyCountrySlug, serviceSlug, scholarshipSlug, dashboardPath } =
    parseLocalizedPath(pathname);
  // Turkish and German content is not yet available in the existing CMS.
  const locale = requestedLocale === "tr" || requestedLocale === "de" ? "en" : requestedLocale;

  const authRoute = getAuthRoute(dashboardPath);

  if (authRoute) {
    const authPage = <AuthPages locale={locale} route={authRoute} />;

    return authRoute.page === "login"
      ? <LoginAccess locale={locale}>{authPage}</LoginAccess>
      : authPage;
  }

  if (dashboardPath !== null) {
    if (/^products(?:\/|$)/.test(dashboardPath)) {
      return <Navigate replace to={localizedPath(requestedLocale, "dashboard")} />;
    }
    const legacyDashboardPath = {
      "settings/branding": "branding",
      "settings/footer": "footer",
    }[dashboardPath];

    if (legacyDashboardPath) {
      return <Navigate replace to={`${localizedPath(locale, `dashboard/${legacyDashboardPath}`)}${search}`} />;
    }

    return (
      <DashboardAccess locale={requestedLocale} path={dashboardPath}>
        <DashboardLayout activePath={dashboardPath} locale={requestedLocale}>
          {dashboardPath === "" ? (
            <DashboardOverviewPage locale={requestedLocale} />
          ) : dashboardPath === "profile" ? (
            <AdministratorProfilePage locale={locale} />
          ) : dashboardPath === "footer" ? (
            <FooterSettingsPage locale={requestedLocale} />
          ) : dashboardPath === "email-configuration" ? (
            <EmailConfigurationPage locale={locale} />
          ) : dashboardPath === "branding" ? (
            <BrandingSettingsPage locale={locale} />
          ) : dashboardPath === "media" ? (
            <MediaLibraryPage locale={locale} />
          ) : dashboardPath === "banner" ? (
            <SectionSettingsPage key={dashboardPath} locale={requestedLocale} section={dashboardPath} />
          ) : dashboardPath === "testimonial" ? (
            <TestimonialListPage locale={requestedLocale} />
          ) : dashboardPath === "testimonial/new" ? (
            <TestimonialEditorPage locale={requestedLocale} />
          ) : /^testimonial\/\d+\/edit$/.test(dashboardPath) ? (
            <TestimonialEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "about" ? (
            <AboutSettingsPage locale={requestedLocale} />
          ) : dashboardPath === "home" ? (
            <HomeHeroSettingsPage locale={requestedLocale} />
          ) : dashboardPath === "study-abroad" ? (
            <StudyCountryListPage locale={requestedLocale} />
          ) : dashboardPath === "team-members" ? (
            <TeamListPage locale={requestedLocale} />
          ) : dashboardPath === "team-members/new" ? (
            <TeamEditorPage locale={requestedLocale} />
          ) : /^team-members\/\d+\/edit$/.test(dashboardPath) ? (
            <TeamEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "achievements" ? (
            <AchievementListPage locale={requestedLocale} />
          ) : dashboardPath === "achievements/new" ? (
            <AchievementEditorPage locale={requestedLocale} />
          ) : /^achievements\/\d+\/edit$/.test(dashboardPath) ? (
            <AchievementEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "study-abroad/new" ? (
            <StudyCountryEditorPage locale={requestedLocale} />
          ) : /^study-abroad\/\d+\/edit$/.test(dashboardPath) ? (
            <StudyCountryEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "blog" ? (
            <BlogListPage locale={requestedLocale} />
          ) : dashboardPath === "services" ? (
            <ServiceListPage locale={requestedLocale} />
          ) : dashboardPath === "process" ? (
            <ProcessListPage locale={requestedLocale} />
          ) : dashboardPath === "process/new" ? (
            <ProcessEditorPage locale={requestedLocale} />
          ) : /^process\/\d+\/edit$/.test(dashboardPath) ? (
            <ProcessEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "services/new" ? (
            <ServiceEditorPage locale={requestedLocale} />
          ) : /^services\/\d+\/edit$/.test(dashboardPath) ? (
            <ServiceEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "blog/new" ? (
            <BlogEditorPage locale={requestedLocale} />
          ) : /^blog\/\d+\/edit$/.test(dashboardPath) ? (
            <BlogEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "jobs" ? (
            <JobListPage locale={requestedLocale} />
          ) : dashboardPath === "jobs/new" ? (
            <JobEditorPage locale={requestedLocale} />
          ) : /^jobs\/\d+\/edit$/.test(dashboardPath) ? (
            <JobEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : dashboardPath === "scholarships" || dashboardPath === "partners" ? (
            <CatalogListPage key={dashboardPath} locale={requestedLocale} type={dashboardPath} />
          ) : dashboardPath === "scholarships/new" ? (
            <ScholarshipEditorPage locale={requestedLocale} />
          ) : /^scholarships\/\d+\/edit$/.test(dashboardPath) ? (
            <ScholarshipEditorPage locale={requestedLocale} id={dashboardPath.split("/")[1]} />
          ) : (
            <DashboardPlaceholderPage locale={locale} path={dashboardPath} />
          )}
        </DashboardLayout>
      </DashboardAccess>
    );
  }

  if (
    !page
  ) {
    return (
      <PublicLayout locale={requestedLocale} slug={slug} hideChrome>
        <NotFoundPage locale={locale} />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout locale={requestedLocale} slug={slug}>
      {page.key === "home" ? (
        <main>
          <Hero locale={requestedLocale} />
          <QuickAdmission locale={requestedLocale} />
          <StudyAbroadSection locale={requestedLocale} />
          <AboutSection locale={requestedLocale} />
          <ServicesSection key={`services:${requestedLocale}`} locale={requestedLocale} home />
          <CommunityBanner locale={requestedLocale} />
          <OurProcess locale={requestedLocale} />
          <AchievementsSection locale={requestedLocale} />
          <Testimonial locale={requestedLocale} />
          <MediaSection key={`blogs:${requestedLocale}`} locale={requestedLocale} />
        </main>
      ) : (
        <>
          {!blogSlug && !jobSlug && !studyCountrySlug && <Breadcrumb
            locale={requestedLocale}
            page={page}
          />}
          {scholarshipSlug ? (
            <ScholarshipDetailPage key={`${requestedLocale}:${scholarshipSlug}`} locale={requestedLocale} slug={scholarshipSlug} />
          ) : serviceSlug ? (
            <ServiceDetailPage key={`${requestedLocale}:${serviceSlug}`} locale={requestedLocale} slug={serviceSlug} />
          ) : studyCountrySlug ? (
            <StudyCountryDetailPage key={`${requestedLocale}:${studyCountrySlug}`} locale={requestedLocale} code={studyCountrySlug} page={page} />
          ) : blogSlug ? (
            <BlogPostPage key={`${requestedLocale}:${blogSlug}`} slug={blogSlug} locale={requestedLocale} breadcrumbLocale={requestedLocale} page={page} />
          ) : jobSlug ? (
            <JobDetailPage key={`${requestedLocale}:${jobSlug}`} slug={jobSlug} locale={requestedLocale} breadcrumbLocale={requestedLocale} page={page} />
          ) : page.key === "studyAbroad" ? (
            <StudyAbroadPage locale={requestedLocale} />
          ) : page.key === "about" ? (
            <AboutPage locale={requestedLocale} />
          ) : page.key === "services" ? (
            <ServicesPage key={requestedLocale} locale={requestedLocale} />
          ) : page.key === "achievements" ? (
            <AchievementsPage key={requestedLocale} locale={requestedLocale} />
          ) : page.key === "blog" ? (
            <BlogPage key={requestedLocale} locale={requestedLocale} />
          ) : page.key === "jobs" ? (
            <JobsPage locale={requestedLocale} />
          ) : page.key === "scholarships" ? (
            <ScholarshipsPage key={requestedLocale} locale={requestedLocale} />
          ) : page.key === "partners" ? (
            <PartnersPage key={requestedLocale} locale={requestedLocale} />
          ) : page.key === "contact" ? (
            <ContactPage />
          ) : (
            <ContentPage pageKey={page.key} />
          )}
        </>
      )}
    </PublicLayout>
  );
}

const router = createBrowserRouter([{ path: "*", element: <RouteContent /> }], { basename: import.meta.env.BASE_URL });

export default function App() {
  return (
    <BrandingProvider>
      <FooterSettingsProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      </FooterSettingsProvider>
    </BrandingProvider>
  );
}

function AppRoute() {
  return <LocalizedSite />;
}

function RouteContent() {
  return <UnsavedChangesProvider>
    <NavigationProgress><AppRoute /></NavigationProgress>
    <Toaster closeButton position="top-right" richColors toastOptions={{ classNames: { toast: "!w-[80vw] !max-w-[80vw] sm:!w-[22rem] sm:!max-w-[22rem]", title: "md:!text-[0.8125rem] lg:!text-sm", description: "md:!text-xs lg:!text-[0.8125rem]" } }} />
  </UnsavedChangesProvider>;
}
