# Designing around one decision

Use this inside the existing design and review passes. Apply the sections that fit the task. A particular style, extra screen or formal report is optional. These techniques synthesize [Charles Liu’s design lessons](sources.md#decision-and-typography-studies) with implementation tests.

## Define a result someone can check

In the product line, name the person, the action, the facts needed to choose, the likeliest misstep and the visible result. Pick one fact to change. Predict how the result will change before implementing it. Include something that must stay the same. For an editorial page, the decision might be which account to follow or where to find a source.

For example, a passenger comparing three trains needs departure, arrival, number of changes and fare in the same place. They might mistake the per-person fare for the total. For a demonstration with no fees, two seats at $34 should show $68. Choose the $42 departure, check for $84 and verify that two passengers remain selected. Revert the departure and verify $68 again, including on the confirmation.

## Structure the choice

- Put the subject, decisive facts and verb in reading order. Keep the consequence beside its cause. For short lists, reveal the alternatives in parallel with units aligned. For many options, keep the current choice visible through search and filtering. A blank slate may need one useful example. A repeat visit rarely needs the tutorial again.
- Give related items common edges. Try an 8 px gap inside a field and 16–24 px between groups as a starting point. Remove separating lines in a study. If a label appears to own the next control, fix the spacing before adding another surface.
- For a reversible choice, show the default and how to change it. Before a commitment show the quantity, total, period, renewal and exit as applicable. Avoid implied urgency, invented savings, hidden opt-outs and progress unrelated to the actual steps.
- In a small grayscale capture locate the subject, active choice, next action and change in result. Reserve the strongest contrast for the current task. Pair meaningful color with text or shape. Borrow one structural device from relevant source material, then state the relationship it clarifies. For a timetable, compare aligned arrivals. For a map, compare distance.

## Design for real text

Test the actual typeface with a fallback, narrow layout, enlarged text and changing values. Reach for the specific adjustment whose symptom you can see.

| Symptom | Correction and check |
| --- | --- |
| A selected tab moves its neighbours | Keep weight stable or reserve the emphasized width. Switch in both directions. Compare 111, 888 and the widest supported amount in tabular digits. |
| Equal boxes look misaligned | Check cap height, descenders and icon bounds on a shared baseline. Try optical trimming as an enhancement. Check fallback glyphs for clipping. |
| Underlines cut into letters | Tune underline offset and thickness. Check descenders and link recognition without color. |
| A unit, exponent or ordinal opens a gap | Size and raise the suffix deliberately. Preserve meaning and the line box. Compare adjacent rows. |
| A headline takes over the phone | Bound its fluid size with rem limits and balance short lines. Keep body copy readable, often around 1rem and 1.5 line height. Recheck at 200% text size. |
| Abbreviations are louder than names | Try real small caps where the font supports them or a quieter label weight. Keep the accessible name readable. |
| Punctuation looks mechanical | Use language-appropriate quotes and apostrophes in editorial text. Preserve literal characters in commands, identifiers and user input. |
| Two long files look identical | Preserve the differentiating tail and extension. Offer the complete accessible name and a way to inspect it on touch. |
| Narrow copy tears into ragged strips | Set the correct language. Try automatic hyphenation in prose, safe wrapping for identifiers and a sensible measure. |
| Comparable titles crowd out the decision | Allow wrapping first. If limiting lines, keep the distinguishing words visible and make the full title reachable by touch and keyboard. |

## Implement feedback and recovery

Make the whole labelled row a target without nesting separate actions inside it. A comfortable touch starting point is 44 CSS px. Use the appropriate input type, input mode, autocomplete and return action. Try pasting and correcting with the keyboard open. Preserve browser zoom.

Keep dimensions stable while content loads. Acknowledge an action immediately, prevent duplicate commits while pending and ignore stale responses. Show the specific remedy next to a failed field. Keep other values, offer a retry and return focus sensibly. Respect a reader who scrolled back during streaming. For a dialog, provide a title, predictable focus, Escape and a return target.

Use a short transition only when it explains origin, direction, resistance or completion. Allow reversal during the change. Keep the same feedback without movement. At completion summarize what happened, what was selected and how to revise it. Distinguish a requested download from a file confirmed on disk.

## Verify the decision

Run the task on phone, desktop and once by keyboard. Check a boundary, a correction, a long label or enlarged text and a recoverable failure where applicable. Record the expected result, observed result and evidence. Inspect the actual saved output or committed state independently. A test confirming a value on screen supports that observation. Claims about speed, trust or conversion need measurements.

Fix blocked tasks first, then misleading or stale feedback, then visual details. Re-run the affected path. In an audit, prioritize the few findings with the greatest consequence and give each a reproducible test.

For a requested comparison, keep the original separate. Hold content, price, capabilities, imagery, viewport and starting state constant. Run the same actions in both, including the correction. Record which variables changed and any confounders. Use a credible baseline and label the intervention precisely. If no baseline survives, say so. A new reconstruction cannot establish an earlier result. The open-brief structure studies can serve as design candidates without implying a controlled experiment.
