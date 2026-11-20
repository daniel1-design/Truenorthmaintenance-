type WelcomeInput = { name: string; address: string; postalCode: string };
type OfferInput = { name: string; snowDate: string; responseUrl: string };
type CompletionInput = { name: string; address: string; beforePhotoUrl?: string | null; afterPhotoUrl?: string | null };

const signature = ["", "True North Home Maintenance Services", "info.truenorthmaintenance.ca@gmail.com", "Calgary, Alberta"].join("\n");
const paymentNote = "Payment method: e-transfer only. Please send payment to daniellembelembe70@gmail.com.";

export function welcomeEmail(input: WelcomeInput) {
  return {
    subject: "Welcome to The Grinder",
    body: [`Hi ${input.name},`, "", "Thanks for signing your home up for The Grinder, True North’s high-school snow-shovelling program.", "", "We saved your house details and will contact you when a snow day is being organized.", "", "House address:", `${input.address}, ${input.postalCode}`, "", paymentNote, "", "If your contact details or snow-clearing areas change, reply to this email and let us know.", signature].join("\n"),
  };
}

export function snowDayOfferEmail(input: OfferInput) {
  return {
    subject: "Do you need snow clearing today?",
    body: [`Hi ${input.name},`, "", `Snow is expected in Calgary on ${input.snowDate}, and The Grinder team is organizing snow clearing.`, "", "Please open the link below and choose one option:", "", `Respond to this snow-day offer: ${input.responseUrl}`, "", "You can accept the service, ask us to contact you later, let us know you’ll shovel yourself, or request a follow-up from True North.", "", paymentNote, signature].join("\n"),
  };
}

export function declineFollowUpEmail(address: string) {
  return {
    subject: `Grinder follow-up requested: ${address}`,
    body: [`A homeowner at ${address} declined today's snow-day offer but asked True North to contact them.`, "", "Please follow up with the homeowner directly.", signature].join("\n"),
  };
}

export function homeownerCompletionEmail(input: CompletionInput) {
  return {
    subject: "Your snow clearing is complete",
    body: [`Hi ${input.name},`, "", `Your house at ${input.address} has been shoveled by The Grinder team.`, "", "Thank you for choosing True North Home Maintenance Services.", signature].join("\n"),
  };
}

export function ownerCompletionEmail(input: CompletionInput) {
  const photos = [input.beforePhotoUrl ? `Before photo: ${input.beforePhotoUrl}` : "", input.afterPhotoUrl ? `After photo: ${input.afterPhotoUrl}` : ""].filter(Boolean);
  return {
    subject: `Grinder job complete: ${input.address}`,
    body: [`The Grinder job at ${input.address} has been completed by a worker.`, "", ...photos, "", "The completion record has been saved in the Grinder portal."].join("\n"),
  };
}
