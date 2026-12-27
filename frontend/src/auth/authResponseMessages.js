const messages = {
  en: {
    INVALID_CREDENTIALS: {
      description: "Check your email address and password, then try again.",
      title: "Sign-in was not accepted",
      variant: "error",
    },
    LOGIN_THROTTLED: {
      description:
        "Too many sign-in attempts were made. Please wait before trying again.",
      title: "Sign-in is temporarily unavailable",
      variant: "locked",
    },
    MISSING_RESET_LINK: {
      description:
        "This link is incomplete. Request a new password-reset link and open it from your email.",
      title: "Reset link is incomplete",
      variant: "info",
    },
    NETWORK_ERROR: {
      description:
        "We could not reach the server. Check your connection and try again.",
      title: "Something went wrong",
      variant: "error",
    },
    PASSWORD_RESET: {
      description:
        "Your password has been updated. You can now sign in with the new password.",
      title: "Password reset complete",
      variant: "success",
    },
    PASSWORD_RESET_LINK_SENT: {
      description:
        "If an account matches, reset instructions may be sent when email delivery is available.",
      title: "Request received",
      variant: "info",
    },
    PASSWORD_RESET_THROTTLED: {
      description:
        "Too many password-reset requests were made. Please wait before trying again.",
      title: "Please try again later",
      variant: "locked",
    },
    RESET_LINK_INVALID: {
      description:
        "This reset link is invalid, expired, or has already been used. Request a new link to continue.",
      title: "This reset link cannot be used",
      variant: "error",
    },
    STATEFUL_ORIGIN_REQUIRED: {
      description:
        "This sign-in request must come from the configured Tawangar website.",
      title: "Sign-in is unavailable",
      variant: "error",
    },
  },
  fa: {
    INVALID_CREDENTIALS: {
      description: "نشانی ایمیل و رمز عبور را بررسی کرده و دوباره تلاش کنید.",
      title: "ورود پذیرفته نشد",
      variant: "error",
    },
    LOGIN_THROTTLED: {
      description:
        "تلاش‌های ورود بیش از حد بوده است. لطفاً کمی بعد دوباره تلاش کنید.",
      title: "ورود موقتاً در دسترس نیست",
      variant: "locked",
    },
    MISSING_RESET_LINK: {
      description:
        "این پیوند کامل نیست. پیوند تازهٔ بازنشانی رمز عبور درخواست کنید و آن را از ایمیل خود باز کنید.",
      title: "پیوند بازنشانی کامل نیست",
      variant: "info",
    },
    NETWORK_ERROR: {
      description:
        "ارتباط با سرور برقرار نشد. اتصال خود را بررسی کرده و دوباره تلاش کنید.",
      title: "مشکلی پیش آمد",
      variant: "error",
    },
    PASSWORD_RESET: {
      description:
        "رمز عبور شما به‌روزرسانی شد. اکنون می‌توانید با رمز عبور جدید وارد شوید.",
      title: "بازنشانی رمز عبور انجام شد",
      variant: "success",
    },
    PASSWORD_RESET_LINK_SENT: {
      description:
        "اگر حسابی با این نشانی مطابقت داشته باشد و ارسال ایمیل در دسترس باشد، ممکن است دستورالعمل بازنشانی ارسال شود.",
      title: "درخواست دریافت شد",
      variant: "info",
    },
    PASSWORD_RESET_THROTTLED: {
      description:
        "درخواست‌های بازنشانی رمز عبور بیش از حد بوده است. لطفاً کمی صبر کنید.",
      title: "لطفاً بعداً تلاش کنید",
      variant: "locked",
    },
    RESET_LINK_INVALID: {
      description:
        "این پیوند نامعتبر، منقضی یا قبلاً استفاده شده است. برای ادامه پیوند تازه درخواست کنید.",
      title: "از این پیوند بازنشانی نمی‌توان استفاده کرد",
      variant: "error",
    },
    STATEFUL_ORIGIN_REQUIRED: {
      description:
        "درخواست ورود باید از وب‌سایت پیکربندی‌شدهٔ Tawangar ارسال شود.",
      title: "ورود در دسترس نیست",
      variant: "error",
    },
  },
  ps: {
    INVALID_CREDENTIALS: {
      description: "خپل برېښنالیک او پټنوم وګورئ، بیا هڅه وکړئ.",
      title: "ننوتل ونه منل شول",
      variant: "error",
    },
    LOGIN_THROTTLED: {
      description:
        "د ننوتلو هڅې ډېرې شوې دي. مهرباني وکړئ لږ وروسته بیا هڅه وکړئ.",
      title: "ننوتل لنډمهاله شتون نه لري",
      variant: "locked",
    },
    MISSING_RESET_LINK: {
      description:
        "دا تړون بشپړ نه دی. د پټنوم د بیاټاکلو نوی تړون وغواړئ او له خپل برېښنالیکه یې پرانیزئ.",
      title: "د بیاټاکلو تړون بشپړ نه دی",
      variant: "info",
    },
    NETWORK_ERROR: {
      description:
        "له سرور سره اړیکه ټینګه نه شوه. خپله اړیکه وګورئ او بیا هڅه وکړئ.",
      title: "ستونزه پېښه شوه",
      variant: "error",
    },
    PASSWORD_RESET: {
      description: "ستاسو پټنوم نوی شو. اوس کولی شئ له نوي پټنوم سره ننوځئ.",
      title: "د پټنوم بیاټاکل بشپړ شول",
      variant: "success",
    },
    PASSWORD_RESET_LINK_SENT: {
      description:
        "که حساب له دې برېښنالیک سره برابر وي او د برېښنالیک لېږل فعال وي، کېدای شي د بیاټاکلو لارښوونې ولېږل شي.",
      title: "غوښتنه ترلاسه شوه",
      variant: "info",
    },
    PASSWORD_RESET_THROTTLED: {
      description:
        "د پټنوم د بیاټاکلو غوښتنې ډېرې شوې دي. مهرباني وکړئ لږ صبر وکړئ.",
      title: "مهرباني وکړئ وروسته هڅه وکړئ",
      variant: "locked",
    },
    RESET_LINK_INVALID: {
      description:
        "دا تړون ناسمه، زوړ یا مخکې کارول شوی دی. د دوام لپاره نوی تړون وغواړئ.",
      title: "دا د بیاټاکلو تړون کارېدلی نه شي",
      variant: "error",
    },
    STATEFUL_ORIGIN_REQUIRED: {
      description:
        "د ننوتلو غوښتنه باید د Tawangar له تنظیم شوې وېب‌پاڼې څخه راشي.",
      title: "ننوتل شتون نه لري",
      variant: "error",
    },
  },
};

