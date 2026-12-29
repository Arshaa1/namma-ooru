# Shared save: one-time free setup (about 10 minutes, no card needed)

1. Go to https://console.firebase.google.com and sign in with any Google account. **Add project** (name e.g. namma-ooru, turn Google Analytics off).
2. **Build > Authentication > Get started > Email/Password > Enable > Save.**
3. **Build > Realtime Database > Create database** (any region, start in *locked mode*).
4. In Realtime Database open the **Rules** tab and paste this, replacing the two emails with yours and your partner's, then **Publish**:
```
{ "rules": { "couple": {
  ".read":  "auth != null && (auth.token.email === 'YOUR_EMAIL' || auth.token.email === 'PARTNER_EMAIL')",
  ".write": "auth != null && (auth.token.email === 'YOUR_EMAIL' || auth.token.email === 'PARTNER_EMAIL')"
} } }
```
5. **Project settings (gear) > General > Your apps > Web (</>)** > register an app. Copy `apiKey`. Also copy the Realtime Database URL (Realtime Database page, looks like `https://namma-ooru-default-rtdb.firebaseio.com`).
6. Put those two values in `js/cloud-config.js` (apiKey and databaseURL) and push to GitHub. (These are public web settings, not secrets.)
7. On each phone: Settings > Cloud save > enter your own email and password > **Create account** (first time) or **Sign in**.
8. After both of you have accounts: **Authentication > Settings > User actions** and turn off *Enable create (sign-up)* so nobody else can make one.

What is shared: the house tier, furniture, farm plots, hen coop, stall, produce and deliveries. What stays personal (but is backed up to the cloud): food, energy, coins, clothes, bag, pets, vehicles.
