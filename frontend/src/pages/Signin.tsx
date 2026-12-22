import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import axios from "axios";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { signinUser } from "../api/authApi";
import { AuthShell } from "../components/AuthShell";
import { type SigninInput, signinSchema } from "../schemas/authSchema";

export const Signin = () => {
  const navigate = useNavigate();

  // react-hook-form
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SigninInput>({
    resolver: zodResolver(signinSchema),
  });

  // react-query mutation
  const signinMutation = useMutation({
    mutationFn: signinUser,
    onSuccess: () => {
      toast.success("User Signed in!");
      navigate("/dashboard");
    },

    onError: (error: unknown) => {
      // This runs if backend fails.

      if (axios.isAxiosError(error)) {
        // checks is this an Axios error?
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 429) {
          const seconds = Number(data?.retryAfterSeconds);
          const minutes = Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds / 60) : null;
          setError("username", {
            type: "manual",
            message: minutes
              ? `Too many sign-in attempts. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`
              : "Too many sign-in attempts. Try again later.",
          });
          return;
        }

        if (status === 401) {
          setError("username", {
            type: "manual",
            message: "Invalid username or password",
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
        message: "Invalid username or password",
      });
    },
  });

  const onSubmit = (data: SigninInput) => {
    signinMutation.mutate(data);
  };

  return (
    <AuthShell>
      <div>
        <h1 className="font-display text-text-primary text-4xl leading-none">
          Welcome back
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-6">
          Pick up where your curiosity left off.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="signin-username"
              className="text-text-primary text-sm font-medium"
            >
              Username
            </label>
            <Input
              id="signin-username"
              {...register("username")}
              placeholder="Your username"
              autoComplete="username"
              error={errors.username?.message}
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="signin-password"
              className="text-text-primary text-sm font-medium"
            >
              Password
            </label>
            <Input
              id="signin-password"
              {...register("password")}
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              error={errors.password?.message}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={signinMutation.isPending}
          >
            Sign in
          </Button>
        </form>
        <p className="text-text-secondary mt-6 text-sm">
          New here?{" "}
          <Link
            to="/signup"
            className="text-accent-text font-semibold underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};
