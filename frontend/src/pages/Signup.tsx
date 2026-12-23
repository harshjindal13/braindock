import { SignUp } from "@clerk/react";

import { AuthShell } from "../components/AuthShell";

export const Signup = () => (
  <AuthShell>
    <div>
      <h1 className="font-display text-text-primary text-4xl leading-none">
        Make it yours
      </h1>
      <p className="text-text-secondary mt-2 text-sm leading-6">
        Create a home for the ideas you want to keep.
      </p>
      <div className="mt-8">
        <SignUp routing="path" path="/signup" signInUrl="/signin" />
      </div>
    </div>
  </AuthShell>
);
