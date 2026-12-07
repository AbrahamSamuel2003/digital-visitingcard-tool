"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";

interface GetStartedButtonProps extends Omit<ButtonProps, "asChild"> {
  authenticatedLabel?: string;
  guestLabel?: string;
}

export function GetStartedButton({
  authenticatedLabel = "Go to Dashboard",
  guestLabel = "Get Started",
  ...props
}: GetStartedButtonProps) {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);

  return (
    <Link href={isAuthenticated ? "/dashboard" : "/register"}>
      <Button {...props}>
        {isAuthenticated ? authenticatedLabel : guestLabel}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Link>
  );
}

