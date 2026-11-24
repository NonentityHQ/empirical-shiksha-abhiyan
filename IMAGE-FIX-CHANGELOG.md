# Image framing and page relevance fixes

## Changes in this pass

- About page founder portraits now preserve their original proportions and fit inside the available portrait frame instead of being enlarged past the frame edges.
- Reduced aggressive scroll/zoom scaling on About page photos and adjusted framing positions to keep faces and subjects in view.
- Reframed the About page's second "Beginning" image to a landscape 4:3 frame to suit the source photo.
- Replaced several portrait photos that were being forced into wide initiative cards with matching landscape assets already present in the project.
- Updated the initiatives page hero rotation to use landscape source photos.
- Expanded the Education album and Education detail gallery from five to seven supplied images, including all images already tagged for the Shiksha/Education collection.
- Changed initiative detail galleries to preserve each photograph's natural aspect ratio instead of forcing every image into the same crop.
- Updated homepage category image rotations so Education, Environment, Awareness and Clog Run categories rotate only their related supplied photos.

## Asset limitation

The supplied project ZIP does not contain dedicated classroom/teaching photographs. The Education set therefore uses the existing student/team/group and education-awareness/rally photos. No stock or fabricated classroom images were added. To show actual teaching, classroom and lesson activity on the Education page, add those original photographs to `public/images/gallery` and tag them in `src/galleryData.ts`.

## Validation

- TypeScript/TSX syntax parsing passed for all edited source files.
- All 27 local image paths referenced by the edited files were checked; none were missing.
- A full Vite production build could not be completed in this environment because dependency installation timed out and left the local Vite executable unavailable.

## Follow-up: supplied founder photos and hero framing (20 Nov 2026)

- Replaced the About page's two founder portraits with the supplied founder photos: the charcoal blazer / blue shirt portrait is Rahul Geete, and the navy suit / white shirt portrait is Jayram Malakar.
- Updated the central About image map so the new portraits appear consistently in the founder introduction, individual founder chapters and closing scene. Founder page text, sequence and layout were left intact.
- Switched About founder portraits to contained, natural-proportion frames. The closing-scene portraits also scale to the mobile frame rather than overflowing it.
- Changed the About opening photograph to `contain`, with a blurred copy behind it to fill letterbox space without cropping the original scene.
- Reframed the Mental Health rally hero to its actual 4:3 image ratio and removed the decorative clipping mask from that photograph, so people and campaign signage at the sides remain visible.
- Updated the Contact page founder cards to use the same supplied images without cropping them.

## Follow-up validation

- TypeScript/TSX syntax parsing passed for all edited TSX/TS files.
- CSS brace-balance checks passed for the edited stylesheets.
- Both founder WebP assets and the Mental Health hero asset exist and are non-empty; legacy founder image references were removed from application source.
- A full Vite production build remains unverified because the dependency installation timed out and the Vite executable is unavailable in this environment.

## Follow-up: true transparent founder cut-outs (20 Nov 2026)

- The latest uploads showed a checkerboard background that had been flattened into the image pixels; their alpha channels were fully opaque, so placing them directly on the site would have displayed the checkerboard.
- Removed the flattened checkerboard with a pixel-preserving alpha matte, keeping the supplied portraits' original RGB pixels intact; saved both cut-outs as lossless WebP with a real alpha channel. The checkerboard is not part of either asset.
- Confirmed the mapping: navy suit / white shirt = Jayram Malakar (`founder-jayram.webp`); charcoal blazer / blue shirt = Rahul Geete (`founder-rahul.webp`).
- Kept the existing About page structure, founder copy, animations and central image mapping intact. Existing About, Contact and Success Stories placements continue to use the same two filenames.

## Follow-up validation

- Both replacement founder WebP files have an alpha channel with fully transparent background pixels.
- Both assets were checked on a light background preview; no checkerboard pattern is visible.
- Source references were checked: all founder placements continue to resolve to the two updated assets.
- The production Vite build remains unverified in this environment because `node_modules` is not installed.
