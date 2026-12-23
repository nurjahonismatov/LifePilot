import type { Language } from '../types';

export interface TranslationDict {
  appName: string;
  tagline: string;
  nav: {
    dashboard: string;
    tasks: string;
    reminders: string;
    calendar: string;
    planner: string;
    habits: string;
    statistics: string;
    settings: string;
  };
  header: {
    searchPlaceholder: string;
    noSearchResults: string;
    clearSearch: string;
    addNewTask: string;
    notifications: string;
    markAllRead: string;
    lightMode: string;
    darkMode: string;
    profileMenu: string;
    logout: string;
    installApp: string;
    installIos: string;
    iosInstallTitle: string;
    iosInstallStep1: string;
    iosInstallStep2: string;
    close: string;
  };
  auth: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    loginTab: string;
    signupTab: string;
    forgotTab: string;
    fullName: string;
    email: string;
    password: string;
    signInBtn: string;
    signUpBtn: string;
    sendResetBtn: string;
    continueGoogle: string;
    continueGuest: string;
    guestModeNote: string;
    orDivider: string;
    resetSent: string;
    backToLogin: string;
    verifyBannerTitle: string;
    verifyBannerDesc: string;
    resendVerify: string;
    verifySent: string;
    emailAuthDisabledHint: string;
    unauthorizedDomainHint: string;
    invalidCredentials: string;
    genericAuthError: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    confirm: string;
    restore: string;
    complete: string;
    completed: string;
    pending: string;
    overdue: string;
    active: string;
    paused: string;
    pause: string;
    resume: string;
    all: string;
    today: string;
    tomorrow: string;
    thisWeek: string;
    upcoming: string;
    past: string;
    date: string;
    time: string;
    title: string;
    description: string;
    notes: string;
    category: string;
    priority: string;
    status: string;
    actions: string;
    none: string;
    loading: string;
    offlineBanner: string;
    confirmDeleteTitle: string;
    confirmDeleteMessage: string;
    viewAll: string;
    noData: string;
    addFirst: string;
    days: string;
    streak: string;
    goal: string;
    refresh: string;
  };
  priorities: {
    low: string;
    normal: string;
    high: string;
    urgent: string;
  };
  categories: {
    personal: string;
    work: string;
    education: string;
    health: string;
    family: string;
    other: string;
  };
  repeats: {
    none: string;
    daily: string;
    weekly: string;
    monthly: string;
    yearly: string;
    custom: string;
  };
  sounds: {
    chime: string;
    bell: string;
    pulse: string;
    soft: string;
    none: string;
    preview: string;
  };
  weekdaysShort: string[];
  months: string[];
  dashboard: {
    title: string;
    recentNotifications: string;
    upcomingEvents: string;
    quickOverview: string;
    selectedAgenda: string;
    dailySchedule: string;
    todaysTasks: string;
    upcomingReminders: string;
    dailyProgress: string;
    noNotifications: string;
    noUpcoming: string;
    noAgendaItems: string;
    noTasksToday: string;
    noReminders: string;
    tasksCompletedLabel: string;
    activeRemindersLabel: string;
    habitsDoneLabel: string;
    overdueLabel: string;
    openPlanner: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    newTask: string;
    editTask: string;
    sortLabel: string;
    sortDate: string;
    sortPriority: string;
    sortTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    createdMsg: string;
    updatedMsg: string;
    deletedMsg: string;
    completedMsg: string;
    restoredMsg: string;
  };
  reminders: {
    title: string;
    subtitle: string;
    newReminder: string;
    editReminder: string;
    repeatLabel: string;
    customInterval: string;
    soundEnabled: string;
    soundChoice: string;
    quickPresets: string;
    preset10m: string;
    presetTomorrow: string;
    preset7d: string;
    preset15d: string;
    preset30d: string;
    emptyTitle: string;
    emptyDesc: string;
    permissionTitle: string;
    permissionGranted: string;
    permissionDenied: string;
    permissionDefault: string;
    enableNotifications: string;
    soundLimitationNote: string;
    testNotification: string;
    backendNote: string;
    createdMsg: string;
    updatedMsg: string;
    deletedMsg: string;
  };
  calendar: {
    title: string;
    subtitle: string;
    monthView: string;
    weekView: string;
    dayView: string;
    goToday: string;
    agendaFor: string;
    addTaskHere: string;
    addReminderHere: string;
    noItemsOnDate: string;
    tasksLabel: string;
    remindersLabel: string;
    plannerLabel: string;
  };
  planner: {
    title: string;
    subtitle: string;
    newActivity: string;
    editActivity: string;
    startTime: string;
    endTime: string;
    emptyTitle: string;
    emptyDesc: string;
    createdMsg: string;
    updatedMsg: string;
    deletedMsg: string;
    suggestedTemplates: string;
    templateMorning: string;
    templateFocus: string;
    templateExercise: string;
  };
  habits: {
    title: string;
    subtitle: string;
    newHabit: string;
    editHabit: string;
    habitName: string;
    frequency: string;
    daily: string;
    weekly: string;
    goalPerPeriod: string;
    markToday: string;
    doneToday: string;
    last7Days: string;
    emptyTitle: string;
    emptyDesc: string;
    createdMsg: string;
    updatedMsg: string;
    deletedMsg: string;
    streakDays: string;
    thisWeekProgress: string;
  };
  statistics: {
    title: string;
    subtitle: string;
    totalTasks: string;
    completedTasks: string;
    pendingTasks: string;
    overdueTasks: string;
    totalReminders: string;
    dailyCompletionRate: string;
    habitCompletionRate: string;
    weeklyProductivity: string;
    monthlyProductivity: string;
    categoryBreakdown: string;
    priorityBreakdown: string;
    completedSeries: string;
    pendingSeries: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceSection: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    languageSection: string;
    languageLabel: string;
    notificationsSection: string;
    browserNotifications: string;
    soundToggle: string;
    soundSelect: string;
    reminderLead: string;
    minutesBefore: string;
    soundPlatformNote: string;
    accountSection: string;
    displayName: string;
    photoUrl: string;
    timeZone: string;
    passwordResetLabel: string;
    sendPasswordReset: string;
    saveProfile: string;
    profileSaved: string;
    dataSection: string;
    exportData: string;
    exportSuccess: string;
    deleteAllData: string;
    deleteAllConfirm: string;
    deleteAllDone: string;
    deleteAccount: string;
    deleteAccountConfirm: string;
  };
}

