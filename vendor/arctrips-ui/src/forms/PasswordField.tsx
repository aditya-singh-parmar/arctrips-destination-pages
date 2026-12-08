"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import TextField, { type TextFieldProps } from "./TextField";
import TrailingAction from "./TrailingAction";

export type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailing" | "suffix" | "leadingIcon"> & {
  /** Use "new-password" on sign up and reset, so a password manager offers to save a new one. */
  autoComplete?: "current-password" | "new-password";
};

/** A password input with a Show and Hide button inside its right edge. Compose it inside FormField. */
export default function PasswordField({ autoComplete = "current-password", disabled, ...rest }: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...rest}
      type={shown ? "text" : "password"}
      autoComplete={autoComplete}
      autoCapitalize="none"
      spellCheck={false}
      disabled={disabled}
      trailing={
        <TrailingAction disabled={disabled} iconStart={shown ? EyeOff : Eye} ariaLabel={shown ? "Hide password" : "Show password"} onClick={() => setShown((v) => !v)}>
          {shown ? "Hide" : "Show"}
        </TrailingAction>
      }
    />
  );
}
