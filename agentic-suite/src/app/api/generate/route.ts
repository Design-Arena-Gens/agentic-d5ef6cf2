import { NextRequest } from "next/server";
import { runAutomatedWorkflow, workflowInputSchema } from "@/lib/workflow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    await workflowInputSchema.parseAsync(payload);

    const result = await runAutomatedWorkflow(payload);

    return Response.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[workflow:generate] error", error);
    if (error instanceof Error) {
      return Response.json(
        { message: error.message },
        {
          status: 400,
        },
      );
    }

    return Response.json(
      { message: "Unknown error encountered while generating workflow output." },
      {
        status: 500,
      },
    );
  }
}
