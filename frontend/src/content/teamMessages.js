import { achievementText } from "./achievementMessages";

export { achievementText as teamText };

const keys = ["title", "description", "create", "edit", "name", "role", "image", "order", "journey", "search", "loading", "failed", "saveFailed", "saved", "deleted", "deleteFailed", "deleteTitle", "deleteDescription", "empty", "emptyDescription", "imageRequired", "required", "missing", "created", "email"];
const labels = {
  en: ["Team", "Manage team members and their display order.", "Add team member", "Edit team member", "Name", "Role", "Photo", "Display order", "Meet Our Team", "Search team members", "Loading team members", "Could not load team members.", "Could not save the team member.", "Team member saved.", "Team member deleted.", "Could not delete the team member.", "Delete this team member?", "The team member will be removed; the image stays in the media library.", "No team members yet", "Add a team member to show them on the website.", "Choose an image.", "Choose an image and enter a valid display order.", "Not provided", "Created at", "Email"],
  fa: ["تیم", "اعضای تیم و ترتیب نمایش آن‌ها را مدیریت کنید.", "افزودن عضو تیم", "ویرایش عضو تیم", "نام", "سمت", "تصویر", "ترتیب نمایش", "با تیم ما آشنا شوید", "جستجوی اعضای تیم", "در حال بارگذاری اعضای تیم", "بارگذاری اعضای تیم انجام نشد.", "عضو تیم ذخیره نشد.", "عضو تیم ذخیره شد.", "عضو تیم حذف شد.", "عضو تیم حذف نشد.", "این عضو تیم حذف شود؟", "عضو تیم حذف می‌شود؛ تصویر در کتابخانه باقی می‌ماند.", "هنوز عضوی وجود ندارد", "برای نمایش در سایت یک عضو اضافه کنید.", "یک تصویر انتخاب کنید.", "تصویر و ترتیب معتبر انتخاب کنید.", "وارد نشده", "تاریخ ایجاد", "ایمیل"],
  ps: ["ټیم", "د ټیم غړي او د ښودلو ترتیب اداره کړئ.", "د ټیم غړی زیات کړئ", "د ټیم غړی سم کړئ", "نوم", "دنده", "انځور", "د ښودلو ترتیب", "زموږ له ټیم سره وپېژنئ", "د ټیم غړي ولټوئ", "د ټیم غړي پورته کېږي", "د ټیم غړي پورته نه شول.", "د ټیم غړی خوندي نه شو.", "د ټیم غړی خوندي شو.", "د ټیم غړی ړنګ شو.", "د ټیم غړی ړنګ نه شو.", "دا د ټیم غړی ړنګ شي؟", "غړی ړنګېږي؛ انځور په کتابتون کې پاتې کېږي.", "تر اوسه د ټیم غړي نشته", "په وېبپاڼه کې د ښودلو لپاره غړی زیات کړئ.", "انځور وټاکئ.", "انځور او سم ترتیب وټاکئ.", "نه دي ورکړل شوي", "د جوړېدو نېټه", "برېښنالیک"],
  tr: ["Ekip", "Ekip üyelerini ve görüntülenme sırasını yönetin.", "Ekip üyesi ekle", "Ekip üyesini düzenle", "Ad", "Görev", "Fotoğraf", "Görüntüleme sırası", "Ekibimizle Tanışın", "Ekip üyelerini ara", "Ekip üyeleri yükleniyor", "Ekip üyeleri yüklenemedi.", "Ekip üyesi kaydedilemedi.", "Ekip üyesi kaydedildi.", "Ekip üyesi silindi.", "Ekip üyesi silinemedi.", "Bu ekip üyesi silinsin mi?", "Ekip üyesi silinir; görsel medya kitaplığında kalır.", "Henüz ekip üyesi yok", "Web sitesinde göstermek için bir ekip üyesi ekleyin.", "Bir görsel seçin.", "Bir görsel ve geçerli bir sıra seçin.", "Belirtilmedi", "Oluşturulma tarihi", "E-posta"],
  de: ["Team", "Teammitglieder und ihre Reihenfolge verwalten.", "Teammitglied hinzufügen", "Teammitglied bearbeiten", "Name", "Rolle", "Foto", "Anzeigereihenfolge", "Unser Team", "Teammitglieder suchen", "Teammitglieder werden geladen", "Teammitglieder konnten nicht geladen werden.", "Teammitglied konnte nicht gespeichert werden.", "Teammitglied gespeichert.", "Teammitglied gelöscht.", "Teammitglied konnte nicht gelöscht werden.", "Dieses Teammitglied löschen?", "Das Teammitglied wird entfernt; das Bild bleibt in der Mediathek.", "Noch keine Teammitglieder", "Fügen Sie ein Teammitglied für die Website hinzu.", "Wählen Sie ein Bild aus.", "Wählen Sie ein Bild und eine gültige Reihenfolge.", "Nicht angegeben", "Erstellt am", "E-Mail"],
};

export const teamMessages = Object.fromEntries(Object.entries(labels).map(([locale, values]) => [locale, Object.fromEntries(keys.map((key, index) => [key, values[index]]))]));

teamMessages.en.required = "Enter a valid display order and check the field limits.";
teamMessages.fa.required = "ترتیب نمایش معتبر وارد کنید و محدودیت فیلدها را بررسی کنید.";
teamMessages.ps.required = "د ښودلو سم ترتیب ولیکئ او د برخو محدودیتونه وګورئ.";
teamMessages.tr.required = "Geçerli bir sıra girin ve alan sınırlarını kontrol edin.";
teamMessages.de.required = "Geben Sie eine gültige Reihenfolge ein und prüfen Sie die Feldbegrenzungen.";

teamMessages.en.phone = "Phone number";
teamMessages.fa.phone = "شماره تلفن";
teamMessages.ps.phone = "د تلیفون شمېره";
teamMessages.tr.phone = "Telefon numarası";
teamMessages.de.phone = "Telefonnummer";
