# Onboarding and authentication UI

- **Date:** 2026-12-11
- **Status:** Implemented in `apps/mobile` in the [prototype checkout](../../../README.md#local-development) against a mock auth client. The API contract is still to be designed.

## Objective

A first-run experience that shows the product working, then gets a person from install to a verified account in about a minute, with iOS conventions throughout. Android follows once the iOS experience is settled.

## Screens

1. **Welcome** (`/`): a hero in which a dictated sentence becomes a filed report and joins the stack of earlier reports, then one headline, one primary action (Create account) and a quiet one (Sign in). There is no carousel.
2. **Create account** (`/sign-up`): email and password, with a live length requirement, Terms and Privacy as working links, and Sign in in the navigation bar.
3. **Check your email** (`/verify-email`): a 6-digit code split 3 + 3. iOS one-time-code AutoFill, paste and auto-submit are supported, and resend has a cooldown. Success is a centered moment, and then Home replaces the whole auth group.
4. **Welcome back** (`/sign-in`): email and password, Forgot password, and Create account in the navigation bar.
5. **Reset your password** (`/forgot-password`): an iOS page sheet over Sign in, with Cancel, then Done and Open Mail. The confirmation never reveals whether an account exists.

## Decisions

- **System navigation bar.** The bar is transparent and untitled, with a chevron-only back button. Each screen carries its own large title. Bar items are text buttons (`components/navigation/header-button.tsx`).
- **Primary action pinned above the keyboard.** At large text sizes (`fontScale` ≥ 1.6) it falls back to scrolling with the form.
- **Errors and notices are different.** An error (wrong password, wrong code) is red, has an icon and an error haptic, and shakes only when input was rejected. A notice (account already exists, code expired and already replaced) is muted text with an inline next step.
- **Back always works.** A result that arrives after the person has left is ignored. We first tried blocking back while a request ran (`usePreventRemove`). It was dropped: Expo Router does not deliver the blocked action to a nested screen when Home replaces the auth group, which stranded sign-in, and an unresponsive back button is worse UX than a cancelled request.
- **One celebratory motion.** The verified badge springs in with a damping ratio of 0.8. Every other animation is critically damped. See [DESIGN.md](../../DESIGN.md#durations--easing).
- **Legal pages open in the in-app browser** (`expo-web-browser`) from `EXPO_PUBLIC_WEB_BASE_URL`. A release build without the variable fails at launch.
- **The web preview mirrors iOS.** It uses a JavaScript stack with iOS push and page-sheet transitions, iOS bar heights, and a status bar reported to the phone frame. Native behavior (keyboard, haptics, AutoFill, sheets) is verified on a simulator or device.

## Alternatives considered

- **Onboarding carousel before sign-up.** Rejected: it delays the one action that matters, and people skip it.
- **Hand-drawn headers.** Replaced by the system bar, which gives iOS 26 glass, correct hit areas, VoiceOver order and back-gesture behavior for free.
- **Inline "account exists" error.** Rejected: an existing account is the outcome the person wants, so it is presented as a path to Sign in.

## Risks and open questions

- **Account enumeration.** Sign-up says an account exists. This trades enumeration risk for clarity and needs a security decision, with rate limiting on the API either way. The reset flow does not enumerate.
- **Password policy.** At least 10 characters, with no composition rules. This needs confirmation alongside a breached-password check on the API.
- **Sign in with Apple and passkeys.** Sign in with Apple is required on iOS once any third-party sign-in exists. Both need an ADR before the auth API is designed.
- **Associated Domains.** Password AutoFill and universal links for reset need the production domain.
- **Brand.** The accent color, app icon and splash screen are placeholders.
