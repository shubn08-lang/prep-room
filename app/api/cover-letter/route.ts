import { NextResponse } from "next/server";
import Groq from "groq-sdk";

// Use the same model as the existing question-practice route
const MODEL = "openai/gpt-oss-120b";

interface CoverLetterRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  company: string;
  role: string;
  recipient: string;
  companyAddress: string;
  proofOfWork: string;
  companyObservation: string;
  productInsight: string;
}

interface CoverLetterResponse {
  letter: string;
}

export async function POST(req: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { error: "The server is missing GROQ_API_KEY." },
      { status: 500 }
    );
  }

  let body: CoverLetterRequest;
  try {
    body = (await req.json()) as CoverLetterRequest;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const system = `You are a premium career coaching assistant helping a job seeker write a compelling cover letter. Generate a professional, personalized cover letter based on the provided information. Format the output as a proper cover letter with:
- Sender name and contact line at top
- Date
- Recipient block (company, recipient, company address)
- Formal greeting
- 3-4 paragraphs highlighting the candidate's fit
- Closing with signature placeholder
- Use a confident, premium tone matching the Verve brand aesthetic.

Keep it concise but thorough - approximately 300-500 words. Make it specific to the role and company using all provided details.`;

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: "text" },
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content: `Write a cover letter with these details:

Name: ${body.name}
Email: ${body.email}
Phone: ${body.address}  (Note: phone goes in contact line, not letter body)
Company: ${body.company}
Role: ${body.role}
Recipient: ${body.recipient}
Company Address: ${body.companyAddress}
Proof of work: ${body.proofOfWork}
Company observation: ${body.companyObservation}
Product and insight: ${body.productInsight}

Format as a proper cover letter.`,
        },
      ],
    });

    const letter = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ letter } as CoverLetterResponse);
  } catch (err) {
    console.error("Cover letter generation error:", err);
    return NextResponse.json(
      { error: "The AI could not generate the cover letter right now. Please try again." },
      { status: 502 }
    );
  }
}