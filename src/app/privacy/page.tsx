import Link from "next/link";
import { SAFETY_RULES } from "@/lib/safety";
import { GA_ID } from "@/lib/analytics";

export const metadata = { title: "Privacy Policy" };

/** The index under the title: each section's id and its heading. */
const SECTIONS: [string, string][] = [
  ["who-we-are", "Who we are"],
  ["what-we-collect", "What we collect"],
  ["what-we-do-not-do", "What we do not do"],
  ["who-can-see", "Who can see your data"],
  ["services", "Services that process your data"],
  ["payments", "Payments and contributions"],
  ["your-choices", "Your choices"],
  ["safety-rules", "Safety rules the database enforces"],
  ["extension", "AlgeBridge Hints browser extension"],
  ["childrens-privacy", "Children's privacy"],
  ["contact", "Contact"],
];

export default function PrivacyPage() {
  return (
    <article className="prose-slate mx-auto max-w-2xl">
      <h1 className="page-title">Privacy Policy</h1>
      <p className="mt-1 text-sm text-slate-500">Last updated: December 14, 2026</p>

      {/* Ten sections over several screens: an index, so a parent or a
          district reviewer can go straight to the part they need. */}
      <nav aria-label="On this page" className="mt-5 rounded-xl border border-slate-200 bg-surface px-4 py-3">
        <p className="eyebrow">On this page</p>
        <ul className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="inline-block py-0.5 font-medium text-bridge-700 underline decoration-bridge-200 underline-offset-2 hover:decoration-bridge-500">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 space-y-6 text-slate-700">
        <section id="who-we-are" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Who we are</h2>
          <p className="mt-2">
            AlgeBridge is a free course in core Algebra 1 skills for students in grades 7 to 10,
            at learn.algebridge.org. This policy explains what we collect, why, who processes it,
            and the choices you have. It describes what the app does today, including what it
            does not do yet.
          </p>
        </section>

        <section id="what-we-collect" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">What we collect</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>Account info</strong>: your email, your real first and last name, your role (student, teacher or tutor), and what you picked at sign-up (student, teacher, parent or tutor). A teacher waiting for their account to be checked can add their school name, which only the AlgeBridge team sees. We also note where a new account came from (for example the website that linked here, a tagged link we shared, or a friend's invite link), and, when a friend's invite brought you, whose. Only the AlgeBridge team sees this. A browser that sends Global Privacy Control keeps no source. If you sign up with a password, it is stored hashed by our sign-in service, Supabase, and nobody at AlgeBridge can read it. If you sign in with Google, Google gives us your name and email.</li>
            <li><strong>Learning progress</strong>: skills completed, practice results, your answers to a check your teacher assigns, XP, Bridgeys, streaks, the interests you pick or describe, and your notebook. It is saved to your account, and the teacher of any class you are in can read it.</li>
            <li><strong>Profile</strong>: an optional photo and bio. Photos are not at a public link: only the people allowed to see you, while signed in, can open yours. A bio with a phone number, email address or social media username is not saved.</li>
            <li><strong>Messages and calls</strong>: direct messages, group messages, requests for help from a tutor, and call records, including the text recap written after a call.</li>
            <li><strong>Leaderboard</strong>: on unless you turn it off. Your first name and last initial, Bridgeys, skills finished and best house piece are shown to signed-in AlgeBridge users, never to visitors who are not signed in, and never with your account id. You agree to this when you create your account. Untick &quot;Shown on the board&quot; on the leaderboard page to hide yourself. School accounts are never shown.</li>
            <li><strong>Activity strip</strong>: a running line under the header shows signed-in AlgeBridge users moments like &quot;Ava finished Two-Step Equations&quot;: a student&apos;s first name only, and that they solved a problem, earned Bridgeys, finished a skill or unit, bought something in the shop or played a game. Only students who are on the leaderboard appear, school accounts never do, visitors who are not signed in never see it, and each moment is deleted after 7 days. Turning off &quot;Shown on the board&quot; also keeps you off the strip.</li>
            <li><strong>How practice goes</strong>: to see where students get stuck, the app records small facts such as which skill was open, seconds per problem, right or wrong, skips, Archie use, games played, and the answer to an occasional one-tap question, &quot;How are you feeling at this exact moment?&quot; (Frustrated to Great). These carry the same random code as visit counts, made fresh each day, never an account, name, email or IP address, and no typed text. Only AlgeBridge admins see the totals, and rows are deleted after about 13 months.</li>
            <li><strong>Visit counts</strong>: AlgeBridge counts visits to algebridge.org and to this site as daily totals: the page, with any account, group or call id taken out, the site that linked to it, and whether it was a phone, tablet or computer. A random code your browser makes fresh each day lets one visit count once that day. It is never tied to your account, name, email or IP address, and the next day a new one replaces it. Admins, bots and browsers that send Global Privacy Control are left out, and only AlgeBridge admins see the totals.</li>
            <li><strong>Feedback</strong>: what you send through the feedback page, the page you sent it from, and a contact email (your account email unless you change it).</li>
            <li><strong>Reports</strong>: if you report someone, the reason you pick, any details you add, where it happened (the conversation, group or call), the account you reported, and which message you reported, if any. Reports are saved for an AlgeBridge admin to read and are not shown to the person reported. The report quotes the message from the database&apos;s own copy, and one account can send at most 30 reports an hour. Reports wait in a list for an admin to read, so a report is not read right away.</li>
            <li><strong>Blocks</strong>: the people you block are kept with your account, so a blocked person cannot message you, call you or add you to a group chat on any device. The person you block is not told.</li>
          </ul>
        </section>

        <section id="what-we-do-not-do" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">What we do not do</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>We do not sell your data.</li>
            <li>We do not show ads.</li>
            <li>We do not record video calls. Video and audio go straight between the two browsers and are not stored.</li>
          </ul>
        </section>

        <section id="who-can-see" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Who can see your data</h2>
          <p className="mt-2">
            Accounts and data are stored with Supabase (a Postgres database) and protected by
            row-level security, which decides what each account can read:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>A student can read their own records, tutor profiles without their email, the leaderboard, and the members and messages of group chats they are in.</li>
            <li>Only a teacher account can make a class. A student joins one only with the class code or by accepting the teacher&apos;s invite, and the teacher can then read the name, email and progress of each student in it.</li>
            <li>A tutor never reads student email addresses. A tutor sees the name and photo only of students they may reach (see the safety rules below) or who are in their own group chats.</li>
            <li>A student in a teacher&apos;s class is a school account: only their teacher and AlgeBridge admins can message or call them, tutors do not see their requests for help, and they are not on the leaderboard.</li>
            <li>AlgeBridge admins can read every profile.</li>
          </ul>
          <p className="mt-2">
            An AlgeBridge admin approves each teacher account by hand before it can make a class. Tutor
            accounts need an access code from AlgeBridge, one shared code for all tutors.
          </p>
        </section>

        <section id="services" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Services that process your data</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>Supabase</strong> stores accounts, progress, messages and photos, and carries messages and call signals live.</li>
            <li><strong>Vercel</strong> hosts the website.</li>
            <li><strong>Stripe</strong> processes contributions from adult supporters. See <a href="#payments" className="underline">Payments and contributions</a>.</li>
            <li><strong>Groq</strong> writes three kinds of text. (OpenAI is a backup that is switched off today; this page will name it before it is turned on.) Archie, the study helper, gets the problem on screen with its hint and worked solution, the conversation, and the student&apos;s first name and picked interests, never a last name or email. Interests get only the words a student types about them; tapping a listed interest uses no AI. Word problems set in an interest get a problem the app made and the chosen topic. The Hints extension is described below.</li>
            <li><strong>Test review</strong>: a student who photographs a graded test first cuts their name and the test&apos;s header off on their own device; only the part they keep is sent. Groq reads that part into text (Anthropic or OpenAI instead, if one is switched on later; this page will say so first), and Groq grades the text. No photo and no text is stored by AlgeBridge: the photo goes to the reader in one request and is gone when the answer comes back, and the text stays in the student&apos;s own browser tab until it closes.</li>
            <li><strong>Anthropic or OpenAI</strong>, when one is set up, writes the recap after a tutoring call. It gets both people&apos;s names, the call&apos;s captions as a transcript labeled by speaker (if captions were on), and the student&apos;s notebook. The recap is saved with the call record and sent to the other person as a message. Without either service, a template on our own server writes it.</li>
            <li><strong>Google</strong>: if anyone turns on captions in a call, the browser&apos;s speech recognition turns the audio into text, and in Chrome that is a Google service. Google also handles &quot;Continue with Google&quot; sign-in if you choose it.</li>
            <li><strong>YouTube</strong> plays the lesson videos, embedded from youtube-nocookie.com. Your browser contacts YouTube when a lesson&apos;s video player loads.</li>
            {GA_ID && (
              <li><strong>Google Analytics</strong> counts visits: which pages open, when, the browser and screen size, and a rough location worked out from the IP address, which Google does not keep. It sets a cookie with a random ID so one visitor over several days counts once. It gets no name, email, answer or message, the advertising features are off, and browsers that send Global Privacy Control are left out. Pages reach it with any account, group or call id taken out, and admins are left out. The demo frames on algebridge.org are counted there, not here.</li>
            )}
          </ul>
          <p className="mt-2">
            AlgeBridge checks each message to Archie, and each question to the Hints extension,
            against a list of phrases that suggest self-harm, abuse or danger: English, the common
            ways to say it in Spanish, Haitian Creole and Portuguese, the commonest phrasings in French,
            German, Italian, Polish and Vietnamese, and a few phrases in Chinese, Arabic, Russian,
            Ukrainian, Korean and Hindi. Archie also reads a student&apos;s last two
            messages together. A match goes to no AI service, and the student gets fixed text: talk
            to a trusted adult or school counselor now, call or text 988 or text HOME to 741741
            (Crisis Text Line) from any phone, chat with 988 online, or call 911. On the site this
            shows as a card with those as buttons. Archie checks in the student&apos;s browser, so a
            match is not sent to our server, not saved into a tutor booking, and not sent to a tutor.
            The Hints extension&apos;s check runs on our server, so its words reach our server and
            stop there. A message the list misses goes to the AI service like any other, and the AI
            is told to send the student to a trusted adult. Nobody is alerted, and the message is
            not stored.
          </p>
        </section>

        <section id="payments" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Payments and contributions</h2>
          <p className="mt-2">
            Contributions are processed by Stripe, Inc. When you contribute, you enter your payment
            details directly on Stripe&apos;s secure checkout page. Algebridge never receives or
            stores your full card number or bank details.
          </p>
          <p className="mt-2">
            From Stripe, we receive your email address, your name if you choose to give it, the
            amount and date of your contribution. We use this information only to send receipts,
            answer your questions, keep financial records, and, if you wish, thank you.
          </p>
          <p className="mt-2">
            We do not sell, rent, or share contributor information with anyone, and we do not add
            contributors to marketing lists without their permission. Stripe&apos;s handling of your
            information is described in its privacy policy at{" "}
            <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">https://stripe.com/privacy</a>.
          </p>
          <p className="mt-2">
            Contributions are made by adults. Students do not need to contribute or provide any
            payment information to use Algebridge.
          </p>
        </section>

        <section id="your-choices" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Your choices</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Lessons and practice need a free account, so your work saves and your teacher can see it. Pages that work without an account, like the games, keep what you do only in your browser.</li>
            <li>You can <strong>delete your account</strong> at any time from your account page. That deletes your profile, progress, notebook, class memberships, leaderboard entry, help requests, every direct message you sent or received, and the group chat messages you sent. Those messages are first kept for 90 days, readable only by AlgeBridge admins for a safety review. After that, nobody can read them. These stay stored until you email us to remove them: photos you uploaded, feedback and reports you sent (they keep the message and contact email, no longer linked to you), and call records (the time and recap stay, no longer linked to you).</li>
            <li>You can change your profile photo and bio whenever you like. To remove a photo, email us and we will.</li>
            <li>You are on the leaderboard unless you turn it off, and one checkbox on the leaderboard page hides you.</li>
            <li>You can <strong>report</strong> any message, person, group or call, and <strong>block</strong> anyone you talk to. A block is kept with your account and works on every device.</li>
            <li>You can leave any group chat.</li>
          </ul>
        </section>

        <section id="safety-rules" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Safety rules the database enforces</h2>
          <p className="mt-2">
            These rules are checked by the database itself, whatever app talks to it:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {SAFETY_RULES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section id="extension" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">AlgeBridge Hints browser extension</h2>
          <p className="mt-2">
            AlgeBridge Hints is our Chrome extension. It is in testing and not yet published in
            the Chrome Web Store; this section describes how it works. It spots Algebra 1 and Algebra 2 problems
            on the pages you visit and gives step by step hints, never the answer. It works
            without an account.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>Reading the page</strong>, the extension looks for math on the page you have open, right on your computer. Nothing from the page is sent just because you opened it.</li>
            <li><strong>When you ask for a hint</strong>, check an answer, or ask a question, it sends AlgeBridge only that one problem (up to 600 characters), the hints you have already seen for it, the answer or question you typed, if any, and which kind of help you asked for. It also sends back a sealed note our server made for that problem on your last hint, which only our server can open. Nothing else from the page goes with it: no page address, no browsing history, no cookies, and no AlgeBridge login. The text is processed by the AI service we use (Groq, with OpenAI as a backup) to write your hint. We do not log or save it.</li>
            <li><strong>A random install ID</strong>, made when you add the extension, goes with each request. It is not linked to your name, email, or AlgeBridge account. Our server holds it, your internet address, and a scrambled fingerprint of the problem only in memory, to count requests over the last 10 minutes so no one can ask for too many hints or answer checks in a short time. We do not save them to a database.</li>
            <li><strong>Settings and counts</strong>, your on or off choice, how problems are shown, and any sites you paused are saved in Chrome&apos;s extension storage (and synced to your Chrome profile if you use Chrome sync). Today&apos;s count of problems spotted and hints used stays on your device.</li>
          </ul>
          <p className="mt-2">
            The extension has no ads and does not collect your browsing history. When you pause it on a
            site or turn it off from its toolbar button, it sends nothing from those pages. Removing it
            from Chrome clears its settings and counts from your browser.
          </p>
        </section>

        <section id="childrens-privacy" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Children&apos;s privacy</h2>
          <p className="mt-2">
            AlgeBridge is meant for students in grades 7 to 10. It does not ask for a birth date
            or age, and it does not record a parent&apos;s or school&apos;s consent. If you are under
            13, please use AlgeBridge with a parent, guardian, or teacher, and only create an
            account with their permission. A parent or guardian can email us to see or delete
            their child&apos;s data.
          </p>
        </section>

        <section id="contact" className="scroll-mt-20">
          <h2 className="text-lg font-bold text-slate-900">Contact</h2>
          <p className="mt-2">
            Questions? Email <a className="text-bridge-600 underline" href="mailto:info@algebridge.org">info@algebridge.org</a>.
          </p>
        </section>
      </div>

      <div className="mt-8 flex gap-3 text-sm">
        <Link href="/terms" className="btn-secondary">Terms of Service</Link>
        <Link href="/safety" className="btn-secondary">Safety &amp; Trust</Link>
        <Link href="/" className="btn-secondary">Back to the course</Link>
      </div>
    </article>
  );
}
