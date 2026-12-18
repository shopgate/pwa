# Keyboard and Bottom Bars

Read it before changing the tab bar, a footer bar, a sheet or dialog with a field, or anything else
that reacts to the system keyboard.

What happens when the keyboard opens depends on the system:

| | Page height (`innerHeight`) | Visible height (`visualViewport.height`) |
|---|---|---|
| Android 14 and older | shrinks | shrinks |
| Android 15 and newer | stays | shrinks |
| iOS app | stays | don't rely on it, use `useKeyboardState` |

- **Android 14 and older:** bars at the bottom move up with the page and stand above the keyboard.
- **Android 15 and newer:** the keyboard lies over the page. For a field low on the page, the browser
  moves the page up, so bars at the bottom can show above the keyboard here too. The page keeps
  its height only in apps that target API 35 or newer, as ours does. Measured on Android 14 and 16, not
  on 15.
- **iOS:** the keyboard lies over the page and the app keeps the page from scrolling. Containers make
  room themselves.

## Detecting the keyboard

- **iOS:** `useKeyboardState` (`libraries/engage/core/hooks/events/useKeyboardState.ts`). Use `overlap`
  as bottom space. A scroll container also needs `useScrollToFocusedField` from the same folder, which
  keeps the focused field in view. The page content, sheets and dialogs already make room.
- **Android:** the app doesn't send the keyboard event, so `useKeyboardState` and `KeyboardConsumer`
  always report a closed keyboard. Compare `visualViewport.height` with its value before the field was
  focused, capped at `screen.height` for rotations, as `useIsShrunkByKeyboard` does
  (`themes/theme-ios11/components/TabBar/hooks.ts`). `innerHeight` only works up to Android 14, and
  `screen.height` alone is too large in split screen.
- **Focus alone is not enough:** the Android back button closes the keyboard, but the field stays
  focused.

## What the bars do

| Focused field | Android | iOS |
|---|---|---|
| In the page content | The tab bar hides, footer bars stay | Both stay in place behind the keyboard |
| Inside a footer bar | The tab bar hides, the footer bar stands above the keyboard | The footer bar moves above the keyboard, the tab bar stays behind it |
| Coupon or quantity in the cart | The tab bar and the checkout bar hide | The checkout bar hides, the tab bar stays behind the keyboard |
| Quantity in the favorites (`toggleTabBarOnFocus`) | The tab bar hides | The tab bar hides, but not with the stepper of the wide layout |

The tab bar handles Android on its own, for every page. Don't add code for it to a page.

## Testing

Test on Android 14 and on 15 or newer, with a field at the top and one at the bottom of the page, and
close the keyboard once with the back button. Emulators may only show the keyboard after
`adb shell settings put secure show_ime_with_hard_keyboard 1`.
