export function rideServiceUrl(path: string) {
    const host = process.env.RIDE_SERVICE_HOST || "localhost";
    const port = process.env.RIDE_SERVICE_PORT || "4003";
    return `http://${host}:${port}${path}`;
}
