import redis from "../../config/redis.js";
import { rideRequestType } from "../../types/ride.types.js";
import fetchFare from "./fetchFare.service.js";

async function rideRequest({ userId, location, destination }: rideRequestType) {
    const { rideId, locationCoordinates, destinationCoordinates, fareDetails } = await fetchFare(location, destination);

    // redis caching for future inter-service transactions
    await redis.hset(`rideData:${userId}`, {
        rideId,
        userId,
        pickUpLocation: location,
        destination,
        pickUpLocation_latitude: locationCoordinates.latitude,
        pickUpLocation_longitude: locationCoordinates.longitude,
        destination_latitude: destinationCoordinates.latitude,
        destination_longitude: destinationCoordinates.longitude,
        // the only prices confirm-ride accepts
        fares: JSON.stringify(fareDetails),
    });

    return { rideId, fareDetails };
}

export default rideRequest;
