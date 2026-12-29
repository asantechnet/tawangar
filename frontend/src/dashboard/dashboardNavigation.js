import {
  BriefcaseBusiness,
  FileText,
  House,
  Image,
  Info,
  LayoutDashboard,
  Mail,
  MessageCircleHeart,
  PanelTop,
  Newspaper,
  Palette,
  UserRound,
  Wrench,
  Award,
  GraduationCap,
  Handshake,
  Plane,
  ListChecks,
  Users,
} from "lucide-react";

export const dashboardNavigation = [
  { key: "overview", path: "", icon: LayoutDashboard, group: "primary" },
  { key: "home", path: "home", icon: House, group: "content" },
  { key: "studyAbroad", path: "study-abroad", icon: Plane, group: "content" },
  { key: "about", path: "about", icon: Info, group: "about" },
  { key: "services", path: "services", icon: Wrench, group: "content" },
  { key: "team", path: "team-members", icon: Users, group: "about" },
  { key: "process", path: "process", icon: ListChecks, group: "about" },
  { key: "achievements", path: "achievements", icon: Award, group: "about" },
  { key: "scholarships", path: "scholarships", icon: GraduationCap, group: "content" },
  { key: "partners", path: "partners", icon: Handshake, group: "about" },
  { key: "blog", path: "blog", icon: Newspaper, group: "content" },
  { key: "jobs", path: "jobs", icon: BriefcaseBusiness, group: "content" },
  { key: "testimonial", path: "testimonial", icon: MessageCircleHeart, group: "content" },
  { key: "banner", path: "banner", icon: PanelTop, group: "setup" },
  { key: "branding", path: "branding", icon: Palette, group: "setup" },
  { key: "footer", path: "footer", icon: FileText, group: "setup" },
  { key: "media", path: "media", icon: Image, group: "setup" },
  { key: "emailConfiguration", path: "email-configuration", icon: Mail, group: "setup" },
  { key: "profile", path: "profile", icon: UserRound, group: "account" },
];

export function getDashboardItem(path = "") {
  if (path.startsWith("blog/")) return dashboardNavigation.find((item) => item.key === "blog");
  if (path.startsWith("services/")) return dashboardNavigation.find((item) => item.key === "services");
  if (path.startsWith("process/")) return dashboardNavigation.find((item) => item.key === "process");
  if (path.startsWith("team-members/")) return dashboardNavigation.find((item) => item.key === "team");
  if (path.startsWith("achievements/")) return dashboardNavigation.find((item) => item.key === "achievements");
  for (const item of dashboardNavigation) {
    if (item.path === path) return item;
  }

  return dashboardNavigation[0];
}
