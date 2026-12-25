import redis from "../../config/redis.js";
import internalPost, { ServiceError } from "../../utils/internalPost.js";
import { rideServiceUrl } from "../../utils/rideServiceUrl.js";

async function confirmRide(userId: string, fare: string, vehicle: string) {
    // redis cached data
    const rideData = await redis.hgetall(`rideData:${userId}`);

    if (!rideData.rideId) {
        throw new ServiceError(410, "Ride expired, search again!");
    }

    rideData.fare = fare;
    rideData.vehicle = vehicle;

    await redis.hset(`rideData:${userId}`, rideData);

    // longer timeout, as rides-service waits for captain-service
    return await internalPost<{ captainsFound: number }>(rideServiceUrl("/internal/rides"), { rideData }, 15000);
}

export default confirmRide;
