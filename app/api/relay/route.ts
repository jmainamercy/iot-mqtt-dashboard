import { NextRequest } from "next/server";
import mqtt from "mqtt";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { relay, state } = body;

    if (!relay || !["ON", "OFF"].includes(state)) {
      return Response.json({ success: false, error: "Missing parameter fields" }, { status: 400 });
    }
    const BROKER_URL = process.env.HIVEMQ_BROKER_URL;
    const MQTT_USER = process.env.HIVEMQ_USER;
    const MQTT_PASS = process.env.HIVEMQ_PASS;
    const COMMAND_TOPIC = process.env.HIVEMQ_COMMAND_TOPIC || "ESP32/RelayControl";

    if (!BROKER_URL || !MQTT_USER || !MQTT_PASS) {
      console.error("▲ [MQTT] System Configuration Error: Missing environment variables inside .env.local");
      return Response.json(
        { success: false, error: "Server configuration failure" }, 
        { status: 500 }
      );
    }

    const payload = JSON.stringify({ relay: Number(relay), state });

    const publishSuccess = await new Promise<boolean>((resolve) => {
      const client = mqtt.connect(BROKER_URL, {
        username: MQTT_USER,
        password: MQTT_PASS,
        connectTimeout: 4000,
        reconnectPeriod: 0, 
      });

      client.on("connect", () => {
        client.publish(COMMAND_TOPIC, payload, { qos: 1 }, (error) => {
          client.end();
          resolve(!error);
        });
      });

      client.on("error", (err) => {
        console.error("MQTT Connection Error:", err);
        client.end();
        resolve(false);
      });
    });

    if (publishSuccess) {
      return Response.json({ success: true, message: `Dispatched command to Relay ${relay}` });
    } else {
      return Response.json({ success: false, error: "Broker dispatch failed" }, { status: 502 });
    }
  } catch (error) {
    return Response.json({ success: false, error: "Invalid execution context" }, { status: 500 });
  }
}
