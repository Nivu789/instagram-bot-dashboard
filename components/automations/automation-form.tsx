"use client";

import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";

import {
    automationSchema,
    type AutomationFormValues,
} from "@/schemas/automation.schema";

import { KeywordInput } from "./keyword-input";
import { MessagePreview } from "./message-preview";
import { PublicReplyInput } from "./public-reply-input";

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
        formState: { errors, isSubmitting },
    } = useForm<AutomationFormValues>({
        resolver: zodResolver(automationSchema),
        defaultValues,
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

    const insertVariable = (variable: string) => {
        setValue(
            "message",
            `${getValues("message")} ${variable}`,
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
                            <CardTitle>Basic information</CardTitle>

                            <CardDescription>
                                Identify your automation and its Instagram post.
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
                            <CardTitle>Comment trigger</CardTitle>

                            <CardDescription>
                                Choose which Instagram comments should trigger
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
                                                checked={field.value === "keyword"}
                                                onChange={() => field.onChange("keyword")}
                                                onBlur={field.onBlur}
                                                disabled={isSubmitting}
                                                className="mt-1 size-4 accent-violet-600"
                                            />

                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    Specific keywords
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Send a DM when a comment contains any
                                                    configured keyword, including comments
                                                    with emojis or punctuation.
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
                                                checked={field.value === "any"}
                                                onChange={() => field.onChange("any")}
                                                onBlur={field.onBlur}
                                                disabled={isSubmitting}
                                                className="mt-1 size-4 accent-violet-600"
                                            />

                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    Any comment
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    Send a DM for every eligible comment,
                                                    regardless of its content.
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
                                    <Label>Trigger keywords</Label>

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
                                        Matching is case-insensitive and supports
                                        emojis and punctuation around keywords.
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
                                        Every eligible comment on this post will
                                        trigger an automated DM, including emoji-only
                                        comments. No keywords are required.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Private message */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Private message</CardTitle>

                            <CardDescription>
                                Configure the message sent to matching
                                Instagram commenters.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="productLink">
                                    Product or affiliate link
                                </Label>

                                <Input
                                    id="productLink"
                                    placeholder="https://example.com/product"
                                    {...register("productLink")}
                                />

                                {errors.productLink && (
                                    <p className="text-xs text-destructive">
                                        {errors.productLink.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="message">
                                    Message template
                                </Label>

                                <Textarea
                                    id="message"
                                    rows={7}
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
                                        onClick={() =>
                                            insertVariable("{{username}}")
                                        }
                                    >
                                        + Username
                                    </Button>

                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            insertVariable("{{productLink}}")
                                        }
                                    >
                                        + Product link
                                    </Button>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    {message.length}/1000 characters
                                </p>
                            </div>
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
                                        Reply to the original comment after
                                        the private message succeeds.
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

                                                field.onChange(enabled);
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
                                    render={({ field, fieldState }) => (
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
                                <Label>Activate automation</Label>

                                <p className="text-sm text-muted-foreground">
                                    Process matching comments when enabled.
                                </p>
                            </div>

                            <Controller
                                name="isActive"
                                control={control}
                                render={({ field }) => (
                                    <Switch
                                        aria-label="Activate automation"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Live preview */}
                <div className="xl:sticky xl:top-24">
                    <MessagePreview
                        message={message}
                        productLink={productLink}
                        publicReply={publicReply}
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

                    {isSubmitting ? "Saving..." : submitLabel}
                </Button>
            </div>
        </form>
    );
}