import { Request, Response } from "express";
import UserPayload from "../../types/userPayload.type.js";
import { rideService } from "../../services/rides.services/index.service.js";
import { FareServiceError } from "../../services/rides.services/fetchFare.service.js";

async function handleRideRequest(req: Request, res: Response) {
    try {
        const { location, destination } = req.body;
        const { userId } = req.user as UserPayload;

        if (!userId) {
            res.status(404).json({
                message: "user not defined!"
            });
            return;
        }

        if (!location || !destination) {
            res.status(400).json({
                message: "locationCoordinates and destinationCoordinates are required!"
            });
            return;
        }

        const { rideId, fareDetails } = await rideService.rideRequest({ userId, location, destination });

        res.status(200).json({
            rideId,
            fareDetails
        })

    } catch (error) {
        console.log("error: ", error);

        if (error instanceof FareServiceError) {
            res.status(error.status).json({
                message: error.message
            });
            return;
        }

        res.status(500).json({
            message: "Internal server error!"
        })
    }
}

export default handleRideRequest;