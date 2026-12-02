# Advanced Panchapakshi App Design

Refresh the existing Panchapakshi screens with a cohesive, premium visual system while preserving Tamil copy, current navigation, calculations, SEO metadata, and form behavior.

## Design direction
- Create a modern Tamil almanac feel with deep peacock teal, warm ivory, and restrained marigold/coral accents.
- Establish clearer type hierarchy, spacing, borders, and responsive layouts through semantic theme tokens.
- Make the birth-details form feel more intentional, with a branded opening section and a balanced form layout that adapts cleanly to mobile.
- Carry the same visual language through date navigation, birth-bird details, activity slots, and sub-slot details.
- Reuse the existing Panchapakshi illustration and keep all current controls usable.

## Implementation
- Update `src/styles.css` semantic color tokens and add small reusable visual treatments.
- Refine the existing screen markup and Tailwind classes in `src/routes/index.tsx`; leave calculation and data logic unchanged.
- Check the current form at desktop and mobile sizes, then exercise the form-to-results flow and inspect preview/build logs.
