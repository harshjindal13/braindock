import { Link } from "react-router";
import {
  ContactLink,
  LegalPage,
  type LegalSection,
} from "../components/LegalPage";

const SECTIONS: LegalSection[] = [
  {
    id: "service",
    title: "The service",
    body: (
      <p>
        Braindock stores links to YouTube videos and X posts under names you
        choose, shows them in your library and lets you share that library with
        a read-only link. It stores links, not copies, so a video or post that
        is removed or made private may stop appearing.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <p>
        You must be at least 13, and if you are under 18 you need a parent or
        guardian’s permission. Give accurate details, keep your sign-in secure
        and tell us if you think someone else has used your account. You are
        responsible for activity under it.
      </p>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>Do not use Braindock to:</p>
        <ul>
          <li>break the law or infringe anyone’s rights;</li>
          <li>
            save or share links to unlawful, hateful, harassing or sexually
            exploitative material, or malicious sites;
          </li>
          <li>
            get into accounts or systems without permission, or disrupt the
            service or bypass its limits;
          </li>
          <li>scrape or overload the service with automated requests.</li>
        </ul>
      </>
    ),
  },
  {
    id: "content",
    title: "Your content and third parties",
    body: (
      <>
        <p>
          The names and links you save remain yours. You allow us to store and
          display them as needed to run Braindock, including to anyone who opens
          your share link.
        </p>
        <p>
          Videos and posts belong to their owners. YouTube embeds are subject to
          the{" "}
          <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>{" "}
          and X embeds to the <a href="https://x.com/en/tos">X Terms</a>. We do
          not control or endorse that content.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <p>
        Our <Link to="/privacy">Privacy Policy</Link> explains how we handle
        your data.
      </p>
    ),
  },
  {
    id: "ending",
    title: "Ending your use",
    body: (
      <p>
        You can stop using Braindock at any time and ask us to delete your data
        by emailing <ContactLink />. We may limit or close an account that
        breaks these terms or puts the service or others at risk. We may change
        or end the service, and will try to give reasonable notice before ending
        it.
      </p>
    ),
  },
  {
    id: "disclaimer",
    title: "Disclaimers and liability",
    body: (
      <>
        <p>
          Braindock is provided “as is” and “as available”. We do not promise
          that it will be uninterrupted or error-free, or that saved data will
          never be lost, so keep your own copy of anything important.
        </p>
        <p>
          To the extent the law allows, Braindock is not liable for indirect or
          consequential loss, or for loss of data, profits or opportunity
          arising from your use of the service. Nothing here limits rights or
          liability that the law does not allow to be limited.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India, and the courts of India
        have jurisdiction, subject to any mandatory rights you have where you
        live.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        We may update these terms and will change the date above. If you keep
        using Braindock after a change takes effect, you accept it. Questions
        and complaints: <ContactLink />.
      </p>
    ),
  },
];

export const Terms = () => (
  <LegalPage
    title="Terms of Service"
    updated="24 December 2026"
    intro={
      <p>
        These terms apply when you use Braindock. By creating an account or
        using the service you agree to them.
      </p>
    }
    sections={SECTIONS}
  />
);
