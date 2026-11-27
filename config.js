/**
 * Edit this file once with your payment handles (and optional Google Sheet CSV URL).
 * If sheetCsvUrl is set, the page will load today's event title and active items
 * from your Google Sheet, falling back to the defaults below if offline.
 */
window.FUNDRAISER_CONFIG = {
  // Paste your "Publish to web -> CSV" Google Sheets URL here to manage menus from your phone:
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRsM1I86ciFtR_F8DI0YvlapUTx2AaIhPoa0pOvAFNv66DoooGpCXCPjny_KY9G8_k6s3lShDYlF6eL/pub?gid=1643275372&single=true&output=csv",

  eyebrow: "TODAY'S FUNDRAISER",
  title: "Burrito Day",
  subtitle: "Pick your order, then choose how you want to pay.",
  footerNote: 'Show your "payment sent" screen at the table.\nThank you for supporting us!',

  // Your payment handles (leave blank "" to hide a payment button)
  payments: {
    // Example: "$YourCashtag" (include the $ sign)
    cashApp: "$YourCashtag",

    // Example: "YourVenmoUsername" (without the @)
    venmo: "YourVenmoUsername",

    // Example: "YourPayPalMeName" (the part after paypal.me/)
    paypal: "YourPayPalMeName",

    // Example: "fundraiser@example.com" or "(555) 123-4567"
    zelle: {
      recipient: "fundraiser@example.com",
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
