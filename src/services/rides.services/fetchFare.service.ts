import coords from "../../types/coordinates.type.js";

type fareResponse = {
    rideId: string,
    locationCoordinates: coords,
    destinationCoordinates: coords,
    fareDetails: Record<string, number>
}

export class FareServiceError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

async function fetchFare(location: string, destination: string): Promise<fareResponse> {
    const host = process.env.FARE_SERVICE_HOST || "localhost";
    const port = process.env.FARE_SERVICE_PORT || "4004";

    let response: globalThis.Response;

    try {
        response = await fetch(`http://${host}:${port}/calculate-fare`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ location, destination }),
            signal: AbortSignal.timeout(10000)
        });
    } catch (error) {
        console.log("fare-service unreachable: ", (error as Error).message);
        throw new FareServiceError(503, "Fare service is unavailable, try again!");
    }

    if (response.status === 404) {
        const { message } = await response.json() as { message: string };
        throw new FareServiceError(404, message);
    }

    if (!response.ok) {
        throw new FareServiceError(502, "Could not calculate fare!");
    }

    return await response.json() as fareResponse;
}

export default fetchFare;
