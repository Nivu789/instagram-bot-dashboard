
"use client";

import { useId } from "react";

import {
    Users,
    Info,
    ArrowDown,
    ExternalLink,
    MessageCircle,
    CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import type {
    FollowerVerification,
} from "@/types/automation.types";

import {
    DEFAULT_FOLLOWER_VERIFICATION,
} from "@/schemas/automation.schema";

const MAX_OPENING_MESSAGE_LENGTH = 640;
const MAX_BUTTON_TITLE_LENGTH = 20;
const MAX_INVITATION_MESSAGE_LENGTH = 640;

interface FollowerVerificationErrors {
    enabled?: string;
    openingMessage?: string;
    buttonTitle?: string;
    followInvitationMessage?: string;
}

interface FollowerVerificationInputProps {
    value: FollowerVerification;
    onChange: (
        configuration: FollowerVerification
    ) => void;
    disabled?: boolean;
    error?: string;
    errors?: FollowerVerificationErrors;
}

export function FollowerVerificationInput({
    value,
    onChange,
    disabled = false,
    error,
    errors = {},
}: FollowerVerificationInputProps) {
    const id = useId();

    const configuration = {
        ...DEFAULT_FOLLOWER_VERIFICATION,
        ...value,
    };

    const {
        enabled,
        openingMessage,
        buttonTitle,
        followInvitationMessage,
    } = configuration;

    // Update an individual configuration field
    const updateField = <
        K extends keyof FollowerVerification
    >(
        field: K,
        fieldValue: FollowerVerification[K]
    ) => {
        onChange({
            ...configuration,
            [field]: fieldValue,
        });
    };

    // Insert username placeholder into opening DM
    const insertUsername = () => {
        const updatedMessage = openingMessage
            ? `${openingMessage} {{username}}`
            : "{{username}}";

        if (
            updatedMessage.length >
            MAX_OPENING_MESSAGE_LENGTH
        ) {
            return;
        }

        updateField(
            "openingMessage",
            updatedMessage
        );
    };

    // Restore default messages without changing
    // whether follower verification is enabled
    const resetMessages = () => {
        onChange({
            ...DEFAULT_FOLLOWER_VERIFICATION,
            enabled,
        });
    };

    return (
        <div className="space-y-4">
            {/* Enable / disable follower verification */}
            <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
                <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500">
                        <Users className="size-5" />
                    </div>

                    <div className="space-y-1">
                        <Label
                            htmlFor={`${id}-enabled`}
                            className="cursor-pointer text-sm font-medium"
                        >
                            Follower verification
                        </Label>

                        <p
                            id={`${id}-description`}
                            className="text-xs leading-relaxed text-muted-foreground"
                        >
                            Check whether users follow
                            your Instagram account and
                            invite non-followers to
                            follow you before receiving
                            their product link.
                        </p>
                    </div>
                </div>

                <Switch
                    id={`${id}-enabled`}
                    checked={enabled}
                    disabled={disabled}
                    aria-describedby={`${id}-description`}
                    aria-invalid={Boolean(
                        errors.enabled
                    )}
                    onCheckedChange={(checked) =>
                        updateField(
                            "enabled",
                            checked
                        )
                    }
                />
            </div>

            {errors.enabled && (
                <p className="text-xs text-destructive">
                    {errors.enabled}
                </p>
            )}

            {enabled && (
                <div className="space-y-4">
                    {/* Opening DM configuration */}
                    <div className="space-y-4 rounded-lg border p-4">
                        <div className="flex items-start gap-2">
                            <MessageCircle className="mt-0.5 size-4 shrink-0 text-violet-500" />

                            <div className="space-y-1">
                                <p className="text-sm font-medium">
                                    Opening message
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    The first private
                                    message sent after
                                    an eligible comment.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor={`${id}-opening-message`}
                            >
                                Opening DM
                            </Label>

                            <Textarea
                                id={`${id}-opening-message`}
                                value={openingMessage}
                                rows={4}
                                maxLength={
                                    MAX_OPENING_MESSAGE_LENGTH
                                }
                                disabled={disabled}
                                placeholder="Hey {{username}}! Tap below to get the product link."
                                aria-invalid={Boolean(
                                    errors.openingMessage
                                )}
                                onChange={(event) =>
                                    updateField(
                                        "openingMessage",
                                        event.target.value
                                    )
                                }
                            />

                            {errors.openingMessage && (
                                <p className="text-xs text-destructive">
                                    {
                                        errors.openingMessage
                                    }
                                </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        disabled ||
                                        openingMessage.length +
                                            (openingMessage
                                                ? 1
                                                : 0) +
                                            "{{username}}"
                                                .length >
                                            MAX_OPENING_MESSAGE_LENGTH
                                    }
                                    onClick={
                                        insertUsername
                                    }
                                >
                                    + Username
                                </Button>

                                <span className="text-xs text-muted-foreground">
                                    {
                                        openingMessage.length
                                    }
                                    /
                                    {
                                        MAX_OPENING_MESSAGE_LENGTH
                                    }{" "}
                                    characters
                                </span>
                            </div>

                            <p className="text-xs text-muted-foreground">
                                The product link
                                placeholder is not
                                supported in the
                                opening message.
                            </p>
                        </div>

                        {/* Opening button title */}
                        <div className="space-y-2">
                            <Label
                                htmlFor={`${id}-button-title`}
                            >
                                Opening button title
                            </Label>

                            <Input
                                id={`${id}-button-title`}
                                value={buttonTitle}
                                maxLength={
                                    MAX_BUTTON_TITLE_LENGTH
                                }
                                disabled={disabled}
                                placeholder="Get product link"
                                aria-invalid={Boolean(
                                    errors.buttonTitle
                                )}
                                onChange={(event) =>
                                    updateField(
                                        "buttonTitle",
                                        event.target.value
                                    )
                                }
                            />

                            {errors.buttonTitle && (
                                <p className="text-xs text-destructive">
                                    {errors.buttonTitle}
                                </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs text-muted-foreground">
                                    Users tap this
                                    button to request
                                    their link.
                                </p>

                                <span className="text-xs text-muted-foreground">
                                    {buttonTitle.length}
                                    /
                                    {
                                        MAX_BUTTON_TITLE_LENGTH
                                    }{" "}
                                    characters
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Follow invitation configuration */}
                    <div className="space-y-4 rounded-lg border p-4">
                        <div className="flex items-start gap-2">
                            <Users className="mt-0.5 size-4 shrink-0 text-violet-500" />

                            <div className="space-y-1">
                                <p className="text-sm font-medium">
                                    Follow invitation
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    Sent when a user
                                    requests the product
                                    link but does not
                                    currently follow
                                    your account.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor={`${id}-invitation-message`}
                            >
                                Invitation message
                            </Label>

                            <Textarea
                                id={`${id}-invitation-message`}
                                value={
                                    followInvitationMessage
                                }
                                rows={6}
                                maxLength={
                                    MAX_INVITATION_MESSAGE_LENGTH
                                }
                                disabled={disabled}
                                placeholder="Follow me for more affordable finds! 💕"
                                aria-invalid={Boolean(
                                    errors.followInvitationMessage
                                )}
                                onChange={(event) =>
                                    updateField(
                                        "followInvitationMessage",
                                        event.target.value
                                    )
                                }
                            />

                            {errors.followInvitationMessage && (
                                <p className="text-xs text-destructive">
                                    {
                                        errors.followInvitationMessage
                                    }
                                </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs text-muted-foreground">
                                    Template placeholders
                                    are not supported.
                                </p>

                                <span className="text-xs text-muted-foreground">
                                    {
                                        followInvitationMessage.length
                                    }
                                    /
                                    {
                                        MAX_INVITATION_MESSAGE_LENGTH
                                    }{" "}
                                    characters
                                </span>
                            </div>
                        </div>

                        {/* Fixed invitation buttons */}
                        <div className="space-y-2">
                            <Label>
                                Invitation buttons
                            </Label>

                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <ExternalLink className="size-4 text-violet-500" />

                                        <span className="text-sm font-medium">
                                            Visit my
                                            profile
                                        </span>
                                    </div>

                                    <span className="text-xs text-muted-foreground">
                                        Profile link
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <MessageCircle className="size-4 text-violet-500" />

                                        <span className="text-sm font-medium">
                                            Continue to
                                            link
                                        </span>
                                    </div>

                                    <span className="text-xs text-muted-foreground">
                                        Interaction
                                    </span>
                                </div>
                            </div>

                            <p className="text-xs text-muted-foreground">
                                These buttons are
                                automatically generated.
                                The profile button uses
                                your connected Instagram
                                account when its profile
                                is available.
                            </p>
                        </div>
                    </div>

                    {/* Automation flow explanation */}
                    <div className="space-y-4 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4">
                        <div className="flex items-center gap-2">
                            <Info className="size-4 shrink-0 text-violet-500" />

                            <p className="text-sm font-medium">
                                How it works
                            </p>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <div className="w-full rounded-md border bg-background p-2.5 text-center">
                                <p className="text-xs font-medium">
                                    User comments on
                                    your post
                                </p>
                            </div>

                            <ArrowDown className="size-4 text-muted-foreground" />

                            <div className="w-full rounded-md border bg-background p-2.5 text-center">
                                <p className="text-xs font-medium">
                                    Opening DM with
                                    button
                                </p>
                            </div>

                            <ArrowDown className="size-4 text-muted-foreground" />

                            <div className="w-full rounded-md border bg-background p-2.5 text-center">
                                <p className="text-xs font-medium">
                                    Check follower status
                                </p>
                            </div>

                            <ArrowDown className="size-4 text-muted-foreground" />

                            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                                {/* Existing follower */}
                                <div className="space-y-2 rounded-lg border bg-background p-3">
                                    <div className="flex items-center gap-1.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-green-500" />

                                        <p className="text-xs font-medium">
                                            Existing
                                            follower
                                        </p>
                                    </div>

                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        Receives the
                                        final product
                                        link immediately
                                        after tapping
                                        the opening
                                        button.
                                    </p>
                                </div>

                                {/* Non-follower */}
                                <div className="space-y-2 rounded-lg border bg-background p-3">
                                    <div className="flex items-center gap-1.5">
                                        <Users className="size-4 shrink-0 text-violet-500" />

                                        <p className="text-xs font-medium">
                                            Non-follower
                                        </p>
                                    </div>

                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        Receives a follow
                                        invitation and
                                        can continue to
                                        the product
                                        link.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs leading-relaxed text-muted-foreground">
                            Following is optional. If
                            follower status cannot be
                            verified, the product link
                            is sent directly.
                        </p>
                    </div>

                    {/* Restore default configuration */}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={disabled}
                        onClick={resetMessages}
                        className="w-full"
                    >
                        Restore default messages
                    </Button>
                </div>
            )}

            {error && (
                <p className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
