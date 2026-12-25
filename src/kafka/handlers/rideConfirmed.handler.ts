import { EachMessagePayload } from "kafkajs";
import prisma from "../../config/database.js";
import { isInRide } from "@prisma/client";

async function rideConfirmedHandler({ message }: EachMessagePayload) {
    try {
        const { captainId, rideData } = JSON.parse(message.value!.toString());
        const { userId } = rideData;

        console.log("capId: " + captainId);

        if (userId) {
            await prisma.users.update({
                where: {
                    userId: userId
                },
                data: {
                    in_ride: isInRide.IN_RIDE
                }
            });
        }

        console.log(`ride confirmed by ${captainId} for ${rideData.rideId}`);


    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error in ride-confirm handler ${error.message}`);
        }
    }
}

export default rideConfirmedHandler;