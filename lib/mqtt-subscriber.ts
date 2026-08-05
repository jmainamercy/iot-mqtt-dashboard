import { mqttClient } from "./mqtt-service";
import { updateDeviceMetrics } from "./device-state";

const DATA_TOPIC = process.env.HIVEMQ_DATA_TOPIC || "ESP32/SensorData";

export function initMqttSubscriber() {
     if (mqttClient.listenerCount("message") > 0) return;

  mqttClient.subscribe(DATA_TOPIC, { qos: 1 });

  mqttClient.on("message", async (topic, message) => {
    if (topic !== DATA_TOPIC) return;

    try {
      const payload = JSON.parse(message.toString());
      
      updateDeviceMetrics(
        Number(payload.temperature) || 0,
        Number(payload.humidity) || 0
      );

      await fetch("http://localhost:3000/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          temperature: payload.temperature,
          humidity: payload.humidity,
          online: true
        }),
      }).catch(() => {
      });

    } catch (error) {
      console.error("▲ [MQTT] Error processing packet:", error);
    }
  });
}
