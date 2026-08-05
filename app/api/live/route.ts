import { NextRequest } from "next/server";
import { deviceState, updateDeviceMetrics, checkDeviceTimeout } from "@/lib/device-state";

export const dynamic = "force-dynamic";

const subscribers = new Set<(data: string) => void>();

export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      const sendUpdate = (dataString: string) => {
        controller.enqueue(`data: ${dataString}\n\n`);
      };

      subscribers.add(sendUpdate);
      checkDeviceTimeout();
      sendUpdate(JSON.stringify({
        temperature: deviceState.temperature,
        humidity: deviceState.humidity,
        online: deviceState.isOnline
      }));

      request.signal.addEventListener("abort", () => {
        subscribers.delete(sendUpdate);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    updateDeviceMetrics(
      Number(body.temperature) || 0,
      Number(body.humidity) || 0
    );

    const payload = JSON.stringify({
      temperature: deviceState.temperature,
      humidity: deviceState.humidity,
      online: deviceState.isOnline,
    });
    subscribers.forEach((sendUpdate) => sendUpdate(payload));

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ success: false, error: "Invalid payload" }, { status: 400 });
  }
}
