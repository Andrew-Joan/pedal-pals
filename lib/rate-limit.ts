import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redis = Redis.fromEnv();

// Limit 1 request every 60 seconds per email
export const resendEmailCooldown = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(1, "60 s"),
  prefix: "pedal-pals:resend:email:cooldown",
});

// Limit 5 requests per hour per email
export const resendEmailHourly = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "pedal-pals:resend:email:hourly",
});

// Limit 10 requests per hour per IP
export const resendIpHourly = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  prefix: "pedal-pals:resend:ip:hourly",
});
