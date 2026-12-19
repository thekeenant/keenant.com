---
title: "Getting subway service changes into my calendar and my AI planner"
slug: nyctraincal
description: "The MTA announces planned work weeks ahead, but I kept finding out at the station. So I built a small Rust server that turns each subway line's alerts into a calendar you can subscribe to."
date: 2026-04-18
doodle: nyctraincal
tags: ["rust", "open-source", "nyc", "mta"]
---

One Saturday around 10pm I got to the subway entrance and checked Google Maps out of habit. My ride home is usually about 20 minutes, and it was saying an hour. The MTA app said my train was suspended, Citymapper agreed, and I ended up making three transfers to get home. If I had known earlier in the day, I would have just stayed in.

What bugged me most is that the MTA had known about this work for weeks. The information is all public, but I never think to look for it until I'm already at the station (and I doubt I'm the only one). What I do look at every day is my calendar, so I built [nyctraincal](https://nyctraincal.com), a small server that turns the MTA's service alerts for a subway line into a calendar you can subscribe to.

## Why a calendar

A calendar turned out to be a better fit than an app or notifications, for a few reasons.

It's somewhere I already look. My calendar is on my phone and my laptop, and I check it every day without thinking about it. A weekend reroute sitting next to my plans for that weekend is hard to miss, in a way a push notification at 9am on a Tuesday is not.

It's just as readable for software. iCalendar is a plain-text standard from the late 90s that every calendar app understands, and AI assistants can already read calendars through the connectors (MCP servers) they have for Google Calendar and friends. So anything that can see my calendar can see the service changes too, without me building an integration for it.

<figure class="not-prose my-8">
<svg viewBox="16 38 300 110" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full max-w-xl mx-auto text-gray-800 dark:text-gray-200" role="img" aria-label="My calendar and my AI assistant, drawn as a smiling calendar and a chat bubble talking happily with its eyes closed, each holding a red and white soup can. The cans and string are labelled nyctraincal, the tin-can phone, with a little G train on the string. The calendar says the 7 is running local on Saturday, and the assistant answers: got it, I will tell Keenan to leave early.">
  <path d="M33 92 C 33 104, 34 114, 34 124 L 64 123 C 64 113, 63 103, 63 91 Z" fill="var(--doodle-paper, transparent)"/>
  <path d="M33 99 C 43 98, 54 98, 63 98" stroke="#ef4444" stroke-width="3"/>
  <path d="M40 88 L 40 95 M 56 87 L 56 94" stroke-width="2.4"/>
  <circle cx="43" cy="108" r="1.6" fill="currentColor" stroke="none"/>
  <circle cx="53" cy="108" r="1.6" fill="currentColor" stroke="none"/>
  <path d="M44 114 C 46 117, 51 117, 53 114" stroke-width="1.5"/>
  <circle cx="39" cy="113" r="2.4" fill="#f472b6" fill-opacity="0.5" stroke="none"/>
  <circle cx="57" cy="113" r="2.4" fill="#f472b6" fill-opacity="0.5" stroke="none"/>
  <path d="M33 108 C 28 111, 26 116, 26 122"/>
  <path d="M63 110 C 68 109, 72 106, 75 102"/>
  <g transform="translate(74 97) scale(0.65) translate(-74 -97)" stroke-width="2.6">
  <path d="M74 89 C 82 88, 90 88, 96 89 M 74 105 C 82 106, 90 106, 96 105" fill="none"/>
  <ellipse cx="74" cy="97" rx="3" ry="8" fill="#cbd5e1"/>
  <path d="M78 89.4 L 78 97 L 91 97 L 91 89.2 Z" fill="#dc2626" stroke="none"/>
  <path d="M78 97 L 78 104.6 L 91 104.8 L 91 97 Z" fill="#f8fafc" stroke="none"/>
  <path d="M79.5 93.6 C 82 91.8, 84 95.2, 86.5 93 C 88 92, 89 92.8, 89.5 93.4" stroke="#fef3c7" stroke-width="1.3"/>
  <circle cx="84.5" cy="100.8" r="1.8" fill="#eab308" stroke="none"/>
  <ellipse cx="96" cy="97" rx="3.5" ry="8.2" fill="#e2e8f0"/>
  </g>
  <path d="M88.5 97 C 130 132, 190 132, 231.5 99" stroke-width="1.3"/>
  <g transform="translate(146 113) rotate(-2)">
    <path d="M0 0 C 0 -9, 3 -12, 12 -12 L 26 -12 C 31 -12, 33 -9, 33 -4 L 33 4 L 0 4 Z" fill="var(--doodle-paper, transparent)"/>
    <path d="M6 -8 h 6 v 5 h -6 Z M 16 -8 h 6 v 5 h -6 Z" stroke-width="1.2"/>
    <circle cx="28" cy="-5" r="3.2" fill="#6cbe45" stroke="none"/>
    <circle cx="8" cy="6" r="2.4"/>
    <circle cx="25" cy="6" r="2.4"/>
  </g>
  <path d="M262 96 C 262 92, 265 90, 270 90 L 289 90 C 294 90, 296 93, 296 97 L 296 114 C 296 118, 293 120, 289 120 L 276 120 L 268 127 L 269 120 C 264 120, 262 118, 262 114 Z" fill="var(--doodle-paper, transparent)"/>
  <path d="M270.5 104.5 C 272 102.5, 274.5 102.5, 276 104.5 M 281.5 104.5 C 283 102.5, 285.5 102.5, 287 104.5" stroke-width="1.5"/>
  <path d="M274.5 108.5 C 276.5 107.8, 280.5 107.8, 282.5 108.5 C 282 113.8, 275 113.8, 274.5 108.5 Z" fill="currentColor" stroke-width="1.2"/>
  <circle cx="269" cy="109" r="2.4" fill="#f472b6" fill-opacity="0.5" stroke="none"/>
  <circle cx="288" cy="109" r="2.4" fill="#f472b6" fill-opacity="0.5" stroke="none"/>
  <path d="M292 82 L 293.5 86 L 297.5 87.5 L 293.5 89 L 292 93 L 290.5 89 L 286.5 87.5 L 290.5 86 Z" fill="#a78bfa" stroke="#a78bfa" stroke-width="1"/>
  <path d="M296 105 C 301 108, 303 113, 303 119"/>
  <path d="M262 108 C 256 107, 250 105, 246 102"/>
  <g transform="translate(246 99) scale(0.65) translate(-246 -99)" stroke-width="2.6">
  <path d="M246 91 C 238 90, 230 90, 224 91 M 246 107 C 238 108, 230 108, 224 107" fill="none"/>
  <ellipse cx="246" cy="99" rx="3" ry="8" fill="#cbd5e1"/>
  <path d="M242 91.4 L 242 99 L 229 99 L 229 91.2 Z" fill="#dc2626" stroke="none"/>
  <path d="M242 99 L 242 106.6 L 229 106.8 L 229 99 Z" fill="#f8fafc" stroke="none"/>
  <path d="M230.5 95.6 C 233 93.8, 235 97.2, 237.5 95 C 239 94, 240 94.8, 240.5 95.4" stroke="#fef3c7" stroke-width="1.3"/>
  <circle cx="235.5" cy="102.8" r="1.8" fill="#eab308" stroke="none"/>
  <ellipse cx="224" cy="99" rx="3.5" ry="8.2" fill="#e2e8f0"/>
  </g>
  <g stroke-width="1.3">
    <path d="M26 52 C 26 47, 29 45, 34 45 L 104 45 C 109 45, 111 47, 111 52 L 111 61 C 111 65, 109 67, 104 67 L 52 67 L 46 75 L 45 67 L 34 67 C 29 67, 26 65, 26 61 Z" fill="var(--doodle-paper, transparent)"/>
    <path d="M216 52 C 216 47, 219 45, 224 45 L 300 45 C 305 45, 307 47, 307 52 L 307 61 C 307 65, 305 67, 300 67 L 288 67 L 285 75 L 280 67 L 224 67 C 219 67, 216 65, 216 61 Z" fill="var(--doodle-paper, transparent)"/>
  </g>
  <g fill="currentColor" stroke="none" font-size="7" text-anchor="middle" style="font-family: inherit">
    <text x="68.5" y="54.5">the 7 is running local</text>
    <text x="68.5" y="63">on Saturday</text>
    <text x="261.5" y="54.5">got it, I'll tell Keenan</text>
    <text x="261.5" y="63">to leave early</text>
  </g>
  <g fill="currentColor" stroke="none" font-size="8.5" font-style="italic" text-anchor="middle" style="font-family: inherit">
    <text x="48" y="141">my calendar</text>
    <text x="160" y="141">nyctraincal (<a href="https://en.wikipedia.org/wiki/Tin-can_telephone"><tspan text-decoration="underline">tin-can phone</tspan></a>)</text>
    <text x="279" y="141">my AI assistant</text>
  </g>
  <path d="M120 70 C 117 66, 111 68, 114 73 L 120 79 L 126 73 C 129 68, 123 66, 120 70 Z" fill="#ef4444" fill-opacity="0.8" stroke="#ef4444" stroke-width="1"/>
  <path d="M198 58 C 196 55, 191 57, 193 61 L 198 66 L 203 61 C 205 57, 200 55, 198 58 Z" fill="#f472b6" fill-opacity="0.8" stroke="#f472b6" stroke-width="1"/>
  <path d="M160 44 C 158.5 42, 155 43, 156.5 46 L 160 49.5 L 163.5 46 C 165 43, 161.5 42, 160 44 Z" fill="#ef4444" fill-opacity="0.6" stroke="#ef4444" stroke-width="1"/>
</svg>
<figcaption class="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">How I imagine it.</figcaption>
</figure>

And it needs almost no infrastructure. There are no accounts, no database, no push service and no app store. Calendar apps already do the storing, syncing across devices and refreshing; the server only has to answer "what's planned for the A?" with a text file. Services like Google Calendar fetch subscriptions from their own servers on their own schedule, not from every phone, so the whole thing gets around 130 calendar requests a day.

## What shows up

You pick a line on the site, get a URL, and add it to Google Calendar, Apple Calendar or Outlook. Each alert then shows up as an event for the time it's in effect. As I'm writing this, for example, the A train's calendar has an event overnight on January 1st:

> **A: Planned - Stops Skipped**
> In Manhattan, uptown 🔵 A local skips 72 St, 81 St-Museum of Natural History, 86 St, 96 St, 103 St, Cathedral Pkwy-110 St and 116 St. For service to these stations, take the 🔵 A to 125 St and transfer to a downtown 🔵 A…

The title is the line and the type of change, and the description is the MTA's own text, so it says exactly what the station signs will say once you get there. Each line has its own calendar, so if you ride a few lines you subscribe to each of them.

One caveat: your calendar app decides how often to refresh a subscription, and Google Calendar can take hours. The feed includes live delays too, but by the time Google picks one up it's usually over. Where this really helps is planned work, which the MTA posts days or weeks in advance.

## How I use it

These days I plan my weeks with an AI assistant that reads my calendar. Since the service changes are events in that same calendar, it sees them while we plan, and when one gets in the way of something I have planned, it points that out without me asking about trains. If my train isn't running on a weekend I'm supposed to go somewhere, for example, it tells me and asks if I want to move the plan two weeks out.

<figure class="not-prose my-8">
<svg viewBox="0 0 640 330" class="wk w-full max-w-xl mx-auto text-gray-800 dark:text-gray-200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A week in my calendar: the A train is suspended Saturday, the same day as a dinner, and my AI assistant offers to move the dinner two weeks later.">
<style>.wk .plan{animation:wk-move 8s ease-in-out infinite}@keyframes wk-move{0%,42%{transform:translateY(0);opacity:1}62%,90%{transform:translateY(130px);opacity:1}95%{transform:translateY(130px);opacity:0}96%{transform:translateY(0);opacity:0}100%{transform:translateY(0);opacity:1}}.wk .ring{animation:wk-ring 8s ease-in-out infinite}@keyframes wk-ring{0%,6%{opacity:0}12%,40%{opacity:1}48%,100%{opacity:0}}.wk .bubble{animation:wk-bubble 8s ease-in-out infinite}@keyframes wk-bubble{0%,10%{opacity:0}16%,90%{opacity:1}96%,100%{opacity:0}}@media (prefers-reduced-motion:reduce){.wk .plan,.wk .ring,.wk .bubble{animation:none}.wk .ring{opacity:1}}</style>
<text x="72" y="82" text-anchor="end" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">this</text><text x="72" y="98" text-anchor="end" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">week</text>
<text x="118" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">M</text>
<text x="194" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<text x="270" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">W</text>
<text x="346" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<text x="422" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">F</text>
<text x="498" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<text x="574" y="32" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<path d="M80 44 C 260 42, 430 45, 612 43 L 613 126 C 430 128, 260 125, 81 127 Z"/>
<path d="M156 46 C 157 74, 155 100, 156 125" stroke-width="1" opacity="0.3"/>
<path d="M232 46 C 233 74, 231 100, 232 125" stroke-width="1" opacity="0.3"/>
<path d="M308 46 C 309 74, 307 100, 308 125" stroke-width="1" opacity="0.3"/>
<path d="M384 46 C 385 74, 383 100, 384 125" stroke-width="1" opacity="0.3"/>
<path d="M460 46 C 461 74, 459 100, 460 125" stroke-width="1" opacity="0.3"/>
<path d="M536 46 C 537 74, 535 100, 536 125" stroke-width="1" opacity="0.3"/>
<text x="72" y="212" text-anchor="end" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">two weeks</text><text x="72" y="228" text-anchor="end" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">later</text>
<text x="118" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">M</text>
<text x="194" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<text x="270" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">W</text>
<text x="346" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<text x="422" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">F</text>
<text x="498" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<text x="574" y="162" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<path d="M80 174 C 260 172, 430 175, 612 173 L 613 256 C 430 258, 260 255, 81 257 Z"/>
<path d="M156 176 C 157 204, 155 230, 156 255" stroke-width="1" opacity="0.3"/>
<path d="M232 176 C 233 204, 231 230, 232 255" stroke-width="1" opacity="0.3"/>
<path d="M308 176 C 309 204, 307 230, 308 255" stroke-width="1" opacity="0.3"/>
<path d="M384 176 C 385 204, 383 230, 384 255" stroke-width="1" opacity="0.3"/>
<path d="M460 176 C 461 204, 459 230, 460 255" stroke-width="1" opacity="0.3"/>
<path d="M536 176 C 537 204, 535 230, 536 255" stroke-width="1" opacity="0.3"/>
<rect x="84" y="58" width="68" height="22" rx="6" fill="#00933c" stroke="none"/><text x="118.0" y="73.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#fff" stroke="none">gym</text>
<rect x="236" y="92" width="68" height="22" rx="6" fill="#b933ad" stroke="none"/><text x="270.0" y="107.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#fff" stroke="none">call mom</text>
<rect x="312" y="188" width="68" height="22" rx="6" fill="#00933c" stroke="none"/><text x="346.0" y="203.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#fff" stroke="none">gym</text>
<rect x="160" y="222" width="68" height="22" rx="6" fill="#fccc0a" stroke="none"/><text x="194.0" y="237.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#1f2937" stroke="none">dentist</text>
<rect x="464" y="94" width="144" height="22" rx="6" fill="#0039a6" stroke="none"/><text x="536.0" y="109.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#fff" stroke="none">A: no trains Sat–Sun</text>
<path class="ring" d="M458 50 C 490 47, 520 48, 540 50 C 543 80, 542 105, 540 122 C 510 124, 485 123, 458 121 C 456 95, 457 70, 458 50 Z" stroke="#ef4444" stroke-width="2.5"/>
<path d="M548 70 C 580 110, 580 160, 548 196" stroke-dasharray="4 5" stroke-width="1.6" opacity="0.6"/><path d="M548 196 l 9 -2 M 548 196 l 2 -9" stroke-width="1.6" opacity="0.6"/>
<g class="plan"><rect x="464" y="58" width="72" height="22" rx="6" fill="#c2410c" stroke="none"/><text x="500.0" y="73.5" text-anchor="middle" font-size="12.5" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="#fff" stroke="none">dinner</text></g>
<g class="bubble"><path d="M68 278 C 66 270, 72 266, 80 266 C 250 262, 470 264, 596 266 C 606 266, 610 272, 608 284 C 610 300, 604 306, 594 306 C 470 308, 250 307, 82 306 C 72 306, 66 300, 68 290 Z" fill="#d97757" fill-opacity="0.12" stroke-width="1.6"/><path d="M44 286 C 45 280, 46 278, 52 277 C 46 276, 45 274, 44 268 C 43 274, 42 276, 36 277 C 42 278, 43 280, 44 286 Z" fill="#d97757" stroke="#d97757" stroke-width="1.4"/><text x="338" y="291" text-anchor="middle" font-size="14" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">Your train isn&#x2019;t running Saturday. Move dinner two weeks out?</text></g>
</svg>
<figcaption class="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">My assistant sees the service change next to my plans and offers to move them.</figcaption>
</figure>

That wasn't really the plan when I built it. I made the calendar for myself to look at, and while AI assistants that could read a calendar existed back then, hardly anyone used them that way. The one I had, OpenClaw, which I ran myself, only answered when I asked it something; it didn't look over my week and bring things up on its own, which is the part that makes this useful now.

<figure class="not-prose my-8">
<svg viewBox="0 52 640 260" class="w-full max-w-xl mx-auto text-gray-800 dark:text-gray-200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Doodle: my calendar shaking hands with my AI assistant">
  <!-- calendar -->
  <path d="M93 80 C 140 78, 190 79, 234 78 L 235 104 C 190 106, 140 104, 93 106 Z" fill="#ef4444" opacity="0.85" stroke="none"/>
  <path d="M92 80 C 91 140, 93 190, 94 232 L 236 230 C 238 180, 236 128, 234 78 Z"/>
  <path d="M93 106 C 140 104, 190 106, 235 104"/>
  <path d="M122 66 L 123 92 M 206 64 L 205 90"/>
  <g stroke-width="6">
    <path d="M110 128 l 14 0" stroke="#fccc0a"/><path d="M132 128 l 14 0" stroke="#00933c"/><path d="M154 128 l 14 0" stroke="#b933ad"/><path d="M176 128 l 14 0" stroke="#ee352e"/><path d="M198 128 l 14 0" stroke="#ff6319"/>
    <path d="M110 152 l 14 0" stroke="#00933c"/><path d="M132 152 l 14 0" stroke="#0039a6"/><path d="M154 152 l 14 0" stroke="#fccc0a"/><path d="M176 152 l 14 0" stroke="#a7a9ac"/><path d="M198 152 l 14 0" stroke="#6cbe45"/>
    <path d="M110 176 l 14 0" stroke="#b933ad"/><path d="M132 176 l 14 0" stroke="#ff6319"/><path d="M154 176 l 14 0" stroke="#ee352e"/>
  </g>
  <circle cx="206" cy="204" r="13" fill="#0039a6" stroke="none"/>
  <text x="206" y="210" text-anchor="middle" font-size="15" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">A</text>
  <!-- calendar: stick arm and legs -->
  <path d="M236 172 L 318 196"/>
  <path d="M92 172 L 58 212"/>
  <path d="M140 231 L 130 262 M 190 230 L 200 262"/>
  <!-- assistant -->
  <path d="M420 92 C 470 74, 540 86, 548 140 C 556 196, 520 236, 466 234 C 412 232, 386 196, 388 152 C 390 120, 400 100, 420 92 Z" fill="#d97757" opacity="0.18" stroke="none"/>
  <path d="M420 92 C 470 74, 540 86, 548 140 C 556 196, 520 236, 466 234 C 412 232, 386 196, 388 152 C 390 120, 400 100, 420 92 Z"/>
  <path d="M468 128 C 470 148, 474 154, 494 158 C 474 162, 470 168, 468 188 C 466 168, 462 162, 442 158 C 462 154, 466 148, 468 128 Z" fill="#d97757" stroke="#d97757" stroke-width="1.8"/>
  <!-- assistant: stick arm and legs -->
  <path d="M394 172 L 318 196"/>
  <path d="M548 172 L 582 212"/>
  <path d="M448 232 L 438 262 M 488 232 L 498 262"/>
  <!-- hands meet; a small sketched heart above them -->
  <circle cx="318" cy="196" r="3.5" fill="currentColor" stroke="none"/>
  <path d="M318 160 C 312 154, 300 147, 300 137 C 300 129, 308 125, 314 129 C 316 130, 318 133, 318 133 C 318 133, 320 130, 322 129 C 328 125, 336 129, 336 137 C 336 147, 324 154, 318 160 Z" fill="#f43f5e" stroke="#e11d48" stroke-width="2"/>
  <!-- labels -->
  <text x="165" y="292" text-anchor="middle" font-size="16" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">my calendar + nyctraincal</text>
  <text x="468" y="292" text-anchor="middle" font-size="16" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">my AI assistant</text>
</svg>
<figcaption class="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">Once the alerts live in my calendar, other tools can pick them up.</figcaption>
</figure>


## How it works

The MTA publishes its service alerts as a [GTFS-Realtime](https://gtfs.org/realtime/) feed, a standard format (protobuf) that most transit agencies use. Each alert lists the routes it affects, its text, and one or more periods when it's active. Calendars have their own plain-text format, iCalendar (`.ics`), and nyctraincal translates between the two.

<figure class="not-prose my-8">
<svg viewBox="0 0 640 220" class="flow w-full max-w-xl mx-auto text-gray-800 dark:text-gray-200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="The MTA alerts feed goes to nyctraincal as protobuf, and nyctraincal serves one calendar file per line to your calendar app.">
<style>.flow .pk{animation:flow-pk 3s linear infinite}.flow .pk2{animation-delay:1.5s}@keyframes flow-pk{0%{transform:translateX(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateX(84px);opacity:0}}@media (prefers-reduced-motion:reduce){.flow .pk{animation:none;opacity:0}}</style>
<path d="M24 60 C 70 57, 120 58, 162 61 L 160 150 C 120 152, 70 151, 26 149 Z" fill="#0039a6" fill-opacity="0.12"/>
<circle cx="52" cy="84" r="14" fill="#0039a6" stroke="none"/><text x="52" y="88.5" text-anchor="middle" font-size="11" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">MTA</text>
<text x="74" y="86" font-size="11" font-family="ui-monospace, monospace" fill="currentColor" stroke="none" opacity="0.65">0a 12 08 01</text>
<text x="74" y="106" font-size="11" font-family="ui-monospace, monospace" fill="currentColor" stroke="none" opacity="0.65">1a 24 0a 03</text>
<text x="74" y="126" font-size="11" font-family="ui-monospace, monospace" fill="currentColor" stroke="none" opacity="0.65">12 08 41 2a</text>
<text x="93" y="180" text-anchor="middle" font-size="14" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">MTA alerts feed</text>
<path d="M168 104 C 200 100, 230 102, 262 104"/><path d="M262 104 l -9 -5 M 262 104 l -9 5"/>
<text x="215" y="92" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">protobuf</text>
<g class="pk"><rect x="166" y="112" width="12" height="8" rx="2" fill="#0039a6" stroke="none"/></g><g class="pk pk2"><rect x="166" y="112" width="12" height="8" rx="2" fill="#0039a6" stroke="none"/></g>
<path d="M272 62 C 310 58, 350 60, 384 63 L 383 148 C 350 150, 310 149, 273 147 Z" fill="#ef4444" fill-opacity="0.1"/>
<path d="M300 82 L 356 81 L 357 128 L 301 129 Z" stroke-width="1.6"/><path d="M300 82 L 356 81 L 356 92 L 300 93 Z" fill="#ef4444" stroke="none" opacity="0.85"/><path d="M312 76 l 0 10 M 344 75 l 0 10" stroke-width="1.6"/>
<path d="M308 104 h 10 M 324 104 h 10 M 340 104 h 10 M 308 116 h 10 M 324 116 h 10" stroke-width="1.4" opacity="0.6"/>
<text x="328" y="180" text-anchor="middle" font-size="14" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">nyctraincal</text>
<path d="M392 104 C 420 102, 448 103, 476 104"/><path d="M476 104 l -9 -5 M 476 104 l -9 5"/>
<text x="434" y="92" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">.ics per line</text>
<g class="pk"><rect x="390" y="112" width="12" height="8" rx="2" fill="#ef4444" stroke="none"/></g><g class="pk pk2"><rect x="390" y="112" width="12" height="8" rx="2" fill="#ef4444" stroke="none"/></g>
<path d="M490 46 C 520 44, 560 45, 600 47 L 599 82 C 560 83, 520 82, 491 81 Z" stroke-width="1.6"/>
<circle cx="510" cy="64" r="10" fill="#0039a6" stroke="none"/><text x="510" y="68.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">A</text>
<path d="M530 59 h 54 M 530 70 h 36" stroke-width="1.4" opacity="0.5"/>
<path d="M490 90 C 520 88, 560 89, 600 91 L 599 126 C 560 127, 520 126, 491 125 Z" stroke-width="1.6"/>
<circle cx="510" cy="108" r="10" fill="#fccc0a" stroke="none"/><text x="510" y="112.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#1f2937" stroke="none">N</text>
<path d="M530 103 h 54 M 530 114 h 36" stroke-width="1.4" opacity="0.5"/>
<path d="M490 134 C 520 132, 560 133, 600 135 L 599 170 C 560 171, 520 170, 491 169 Z" stroke-width="1.6"/>
<circle cx="510" cy="152" r="10" fill="#b933ad" stroke="none"/><text x="510" y="156.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">7</text>
<path d="M530 147 h 54 M 530 158 h 36" stroke-width="1.4" opacity="0.5"/>
<text x="545" y="200" text-anchor="middle" font-size="14" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">your calendar app</text>
</svg>
</figure>

When a calendar app asks for a line, the server fetches the alerts, keeps the ones for that line, and turns each active period into an event. An alert for planned work often covers several nights, so it becomes several events.

<figure class="not-prose my-8">
<svg viewBox="0 0 640 240" class="w-full max-w-xl mx-auto text-gray-800 dark:text-gray-200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="One MTA alert for three nights of planned work becomes three calendar events, with IDs mta-alert-36846-0, mta-alert-36846-1 and mta-alert-36846-2.">
<path d="M24 56 C 80 53, 140 54, 196 57 L 194 160 C 140 162, 80 161, 26 159 Z" fill="#fccc0a" fill-opacity="0.22"/>
<path d="M44 84 L 56 64 L 68 84 Z" fill="#fccc0a" stroke="#ca8a04" stroke-width="1.6"/><text x="56" y="81" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#1f2937" stroke="none">!</text>
<text x="78" y="80" text-anchor="start" font-size="14" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none">alert 36846</text>
<text x="40" y="108" text-anchor="start" font-size="13" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.8">planned work</text>
<text x="40" y="128" text-anchor="start" font-size="13" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.8">A trains run local</text>
<text x="40" y="148" text-anchor="start" font-size="13" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.8">Tue, Wed, Thu nights</text>
<path d="M300 60 C 400 58, 520 59, 622 61 L 621 156 C 520 158, 400 157, 301 157 Z"/>
<text x="323" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">M</text>
<text x="369" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<path d="M346 62 C 347 95, 345 125, 346 155" stroke-width="1" opacity="0.3"/>
<text x="415" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">W</text>
<path d="M392 62 C 393 95, 391 125, 392 155" stroke-width="1" opacity="0.3"/>
<text x="461" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">T</text>
<path d="M438 62 C 439 95, 437 125, 438 155" stroke-width="1" opacity="0.3"/>
<text x="507" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">F</text>
<path d="M484 62 C 485 95, 483 125, 484 155" stroke-width="1" opacity="0.3"/>
<text x="553" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<path d="M530 62 C 531 95, 529 125, 530 155" stroke-width="1" opacity="0.3"/>
<text x="599" y="50" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.6">S</text>
<path d="M576 62 C 577 95, 575 125, 576 155" stroke-width="1" opacity="0.3"/>
<rect x="351" y="118" width="36" height="28" rx="6" fill="#0039a6" stroke="none"/><text x="369" y="136.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">A</text>
<path d="M200 100 C 240 100, 331 80, 369 114" stroke-width="1.4" opacity="0.55"/><path d="M369 114 l -7 -5 M 369 114 l 2 -8" stroke-width="1.4" opacity="0.55"/>
<text x="369" y="176" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">night 1</text>
<rect x="397" y="118" width="36" height="28" rx="6" fill="#0039a6" stroke="none"/><text x="415" y="136.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">A</text>
<path d="M200 104 C 240 104, 377 80, 415 114" stroke-width="1.4" opacity="0.55"/><path d="M415 114 l -7 -5 M 415 114 l 2 -8" stroke-width="1.4" opacity="0.55"/>
<text x="415" y="176" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">night 2</text>
<rect x="443" y="118" width="36" height="28" rx="6" fill="#0039a6" stroke="none"/><text x="461" y="136.5" text-anchor="middle" font-size="12" font-weight="700" font-family="Helvetica, Arial, sans-serif" fill="#fff" stroke="none">A</text>
<path d="M200 108 C 240 108, 423 80, 461 114" stroke-width="1.4" opacity="0.55"/><path d="M461 114 l -7 -5 M 461 114 l 2 -8" stroke-width="1.4" opacity="0.55"/>
<text x="461" y="176" text-anchor="middle" font-size="12" font-family="'Comic Sans MS', 'Comic Neue', sans-serif" fill="currentColor" stroke="none" opacity="0.7">night 3</text>
<text x="320" y="212" text-anchor="middle" font-size="12" font-family="ui-monospace, monospace" fill="currentColor" stroke="none" opacity="0.7">event IDs: mta-alert-36846-0, mta-alert-36846-1, mta-alert-36846-2</text>
</svg>
</figure>

The trickier part was making events update instead of pile up. Calendar apps match events by ID, so each event's ID comes from the MTA's own alert ID. When the MTA edits an alert, the event in your calendar changes rather than a second copy appearing next to it. Each line's calendar is also cached for 30 seconds, so a lot of calendar apps refreshing at once doesn't turn into a lot of requests to the MTA.

## Building it with AI

I didn't write most of this by hand. Of the roughly 1,000 lines of Rust, most came from an AI model, first in December 2025 and again in April 2026. That was before the big jump in what these models could do later in the year, so it took a lot of back and forth: I would describe what the server should do, read what came back, and point out what was wrong. That only worked because I know Rust well enough to read it, and I think that part is easy to underestimate.

Rust also made this easier than I expected. The GTFS-Realtime schema is protobuf, and [rust-protobuf](https://github.com/stepancheg/rust-protobuf) turns it into Rust types, so whenever the model reached for a field that doesn't exist, or assumed an optional field would always be there, the code didn't compile. That caught a whole class of mistakes before I even read the code. That said, the compiler can't tell you whether an event landed on the right night, so I still had to check the logic myself.

In December 2026 I had a current model go over the whole project again, in one sitting. It split the code into a small core shared by a Docker server and a Cloudflare Worker, added tests that compare every line's calendar against what the old code produced, and redesigned the site. What I noticed most was how little back and forth it took compared to a year earlier.

The code is on [GitHub](https://github.com/thekeenant/nyctraincal.com), and you can run your own copy in Docker or as a Cloudflare Worker. If you ride the subway, give it a try. I'd much rather find out about the next suspension on a Tuesday than at 10pm on a Saturday.
