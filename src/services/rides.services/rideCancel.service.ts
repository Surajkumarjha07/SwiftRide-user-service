import { isInRide } from "@prisma/client";
import redis from "../../config/redis.js";
import prisma from "../../config/database.js";
import sendProducerMessage from "../../kafka/producers/producerTemplate.js";

async function rideCancel(userId: string) {
    const rideData = await redis.hgetall(`rideData:${userId}`);

    // sent first: if it fails nothing has changed and the user can cancel again
    await sendProducerMessage("ride-cancelled", { rideData });

    await prisma.users.updateMany({
        where: { userId: userId, in_ride: isInRide.IN_RIDE },
        data: {
            in_ride: isInRide.NOT_IN_RIDE
        }
    })

    await redis.del(`rideData:${userId}`);
}

export default rideCancel;