import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { getCachedActiveTemplates } from "@/lib/templates-cache";
import { TemplatePicker } from "@/components/cards/template-picker";

const TEMPLATE_PREVIEW_PLACEHOLDER = {
  fullName: "Your Name",
  designation: "Your Role / Title",
  companyName: "Your Company Name",
  phone: "+91 00000 00000",
  email: "you@company.com",
  website: "yourwebsite.com",
  address: "Your Business Address",
  bio: "Scan the QR code to view my digital profile and save my contact.",
};

export default async function CreateCardPage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  const templates = await getCachedActiveTemplates();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Choose a Visiting Card Template
        </h1>
        <p className="text-sm text-muted-foreground">
          Every template is 100% editable—drag elements, customize colors or
          gradients, and fine-tune both front and back sides.
        </p>
      </div>

      <TemplatePicker
        templates={templates}
        profile={TEMPLATE_PREVIEW_PLACEHOLDER}
      />
    </div>
  );
}
