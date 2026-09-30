import { Resend } from "resend";

const sendEmail = async ({ to, subject, html }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY in environment variables.");
  }
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: "Vastramaya <noreply@vastramaya.co.in>", // must be @ your verified domain
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message || "Failed to send email");
  }

  return data;
};

export default sendEmail;