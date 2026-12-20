import { Plus } from "lucide-react";

const FAQS = [
  {
    q: "What can I save?",
    a: "YouTube videos and posts from X (formerly Twitter). Paste the link, give it a name and choose where it's from.",
  },
  {
    q: "What do I need to sign up?",
    a: "A username and a password, nothing else. Passwords need at least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol such as @, # or !.",
  },
  {
    q: "Who can see my library?",
    a: "Only you, while you're signed in. If you share it, anyone with the link can look through your saves, but they can't change anything.",
  },
  {
    q: "Does Braindock store the videos and posts?",
    a: "No. It keeps the link and the name you gave it. Videos and posts load from YouTube and X when you open your library.",
  },
  {
    q: "How do I find something later?",
    a: "Search by the name you gave it, or filter your library to show only YouTube videos or only X posts.",
  },
  {
    q: "Can I remove a save?",
    a: "Yes. Every save has a delete button. Deleting a save removes it from your library and from your shared link.",
  },
];

export function Faq() {
  return (
    <div className="border-rule border-t">
      {FAQS.map(({ q, a }) => (
        <details key={q} className="faq-item border-rule group border-b">
          <summary className="faq-summary">
            <span>{q}</span>
            <span className="faq-icon" aria-hidden="true">
              <Plus size={16} strokeWidth={2} />
            </span>
          </summary>
          <p className="text-stone max-w-[62ch] pr-12 pb-6 text-[15px] leading-7 sm:text-base">
            {a}
          </p>
        </details>
      ))}
    </div>
  );
}
