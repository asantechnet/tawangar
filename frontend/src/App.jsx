import FooterSettingsProvider from "./content/FooterSettingsProvider";
import { lazy, Suspense } from "react";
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
import useSiteMetadata from "./lib/useSiteMetadata";

import { getAuthRoute } from "./auth/authRoutes";
import AuthPageSkeleton from "./auth/AuthPageSkeleton";
import { AuthProvider } from "./auth/AuthProvider";
import BrandingProvider from "./branding/BrandingProvider";

const FooterSettingsPage = lazy(() => import("./dashboard/pages/FooterSettingsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const ContentPage = lazy(() => import("./pages/ContentPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const JobDetailPage = lazy(() => import("./pages/JobDetailPage"));
const JobsPage = lazy(() => import("./pages/JobsPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const ServiceDetailPage = lazy(() => import("./pages/ServiceDetailPage"));
const StudyAbroadPage = lazy(() => import("./pages/StudyAbroadPage"));
const StudyCountryDetailPage = lazy(() => import("./pages/StudyCountryDetailPage"));
const PartnersPage = lazy(() => import("./pages/CatalogPages").then((module) => ({ default: module.PartnersPage })));
const ScholarshipsPage = lazy(() => import("./pages/CatalogPages").then((module) => ({ default: module.ScholarshipsPage })));
const ScholarshipDetailPage = lazy(() => import("./pages/CatalogPages").then((module) => ({ default: module.ScholarshipDetailPage })));
const DashboardLayout = lazy(() => import("./dashboard/layouts/DashboardLayout"));
const DashboardOverviewPage = lazy(() => import("./dashboard/pages/DashboardOverviewPage"));
const DashboardPlaceholderPage = lazy(() => import("./dashboard/pages/DashboardPlaceholderPage"));
const AdministratorProfilePage = lazy(() => import("./dashboard/pages/AdministratorProfilePage"));
const BrandingSettingsPage = lazy(() => import("./dashboard/pages/BrandingSettingsPage"));
const MediaLibraryPage = lazy(() => import("./dashboard/pages/MediaLibraryPage"));
const BlogListPage = lazy(() => import("./dashboard/pages/BlogListPage"));
const BlogEditorPage = lazy(() => import("./dashboard/pages/BlogEditorPage"));
const ServiceListPage = lazy(() => import("./dashboard/pages/ServiceListPage"));
const ServiceEditorPage = lazy(() => import("./dashboard/pages/ServiceEditorPage"));
const ProcessListPage = lazy(() => import("./dashboard/pages/ProcessListPage").then((module) => ({ default: module.ProcessListPage })));
const ProcessEditorPage = lazy(() => import("./dashboard/pages/ProcessEditorPage"));
const TeamListPage = lazy(() => import("./dashboard/pages/TeamListPage"));
const TeamEditorPage = lazy(() => import("./dashboard/pages/TeamEditorPage"));
const AchievementListPage = lazy(() => import("./dashboard/pages/AchievementListPage"));
const AchievementEditorPage = lazy(() => import("./dashboard/pages/AchievementEditorPage"));
const TestimonialListPage = lazy(() => import("./dashboard/pages/TestimonialListPage"));
const TestimonialEditorPage = lazy(() => import("./dashboard/pages/TestimonialEditorPage"));
const StudyCountryListPage = lazy(() => import("./dashboard/pages/StudyCountryListPage"));
const StudyCountryEditorPage = lazy(() => import("./dashboard/pages/StudyCountryEditorPage"));
const JobListPage = lazy(() => import("./dashboard/pages/JobListPage"));
const JobEditorPage = lazy(() => import("./dashboard/pages/JobEditorPage"));
const CatalogListPage = lazy(() => import("./dashboard/pages/CatalogDashboardPages").then((module) => ({ default: module.CatalogListPage })));
const ScholarshipEditorPage = lazy(() => import("./dashboard/pages/CatalogDashboardPages").then((module) => ({ default: module.ScholarshipEditorPage })));
const SectionSettingsPage = lazy(() => import("./dashboard/pages/SectionSettingsPage"));
const EmailConfigurationPage = lazy(() => import("./dashboard/pages/EmailConfigurationPage"));
const AboutSettingsPage = lazy(() => import("./dashboard/pages/AboutSettingsPage"));
const HomeHeroSettingsPage = lazy(() => import("./dashboard/pages/HomeHeroSettingsPage"));
const AuthPages = lazy(() => import("./auth/AuthPages"));
const DashboardAccess = lazy(() => import("./auth/DashboardAccess").then((module) => ({ default: module.DashboardAccess })));
const LoginAccess = lazy(() => import("./auth/DashboardAccess").then((module) => ({ default: module.LoginAccess })));

function LocalizedSite() {
  const { pathname, search } = useLocation();
  useSiteMetadata(pathname);
  const { locale: requestedLocale, slug, page, blogSlug, jobSlug, studyCountrySlug, serviceSlug, scholarshipSlug, dashboardPath } =
    parseLocalizedPath(pathname);
  // Turkish and German content is not yet available in the existing CMS.
  const locale = requestedLocale === "tr" || requestedLocale === "de" ? "en" : requestedLocale;

  const authRoute = getAuthRoute(dashboardPath);

  if (authRoute) {
    const authPage = <AuthPages locale={locale} route={authRoute} />;

    return (
      <Suspense fallback={<AuthPageSkeleton locale={locale} form={authRoute.page} />}>
        {authRoute.page === "login"
          ? <LoginAccess locale={locale}>{authPage}</LoginAccess>
          : authPage}
      </Suspense>
    );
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
      <Suspense fallback={null}>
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
      </Suspense>
    );
  }

  if (
    !page
  ) {
    return (
      <PublicLayout locale={requestedLocale} slug={slug} hideChrome>
        <Suspense fallback={null}><NotFoundPage locale={locale} /></Suspense>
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
          <Suspense fallback={null}>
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
          </Suspense>
        </>
      )}
    </PublicLayout>
  );
}

const router = createBrowserRouter([{ path: "*", element: <RouteContent /> }], { basename: import.meta.env.VITE_ROUTER_BASE_PATH || "/" });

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
