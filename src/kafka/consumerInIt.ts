import kafka from "./kafkaClient.js"

const ride_confirmed_consumer = kafka.consumer({groupId: "ride-confirmed-group"});
const ride_completed_consumer = kafka.consumer({groupId: "ride_completed_notify_group"});
const user_location_update_consumer = kafka.consumer({groupId: "user_location_update_group"}); 

async function consumerInit() {
    await Promise.all([
        ride_confirmed_consumer.connect(),
        ride_completed_consumer.connect(),
        user_location_update_consumer.connect()
    ])
}

export { consumerInit, ride_confirmed_consumer, ride_completed_consumer, user_location_update_consumer };