import mqtt from "mqtt";

const BROKER_URL = process.env.HIVEMQ_BROKER_URL;
const MQTT_USER = process.env.HIVEMQ_USER;
const MQTT_PASS = process.env.HIVEMQ_PASS;

if (!BROKER_URL || !MQTT_USER || !MQTT_PASS) {
  throw new Error("CRITICAL CONFIG ERROR: HiveMQ credentials are missing from your environment variables!");
}

const globalForMqtt = globalThis as unknown as {
  mqttClient: mqtt.MqttClient | undefined;
};

export const mqttClient = globalForMqtt.mqttClient ?? mqtt.connect(BROKER_URL, {
  username: MQTT_USER,
  password: MQTT_PASS,
  connectTimeout: 5000,
  reconnectPeriod: 1000,
});

if (process.env.NODE_ENV !== "production") {
  globalForMqtt.mqttClient = mqttClient;
}

mqttClient.on("connect", () => {
  console.log("[MQTT] Central service connected to HiveMQ Cloud");
});

mqttClient.on("error", (err) => {
  console.error("[MQTT] Connection error:", err.message);
});
