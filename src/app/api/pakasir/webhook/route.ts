import { POST as handlePakasirWebhook } from '../../webhook/pakasir/route';

export async function POST(req: Request) {
  return handlePakasirWebhook(req);
}
