import { SignIn } from "@clerk/react";

import { AuthShell } from "../components/AuthShell";

export const Signin = () => (
  <AuthShell>
    <div>
      <h1 className="font-display text-text-primary text-4xl leading-none">
        Welcome back
      </h1>
      <p className="text-text-secondary mt-2 text-sm leading-6">
        Pick up where your curiosity left off.
      </p>
      <div className="mt-8">
        <SignIn routing="path" path="/signin" signUpUrl="/signup" />
      </div>
    </div>
  </AuthShell>
);
