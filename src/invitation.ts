/* Wedding details shared by the invitation page and the /admin link generator. */

export const INVITATION = {
  couple: {
    // Order follows the printed card: the son of the Aluthgama family is named first.
    groom: "Anjana",
    bride: "Vihanga",
    groomParents: "Mr. & Mrs. Aluthgama",
    brideParents: "Mr. & Mrs. Rajamanna",
  },
  date: {
    weekday: "Thursday",
    day: "14",
    month: "January",
    year: "2027",
    displayNumeric: "14 . 01 . 2027",
    displayLong: "Thursday, 14th January 2027",
    countdownTarget: "2027-01-14T10:00:00+05:30",
  },
  time: {
    start: "10.00 A.M. onwards",
  },
  venue: {
    hall: "Queen's Ballroom",
    name: "Royal Rest House",
    city: "Peradeniya",
    mapQuery: "Royal Rest House, Peradeniya, Sri Lanka",
    googleMapsLink:
      "https://www.google.com/maps/search/?api=1&query=Royal%20Rest%20House%2C%20Peradeniya%2C%20Sri%20Lanka",
  },
  rsvp: {
    deadline: "20th December",
    contacts: [
      { display: "077 795 8428", tel: "+94777958428" },
      { display: "075 243 7911", tel: "+94752437911" },
    ],
  },
  tagline: "it's always better when we're together",
} as const;

/**
 * Web app URL of the Google Apps Script in code.gs (Deploy → New deployment → Web app).
 * Paste the URL that ends in /exec here.
 */
export const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwgxLWAfFwzmG11cS6bzXSdiV2rrBHAI4Vca6NJX1Y1XtihlL7dwdkSNvSyBxZ3_3a12g/exec";

const RESERVED_PATHS = new Set(["admin", "index.html"]);

/** Reads the guest's display name from /{name} (or the older ?to={name} links). */
export function getGuestNameFromUrl(): string | null {
  const segment = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (segment && !RESERVED_PATHS.has(segment.toLowerCase())) {
    try {
      const name = decodeURIComponent(segment).trim();
      if (name) return name;
    } catch {
      /* malformed URL – fall through */
    }
  }
  const legacy = new URLSearchParams(window.location.search).get("to");
  return legacy?.trim() || null;
}
