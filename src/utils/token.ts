import { AccessToken } from 'livekit-server-sdk';
import dotenv from 'dotenv';
dotenv.config();

export async function generateAccessToken(identity: string, roomName: string): Promise<string> {
  const token = new AccessToken(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
    { identity }
  );
  token.addGrant({ roomJoin: true, room: roomName });
  return await token.toJwt();
}
