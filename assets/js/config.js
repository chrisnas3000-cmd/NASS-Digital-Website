/* ══════════════════════════════════════════════════════════════════════
   NASS Digital Studio — site configuration
   This is the ONLY file you need to edit to make the site yours.
   Leave a value as "" and the site keeps a muted placeholder in its place.
   ══════════════════════════════════════════════════════════════════════ */

window.NASS_CONFIG = {

  /* WhatsApp number in international format, digits only — no +, no spaces.
     Every "WhatsApp us" button on the page uses this.
     While it is empty, those buttons scroll to the contact form instead.

     Note the missing 0: locally this number is 03 714 032, but the leading
     zero is Lebanon's national dialling prefix and is dropped when the
     country code goes on the front. 96103714032 would be rejected. */
  WHATSAPP: "9613714032",

  /* Shown in the contact block and the footer. */
  EMAIL: "",

  /* Full profile URLs, e.g. "https://instagram.com/nassdigital" */
  INSTAGRAM: "",
  LINKEDIN: "",
  BEHANCE: "",

  /* The animated hero background: warm ribbons that trail the cursor.
     "ribbons" to keep it, "off" to remove it entirely — the hero is
     designed to stand on its typography alone. */
  HERO_BACKGROUND: "ribbons",

  /* Where the contact form posts.
     Create a free endpoint at formspree.io / web3forms.com / usebasin.com
     and paste the URL here, e.g. "https://formspree.io/f/abcdwxyz"
     While it is empty, the form falls back to opening WhatsApp (or your mail
     app) with the enquiry pre-filled, so no enquiry is ever lost. */
  FORM_ENDPOINT: ""
};
