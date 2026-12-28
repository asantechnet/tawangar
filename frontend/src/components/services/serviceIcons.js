import { Award, Book, BookMarked, BookOpenCheck, BriefcaseBusiness, Building2, ClipboardCheck, ClipboardList, FileCheck2, Globe2, GraduationCap, Handshake, Headset, Landmark, Languages, Library, Lightbulb, MapPin, NotebookPen, Plane, School, UserRoundCheck, Users, Wallet, BookOpen, House, LifeBuoy, BadgeCheck, BookOpenText, CalendarDays, CircleHelp, Compass, FileText, FileSignature, FolderOpen, IdCard, Laptop, Luggage, Mail, Map, MessageCircle, MessagesSquare, NotebookTabs, Presentation, Search, Send, ShieldCheck, Stamp, Target, University } from "lucide-react";

export const serviceIcons = {
  education: GraduationCap, consulting: Headset, course: BookOpen, hosting: House, documentation: FileCheck2, visa: Plane, student: LifeBuoy,
  school: School, book: Book, globe: Globe2, users: Users, briefcase: BriefcaseBusiness, languages: Languages, library: Library, "map-pin": MapPin,
  "clipboard-check": ClipboardCheck, "clipboard-list": ClipboardList, "book-open-check": BookOpenCheck, "book-marked": BookMarked,
  notebook: NotebookPen, award: Award, landmark: Landmark, handshake: Handshake, lightbulb: Lightbulb, wallet: Wallet, "user-check": UserRoundCheck, building: Building2,
  certificate: BadgeCheck, reading: BookOpenText, calendar: CalendarDays, help: CircleHelp, compass: Compass, file: FileText, signature: FileSignature, folder: FolderOpen, identity: IdCard, online: Laptop, luggage: Luggage, email: Mail, map: Map, message: MessageCircle, discussion: MessagesSquare, subjects: NotebookTabs, training: Presentation, search: Search, application: Send, protection: ShieldCheck, stamp: Stamp, target: Target, university: University,
};

export const serviceIconLabels = Object.fromEntries(Object.keys(serviceIcons).map((key) => [key, key.replaceAll("-", " ")]));
