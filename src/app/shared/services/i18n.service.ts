import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type LanguageCode = 'en' | 'tlh';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'lang';
  private readonly fallback: LanguageCode = 'en';
  private readonly supported: LanguageCode[] = ['en', 'tlh'];

  private currentLang$: BehaviorSubject<LanguageCode>;

  private readonly dict: Record<LanguageCode, Record<string, string>> = {
    en: {
      // Common
      language: 'Language',
      english: 'English',
      klingon: 'Klingon',

      // Login
      welcomeTitle: 'Welcome to Matogen',
      welcomeSubtitle: 'Sign in to access the satellite management system',
      emailAddress: 'Email Address',
      password: 'Password',
      signInToMatogen: 'Sign In to Matogen',
      orContinueWith: 'Or continue with',
      continueWithGoogle: 'Continue with Google',
      simulatedGoogle: 'Simulated Google sign-in (demo)',
      gmailAddress: 'Gmail address',
      useDemoSpy: 'Use demo@matogen.com for Spy access, or any @gmail.com',
      cancel: 'Cancel',
      signIn: 'Sign In',
      emailRequired: 'Email address is required',
      emailInvalid: 'Please enter a valid email address',
      emailInvalidFormat: 'Invalid email format',
      format: 'Format:',
      validEmailExample: 'Use a valid email address (e.g., user@company.com)',
      demoPassword: 'Demo Password:',
      useExactPassword: 'Use this exact password for demo access',
      passwordEntered: 'Password entered',
      passwordRequired: 'Password is required',

      // Map
      satelliteTrackingMap: 'Satellite Tracking Map',
      satelliteTrackingSub: 'Real-time satellite positions and orbital tracking',
      view: 'View:',
      allSatellites: 'All Satellites',
      visibleOnly: 'Visible Only',
      radius: 'Radius:',
      constellation: 'Constellation:',
      allConstellations: 'All Constellations',
      basemap: 'Basemap:',
      dark: 'Dark',
      light: 'Light',
      liveTracking: 'Live Tracking',
      retrievingLocation: 'Retrieving location...'
      ,toggleLocationOff: 'Toggle Location Off',
      toggleLocationOn: 'Toggle Location On',
      centerOnMe: 'Center on Me',
      resetView: 'Reset View',
      mapLegend: 'Map Legend',
      show: 'Show',
      hide: 'Hide',
      yourLocation: 'Your Location',
      satelliteHealth: 'Satellite Health:',
      healthy: 'Healthy',
      unhealthy: 'Unhealthy',
      orbitalTypes: 'Orbital Types:',
      leo: 'LEO (<2000km)',
      meo: 'MEO (2k-35k km)',
      geo: 'GEO (35,786 km)',
      activeConstellations: 'Active Constellations:',
      loadingMap: 'Loading Satellite Map...',
      initializingTracking: 'Initializing orbital tracking system',
      locationAccessRequired: 'Location Access Required',
      allowLocationMsg: 'Please allow location access to view satellite positions relative to your location.',
      requestLocation: 'Request Location'
    },
    tlh: {
      // Common
      language: 'Hol',
      english: 'DIvI\' Hol',
      klingon: 'tlhIngan Hol',

      // Login
      welcomeTitle: 'Matogen yI\'el',
      welcomeSubtitle: 'QanQor SeH mIw tlheghDaq nugh yI\'cheghmeH yI\'el',
      emailAddress: 'QIn rIn (email)',
      password: 'pegh mu\' (password)',
      signInToMatogen: 'MatogenDaq yI\'el',
      orContinueWith: 'pagh jatlh, ghu\'vammo\' yItaH',
      continueWithGoogle: 'Google vItoD',
      simulatedGoogle: 'Google yI\'el chenmoH (qaDmoH)',
      gmailAddress: 'Gmail qel Segh',
      useDemoSpy: 'Spy nuv chaw\'meH demo@matogen.com yIlo\' pagh @gmail.com vay\' yIlo\'',
      cancel: 'qIl',
      signIn: 'yI\'el',
      emailRequired: 'QIn rIn poQlu\'',
      emailInvalid: 'QIn rIn lugh yI\'ngeH',
      emailInvalidFormat: 'QIn rIn mI\' lughbe\'',
      format: 'mI\' Segh:',
      validEmailExample: 'QIn rIn naQ yIlo\' (mung: user@company.com)',
      demoPassword: 'qaDmoH pegh mu\':',
      useExactPassword: 'pegh mu\'vam neH yIlo\'',
      passwordEntered: 'pegh mu\' lungeH',
      passwordRequired: 'pegh mu\' poQlu\'',

      // Map
      satelliteTrackingMap: 'jo\' SeH mIllogh',
      satelliteTrackingSub: 'poH-lu\' jo\' Daqmey je qun tlhegh',
      view: 'legh:',
      allSatellites: 'Hoch jo\'',
      visibleOnly: 'leghlaHbogh neH',
      radius: 'chej qav\' (Radius):',
      constellation: 'ngemHom (Constellation):',
      allConstellations: 'Hoch ngemHom',
      basemap: 'bombogh Hap (Basemap):',
      dark: 'Hurgh',
      light: 'wov',
      liveTracking: 'taHjaj tIv (Live Tracking)',
      retrievingLocation: 'Daq SuqtaH...',
      toggleLocationOff: 'Daq Qotlh',
      toggleLocationOn: 'Daq chu\'',
      centerOnMe: 'jIHDaq tI\'eH',
      resetView: 'mIllogh yInItqa\'',
      mapLegend: 'mIllogh De\'',
      show: 'cha\'',
      hide: 'So\'Qo\'',
      yourLocation: 'DaqlIj',
      satelliteHealth: 'jo\' porgh Dotlh:',
      healthy: 'qatlh (Healthy)',
      unhealthy: 'qatlhHa\'',
      orbitalTypes: 'mo\' Seghmey:',
      leo: 'LEO (<2000km)',
      meo: 'MEO (2k-35k km)',
      geo: 'GEO (35,786 km)',
      activeConstellations: 'ngeHtaH ngemHom:',
      loadingMap: 'jo\' mIllogh load taH...',
      initializingTracking: 'qun tlhegh chu\'taH',
      locationAccessRequired: 'Daq chaw\' poQlu\'',
      allowLocationMsg: 'Daq yI\' chaw\' vaj jo\' Daqmey DaleghlaH SoHvaD.',
      requestLocation: 'Daq yI\'ngeH'
    }
  };

  constructor() {
    const saved = (localStorage.getItem(this.storageKey) as LanguageCode) || this.fallback;
    this.currentLang$ = new BehaviorSubject<LanguageCode>(this.ensureSupported(saved));
  }

  get language$() {
    return this.currentLang$.asObservable();
  }

  get current(): LanguageCode {
    return this.currentLang$.value;
  }

  setLanguage(lang: LanguageCode) {
    const next = this.ensureSupported(lang);
    this.currentLang$.next(next);
    localStorage.setItem(this.storageKey, next);
  }

  t(key: string, params?: Record<string, string | number>): string {
    const lang = this.current;
    const table = this.dict[lang] || this.dict[this.fallback];
    let value = table[key] || this.dict[this.fallback][key] || key;
    if (params) {
      Object.keys(params).forEach((k) => {
        value = value.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]));
      });
    }
    return value;
  }

  private ensureSupported(lang: string): LanguageCode {
    return (this.supported as string[]).includes(lang) ? (lang as LanguageCode) : this.fallback;
  }
}
