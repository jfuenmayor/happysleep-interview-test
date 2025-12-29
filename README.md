1. I used
   [shadcn creator](https://ui.shadcn.com/create?base=base&theme=yellow&font=public-sans&radius=small&style=nova&menuColor=inverted&baseColor=stone) to remove complexity on design system and it aims to handle CSS via tailwind and form handling via `react-hook-form`

2. I used Cursor as IDE, any chat, plan or AI model based interaction will be registered in `/documentation`

3. For form and schemas validation I will use Zod

4. I prefer the usage of PNPM as package manager

5. I opted for the Mobile-first approach for two reasons

   1. The mobile version due to the reduced space is the better approach to focus exclusively on the 'essential' for the view
   2. Since is only a form, from tablet and onwards will be filled with additional hero section, images, and context such as the 'contact us' pages like [This dribbble](https://dribbble.com/shots/23562830-Snappy-Contact-Us-Page) or [This one](https://dribbble.com/shots/7167199-Contact-Us-DailyUI-day-028)

   The way to make it responsive is by simply adding up the breakpoints into the corresponding sections/divs/layout with the responsive pattern that Tailwind provides i.e: `flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3` and so on for each desired breakpoint, all this following the desired design.

6. Assumptions/Decisions made:
   - Given the size of the task and the low complexity of the form I will not use dense folder structure.
     - **SIDE NOTE**: I highly prefer the feature-based folder structure since is one of the most easy-to-navigate/understand code structure.
   - Will mainly use useState (not useReducer) since the requirements are quite simple to handle and more straightforward to handle
   - Disregarded entirely the usage of full of async state management, and server-state utils (such as tanstack query, etc.) or redux for global state management nor any data persistance since the project does not require it and would be an overkill.
   - The usage of shadcn + baseui is purely based on the good aligmnent it has with a) ownership of each component style/behavior thanks to baseui usage of 'primitives' and b) standard and reusable ui patterns
   - Phone number will be using a simple regex and handle as a nice-to-have feature, to auto-format once set or pasted the phone number
   - A "nice-to-have" feature is included with the autocomplete of city/state based on zip code
   - Both city and state will be searchable selects taken from [this gist](https://gist.github.com/ahmu83/38865147cf3727d221941a2ef8c22a77), no free text as form response, however if the zip code includes the city not in the list (Considered edge case and out of scope since in a real case we would have a strong source of truth regarding state/cities), the component will be resilient enough to add the searched city and include it on the form.
   - Used playwright to handle end-to-end testing
   - My preference for component testing for frontend will always relies on Storybook as the to-go tool, however did not use any unit/component testing tool (frontend mainly) such as vitest since the components are out-of-the-box solution from shadcn.
