
"use client";

import {
    useForm,
    Controller,
    useWatch,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";

import {
    automationSchema,
    DEFAULT_FOLLOWER_VERIFICATION,
    type AutomationFormValues,
} from "@/schemas/automation.schema";

import { KeywordInput } from "./keyword-input";
import { MessagePreview } from "./message-preview";
import { PublicReplyInput } from "./public-reply-input";

// NEW: Follower verification component
import {
    FollowerVerificationInput,
} from "./follower-verification-input";

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

interface AutomationFormProps {
    defaultValues: AutomationFormValues;

    onSubmit: (
        values: AutomationFormValues
    ) => Promise<void>;

    submitLabel?: string;
}

export function AutomationForm({
    defaultValues,
    onSubmit,
    submitLabel = "Save automation",
}: AutomationFormProps) {
    const {
        register,
        control,
        handleSubmit,
        setValue,
        getValues,
        trigger,
        formState: { errors, isSubmitting },
    } = useForm<AutomationFormValues>({
        resolver: zodResolver(automationSchema),

        defaultValues: {
            ...defaultValues,

            // NEW: Ensure backward compatibility
            followerVerification: {
                ...DEFAULT_FOLLOWER_VERIFICATION,
                ...defaultValues.followerVerification,
            },
        },
    });

    const message = useWatch({
        control,
        name: "message",
    });

    const productLink = useWatch({
        control,
        name: "productLink",
    });

    const publicReply = useWatch({
        control,
        name: "publicReply",
    });

    const triggerMode = useWatch({
        control,
        name: "triggerMode",
    });

    // NEW: Watch follower verification enabled state
    const followerVerification = useWatch({
        control,
        name: "followerVerification",
    });

    const followerVerificationEnabled =
        followerVerification?.enabled ?? false;

    const insertVariable = (variable: string) => {
        const currentMessage =
            getValues("message") ?? "";

        const updatedMessage = currentMessage
            ? `${currentMessage} ${variable}`
            : variable;

        if (updatedMessage.length > 1000) {
            return;
        }

        setValue(
            "message",
            updatedMessage,
            {
                shouldDirty: true,
                shouldValidate: true,
            }
        );
    };

    return (
        <form
            onSubmit={handleSubmit((values) =>
                onSubmit({
                    ...values,

                    keywords:
                        values.triggerMode === "any"
                            ? []
                            : values.keywords,
                })
            )}
            className="space-y-6"
        >
            <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
                <div className="space-y-6">
                    {/* Basic information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Basic information
                            </CardTitle>

                            <CardDescription>
                                Identify your automation
                                and its Instagram post.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Automation name
                                </Label>

                                <Input
                                    id="name"
                                    placeholder="Product link automation"
                                    {...register("name")}
                                />

                                {errors.name && (
                                    <p className="text-xs text-destructive">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="mediaId">
                                    Instagram media ID
                                </Label>

                                <Input
                                    id="mediaId"
                                    readOnly
                                    className="bg-muted"
                                    {...register("mediaId")}
                                />

                                {errors.mediaId && (
                                    <p className="text-xs text-destructive">
                                        {errors.mediaId.message}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trigger configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Comment trigger
                            </CardTitle>

                            <CardDescription>
                                Choose which Instagram
                                comments should trigger
                                this automation.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <Controller
                                name="triggerMode"
                                control={control}
                                render={({ field }) => (
                                    <fieldset className="space-y-3">
                                        <legend className="sr-only">
                                            Comment trigger mode
                                        </legend>

                                        {/* Specific keywords */}
                                        <label
                                            className={`flex cursor-pointer items-start gap-3
                                                rounded-lg border p-4 transition-colors
                                                ${field.value === "keyword"
                                                    ? "border-violet-500 bg-violet-500/5"
                                                    : "hover:bg-muted/50"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name={field.name}
                                                value="keyword"
                                                checked={
                                                    field.value === "keyword"
                                                }
                                                onChange={() =>
                                                    field.onChange("keyword")
                                                }
                                                onBlur={field.onBlur}
                                                disabled={isSubmitting}
                                                className="mt-1 size-4 accent-violet-600"
                                            />

                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    Specific keywords
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Send a DM when a
                                                    comment contains any
                                                    configured keyword,
                                                    including comments
                                                    with emojis or
                                                    punctuation.
                                                </p>
                                            </div>
                                        </label>

                                        {/* Any comment */}
                                        <label
                                            className={`flex cursor-pointer items-start gap-3
                                                rounded-lg border p-4 transition-colors
                                                ${field.value === "any"
                                                    ? "border-violet-500 bg-violet-500/5"
                                                    : "hover:bg-muted/50"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name={field.name}
                                                value="any"
                                                checked={
                                                    field.value === "any"
                                                }
                                                onChange={() =>
                                                    field.onChange("any")
                                                }
                                                onBlur={field.onBlur}
                                                disabled={isSubmitting}
                                                className="mt-1 size-4 accent-violet-600"
                                            />

                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    Any comment
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Send a DM for every
                                                    eligible comment,
                                                    regardless of its
                                                    content.
                                                </p>
                                            </div>
                                        </label>
                                    </fieldset>
                                )}
                            />

                            {errors.triggerMode && (
                                <p className="text-xs text-destructive">
                                    {errors.triggerMode.message}
                                </p>
                            )}

                            {/* Keyword input */}
                            {triggerMode === "keyword" && (
                                <div className="space-y-2 border-t pt-4">
                                    <Label>
                                        Trigger keywords
                                    </Label>

                                    <Controller
                                        name="keywords"
                                        control={control}
                                        render={({ field }) => (
                                            <KeywordInput
                                                value={field.value}
                                                onChange={field.onChange}
                                                disabled={isSubmitting}
                                            />
                                        )}
                                    />

                                    {errors.keywords && (
                                        <p className="text-xs text-destructive">
                                            {errors.keywords.message ||
                                                "Check your keywords"}
                                        </p>
                                    )}

                                    <p className="text-xs text-muted-foreground">
                                        Matching is
                                        case-insensitive and
                                        supports emojis and
                                        punctuation around
                                        keywords.
                                    </p>
                                </div>
                            )}

                            {/* Any comment information */}
                            {triggerMode === "any" && (
                                <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
                                    <p className="text-sm font-medium">
                                        All comments enabled
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Every eligible comment
                                        on this post will
                                        trigger an automated
                                        DM, including
                                        emoji-only comments.
                                        No keywords are
                                        required.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* NEW: Follower verification */}
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Follower verification
                            </CardTitle>

                            <CardDescription>
                                Personalize the DM flow
                                based on whether users
                                follow your Instagram
                                account.
                            </CardDescription>
                        </CardHeader>

                        <CardContent>
                            <Controller
                                name="followerVerification"
                                control={control}
                                render={({
                                    field,
                                    fieldState,
                                }) => (
                                    <FollowerVerificationInput
                                        value={field.value}
                                        disabled={isSubmitting}
                                        onChange={(configuration) => {
                                            field.onChange(
                                                configuration
                                            );

                                            // Revalidate dependent fields
                                            // when verification is changed
                                            void trigger([
                                                "followerVerification",
                                                "message",
                                                "productLink",
                                            ]);
                                        }}
                                        error={
                                            fieldState.error?.message
                                        }
                                        errors={{
                                            enabled:
                                                errors
                                                    .followerVerification
                                                    ?.enabled
                                                    ?.message,

                                            openingMessage:
                                                errors
                                                    .followerVerification
                                                    ?.openingMessage
                                                    ?.message,

                                            buttonTitle:
                                                errors
                                                    .followerVerification
                                                    ?.buttonTitle
                                                    ?.message,

                                            followInvitationMessage:
                                                errors
                                                    .followerVerification
                                                    ?.followInvitationMessage
                                                    ?.message,
                                        }}
                                    />
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Private message */}
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {followerVerificationEnabled
                                    ? "Final product link message"
                                    : "Private message"}
                            </CardTitle>

                            <CardDescription>
                                {followerVerificationEnabled
                                    ? "Configure the final message sent after the user requests or continues to their product link."
                                    : "Configure the message sent to matching Instagram commenters."}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {/* Product link */}
                            <div className="space-y-2">
                                <Label htmlFor="productLink">
                                    Product or affiliate link

                                    {followerVerificationEnabled && (
                                        <span className="ml-1 text-destructive">
                                            *
                                        </span>
                                    )}
                                </Label>

                                <Input
                                    id="productLink"
                                    placeholder="https://example.com/product"
                                    disabled={isSubmitting}
                                    aria-invalid={Boolean(
                                        errors.productLink
                                    )}
                                    aria-required={
                                        followerVerificationEnabled
                                    }
                                    {...register("productLink")}
                                />

                                {errors.productLink && (
                                    <p className="text-xs text-destructive">
                                        {errors.productLink.message}
                                    </p>
                                )}

                                {followerVerificationEnabled && (
                                    <p className="text-xs text-muted-foreground">
                                        A product link is
                                        required when follower
                                        verification is enabled.
                                    </p>
                                )}
                            </div>

                            {/* Message template */}
                            <div className="space-y-2">
                                <Label htmlFor="message">
                                    {followerVerificationEnabled
                                        ? "Final DM template"
                                        : "Message template"}
                                </Label>

                                <Textarea
                                    id="message"
                                    rows={7}
                                    maxLength={1000}
                                    disabled={isSubmitting}
                                    aria-invalid={Boolean(
                                        errors.message
                                    )}
                                    {...register("message")}
                                />

                                {errors.message && (
                                    <p className="text-xs text-destructive">
                                        {errors.message.message}
                                    </p>
                                )}

                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={
                                            isSubmitting ||
                                            message.length +
                                            (message ? 1 : 0) +
                                            "{{username}}".length >
                                            1000
                                        }
                                        onClick={() =>
                                            insertVariable(
                                                "{{username}}"
                                            )
                                        }
                                    >
                                        + Username
                                    </Button>

                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={
                                            isSubmitting ||
                                            message.length +
                                            (message ? 1 : 0) +
                                            "{{productLink}}".length >
                                            1000
                                        }
                                        onClick={() =>
                                            insertVariable(
                                                "{{productLink}}"
                                            )
                                        }
                                    >
                                        + Product link
                                    </Button>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    {message.length}/1000 characters
                                </p>
                            </div>

                            {/* NEW: Final message information */}
                            {followerVerificationEnabled && (
                                <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
                                    <p className="text-sm font-medium">
                                        Final message delivery
                                    </p>

                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        Existing followers
                                        receive this message
                                        after tapping the
                                        opening button.
                                        Non-followers receive
                                        it after tapping
                                        Continue to link.
                                    </p>

                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                        Include{" "}
                                        <code className="rounded bg-muted px-1 py-0.5">
                                            {"{{productLink}}"}
                                        </code>{" "}
                                        in your final message
                                        template.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Public reply */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle>
                                        Public comment reply
                                    </CardTitle>

                                    <CardDescription>
                                        {followerVerificationEnabled
                                            ? "Reply to the original comment after the opening private message succeeds."
                                            : "Reply to the original comment after the private message succeeds."}
                                    </CardDescription>
                                </div>

                                <Controller
                                    name="publicReply.enabled"
                                    control={control}
                                    render={({ field }) => (
                                        <Switch
                                            aria-label="Enable public reply"
                                            checked={field.value}
                                            disabled={isSubmitting}
                                            onCheckedChange={(enabled) => {
                                                const currentMessages =
                                                    getValues(
                                                        "publicReply.messages"
                                                    ) ?? [];

                                                if (
                                                    enabled &&
                                                    currentMessages.length === 0
                                                ) {
                                                    setValue(
                                                        "publicReply.messages",
                                                        ["Sent you a DM! ❤️"],
                                                        {
                                                            shouldDirty: true,
                                                        }
                                                    );
                                                }

                                                if (!enabled) {
                                                    // Remove unfinished templates
                                                    // while retaining valid messages.
                                                    const validMessages = [
                                                        ...new Set(
                                                            currentMessages
                                                                .map((message) =>
                                                                    message.trim()
                                                                )
                                                                .filter(Boolean)
                                                        ),
                                                    ];

                                                    setValue(
                                                        "publicReply.messages",
                                                        validMessages,
                                                        {
                                                            shouldDirty: true,
                                                        }
                                                    );
                                                }

                                                field.onChange(
                                                    enabled
                                                );
                                            }}
                                        />
                                    )}
                                />
                            </div>
                        </CardHeader>

                        {publicReply.enabled && (
                            <CardContent>
                                <Controller
                                    name="publicReply.messages"
                                    control={control}
                                    render={({
                                        field,
                                        fieldState,
                                    }) => (
                                        <PublicReplyInput
                                            value={field.value}
                                            onChange={field.onChange}
                                            disabled={isSubmitting}
                                            error={
                                                fieldState.error?.message ??
                                                errors.publicReply?.messages
                                                    ?.root?.message
                                            }
                                            messageErrors={(
                                                field.value ?? []
                                            ).map(
                                                (_, index) =>
                                                    errors.publicReply?.messages?.[
                                                        index
                                                    ]?.message
                                            )}
                                        />
                                    )}
                                />
                            </CardContent>
                        )}
                    </Card>

                    {/* Activation */}
                    <Card>
                        <CardContent className="flex items-center justify-between gap-4">
                            <div className="space-y-1">
                                <Label>
                                    Activate automation
                                </Label>

                                <p className="text-sm text-muted-foreground">
                                    Process matching
                                    comments when enabled.
                                </p>
                            </div>

                            <Controller
                                name="isActive"
                                control={control}
                                render={({ field }) => (
                                    <Switch
                                        aria-label="Activate automation"
                                        checked={field.value}
                                        disabled={isSubmitting}
                                        onCheckedChange={
                                            field.onChange
                                        }
                                    />
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Live preview */}
                <div className="xl:sticky xl:top-24">
                    <MessagePreview
                        key={
                            followerVerificationEnabled
                                ? "interactive-preview"
                                : "direct-preview"
                        }
                        message={message}
                        productLink={productLink}
                        publicReply={publicReply}
                        followerVerification={followerVerification}
                    />
                </div>
            </div>

            <div className="flex justify-end border-t pt-6">
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-violet-600 text-white hover:bg-violet-700"
                >
                    {isSubmitting ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Save className="size-4" />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : submitLabel}
                </Button>
            </div>
        </form>
    );
}
