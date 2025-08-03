
import { RoomServiceClient, Room } from 'livekit-server-sdk';
import dotenv from 'dotenv';
import { generateAccessToken } from './utils/token';

dotenv.config();

export class LiveKitAgentService {
  private roomService: RoomServiceClient;

  constructor() {
    this.roomService = new RoomServiceClient(
      process.env.LIVEKIT_URL!,
      process.env.LIVEKIT_API_KEY!,
      process.env.LIVEKIT_API_SECRET!
    );
  }

  async createRoom(roomName: string): Promise<Room> {
    try {
      const room = await this.roomService.createRoom({
        name: roomName,
        emptyTimeout: 60 * 10, // 10 minutes
        maxParticipants: 10,
      });
      
      console.log(`✅ Created room: ${roomName}`);
      return room;
    } catch (error) {
      // Room might already exist, that's okay
      console.log(`Room ${roomName} already exists or error creating:`, error);
      throw error;
    }
  }

  async generateTokenForAgent(roomName: string, identity: string): Promise<string> {
    return await generateAccessToken(identity, roomName);
  }

  async sendDataToRoom(roomName: string, data: any): Promise<void> {
    try {
      // In a real implementation, you would use WebSocket or other methods
      // to communicate with the room participants
      console.log(`📤 Sending data to room ${roomName}:`, data);
      
      // This is a placeholder - in production you'd implement actual data sending
      // using LiveKit's data channel or other communication methods
    } catch (error) {
      console.error('❌ Failed to send data to room:', error);
    }
  }

  async listRooms(): Promise<Room[]> {
    try {
      const response = await this.roomService.listRooms();
      return response;
    } catch (error) {
      console.error('❌ Failed to list rooms:', error);
      throw error;
    }
  }

  async deleteRoom(roomName: string): Promise<void> {
    try {
      await this.roomService.deleteRoom(roomName);
      console.log(`🗑️ Deleted room: ${roomName}`);
    } catch (error) {
      console.error('❌ Failed to delete room:', error);
      throw error;
    }
  }
}

// Simplified connection method for compatibility
export async function joinRoom(identity: string, roomName: string): Promise<{ roomName: string; identity: string; token: string }> {
  const service = new LiveKitAgentService();
  
  try {
    // Create room if it doesn't exist
    await service.createRoom(roomName);
  } catch (error) {
    // Room might already exist, continue
  }

  // Generate token for the agent
  const token = await service.generateTokenForAgent(roomName, identity);
  
  console.log(`🤖 Agent ${identity} prepared to join room: ${roomName}`);
  
  return {
    roomName,
    identity,
    token
  };
}