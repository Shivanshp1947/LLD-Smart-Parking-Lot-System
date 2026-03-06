# Smart Parking Lot System (Low-Level Design)

A TypeScript-based backend architecture for a smart parking lot system, featuring multi-floor management, automated fee calculation, and real-time notifications.

## 🚀 Key Features
- **Hierarchical Design**: Manages multiple parking levels/floors with individual spot tracking.
- **Dynamic Fee Calculation**: Strategy pattern allows custom pricing models per vehicle type.
- **Real-Time Notifications**: Observer pattern updates display boards when vehicles enter or exit.
- **Allocation Logic**: First-fit algorithm matches vehicles to spots based on size.

## 🛠️ Design Patterns Used
- **Singleton**: Controls the single instance of the Parking Lot.
- **Factory**: Creates vehicle objects and pricing strategies dynamically.
- **Strategy**: Allows different fee calculation logic per vehicle type.
- **Observer**: Notifies external systems (Display Boards) of status changes.

## 📦 How to Run
1. Install dependencies: `npm install`
2. Run the simulation: `npm start`

## ⚙️ Design Aspects
- **Data Model**: Implemented using a hierarchical structure (ParkingLot -> ParkingLevel -> ParkingSpot).
- **Concurrency**: Operations are safe in a single-threaded Node.js event loop.