import redis from "../../config/redis.js";
import internalPost from "../../utils/internalPost.js";
import { rideServiceUrl } from "../../utils/rideServiceUrl.js";

async function captainNotAssignedService(userId: string): Promise<boolean> {
    try {
        const rideData = await redis.hgetall(`rideData:${userId}`);
        const { rideId, captainId } = rideData;

        if (captainId) return true;
        if (!rideId) return false;

        const { unassigned } = await internalPost<{ unassigned: boolean }>(rideServiceUrl("/internal/rides/unassign"), { rideId });

        // a captain may have accepted between the two checks
        if (!unassigned && await redis.hexists(`rideData:${userId}`, "captainId")) return true;

        await redis.del(`rideData:${userId}`);
        await redis.del(`ride:${rideId}`);
        return false;
    } catch (error) {
        throw new Error("Error in captain-not-assigned service: " + (error as Error).message);
    }
}

export default captainNotAssignedService;