const translatedResponses = {
  tr: {
    INVALID_CREDENTIALS: ["Giriş kabul edilmedi", "E-posta adresinizi ve şifrenizi kontrol edip tekrar deneyin."],
    LOGIN_THROTTLED: ["Giriş geçici olarak kullanılamıyor", "Çok fazla giriş denemesi yapıldı. Lütfen bekleyip tekrar deneyin."],
    MISSING_RESET_LINK: ["Sıfırlama bağlantısı eksik", "Yeni bir sıfırlama bağlantısı isteyin ve e-postanızdan açın."],
    NETWORK_ERROR: ["Bir sorun oluştu", "Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin."],
    PASSWORD_RESET: ["Şifre sıfırlandı", "Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz."],
    PASSWORD_RESET_LINK_SENT: ["İstek alındı", "Eşleşen bir hesap varsa ve e-posta hizmeti kullanılabiliyorsa sıfırlama talimatları gönderilebilir."],
    PASSWORD_RESET_THROTTLED: ["Lütfen daha sonra tekrar deneyin", "Çok fazla sıfırlama isteği yapıldı. Lütfen bekleyin."],
    RESET_LINK_INVALID: ["Bağlantı kullanılamıyor", "Bu bağlantı geçersiz, süresi dolmuş veya kullanılmış. Yeni bir bağlantı isteyin."],
    STATEFUL_ORIGIN_REQUIRED: ["Giriş kullanılamıyor", "Giriş isteği yapılandırılmış Tawangar web sitesinden gelmelidir."],
  },
  de: {
    INVALID_CREDENTIALS: ["Anmeldung fehlgeschlagen", "Prüfen Sie Ihre E-Mail-Adresse und Ihr Passwort und versuchen Sie es erneut."],
    LOGIN_THROTTLED: ["Anmeldung vorübergehend nicht verfügbar", "Es gab zu viele Anmeldeversuche. Bitte warten Sie und versuchen Sie es erneut."],
    MISSING_RESET_LINK: ["Link unvollständig", "Fordern Sie einen neuen Link an und öffnen Sie ihn aus Ihrer E-Mail."],
    NETWORK_ERROR: ["Ein Fehler ist aufgetreten", "Der Server ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut."],
    PASSWORD_RESET: ["Passwort zurückgesetzt", "Ihr Passwort wurde aktualisiert. Sie können sich jetzt damit anmelden."],
    PASSWORD_RESET_LINK_SENT: ["Anfrage erhalten", "Falls ein passendes Konto existiert und der E-Mail-Versand verfügbar ist, können Anweisungen gesendet werden."],
    PASSWORD_RESET_THROTTLED: ["Bitte versuchen Sie es später erneut", "Es gab zu viele Anfragen. Bitte warten Sie."],
    RESET_LINK_INVALID: ["Link nicht verwendbar", "Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet. Fordern Sie einen neuen Link an."],
    STATEFUL_ORIGIN_REQUIRED: ["Anmeldung nicht verfügbar", "Die Anfrage muss von der konfigurierten Tawangar-Website stammen."],
  },
};

export function authResponseMessage(locale, code) {
  const translated = translatedResponses[locale]?.[code];
  if (translated) return { ...messages.en[code], title: translated[0], description: translated[1] };
  return (
    messages[locale]?.[code] ?? messages.en[code] ?? messages.en.NETWORK_ERROR
  );
}
