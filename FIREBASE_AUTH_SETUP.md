# Firebase Login Setup

This update adds the following authentication options:

- Google
- GitHub
- Email and password
- Email/password account creation
- Password-reset email

## 1. Replace the two project files

Copy these complete replacement files into the matching locations in your
project:

- `src/auth/AuthContext.tsx`
- `src/components/AuthModal.tsx`

No other source files need to be changed for this login update.

## 2. Enable Email/Password and Google

1. Open your project in the Firebase console.
2. Open **Authentication**.
3. Open the **Sign-in method** tab.
4. Enable **Email/Password**.
5. Enable **Google**, select a project support email, and save.

## 3. Enable GitHub

1. In GitHub, open **Settings > Developer settings > OAuth Apps**.
2. Create a new OAuth app.
3. Use your deployed website URL as the homepage URL.
4. For the authorization callback URL, copy the callback URL displayed by
   Firebase's GitHub provider setup. It normally has this format:

   `https://YOUR_FIREBASE_PROJECT_ID.firebaseapp.com/__/auth/handler`

5. Copy the GitHub OAuth app's client ID and client secret.
6. Return to **Firebase > Authentication > Sign-in method > GitHub**.
7. Enable GitHub, enter the client ID and client secret, and save.

Do not put the GitHub client secret in your React code or a `VITE_` environment
variable. Keep it only in the Firebase provider configuration.

## 4. Check authorized domains

In **Firebase > Authentication > Settings > Authorized domains**, confirm that
your Firebase Hosting domain and any custom domain used by the website are
listed.

## 5. Customize the password-reset email

In **Firebase > Authentication > Templates**, open the password-reset template.
Set the sender name and message so the email clearly identifies SkyMod Reviews.

## 6. Test

Run:

```bash
npm run build
npm run dev
```

Test all of the following:

- Google sign-in
- GitHub sign-in
- Email/password sign-in
- Creating a new email/password account
- Sending a password-reset email
- Returning to the method picker with **Use a Different Sign-In Method**
- Signing out

