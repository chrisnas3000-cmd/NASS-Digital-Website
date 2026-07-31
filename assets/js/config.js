/* ══════════════════════════════════════════════════════════════════════
   NASS Digital Studio — site configuration
   This is the ONLY file you need to edit to make the site yours.
   Leave a value as "" and the site keeps a muted placeholder in its place.
   ══════════════════════════════════════════════════════════════════════ */

window.NASS_CONFIG = {

  /* WhatsApp number in international format, digits only — no +, no spaces.
     Lebanon example: 96170123456
     Every "WhatsApp us" button on the page uses this.
     While it is empty, those buttons scroll to the contact form instead. */
  WHATSAPP: "",

  /* Shown in the contact block and the footer. */
  EMAIL: "",

  /* Full profile URLs, e.g. "https://instagram.com/nassdigital" */
  INSTAGRAM: "",
  LINKEDIN: "",
  BEHANCE: "",

  /* The animated hero background.
     "ribbons" | "threads" | "field" | "off"
     All are warm, cursor-reactive and dependency-free. Set "off" to remove
     it entirely — the hero is designed to stand on its typography alone. */
  HERO_BACKGROUND: "ribbons",

  /* Where the contact form posts.
     Create a free endpoint at formspree.io / web3forms.com / usebasin.com
     and paste the URL here, e.g. "https://formspree.io/f/abcdwxyz"
     While it is empty, the form falls back to opening WhatsApp (or your mail
     app) with the enquiry pre-filled, so no enquiry is ever lost. */
  FORM_ENDPOINT: ""
};
