import { Paddle, Environment } from "@paddle/paddle-node-sdk";

let paddleClient: Paddle | null = null;

export function getPaddleClient(): Paddle | null {
  if (paddleClient) return paddleClient;

  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) {
    console.warn("PADDLE_API_KEY not set - Paddle payments disabled");
    return null;
  }

  const environment = process.env.PADDLE_ENVIRONMENT === "production"
    ? Environment.production
    : Environment.sandbox;

  paddleClient = new Paddle(apiKey, { environment });
  return paddleClient;
}

export function isPaddleConfigured(): boolean {
  return !!process.env.PADDLE_API_KEY;
}
