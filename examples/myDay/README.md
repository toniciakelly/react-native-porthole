# myDay (example)

myDay is a plain React Native app that shows a person's day:

| Widget | Where it comes from |
| --- | --- |
| Weather | Native React Native, mock data |
| Latest email subject | Native React Native, mock data |
| Stock ticker | Native React Native, mock data that drifts every two seconds |
| Task list | A **web screen from the separate myTasks app** (`examples/my-tasks`), loaded at run time by Porthole |

In the task list you can check off a task, delete it, edit its title, add one, and tap its title to open the details page. The details page is another myTasks web page. It opens inside the same WebView, and the card grows or shrinks to fit. The card header ("2 of 4 done") is native and is updated by events sent from the web screen.

All data is mocked. Task changes are kept in the WebView's local storage.

## Run on the iPhone simulator (needs a Mac with Xcode)

From the repository root:

```sh
npm install
npm run build              # builds the shell and the web apps
npm run serve:my-tasks     # serves myTasks on http://localhost:4180 (keep running)
```

In a second terminal:

```sh
cd examples/myDay
npm install                # also copies the Porthole source into src/porthole
cd ios && bundle install && LANG=en_US.UTF-8 bundle exec pod install && cd ..
npx react-native run-ios
```

You can also open myTasks as a normal website at http://localhost:4180 to see the same screens with the site's own header.

## What a pass looks like

- Weather, Latest email, and Stocks cards show, and the stock prices change.
- The Tasks card shows four tasks and its header reads "1 of 4 done".
- Checking a task updates the header count.
- Edit, Delete, and Add work, and the card changes height to fit.
- Tapping a task title shows its details inside the card, with "All tasks" to go back.
