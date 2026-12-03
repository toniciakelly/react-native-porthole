# Porthole test app (plain React Native)

A native header and footer with a remote web screen in between. Used to test Porthole on a simulator.

## Run on the iPhone simulator (needs a Mac with Xcode)

From the repository root:

```sh
npm install
npm run build            # builds the shell and the sample web app
npm run serve:remote     # serves the sample web app on http://localhost:4174 (keep running)
```

In a second terminal:

```sh
cd examples/host-app
npm install              # also copies the Porthole source into src/porthole
cd ios && bundle install && bundle exec pod install && cd ..
npx react-native run-ios
```

If `pod install` fails with `Unicode Normalization not appropriate for ASCII-8BIT`, run it as `LANG=en_US.UTF-8 bundle exec pod install`.

React Native 0.88 does not print app logs in the Metro terminal. Open the debugger (press `j` in Metro) to see the `[porthole]` lines.

## What a pass looks like

- The middle of the screen shows "Cart A-42" with two colored buttons. That part is the remote web screen.
- The footer log shows `rendered in N ms, web React 19.x`.
- Tapping "Add item" raises the count. Tapping "Checkout" adds an `event checkout` line to the footer log.
- Tapping the native button changes the title to "Cart B-7" and the item count stays the same.

If the middle stays on "Loading remote screen...", the same-address loading did not work on this platform. Check the Metro log for lines starting with `[porthole]`.
