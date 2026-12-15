"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1000;

interface PublicReplyInputProps {
    value: string[];
    onChange: (messages: string[]) => void;
    disabled?: boolean;
    error?: string;
    messageErrors?: (string | undefined)[];
}

export function PublicReplyInput({
    value,
    onChange,
    disabled = false,
    error,
    messageErrors = [],
}: PublicReplyInputProps) {
    const messages = value ?? [];

    const addMessage = () => {
        if (messages.length >= MAX_MESSAGES) {
            return;
        }

        onChange([...messages, ""]);
    };

    const removeMessage = (index: number) => {
        onChange(
            messages.filter((_, i) => i !== index)
        );
    };

    const updateMessage = (
        index: number,
        message: string
    ) => {
        onChange(
            messages.map((currentMessage, i) =>
                i === index ? message : currentMessage
            )
        );
    };

    const insertUsername = (index: number) => {
        const currentMessage = messages[index] ?? "";

        const updatedMessage = currentMessage
            ? `${currentMessage} {{username}}`
            : "{{username}}";

        if (
            updatedMessage.length > MAX_MESSAGE_LENGTH
        ) {
            return;
        }

        updateMessage(index, updatedMessage);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <Label>Reply messages</Label>

                <span className="text-xs text-muted-foreground">
                    {messages.length}/{MAX_MESSAGES} templates
                </span>
            </div>

            <p className="text-xs text-muted-foreground">
                One reply will be randomly selected for
                each eligible comment after the private
                message succeeds.
            </p>

            {messages.length === 0 && (
                <div className="rounded-lg border border-dashed p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        No public reply messages configured.
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Add at least one reply template.
                    </p>
                </div>
            )}

            {messages.map((message, index) => (
                <div
                    key={index}
                    className="space-y-3 rounded-lg border p-4"
                >
                    <div className="flex items-center justify-between gap-2">
                        <Label
                            htmlFor={`public-reply-${index}`}
                        >
                            Reply {index + 1}
                        </Label>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={disabled}
                            aria-label={`Remove reply ${index + 1}`}
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() =>
                                removeMessage(index)
                            }
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </div>

                    <Textarea
                        id={`public-reply-${index}`}
                        value={message}
                        rows={3}
                        maxLength={MAX_MESSAGE_LENGTH}
                        disabled={disabled}
                        placeholder="Sent you the link! ❤️"
                        aria-invalid={Boolean(
                            messageErrors[index]
                        )}
                        onChange={(event) =>
                            updateMessage(
                                index,
                                event.target.value
                            )
                        }
                    />

                    {messageErrors[index] && (
                        <p className="text-xs text-destructive">
                            {messageErrors[index]}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                                disabled ||
                                message.length +
                                    (message ? 1 : 0) +
                                    "{{username}}".length >
                                    MAX_MESSAGE_LENGTH
                            }
                            onClick={() =>
                                insertUsername(index)
                            }
                        >
                            + Username
                        </Button>

                        <span className="text-xs text-muted-foreground">
                            {message.length}/
                            {MAX_MESSAGE_LENGTH} characters
                        </span>
                    </div>
                </div>
            ))}

            {error && (
                <p className="text-xs text-destructive">
                    {error}
                </p>
            )}

            <Button
                type="button"
                variant="outline"
                disabled={
                    disabled ||
                    messages.length >= MAX_MESSAGES
                }
                onClick={addMessage}
                className="w-full border-dashed"
            >
                <Plus className="size-4" />
                Add reply message
            </Button>

            {messages.length >= MAX_MESSAGES && (
                <p className="text-xs text-muted-foreground">
                    Maximum of {MAX_MESSAGES} reply
                    templates reached.
                </p>
            )}

            <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
                <p className="text-sm font-medium">
                    Random reply selection
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                    Each eligible comment receives one
                    public reply selected from your
                    configured templates. The same template
                    may be selected more than once.
                </p>
            </div>
        </div>
    );
}