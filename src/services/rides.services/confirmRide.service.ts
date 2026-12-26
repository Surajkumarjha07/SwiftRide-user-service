import redis from "../../config/redis.js";
import internalPost, { ServiceError } from "../../utils/internalPost.js";
import { rideServiceUrl } from "../../utils/rideServiceUrl.js";

async function confirmRide(userId: string, vehicle: string) {
    // redis cached data
    const rideData = await redis.hgetall(`rideData:${userId}`);

    if (!rideData.rideId) {
        throw new ServiceError(410, "Ride expired, search again!");
    }

    // the price is the one calculated for this search, never one sent by the browser
    const { fares, ...ride } = rideData;
    const prices: Record<string, number> = JSON.parse(fares || "{}");

    if (!Object.hasOwn(prices, vehicle)) {
        throw new ServiceError(400, "Unknown vehicle type, search again!");
    }

    ride.fare = String(prices[vehicle]);
    ride.vehicle = vehicle;

    await redis.hset(`rideData:${userId}`, ride);

    // longer timeout, as rides-service waits for captain-service
    return await internalPost<{ captainsFound: number }>(rideServiceUrl("/internal/rides"), { rideData: ride }, 15000);
}

export default confirmRide;
