# SVKO Dev

**Available.** [SVKO Dev.user.js](SVKO%20Dev.user.js) is empty. The permanent Tampermonkey loader remains enabled. The last completed target was [SVKO Trading Statistics](SVKO%20Trading%20Statistics.md) `0.7.16`.

On 26 December 2026, the complete installed production source matched the repository after the connected editor reloaded. The development file was then emptied. A fresh full tab in Edge opened one production panel with Streaks and Info. The two archives and preferences remain separate.

To move both the account archive and the market cache to another computer, use **Settings → Export JSON archive** and **Settings → Import JSON archive** in `0.7.7` or later on both computers. This build writes schema version 3 and still reads versions 1 and 2.

The shared **Period** selector offers **This month**, **Past month** and the three preceding calendar months by name. In **Streaks**, click **Info** for share holdings in USD and as a percentage of equity, the highest percentage, equity figures, snapshot time and chart notes. Closing the popover keeps the chart at the same dates.

**Data → Leverage history** lists the broker's first-tier rates. A verified pull checks each distinct open contract once. A change creates a saved warning and a Tampermonkey notification. The market cache and JSON backups retain the observations even after the warning is deleted.

Streaks reads saved positions and daily Mid prices. Each day occupies 32 pixels across all periods. Use the slider above the dates or drag the chart in any direction. Hover over a ticker for the full name or over the duration or cost for the funding, dates and peak holding. Both tooltips appear immediately and follow the pointer. You can also reach them with the Tab key. The first four letters stand in for a missing ticker and the tooltip explains the abbreviation. Each date shows the weekday. Weekend columns are shaded and bars using Friday’s close stay solid. Amber columns indicate possible market holidays inferred from gaps in saved prices. Only instruments with a visible streak appear. The sidebar shows the ticker and duration of the longest visible streak on the first line and **cost** with the signed amount on the second. A plus sign indicates a net refund. Its start date sets the order. Hover over a bar for the holding, margin and open P/L on that day, plus the peak daily holding for the streak. Hover over the exit dot for the final result after funding. The details follow the pointer. Click or tap to pin them. Rows are 48 pixels high. Info explains how the script estimates daily values. Bar thickness follows gross holding. Colour follows open P/L as a percentage of that day’s holding. Blue marks zero, teal marks gains and rose marks losses. The tooltip shows both the USD amount and the percentage. ▲ and ▼ mark the largest profit and loss in USD before funding. Each day includes realised P/L for the streak so far plus open P/L on the remaining position. Hover over a triangle or the exit dot for details. A dark right edge marks the latest reported snapshot. Shares and indices each have their own thickness scale. The local market cache also holds known tickers, asset classes and the first margin tier for each account and contract. Open Streaks on the matching Trade Nation platform to fill the local price cache. Keep the existing universal loader unchanged.

