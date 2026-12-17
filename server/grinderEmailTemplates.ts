type WelcomeInput = { name: string; address: string; postalCode: string; servicePlan: "per_snowfall" | "monthly" };
type OfferInput = { name: string; snowDate: string; responseUrl: string };
type CompletionInput = { name: string; address: string; beforePhotoUrl?: string | null; afterPhotoUrl?: string | null };

const signature = [
  "",
  "True North Home Maintenance Services",
  "Calgary, Alberta",
  "Phone: 587-966-8739",
  "Email: info.truenorthmaintenance.ca@gmail.com",
  "Website: truenorthmaintenance.ca",
].join("\n");

const paymentNote = [
  "Payment information",
  "We accept e-transfer only for Grinder services.",
  "Send payment to: daniellembelembe70@gmail.com",
  "This is the designated e-transfer address for True North’s Grinder program.",
].join("\n");

export function welcomeEmail(input: WelcomeInput) {
  const planText = input.servicePlan === "monthly"
    ? "You requested monthly snow-clearing service. True North will contact you to confirm the monthly scope, availability, timing, and price before anything begins."
    : "You selected snow-day email offers. When a snow-day run is available for your area, True North will email you so you can choose whether you want service that day.";
  return {
    subject: "True North | Grinder registration confirmed",
    body: [
      `Hello ${input.name},`,
      "",
      "This is a confirmation from True North Home Maintenance Services that your home has been registered for The Grinder, our high-school snow-shovelling program in Calgary.",
      "",
      planText,
      "",
      "You can accept or decline each snow-day offer. Signing up does not create an automatic charge or guarantee service until True North confirms the details with you.",
      "",
      "Registered service address:",
      `${input.address}, ${input.postalCode}`,
      "",
      "Payment information",
      "Payment is only requested if you accept a service offer. We accept e-transfer only for Grinder services.",
      "Send payment to: daniellembelembe70@gmail.com",
      "This is the designated e-transfer address for True North’s Grinder program.",
      "",
      "You are receiving this message because this address was provided through True North’s Grinder registration form. If you did not request registration, please reply to this email or call us so we can correct our records.",
      signature,
    ].join("\n"),
  };
}

export function snowDayOfferEmail(input: OfferInput) {
  return {
    subject: `True North | Snow-day service option for ${input.snowDate}`,
    body: [
      `Hello ${input.name},`,
      "",
      `This is a service update from True North Home Maintenance Services. Snow is expected in Calgary on ${input.snowDate}, and The Grinder team has availability for snow clearing.`,
      "",
      "Please review the options using the secure response page below:",
      input.responseUrl,
      "",
      "You can accept service, ask us to contact you later, let us know you will shovel yourself, or request a follow-up from True North.",
      "",
      "Payment information",
      "If you accept service, payment is by e-transfer only.",
      "Send payment to: daniellembelembe70@gmail.com",
      "This is the designated e-transfer address for True North’s Grinder program.",
      "",
      "True North will never ask for a password or credit-card information by email.",
      signature,
    ].join("\n"),
  };
}

export function declineFollowUpEmail(address: string) {
  return {
    subject: `True North | Homeowner follow-up requested`,
    body: [
      "A homeowner requested a follow-up after declining today’s Grinder snow-day offer.",
      "",
      `Service address: ${address}`,
      "",
      "Please contact the homeowner using the details saved in the Grinder portal.",
      signature,
    ].join("\n"),
  };
}

export function homeownerCompletionEmail(input: CompletionInput) {
  return {
    subject: "True North | Your snow clearing is complete",
    body: [
      `Hello ${input.name},`,
      "",
      `This is a confirmation from True North Home Maintenance Services that the snow clearing at ${input.address} has been completed by The Grinder team.`,
      "",
      "Thank you for choosing True North Home Maintenance Services.",
      signature,
    ].join("\n"),
  };
}

export function ownerCompletionEmail(input: CompletionInput) {
  const photos = [
    input.beforePhotoUrl ? `Before photo: ${input.beforePhotoUrl}` : "",
    input.afterPhotoUrl ? `After photo: ${input.afterPhotoUrl}` : "",
  ].filter(Boolean);
  return {
    subject: `True North | Grinder job completed at ${input.address}`,
    body: [
      "A Grinder snow-clearing job has been marked complete.",
      "",
      `Service address: ${input.address}`,
      ...photos,
      "",
      "The completion record has been saved in the private Grinder portal.",
    ].join("\n"),
  };
}