export const translations: Record<Language, TranslationDict> = {
  uz: {
    appName: 'LifePilot',
    tagline: 'Shaxsiy samaradorlik va kunlik rejalashtirish platformasi',
    nav: {
      dashboard: 'Bosh sahifa',
      tasks: 'Vazifalarim',
      reminders: 'Eslatmalar',
      calendar: 'Kalendar',
      planner: 'Kunlik reja',
      habits: 'Odatlar',
      statistics: 'Statistika',
      settings: 'Sozlamalar',
    },
    header: {
      searchPlaceholder: 'Vazifa, eslatma yoki odat qidirish...',
      noSearchResults: 'Hech narsa topilmadi',
      clearSearch: 'Tozalash',
      addNewTask: 'Yangi vazifa',
      notifications: 'Bildirishnomalar',
      markAllRead: 'Hammasini o‘qildi',
      lightMode: 'Yorug‘ rejim',
      darkMode: 'Qorong‘i rejim',
      profileMenu: 'Profil',
      logout: 'Chiqish',
      installApp: 'Ilovani o‘rnatish',
      installIos: 'iOS da o‘rnatish',
      iosInstallTitle: 'iPhone / iPad ga o‘rnatish',
      iosInstallStep1: '1. Safari pastki panelidagi Ulashish (Share) tugmasini bosing.',
      iosInstallStep2: '2. Pastga tushib «Bosh ekranga qo‘shish» bandini tanlang.',
      close: 'Yopish',
    },
    auth: {
      welcomeTitle: 'LifePilot ga xush kelibsiz',
      welcomeSubtitle: 'Kuningizni tartibga soling, eslatmalarni rejalashtiring va barcha qurilmalarda sinxronlashtiring.',
      loginTab: 'Kirish',
      signupTab: 'Ro‘yxatdan o‘tish',
      forgotTab: 'Parolni tiklash',
      fullName: 'Ism va familiya',
      email: 'Elektron pochta',
      password: 'Parol',
      signInBtn: 'Tizimga kirish',
      signUpBtn: 'Hisob yaratish',
      sendResetBtn: 'Tiklash havolasini yuborish',
      continueGoogle: 'Google orqali davom etish',
      continueGuest: 'Ro‘yxatdan o‘tmasdan davom etish',
      guestModeNote: 'Mehmon rejimi — ma’lumotlar qurilmangizda saqlanadi',
      orDivider: 'yoki',
      resetSent: 'Parolni tiklash havolasi pochtangizga yuborildi.',
      backToLogin: 'Kirishga qaytish',
      verifyBannerTitle: 'Elektron pochtangizni tasdiqlang',
      verifyBannerDesc: 'Ma’lumotlaringizni bulutda xavfsiz saqlash uchun pochtangizga yuborilgan tasdiqlash havolasini oching.',
      resendVerify: 'Qayta yuborish',
      verifySent: 'Tasdiqlash xati qayta yuborildi.',
      emailAuthDisabledHint: 'Firebase Console da Email/Password autentifikatsiyasi yoqilmagan. Google orqali kiring yoki loyiha sozlamalaridan yoqing.',
      unauthorizedDomainHint: 'Ushbu domen Firebase Authentication → Settings → Authorized domains ro‘yxatiga qo‘shilmagan:',
      invalidCredentials: 'Elektron pochta yoki parol noto‘g‘ri.',
      genericAuthError: 'Autentifikatsiya xatosi yuz berdi. Qaytadan urinib ko‘ring.',
    },
    common: {
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      delete: 'O‘chirish',
      edit: 'Tahrirlash',
      create: 'Yaratish',
      confirm: 'Tasdiqlash',
      restore: 'Tiklash',
      complete: 'Bajarish',
      completed: 'Bajarilgan',
      pending: 'Kutilmoqda',
      overdue: 'Muddati o‘tgan',
      active: 'Faol',
      paused: 'To‘xtatilgan',
      pause: 'To‘xtatish',
      resume: 'Davom ettirish',
      all: 'Barchasi',
      today: 'Bugun',
      tomorrow: 'Ertaga',
      thisWeek: 'Shu hafta',
      upcoming: 'Kelgusi',
      past: 'O‘tgan',
      date: 'Sana',
      time: 'Vaqt',
      title: 'Sarlavha',
      description: 'Tavsif',
      notes: 'Qo‘shimcha eslatmalar',
      category: 'Kategoriya',
      priority: 'Muhimlik',
      status: 'Holat',
      actions: 'Amallar',
      none: 'Yo‘q',
      loading: 'Yuklanmoqda...',
      offlineBanner: 'Oflayn rejim — keshlangan ma’lumotlar ko‘rsatilmoqda.',
      confirmDeleteTitle: 'O‘chirishni tasdiqlang',
      confirmDeleteMessage: 'Ushbu yozuvni butunlay o‘chirishni xohlaysizmi? Bu amalni ortga qaytarib bo‘lmaydi.',
      viewAll: 'Barchasini ko‘rish',
      noData: 'Ma’lumot yo‘q',
      addFirst: 'Birinchisini qo‘shish',
      days: 'kun',
      streak: 'Ketma-ketlik',
      goal: 'Maqsad',
      refresh: 'Yangilash',
    },
    priorities: {
      low: 'Past',
      normal: 'Oddiy',
      high: 'Yuqori',
      urgent: 'Shoshilinch',
    },
    categories: {
      personal: 'Shaxsiy',
      work: 'Ish',
      education: 'Ta’lim',
      health: 'Salomatlik',
      family: 'Oila',
      other: 'Boshqa',
    },
    repeats: {
      none: 'Takrorlanmaydi',
      daily: 'Har kuni',
      weekly: 'Har hafta',
      monthly: 'Har oy',
      yearly: 'Har yil',
      custom: 'Maxsus jadval',
    },
    sounds: {
      chime: 'Mayin jiringlash',
      bell: 'Qo‘ng‘iroq',
      pulse: 'Qisqa signal',
      soft: 'Tinch ohang',
      none: 'Ovoziz',
      preview: 'Tinglab ko‘rish',
    },
    weekdaysShort: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
    months: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
    dashboard: {
      title: 'Bosh sahifa',
      recentNotifications: 'So‘nggi bildirishnomalar',
      upcomingEvents: 'Yaqinlashayotgan voqealar',
      quickOverview: 'Tezkor ko‘rinish',
      selectedAgenda: 'Tanlangan kun rejasi',
      dailySchedule: 'Kunlik jadval',
      todaysTasks: 'Bugungi vazifalar',
      upcomingReminders: 'Kelgusi eslatmalar',
      dailyProgress: 'Kunlik progress',
      noNotifications: 'Yangi bildirishnomalar yo‘q',
      noUpcoming: 'Yaqin voqealar yo‘q',
      noAgendaItems: 'Bu kunga vazifa yoki eslatma belgilanmagan',
      noTasksToday: 'Bugunga vazifalar qo‘shilmagan',
      noReminders: 'Faol eslatmalar yo‘q',
      tasksCompletedLabel: 'Bajarilgan vazifalar',
      activeRemindersLabel: 'Faol eslatmalar',
      habitsDoneLabel: 'Bugungi odatlar',
      overdueLabel: 'Muddati o‘tgan',
      openPlanner: 'Kunlik rejani ochish',
    },
    tasks: {
      title: 'Vazifalarim',
      subtitle: 'Kundalik ishlaringizni muhimlik va kategoriya bo‘yicha boshqaring.',
      newTask: 'Yangi vazifa',
      editTask: 'Vazifani tahrirlash',
      sortLabel: 'Saralash',
      sortDate: 'Sana bo‘yicha',
      sortPriority: 'Muhimlik bo‘yicha',
      sortTitle: 'Nomi bo‘yicha',
      emptyTitle: 'Vazifalar topilmadi',
      emptyDesc: 'Filtrlarni o‘zgartiring yoki birinchi vazifangizni yarating.',
      createdMsg: 'Vazifa qo‘shildi',
      updatedMsg: 'Vazifa yangilandi',
      deletedMsg: 'Vazifa o‘chirildi',
      completedMsg: 'Vazifa bajarildi',
      restoredMsg: 'Vazifa tiklandi',
    },
    reminders: {
      title: 'Eslatmalar',
      subtitle: '30 kundan ortiq oldindan va takrorlanuvchi eslatmalarni rejalashtiring.',
      newReminder: 'Yangi eslatma',
      editReminder: 'Eslatmani tahrirlash',
      repeatLabel: 'Takrorlash',
      customInterval: 'Har necha kunda',
      soundEnabled: 'Eslatma ovozi',
      soundChoice: 'Ohang turi',
      quickPresets: 'Tezkor tanlash',
      preset10m: '+10 daqiqa',
      presetTomorrow: 'Ertaga',
      preset7d: '+7 kun',
      preset15d: '+15 kun',
      preset30d: '+30 kun',
      emptyTitle: 'Eslatmalar yo‘q',
      emptyDesc: 'Kelajakdagi muhim vaqtlarni o‘tkazib yubormaslik uchun eslatma qo‘shing.',
      permissionTitle: 'Brauzer bildirishnomalari',
      permissionGranted: 'Ruxsat berilgan',
      permissionDenied: 'Bloklangan — brauzer sozlamalaridan yoqing',
      permissionDefault: 'Hali ruxsat berilmagan',
      enableNotifications: 'Bildirishnomalarni yoqish',
      soundLimitationNote: 'Brauzer yopiq bo‘lganda tizim ovozi ishlatiladi; maxsus ohang faqat ilova ochiq bo‘lganda kafolatlanadi.',
      testNotification: 'Sinov bildirishnomasi',
      backendNote: 'Brauzer yopiq holatda ham ishlashi uchun backend Cloud Functions + FCM kodi loyihadagi backend/firebase-functions papkasida tayyor.',
      createdMsg: 'Eslatma yaratildi',
      updatedMsg: 'Eslatma yangilandi',
      deletedMsg: 'Eslatma o‘chirildi',
    },
    calendar: {
      title: 'Kalendar',
      subtitle: 'Oylik, haftalik va kunlik ko‘rinishda rejalaringizni kuzating.',
      monthView: 'Oy',
      weekView: 'Hafta',
      dayView: 'Kun',
      goToday: 'Bugun',
      agendaFor: 'Kunlik tafsilotlar',
      addTaskHere: 'Vazifa qo‘shish',
      addReminderHere: 'Eslatma qo‘shish',
      noItemsOnDate: 'Tanlangan kunda reja yo‘q',
      tasksLabel: 'Vazifalar',
      remindersLabel: 'Eslatmalar',
      plannerLabel: 'Jadval',
    },
    planner: {
      title: 'Kunlik reja',
      subtitle: 'Kuningizni soatbay bloklar bilan erkin tashkil eting.',
      newActivity: 'Mashg‘ulot qo‘shish',
      editActivity: 'Mashg‘ulotni tahrirlash',
      startTime: 'Boshlanish vaqti',
      endTime: 'Tugash vaqti',
      emptyTitle: 'Bu kun bo‘sh',
      emptyDesc: 'Soatbay jadval yaratish uchun birinchi mashg‘ulotingizni qo‘shing.',
      createdMsg: 'Mashg‘ulot qo‘shildi',
      updatedMsg: 'Mashg‘ulot yangilandi',
      deletedMsg: 'Mashg‘ulot o‘chirildi',
      suggestedTemplates: 'Tezkor shablonlar',
      templateMorning: 'Ertalabki mutolaa',
      templateFocus: 'Asosiy ish bloki',
      templateExercise: 'Jismoniy mashq',
    },
    habits: {
      title: 'Odatlar',
      subtitle: 'Foydali odatlarni shakllantiring va ketma-ketlikni saqlang.',
      newHabit: 'Yangi odat',
      editHabit: 'Odatni tahrirlash',
      habitName: 'Odat nomi',
      frequency: 'Davriylik',
      daily: 'Kunlik',
      weekly: 'Haftalik',
      goalPerPeriod: 'Davr uchun maqsad',
      markToday: 'Bugun bajarish',
      doneToday: 'Bugun bajarildi',
      last7Days: 'Oxirgi 7 kun',
      emptyTitle: 'Odatlar qo‘shilmagan',
      emptyDesc: 'Kitob o‘qish, ingliz tili yoki sport kabi odatlarni qo‘shib boshlang.',
      createdMsg: 'Odat qo‘shildi',
      updatedMsg: 'Odat yangilandi',
      deletedMsg: 'Odat o‘chirildi',
      streakDays: 'kun ketma-ket',
      thisWeekProgress: 'Shu hafta',
    },
    statistics: {
      title: 'Statistika',
      subtitle: 'Vazifalar, eslatmalar va odatlar samaradorligi bo‘yicha jonli tahlil.',
      totalTasks: 'Jami vazifalar',
      completedTasks: 'Bajarilgan',
      pendingTasks: 'Kutilayotgan',
      overdueTasks: 'Muddati o‘tgan',
      totalReminders: 'Eslatmalar',
      dailyCompletionRate: 'Bugungi ko‘rsatkich',
      habitCompletionRate: 'Odatlar bajarilishi',
      weeklyProductivity: 'Haftalik samaradorlik',
      monthlyProductivity: 'Oylik dinamika',
      categoryBreakdown: 'Kategoriyalar kesimida',
      priorityBreakdown: 'Muhimlik darajalari',
      completedSeries: 'Bajarilgan',
      pendingSeries: 'Kutilayotgan',
    },
    settings: {
      title: 'Sozlamalar',
      subtitle: 'Ko‘rinish, til, bildirishnomalar va shaxsiy ma’lumotlarni boshqaring.',
      appearanceSection: 'Ko‘rinish',
      themeLabel: 'Mavzu',
      themeLight: 'Yorug‘',
      themeDark: 'Qorong‘i',
      themeSystem: 'Tizimga mos',
      languageSection: 'Til',
      languageLabel: 'Interfeys tili',
      notificationsSection: 'Bildirishnomalar va ovoz',
      browserNotifications: 'Brauzer bildirishnomalariga ruxsat',
      soundToggle: 'Ilova ichida eslatma ovozi',
      soundSelect: 'Ohangni tanlash',
      reminderLead: 'Oldindan ogohlantirish',
      minutesBefore: 'daqiqa oldin',
      soundPlatformNote: 'Eslatma: Brauzer va operatsion tizimlar ilova yopiq paytda maxsus ringtonlarni cheklaydi. Bunday hollarda tizim bildirishnoma ovozi ishlatiladi.',
      accountSection: 'Hisob va profil',
      displayName: 'Ko‘rsatiladigan ism',
      photoUrl: 'Profil rasmi havolasi',
      timeZone: 'Vaqt mintaqasi',
      passwordResetLabel: 'Parolni almashtirish',
      sendPasswordReset: 'Parol tiklash xatini yuborish',
      saveProfile: 'Profilni saqlash',
      profileSaved: 'Sozlamalar saqlandi',
      dataSection: 'Ma’lumotlar boshqaruvi',
      exportData: 'Ma’lumotlarni JSON ko‘rinishida yuklash',
      exportSuccess: 'Ma’lumotlar yuklab olindi',
      deleteAllData: 'Barcha ma’lumotlarni o‘chirish',
      deleteAllConfirm: 'Barcha vazifa, eslatma, reja, odat va bildirishnomalaringiz o‘chiriladi. Davom etasizmi?',
      deleteAllDone: 'Barcha shaxsiy ma’lumotlar o‘chirildi',
      deleteAccount: 'Hisobni o‘chirish',
      deleteAccountConfirm: 'Hisobingiz va unga tegishli barcha ma’lumotlar butunlay o‘chiriladi. Davom etasizmi?',
    },
  },
  ru: {
    appName: 'LifePilot',
    tagline: 'Платформа личной продуктивности и планирования дня',
    nav: {
      dashboard: 'Главная',
      tasks: 'Мои задачи',
      reminders: 'Напоминания',
      calendar: 'Календарь',
      planner: 'План дня',
      habits: 'Привычки',
      statistics: 'Статистика',
      settings: 'Настройки',
    },
    header: {
      searchPlaceholder: 'Поиск задач, напоминаний, привычек...',
      noSearchResults: 'Ничего не найдено',
      clearSearch: 'Очистить',
      addNewTask: 'Новая задача',
      notifications: 'Уведомления',
      markAllRead: 'Прочитать все',
      lightMode: 'Светлая тема',
      darkMode: 'Тёмная тема',
      profileMenu: 'Профиль',
      logout: 'Выйти',
      installApp: 'Установить приложение',
      installIos: 'Установить на iOS',
      iosInstallTitle: 'Установка на iPhone / iPad',
      iosInstallStep1: '1. Нажмите кнопку «Поделиться» в нижней панели Safari.',
      iosInstallStep2: '2. Прокрутите вниз и выберите «На экран “Домой”».',
      close: 'Закрыть',
    },
    auth: {
      welcomeTitle: 'Добро пожаловать в LifePilot',
      welcomeSubtitle: 'Организуйте свои дела, планируйте напоминания и синхронизируйте данные между устройствами.',
      loginTab: 'Вход',
      signupTab: 'Регистрация',
      forgotTab: 'Сброс пароля',
      fullName: 'Имя и фамилия',
      email: 'Электронная почта',
      password: 'Пароль',
      signInBtn: 'Войти',
      signUpBtn: 'Создать аккаунт',
      sendResetBtn: 'Отправить ссылку',
      continueGoogle: 'Продолжить с Google',
      continueGuest: 'Продолжить без регистрации',
      guestModeNote: 'Гостевой режим — данные сохраняются на этом устройстве',
      orDivider: 'или',
      resetSent: 'Ссылка для сброса пароля отправлена на вашу почту.',
      backToLogin: 'Назад ко входу',
      verifyBannerTitle: 'Подтвердите электронную почту',
      verifyBannerDesc: 'Перейдите по ссылке из письма, чтобы безопасно синхронизировать данные в облаке.',
      resendVerify: 'Отправить снова',
      verifySent: 'Письмо с подтверждением отправлено повторно.',
      emailAuthDisabledHint: 'Вход по Email/Password не включён в Firebase Console. Используйте вход через Google или включите провайдер в настройках.',
      unauthorizedDomainHint: 'Этот домен не добавлен в Firebase Authentication → Settings → Authorized domains:',
      invalidCredentials: 'Неверная почта или пароль.',
      genericAuthError: 'Ошибка авторизации. Попробуйте ещё раз.',
    },
    common: {
      save: 'Сохранить',
      cancel: 'Отмена',
      delete: 'Удалить',
      edit: 'Изменить',
      create: 'Создать',
      confirm: 'Подтвердить',
      restore: 'Восстановить',
      complete: 'Выполнить',
      completed: 'Выполнено',
      pending: 'Ожидает',
      overdue: 'Просрочено',
      active: 'Активно',
      paused: 'Пауза',
      pause: 'Приостановить',
      resume: 'Возобновить',
      all: 'Все',
      today: 'Сегодня',
      tomorrow: 'Завтра',
      thisWeek: 'Эта неделя',
      upcoming: 'Предстоящие',
      past: 'Прошедшие',
      date: 'Дата',
      time: 'Время',
      title: 'Название',
      description: 'Описание',
      notes: 'Заметки',
      category: 'Категория',
      priority: 'Приоритет',
      status: 'Статус',
      actions: 'Действия',
      none: 'Нет',
      loading: 'Загрузка...',
      offlineBanner: 'Офлайн-режим — используются сохранённые данные.',
      confirmDeleteTitle: 'Подтвердите удаление',
      confirmDeleteMessage: 'Вы уверены, что хотите безвозвратно удалить эту запись?',
      viewAll: 'Смотреть все',
      noData: 'Нет данных',
      addFirst: 'Добавить первую',
      days: 'дн.',
      streak: 'Серия',
      goal: 'Цель',
      refresh: 'Обновить',
    },
    priorities: {
      low: 'Низкий',
      normal: 'Обычный',
      high: 'Высокий',
      urgent: 'Срочный',
    },
    categories: {
      personal: 'Личное',
      work: 'Работа',
      education: 'Учёба',
      health: 'Здоровье',
      family: 'Семья',
      other: 'Другое',
    },
    repeats: {
      none: 'Не повторять',
      daily: 'Каждый день',
      weekly: 'Каждую неделю',
      monthly: 'Каждый месяц',
      yearly: 'Каждый год',
      custom: 'Свой интервал',
    },
    sounds: {
      chime: 'Мягкий перезвон',
      bell: 'Колокольчик',
      pulse: 'Короткий сигнал',
      soft: 'Тихий тон',
      none: 'Без звука',
      preview: 'Прослушать',
    },
    weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    dashboard: {
      title: 'Главная',
      recentNotifications: 'Последние уведомления',
      upcomingEvents: 'Ближайшие события',
      quickOverview: 'Краткая сводка',
      selectedAgenda: 'Повестка выбранного дня',
      dailySchedule: 'Расписание дня',
      todaysTasks: 'Задачи на сегодня',
      upcomingReminders: 'Ближайшие напоминания',
      dailyProgress: 'Дневной прогресс',
      noNotifications: 'Новых уведомлений нет',
      noUpcoming: 'Предстоящих событий нет',
      noAgendaItems: 'На эту дату нет задач и напоминаний',
      noTasksToday: 'На сегодня задачи не добавлены',
      noReminders: 'Активных напоминаний нет',
      tasksCompletedLabel: 'Выполнено задач',
      activeRemindersLabel: 'Активные напоминания',
      habitsDoneLabel: 'Привычки сегодня',
      overdueLabel: 'Просрочено',
      openPlanner: 'Открыть план дня',
    },
    tasks: {
      title: 'Мои задачи',
      subtitle: 'Управляйте делами с приоритетами, сроками и категориями.',
      newTask: 'Новая задача',
      editTask: 'Редактировать задачу',
      sortLabel: 'Сортировка',
      sortDate: 'По дате',
      sortPriority: 'По приоритету',
      sortTitle: 'По названию',
      emptyTitle: 'Задачи не найдены',
      emptyDesc: 'Измените фильтр или создайте свою первую задачу.',
      createdMsg: 'Задача добавлена',
      updatedMsg: 'Задача обновлена',
      deletedMsg: 'Задача удалена',
      completedMsg: 'Задача выполнена',
      restoredMsg: 'Задача восстановлена',
    },
    reminders: {
      title: 'Напоминания',
      subtitle: 'Планируйте уведомления на 30 дней вперёд и повторяющиеся графики.',
      newReminder: 'Новое напоминание',
      editReminder: 'Редактировать напоминание',
      repeatLabel: 'Повторение',
      customInterval: 'Интервал (в днях)',
      soundEnabled: 'Звук уведомления',
      soundChoice: 'Мелодия',
      quickPresets: 'Быстрый выбор',
      preset10m: '+10 минут',
      presetTomorrow: 'Завтра',
      preset7d: '+7 дней',
      preset15d: '+15 дней',
      preset30d: '+30 дней',
      emptyTitle: 'Напоминаний нет',
      emptyDesc: 'Создайте напоминание, чтобы не пропустить важные события.',
      permissionTitle: 'Уведомления браузера',
      permissionGranted: 'Разрешено',
      permissionDenied: 'Заблокировано — разрешите в настройках браузера',
      permissionDefault: 'Разрешение ещё не выдано',
      enableNotifications: 'Включить уведомления',
      soundLimitationNote: 'Когда браузер закрыт, используется системный звук ОС; выбранная мелодия гарантирована при открытом приложении.',
      testNotification: 'Тест уведомления',
      backendNote: 'Для фоновой доставки при закрытом браузере код Cloud Functions + FCM добавлен в папку backend/firebase-functions.',
      createdMsg: 'Напоминание создано',
      updatedMsg: 'Напоминание обновлено',
      deletedMsg: 'Напоминание удалено',
    },
    calendar: {
      title: 'Календарь',
      subtitle: 'Просматривайте расписание по месяцам, неделям и дням.',
      monthView: 'Месяц',
      weekView: 'Неделя',
      dayView: 'День',
      goToday: 'Сегодня',
      agendaFor: 'События дня',
      addTaskHere: 'Добавить задачу',
      addReminderHere: 'Добавить напоминание',
      noItemsOnDate: 'На выбранную дату ничего не запланировано',
      tasksLabel: 'Задачи',
      remindersLabel: 'Напоминания',
      plannerLabel: 'План',
    },
    planner: {
      title: 'План дня',
      subtitle: 'Свободно распределяйте активности по времени.',
      newActivity: 'Добавить блок',
      editActivity: 'Редактировать блок',
      startTime: 'Начало',
      endTime: 'Конец',
      emptyTitle: 'День свободен',
      emptyDesc: 'Добавьте первую активность для создания почасового плана.',
      createdMsg: 'Активность добавлена',
      updatedMsg: 'Активность обновлена',
      deletedMsg: 'Активность удалена',
      suggestedTemplates: 'Быстрые шаблоны',
      templateMorning: 'Утреннее чтение',
      templateFocus: 'Фокус-блок работы',
      templateExercise: 'Тренировка',
    },
    habits: {
      title: 'Привычки',
      subtitle: 'Формируйте полезные привычки и отслеживайте серии.',
      newHabit: 'Новая привычка',
      editHabit: 'Редактировать привычку',
      habitName: 'Название привычки',
      frequency: 'Частота',
      daily: 'Ежедневно',
      weekly: 'Еженедельно',
      goalPerPeriod: 'Цель за период',
      markToday: 'Отметить сегодня',
      doneToday: 'Выполнено сегодня',
      last7Days: 'Последние 7 дней',
      emptyTitle: 'Привычек пока нет',
      emptyDesc: 'Добавьте привычку, например чтение, английский или зарядку.',
      createdMsg: 'Привычка добавлена',
      updatedMsg: 'Привычка обновлена',
      deletedMsg: 'Привычка удалена',
      streakDays: 'дн. подряд',
      thisWeekProgress: 'Эта неделя',
    },
    statistics: {
      title: 'Статистика',
      subtitle: 'Аналитика выполнения задач, напоминаний и привычек в реальном времени.',
      totalTasks: 'Всего задач',
      completedTasks: 'Выполнено',
      pendingTasks: 'Ожидает',
      overdueTasks: 'Просрочено',
      totalReminders: 'Напоминания',
      dailyCompletionRate: 'Прогресс дня',
      habitCompletionRate: 'Выполнение привычек',
      weeklyProductivity: 'Недельная продуктивность',
      monthlyProductivity: 'Месячная динамика',
      categoryBreakdown: 'По категориям',
      priorityBreakdown: 'По приоритетам',
      completedSeries: 'Выполнено',
      pendingSeries: 'В работе',
    },
    settings: {
      title: 'Настройки',
      subtitle: 'Управляйте темой, языком, уведомлениями и личными данными.',
      appearanceSection: 'Оформление',
      themeLabel: 'Тема',
      themeLight: 'Светлая',
      themeDark: 'Тёмная',
      themeSystem: 'Системная',
      languageSection: 'Язык',
      languageLabel: 'Язык интерфейса',
      notificationsSection: 'Уведомления и звук',
      browserNotifications: 'Уведомления браузера',
      soundToggle: 'Звук уведомлений в приложении',
      soundSelect: 'Выбор мелодии',
      reminderLead: 'Предупреждать заранее',
      minutesBefore: 'мин. до начала',
      soundPlatformNote: 'Ограничение платформ: браузеры и ОС контролируют звук при закрытом приложении и могут использовать системный сигнал.',
      accountSection: 'Аккаунт и профиль',
      displayName: 'Отображаемое имя',
      photoUrl: 'Ссылка на фото профиля',
      timeZone: 'Часовой пояс',
      passwordResetLabel: 'Смена пароля',
      sendPasswordReset: 'Отправить письмо для сброса',
      saveProfile: 'Сохранить профиль',
      profileSaved: 'Настройки сохранены',
      dataSection: 'Управление данными',
      exportData: 'Экспортировать данные в JSON',
      exportSuccess: 'Данные экспортированы',
      deleteAllData: 'Удалить все личные данные',
      deleteAllConfirm: 'Все ваши задачи, напоминания, планы, привычки и уведомления будут удалены. Продолжить?',
      deleteAllDone: 'Все личные данные удалены',
      deleteAccount: 'Удалить аккаунт',
      deleteAccountConfirm: 'Ваш аккаунт и все данные будут безвозвратно удалены. Продолжить?',
    },
  },
  en: {
    appName: 'LifePilot',
    tagline: 'Personal productivity and daily planning platform',
    nav: {
      dashboard: 'Dashboard',
      tasks: 'My Tasks',
      reminders: 'Reminders',
      calendar: 'Calendar',
      planner: 'Daily Planner',
      habits: 'Habits',
      statistics: 'Statistics',
      settings: 'Settings',
    },
    header: {
      searchPlaceholder: 'Search tasks, reminders, habits...',
      noSearchResults: 'No matching results',
      clearSearch: 'Clear',
      addNewTask: 'Add New Task',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      profileMenu: 'Profile',
      logout: 'Log out',
      installApp: 'Install App',
      installIos: 'Install on iOS',
      iosInstallTitle: 'Install on iPhone / iPad',
      iosInstallStep1: '1. Tap the Share button in Safari.',
      iosInstallStep2: '2. Scroll down and tap Add to Home Screen.',
      close: 'Close',
    },
    auth: {
      welcomeTitle: 'Welcome to LifePilot',
      welcomeSubtitle: 'Organize your daily life, schedule reminders ahead, and keep everything synced across devices.',
      loginTab: 'Sign In',
      signupTab: 'Sign Up',
      forgotTab: 'Reset Password',
      fullName: 'Full name',
      email: 'Email address',
      password: 'Password',
      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      sendResetBtn: 'Send Reset Link',
      continueGoogle: 'Continue with Google',
      continueGuest: 'Continue without signing in',
      guestModeNote: 'Guest mode — data is saved on this device',
      orDivider: 'or',
      resetSent: 'A password reset link has been sent to your email.',
      backToLogin: 'Back to Sign In',
      verifyBannerTitle: 'Verify your email address',
      verifyBannerDesc: 'Open the verification link sent to your inbox to enable secure cloud sync.',
      resendVerify: 'Resend email',
      verifySent: 'Verification email sent.',
      emailAuthDisabledHint: 'Email/Password sign-in is not enabled in Firebase Console yet. Continue with Google or enable it in project settings.',
      unauthorizedDomainHint: 'This domain is not added to Firebase Authentication → Settings → Authorized domains:',
      invalidCredentials: 'Invalid email or password.',
      genericAuthError: 'Authentication error. Please try again.',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      confirm: 'Confirm',
      restore: 'Restore',
      complete: 'Complete',
      completed: 'Completed',
      pending: 'Pending',
      overdue: 'Overdue',
      active: 'Active',
      paused: 'Paused',
      pause: 'Pause',
      resume: 'Resume',
      all: 'All',
      today: 'Today',
      tomorrow: 'Tomorrow',
      thisWeek: 'This Week',
      upcoming: 'Upcoming',
      past: 'Past',
      date: 'Date',
      time: 'Time',
      title: 'Title',
      description: 'Description',
      notes: 'Notes',
      category: 'Category',
      priority: 'Priority',
      status: 'Status',
      actions: 'Actions',
      none: 'None',
      loading: 'Loading...',
      offlineBanner: 'Offline mode — showing cached data.',
      confirmDeleteTitle: 'Confirm deletion',
      confirmDeleteMessage: 'Are you sure you want to permanently delete this item?',
      viewAll: 'View all',
      noData: 'No data',
      addFirst: 'Add your first',
      days: 'days',
      streak: 'Streak',
      goal: 'Goal',
      refresh: 'Refresh',
    },
    priorities: {
      low: 'Low',
      normal: 'Normal',
      high: 'High',
      urgent: 'Urgent',
    },
    categories: {
      personal: 'Personal',
      work: 'Work',
      education: 'Education',
      health: 'Health',
      family: 'Family',
      other: 'Other',
    },
    repeats: {
      none: 'Does not repeat',
      daily: 'Every day',
      weekly: 'Every week',
      monthly: 'Every month',
      yearly: 'Every year',
      custom: 'Custom interval',
    },
    sounds: {
      chime: 'Gentle Chime',
      bell: 'Clear Bell',
      pulse: 'Crisp Pulse',
      soft: 'Soft Tone',
      none: 'Muted',
      preview: 'Preview',
    },
    weekdaysShort: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    dashboard: {
      title: 'Dashboard',
      recentNotifications: 'Recent Notifications',
      upcomingEvents: 'Upcoming Events',
      quickOverview: 'Quick Overview',
      selectedAgenda: 'Selected Date Agenda',
      dailySchedule: 'Daily Schedule',
      todaysTasks: "Today's Tasks",
      upcomingReminders: 'Upcoming Reminders',
      dailyProgress: 'Daily Progress',
      noNotifications: 'No recent notifications',
      noUpcoming: 'No upcoming events',
      noAgendaItems: 'No tasks or reminders for this date',
      noTasksToday: 'No tasks scheduled for today',
      noReminders: 'No active reminders',
      tasksCompletedLabel: 'Tasks Completed',
      activeRemindersLabel: 'Active Reminders',
      habitsDoneLabel: 'Habits Today',
      overdueLabel: 'Overdue',
      openPlanner: 'Open Daily Planner',
    },
    tasks: {
      title: 'My Tasks',
      subtitle: 'Manage daily work with priorities, deadlines, categories, and notes.',
      newTask: 'New Task',
      editTask: 'Edit Task',
      sortLabel: 'Sort',
      sortDate: 'By date',
      sortPriority: 'By priority',
      sortTitle: 'By title',
      emptyTitle: 'No tasks found',
      emptyDesc: 'Adjust your filters or create your first task.',
      createdMsg: 'Task created',
      updatedMsg: 'Task updated',
      deletedMsg: 'Task deleted',
      completedMsg: 'Task completed',
      restoredMsg: 'Task restored',
    },
    reminders: {
      title: 'Reminders',
      subtitle: 'Schedule reminders 30+ days ahead with flexible repeat schedules.',
      newReminder: 'New Reminder',
      editReminder: 'Edit Reminder',
      repeatLabel: 'Repeat',
      customInterval: 'Every N days',
      soundEnabled: 'Notification Sound',
      soundChoice: 'Tone',
      quickPresets: 'Quick presets',
      preset10m: '+10 min',
      presetTomorrow: 'Tomorrow',
      preset7d: '+7 days',
      preset15d: '+15 days',
      preset30d: '+30 days',
      emptyTitle: 'No reminders yet',
      emptyDesc: 'Schedule a reminder so you never miss an important moment.',
      permissionTitle: 'Browser Notifications',
      permissionGranted: 'Permission granted',
      permissionDenied: 'Blocked — enable in browser settings',
      permissionDefault: 'Permission not requested yet',
      enableNotifications: 'Enable Notifications',
      soundLimitationNote: 'Operating systems control alert sounds when the browser is closed; custom tones play reliably while LifePilot is open.',
      testNotification: 'Test Notification',
      backendNote: 'Server-scheduled delivery for closed browsers is provided in backend/firebase-functions (Cloud Functions + FCM).',
      createdMsg: 'Reminder created',
      updatedMsg: 'Reminder updated',
      deletedMsg: 'Reminder deleted',
    },
    calendar: {
      title: 'Calendar',
      subtitle: 'Switch smoothly between monthly, weekly, and daily schedule views.',
      monthView: 'Month',
      weekView: 'Week',
      dayView: 'Day',
      goToday: 'Today',
      agendaFor: 'Agenda for',
      addTaskHere: 'Add Task',
      addReminderHere: 'Add Reminder',
      noItemsOnDate: 'Nothing scheduled on this date',
      tasksLabel: 'Tasks',
      remindersLabel: 'Reminders',
      plannerLabel: 'Schedule',
    },
    planner: {
      title: 'Daily Planner',
      subtitle: 'Structure your day freely into flexible time blocks.',
      newActivity: 'Add Activity',
      editActivity: 'Edit Activity',
      startTime: 'Start time',
      endTime: 'End time',
      emptyTitle: 'Your day is open',
      emptyDesc: 'Add your first activity to build a custom hourly timeline.',
      createdMsg: 'Activity added',
      updatedMsg: 'Activity updated',
      deletedMsg: 'Activity deleted',
      suggestedTemplates: 'Quick blocks',
      templateMorning: 'Morning reading',
      templateFocus: 'Deep work block',
      templateExercise: 'Workout session',
    },
    habits: {
      title: 'Habits',
      subtitle: 'Build consistent daily and weekly routines and track streaks.',
      newHabit: 'New Habit',
      editHabit: 'Edit Habit',
      habitName: 'Habit name',
      frequency: 'Frequency',
      daily: 'Daily',
      weekly: 'Weekly',
      goalPerPeriod: 'Goal per period',
      markToday: 'Check today',
      doneToday: 'Done today',
      last7Days: 'Last 7 days',
      emptyTitle: 'No habits tracked yet',
      emptyDesc: 'Start with reading, studying English, exercise, or drinking water.',
      createdMsg: 'Habit created',
      updatedMsg: 'Habit updated',
      deletedMsg: 'Habit deleted',
      streakDays: 'day streak',
      thisWeekProgress: 'This week',
    },
    statistics: {
      title: 'Statistics',
      subtitle: 'Live analytics across tasks, reminders, and habit consistency.',
      totalTasks: 'Total Tasks',
      completedTasks: 'Completed',
      pendingTasks: 'Pending',
      overdueTasks: 'Overdue',
      totalReminders: 'Reminders',
      dailyCompletionRate: 'Daily Completion',
      habitCompletionRate: 'Habit Rate',
      weeklyProductivity: 'Weekly Productivity',
      monthlyProductivity: 'Monthly Trend',
      categoryBreakdown: 'By Category',
      priorityBreakdown: 'By Priority',
      completedSeries: 'Completed',
      pendingSeries: 'Pending',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Manage appearance, language, notification preferences, and account data.',
      appearanceSection: 'Appearance',
      themeLabel: 'Theme',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSystem: 'System',
      languageSection: 'Language',
      languageLabel: 'Interface language',
      notificationsSection: 'Notifications & Sound',
      browserNotifications: 'Browser notifications',
      soundToggle: 'In-app reminder sound',
      soundSelect: 'Sound tone',
      reminderLead: 'Default lead time',
      minutesBefore: 'minutes before',
      soundPlatformNote: 'Platform note: Web browsers cannot override OS notification sounds while closed. Custom tones are previewed and played inside the active app.',
      accountSection: 'Account & Profile',
      displayName: 'Display name',
      photoUrl: 'Profile photo URL',
      timeZone: 'Time zone',
      passwordResetLabel: 'Password reset',
      sendPasswordReset: 'Send password reset email',
      saveProfile: 'Save Profile',
      profileSaved: 'Settings saved',
      dataSection: 'Data Management',
      exportData: 'Export data as JSON',
      exportSuccess: 'Data exported',
      deleteAllData: 'Delete all personal data',
      deleteAllConfirm: 'This will permanently delete all tasks, reminders, planner entries, habits, and notifications. Continue?',
      deleteAllDone: 'All personal data deleted',
      deleteAccount: 'Delete account',
      deleteAccountConfirm: 'Your account and all associated data will be permanently deleted. Continue?',
    },
  },
};
