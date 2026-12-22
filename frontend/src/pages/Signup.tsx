import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"; // connects Zod validation to react-hook-form.
import { useNavigate, Link } from "react-router";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { signupSchema, type SignupInput } from "../schemas/authSchema";
import { signupUser } from "../api/authApi";
import { AuthShell } from "../components/AuthShell";
import toast from "react-hot-toast";
import axios from "axios";

export const Signup = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const signupMutation = useMutation({
    mutationFn: signupUser,
    onSuccess: () => {
      // The server answers the same way when the username is already taken, so
      // this must not claim the account was created. Tell the person what to do
      // in both cases instead.
      toast.success(
        "Now sign in with your username and password. If that username was already taken, sign in with its existing password instead.",
        { duration: 8000 },
      );
      navigate("/signin");
    },

    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 429) {
          const seconds = Number(data?.retryAfterSeconds);
          const minutes =
            Number.isFinite(seconds) && seconds > 0
              ? Math.ceil(seconds / 60)
              : null;
          setError("username", {
            type: "manual",
            message: minutes
              ? `Too many sign-up attempts. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`
              : "Too many sign-up attempts. Try again later.",
          });
          return;
        }

        if (status === 503) {
          setError("username", {
            type: "manual",
            message: "The server is busy. Please try again in a few seconds.",
          });
          return;
        }

        if (status === 411) {
          setError("username", {
            type: "manual",
            message: "User already exists",
          });
          return;
        }

        if (Array.isArray(data?.error?.issues)) {
          data.error.issues.forEach(
            (issue: { path: Array<string | number>; message: string }) => {
              const fieldName = issue.path[0];
              if (fieldName !== "username" && fieldName !== "password") return;

              setError(fieldName, {
                type: "manual",
                message: issue.message,
              });
            },
          );
          return;
        }
      }

      setError("username", {
        type: "manual",
        message: "Something went wrong",
      });
    },
  });

  const onSubmit = (data: SignupInput) => {
    signupMutation.mutate(data);
  };

  return (
    <AuthShell>
      <div>
        <h1 className="font-display text-text-primary text-4xl leading-none">
          Make it yours
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-6">
          Create a home for the ideas you want to keep.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="signup-username"
              className="text-text-primary text-sm font-medium"
            >
              Username
            </label>
            <Input
              id="signup-username"
              {...register("username")}
              placeholder="Choose a username"
              autoComplete="username"
              error={errors.username?.message}
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="signup-password"
              className="text-text-primary text-sm font-medium"
            >
              Password
            </label>
            <Input
              id="signup-password"
              {...register("password")}
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
              error={errors.password?.message}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={signupMutation.isPending}
          >
            Sign up
          </Button>
        </form>
        <p className="text-text-secondary mt-6 text-sm">
          Already have an account?{" "}
          <Link
            to="/signin"
            className="text-accent-text font-semibold underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
