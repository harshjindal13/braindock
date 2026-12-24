import {
  ContactLink,
  LegalPage,
  type LegalSection,
} from "../components/LegalPage";

// Every statement here describes what the code does today. Change it when the
// app starts collecting, sharing or keeping something different.
const SECTIONS: LegalSection[] = [
  {
    id: "information",
    title: "Information we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Account details:</strong> your email address, username and
            password, or the details Google sends if you use Google sign-in. Our
            sign-in provider, Clerk, holds these. Braindock’s own database
            stores only your Clerk user ID and a copy of your username.
          </li>
          <li>
            <strong>What you save:</strong> the links you add, the names you
            give them and whether each is a YouTube video or an X post.
          </li>
          <li>
            <strong>Sharing:</strong> if you share your library, the code that
            forms your share link.
          </li>
          <li>
            <strong>Technical data:</strong> your IP address and browser or
            device details, which we and our providers process to deliver the
            service, keep sessions secure, limit abuse and diagnose errors.
          </li>
        </ul>
        <p>
          We do not ask for payment details, and we do not use advertising or
          analytics trackers.
        </p>
      </>
    ),
  },
  {
    id: "google-data",
    title: "Google user data",
    body: (
      <>
        <p>
          If you choose “Continue with Google”, we receive your basic profile
          information: your name, email address and profile picture, and an
          identifier for your Google account. We request no access to Gmail,
          Drive, Calendar, contacts or your YouTube account.
        </p>
        <ul>
          <li>
            <strong>Use:</strong> only to create your account, sign you in, keep
            the account secure and contact you about it.
          </li>
          <li>
            <strong>Storage:</strong> Clerk stores it as part of your account.
          </li>
          <li>
            <strong>Sharing:</strong> we do not sell it, use it for advertising
            or to train AI models, or pass it to anyone except the providers
            that run Braindock for us, or where the law requires.
          </li>
          <li>
            <strong>Removal:</strong> delete your account (see “Keeping and
            deleting data”) and remove Braindock’s access at{" "}
            <a href="https://myaccount.google.com/connections">
              your Google Account connections
            </a>
            .
          </li>
        </ul>
        <p>
          Braindock’s use and transfer of information received from Google APIs
          adheres to the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use information",
    body: (
      <ul>
        <li>To provide your account and library.</li>
        <li>To show your library to people you give your share link to.</li>
        <li>To send sign-in codes and other account messages.</li>
        <li>To protect the service, prevent abuse and fix problems.</li>
        <li>To meet legal obligations.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who can see your information",
    body: (
      <>
        <p>
          <strong>Your share link is public to anyone who has it.</strong> It
          shows your username and everything you have saved, without signing in.
          It never shows your email address. To turn a share link off, email{" "}
          <ContactLink />.
        </p>
        <p>These providers process data to run Braindock:</p>
        <ul>
          <li>
            <a href="https://clerk.com/legal/privacy">Clerk</a>: accounts and
            sign-in
          </li>
          <li>
            <a href="https://www.mongodb.com/legal/privacy/privacy-policy">
              MongoDB Atlas
            </a>
            : database
          </li>
          <li>
            <a href="https://www.microsoft.com/privacy/privacystatement">
              Microsoft Azure
            </a>
            : API hosting
          </li>
          <li>
            <a href="https://vercel.com/legal/privacy-policy">Vercel</a>:
            website hosting
          </li>
        </ul>
        <p>
          Saved videos and posts load directly from YouTube and X, and fonts
          load from Google Fonts. Those services receive your IP address and
          browser details, and YouTube and X may set their own cookies. See the{" "}
          <a href="https://policies.google.com/privacy">
            Google Privacy Policy
          </a>{" "}
          and the <a href="https://x.com/en/privacy">X Privacy Policy</a>.
        </p>
        <p>
          We may also disclose information if the law requires it. We do not
          sell personal information. Our providers may process it outside India.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: (
      <p>
        Clerk uses cookies and browser storage to keep you signed in and protect
        your account. Braindock stores your light or dark theme choice in your
        browser. Embedded YouTube videos and X posts may set cookies of their
        own, which you can block in your browser settings.
      </p>
    ),
  },
  {
    id: "retention",
    title: "Keeping and deleting data",
    body: (
      <>
        <p>
          We keep your account and saves until you delete them. You can delete
          any save from your dashboard.
        </p>
        <p>
          <strong>
            To delete everything, email <ContactLink /> from your account’s
            email address.
          </strong>{" "}
          We will delete your account, saves and share link within 30 days.
          Deleting your account from “Manage account” removes your sign-in
          account but not your saves or share link, so email us to remove those.
        </p>
        <p>
          Copies may remain for a limited time in our providers’ logs and
          backups, or longer where the law requires.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <p>
        You can ask to see, correct or delete your personal data, withdraw
        consent, nominate someone to exercise your rights, or raise a complaint.
        Email <ContactLink />. If you are not satisfied, you may complain to the
        data protection authority that applies to you.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security and children",
    body: (
      <>
        <p>
          We use encrypted connections and a specialist sign-in provider. No
          online service can promise complete security.
        </p>
        <p>
          Braindock is not for children under 13. If you are under 18, use it
          only with a parent or guardian’s permission. If you believe a child
          has given us data without that permission, contact us and we will
          delete it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        We will post changes here and update the date above, and tell you about
        significant ones before they apply. Questions and complaints:{" "}
        <ContactLink />.
      </p>
    ),
  },
];

export const Privacy = () => (
  <LegalPage
    title="Privacy Policy"
    updated="24 December 2026"
    intro={
      <p>
        Braindock lets you save links to YouTube videos and X posts and share
        your library. This policy explains what data Braindock handles, why, and
        the choices you have.
      </p>
    }
    sections={SECTIONS}
  />
);
