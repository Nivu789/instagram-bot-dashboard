"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface KeywordInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}

export function KeywordInput({
  value,
  onChange,
  disabled,
}: KeywordInputProps) {
  const [input, setInput] = useState("");

  const addKeyword = () => {
    const keywords = input
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    const next = [
      ...new Set([...value, ...keywords]),
    ];

    onChange(next);
    setInput("");
  };

  const removeKeyword = (keyword: string) => {
    onChange(
      value.filter((item) => item !== keyword)
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={input}
          disabled={disabled}
          placeholder="Enter keyword..."
          onChange={(event) =>
            setInput(event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addKeyword();
            }
          }}
        />

        <Button
          type="button"
          variant="outline"
          onClick={addKeyword}
          disabled={disabled || !input.trim()}
        >
          <Plus className="size-4" />
          Add
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {value.map((keyword) => (
          <Badge
            key={keyword}
            variant="secondary"
            className="gap-2 px-3 py-1.5"
          >
            {keyword}

            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${keyword}`}
              onClick={() => removeKeyword(keyword)}
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Press Enter or Add. Separate multiple keywords
        using commas.
      </p>
    </div>
  );
}