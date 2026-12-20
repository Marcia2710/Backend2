export default class EventDTO {
  constructor(event) {
    this.id = event._id ? event._id.toString() : event.id;
    this.title = event.title;
    this.description = event.description;
    this.category = event.category;
    this.date = event.date;
    this.location = event.location;
    this.capacity = event.capacity;
    this.price = event.price;
    this.status = event.status;
    this.organizer =
      event.organizer && typeof event.organizer === 'object' && event.organizer.email
        ? {
            id: event.organizer._id.toString(),
            first_name: event.organizer.first_name,
            last_name: event.organizer.last_name,
            email: event.organizer.email
          }
        : event.organizer?.toString();
  }
}
