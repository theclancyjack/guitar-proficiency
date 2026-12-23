# Guitar Proficiency

### [Open the demo](https://theclancyjack.github.io/guitar-proficiency/)

Works in your browser, on a computer or a phone. Nothing to install and no account.

Practice for a guitar proficiency exam, levels 1 to 8. Drill the seven modes in random keys, then sit a mock exam that calls new scales, triads, chords and arpeggios every time. Your streak, history and reviews are kept in your own browser. It opens in English, with a button for Traditional Chinese, and follows your light or dark setting.

[![The mode drill showing an answer on the fretboard](docs/drill.png)](https://theclancyjack.github.io/guitar-proficiency/#drill-3)

Go straight to the mock exam for your level: [1](https://theclancyjack.github.io/guitar-proficiency/#exam-1) · [2](https://theclancyjack.github.io/guitar-proficiency/#exam-2) · [3](https://theclancyjack.github.io/guitar-proficiency/#exam-3) · [4](https://theclancyjack.github.io/guitar-proficiency/#exam-4) · [5](https://theclancyjack.github.io/guitar-proficiency/#exam-5) · [6](https://theclancyjack.github.io/guitar-proficiency/#exam-6) · [7](https://theclancyjack.github.io/guitar-proficiency/#exam-7) · [8](https://theclancyjack.github.io/guitar-proficiency/#exam-8)

## Why it exists

At a proficiency exam someone says "Dorian ♯11, from C sharp" and you play it. Two things make that hard to practice alone: nobody is there to call things you did not expect, and it is easy to keep playing the modes you already know.

My first version was a flashcard deck with one card for every key, mode and question type, 168 in all. It was the wrong split. Once you know a mode in one key, the other eleven follow quickly, so most of those cards were busywork and the deck hid which mode was the slow one. This version has seven cards, one per mode. The key is only a random condition, and the app tracks how accurate and how fast you are on each mode.

## Using it

**Mode drill**

1. Pick your level. It sets the parent scale: major, melodic minor, harmonic minor or harmonic major.
2. Read the call, such as "C♯ Dorian ♯11" or "4th mode of G♯ harmonic minor". Play it.
3. Tap **Show answer**, or press Space, to see the notes, the formula, the chord it goes with and the shape on the neck.
4. Rate how it went. On a keyboard, 1 to 4 rate, Space again means Good, and S skips.

The table underneath shows accuracy, typical answer time and next review for each mode, and flags the slowest.

**Mock exam**

[![A level 3 mock exam](docs/exam.png)](https://theclancyjack.github.io/guitar-proficiency/#exam-3)

Every item draws its own calls. Play one, then open it to check the notes and see every place they fall on the neck. Score yourself out of 100, run the timer if you want pressure, and save the result to compare with the next one. You can redraw a single item or the whole exam, and print it for someone else to call.

**Progress**

[![The progress page with a practice calendar and a map of all 28 modes](docs/progress.png)](https://theclancyjack.github.io/guitar-proficiency/#progress)

*Sample data.*

If you have used Anki, this will look familiar: your streak, a calendar of the past year, how firmly each of the 28 modes has stuck, what is due in the next two weeks, how fast you answer, and every question you were asked. A practice day runs until 4 am, so a late session still counts for the same day.

Everyone gets their own record, because it lives in the browser you practice in. To keep it safe or move it to another device, use **Download backup** and **Restore backup** at the bottom of the page.

## Where the content comes from

- What each level covers, including keys, octaves and minimum tempos, follows a guitar department level sheet dated September 17, 2003. Requirements change, so check the current ones before you test.
- The points and the number of calls per item follow [Berklee Guitar Proficiency Final, Mock Exam](https://claude.ai/artifact/2fq5cFuYVF1ZRn8rno2k2x), a page by another author. No code or text was copied from it.
- Mode names vary between teachers, above all for harmonic major. The formula next to each name is the reference.

The neck maps show where the notes are. Fingerings are up to you, and so are the voicings for four-part chords.

This is an unofficial study tool. It is not affiliated with or endorsed by Berklee College of Music.

## Privacy

Progress is kept in your browser's local storage and is never sent anywhere. The page makes no network requests beyond its own files. Clearing your site data erases your progress, and Safari may erase it after seven days without a visit, so download a backup if you want to keep it.

## Credits

Made by [Clancy Lin](https://theclancyjack.art) with Claude Code. The layout started from [Taste Skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx.

Text is set in [Instrument Sans](https://github.com/Instrument/instrument-sans). The ♭ ♮ ♯ and Δ signs come from [Noto](https://github.com/notofonts), resized to match. Both are under the SIL Open Font License, included in `fonts/`.

Code is released under the [MIT License](LICENSE).

Want to change the code? See [DEVELOPMENT.md](DEVELOPMENT.md).
