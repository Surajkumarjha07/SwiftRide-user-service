import { EachMessagePayload } from "kafkajs";
import prisma from "../../config/database.js";
import { isInRide } from "@prisma/client";
import redis from "../../config/redis.js";

async function rideCompletedHandler({ message }: EachMessagePayload) {
    const { userId, rideId, captainId } = JSON.parse(message.value!.toString());

    // a repeated event must not clear a newer ride the user has since searched for
    const currentRideId = await redis.hget(`rideData:${userId}`, "rideId");
    if (currentRideId && currentRideId !== rideId) return;

    await prisma.users.update({
        where: {
            userId: userId
        },
        data: {
            in_ride: isInRide.NOT_IN_RIDE
        }
    });

    console.log(`${captainId} completed ${rideId}`);

    await redis.del(`rideData:${userId}`);
}

export default rideCompletedHandler;