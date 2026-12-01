/* Public runtime config. Only browser-safe / publishable values belong here.
   scripts/build.mjs injects supported VITE_* variables at build time. */
window.SONGA_CONFIG = window.SONGA_CONFIG || {
  supabaseUrl: "",
  supabaseAnonKey: "",
  flightSearchFunction: "flight-search",
  aiFunction: "songa-ai-assistant",
  whatsappLinkFunction: "whatsapp-link",
  planBHomesUrl: 'https://tt.planbrentals.com/c?c=41255&m=12&a=512363&r=&u=',
  airhelpUrl: "",
  bookingAffiliateUrl: "",
  carpoolingUrl: "",
  cargoUrl: "",
  androidAppUrl: "",
  iosAppUrl: "",
  adsenseClient: "",
  adsenseHomesSlot: "",
  adsenseTravelSlot: "",
  adsenseCmpReady: false,
  supportWhatsApp: "",
  googleSiteVerification: "",
  ga4MeasurementId: ""
};
