import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { getPasswordStrength } from "@/lib/request-rules";
import { cn } from "@/lib/utils";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  invalid?: boolean | undefined;
  describedBy?: string | undefined;
  placeholder?: string | undefined;
}

export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  invalid = false,
  describedBy,
  placeholder,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        className="field-control pr-14"
        autoComplete={autoComplete}
        maxLength={128}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className="absolute right-0 top-0 grid size-11 place-items-center rounded-lg text-muted-foreground"
        aria-label={visible ? "Şifrəni gizlət" : "Şifrəni göstər"}
      >
        {visible ? (
          <EyeOff className="size-5" aria-hidden="true" />
        ) : (
          <Eye className="size-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function PasswordStrength({ password }: { password: string }) {
  const strength = getPasswordStrength(password);
  const label = strength === "strong" ? "Güclü" : strength === "medium" ? "Orta" : "Zəif";

  return (
    <div id="password-strength" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {["weak", "medium", "strong"].map((item, index) => {
          const activeCount = strength === "strong" ? 3 : strength === "medium" ? 2 : 1;
          return (
            <span
              key={item}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                index >= activeCount || !password
                  ? "bg-disabled-bg"
                  : strength === "strong"
                    ? "bg-success"
                    : strength === "medium"
                      ? "bg-accent"
                      : "bg-disabled-text",
              )}
            />
          );
        })}
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Şifrə gücü: <span className="font-medium text-foreground">{label}</span>
      </p>
    </div>
  );
}
