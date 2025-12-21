import nodemailer from "nodemailer";

let cachedTransport: nodemailer.Transporter | null = null;

const resolveTransport = (config: ReturnType<typeof useRuntimeConfig>) => {
  if (cachedTransport) return cachedTransport;

  const host = config.smtpHost;
  const port = Number(config.smtpPort || 0);
  const secure =
    typeof config.smtpSecure === "boolean"
      ? config.smtpSecure
      : String(config.smtpSecure).toLowerCase() === "true" || port === 465;

  cachedTransport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth:
      config.smtpUser && config.smtpPass
        ? { user: config.smtpUser, pass: config.smtpPass }
        : undefined,
  });

  return cachedTransport;
};

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const config = useRuntimeConfig();

  const required = ["listingName", "listingSlug", "name", "email", "message"];
  const payload = Object.fromEntries(
    required.map((key) => [key, String(body?.[key] ?? "").trim()])
  ) as Record<string, string>;

  for (const key of required) {
    if (!payload[key]) {
      throw createError({ statusCode: 400, message: `Missing: ${key}` });
    }
  }

  if (!payload.email.includes("@")) {
    throw createError({ statusCode: 400, message: "Invalid email address" });
  }

  const missingConfig: string[] = [];
  if (!config.smtpHost) missingConfig.push("SMTP_HOST");
  if (!config.smtpPort) missingConfig.push("SMTP_PORT");
  if (!config.smtpUser && config.smtpPass) missingConfig.push("SMTP_USER");
  if (config.smtpUser && !config.smtpPass) missingConfig.push("SMTP_PASS");

  const fromAddress = config.smtpFrom || config.smtpUser;
  if (!fromAddress) missingConfig.push("SMTP_FROM");

  if (missingConfig.length) {
    throw createError({
      statusCode: 500,
      message: `SMTP not configured (${missingConfig.join(", ")})`,
    });
  }

  const recipient = config.contactRecipient;
  const subject = `Inquiry about ${payload.listingName}`;

  const text = [
    `Listing: ${payload.listingName} (${payload.listingSlug})`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    "",
    payload.message,
  ].join("\n");

  const html = `
    <p><strong>Listing:</strong> ${payload.listingName} (${
    payload.listingSlug
  })</p>
    <p><strong>Name:</strong> ${payload.name}</p>
    <p><strong>Email:</strong> ${payload.email}</p>
    <p><strong>Message:</strong></p>
    <p>${payload.message.replace(/\n/g, "<br />")}</p>
  `.trim();

  console.log("[contact-seller]", {
    listing: payload.listingSlug,
    name: payload.name,
    email: payload.email,
  });

  try {
    const transport = resolveTransport(config);
    await transport.sendMail({
      to: recipient,
      from: fromAddress,
      replyTo: payload.email,
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error("[contact-seller] send failed", error);
    throw createError({
      statusCode: 500,
      message: "Failed to send email",
    });
  }

  return { ok: true };
});
