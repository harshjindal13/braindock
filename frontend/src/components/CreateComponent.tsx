import { useForm, type SubmitHandler } from "react-hook-form";

import { Input } from "./Input";
import { Button } from "./Button";
import { X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { getToken } from "../lib/session";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Twitter, Youtube } from "lucide-react";
import { CONTENT_QUERY_KEY } from "../lib/queryKeys";
import { cn } from "../lib/utils";
import type { GenerationOptions } from "../lib/ui-generation.js";
import { usePresence } from "../hooks/usePresence";
import { useReturnFocus } from "../hooks/useReturnFocus";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { applyServerFieldErrors } from "../lib/fieldErrors";
import { useGenerateOnce } from "../hooks/useGenerateOnce";

const enum ContentType {
  Youtube = "youtube",
  X = "twitter",
}

type Inputs = {
  title: string;
  link: string;
  type: ContentType;
};

type FormInputs = Omit<Inputs, "type">;

type CreateComponentProps = {
  open: boolean;
  onClose: () => void;
  /** Called with the link of a save that went through. */
  onSaved?: (link: string) => void;
};

/* The first open in a page load draws the dialog in dots: the lite drawing
   (dot field, outline, traced fields), the form fading in at 450ms and the
   dots gone by ~0.8s. Later opens use the quick CSS open below. */
const DIALOG_GENERATION: GenerationOptions = {
  variant: "generation",
  mode: "skeleton",
  lite: true,
  duration: 730,
  fadeAt: 450,
  fadeIn: 250,
  reduced: "calm",
};

/** The exit, in ms. Matches `duration-150` on the backdrop and the dialog. */
const CLOSE_MS = 150;

export const CreateComponent = ({
  open,
  onClose,
  onSaved,
}: CreateComponentProps) => {
  const [type, setType] = useState<ContentType>(ContentType.Youtube);
  const queryClient = useQueryClient();
  const sectionRef = useRef<HTMLElement>(null);
  const { present, closing } = usePresence(open, CLOSE_MS);
  const showing = present && !closing;
  useReturnFocus(showing);
  useFocusTrap(sectionRef, showing);
  const { drawing, revealed } = useGenerateOnce(sectionRef, {
    key: "create-content-dialog",
    active: showing,
    options: DIALOG_GENERATION,
  });

  async function addContent(data: Inputs) {
    await api.post("/v1/content", data, {
      headers: {
        Authorization: getToken() ?? "",
      },
    });

    onClose();
  }

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    clearErrors,
    formState: { errors },
  } = useForm<FormInputs>({
    defaultValues: { title: "", link: "" },
  });

  // The form outlives the dialog, so drop errors from the last attempt.
  useEffect(() => {
    if (!open) clearErrors();
  }, [open, clearErrors]);

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  useEffect(() => {
    if (revealed) setFocus("title");
  }, [revealed, setFocus]);

  const contentCreateMutation = useMutation({
    mutationFn: addContent,
    onSuccess: async (_data, variables) => {
      onSaved?.(variables.link);
      await queryClient.invalidateQueries({ queryKey: CONTENT_QUERY_KEY });
      toast.success("Content added!");

      // close the content add card
    },

    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        // const status = error.response?.status;

        const data = error.response?.data;

        if (typeof data?.message === "string") {
          toast.error(data.message);
        }

        if (applyServerFieldErrors(data, ["title", "link"], setError)) {
          return;
        }
      }
    },
  });

  const onSubmit: SubmitHandler<FormInputs> = (data) =>
    contentCreateMutation.mutate({ ...data, type });

  return (
    present && (
      <div
        className={cn(
          "bg-bg-overlay ease-smooth fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-[2px] transition-opacity duration-200 starting:opacity-0",
          closing && "opacity-0 duration-150",
        )}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        {/* The backdrop fades the dialog with it; the dialog adds a slight
            scale (0.98 in, 0.99 out) unless the dots are drawing it. */}
        <section
          ref={sectionRef}
          role="dialog"
          aria-modal="true"
          data-sheet
          aria-labelledby="create-content-title"
          className={cn(
            "border-border-surface bg-bg-surface w-full max-w-md rounded-2xl border p-6 shadow-2xl sm:p-8",
            !drawing &&
              "ease-smooth duration-200 motion-safe:transition-[scale] motion-safe:starting:scale-98",
            closing && "duration-150 motion-safe:scale-99",
          )}
        >
          {/* Inert while hidden or closing, so nothing invisible takes clicks
              or focus. The section itself still catches clicks, so a click on
              the drawing doesn't fall through to the backdrop and close it. */}
          <div inert={!revealed}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-content-title"
                  className="font-display text-text-primary text-4xl leading-none"
                >
                  Save something good
                </h2>
                <p className="text-text-secondary mt-2 text-sm leading-6">
                  Add a post or video to your library.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="text-text-secondary hover:bg-bg-hover hover:text-text-primary grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="content-title"
                  className="text-text-primary text-sm font-medium"
                >
                  Give it a name
                </label>
                <Input
                  id="content-title"
                  {...register("title")}
                  placeholder="e.g. A better way to take notes"
                  error={errors.title?.message}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="content-link"
                  className="text-text-primary text-sm font-medium"
                >
                  Link
                </label>
                <Input
                  id="content-link"
                  {...register("link")}
                  type="url"
                  placeholder="https://"
                  error={errors.link?.message}
                />
              </div>

              <fieldset>
                <legend className="text-text-primary mb-2 text-sm font-medium">
                  Where is it from?
                </legend>
                <div className="flex gap-2">
                  <Button
                    variant={
                      type === ContentType.Youtube ? "primary" : "secondary"
                    }
                    fullWidth
                    type="button"
                    onClick={() => setType(ContentType.Youtube)}
                  >
                    <Youtube size={16} />
                    YouTube
                  </Button>
                  <Button
                    variant={type === ContentType.X ? "primary" : "secondary"}
                    fullWidth
                    type="button"
                    onClick={() => setType(ContentType.X)}
                  >
                    <Twitter size={16} />X / Twitter
                  </Button>
                </div>
              </fieldset>

              <Button
                variant="primary"
                fullWidth
                loading={contentCreateMutation.isPending}
                type="submit"
                className="mt-2"
              >
                Save to library
              </Button>
            </form>
          </div>
        </section>
      </div>
    )
  );
};
