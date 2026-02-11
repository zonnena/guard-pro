import { NextRequest } from "next/server";
import {
  GoogleGenerativeAI,
  type Content,
  type Part,
  type FunctionDeclarationSchemaProperty,
  SchemaType,
} from "@google/generative-ai";
import { auth } from "@/lib/auth";
import { executeTool } from "@/lib/agent/tools";
import { AGENT_SYSTEM_PROMPT } from "@/lib/agent/system-prompt";

const MAX_TOOL_ROUNDS = 10;

// ---------------------------------------------------------------------------
// Convert Anthropic-style tool schemas to Gemini FunctionDeclarations
// ---------------------------------------------------------------------------

function toGeminiType(jsonType: string): SchemaType {
  switch (jsonType) {
    case "string": return SchemaType.STRING;
    case "number": return SchemaType.NUMBER;
    case "boolean": return SchemaType.BOOLEAN;
    case "object": return SchemaType.OBJECT;
    case "array": return SchemaType.ARRAY;
    default: return SchemaType.STRING;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function convertProperties(
  props: Record<string, any>,
): Record<string, FunctionDeclarationSchemaProperty> {
  const result: Record<string, FunctionDeclarationSchemaProperty> = {};
  for (const [key, val] of Object.entries(props)) {
    result[key] = {
      type: toGeminiType(val.type),
      description: val.description || "",
      ...(val.enum ? { enum: val.enum } : {}),
    } as FunctionDeclarationSchemaProperty;
  }
  return result;
}

const GEMINI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "get_dashboard_stats",
        description:
          "Get an overview of the system: counts of locations, properties, tours, open incidents, active guards, recent scans, pending tasks, and active shifts.",
        parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
      },
      {
        name: "search_incidents",
        description:
          "Search and filter incidents. Can filter by status, severity, category, and limit results.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            status: { type: "string", enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"], description: "Filter by incident status." },
            severity: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"], description: "Filter by severity level." },
            category: { type: "string", enum: ["SECURITY", "MAINTENANCE", "PARKING"], description: "Filter by category." },
            limit: { type: "number", description: "Max results to return (default 20)." },
          }),
          required: [],
        },
      },
      {
        name: "list_guards",
        description:
          "List active guard users with their role, email, phone, and current shift status.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            onDutyOnly: { type: "boolean", description: "If true, only return guards with an active shift." },
          }),
          required: [],
        },
      },
      {
        name: "list_properties",
        description: "List active properties with checkpoint and tour counts.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            search: { type: "string", description: "Search by property name." },
          }),
          required: [],
        },
      },
      {
        name: "list_tours",
        description:
          "List active tours with their checkpoint counts and associated property/location.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            propertyId: { type: "string", description: "Filter by property ID." },
          }),
          required: [],
        },
      },
      {
        name: "list_tasks",
        description: "List tasks filtered by status, priority, or assignee.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            status: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"], description: "Filter by task status." },
            priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"], description: "Filter by priority." },
            limit: { type: "number", description: "Max results (default 20)." },
          }),
          required: [],
        },
      },
      {
        name: "get_recent_scans",
        description:
          "Get the most recent checkpoint scan logs, with guard name, checkpoint, tour, and timestamp.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            limit: { type: "number", description: "Number of scans to return (default 25)." },
          }),
          required: [],
        },
      },
      {
        name: "get_active_shifts",
        description:
          "Get all currently active guard shifts, including guard name, property, and start time.",
        parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
      },
      {
        name: "create_task",
        description:
          "Create a new task and assign it to a guard. Requires title, assignedTo (user ID), and priority.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            title: { type: "string", description: "Task title." },
            description: { type: "string", description: "Task description." },
            assignedTo: { type: "string", description: "User ID of the assignee." },
            priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "URGENT"], description: "Task priority (default MEDIUM)." },
            propertyId: { type: "string", description: "Optional property ID." },
          }),
          required: ["title", "assignedTo"],
        },
      },
      {
        name: "update_incident_status",
        description:
          "Update the status of an incident. Valid transitions: OPEN -> IN_PROGRESS -> RESOLVED -> CLOSED.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            incidentId: { type: "string", description: "The incident ID to update." },
            status: { type: "string", enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"], description: "The new status." },
            closingNotes: { type: "string", description: "Notes when resolving/closing an incident." },
          }),
          required: ["incidentId", "status"],
        },
      },
      {
        name: "get_parking_summary",
        description: "Get a summary of parking violations, permits, and vehicles.",
        parameters: { type: SchemaType.OBJECT, properties: {}, required: [] },
      },
      {
        name: "analyze_patrol_coverage",
        description:
          "Analyze patrol coverage for a property: missed checkpoints, incomplete tours, scan gaps over 30 minutes, and coverage percentage.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            propertyId: { type: "string", description: "Property ID to analyze. If omitted, analyzes all properties." },
            hoursBack: { type: "number", description: "Hours to look back (default 24)." },
          }),
          required: [],
        },
      },
      {
        name: "get_guard_performance",
        description:
          "Get performance metrics for guards: total scans, avg scans per shift, incidents reported, tasks completed, patrol hours, and attendance.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            guardId: { type: "string", description: "Specific guard ID. If omitted, returns metrics for all guards." },
            daysBack: { type: "number", description: "Days to look back (default 7)." },
          }),
          required: [],
        },
      },
      {
        name: "get_shift_timeline",
        description:
          "Get a detailed chronological timeline for a specific shift: scans, GPS logs, incidents, shift start/end events.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            shiftId: { type: "string", description: "The shift ID to get the timeline for." },
          }),
          required: ["shiftId"],
        },
      },
      {
        name: "detect_anomalies",
        description:
          "Detect security anomalies: long patrol gaps (>30min), rapid scans (<30s apart), abandoned shifts, off-hours activity, stale critical incidents.",
        parameters: {
          type: SchemaType.OBJECT,
          properties: convertProperties({
            hoursBack: { type: "number", description: "Hours to look back (default 24)." },
          }),
          required: [],
        },
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  // Auth check — ADMIN and SUPERVISOR only
  const session = await auth();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN" && role !== "SUPERVISOR") {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  let body: { messages: { role: string; content: string }[] };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!body.messages || !Array.isArray(body.messages)) {
    return new Response(
      JSON.stringify({ error: "messages array is required" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: AGENT_SYSTEM_PROMPT,
    tools: GEMINI_TOOLS,
  });

  // Convert messages to Gemini Content format
  // Separate last user message from history
  const lastMessage = body.messages[body.messages.length - 1];
  const historyMessages = body.messages.slice(0, -1);

  const history: Content[] = historyMessages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  // Create a streaming response using TransformStream
  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  const sendEvent = async (type: string, data: unknown) => {
    const payload = JSON.stringify({
      type,
      ...((typeof data === "object" && data !== null) ? data : { content: data }),
    });
    await writer.write(encoder.encode(`data: ${payload}\n\n`));
  };

  // Run the agentic loop in the background
  (async () => {
    try {
      const chat = model.startChat({ history });
      let currentParts: Part[] = [{ text: lastMessage.content }];
      let toolRound = 0;

      while (toolRound < MAX_TOOL_ROUNDS) {
        toolRound++;

        const result = await chat.sendMessage(currentParts);
        const response = result.response;
        const candidates = response.candidates;

        if (!candidates || candidates.length === 0) {
          await sendEvent("text", { content: response.text() || "No response generated." });
          break;
        }

        const parts = candidates[0].content.parts;
        let hasFunctionCall = false;
        const functionResponseParts: Part[] = [];

        for (const part of parts) {
          if (part.text) {
            await sendEvent("text", { content: part.text });
          }

          if (part.functionCall) {
            hasFunctionCall = true;
            const fnName = part.functionCall.name;
            const fnArgs = (part.functionCall.args || {}) as Record<string, unknown>;

            // Notify client
            await sendEvent("tool_start", { name: fnName, input: fnArgs });

            // Execute tool
            const toolResult = await executeTool(fnName, fnArgs);

            // Summarize for client
            let summary: string;
            try {
              const parsed = JSON.parse(toolResult);
              if (Array.isArray(parsed)) {
                summary = `Returned ${parsed.length} result(s)`;
              } else if (parsed.error) {
                summary = `Error: ${parsed.error}`;
              } else if (parsed.success) {
                summary = "Action completed successfully";
              } else {
                const keys = Object.keys(parsed);
                summary = `Retrieved: ${keys.slice(0, 5).join(", ")}`;
              }
            } catch {
              summary = "Tool executed";
            }

            await sendEvent("tool_end", { name: fnName, summary });

            // Build function response part
            // Gemini requires response to be a plain object (not array)
            let responseData: Record<string, unknown>;
            try {
              const parsed = JSON.parse(toolResult);
              if (Array.isArray(parsed)) {
                responseData = { results: parsed };
              } else if (typeof parsed === "object" && parsed !== null) {
                responseData = parsed;
              } else {
                responseData = { result: parsed };
              }
            } catch {
              responseData = { result: toolResult };
            }

            functionResponseParts.push({
              functionResponse: {
                name: fnName,
                response: responseData,
              },
            });
          }
        }

        // If no function calls, we're done
        if (!hasFunctionCall) {
          break;
        }

        // Send function results back to Gemini for the next round
        currentParts = functionResponseParts;
      }

      await sendEvent("done", {});
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("[agent/chat] Error:", message);
      await sendEvent("error", { message });
    } finally {
      await writer.close();
    }
  })();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
