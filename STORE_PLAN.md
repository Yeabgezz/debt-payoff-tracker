# Putting this on the App Store and Play Store

Yes — with a wrapper. This is a web app today; stores need a native shell.

## Route (same developer accounts as Seed & Storehouse)
- Apple Developer, individual: $99/year, legal name shows as seller
- Google Play Console, personal: $25 once, ID check,
  then 12 testers for 14 days before public release
- One account covers both apps — no extra fee for a second app

## Build steps
1. Wrap the web app with Capacitor (keeps this exact code and design,
   data still only on the phone — no server, no account)
2. App icon + screenshots (sample data only in screenshots)
3. Privacy policy page: "no data collected, everything stays on device"
4. TestFlight (Apple) + closed test (Google, 12 testers / 14 days)
5. Submit for review

## Before submitting
- Pick the store name (check it is not taken)
- Support email for the listing
- Finance-app review: Apple/Google check money apps closely;
  this one gives no financial advice and holds no money, which helps
