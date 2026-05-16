import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export type Lang = 'sr' | 'en';

const STORAGE_KEY = 'bp.lang';

const messages = {
  sr: {
    'brand.name': 'BP',
    'brand.full': 'BP Lov i Ribolov',
    'brand.tagline': 'Lazarevac',
    'brand.website': 'bplovribolov.rs',

    'nav.qr': 'Kartica',
    'nav.catalog': 'Katalog',
    'nav.profile': 'Profil',

    'lang.sr': 'SR',
    'lang.en': 'EN',

    'auth.email': 'E-pošta',
    'auth.password': 'Lozinka',
    'auth.fullName': 'Ime i prezime',
    'auth.login': 'Prijava',
    'auth.register': 'Registracija',
    'auth.logout': 'Odjava',
    'auth.noAccount': 'Nemate nalog?',
    'auth.hasAccount': 'Već imate nalog?',
    'auth.createAccount': 'Otvori nalog',
    'auth.goToLogin': 'Prijavite se',
    'auth.adminLogin': 'Prijava administratora',
    'auth.adminOnly': 'Samo za zaposlene',
    'auth.welcome': 'Dobro došli',
    'auth.welcomeSub': 'Prijavite se da pristupite svojoj loyalty kartici.',
    'auth.registerSub': 'Otvorite nalog i počnite da sakupljate poene.',
    'auth.invalidCredentials': 'Pogrešna e-pošta ili lozinka.',
    'auth.registerError': 'Registracija nije uspela. Pokušajte ponovo.',
    'auth.notAdmin': 'Ovaj nalog nije administratorski.',

    'logo.placeholder': 'Mesto za logo',

    'qr.title': 'Vaša loyalty kartica',
    'qr.subtitle': 'Pokažite kod prodavcu pri kupovini.',
    'qr.offline': 'Kartica je dostupna i bez interneta.',
    'qr.cardName': 'Član',

    'catalog.title': 'Nedeljna ponuda',
    'catalog.subtitle': 'Izabrani artikli ove nedelje.',
    'catalog.empty.title': 'Ponuda još nije objavljena',
    'catalog.empty.body': 'Pratite nas — uskoro stiže nova selekcija.',
    'catalog.price': 'RSD',

    'profile.title': 'Profil',
    'profile.points': 'poena',
    'profile.toNextReward': 'do sledećeg popusta',
    'profile.history': 'Istorija transakcija',
    'profile.noHistory': 'Još nema transakcija.',
    'profile.purchase': 'Kupovina',
    'profile.adjust': 'Korekcija',
    'profile.rewardInfo': 'Svaki potrošen 1 RSD = 1 poen. 10.000 poena = 10% popusta na sledeću kupovinu.',
    'profile.member': 'Član',

    'admin.title': 'Administrator',
    'admin.scan': 'Skener',
    'admin.catalog': 'Katalog',
    'admin.customers': 'Kupci',
    'admin.scanInstr': 'Usmerite kameru na QR kod kupca.',
    'admin.scanAmount': 'Iznos kupovine (RSD)',
    'admin.scanCredit': 'Dodaj poene',
    'admin.scanCustomer': 'Kupac',
    'admin.scanAgain': 'Skeniraj sledećeg',
    'admin.scanError': 'Greška pri kreditiranju poena.',
    'admin.scanSuccess': 'Dodato {points} poena.',
    'admin.cameraDenied': 'Pristup kameri nije odobren.',
    'admin.cameraStart': 'Pokreni kameru',
    'admin.cameraStop': 'Zaustavi kameru',

    'admin.catalogTitle': 'Upravljanje katalogom',
    'admin.addItem': 'Dodaj artikal',
    'admin.itemName': 'Naziv',
    'admin.itemPrice': 'Cena (RSD)',
    'admin.itemImage': 'Fotografija',
    'admin.itemActive': 'Vidljivo kupcima',
    'admin.save': 'Sačuvaj',
    'admin.cancel': 'Otkaži',
    'admin.edit': 'Izmeni',
    'admin.delete': 'Obriši',
    'admin.confirmDelete': 'Obrisati ovaj artikal?',
    'admin.uploading': 'Slanje slike…',

    'admin.customersTitle': 'Lista kupaca',
    'admin.searchCustomers': 'Pretraga po imenu ili e-pošti',
    'admin.totalPoints': 'Ukupno poena',
    'admin.adjustPoints': 'Korekcija poena',
    'admin.adjustDelta': 'Promena (+/−)',
    'admin.adjustNote': 'Razlog',
    'admin.applyAdjust': 'Primeni',
    'admin.customerHistory': 'Istorija',
    'admin.back': 'Nazad',
    'admin.noCustomers': 'Još nema registrovanih kupaca.',

    'common.loading': 'Učitavanje…',
    'common.error': 'Došlo je do greške.',
    'common.required': 'Obavezno polje',
    'common.close': 'Zatvori',
    'common.optional': 'opciono',
    'common.points': 'poena',
    'common.rsd': 'RSD'
  },
  en: {
    'brand.name': 'BP',
    'brand.full': 'BP Lov i Ribolov',
    'brand.tagline': 'Lazarevac',
    'brand.website': 'bplovribolov.rs',

    'nav.qr': 'Card',
    'nav.catalog': 'Catalog',
    'nav.profile': 'Profile',

    'lang.sr': 'SR',
    'lang.en': 'EN',

    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.fullName': 'Full name',
    'auth.login': 'Sign in',
    'auth.register': 'Sign up',
    'auth.logout': 'Sign out',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.createAccount': 'Create account',
    'auth.goToLogin': 'Sign in',
    'auth.adminLogin': 'Admin sign in',
    'auth.adminOnly': 'Staff only',
    'auth.welcome': 'Welcome',
    'auth.welcomeSub': 'Sign in to access your loyalty card.',
    'auth.registerSub': 'Create an account and start earning points.',
    'auth.invalidCredentials': 'Wrong email or password.',
    'auth.registerError': 'Registration failed. Please try again.',
    'auth.notAdmin': 'This account is not an administrator.',

    'logo.placeholder': 'Logo placeholder',

    'qr.title': 'Your loyalty card',
    'qr.subtitle': 'Show this code to the cashier at checkout.',
    'qr.offline': 'This card works offline.',
    'qr.cardName': 'Member',

    'catalog.title': 'This week',
    'catalog.subtitle': 'Featured items this week.',
    'catalog.empty.title': 'No items yet',
    'catalog.empty.body': 'New offers will appear here soon.',
    'catalog.price': 'RSD',

    'profile.title': 'Profile',
    'profile.points': 'points',
    'profile.toNextReward': 'to next reward',
    'profile.history': 'Transaction history',
    'profile.noHistory': 'No transactions yet.',
    'profile.purchase': 'Purchase',
    'profile.adjust': 'Adjustment',
    'profile.rewardInfo': 'Every 1 RSD spent = 1 point. 10,000 points = 10% off your next purchase.',
    'profile.member': 'Member',

    'admin.title': 'Administrator',
    'admin.scan': 'Scanner',
    'admin.catalog': 'Catalog',
    'admin.customers': 'Customers',
    'admin.scanInstr': 'Point the camera at the customer QR code.',
    'admin.scanAmount': 'Purchase amount (RSD)',
    'admin.scanCredit': 'Credit points',
    'admin.scanCustomer': 'Customer',
    'admin.scanAgain': 'Scan next',
    'admin.scanError': 'Failed to credit points.',
    'admin.scanSuccess': 'Credited {points} points.',
    'admin.cameraDenied': 'Camera access denied.',
    'admin.cameraStart': 'Start camera',
    'admin.cameraStop': 'Stop camera',

    'admin.catalogTitle': 'Manage catalog',
    'admin.addItem': 'Add item',
    'admin.itemName': 'Name',
    'admin.itemPrice': 'Price (RSD)',
    'admin.itemImage': 'Image',
    'admin.itemActive': 'Visible to customers',
    'admin.save': 'Save',
    'admin.cancel': 'Cancel',
    'admin.edit': 'Edit',
    'admin.delete': 'Delete',
    'admin.confirmDelete': 'Delete this item?',
    'admin.uploading': 'Uploading…',

    'admin.customersTitle': 'Customers',
    'admin.searchCustomers': 'Search by name or email',
    'admin.totalPoints': 'Total points',
    'admin.adjustPoints': 'Adjust points',
    'admin.adjustDelta': 'Delta (+/−)',
    'admin.adjustNote': 'Reason',
    'admin.applyAdjust': 'Apply',
    'admin.customerHistory': 'History',
    'admin.back': 'Back',
    'admin.noCustomers': 'No registered customers yet.',

    'common.loading': 'Loading…',
    'common.error': 'Something went wrong.',
    'common.required': 'Required',
    'common.close': 'Close',
    'common.optional': 'optional',
    'common.points': 'points',
    'common.rsd': 'RSD'
  }
} as const;

type Key = keyof (typeof messages)['sr'];

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<Ctx | null>(null);

function detectInitial(): Lang {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'sr' || stored === 'en') return stored;
  return 'sr';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectInitial);

  useEffect(() => {
    document.documentElement.lang = lang === 'sr' ? 'sr-Latn' : 'en';
  }, [lang]);

  const setLang = (l: Lang) => {
    localStorage.setItem(STORAGE_KEY, l);
    setLangState(l);
  };

  const t: Ctx['t'] = (key, vars) => {
    let str: string = (messages[lang] as Record<string, string>)[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return str;
  };

  const value = useMemo(() => ({ lang, setLang, t }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n outside provider');
  return ctx;
}

export function useT() {
  return useI18n().t;
}
