# CamboQuest experience walkthrough

This review follows a first-time visitor planning a short trip, learning a few Khmer phrases, then returning to saved places and activities. It covers the English and Khmer pages in a desktop browser and touch emulation. It is a scenario walkthrough, not a study with recruited travelers.

## Finding and finishing an activity

The full-width phone cards made it hard to compare activities. The phone directory now pairs smaller photos with the descriptions, remembers the selected filter in the URL and marks completed activities. Desktop keeps the photo grid. The passport count shows progress out of 14. The passport itself is the fifteenth experience. Stamps are stored only in the current browser.

| Experience | Friction in the walkthrough | Local change |
| --- | --- | --- |
| Discover Your Cambodia | A visitor had to guess what a budget label meant, then repeat the quiz to change it. | Show example daily costs before selection and let visitors revise trip length or spending level from the result. |
| Your First Day in Cambodia | Beginners had to select text before hearing a new language. | Provide a separate speaker for each answer, shared normal and slow playback, and an explanation after a miss. |
| Surprise Me | It was easy to lose an interesting place by tapping again. | Keep the previous suggestions during the visit and award the stamp after interaction. |
| The 20,000 Riel Challenge | A wrong answer gave no practical help. | Show a calculation hint before the next try and the arithmetic after the correct answer. |
| My Cambodia Passport | Empty stamps offered little guidance and a finished passport had no conclusion. | Recommend an unfinished activity and acknowledge completion. |
| Sounds of Cambodia | Selecting a sound and playing it required separate taps. The player fell below the mobile viewport. | Make the entire row play and pause, show remaining time, and award the stamp after one full clip. |
| Hidden Details of Angkor | Finding a detail could push its explanation or return button out of view. | Keep the zoom near the chosen detail and put the explanation alongside the image on wide screens. |
| Through Local Eyes | Two dense text panels gave the stories little visual distinction. | Give each a subject-specific illustration, a short selector and a visible source credit. |
| Find Your Khmer Dish | A supporting audio phrase could be mistaken for the written order. | Separate the large order card from its related phrase and remove repeated text. |
| One Lake, Two Seasons | The slider was separate from the image and its direction was ambiguous. | Drag on the photo or choose wet, dry or split view directly. |
| Make a Krama Postcard | Name and destination controls were too far from the preview. | Bring them next to the canvas and match the site's two-tone wordmark in the download. |
| Before You Visit | The same photo and generic retry message repeated throughout. | Change the photo and give a situation-specific hint and correct response. |
| How Far Will $500 Go? | Tall cards made comparing the three totals difficult on phones. | Put all three durations on a common scale, separate reserved money, and hide invalid estimates. |
| After Angkor | The itinerary silently switched to a closer destination without explaining how to get the original choice. | Name the minimum duration and provide a way to switch to the longer itinerary. |
| Cambodia Today | Opening the page immediately awarded a stamp and felt like another random place. | Give each day a question and reveal. Include pronunciation on phrase days and update the date on Cambodia time. |

## Returning to an activity

- Choose Learn, open First Day, and use the activity's return link. The four Learn cards should stay selected with the heading and passport link below the mobile header.
- In the quiz, choose four days and Premium. Both the option and the result should show $490 for four days and three nights. Visit the recommended place and go back. The four days, destination and total should still be there.
- Switch languages during a quiz or practice question. Check that the same question and feedback remain. Restarting should hide the next activity suggestion until completion. Existing passport stamps remain earned.
- Copy a trip and check the numbered days and public place link. Open a shared Surprise Me link in another browser. It should show the same place without awarding a stamp for opening it.
- Start a sound, then open Share. The audio should pause and the preview should use the selected sound.

## Repeatable checks

Run `npm run check`, `npm test`, `npm run build`, then `node scripts/verify-experiences.mjs` with Chrome installed. The last check serves files from the local build inside isolated browser contexts. It covers both languages, desktop, touch, activity completion, audio controls, favorites, postcard download and passport progress.

Future usability sessions could ask a first-time traveler to order a meal, correct a budget choice, find a previous surprise and finish one audio activity without guidance. Observe where they pause or need help.
