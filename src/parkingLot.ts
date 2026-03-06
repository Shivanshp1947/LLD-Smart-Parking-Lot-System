// --- 1. Vehicle System (Factory Pattern) ---
enum VehicleType { CAR = 'CAR', BIKE = 'BIKE', TRUCK = 'TRUCK' }

class Vehicle {
    constructor(public type: VehicleType, public plateNumber: string) {}
}

class VehicleFactory {
    static createVehicle(type: VehicleType, plateNumber: string): Vehicle {
        return new Vehicle(type, plateNumber);
    }
}

// --- 2. Pricing Strategy (Strategy Pattern) ---
interface IPricingStrategy {
    calculate(hours: number): number;
}

class CarPricing implements IPricingStrategy {
    calculate(hours: number): number {
        const effectiveHours = Math.max(hours, 1); // Minimum charge is 1 hour
        return Math.ceil(20 * effectiveHours);
    }
}

class BikePricing implements IPricingStrategy {
    calculate(hours: number): number { 
        const effectiveHours = Math.max(hours, 1); // Minimum charge is 1 hour
        return Math.ceil(10 * effectiveHours);
    }
}

class TruckPricing implements IPricingStrategy {
    calculate(hours: number): number {
        const effectiveHours = Math.max(hours, 1); // Minimum charge is 1 hour
        return Math.ceil(50 * effectiveHours);
    }
}

class PricingFactory {
    static createPricing(type: VehicleType): IPricingStrategy {
        switch(type) {
            case VehicleType.CAR: return new CarPricing();
            case VehicleType.BIKE: return new BikePricing();
            case VehicleType.TRUCK: return new TruckPricing();
            default: return { calculate: (h) => 50 * h };
        }
    }
}

// --- 3. Observer Pattern (Notification System) ---
interface Observer {
    update(message: string): void;
}

class NotificationService implements Observer {
    update(msg: string): void { console.log(`Notification Sent: ${msg}`); }
}


/**
 * ParkingSpot manages individual availability.
 * Design Aspect: Size-based allocation is enforced via 'spotType'.
 */
class ParkingSpot {
    private vehicle: Vehicle | null = null;
    constructor(public id: string, private spotType: VehicleType) {}

    public isAvailable(): boolean { 
        return this.vehicle === null; 
    }

    public canPark(type: VehicleType): boolean { 
        return this.isAvailable() && this.spotType === type; 
    }

    public park(vehicle: Vehicle): boolean {
        if (this.canPark(vehicle.type)) {
            this.vehicle = vehicle;
            return true;
        }
        return false;
    }

    public unpark(): Vehicle | null {
        const v = this.vehicle;
        this.vehicle = null;
        return v;
    }
}

class ParkingLevel {
    private spots: ParkingSpot[] = [];
    constructor(private floorNumber: number) {
        // Requirement: Efficient allocation (Initialize specific spots per floor)
        for(let i=1; i<=5; i++){
            this.spots.push(new ParkingSpot(`L${floorNumber}-C${i}`, VehicleType.CAR));
        } 
        for(let i=1; i<=5; i++){
            this.spots.push(new ParkingSpot(`L${floorNumber}-B${i}`, VehicleType.BIKE));
        } 
    }

    findAndPark(vehicle: Vehicle): ParkingSpot | null {
        const spot = this.spots.find(s => s.canPark(vehicle.type));
        if (spot) {
            spot.park(vehicle);
            return spot;
        }
        return null;
    }
}

/**
 * ParkingLot acts as a Singleton controller.
 * Design Aspect: Implements First-Fit algorithm across multiple floors.
 */
class ParkingLot {
    private static instance: ParkingLot;
    private levels: ParkingLevel[] = [new ParkingLevel(1), new ParkingLevel(2)]; // Multiple floors
    private tickets: Map<string, Ticket> = new Map();
    private observers: Observer[] = [];

    private constructor() {}

    static getInstance(): ParkingLot {
        if (!this.instance) this.instance = new ParkingLot();
        return this.instance;
    }

    addObserver(obs: Observer) { this.observers.push(obs); }

    park(vehicle: Vehicle): Ticket | null {
        // Requirement: Algorithm for Spot Allocation across multiple floors
        for (const level of this.levels) {
            const spot = level.findAndPark(vehicle);
            if (spot) {
                const ticket = new Ticket(`T-${Date.now()}`, vehicle, spot, new Date());
                this.tickets.set(ticket.id, ticket);
                this.observers.forEach(o => o.update(`Vehicle ${vehicle.plateNumber} parked at ${spot.id}`));
                return ticket;
            }
        }
        return null;
    }

    // Update the return type from void to number | null
    unpark(ticketId: string): number | null {
        const ticket = this.tickets.get(ticketId);
        
        if (ticket) {
            // 1. Release the spot
            ticket.spot.unpark();
            
            // 2. Calculate the fee
            const fee = ticket.getPrice();
            
            // 3. Notify observers
            this.observers.forEach(o => o.update(`Vehicle ${ticket.vehicle.plateNumber} exited. Fee: ${fee}`));
            
            // 4. Remove ticket from memory
            this.tickets.delete(ticketId);
            
            // 5. Return the fee so the caller can use it!
            return fee;
        }
    
        console.log("No ticket found for this ID.");
        return null;
    }
}

// --- 6. Fee Calculation System ---
class Ticket {
    constructor(
        public id: string, 
        public vehicle: Vehicle, 
        public spot: ParkingSpot, 
        public entryTime: Date
    ) {}

    getPrice(): number {
        const hours = (new Date().getTime() - this.entryTime.getTime()) / (1000 * 60 * 60);
        return PricingFactory.createPricing(this.vehicle.type).calculate(hours || 1);
    }
}

// --- DEMO: Simulation of the system ---
console.log("--- Starting Smart Parking Lot Simulation ---");

const parkingLot = ParkingLot.getInstance();
parkingLot.addObserver(new NotificationService());

// 1. Create Vehicles
const car = VehicleFactory.createVehicle(VehicleType.CAR, "DL-01-1234");

// 2. Park Vehicles
const ticket1 = parkingLot.park(car);


// 3. Unpark (Simulate exit)
if (ticket1) {
    setTimeout(() => {
        // Capture the cost returned by the unpark method
        const cost = parkingLot.unpark(ticket1.id);
        
        if (cost !== null) {
            console.log(`--- Explicitly retrieved cost from unpark: ${cost} ---`);
        }
    }, 2000);
}

