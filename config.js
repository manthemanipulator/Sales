/**
 * Edit this file once with your payment handles (and optional Google Sheet CSV URL).
 * If sheetCsvUrl is set, the page will load today's event title and active items
 * from your Google Sheet, falling back to the defaults below if offline.
 */
window.FUNDRAISER_CONFIG = {
  // Bump this when you push code/config changes so phones refresh immediately:
  buildVersion: "2026.11.27.1",

  // Paste your "Publish to web -> CSV" Google Sheets URL here to manage menus from your phone:
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR5LIk00vn0gw93gIegLzikyVIGQ9JyYFxbEPAgq6EeJmcvyPPsYymktY-wnJMPY2M4ortlxj66q8GW/pub?gid=0&single=true&output=csv",

  eyebrow: "TODAY'S FUNDRAISER",
  title: "Burrito Day",
  subtitle: "Pick your order, then choose how you want to pay.",
  footerNote: 'Show your "payment sent" screen at the table.\nThank you for supporting us!',

  // Your payment handles (leave blank "" to hide a payment button)
  payments: {
    // Example: "$YourCashtag" (include the $ sign)
    cashApp: "$ManTheManipulator",

    // Example: "YourVenmoUsername" (without the @)
    venmo: "ManTheManipulator",

    // Example: "YourPayPalMeName" (the part after paypal.me/)
    paypal: "ManTheManipulator",

    // Example: "fundraiser@example.com" or "(555) 123-4567"
    zelle: {
      recipient: "samthompsonenterprises@gmail.com",
      name: "Workplace Fundraiser",
    },
  },

  // Items for today's fundraiser
  items: [
    {
      id: "burrito",
      name: "Burrito",
      description: "Fresh, made today",
      price: 8,
      // Paste your Square Payment Link for this item below
      squareUrl: "https://square.link/u/your-burrito-link",
    },
    {
      id: "burrito-drink",
      name: "Burrito + Drink",
      description: "Any canned drink",
      price: 10,
      // Paste your Square Payment Link for this item below
      squareUrl: "https://square.link/u/your-burrito-drink-link",
    },
  ],
};
