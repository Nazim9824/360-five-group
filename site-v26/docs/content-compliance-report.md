# 360 Five Group — Content Compliance Report

Source of truth: `360_Five_Group_Website_Content.docx` (client upload, 139 paragraphs).
The client Word file kept in this repository, `content/source/360 Five Group Website Content (client source).docx`, has the same 139 paragraphs.
Scope: Home / About Us, Services, Our Team, Contact Us, plus the shared header, menu and footer.
Done on 2026-12-11 and included in commit `70f116c` (Modern UI redesign and client content compliance).

## 1. Word document → website (missing approved content)

All 139 paragraphs are on the site with the exact wording, spelling and punctuation.
Nothing is missing.

Shown in a different layout, with the same words:

| Word document | Website |
|---|---|
| Current Presence: Singapore \| Cambodia \| India | Three country cards. Singapore is labelled "Regional Headquarters" (wording from the Word document's contact details); Cambodia and India are labelled "Current Presence". |
| Vietnam \| Philippines \| Indonesia \| Thailand \| Malaysia \| Myanmar | Six separate tags under "Our Expansion Roadmap". |
| Reliability: You can trust us… (and the other two values) | Heading "Reliability:" above the sentence, the same for the other two. |
| Section titles HOME PAGE / ABOUT US, SERVICES, OUR TEAM, CONTACT US | Used as page names in the navigation. |

## 2. Website → Word document (unauthorised or modified content), corrected

| Location | Before | After (from the Word document) |
|---|---|---|
| Footer | Tagline "Connecting businesses. Creating opportunities." | Removed. It is not in the Word document. |
| Footer | "A Singapore based international business consulting and corporate services group, connecting businesses, investors and opportunities across Southeast Asia and India." | "360 Five Group Pte. Ltd. is a Singapore based international business consulting and corporate services group focused on connecting businesses, investors and opportunities across Southeast Asia and India." |
| Footer, Services | CFO & Financial Advisory | CFO & Financial Advisory Services |
| Footer, Quick Links | Our Services / Our Leadership / Contact | Services / Our Team / Contact Us (the Word document's page names, also used in the header) |
| Footer, presence heading | Our Presence | Current Presence |
| Footer, presence order | Singapore, India, Cambodia | Singapore, Cambodia, India (the Word document's order) |
| Our Core Values | Reliability / Professionalism / Competitiveness (no colons) | Reliability: / Professionalism: / Competitiveness: (original punctuation) |

## 3. Remaining website text that is not a Word paragraph (allowed)

* Navigation and button labels: Home, About Us, Services, Our Team, Contact Us, Quick Links, Email, Skip to content.
* Copyright line: "© 2026 360 Five Group Pte. Ltd. All rights reserved."
* Company name used as a label: "360 FIVE GROUP PTE. LTD." above the hero headline and in the footer, and "360 FIVE GROUP" above the menu's Services text.
* City names under each country in the footer (Regional Headquarters, Phnom Penh, Ahmedabad), taken from the Word document's addresses.
* Browser tab titles: "360 Five Group | Home", "360 Five Group | Services", and so on.

The page metadata, image alt text and hidden placeholders have no marketing copy and no business claims.

## 4. Inconsistencies in the Word document (for client confirmation, not changed)

1. **Associate partner count.** The Our Team text says "supported by **six** associate partners", but the list has 11 entries: 8 named partners and 3 "Unknown" placeholders.
2. **Placeholders published as text:** "Ms. Unknown (Thailand)", "Mr. Unknown (Phillipines)", "Mr. Unknown (Indonesia)".
3. **Spelling:**
   * "estimeed" (Our Mission)
   * "Legal Servcies" and "Tax Servcies" (Compliance & Regulatory Services)
   * "Divya Bhaskar Presss" (India address)
   * "Phillipines" in the partner list, which is spelled "Philippines" elsewhere in the document
4. **Grammar:**
   * "In the world where everything is getting automated" (Our Mission)
   * "Having been stationed in China, Vietnam, and Cambodia with strong working networks in Malaysia and Indonesia." is an incomplete sentence (Michael Koh's biography).
5. **Regional network versus presence.** Gateway to ASEAN says "Our regional network currently extends across Singapore and Cambodia". India is not mentioned there, although it is listed elsewhere as a current presence.
6. **Planned expansion lists differ.** Gateway to ASEAN names four countries (Vietnam, the Philippines, Indonesia and Thailand). The Expansion Roadmap names six (it adds Malaysia and Myanmar).
7. **Punctuation is inconsistent:**
   * "Our Mission:" has a colon but "Our Vision" does not.
   * The Compliance list items have no full stops, while the other service lists do.
   * "Address (Cambodia):" has a colon but "Address (India)" does not.

## Validation

* A two-way automated text comparison found no unexplained differences after the corrections.
* The footer and Core Values were checked at 1440, 1024, 768, 390 and 360 px:
  * nothing overflows the page
  * "CFO & Financial Advisory Services" and every Core Values heading fit on one line
  * the logo stays clear of the back-to-top button
  * the motifs stay at 100 px on desktop and tablet, and 80 px on phones
* Only `index.html` (footer and Core Values text) and `styles.css` changed. The styles for the removed tagline were deleted, and the space below the logo is unchanged.
* All link targets are unchanged, and the site build passed.
