import { Request, Response } from "express";
import UserPayload from "../../types/userPayload.type.js";
import { rideService } from "../../services/rides.services/index.service.js";
import { ServiceError } from "../../utils/internalPost.js";

async function handleConfirmRide(req: Request, res: Response) {
    try {
        const { userId } = req.user as UserPayload;
        const { fare, vehicle } = req.body;

        if (!userId) throw new Error("user not authorized!");

        const { captainsFound } = await rideService.confirmRide(userId, fare, vehicle);

        res.status(200).json({
            captainsFound
        })
    } catch (error) {
        console.log("error: ", error);

        if (error instanceof ServiceError) {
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

export default handleConfirmRide;