On 2026-12-23 the approved `0.6.0` production source matched the development file after saving and reopening the installed entry through vscode.dev in Edge. The [full tab bookmark](https://trading.cvladan.com/#svko-trading-statistics-full) then opened both panels. Closing the top one exposed the other. No loader or storage migration was needed.

On 2026-12-23 the two 0.5.8 sources matched after normalising line endings. Development continued in this slot. Before production installation, the new full tab fragment launched only the development dashboard. The original fragment opened both entries. The development preferences were saved with **Open in a new tab when expanding** off again after testing.

On 2026-12-23, the complete version `0.5.8` was copied into the production repository file and saved to the existing Tampermonkey entry through vscode.dev in Edge. After the editor reloaded, the entire installed source matched both local files, SHA-256 (LF) `6ab700a2cf3e37263aa3144fedf52aaae1b36af560cb73892a3e9a5b3a3a30da`. Syntax and synthetic tests passed. Both entries opened panels on the same page. Data showed the empty state in one and **Del** and **Del all** beside existing warnings in the other. No live warnings were deleted. The user explicitly requested that the development file stay populated. The universal loader and separate archives were left intact.

Last completed target: **SVKO Trading Statistics** 0.5.7. Guide: [SVKO Trading Statistics.md](SVKO%20Trading%20Statistics.md).

Version `0.5.7` adds the official Trade Nation 32 px favicon through the userscript @icon metadata. The URL was read from the official website and returned HTTP 200 with image/png content. Only the icon metadata and version identifiers changed. Syntax passed. The complete installed source was saved through vscode.dev in Edge on 2026-10-23 and verified after reloading, SHA-256 (LF) `110750c1d8ff0f8ef3b5d571d52012d932bc5891b08fc8c781efa5977a8a657f`. The saved icon directive was visually verified in the editor; the Tampermonkey dashboard icon was not inspected. SVKO Dev.user.js was then emptied. The universal loader, settings and archive were unchanged.

Version `0.5.6` replaces the amber reminder badge with a compact text status line before the title. Missing successful pulls, overdue pulls, failed or differing broker checks, required checks and saved warnings are reported separately. Multiple reasons appear together and clicking the line opens Data. There is no lamp, background badge or date tooltip; its 12 px font is unchanged. The line disappears when nothing requires attention. Syntax and the complete synthetic checks passed, including mixed account states and independent warning counts. The complete source was saved through vscode.dev in Edge on 2026-10-23 and matched after editor reload, SHA-256 (LF) `4232b169601dba917df3ee9bcb946a63a47230ec0441467438268ee3830675dc`. Live production displayed the existing Spread account failure and missing successful pull together, with a transparent background, no border or tooltip, and a 53 px header. Clicking the line from Calendar opened Data. The development file was emptied after verification. No archive records, preferences or loader metadata were changed. No website publication or Git push was performed. The user tested and accepted the completed changes on 2026-10-23. This development session is closed; SVKO Dev.user.js was confirmed empty (0 bytes) and the reusable slot is available.

Version `0.5.5` makes the shared JSON window resizable from its lower-right handle and reduces its default width from 650 px to 400 px. The handle also supports arrow keys in 10 px steps and Shift in 40 px steps. Width and height are validated preferences, saved at the end of a pointer resize, restored in fresh panels, and included in JSON backups. Content scrolls inside the bounded window. No observer or timer was added. Syntax and the complete synthetic checks passed, including invalid dimensions and cross-platform archive transfers with a saved window size. The complete source was saved through vscode.dev in Edge on 2026-10-23; readback after reloading matched SHA-256 (LF) `ae3538bdf330e484558602bbb331dc6019df72ac463e19edbff975ce4477f455`. Live production observations confirmed changing dimensions and scrolling within the resized content. A fresh page loaded the saved 464 by 508 px size before any resize in that page. The user continued adjusting the original window during verification; their chosen size was not reset. The development file was emptied after source verification. Raw records and the universal loader were unchanged. No website publication or Git push was performed.

Version `0.5.4` sets the uppercase title to 14 px, weight 400 and 2 px letter spacing. The main Close button uses a 16 px SVG icon centred in a 28 px button; its accessible name and existing close action are retained. The heading actions do not wrap internally. Other text sizes and the transaction popover close button are unchanged. Syntax and the complete synthetic checks passed. The full source was saved through vscode.dev in Edge on 2026-10-23 and verified after reloading, SHA-256 (LF) `36db6550555707352ced708c69a2b877751aa107a34f0f07290c7297abd3112d`. The installed title, button and icon had identical vertical centre coordinates. Clicking Close removed the panel, and reloading reopened it successfully. The development file was emptied after saved-source verification. Archive storage and the universal loader were unchanged; no website publication or Git push was performed.

Version `0.5.3` places navigation and the right-aligned title in one header row on wide screens. The title appears immediately before Close, in uppercase, normal weight, with 1.5 px letter spacing and an 18 px font size and line height, as requested. The archive-storage description is retained as a title tooltip. Navigation and filters have more vertical padding. The dialog height increases from 92vh to 96vh. Calendar proportions and other font sizes are unchanged. Syntax and the complete synthetic checks passed. The source was saved through vscode.dev in the existing Edge profile on 2026-10-23; complete readback after reloading matched SHA-256 (LF) `e841f13b4ffb857b775bb08dce445050c77a11e08bfa04e6f05c30b3e570bb75`. The installed title style and position were verified, including its 18 px size, 400 weight and 1.5 px spacing. The taller calendar fitted the normal viewport and retained scrolling in a shorter window. The development file was emptied after verification. Archive storage and the universal loader were unchanged; no website publication or Git push was performed.

The complete 0.5.2 source was saved through the connected vscode.dev editor on 2026-10-23. Full source readback after reloading matched the repository after normalising clipboard line endings, SHA-256 (LF) `ec1270941955ec0f2704906aacce996b3e5ddf7e2a96cec39707ebe5ebde8a63`. The installed calendar fitted the 1912 by 987 viewport with zero vertical or grid overflow and no clipped day contents. Cells measured approximately 154.67 by 100.83 px, preserving the 1.534:1 aspect ratio. The main header measured 71 px and the filters 43 px. Amounts remained 16 px and breakdowns 10 px; every font-size declaration matched 0.5.1. Calendar notes retained the complete original explanation in its hover tooltip. Temporary viewport overrides were reset. Only after saved-source verification was the development file emptied. The universal loader and archive storage were unchanged. No website publication or Git push was performed.

Trading Statistics 0.5.1 was corrected on 2026-10-23 without taking over this slot, which held Web Recorder work when the investigation began. Its parser was checked against synthetic fixtures and both live broker export formats, then the complete production source was saved through vscode.dev in Windows Edge. This task did not modify the development source or installed universal loader. See [SVKO Trading Statistics.md](SVKO%20Trading%20Statistics.md) for the validation record.

Previously completed target: **SVKO Trading Statistics** 0.5.0. Guide: [SVKO Trading Statistics.md](SVKO%20Trading%20Statistics.md).

Version 0.5.0 was saved through the connected vscode.dev editor on 2026-10-22. Full source readback after reloading the editor matched the repository, SHA-256 `29f065e38d59f1bceb328dcbaba115738148a55a0c031f57d3c854ddebbc2359`. Syntax and all synthetic Node checks passed. Browser checks used isolated synthetic storage, including preference saving and restoration after reopening, and did not migrate or modify either installed archive. The local production backup check resolved all 48 postings in three adjacent second groups, adding USD 1.12 in funding charges while retaining every previously attributed event. After the saved source comparison, `SVKO Dev.user.js` was emptied to zero bytes. The universal loader was not edited. The user re-enabled the production entry after browser URL policy blocked extension controls. A fresh production page then showed exactly one panel with the real archive and no unresolved-posting warning. October now includes USD 122.72 in adjustments and USD 698.14 net; 14 October includes the previously omitted USD 0.42 charge. Calendar and Costs automatically scrolled to their drilldowns. The saved trades-only filter reduced 20 October from 58 postings to seven trades, carried over to Costs (81 Berkshire trades), and remained enabled after a page reload. Production JSON checks confirmed one movable popover, reference replacement at the retained position, successful copy status, outside-click dismissal and Escape without closing the main panel, plus reuse in Transactions and Transfers. Raw records were not edited; only the requested trades-only preference was saved. The empty development file executes no code, and the universal loader remains unchanged. No website publication or Git push was performed.

Previously completed target: **SVKO TradingView Alert Speech** (0.2.3). Guide: [SVKO TradingView Alert Speech.md](SVKO%20TradingView%20Alert%20Speech.md). Version 0.2.3 was installed on 2026-10-22 through the existing connected vscode.dev editor. Full source readback after reloading the editor matched the repository, SHA-256 `ddcbe66bc2d2c4f530f4d6102b5deea9f3207ae109e5a678c18a39d7920f5bdd`. Syntax and all 58 scenarios passed. An isolated two tab browser harness confirmed one synthetic generation and one playback for a simultaneous duplicate using native Web Locks and localStorage. No paid verification request was made. Temporary verification state was removed. Both existing chart tabs were reloaded and each showed one production panel with speech enabled and the saved closed state. The production script and universal development loader are enabled; `SVKO Dev.user.js` is empty. Settings, recordings and panel preferences were preserved. Website publication and Git push were not requested.

Previously completed target: **SVKO TradingView Alert Speech** (0.2.2). Guide: [SVKO TradingView Alert Speech.md](SVKO%20TradingView%20Alert%20Speech.md). Version 0.2.2 was installed on 2026-10-21 through the existing connected vscode.dev editor. Full source readback after reloading the editor matched the repository, SHA-256 `7eb2b3e821b47d5c16a572dbc40781d5a318046b5046677ee13dbf00321aeafe`. Syntax, 15 detection scenarios, 23 speech scenarios and eight panel scenarios passed. Live production checks confirmed exactly one panel, dragging, resizing, identical geometry after reload, persistent closed state, reopening through Show debug panel and viewport constraints at 500 × 300. The default viewport was restored. The panel was left closed after verification. Settings and recordings were not edited or migrated. Hidden speech playback and error handling were checked with synthetic audio; no paid test request was made. The production script is enabled, the development file is empty and the universal development loader remains enabled and unchanged. No website publication was performed.

Previously completed target: **SVKO TradingView Watchlist** (0.2.1). Guide: [SVKO TradingView Watchlist.md](SVKO%20TradingView%20Watchlist.md). On 2026-10-21, the complete production source was saved through vscode.dev and verified after reloading the editor. All 15 regression scenarios passed. Production was checked on the symbol and chart pages after emptying `SVKO Dev.user.js` to zero bytes. No duplicate badges were found. The website update is deferred.

Previously completed target: **SVKO TradingView Squawkbox** (0.1.1). Guide: [SVKO TradingView Squawkbox.md](SVKO%20TradingView%20Squawkbox.md). On 2026-10-02, the user saved the separate production entry. Its complete saved source was read through a fresh vscode.dev connection. Only trailing whitespace differed; the repository was aligned with the saved source, SHA-256 `a00716cd2fb1e89a5f404a1c65b81364af14d6f5038f972173f5cafbf3bc6a12`. Only after this comparison was `SVKO Dev.user.js` emptied to zero bytes. The reloaded TradingView tab showed the production Squawkbox menu command and the enabled development loader without a Squawkbox command. Manual opening and minimize/restore work in production. Development settings remain untouched and separate from production. Syntax and 20 automated scenarios passed. Production followed IG:NASDAQ and counted more than 20 sounds while minimized, with direction indicators updating. The panel was closed after the check, stopping playback. Hidden tab operation remains unverified. See [PUBLISH.md](PUBLISH.md).

Previously completed target: **SVKO TradingView Alerts Custom Sounds** (0.1.0). Guide: [SVKO TradingView Alerts Custom Sounds.md](SVKO%20TradingView%20Alerts%20Custom%20Sounds.md). On 2026-10-02, a fresh read of the user-saved production source through vscode.dev matched repository SHA-256 `f982e572ad20cdfa539ed8089bbd5333b786e5ec3c2450f60c12971424161324`. The only initial difference was four spaces on a blank line, removed from the repository source. Only after the complete comparison was the development file emptied. Reloading TradingView showed exactly one custom selector; importing and previewing a synthetic WAV in the separate production library completed successfully. The production menu has Manage custom sounds; the enabled development loader has no sound command. Development recordings remain untouched. Syntax and 34 synthetic scenarios passed before publication, and one real toast completed playback during development. See [PUBLISH.md](PUBLISH.md).

Previously completed target: `SVKO TradingView Alert Speech.user.js` (0.2.0). Guide: [SVKO TradingView Alert Speech.md](SVKO%20TradingView%20Alert%20Speech.md). On 2026-10-02 the user saved the production entry. Its complete source was read through the connected vscode.dev editor and matched the repository SHA-256 `65c75a9eea605e3f619c6ea77dd94e251325c18e2a7c1938875b6a03f2e65f25`. Only then was the development file emptied. Reloading TradingView showed exactly one production panel, automatic listening and the production Speech settings command. The menu showed the empty SVKO Dev loader still enabled with no development speech command.

All 15 detection and 20 speech scenarios passed before publication. Development also passed live English and Serbian speech and recording reuse after reload. The production identity has separate empty settings; the user must enter their key there. Production settings and section defaults were checked, but production speech was not sent without a key. Development credentials and recordings remain in SVKO Dev storage, untouched and not migrated. See [PUBLISH.md](PUBLISH.md) for publication evidence.

Deferred target: `TradingView Custom Sound.user.js` (sample 3.0.0), saved as `TradingView Custom Sound ( Not Finished )`. Guide: [TradingView Custom Sound.md](TradingView%20Custom%20Sound.md).

On 2026-09-14 the user ended the basic Custom Sound trial and deferred further work. The complete local development source was copied to its own repository file with the requested name suffix. Syntax and full saved content verification passed before `SVKO Dev.user.js` was emptied. The slot is free. This was a user requested deferral, not a finished production publication. No installed script, universal loader or storage was changed. Already loaded pages retain the previous trial code until reloaded.

The Watchlist session completed on 2026-09-14. The user created and saved the production entry in Tampermonkey. Codex reopened its complete source through vscode.dev and verified that it matched the repository source. Only after that comparison was `SVKO Dev.user.js` emptied to zero bytes. The single installed universal loader was left unchanged and enabled for reuse.

Validation passed all 14 regression scenarios and the syntax check. After reloading TradingView with the empty development file, production showed white hover prices with transparent backgrounds for both regular and extended session instruments. Regular prices were hidden outside row hover, extended badges restored their colored percentages on exit, and no row had duplicate badges. There was exactly one Watchlist stylesheet.

The AI `0.2.6`, Links `0.6.3`, and Tab Titles `0.6.3` icon updates were saved in their existing entries through vscode.dev in Edge. Reopening all three sources after the workspace reloaded confirmed complete source hashes matching the repository. Their executable bodies and stored settings were unchanged.

Completed script guide: [SVKO TradingView Watchlist.md](SVKO%20TradingView%20Watchlist.md). Read [PUBLISH.md](PUBLISH.md) for the verified publication workflow and [AGENTS.md](AGENTS.md) before starting the next target. The slot is empty and free after the Watchlist update described above. Do not overwrite its installed universal metadata with production metadata.

## Permanent universal loader

The user requested this permanent configuration on 2026-09-11. Reuse the single installed `SVKO Dev` entry and preserve its existing namespace when updating it. The namespace below is the repository default for a new entry. This block is the canonical loader source; do not create an additional loader file or a second development entry.

```js
// ==UserScript==
// @name         SVKO Dev
// @namespace    cvladan.com
// @version      1.0.0
// @description  Reusable local development slot for SVKO userscripts.
// @match        https://*/*
// @match        http://*/*
// @noframes
// @run-at       document-idle
// @connect      *
// @grant        unsafeWindow
// @grant        window.close
// @grant        window.focus
// @grant        window.onurlchange
// @grant        GM_addElement
// @grant        GM_addStyle
// @grant        GM_download
// @grant        GM_getResourceText
// @grant        GM_info
// @grant        GM_log
// @grant        GM_notification
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_setClipboard
// @grant        GM_getTab
// @grant        GM_saveTab
// @grant        GM_getTabs
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_setValues
// @grant        GM_getValues
// @grant        GM_deleteValues
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_webRequest
// @grant        GM_cookie
// @grant        GM_audio
// @grant        GM_getResourceURL
// @grant        GM_xmlhttpRequest
// @grant        GM.addElement
// @grant        GM.addStyle
// @grant        GM.download
// @grant        GM.getResourceText
// @grant        GM.info
// @grant        GM.log
// @grant        GM.notification
// @grant        GM.openInTab
// @grant        GM.registerMenuCommand
// @grant        GM.unregisterMenuCommand
// @grant        GM.setClipboard
// @grant        GM.getTab
// @grant        GM.saveTab
// @grant        GM.getTabs
// @grant        GM.setValue
// @grant        GM.getValue
// @grant        GM.deleteValue
// @grant        GM.listValues
// @grant        GM.setValues
// @grant        GM.getValues
// @grant        GM.deleteValues
// @grant        GM.addValueChangeListener
// @grant        GM.removeValueChangeListener
// @grant        GM.webRequest
// @grant        GM.cookie
// @grant        GM.audio
// @grant        GM.getResourceUrl
// @grant        GM.xmlHttpRequest
// @resource     uPlotJS https://cdn.jsdelivr.net/npm/uplot@1.6.32/dist/uPlot.iife.min.js
// @resource     uPlotCSS https://cdn.jsdelivr.net/npm/uplot@1.6.32/dist/uPlot.min.css
// @require      file:///Users/cvladan/dev.trading/userscripts/SVKO%20Dev.user.js
// ==/UserScript==
```

Keep all HTTP/HTTPS matches, the explicit GM grants, `@connect *`, the pinned uPlot resources and the absolute local `@require` across development sessions. Do not replace them with the current target's narrower metadata. Ordinary changes require only saving `SVKO Dev.user.js` and reloading the target page.

Tampermonkey requires named grants; do not substitute `@grant *` or `@grant none`. Both legacy and modern API names are listed, including the differently capitalised resource URL and HTTP request APIs. Availability still depends on the installed Tampermonkey/browser version; a grant cannot provide an unsupported API. See the [official grant documentation](https://www.tampermonkey.net/documentation.php?locale=en&q=grant) and [API reference](https://www.tampermonkey.net/documentation.php).

The loader defaults to the top frame at `document-idle`. Only a target that actually needs a different run timing, frame policy, execution context or a new named resource warrants changing those settings. Resource declarations make uPlot available without executing it; the local source loads it only when charts are requested. Keep the local file as the sole `@require`.

Universal matching covers ordinary websites, not browser-internal or extension pages. Each target source must return before doing work on an unrelated host/path or frame. Trading Statistics may register its menu command on ordinary pages, as requested. Broad grants do not themselves read data, send requests or create listeners.

Keep production metadata scoped to actual requirements. The complete source in the disk development file retains its production identity and metadata; its header does not configure this loader. The development and production entries have separate storage.

## Installation status

On 2026-09-11 the user confirmed saving the universal loader. Live checks verified that it loads the local Trading Statistics source, its chart resources and GM storage on both Trade Nation and an unrelated HTTPS page. Editing the local file and reloading is sufficient for this session.

Trading Statistics 0.4.4 development completed on 2026-09-12. The user confirmed saving the complete production source in Tampermonkey. After confirming that both repository sources matched and preserving the archive, `SVKO Dev.user.js` was emptied. The production panel loaded successfully after reload with an initially separate, empty archive. The single SVKO Dev entry was left untouched and its required file now executes no code.

The final development backup is `/Users/cvladan/Downloads/Trading Statistics 2026-09-12.json`. Its format and complete archive were validated before importing into production: two accounts, 4,261 records and saved preferences. Subsequent production pulls matched all 12 exported fields for 3,434 CFD records and 827 Spread records, with zero differing references on either account. The independent dashboard retained All accounts, All stored data and April 2026 after reload; calendar keyboard navigation was checked on the installed production version.

Watchlist subsequently used this slot and completed on 2026-09-14 as recorded above. Custom Sound was subsequently deferred and saved to its own file; the development slot is empty again. Read the next target guide before using the slot. Keep the permanent universal loader unchanged. The old development identity's GM archive has not been deleted; the verified JSON backup remains outside the repository.
